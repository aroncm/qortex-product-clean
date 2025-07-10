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
  premiumRating: number;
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
      case "attractions":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
      case "automotive":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      case "books and literature":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";
      case "business and finance":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300";
      case "careers":
        return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300";
      case "communication":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300";
      case "crime":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      case "disasters":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
      case "education":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      case "entertainment":
        return "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300";
      case "events":
        return "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300";
      case "family and relationships":
        return "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300";
      case "fine art":
        return "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/30 dark:text-fuchsia-300";
      case "food & drink":
        return "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300";
      case "genres":
        return "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300";
      case "healthy living":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getResonanceColor = (score: number) => {
    if (score >= 85) return "bg-green-500 text-white";
    if (score >= 70) return "bg-yellow-500 text-white";
    return "bg-red-500 text-white";
  };

  const getPremiumRatingColor = (score: number) => {
    if (score >= 75) return "bg-green-500 text-white";
    if (score >= 50) return "bg-yellow-500 text-white";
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
    <Card className="card-shadow hover:shadow-lg transition-all duration-200 border-border bg-card relative h-full flex flex-col">
      {/* Top-left corner banner for match level */}
      <div className="absolute top-0 left-0 z-10">
        <div className={`${getMatchBannerColor(matchLevel)} px-3 py-1 text-xs font-semibold rounded-br-lg`}>
          {matchLevel}
        </div>
      </div>
      
      <CardContent className="p-6 pt-8 flex-grow flex flex-col">
        <div className="flex items-start gap-3 mb-4">
          <div className={`p-2 rounded-lg ${getIconColor(matchLevel)}`}>
            <IconComponent className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-foreground leading-tight">{name}</h3>
          </div>
        </div>
        
        <div className="space-y-4 flex-grow">
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Rationale</h4>
            <p className="text-sm text-foreground leading-relaxed line-clamp-4">{rationale}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Demographics</h4>
            <p className="text-sm text-foreground leading-relaxed line-clamp-3">{formatDemographics(demographics)}</p>
          </div>
        </div>

        {/* Buttons section - always same height for alignment */}
        <div className="mt-auto pt-4">
          {/* View Content Recommendations Button */}
          {contentRecommendation ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full mb-3 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20"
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
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Resonance Score</h4>
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg text-xl font-bold ${getResonanceColor(contentRecommendation.resonanceScore)}`}>
                        {contentRecommendation.resonanceScore}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Premium Rating</h4>
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg text-xl font-bold ${getPremiumRatingColor(contentRecommendation.premiumRating)}`}>
                        {contentRecommendation.premiumRating}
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
                    <h4 className="font-medium mb-2">Recommended Channels</h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="mb-1">
                        Streaming Video
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Recommended Platforms (Top 5 by Premium Rating)</h4>
                    <div className="flex flex-wrap gap-2">
                      {contentRecommendation.platforms.slice(0, 5).map((platform, index) => (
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
            <div className="h-[34px] mb-3"></div>
          )}
          
          {/* Activate Audience Button */}
          <Link href={`/activation?from=${encodeURIComponent(window.location.pathname)}`}>
            <Button
              variant="outline"
              size="sm"
              className="w-full bg-primary hover:bg-primary/90 text-black border-primary"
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
