import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Copy, Trash2, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface CampaignCardProps {
  campaign: {
    id: string;
    name: string;
    advertiser: string;
    objective: string;
    budget: string;
    updatedAt: string;
    flightStart: string;
    flightEnd: string;
    insights?: {
      id: string;
    };
    videos?: Array<{
      id: string;
      fileName: string;
    }>;
  };
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const status = campaign.insights?.id ? "Insights Generated" : "Draft";
  const statusVariant = status === "Insights Generated" ? "success" : "secondary";

  const duplicateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/campaigns/${campaign.id}/duplicate`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Campaign duplicated",
        description: "Your campaign has been successfully duplicated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns'] });
      // Navigate to planning page with the new campaign
      setLocation(`/new-campaign`);
    },
    onError: () => {
      toast({
        title: "Duplication failed",
        description: "Failed to duplicate the campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/campaigns/${campaign.id}`);
    },
    onSuccess: () => {
      toast({
        title: "Campaign deleted",
        description: "Your campaign has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns'] });
    },
    onError: () => {
      toast({
        title: "Deletion failed",
        description: "Failed to delete the campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this campaign? This action cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  return (
    <Card className="group transition hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{campaign.advertiser}</p>
            <h3 className="font-semibold leading-tight mt-1">{campaign.name}</h3>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  if (status === "Insights Generated") {
                    setLocation(`/insights/${campaign.id}`);
                  } else {
                    // Store campaign ID for the planning page to load
                    localStorage.setItem('editingCampaignId', campaign.id);
                    setLocation('/new-campaign');
                  }
                }}
              >
                <Eye className="h-4 w-4 mr-2" />
                {status === "Insights Generated" ? "View Insights" : "Continue Editing"}
              </DropdownMenuItem>
              {status === "Draft" && (
                <DropdownMenuItem
                  onClick={() => duplicateMutation.mutate()}
                  disabled={duplicateMutation.isPending}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {campaign.videos && campaign.videos.length > 0 && (
          <p className="text-sm">
            <span className="text-muted-foreground">Creative: </span>
            <span className="text-foreground">{campaign.videos[0].fileName.replace(/\.[^/.]+$/, "")}</span>
          </p>
        )}
        <p className="text-sm">
          <span className="text-muted-foreground">Flight: </span>
          <span className="text-foreground">
            {dayjs(campaign.flightStart).format('MMM D, YYYY')} - {dayjs(campaign.flightEnd).format('MMM D, YYYY')}
          </span>
        </p>
        <div className="pt-2">
          <Badge variant={statusVariant as any}>{status}</Badge>
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        Updated {dayjs(campaign.updatedAt).fromNow()}
      </CardFooter>
    </Card>
  );
}