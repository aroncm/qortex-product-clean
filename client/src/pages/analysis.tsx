import { useEffect } from "react";
import { useLocation } from "wouter";
import { useWebSocket } from "@/lib/websocket";
import ProgressBar from "@/components/progress-bar";

export default function Analysis() {
  const [location, setLocation] = useLocation();
  const campaignId = location.split('/')[2]; // Extract from /analysis/:campaignId
  const { progress, isConnected } = useWebSocket(campaignId);

  const analysisSteps = [
    {
      id: "upload",
      title: "Video Upload Processing",
      description: "Extracted metadata and prepared files for analysis",
      status: progress?.step === "starting" || progress?.progress >= 10 ? "completed" : "pending" as const,
    },
    {
      id: "transcribe",
      title: "Audio Transcription (Whisper AI)",
      description: "Generated transcripts for video files",
      status: progress?.step === "transcribing" ? "in-progress" : 
              progress?.progress >= 50 ? "completed" : "pending" as const,
    },
    {
      id: "analyze",
      title: "Creative Analysis (GPT-4o)",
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
      title: "Relevance Scoring",
      description: "Calculating algorithmic scores for content profiles",
      status: progress?.step === "scoring" ? "in-progress" : 
              progress?.step === "complete" ? "completed" : "pending" as const,
    },
  ];

  // Redirect to insights when complete
  useEffect(() => {
    if (progress?.step === "complete") {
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
        <h2 className="text-3xl font-bold text-gray-900 mb-2">AI Analysis in Progress</h2>
        <p className="text-gray-600">
          Our AI is analyzing your videos and brand brief to generate actionable insights.
        </p>
      </div>

      <ProgressBar
        overall={progress?.progress || 0}
        currentStep={progress?.step || "starting"}
        steps={analysisSteps}
      />

      {/* Processing Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">
            Video Analysis Status
          </h4>
          <div className="space-y-3">
            <div className="text-sm text-gray-600">
              Current step: {progress?.message || "Initializing..."}
            </div>
            <div className="text-sm text-gray-500">
              Connection status: {isConnected ? "Connected" : "Disconnected"}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">
            AI Processing Stats
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Processing Stage</span>
              <span className="font-medium">{progress?.step || "Starting"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{progress?.progress || 0}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Campaign ID</span>
              <span className="font-medium text-xs">{campaignId}</span>
            </div>
          </div>
        </div>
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
