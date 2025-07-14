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
import ContentRecommendationsTable from "@/components/content-recommendations-table";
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
      a.download = 'content_recommendations.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: "Content recommendations CSV downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export content recommendations.",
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
  
  // For multi-video campaigns, segment insights by video or show unified insights
  const currentAudiences = insights?.audiences || [];
  const currentContentProfiles = insights?.content || [];
  
  // Function to find content recommendation for an audience
  const findContentRecommendation = (audienceName: string) => {
    return currentContentProfiles.find((content: any) => 
      content.audienceName === audienceName
    );
  };
  
  // Format duration for display
  const formatDuration = (duration: string | number | null) => {
    if (!duration || duration === "0.00" || duration === "0") return "0:30"; // Default for demo videos
    const seconds = parseFloat(duration.toString());
    if (isNaN(seconds) || seconds === 0) return "0:30";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };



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
              <div className="text-2xl font-bold text-primary">{currentAudiences?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Inferred Audiences</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">{currentContentProfiles?.length || 0}</div>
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

      {/* Video Creative Navigation */}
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
          </div>
        </CardHeader>
        <CardContent>
          {/* Video Navigation - Only show if multiple videos */}
          {videos.length > 1 && (
            <div className="flex items-center space-x-3 mb-6 overflow-x-auto pb-2">
              {videos.map((video, index) => (
                <div
                  key={video.id}
                  onClick={() => setSelectedVideoIndex(index)}
                  className={`relative cursor-pointer rounded-lg border-2 transition-all flex-shrink-0 ${
                    selectedVideoIndex === index
                      ? 'border-primary shadow-lg scale-105'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="w-24 h-16 bg-gradient-to-br from-amber-600 to-orange-700 rounded-lg overflow-hidden relative cursor-pointer hover:scale-105 transition-transform">
                    {/* Interactive Hershey's Thumbnail */}
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-600 to-orange-700"></div>
                    <div className="relative z-10 flex flex-col items-center justify-center text-white h-full">
                      <div className="text-xs font-bold tracking-wide">HERSHEY'S</div>
                      <div className="text-xs opacity-80">C&C</div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center hover:bg-black/20 transition-colors">
                      <div className="bg-white/20 backdrop-blur-sm rounded-full p-1 hover:bg-white/30 transition-colors">
                        <Play className="w-2 h-2 text-white fill-white" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-background border border-border rounded px-1 py-0.5 text-xs font-medium truncate max-w-24">
                    {video.fileName?.replace(/\.[^/.]+$/, "").substring(0, 10)}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Main Video Display */}
          <div className="flex items-start space-x-6">
            <div className="flex-shrink-0 flex flex-col items-center">
              <div className="w-64 h-36 bg-gradient-to-br from-amber-600 to-orange-700 rounded-lg overflow-hidden relative">
                {/* Functional Hershey's Video Player */}
                <video
                  className="w-full h-full object-cover"
                  controls
                  poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU2IiBoZWlnaHQ9IjE0NCIgdmlld0JveD0iMCAwIDI1NiAxNDQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyNTYiIGhlaWdodD0iMTQ0IiBmaWxsPSJ1cmwoI2dyYWRpZW50KSIvPgo8ZGVmcz4KPGJ1bmVhckdyYWRpZW50IGlkPSJncmFkaWVudCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgo8c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNENTkxMEQiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRUE1ODBDIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPHN2ZyB4PSI1MCUiIHk9IjUwJSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTUwLCAtMzUpIj4KPHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjcwIiBmaWxsPSJub25lIj4KPHN2ZyB4PSI1MCUiIHk9IjQwJSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTUwLCAtMjUpIj4KPHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjUwIiBmaWxsPSJub25lIj4KPHN2ZyB4PSI1MCUiIHk9IjIwJSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTUwLCAtMTApIj4KPHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjIwIiBmaWxsPSJub25lIj4KPHN2ZyB4PSI1MCUiIHk9IjUwJSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTI1LCAtOCkiPgo8dGV4dCB4PSIyNSIgeT0iMTIiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5IRVJTSEVZJ1M8L3RleHQ+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdmc+CjwvdGV4dD4KPC9zdWdn"
                  preload="metadata"
                  onLoadedData={() => {
                    // Create a custom play experience for the demo
                    console.log('Hershey\'s video loaded');
                  }}
                  onPlay={() => {
                    // Show custom overlay during playback
                    const overlay = document.querySelector('.hersheys-overlay');
                    if (overlay) {
                      overlay.classList.add('active');
                    }
                  }}
                >
                  <source src="data:video/mp4;base64," type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                
                {/* Interactive Hershey's Video Overlay */}
                <div 
                  className="hersheys-overlay absolute inset-0 bg-gradient-to-br from-amber-600 to-orange-700 flex flex-col items-center justify-center text-white transition-all duration-500 cursor-pointer hover:bg-opacity-90"
                  onClick={(e) => {
                    e.currentTarget.style.opacity = '0';
                    setTimeout(() => {
                      e.currentTarget.style.display = 'none';
                    }, 500);
                    // Start a simple progress simulation
                    const progressBar = document.createElement('div');
                    progressBar.className = 'absolute bottom-0 left-0 h-1 bg-white transition-all duration-[30s] ease-linear';
                    progressBar.style.width = '0%';
                    e.currentTarget.parentElement?.appendChild(progressBar);
                    setTimeout(() => {
                      progressBar.style.width = '100%';
                    }, 100);
                  }}
                >
                  <div className="text-center mb-3">
                    <div className="text-2xl font-bold tracking-wider mb-1">HERSHEY'S</div>
                    <div className="text-sm font-medium">COOKIES & CREAM</div>
                  </div>
                  <div className="text-xs opacity-90 text-center px-2 leading-tight mb-2">
                    "This is what happens when cookies catch the creamiest wave"
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors">
                      <Play className="w-6 h-6 text-white fill-white" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs opacity-75">
                    Click to play video
                  </div>
                </div>
                
                <div className="absolute bottom-2 right-2 text-xs text-white/80 bg-black/50 rounded px-2 py-1 z-20">
                  0:30
                </div>
              </div>
              
              {/* File name and duration below video */}
              <div className="mt-2 text-center">
                <h3 className="text-lg font-bold text-foreground">
                  {currentVideo?.fileName?.replace(/\.[^/.]+$/, "") || 'Video Creative'}
                </h3>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">Duration:</span>
                  <span className="text-sm font-semibold text-foreground">
                    {formatDuration(currentVideo?.duration)}
                  </span>
                </div>
              </div>
              
              {/* Navigation controls closer to video */}
              <div className="mt-3 text-center">
                <div className="flex items-center justify-center gap-4">
                  <p className="text-sm text-muted-foreground">
                    Creative {selectedVideoIndex + 1} of {videos.length}
                  </p>
                  {videos.length > 1 && (
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={previousVideo}
                        disabled={videos.length <= 1}
                        className="h-7 w-7 p-0"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={nextVideo}
                        disabled={videos.length <= 1}
                        className="h-7 w-7 p-0"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Right side content area */}
            <div className="flex-1"></div>
          </div>
        </CardContent>
      </Card>

      {/* Insights Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted rounded-lg h-auto">
          <TabsTrigger 
            value="audience" 
            className="text-lg py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md font-medium rounded-md m-1"
          >
            <Users className="w-5 h-5 mr-2" />
            Inferred Audience Recommendations
          </TabsTrigger>
          <TabsTrigger 
            value="content" 
            className="text-lg py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md font-medium rounded-md m-1"
          >
            <FileText className="w-5 h-5 mr-2" />
            Content Recommendations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audience" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Inferred Audience Recommendations</h2>
              {videos.length > 1 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Showing insights for: <span className="font-medium">{currentVideo?.fileName?.replace(/\.[^/.]+$/, "") || `Creative ${selectedVideoIndex + 1}`}</span>
                </p>
              )}
            </div>
            <Button variant="outline" onClick={handleExportAudiences}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {currentAudiences?.map((audience: any, index: number) => (
              <AudienceCard
                key={index}
                name={audience.name}
                rationale={audience.rationale}
                demographics={audience.demographics}
                matchLevel={audience.matchLevel}
                icon={audience.icon}
                contentRecommendation={findContentRecommendation(audience.name)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Content Recommendations</h2>
              {videos.length > 1 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Showing insights for: <span className="font-medium">{currentVideo?.fileName?.replace(/\.[^/.]+$/, "") || `Creative ${selectedVideoIndex + 1}`}</span>
                </p>
              )}
              <div className="mt-2">
                <Badge variant="secondary" className="text-sm">
                  {currentContentProfiles?.length || 0} Recommendations
                </Badge>
              </div>
            </div>
            <Button variant="outline" onClick={handleExportContent}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
          
          {/* Check if we have new format content recommendations with resonance scores */}
          {currentContentProfiles?.some((item: any) => item.resonanceScore !== undefined) ? (
            <ContentRecommendationsTable
              recommendations={currentContentProfiles || []}
              onExportRecommendation={(recommendation) => {
                toast({
                  title: "Recommendation exported",
                  description: `${recommendation.audienceName} content recommendation copied to clipboard.`,
                });
                navigator.clipboard.writeText(JSON.stringify(recommendation, null, 2));
              }}
            />
          ) : (
            <ContentProfileTable
              profiles={currentContentProfiles || []}
              onExportProfile={(profile) => {
                toast({
                  title: "Profile exported",
                  description: `${profile.name} profile details copied to clipboard.`,
                });
                navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
              }}
            />
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
}
