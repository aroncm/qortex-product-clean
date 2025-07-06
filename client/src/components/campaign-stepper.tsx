import { Check, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CampaignStepperProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  canProceed: boolean;
  isLastStep: boolean;
  onGenerateInsights: () => void;
}

const steps = [
  { number: 1, title: "Campaign Details" },
  { number: 2, title: "Brand Brief" },
  { number: 3, title: "Video Upload" },
];

export default function CampaignStepper({
  currentStep,
  onNext,
  onPrevious,
  canProceed,
  isLastStep,
  onGenerateInsights,
}: CampaignStepperProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center ${
                  step.number === currentStep ? "step-indicator active" : "step-indicator"
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step.number === currentStep
                      ? "bg-primary text-white"
                      : step.number < currentStep
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}>
                    {step.number < currentStep ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    step.number === currentStep
                      ? "text-primary"
                      : step.number < currentStep
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-12 h-0.5 bg-gray-300 mx-4"></div>
                )}
              </div>
            ))}
          </div>
          <div className="text-sm text-gray-500">
            <span className="inline-flex items-center">
              <Check className="w-4 h-4 mr-1" />
              Auto-saved
            </span>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <div>
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={onPrevious}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
          </div>
          <div>
            {!isLastStep ? (
              <Button
                onClick={onNext}
                disabled={!canProceed}
              >
                Next: {steps[currentStep]?.title}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div>
                {/* Debug info */}
                <div className="text-xs text-gray-500 mb-2">
                  Debug: isLastStep={isLastStep.toString()}, canProceed={canProceed.toString()}
                </div>
                <Button
                  onClick={onGenerateInsights}
                  disabled={!canProceed}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Generate Insights
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
