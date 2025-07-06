import { CheckCircle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "pending";
}

interface ProgressBarProps {
  overall: number;
  currentStep: string;
  steps: ProgressStep[];
}

export default function ProgressBar({ overall, currentStep, steps }: ProgressBarProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Analysis Progress</h3>
          <div className="flex items-center space-x-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span className="text-sm text-gray-600">Processing...</span>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Overall Progress</span>
            <span>{overall}%</span>
          </div>
          <Progress value={overall} className="w-full" />
        </div>

        {/* Step-by-step Progress */}
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center">
                {step.status === "completed" ? (
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                ) : step.status === "in-progress" ? (
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-gray-400 text-xs font-medium">
                      {steps.indexOf(step) + 1}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{step.title}</p>
                <p className="text-xs text-gray-500">{step.description}</p>
              </div>
              <div className="text-xs text-gray-400">
                {step.status === "completed" ? "Completed" : 
                 step.status === "in-progress" ? "In Progress" : "Pending"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
