import { ArrowUpDown, Download, Eye } from "lucide-react";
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Content Recommendations</h3>
          <p className="text-sm text-muted-foreground">Grouped by audience with resonance scores</p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {recommendations.length} Recommendations
        </Badge>
      </div>
      
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[200px] text-foreground font-semibold">Audience Name</TableHead>
              <TableHead className="text-center text-foreground font-semibold">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 p-0 h-auto font-semibold"
                  onClick={toggleSort}
                >
                  Resonance Score
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-foreground font-semibold">Content Profiles</TableHead>
              <TableHead className="text-foreground font-semibold">Category</TableHead>
              <TableHead className="w-[100px] text-center text-foreground font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRecommendations.map((recommendation, index) => (
              <TableRow key={index} className="hover:bg-muted/30 transition-colors">
                <TableCell>
                  <div className="font-medium text-foreground">{recommendation.audienceName}</div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg text-lg font-bold ${getResonanceColor(recommendation.resonanceScore)}`}>
                      {recommendation.resonanceScore}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    {recommendation.contentProfiles.map((profile, idx) => (
                      <Badge key={idx} variant="outline" className="mr-1 mb-1">
                        {profile}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getCategoryColor(recommendation.category)}>
                    {recommendation.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-primary/10 hover:bg-primary/20 text-primary border-primary/20"
                        >
                          <Eye className="h-4 w-4 mr-1" />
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
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium mb-2">Resonance Score</h4>
                                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg text-xl font-bold ${getResonanceColor(recommendation.resonanceScore)}`}>
                                  {recommendation.resonanceScore}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium mb-2">Category</h4>
                                <Badge className={getCategoryColor(recommendation.category)}>
                                  {recommendation.category}
                                </Badge>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Content Profiles</h4>
                              <div className="space-y-1">
                                {recommendation.contentProfiles.map((profile, idx) => (
                                  <Badge key={idx} variant="outline" className="mr-2 mb-2">
                                    {profile}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Recommended Channels</h4>
                              <div className="flex flex-wrap gap-2">
                                {recommendation.channels.map((channel, idx) => (
                                  <Badge key={idx} variant="secondary" className="mb-1">
                                    {channel}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Recommended Inventory</h4>
                              <div className="flex flex-wrap gap-2">
                                {recommendation.platforms.map((platform, idx) => (
                                  <Badge key={idx} variant="secondary" className="mb-1">
                                    {platform}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Recommended Platforms</h4>
                              <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary" className="mb-1">TTD</Badge>
                                <Badge variant="secondary" className="mb-1">Google DV360</Badge>
                                <Badge variant="secondary" className="mb-1">Meta Ads</Badge>
                                <Badge variant="secondary" className="mb-1">YouTube</Badge>
                                <Badge variant="secondary" className="mb-1">Roku</Badge>
                                <Badge variant="secondary" className="mb-1">NBC Universal Ads</Badge>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Rationale</h4>
                              <p className="text-muted-foreground">{recommendation.rationale}</p>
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
                          </div>
                        </ScrollArea>
                      </DialogContent>
                    </Dialog>
                    
                    {onExportRecommendation && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => onExportRecommendation(recommendation)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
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