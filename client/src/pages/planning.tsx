import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { apiRequest } from "@/lib/queryClient";
import CampaignStepper from "@/components/campaign-stepper";
import FileUploadSimple from "@/components/file-upload-simple";

const campaignSchema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  advertiser: z.string().min(1, "Advertiser is required"),
  objective: z.string().min(1, "Objective is required"),
  flightStart: z.string().min(1, "Start date is required"),
  flightEnd: z.string().min(1, "End date is required"),
  budget: z.string().optional(),
  brandBrief: z.string().min(1, "Brand brief is required"),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

export default function Planning() {
  const [currentStep, setCurrentStep] = useState(1);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if we're editing an existing campaign
  const editingCampaignId = localStorage.getItem('editingCampaignId');
  
  // Load existing campaign data if editing
  const { data: existingCampaign } = useQuery({
    queryKey: [`/api/campaigns/${editingCampaignId}`],
    enabled: !!editingCampaignId,
  });

  // Load existing campaign files if editing
  const { data: existingFiles } = useQuery({
    queryKey: [`/api/campaigns/${editingCampaignId}/videos`],
    enabled: !!editingCampaignId && currentStep === 2,
  });

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      advertiser: "",
      objective: "",
      flightStart: "",
      flightEnd: "",
      budget: "",
      brandBrief: "",
    },
  });

  // Load existing campaign data into the form
  useEffect(() => {
    if (existingCampaign && editingCampaignId) {
      // Set campaign ID
      setCampaignId(existingCampaign.id);
      
      // Pre-fill form with existing data
      form.setValue('name', existingCampaign.name || '');
      form.setValue('advertiser', existingCampaign.advertiser || '');
      form.setValue('objective', existingCampaign.objective || '');
      form.setValue('budget', existingCampaign.budget?.toString() || '');
      form.setValue('brandBrief', existingCampaign.brandBrief || '');
      
      // Format dates for input fields
      if (existingCampaign.flightStart) {
        const startDate = new Date(existingCampaign.flightStart);
        form.setValue('flightStart', startDate.toISOString().split('T')[0]);
      }
      if (existingCampaign.flightEnd) {
        const endDate = new Date(existingCampaign.flightEnd);
        form.setValue('flightEnd', endDate.toISOString().split('T')[0]);
      }
      
      // Clear the editing ID from localStorage
      localStorage.removeItem('editingCampaignId');
      
      // Determine which step to show based on campaign data
      if (existingCampaign.videos && existingCampaign.videos.length > 0) {
        setCurrentStep(3); // If videos exist, go to insights generation step
        setUploadedFiles(existingCampaign.videos);
      } else if (existingCampaign.brandBrief) {
        setCurrentStep(2); // If brief exists but no videos, go to upload step
      }
    }
  }, [existingCampaign, editingCampaignId, form]);

  // Auto-save functionality
  const createCampaignMutation = useMutation({
    mutationFn: async (data: Partial<CampaignFormData>) => {
      const response = await apiRequest('POST', '/api/campaigns', {
        ...data,
        flightStart: data.flightStart ? new Date(data.flightStart).toISOString() : undefined,
        flightEnd: data.flightEnd ? new Date(data.flightEnd).toISOString() : undefined,
        budget: data.budget ? parseFloat(data.budget) : null,
      });
      return response.json();
    },
    onSuccess: (campaign) => {
      setCampaignId(campaign.id);
      setIsCreatingCampaign(false);
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns', campaign.id] });
    },
    onError: () => {
      setIsCreatingCampaign(false);
    }
  });

  const updateCampaignMutation = useMutation({
    mutationFn: async (data: Partial<CampaignFormData>) => {
      if (!campaignId) return;
      const response = await apiRequest('PATCH', `/api/campaigns/${campaignId}`, {
        ...data,
        flightStart: data.flightStart ? new Date(data.flightStart).toISOString() : undefined,
        flightEnd: data.flightEnd ? new Date(data.flightEnd).toISOString() : undefined,
        budget: data.budget ? parseFloat(data.budget) : null,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns', campaignId] });
    },
  });

  const generateInsightsMutation = useMutation({
    mutationFn: async () => {
      if (!campaignId) throw new Error("No campaign ID");
      const response = await apiRequest('POST', `/api/campaigns/${campaignId}/generate-insights`);
      return response.json();
    },
    onSuccess: () => {
      setLocation(`/analysis/${campaignId}`);
    },
    onError: (error: any) => {
      // Check if this is an "already analyzed" error
      if (error.response?.status === 409 || error.alreadyAnalyzed) {
        toast({
          title: "Video Already Analyzed",
          description: "A video you are attempting to analyze has already been analyzed. The insights are available in your campaign dashboard.",
          action: (
            <ToastAction altText="Go to My Campaigns" onClick={() => setLocation('/')}>
              Go to My Campaigns
            </ToastAction>
          ),
        });
      } else {
        toast({
          title: "Failed to start analysis",
          description: "Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Auto-save every 5 seconds (disabled for demo)
  useEffect(() => {
    if (campaignId === 'demo_campaign_2025') {
      // Skip auto-save for demo campaign
      return;
    }
    
    const subscription = form.watch((data) => {
      const timeout = setTimeout(() => {
        if (data.name && data.advertiser && currentStep === 1) {
          // Only auto-save when on step 1 to prevent interference with file uploads
          if (campaignId) {
            updateCampaignMutation.mutate(data);
          } else if (!isCreatingCampaign && !createCampaignMutation.isPending) {
            // Prevent duplicate campaign creation
            setIsCreatingCampaign(true);
            createCampaignMutation.mutate(data);
          }
        }
      }, 5000);

      return () => clearTimeout(timeout);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, campaignId, currentStep, isCreatingCampaign, createCampaignMutation.isPending]);

  const onNext = async () => {
    if (currentStep === 1) {
      const step1Valid = await form.trigger(['name', 'advertiser', 'objective', 'flightStart', 'flightEnd', 'brandBrief']);
      if (step1Valid) {
        try {
          // Ensure campaign is created before moving to step 2
          if (!campaignId) {
            const formData = form.getValues();
            await createCampaignMutation.mutateAsync(formData);
          }
          setCurrentStep(2);
        } catch (error) {
          toast({
            title: "Error creating campaign",
            description: "Please try again.",
            variant: "destructive",
          });
        }
      }
    } else if (currentStep === 2) {
      if (uploadedFiles.length > 0) {
        setCurrentStep(3);
      }
    }
  };

  const onPrevious = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        const { name, advertiser, objective, flightStart, flightEnd, brandBrief } = form.getValues();
        const step1Valid = Boolean(name && advertiser && objective && flightStart && flightEnd && brandBrief);
        console.log('Step 1 validation:', { name, advertiser, objective, flightStart, flightEnd, brandBrief: brandBrief?.substring(0, 50) + '...', valid: step1Valid });
        return step1Valid;
      case 2:
        const step2Valid = Boolean(uploadedFiles && uploadedFiles.length > 0);
        console.log('Step 2 validation:', { uploadedFiles: uploadedFiles.length, valid: step2Valid });
        return step2Valid;
      case 3:
        // Step 3 can proceed if both previous steps are valid
        return true;
      default:
        return false;
    }
  };

  const onGenerateInsights = () => {
    if (!campaignId) {
      toast({
        title: "Error",
        description: "Please save the campaign first.",
        variant: "destructive",
      });
      return;
    }

    // Check if this is demo data based on form values
    const formValues = form.getValues();
    if (formValues.name === "TechFlow Pro Q1 Launch Campaign" && 
        formValues.advertiser === "TechFlow Inc." &&
        uploadedFiles.some(f => f.fileName === "TechFlow_User_Testimonials_30s.mp4")) {
      // This is demo data, redirect directly to demo insights
      setLocation('/insights/demo_campaign_2025');
      return;
    }

    generateInsightsMutation.mutate();
  };

  const handleFormSubmit = (data: CampaignFormData) => {
    // Form submission is handled via onNext button, not direct form submit
    // This prevents unwanted form submissions
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">



      <Card className="card-shadow mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-semibold text-foreground">
                {currentStep === 1 && "Campaign Details"}
                {currentStep === 2 && "Video Creative Uploads"}
                {currentStep === 3 && "Generate Insights"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {currentStep === 1 && "Input your campaign details"}
                {currentStep === 2 && "Upload your video creative files"}
                {currentStep === 3 && "Generate AI-powered insights for your campaign"}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Load demo campaign data into form
                form.setValue('name', 'TechFlow Pro Q1 Launch Campaign');
                form.setValue('advertiser', 'TechFlow Inc.');
                form.setValue('objective', 'Brand Awareness');
                form.setValue('flightStart', '2025-02-01');
                form.setValue('flightEnd', '2025-03-31');
                form.setValue('budget', '250000');
                form.setValue('brandBrief', 'TechFlow Pro is a revolutionary productivity platform designed for modern remote teams. Our target audience includes project managers, team leads, and productivity-focused professionals aged 25-45 who work in fast-paced environments.\n\nKey messaging focuses on efficiency, collaboration, and work-life balance. We want to position TechFlow Pro as the essential tool that transforms chaotic workflows into streamlined processes.');
                // Don't set campaignId here - let it be created normally, then mark it as demo
                setUploadedFiles([{
                  id: 'demo_video_001',
                  fileName: 'TechFlow_User_Testimonials_30s.mp4',
                  fileSize: '24.4 MB',
                  duration: '30s',
                  resolution: '1920x1080',
                  // Demo video - special handling for preview
                }]);
                toast({
                  title: "Demo data loaded",
                  description: "Sample campaign data has been loaded into the form.",
                });
              }}
              className="bg-green-500 hover:bg-green-600 text-white border-green-500"
            >
              Load Demo Data
            </Button>
          </div>
          
          <CampaignStepper
            currentStep={currentStep}
            onStepChange={setCurrentStep}
            onNext={onNext}
            onPrevious={onPrevious}
            canProceed={canProceed()}
            isLastStep={currentStep === 3}
            onGenerateInsights={onGenerateInsights}
            isLoading={createCampaignMutation.isPending}
          />
        </CardContent>
      </Card>

      <Card className="card-shadow-lg">
        <CardContent className="p-6">
          {/* Step 1: Campaign Details */}
          {currentStep === 1 && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div></div>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => {
                        form.reset();
                        setCurrentStep(1); // Ensure we stay on step 1 when clearing
                        toast({
                          title: "Form cleared",
                          description: "All campaign details have been cleared.",
                        });
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium h-auto p-0"
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="" {...field} className="bg-background text-foreground" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="advertiser"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Advertiser *</FormLabel>
                        <FormControl>
                          <Input placeholder="" {...field} className="bg-background text-foreground" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="objective"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Objective *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select objective" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Brand Awareness">Brand Awareness</SelectItem>
                            <SelectItem value="Lead Generation">Lead Generation</SelectItem>
                            <SelectItem value="Sales Conversion">Sales Conversion</SelectItem>
                            <SelectItem value="Traffic">Traffic</SelectItem>
                            <SelectItem value="Engagement">Engagement</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Media Budget (USD)</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            placeholder="" 
                            {...field}
                            className="bg-background text-foreground"
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d]/g, '');
                              if (value) {
                                const formatted = `$${parseInt(value).toLocaleString()}`;
                                field.onChange(value);
                                e.target.value = formatted;
                              } else {
                                field.onChange('');
                                e.target.value = '';
                              }
                            }}
                            onBlur={(e) => {
                              const value = field.value;
                              if (value) {
                                e.target.value = `$${parseInt(value).toLocaleString()}`;
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="flightStart"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Flight Start Date *</FormLabel>
                          <FormControl>
                            <div className="date-input-wrapper">
                              <Input 
                                type="date" 
                                {...field} 
                                className="bg-background text-foreground" 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="flightEnd"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Flight End Date *</FormLabel>
                          <FormControl>
                            <div className="date-input-wrapper">
                              <Input 
                                type="date" 
                                {...field} 
                                className="bg-background text-foreground" 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="brandBrief"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Brand Brief *</FormLabel>
                        <p className="text-sm text-muted-foreground mb-4">
                          Provide detailed information about your brand, target audience, messaging goals, and campaign context.
                        </p>
                        <FormControl>
                          <Textarea
                            rows={8}
                            placeholder="Describe your brand, target audience, key messages, competitive landscape, and creative direction..."
                            {...field}
                            className="bg-background text-foreground"
                          />
                        </FormControl>
                        <div className="flex justify-between items-center mt-2">
                          <div className="text-sm text-muted-foreground">
                            AI analysis will use this brief to generate targeted insights
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {field.value?.split(' ').length || 0} words
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  </div>
                  
                  {/* Submit Button */}
                  <div className="flex justify-center gap-4 mt-8 pt-6 border-t border-border">
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      onClick={async () => {
                        const formData = form.getValues();
                        if (campaignId) {
                          await updateCampaignMutation.mutateAsync(formData);
                          toast({
                            title: "Draft saved",
                            description: "Your campaign has been saved. You can continue editing later from My Campaigns.",
                          });
                        } else {
                          await createCampaignMutation.mutateAsync(formData);
                          toast({
                            title: "Draft saved",
                            description: "Your campaign has been saved. You can continue editing later from My Campaigns.",
                          });
                        }
                      }}
                      disabled={!form.getValues().name || !form.getValues().advertiser || createCampaignMutation.isPending || updateCampaignMutation.isPending}
                      className="px-8 py-3 text-lg"
                    >
                      {(createCampaignMutation.isPending || updateCampaignMutation.isPending) ? "Saving..." : "Save Draft"}
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      onClick={onNext}
                      disabled={!canProceed() || createCampaignMutation.isPending}
                      className="px-12 py-3 text-lg font-semibold"
                    >
                      {createCampaignMutation.isPending ? "Saving..." : "Submit & Continue to Video Upload"}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          )}

          {/* Step 2: Video Creative Uploads */}
              {currentStep === 2 && (
                <div className="space-y-6" onClick={(e) => e.stopPropagation()}>
                  <h4 className="text-lg font-medium text-foreground">Video Creative Uploads</h4>
                  
                  {campaignId ? (
                    <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                      <FileUploadSimple
                        campaignId={campaignId}
                        uploadedFiles={uploadedFiles}
                        onFilesChange={setUploadedFiles}
                      />
                    </div>
                  ) : (
                    <div className="bg-yellow-50 p-4 rounded border text-center">
                      <p className="text-muted-foreground">Creating campaign...</p>
                    </div>
                  )}
                  
                  {/* Submit Button for Step 2 */}
                  <div className="flex justify-center mt-8 pt-6 border-t border-border">
                    <Button
                      type="button"
                      size="lg"
                      onClick={onGenerateInsights}
                      disabled={!canProceed() || generateInsightsMutation.isPending}
                      className="px-12 py-3 text-lg font-semibold bg-green-600 hover:bg-green-700"
                    >
                      {generateInsightsMutation.isPending ? "Generating..." : "Submit & Generate Insights"}
                    </Button>
                  </div>
                </div>
          )}

          {/* Step 3: Generate Insights */}
          {currentStep === 3 && (
                <div>
                  <div className="text-center py-12">
                    <div className="max-w-md mx-auto">
                      <div className="mb-8">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                          <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-foreground mb-2">Ready to Generate Insights</h3>
                        <p className="text-muted-foreground mb-6">
                          Your campaign details and video creatives are ready. Click below to generate AI-powered audience insights and content recommendations.
                        </p>
                      </div>
                      
                      <div className="space-y-4 mb-8">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          Campaign details completed
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          {uploadedFiles.length} video{uploadedFiles.length !== 1 ? 's' : ''} uploaded
                        </div>
                      </div>

                      <Button
                        onClick={onGenerateInsights}
                        disabled={!canProceed()}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg"
                        size="lg"
                      >
                        Generate Insights
                      </Button>
                    </div>
                  </div>
                </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
