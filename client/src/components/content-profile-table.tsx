import { ArrowUpDown, Download, Copy, Eye, ExternalLink, X } from "lucide-react";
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

interface ContentProfile {
  name: string;
  description: string;
  score: number;
  category: string;
  rationale: string;
  contentPieces?: string[];
}

interface ContentProfileTableProps {
  profiles: ContentProfile[];
  onExportProfile?: (profile: ContentProfile) => void;
}

export default function ContentProfileTable({
  profiles,
  onExportProfile,
}: ContentProfileTableProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-green-500";
    if (score >= 70) return "bg-yellow-500";
    return "bg-red-500";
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

  // Map media channels and platforms for demo data
  const getMediaChannel = (index: number) => {
    const channels = ["Web", "CTV", "Mobile", "DOOH"];
    return channels[index % channels.length];
  };

  const getPlatform = (index: number) => {
    const platforms = ["Google DV360", "YouTube", "LinkedIn", "NBC Universal Ads"];
    return platforms[index % platforms.length];
  };

  return (
    <div className="mb-8">

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Profile Name
                  <Button variant="ghost" size="sm" className="ml-1 p-1">
                    <ArrowUpDown className="w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Resonance Score
                  <Button variant="ghost" size="sm" className="ml-1 p-1">
                    <ArrowUpDown className="w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Content Category
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Content Targeting
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Media Channel
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Platform
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Rationale
                </TableHead>
                <TableHead className="font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((profile, index) => (
                <TableRow key={index} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="text-sm font-medium text-gray-900">{profile.name}</div>
                    <div className="text-sm text-gray-500">{profile.description}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <div className="flex-1 mr-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getScoreColor(profile.score)}`}
                            style={{ width: `${profile.score}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{profile.score}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs font-medium ${getCategoryColor(profile.category)}`}>
                      {profile.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs text-gray-600 max-w-sm">
                      {profile.contentPieces && profile.contentPieces.length > 0 ? (
                        <div className="space-y-2">
                          <ul className="space-y-1">
                            {profile.contentPieces.slice(0, 2).map((piece, idx) => (
                              <li key={idx} className="truncate">• {piece.split(' - ')[0]}</li>
                            ))}
                          </ul>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="link" size="sm" className="h-auto p-0 text-xs text-blue-600 hover:text-blue-800 font-medium">
                                <Eye className="w-3 h-3 mr-1" />
                                View all {profile.contentPieces.length} recommendations
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] bg-white">
                              <DialogHeader className="bg-white flex flex-row items-center justify-between">
                                <DialogTitle className="text-xl font-semibold text-gray-900 bg-white">
                                  Content Targeting: {profile.name}
                                </DialogTitle>
                                <DialogClose asChild>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 bg-white hover:bg-gray-100">
                                    <X className="h-4 w-4 text-gray-700" />
                                  </Button>
                                </DialogClose>
                              </DialogHeader>
                              <ScrollArea className="h-[60vh] pr-4 bg-white">
                                <div className="space-y-4 bg-white">
                                  <div className="grid gap-3">
                                    {profile.contentPieces.map((piece, idx) => {
                                      const [platform, url, description] = piece.includes(' - ') 
                                        ? [piece.split(':')[0], piece.split(' - ')[0].split(': ')[1], piece.split(' - ')[1]]
                                        : [piece.split(':')[0], piece.split(': ')[1], ''];
                                      return (
                                        <div key={idx} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 bg-white">
                                          <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                              <Badge variant="outline" className="mb-2 text-xs bg-gray-100 border-gray-300 text-gray-700">
                                                {platform}
                                              </Badge>
                                              <div className="text-sm font-medium text-gray-900 bg-white">
                                                {description || url}
                                              </div>
                                              {url && url.startsWith('http') && (
                                                <div className="text-xs text-gray-600 mt-1 break-all bg-white">
                                                  {url}
                                                </div>
                                              )}
                                            </div>
                                            {url && url.startsWith('http') && (
                                              <Button variant="ghost" size="sm" asChild className="bg-white hover:bg-gray-100">
                                                <a href={url} target="_blank" rel="noopener noreferrer">
                                                  <ExternalLink className="w-4 h-4 text-gray-700" />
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
                        <span className="text-gray-400 italic">Content examples not available</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs bg-white border-gray-300 text-gray-700">
                      {getMediaChannel(index)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900 font-medium bg-white">
                      {getPlatform(index)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900 max-w-xs">{profile.rationale}</div>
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
