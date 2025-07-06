import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Laptop, ChartLine, Building } from "lucide-react";

interface AudienceCardProps {
  name: string;
  rationale: string;
  demographics: string;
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
  const IconComponent = iconMap[icon] || Users;
  
  const getMatchColor = (level: string) => {
    switch (level) {
      case "High Match":
        return "bg-green-100 text-green-800";
      case "Medium Match":
        return "bg-yellow-100 text-yellow-800";
      case "Low Match":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getIconColor = (level: string) => {
    switch (level) {
      case "High Match":
        return "text-green-600 bg-green-100";
      case "Medium Match":
        return "text-yellow-600 bg-yellow-100";
      case "Low Match":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getIconColor(matchLevel)}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <Badge className={`text-xs font-medium ${getMatchColor(matchLevel)}`}>
            {matchLevel}
          </Badge>
        </div>
        
        <h4 className="font-semibold text-gray-900 mb-2">{name}</h4>
        <p className="text-sm text-gray-600 mb-3">{rationale}</p>
        
        {demographics && (
          <div className="text-xs text-gray-500 mb-3">
            <span className="font-medium">Demographics:</span> {demographics}
          </div>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onExport}
          className="w-full text-xs bg-gray-50 hover:bg-gray-100 text-gray-700"
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}
