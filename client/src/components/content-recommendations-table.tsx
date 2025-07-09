import { ArrowUpDown, Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

interface ContentRecommendationsTableProps {
  recommendations: ContentRecommendation[];
  onExportRecommendation?: (recommendation: ContentRecommendation) => void;
}

export default function ContentRecommendationsTable({
  recommendations,
  onExportRecommendation,
}: ContentRecommendationsTableProps) {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  
  const sortedRecommendations = [...recommendations].sort((a, b) => {
    return sortOrder === 'desc' 
      ? b.resonanceScore - a.resonanceScore 
      : a.resonanceScore - b.resonanceScore;
  });

  const toggleSort = () => {
    setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
  };

  const getResonanceColor = (score: number) => {
    if (score >= 85) return "bg-green-500 text-white";
    if (score >= 70) return "bg-yellow-500 text-white";
    return "bg-red-500 text-white";
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "educational":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "testimonial":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "narrative":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "authority":
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
      case "emotional":
        return "bg-pink-500/10 text-pink-400 border-pink-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 border-b border-border">
              <TableHead className="w-[240px] text-foreground font-semibold text-base py-5 px-8">
                Audience Name
              </TableHead>
              <TableHead className="w-[140px] text-center text-foreground font-semibold text-base py-5 px-8">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 p-0 h-auto font-semibold text-base hover:bg-transparent hover:text-primary transition-colors"
                  onClick={toggleSort}
                >
                  Resonance Score
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-foreground font-semibold text-base py-5 px-8">
                Content Profiles
              </TableHead>
              <TableHead className="w-[130px] text-foreground font-semibold text-base py-5 px-8">
                Category
              </TableHead>
              <TableHead className="w-[160px] text-center text-foreground font-semibold text-base py-5 px-8">
                Recommendations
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
                <TableCell className="text-center py-8 px-8">
                  <div className="flex items-center justify-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl text-2xl font-bold shadow-lg border-2 border-white/20 ${getResonanceColor(recommendation.resonanceScore)}`}>
                      {recommendation.resonanceScore}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-8 px-8">
                  <div className="flex flex-wrap gap-2">
                    {recommendation.contentProfiles.map((profile, idx) => (
                      <Badge key={idx} variant="secondary" className="text-sm font-medium px-3 py-1 bg-secondary/20 text-secondary-foreground border border-secondary/30">
                        {profile}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="py-8 px-8">
                  <Badge variant="outline" className={`${getCategoryColor(recommendation.category)} text-sm font-medium px-4 py-2 border`}>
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
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-foreground">
                          {recommendation.audienceName} - Content Recommendation
                        </DialogTitle>
                      </DialogHeader>
                      <ScrollArea className="max-h-[600px] pr-4">
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Resonance Score</h4>
                              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-xl text-2xl font-bold shadow-lg ${getResonanceColor(recommendation.resonanceScore)}`}>
                                {recommendation.resonanceScore}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Category</h4>
                              <Badge variant="outline" className={`${getCategoryColor(recommendation.category)} text-sm font-medium px-3 py-1 border`}>
                                {recommendation.category}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Content Profiles</h4>
                            <div className="flex flex-wrap gap-2">
                              {recommendation.contentProfiles.map((profile, idx) => (
                                <Badge key={idx} variant="secondary" className="text-sm font-medium px-3 py-1">
                                  {profile}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Recommended Placements</h4>
                            <div className="flex flex-wrap gap-2">
                              {recommendation.placements.map((placement, idx) => (
                                <Badge key={idx} variant="outline" className="text-sm font-medium px-3 py-1">
                                  {placement}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Channels</h4>
                            <div className="flex flex-wrap gap-2">
                              {recommendation.channels.map((channel, idx) => (
                                <Badge key={idx} variant="outline" className="text-sm font-medium px-3 py-1">
                                  {channel}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Platforms</h4>
                            <div className="flex flex-wrap gap-2">
                              {recommendation.platforms.map((platform, idx) => (
                                <Badge key={idx} variant="outline" className="text-sm font-medium px-3 py-1">
                                  {platform}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Rationale</h4>
                            <p className="text-sm text-foreground leading-relaxed">
                              {recommendation.rationale}
                            </p>
                          </div>
                        </div>
                      </ScrollArea>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}