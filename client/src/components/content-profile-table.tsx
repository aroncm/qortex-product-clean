import { ArrowUpDown, Download, Copy, Eye, ExternalLink, X } from "lucide-react";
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
  premiumRating?: number;
  contentProfiles: string[];
  category: string;
  placements: string[];
  channels: string[];
  platforms: string[];
  rationale: string;
}

interface ContentProfileTableProps {
  recommendations: ContentRecommendation[];
  onExportProfile?: (recommendation: ContentRecommendation) => void;
}

export default function ContentProfileTable({
  recommendations,
  onExportProfile,
}: ContentProfileTableProps) {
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
        return "bg-blue-100 text-blue-800";
      case "testimonial":
        return "bg-purple-100 text-purple-800";
      case "narrative":
        return "bg-green-100 text-green-800";
      case "authority":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Extract unique media channels and platforms from content pieces
  const getMediaChannelsFromContent = (contentPieces: string[]) => {
    const channels = new Set<string>();
    contentPieces?.forEach(piece => {
      const platform = piece.split(':')[0].toLowerCase();
      if (platform.includes('youtube')) channels.add('CTV/Streaming');
      else if (platform.includes('website') || platform.includes('blog')) channels.add('Web');
      else if (platform.includes('tv')) channels.add('Linear TV');
      else if (platform.includes('podcast')) channels.add('Streaming Audio');
      else if (platform.includes('instagram')) channels.add('Mobile/Social');
      else if (platform.includes('platform')) channels.add('Digital Platform');
      else channels.add('Multi-Channel');
    });
    return Array.from(channels);
  };

  const getPlatformsFromContent = (contentPieces: string[]) => {
    const platforms = new Set<string>();
    contentPieces?.forEach(piece => {
      const platform = piece.split(':')[0];
      if (platform.toLowerCase().includes('youtube')) platforms.add('YouTube');
      else if (platform.toLowerCase().includes('website')) platforms.add('Programmatic Display');
      else if (platform.toLowerCase().includes('tv')) platforms.add('Linear TV Buys');
      else if (platform.toLowerCase().includes('podcast')) platforms.add('Audio DSP');
      else if (platform.toLowerCase().includes('instagram')) platforms.add('Meta Ads');
      else if (platform.toLowerCase().includes('blog')) platforms.add('Content Networks');
      else platforms.add('Direct Buys');
    });
    return Array.from(platforms);
  };

  return (
    <div className="mb-8">

      <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 border-border">
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Profile Name
                  <Button variant="ghost" size="sm" className="ml-1 p-1">
                    <ArrowUpDown className="w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Resonance Score
                  <Button variant="ghost" size="sm" className="ml-1 p-1">
                    <ArrowUpDown className="w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Content Category (IAB 3.1)
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Content Targeting
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Media Channel
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Platform
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Rationale
                </TableHead>
                <TableHead className="font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((profile, index) => (
                <TableRow key={index} className="hover:bg-muted/30 border-border">
                  <TableCell>
                    <div className="text-sm font-medium text-foreground">{profile.name}</div>
                    <div className="text-sm text-muted-foreground">{profile.description}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <div className="flex-1 mr-3">
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getScoreColor(profile.score)}`}
                            style={{ width: `${profile.score}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{profile.score}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs font-medium ${getCategoryColor(profile.category)}`}>
                      {profile.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs text-muted-foreground max-w-sm">
                      {profile.contentPieces && profile.contentPieces.length > 0 ? (
                        <div className="space-y-2">
                          <ul className="space-y-1">
                            {profile.contentPieces.slice(0, 2).map((piece, idx) => (
                              <li key={idx} className="truncate">• {piece.split(' - ')[0]}</li>
                            ))}
                          </ul>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="link" size="sm" className="h-auto p-0 text-xs text-primary hover:text-primary/80 font-medium">
                                <Eye className="w-3 h-3 mr-1" />
                                View all {profile.contentPieces.length} recommendations
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] bg-background border-border">
                              <DialogHeader className="bg-background flex flex-row items-center justify-between">
                                <DialogTitle className="text-xl font-semibold text-foreground bg-background">
                                  Content Targeting: {profile.name}
                                </DialogTitle>
                                <DialogClose asChild>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 bg-background hover:bg-muted">
                                    <X className="h-4 w-4 text-muted-foreground" />
                                  </Button>
                                </DialogClose>
                              </DialogHeader>
                              <ScrollArea className="h-[60vh] pr-4 bg-background">
                                <div className="space-y-4 bg-background">
                                  {/* Media Channels & Platforms Summary */}
                                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                                    <h4 className="text-sm font-semibold text-foreground mb-3">Channel & Platform Distribution</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-xs font-medium text-muted-foreground mb-2">Media Channels:</p>
                                        <div className="flex flex-wrap gap-1">
                                          {getMediaChannelsFromContent(profile.contentPieces || []).map((channel, idx) => (
                                            <Badge key={idx} variant="outline" className="text-xs bg-background border-border text-foreground">
                                              {channel}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <p className="text-xs font-medium text-muted-foreground mb-2">Platforms:</p>
                                        <div className="flex flex-wrap gap-1">
                                          {getPlatformsFromContent(profile.contentPieces || []).map((platform, idx) => (
                                            <Badge key={idx} variant="secondary" className="text-xs bg-primary/10 border-primary/20 text-primary">
                                              {platform}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="grid gap-3">
                                    {profile.contentPieces.map((piece, idx) => {
                                      const [platform, url, description] = piece.includes(' - ') 
                                        ? [piece.split(':')[0], piece.split(' - ')[0].split(': ')[1], piece.split(' - ')[1]]
                                        : [piece.split(':')[0], piece.split(': ')[1], ''];
                                      return (
                                        <div key={idx} className="border border-border rounded-lg p-3 hover:bg-muted/30 bg-card">
                                          <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                              <Badge variant="outline" className="mb-2 text-xs bg-muted border-border text-foreground">
                                                {platform}
                                              </Badge>
                                              <div className="text-sm font-medium text-foreground bg-card">
                                                {description || url}
                                              </div>
                                              {url && url.startsWith('http') && (
                                                <div className="text-xs text-muted-foreground mt-1 break-all bg-card">
                                                  {url}
                                                </div>
                                              )}
                                            </div>
                                            {url && url.startsWith('http') && (
                                              <Button variant="ghost" size="sm" asChild className="bg-card hover:bg-muted">
                                                <a href={url} target="_blank" rel="noopener noreferrer">
                                                  <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                                </a>
                                              </Button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </ScrollArea>
                            </DialogContent>
                          </Dialog>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic">Content examples not available</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {getMediaChannelsFromContent(profile.contentPieces || []).slice(0, 2).map((channel, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs bg-background border-border text-foreground">
                            {channel}
                          </Badge>
                        ))}
                        {getMediaChannelsFromContent(profile.contentPieces || []).length > 2 && (
                          <Badge variant="outline" className="text-xs bg-muted border-border text-muted-foreground">
                            +{getMediaChannelsFromContent(profile.contentPieces || []).length - 2}
                          </Badge>
                        )}
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="link" size="sm" className="h-auto p-0 text-xs text-primary hover:text-primary/80 font-medium">
                            <Eye className="w-3 h-3 mr-1" />
                            View all channels
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] bg-background border-border">
                          <DialogHeader className="bg-background flex flex-row items-center justify-between">
                            <DialogTitle className="text-xl font-semibold text-foreground bg-background">
                              Media Channel Opportunities: {profile.name}
                            </DialogTitle>
                            <DialogClose asChild>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 bg-background hover:bg-muted">
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </DialogClose>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4 bg-background">
                            <div className="space-y-3 bg-background">
                              {getMediaChannelsFromContent(profile.contentPieces || []).map((channel, idx) => (
                                <div key={idx} className="border border-border rounded-lg p-3 bg-card">
                                  <Badge variant="outline" className="mb-2 text-xs bg-background border-border text-foreground">
                                    {channel}
                                  </Badge>
                                  <div className="text-sm text-muted-foreground">
                                    Available across {profile.contentPieces?.filter(piece => 
                                      getMediaChannelsFromContent([piece]).includes(channel)
                                    ).length} content targeting opportunities
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {getPlatformsFromContent(profile.contentPieces || []).slice(0, 2).map((platform, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs bg-background border-border text-foreground">
                            {platform}
                          </Badge>
                        ))}
                        {getPlatformsFromContent(profile.contentPieces || []).length > 2 && (
                          <Badge variant="outline" className="text-xs bg-muted border-border text-muted-foreground">
                            +{getPlatformsFromContent(profile.contentPieces || []).length - 2}
                          </Badge>
                        )}
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="link" size="sm" className="h-auto p-0 text-xs text-primary hover:text-primary/80 font-medium">
                            <Eye className="w-3 h-3 mr-1" />
                            View all platforms
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] bg-background border-border">
                          <DialogHeader className="bg-background flex flex-row items-center justify-between">
                            <DialogTitle className="text-xl font-semibold text-foreground bg-background">
                              Platform Opportunities: {profile.name}
                            </DialogTitle>
                            <DialogClose asChild>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 bg-background hover:bg-muted">
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </DialogClose>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4 bg-background">
                            <div className="space-y-3 bg-background">
                              {getPlatformsFromContent(profile.contentPieces || []).map((platform, idx) => (
                                <div key={idx} className="border border-border rounded-lg p-3 bg-card">
                                  <Badge variant="outline" className="mb-2 text-xs bg-background border-border text-foreground">
                                    {platform}
                                  </Badge>
                                  <div className="text-sm text-muted-foreground">
                                    Available across {profile.contentPieces?.filter(piece => 
                                      getPlatformsFromContent([piece]).includes(platform)
                                    ).length} content targeting opportunities
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-foreground max-w-xs">{profile.rationale}</div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => onExportProfile?.(profile)}
                      className="text-primary hover:text-primary/80"
                    >
                      Export
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
