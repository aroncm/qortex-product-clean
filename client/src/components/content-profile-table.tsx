import { ArrowUpDown, Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  onExportCSV?: () => void;
  onCopyJSON?: () => void;
  onExportProfile?: (profile: ContentProfile) => void;
}

export default function ContentProfileTable({
  profiles,
  onExportCSV,
  onCopyJSON,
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

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">
          Content Profile Recommendations
        </h3>
        <div className="flex space-x-3">
          <Button variant="outline" size="sm" onClick={onExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={onCopyJSON}>
            <Copy className="w-4 h-4 mr-2" />
            Copy JSON
          </Button>
        </div>
      </div>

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
                  Content Examples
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
                      {profile.contentPieces ? (
                        <ul className="space-y-1">
                          {profile.contentPieces.slice(0, 3).map((piece, idx) => (
                            <li key={idx} className="truncate">• {piece}</li>
                          ))}
                          {profile.contentPieces.length > 3 && (
                            <li className="text-gray-500 italic">+{profile.contentPieces.length - 3} more</li>
                          )}
                        </ul>
                      ) : (
                        <span className="text-gray-400 italic">Content examples not available</span>
                      )}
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
