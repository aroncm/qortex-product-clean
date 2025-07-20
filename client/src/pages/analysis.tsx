import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useWebSocket } from "@/lib/websocket";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ProgressBar from "@/components/progress-bar";

export default function Analysis() {
  const [location, setLocation] = useLocation();
  const campaignId = location.split('/')[2]; // Extract from /analysis/:campaignId
  const { progress, isConnected } = useWebSocket(campaignId);

  // Check if insights already exist for this campaign
  const { data: insights } = useQuery({
    queryKey: [`/api/campaigns/${campaignId}/insights`],
    enabled: !!campaignId,
    retry: false,
  });

  // If insights already exist, redirect to insights page
  useEffect(() => {
    if (insights?.id) {
      setLocation(`/insights/${campaignId}`);
    }
  }, [insights, campaignId, setLocation]);

  // Show error state if no campaign ID is provided
  if (!campaignId) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mb-6">
                <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">Campaign Setup Required</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Analysis is not available yet. Please complete your campaign setup and upload video creatives first.
                </p>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Create campaign details
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Upload video creatives
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Generate insights
                </div>
              </div>

              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3" size="lg">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go to Campaign Inputs
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  const analysisSteps = [
    {
      id: "upload",
      title: "Video Upload Processing",
      description: "Extracted metadata and prepared files for analysis",
      status: progress?.step === "starting" || progress?.progress >= 10 ? "completed" : "pending" as const,
    },
    {
      id: "transcribe",
      title: "Audio Transcription",
      description: "Generated transcripts for video files",
      status: progress?.step === "transcribing" ? "in-progress" : 
              progress?.progress >= 50 ? "completed" : "pending" as const,
    },
    {
      id: "analyze",
      title: "Creative Analysis",
      description: "Analyzing themes, emotions, and CTAs from video content",
      status: progress?.step === "analyzing" ? "in-progress" : 
              progress?.progress >= 80 ? "completed" : "pending" as const,
    },
    {
      id: "generate",
      title: "Audience & Content Profile Generation",
      description: "Combining brand brief with creative analysis",
      status: progress?.step === "generating" ? "in-progress" : 
              progress?.progress >= 90 ? "completed" : "pending" as const,
    },
    {
      id: "score",
      title: "Premium Rating & Resonance Scoring",
      description: "Calculating Premium Rating and Resonance Score metrics",
      status: progress?.step === "scoring" ? "in-progress" : 
              progress?.step === "complete" ? "completed" : "pending" as const,
    },
  ];

  // Redirect to insights when complete
  useEffect(() => {
    if (progress?.step === "complete") {
      // Invalidate campaigns cache to ensure dashboard shows updated status
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns'] });
      setTimeout(() => {
        setLocation(`/insights/${campaignId}`);
      }, 2000);
    }
  }, [progress?.step, campaignId, setLocation]);

  // Redirect to error page or back to planning if error
  useEffect(() => {
    if (progress?.step === "error") {
      setTimeout(() => {
        setLocation('/');
      }, 5000);
    }
  }, [progress?.step, setLocation]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-foreground mb-2">AI Analysis in Progress</h2>
        <p className="text-muted-foreground">
          Our AI is analyzing your videos and brand brief to generate actionable insights with Premium Rating and Resonance Score metrics.
        </p>
      </div>

      <ProgressBar
        overall={progress?.progress || 0}
        currentStep={progress?.step || "starting"}
        steps={analysisSteps}
      />

      {/* Processing Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h4 className="text-md font-semibold text-foreground mb-4">
              Video Analysis Status
            </h4>
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Current step: {progress?.message || "Initializing..."}
              </div>
              <div className="text-sm text-muted-foreground">
                Connection status: {isConnected ? "Connected" : "Disconnected"}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h4 className="text-md font-semibold text-foreground mb-4">
              AI Processing Stats
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Processing Stage</span>
                <span className="font-medium text-foreground">{progress?.step || "Starting"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-foreground">{progress?.progress || 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Scoring System</span>
                <span className="font-medium text-foreground text-xs">Premium Rating + Resonance Score</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Campaign ID</span>
                <span className="font-medium text-foreground text-xs">{campaignId}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {progress?.step === "error" && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="text-red-800 font-medium">Analysis Failed</h4>
          <p className="text-red-600 text-sm mt-1">
            {progress.message || "An error occurred during analysis."}
          </p>
          <p className="text-red-600 text-sm mt-2">
            Redirecting back to planning in 5 seconds...
          </p>
        </div>
      )}

      {progress?.step === "complete" && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="text-green-800 font-medium">Analysis Complete!</h4>
          <p className="text-green-600 text-sm mt-1">
            Your insights are ready. Redirecting to insights dashboard...
          </p>
        </div>
      )}
    </main>
  );
}
