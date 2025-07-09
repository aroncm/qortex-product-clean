import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Laptop, ChartLine, Building, Eye } from "lucide-react";

interface ContentRecommendation {
  audienceName: string;
  resonanceScore: number;
  contentProfiles: string[];
  category: string;
  placements: string[];
  channels: string[];
  platforms: string[];
  rationale: string;
}

interface AudienceCardProps {
  name: string;
  rationale: string;
  demographics: string | object;
  matchLevel: "High Match" | "Medium Match" | "Low Match";
  icon?: string;
  onExport?: () => void;
  contentRecommendation?: ContentRecommendation;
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
  contentRecommendation,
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
  
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "educational":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      case "testimonial":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
      case "narrative":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "authority":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
      case "emotional":
        return "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getResonanceColor = (score: number) => {
    if (score >= 85) return "bg-green-500 text-white";
    if (score >= 70) return "bg-yellow-500 text-white";
    return "bg-red-500 text-white";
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
    <Card className="card-shadow hover:shadow-lg transition-all duration-200 border-border bg-card relative">
      {/* Top-left corner banner for match level */}
      <div className="absolute top-0 left-0 z-10">
        <div className="bg-purple-600 text-white px-3 py-1 text-xs font-semibold rounded-br-lg">
          {matchLevel}
        </div>
      </div>
      
      <CardContent className="p-6 pt-8">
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

        {/* View Content Recommendations Button */}
        {contentRecommendation && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-4 mb-2"
              >
                <Eye className="mr-2 h-4 w-4" />
                View Content Recommendations
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold">
                  Content Recommendations for {name}
                </DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="space-y-6">
                  {/* Resonance Score */}
                  <div className="flex items-center gap-4">
                    <div className="text-sm font-medium text-muted-foreground">Resonance Score:</div>
                    <Badge className={`${getResonanceColor(contentRecommendation.resonanceScore)} font-semibold px-3 py-1`}>
                      {contentRecommendation.resonanceScore}
                    </Badge>
                  </div>

                  {/* Content Profiles */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Content Profiles</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.contentProfiles.map((profile, index) => (
                        <Badge key={index} variant="secondary" className="text-sm">
                          {profile}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Category</h4>
                    <Badge className={`${getCategoryColor(contentRecommendation.category)} font-medium`}>
                      {contentRecommendation.category}
                    </Badge>
                  </div>

                  {/* Channels */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Recommended Channels</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.channels.map((channel, index) => (
                        <Badge key={index} variant="outline" className="text-sm">
                          {channel}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Platforms */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Recommended Platforms</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.platforms.map((platform, index) => (
                        <Badge key={index} variant="outline" className="text-sm">
                          {platform}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Placement Recommendations */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Placement Recommendations</h4>
                    <div className="space-y-2">
                      {contentRecommendation.placements.map((placement, index) => (
                        <div key={index} className="bg-muted/50 p-3 rounded-lg">
                          <p className="text-sm text-foreground">{placement}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rationale */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Rationale</h4>
                    <p className="text-sm text-foreground leading-relaxed bg-muted/30 p-4 rounded-lg">
                      {contentRecommendation.rationale}
                    </p>
                  </div>
                </div>
              </ScrollArea>
              <div className="flex justify-end pt-4">
                <DialogClose asChild>
                  <Button variant="outline">Close</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {onExport && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-2"
            onClick={onExport}
          >
            Export Details
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
