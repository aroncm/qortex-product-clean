import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Laptop, ChartLine, Building } from "lucide-react";

interface AudienceCardProps {
  name: string;
  rationale: string;
  demographics: string | object;
  matchLevel: "High Match" | "Medium Match" | "Low Match";
  icon?: string;
  onExport?: () => void;
}

const iconMap: Record<string, any> = {
  laptop: Laptop,
  "chart-line": ChartLine,
  users: Users,
  building: Building,
};

export default function AudienceCard({
  name,
  rationale,
  demographics,
  matchLevel,
  icon = "users",
  onExport,
}: AudienceCardProps) {
  // Handle demographics as either string or object
  const formatDemographics = (demo: string | object): string => {
    if (typeof demo === 'string') return demo;
    if (typeof demo === 'object' && demo !== null) {
      return Object.entries(demo)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
    }
    return 'Demographics not available';
  };
  const IconComponent = iconMap[icon] || Users;
  
  const getMatchColor = (level: string) => {
    switch (level) {
      case "High Match":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "Medium Match":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "Low Match":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getIconColor = (level: string) => {
    switch (level) {
      case "High Match":
        return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30";
      case "Medium Match":
        return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30";
      case "Low Match":
        return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30";
      default:
        return "text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800";
    }
  };

  return (
    <Card className="card-shadow hover:shadow-lg transition-all duration-200 border-border bg-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-end mb-4">
          <Badge className={`${getMatchColor(matchLevel)} font-semibold px-3 py-1 text-sm border-0`}>
            {matchLevel}
          </Badge>
        </div>
        
        <h3 className="text-lg font-semibold text-foreground mb-3 leading-tight">{name}</h3>
        
        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Rationale</h4>
            <p className="text-sm text-foreground leading-relaxed">{rationale}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Demographics</h4>
            <p className="text-sm text-foreground leading-relaxed">{formatDemographics(demographics)}</p>
          </div>
        </div>

        {onExport && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-4"
            onClick={onExport}
          >
            Export Details
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
