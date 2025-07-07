import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Download, Share, Users, FileText, AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import AudienceCard from "@/components/audience-card";
import ContentProfileTable from "@/components/content-profile-table";

export default function Insights() {
  const [location] = useLocation();
  const campaignId = location.split('/')[2]; // Extract from /insights/:campaignId
  const { toast } = useToast();

  // Show error state if no campaign ID is provided
  if (!campaignId) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mb-6">
                <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">Campaign Setup Required</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Insights are not available yet. Please complete your campaign setup and upload video creatives first.
                </p>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Create campaign details
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Upload video creatives
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Generate insights
                </div>
              </div>

              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3" size="lg">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go to Campaign Inputs
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  const { data: campaign, isLoading: campaignLoading, error: campaignError } = useQuery({
    queryKey: ['/api/campaigns', campaignId],
    queryFn: async () => {
      const response = await fetch(`/api/campaigns/${campaignId}`);
      if (!response.ok) {
        console.error('Failed to fetch campaign:', response.status, response.statusText);
        throw new Error('Failed to fetch campaign');
      }
      return response.json();
    },
    enabled: !!campaignId,
    retry: 3,
  });

  const { data: insights, isLoading: insightsLoading, error: insightsError } = useQuery({
    queryKey: ['/api/campaigns', campaignId, 'insights'],
    queryFn: async () => {
      const response = await fetch(`/api/campaigns/${campaignId}/insights`);
      if (!response.ok) {
        console.error('Failed to fetch insights:', response.status, response.statusText);
        throw new Error('Failed to fetch insights');
      }
      return response.json();
    },
    enabled: !!campaignId,
    retry: 3,
  });

  // Debug logging
  console.log('Campaign ID:', campaignId);
  console.log('Campaign data:', campaign);
  console.log('Insights data:', insights);
  console.log('Insights error:', insightsError);

  const handleExportAudiences = async () => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/export/audiences`);
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'audiences.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: "Audiences CSV downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export audiences.",
        variant: "destructive",
      });
    }
  };

  const handleExportContent = async () => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/export/content`);
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'content-profiles.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: "Content profiles CSV downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export content profiles.",
        variant: "destructive",
      });
    }
  };

  const handleCopyJSON = () => {
    if (insights) {
      navigator.clipboard.writeText(JSON.stringify({
        audiences: insights.audiences,
        content: insights.content
      }, null, 2));
      toast({
        title: "Copied to clipboard",
        description: "Insights JSON copied to clipboard.",
      });
    }
  };

  const handleShareInsights = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Link copied",
      description: "Insights dashboard link copied to clipboard.",
    });
  };

  if (campaignLoading || insightsLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-muted rounded w-1/2 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-48 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  // Handle errors from API calls
  if (campaignError || insightsError) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mb-6">
                <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">Insights Not Available</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Unable to load insights data. Please ensure your campaign is complete and try generating insights again.
                </p>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Create campaign details
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Upload video creatives
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Generate insights
                </div>
              </div>

              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3" size="lg">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go to Campaign Inputs
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!insights) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mb-6">
                <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">Insights Not Available</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  The insights for this campaign are not available yet. Please complete your campaign setup and generate insights first.
                </p>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Create campaign details
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Upload video creatives
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-muted rounded-full mr-3"></div>
                  Generate insights
                </div>
              </div>

              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3" size="lg">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go to Campaign Inputs
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="mb-8 card-shadow">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-2">Campaign Insights</h2>
              <p className="text-muted-foreground">
                AI-generated audience and content recommendations based on your campaign.
              </p>
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" onClick={handleExportAudiences}>
                <Download className="w-4 h-4 mr-2" />
                Export All
              </Button>
              <Button onClick={handleShareInsights}>
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Summary */}
      <Card className="mb-8 card-shadow-lg">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl font-bold text-foreground">{campaign?.name || 'Demo Campaign'}</div>
              <div className="text-sm text-muted-foreground">{campaign?.advertiser || 'TechFlow Inc.'}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Videos Analyzed</div>
              <div className="text-2xl font-bold text-foreground">{campaign?.videos?.length || 1}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Audience Segments</div>
              <div className="text-2xl font-bold text-foreground">{insights.audiences?.length || 0}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Content Profiles</div>
              <div className="text-2xl font-bold text-foreground">{insights.content?.length || 0}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audience Recommendations */}
      <Card className="mb-8 card-shadow-lg">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold text-foreground">
              <Users className="w-5 h-5 mr-2 inline text-primary" />
              Recommended Audience Segments
            </h3>
            <Button variant="outline" size="sm" onClick={handleExportAudiences}>
              <Download className="w-4 h-4 mr-2" />
              Export Audiences CSV
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {insights.audiences?.map((audience: any, index: number) => (
              <AudienceCard
                key={index}
                name={audience.name}
                rationale={audience.rationale}
                demographics={audience.demographics}
                matchLevel={audience.matchLevel}
                icon={audience.icon}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content Profile Table */}
      <Card className="mb-8 card-shadow-lg">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold text-foreground">
              <FileText className="w-5 h-5 mr-2 inline text-secondary" />
              Content Profile Recommendations
            </h3>
          </div>

          <ContentProfileTable
            profiles={insights.content || []}
            onExportCSV={handleExportContent}
            onCopyJSON={handleCopyJSON}
            onExportProfile={(profile) => {
              toast({
                title: "Profile exported",
                description: `${profile.name} profile details copied to clipboard.`,
              });
              navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
            }}
          />
        </CardContent>
      </Card>
    </main>
  );
}
