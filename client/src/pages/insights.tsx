import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Download, Share, Users, FileText, AlertTriangle, ArrowLeft, Play, Video, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import AudienceCard from "@/components/audience-card";
import ContentProfileTable from "@/components/content-profile-table";
import { useState } from "react";

export default function Insights() {
  const [location] = useLocation();
  const campaignId = location.split('/')[2]; // Extract from /insights/:campaignId
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("audience");
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);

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

  const videos = campaign?.videos || [];
  const currentVideo = videos[selectedVideoIndex];

  const nextVideo = () => {
    setSelectedVideoIndex((prev) => (prev + 1) % videos.length);
  };

  const previousVideo = () => {
    setSelectedVideoIndex((prev) => (prev - 1 + videos.length) % videos.length);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Campaign Insights</h1>
            <p className="text-lg text-muted-foreground">
              AI-generated audience and content recommendations for {campaign?.name || 'Demo Campaign'}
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
        
        {/* Campaign Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{videos.length}</div>
              <div className="text-sm text-muted-foreground">Videos</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{insights.audiences?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Audiences</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">{insights.content?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Content Profiles</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">94%</div>
              <div className="text-sm text-muted-foreground">AI Confidence</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Video Creative Section */}
      <Card className="mb-8 bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Video className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl text-foreground">Video Creative Analysis</CardTitle>
                <p className="text-muted-foreground">Select a video to view corresponding insights</p>
              </div>
            </div>
            {videos.length > 1 && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={previousVideo}
                  disabled={videos.length <= 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  {selectedVideoIndex + 1} of {videos.length}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextVideo}
                  disabled={videos.length <= 1}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-start space-x-6">
            {/* Video Preview */}
            <div className="flex-shrink-0">
              <div className="w-48 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg overflow-hidden relative">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="relative z-10 flex flex-col items-center justify-center text-white h-full">
                  <Video className="w-8 h-8 mb-2" />
                  <div className="text-xs font-bold tracking-wide">DEMO</div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center hover:bg-black/20 transition-colors">
                  <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Video Details */}
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {currentVideo?.fileName || 'TechFlow_User_Testimonials_30s.mp4'}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <div className="font-medium text-foreground">{currentVideo?.duration || '30s'}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Resolution:</span>
                  <div className="font-medium text-foreground">{currentVideo?.resolution || '1920x1080'}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">File Size:</span>
                  <div className="font-medium text-foreground">{currentVideo?.fileSize ? (parseInt(currentVideo.fileSize) / (1024*1024)).toFixed(1) + ' MB' : '24.4 MB'}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Format:</span>
                  <div className="font-medium text-foreground">MP4</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insights Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted p-1 rounded-lg">
          <TabsTrigger 
            value="audience" 
            className="text-lg py-3 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm font-medium"
          >
            <Users className="w-5 h-5 mr-2" />
            Audience Recommendations
          </TabsTrigger>
          <TabsTrigger 
            value="content" 
            className="text-lg py-3 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm font-medium"
          >
            <FileText className="w-5 h-5 mr-2" />
            Content Recommendations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audience" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-foreground">Audience Recommendations</h2>
            <Button variant="outline" onClick={handleExportAudiences}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-foreground">Content Profile Recommendations</h2>
            <Button variant="outline" onClick={handleExportContent}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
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
        </TabsContent>
      </Tabs>
    </main>
  );
}
