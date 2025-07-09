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

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 border-b-2 border-border">
              <TableHead className="w-[220px] text-foreground font-bold text-sm uppercase tracking-wide py-4 px-6">
                Audience Name
              </TableHead>
              <TableHead className="w-[140px] text-center text-foreground font-bold text-sm uppercase tracking-wide py-4 px-6">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 p-0 h-auto font-bold text-sm uppercase tracking-wide hover:bg-transparent"
                  onClick={toggleSort}
                >
                  Resonance Score
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-foreground font-bold text-sm uppercase tracking-wide py-4 px-6">
                Content Profiles
              </TableHead>
              <TableHead className="w-[120px] text-foreground font-bold text-sm uppercase tracking-wide py-4 px-6">
                Category
              </TableHead>
              <TableHead className="w-[160px] text-center text-foreground font-bold text-sm uppercase tracking-wide py-4 px-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRecommendations.map((recommendation, index) => (
              <TableRow key={index} className="hover:bg-muted/30 transition-colors border-b border-border/50">
                <TableCell className="py-6 px-6">
                  <div className="font-semibold text-foreground text-base leading-tight">
                    {recommendation.audienceName}
                  </div>
                </TableCell>
                <TableCell className="text-center py-6 px-6">
                  <div className="flex items-center justify-center">
                    <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl text-xl font-bold shadow-md ${getResonanceColor(recommendation.resonanceScore)}`}>
                      {recommendation.resonanceScore}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-6 px-6">
                  <div className="flex flex-wrap gap-2">
                    {recommendation.contentProfiles.map((profile, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs font-medium px-2 py-1">
                        {profile}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="py-6 px-6">
                  <Badge className={`${getCategoryColor(recommendation.category)} text-xs font-medium px-3 py-1`}>
                    {recommendation.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-center py-6 px-6">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 font-medium"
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
                              <Badge className={`${getCategoryColor(recommendation.category)} text-sm font-medium px-3 py-1`}>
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