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

  // Auto-save every 5 seconds
  useEffect(() => {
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

  const onNext = () => {
    if (currentStep === 1) {
      const step1Valid = form.trigger(['name', 'advertiser', 'objective', 'flightStart', 'flightEnd']);
      if (step1Valid) {
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      const step2Valid = form.trigger(['brandBrief']);
      if (step2Valid) {
        setCurrentStep(3);
      }
    }
  };

  const onPrevious = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        const { name, advertiser, objective, flightStart, flightEnd } = form.getValues();
        return name && advertiser && objective && flightStart && flightEnd;
      case 2:
        return form.getValues().brandBrief.length > 0;
      case 3:
        return uploadedFiles.length > 0;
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

    generateInsightsMutation.mutate();
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Campaign Planning</h2>
        <p className="text-gray-600">
          Create a new campaign and upload your video creatives for AI-powered insights.
        </p>
      </div>

      <CampaignStepper
        currentStep={currentStep}
        onStepChange={setCurrentStep}
        onNext={onNext}
        onPrevious={onPrevious}
        canProceed={canProceed()}
        isLastStep={currentStep === 3}
        onGenerateInsights={onGenerateInsights}
      />

      <Card>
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
                        <FormLabel>Budget (USD)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="100000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
              )}

              {/* Step 2: Brand Brief */}
              {currentStep === 2 && (
                <div>
                  <FormField
                    control={form.control}
                    name="brandBrief"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand Brief *</FormLabel>
                        <p className="text-sm text-gray-500 mb-4">
                          Provide detailed information about your brand, target audience, messaging goals, and campaign context.
                        </p>
                        <FormControl>
                          <Textarea
                            rows={12}
                            placeholder="Describe your brand, target audience, key messages, competitive landscape, and creative direction..."
                            {...field}
                          />
                        </FormControl>
                        <div className="flex justify-between items-center mt-2">
                          <div className="text-sm text-gray-500">
                            AI analysis will use this brief to generate targeted insights
                          </div>
                          <div className="text-sm text-gray-500">
                            {field.value?.split(' ').length || 0} words
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 3: Video Upload */}
              {currentStep === 3 && campaignId && (
                <FileUpload
                  campaignId={campaignId}
                  uploadedFiles={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                />
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
