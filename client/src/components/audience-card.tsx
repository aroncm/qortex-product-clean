import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Laptop, ChartLine, Building, Eye, Zap } from "lucide-react";
import { Link } from "wouter";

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

  const getMatchBannerColor = (level: string) => {
    switch (level) {
      case "High Match":
        return "bg-green-500 text-white";
      case "Medium Match":
        return "bg-yellow-500 text-white";
      case "Low Match":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <Card className="card-shadow hover:shadow-lg transition-all duration-200 border-border bg-card relative">
      {/* Top-left corner banner for match level */}
      <div className="absolute top-0 left-0 z-10">
        <div className={`${getMatchBannerColor(matchLevel)} px-3 py-1 text-xs font-semibold rounded-br-lg`}>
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

        {/* Buttons section - always same height for alignment */}
        <div className="mt-4 space-y-2">
          {/* View Content Recommendations Button */}
          {contentRecommendation ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-primary/20"
              >
                <Eye className="h-4 w-4 mr-1" />
                Content Recommendations
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {contentRecommendation.audienceName} - Content Recommendation
                </DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-[500px] pr-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Resonance Score</h4>
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg text-xl font-bold ${getResonanceColor(contentRecommendation.resonanceScore)}`}>
                        {contentRecommendation.resonanceScore}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Category</h4>
                      <Badge className={getCategoryColor(contentRecommendation.category)}>
                        {contentRecommendation.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Content Profiles</h4>
                    <div className="space-y-1">
                      {contentRecommendation.contentProfiles.map((profile, index) => (
                        <Badge key={index} variant="secondary" className="mr-2 mb-2">
                          {profile}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Recommended Channels</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.channels.map((channel, index) => (
                        <Badge key={index} variant="secondary" className="mb-1">
                          {channel}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Recommended Platforms</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.platforms.map((platform, index) => (
                        <Badge key={index} variant="secondary" className="mb-1">
                          {platform}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {contentRecommendation.placements && contentRecommendation.placements.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Placement Recommendations ({contentRecommendation.placements.length})</h4>
                      <div className="space-y-2">
                        {contentRecommendation.placements.map((placement, index) => (
                          <div key={index} className="p-3 bg-muted rounded-lg">
                            <p className="text-sm text-foreground">{placement}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="font-medium mb-2">Rationale</h4>
                    <p className="text-muted-foreground">{contentRecommendation.rationale}</p>
                  </div>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
          ) : (
            <div className="h-[34px]"></div>
          )}
          
          {/* Activate Audience Button */}
          <Link href="/activation">
            <Button
              variant="outline"
              size="sm"
              className="w-full bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:hover:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700"
            >
              <Zap className="h-4 w-4 mr-1" />
              Activate Audience
            </Button>
          </Link>
        </div>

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
