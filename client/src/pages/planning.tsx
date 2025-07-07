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
import { apiRequest } from "@/lib/queryClient";
import CampaignStepper from "@/components/campaign-stepper";
import FileUpload from "@/components/file-upload";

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
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns', campaign.id] });
    },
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
    onError: (error) => {
      toast({
        title: "Failed to start analysis",
        description: "Please try again.",
        variant: "destructive",
      });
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
        if (data.name && data.advertiser) {
          if (campaignId) {
            updateCampaignMutation.mutate(data);
          } else {
            createCampaignMutation.mutate(data);
          }
        }
      }, 5000);

      return () => clearTimeout(timeout);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, campaignId]);

  const onNext = async () => {
    if (currentStep === 1) {
      const step1Valid = await form.trigger(['name', 'advertiser', 'objective', 'flightStart', 'flightEnd', 'brandBrief']);
      if (step1Valid) {
        setCurrentStep(2);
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

    // For demo campaign, redirect directly to existing insights
    if (campaignId === 'demo_campaign_2025') {
      setLocation(`/insights/demo_campaign_2025`);
      return;
    }

    generateInsightsMutation.mutate();
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Campaign Planning</h2>
        <p className="text-muted-foreground">
          Create a new campaign and upload your video creatives for AI-powered insights.
        </p>
        
        {/* Demo Data Link */}
        <div className="mt-4 p-4 bg-card rounded-lg card-shadow">
          <h3 className="text-sm font-medium text-foreground mb-2">Try the Demo</h3>
          <p className="text-sm text-muted-foreground mb-3">
            See a complete example with sample video analysis and AI-generated insights.
          </p>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/insights/demo_campaign_2025')}
              className="text-blue-700 border-blue-300 hover:bg-blue-100"
            >
              View Demo Insights
            </Button>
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
                console.log('Demo data loaded, form values:', form.getValues());
                form.setValue('budget', '250000');
                form.setValue('brandBrief', 'TechFlow Pro is a revolutionary productivity platform designed for modern remote teams. Our target audience includes project managers, team leads, and productivity-focused professionals aged 25-45 who work in fast-paced environments.\n\nKey messaging focuses on efficiency, collaboration, and work-life balance. We want to position TechFlow Pro as the essential tool that transforms chaotic workflows into streamlined processes.');
                setCampaignId('demo_campaign_2025');
                setUploadedFiles([{
                  id: 'demo_video_001',
                  fileName: 'TechFlow_User_Testimonials_30s.mp4',
                  fileSize: '24.4 MB',
                  duration: '30s',
                  resolution: '1920x1080'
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
        </div>
      </div>

      <Card className="card-shadow mb-6">
        <CardContent className="p-6">
          <CampaignStepper
            currentStep={currentStep}
            onStepChange={setCurrentStep}
            onNext={onNext}
            onPrevious={onPrevious}
            canProceed={canProceed()}
            isLastStep={currentStep === 2}
            onGenerateInsights={onGenerateInsights}
          />
        </CardContent>
      </Card>

      <Card className="card-shadow-lg">
        <CardContent className="p-6">
          <Form {...form}>
            <form className="space-y-6">
              {/* Step 1: Campaign Details */}
              {currentStep === 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Q1 2024 Brand Awareness Campaign" {...field} />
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
                          <Input placeholder="TechCorp Inc." {...field} />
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
                            placeholder="$250,000" 
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d]/g, '');
                              const formatted = value ? `$${parseInt(value).toLocaleString()}` : '';
                              field.onChange(value);
                              e.target.value = formatted;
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
                            <Input type="date" {...field} />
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
                            <Input type="date" {...field} />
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
              )}

              {/* Step 2: Video Creative Uploads */}
              {currentStep === 2 && (
                <div>
                  {/* Debug info */}
                  <div className="mb-4 p-3 bg-muted rounded text-sm card-shadow">
                    <p>Debug: Campaign ID: {campaignId || 'Not set'}</p>
                    <p>Debug: Files uploaded: {uploadedFiles.length}</p>
                    <p>Debug: Can proceed: {canProceed().toString()}</p>
                    <p>Debug: Is last step: {(currentStep === 2).toString()}</p>
                  </div>
                  
                  {campaignId ? (
                    <FileUpload
                      campaignId={campaignId}
                      uploadedFiles={uploadedFiles}
                      onFilesChange={setUploadedFiles}
                    />
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Creating campaign...</p>
                    </div>
                  )}
                </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
