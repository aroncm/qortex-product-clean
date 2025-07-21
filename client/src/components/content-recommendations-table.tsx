import { ArrowUpDown, Eye, Info } from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import ChannelFilter from "./channel-filter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ContentRecommendation {
  audienceName: string;
  resonanceScore: number;
  premiumRating?: number;
  contentProfiles: string[];
  category: string;
  placements: string[];
  channels: string;
  platforms: string[];
  rationale: string;
}

interface ContentRecommendationsTableProps {
  recommendations: ContentRecommendation[];
  onExportRecommendation?: (recommendation: ContentRecommendation) => void;
}

export default function ContentRecommendationsTable({
  recommendations,
  onExportRecommendation,
}: ContentRecommendationsTableProps) {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [sortField, setSortField] = useState<'resonanceScore' | 'premiumRating'>('resonanceScore');
  const [selectedChannel, setSelectedChannel] = useState<string>("All");
  
  // Get available channels from the data
  const availableChannels = useMemo(() => {
    const channels = recommendations.map(rec => rec.channels || 'Streaming Video');
    return [...new Set(channels)];
  }, [recommendations]);

  // Filter recommendations by selected channel
  const filteredRecommendations = useMemo(() => {
    if (selectedChannel === "All") return recommendations;
    return recommendations.filter(rec => {
      return rec.channels === selectedChannel;
    });
  }, [recommendations, selectedChannel]);

  const sortedRecommendations = [...filteredRecommendations].sort((a, b) => {
    const aValue = sortField === 'resonanceScore' ? a.resonanceScore : (a.premiumRating || 0);
    const bValue = sortField === 'resonanceScore' ? b.resonanceScore : (b.premiumRating || 0);
    return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
  });

  const toggleSort = (field: 'resonanceScore' | 'premiumRating') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Determine if Premium Rating column should be shown
  const showPremiumRating = selectedChannel === "All" || selectedChannel === "Streaming Video";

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

  const getResonanceLevel = (score: number) => {
    if (score >= 85) return "High";
    if (score >= 70) return "Medium";
    return "Low";
  };

  const getPremiumLevel = (score: number) => {
    if (score >= 75) return "High";
    if (score >= 50) return "Medium";
    return "Low";
  };

  const getCategoryColor = (category: string | undefined) => {
    if (!category) return "bg-gray-500 text-white border-gray-500";
    switch (category.toLowerCase()) {
      case "attractions":
        return "bg-purple-500 text-white border-purple-500";
      case "automotive":
        return "bg-blue-500 text-white border-blue-500";
      case "books and literature":
        return "bg-amber-500 text-white border-amber-500";
      case "business and finance":
        return "bg-emerald-500 text-white border-emerald-500";
      case "careers":
        return "bg-cyan-500 text-white border-cyan-500";
      case "communication":
        return "bg-indigo-500 text-white border-indigo-500";
      case "crime":
        return "bg-red-500 text-white border-red-500";
      case "disasters":
        return "bg-orange-500 text-white border-orange-500";
      case "education":
        return "bg-blue-600 text-white border-blue-600";
      case "entertainment":
        return "bg-pink-500 text-white border-pink-500";
      case "events":
        return "bg-violet-500 text-white border-violet-500";
      case "family and relationships":
        return "bg-rose-500 text-white border-rose-500";
      case "fine art":
        return "bg-fuchsia-500 text-white border-fuchsia-500";
      case "food & drink":
        return "bg-lime-500 text-white border-lime-500";
      case "genres":
        return "bg-teal-500 text-white border-teal-500";
      case "healthy living":
        return "bg-green-500 text-white border-green-500";
      default:
        return "bg-gray-500 text-white border-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <ChannelFilter 
        selectedChannel={selectedChannel}
        onChannelChange={setSelectedChannel}
        availableChannels={availableChannels}
      />
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 border-b border-border">
              <TableHead className="w-[200px] text-foreground font-semibold text-base py-5 px-8">
                Audience Name
              </TableHead>
              <TableHead className="w-[130px] text-foreground font-semibold text-base py-5 px-8">
                Content Category (IAB 3.1)
              </TableHead>
              <TableHead className="w-[160px] text-center text-foreground font-semibold text-base py-5 px-8">
                Content Recommendations
              </TableHead>
              {showPremiumRating && (
                <TableHead className="w-[120px] text-center text-foreground font-semibold text-base py-5 px-8">
                  <Button 
                    variant="ghost" 
                    className="flex items-center gap-2 p-0 h-auto font-semibold text-base hover:bg-transparent hover:text-primary transition-colors"
                    onClick={() => toggleSort('premiumRating')}
                  >
                    Premium Rating
                    <ArrowUpDown className="h-4 w-4" />
                  </Button>
                </TableHead>
              )}
              <TableHead className="w-[140px] text-center text-foreground font-semibold text-base py-5 px-8">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 p-0 h-auto font-semibold text-base hover:bg-transparent hover:text-primary transition-colors"
                  onClick={() => toggleSort('resonanceScore')}
                >
                  Resonance Score
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRecommendations.map((recommendation, index) => (
              <TableRow key={index} className="hover:bg-muted/20 transition-all duration-200 border-b border-border/30">
                <TableCell className="py-8 px-8">
                  <div className="font-semibold text-foreground text-lg leading-tight">
                    {recommendation.audienceName}
                  </div>
                </TableCell>
                <TableCell className="py-8 px-8">
                  <Badge variant="outline" className={`${getCategoryColor(recommendation.category)} text-sm font-medium border w-32 h-12 flex items-center justify-center text-center`}>
                    {recommendation.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-center py-8 px-8">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="default"
                        className="bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 font-medium px-4 py-2"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                      <DialogHeader>
                        <DialogTitle className="text-xl">
                          {recommendation.audienceName} - Content Recommendation
                        </DialogTitle>
                      </DialogHeader>
                      <ScrollArea className="max-h-[500px] pr-4">
                        <div className="space-y-4">
                          <div className={`grid gap-6 ${recommendation.premiumRating ? 'grid-cols-3' : 'grid-cols-2'}`}>
                            <div className="text-center">
                              <h4 className="font-bold text-lg mb-3 text-foreground text-center">RESONANCE SCORE</h4>
                              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-2xl text-3xl font-black shadow-lg border-4 border-white/30 ${getResonanceColor(recommendation.resonanceScore)}`}>
                                {recommendation.resonanceScore}
                              </div>
                              <p className="text-sm text-muted-foreground mt-2 font-medium text-center">{getResonanceLevel(recommendation.resonanceScore)} - Primary Targeting Metric</p>
                            </div>
                            {recommendation.premiumRating && (
                              <div className="text-center">
                                <h4 className="font-medium text-sm mb-3 text-muted-foreground text-center">Premium Rating</h4>
                                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg text-lg font-semibold ${getPremiumRatingColor(recommendation.premiumRating || 0)}`}>
                                  {recommendation.premiumRating || "—"}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2 text-center">{getPremiumLevel(recommendation.premiumRating || 0)} - Supporting Metric</p>
                              </div>
                            )}
                            <div className="text-center">
                              <h4 className="font-medium text-sm mb-3 text-center">Content Category (IAB 3.1)</h4>
                              <div className="flex justify-center">
                                <Badge variant="outline" className={`${getCategoryColor(recommendation.category)} border w-32 h-12 flex items-center justify-center text-center`}>
                                  {recommendation.category}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Recommended Channels</h4>
                            <div className="flex flex-wrap gap-2">
                              {(Array.isArray(recommendation.channels) ? recommendation.channels : [recommendation.channels || 'Streaming Video']).map((channel, idx) => (
                                <Badge key={idx} variant="secondary" className="mb-1">
                                  {channel}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Recommended Platforms (Top 5 by Premium Rating)</h4>
                            <div className="flex flex-wrap gap-2">
                              {(recommendation.platforms || []).slice(0, 5).map((platform, idx) => (
                                <Badge key={idx} variant="secondary" className="mb-1">
                                  {platform}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          {recommendation.placements && recommendation.placements.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2">Placement Recommendations ({recommendation.placements.length})</h4>
                              <div className="space-y-2">
                                {recommendation.placements.map((placement, idx) => (
                                  <div key={idx} className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm text-foreground">{placement}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <div>
                            <h4 className="font-medium mb-2">Rationale</h4>
                            <p className="text-muted-foreground">{recommendation.rationale}</p>
                          </div>
                        </div>
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                </TableCell>
                {showPremiumRating && (
                  <TableCell className="text-center py-8 px-8">
                    <div className="flex flex-col items-center">
                      {recommendation.premiumRating ? (
                        <>
                          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-md text-sm font-semibold ${getPremiumRatingColor(recommendation.premiumRating || 0)}`}>
                            {recommendation.premiumRating || "—"}
                          </div>
                          <span className="text-xs text-muted-foreground mt-1 font-medium">{getPremiumLevel(recommendation.premiumRating || 0).toUpperCase()}</span>
                        </>
                      ) : (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex justify-center items-center">
                                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Premium Rating is only available for Streaming Video channels</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </TableCell>
                )}
                <TableCell className="text-center py-8 px-8">
                  <div className="flex flex-col items-center">
                    <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl text-3xl font-black shadow-xl border-4 border-white/30 transform hover:scale-105 transition-transform ${getResonanceColor(recommendation.resonanceScore)}`}>
                      {recommendation.resonanceScore}
                    </div>
                    <span className="text-sm text-foreground mt-2 font-bold tracking-wide">{getResonanceLevel(recommendation.resonanceScore).toUpperCase()}</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}