import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Download, Share, Users, FileText, AlertTriangle, ArrowLeft, Play, Video, ChevronLeft, ChevronRight, FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import AudienceCard from "@/components/audience-card";
import ContentProfileTable from "@/components/content-profile-table";
import ContentRecommendationsTable from "@/components/content-recommendations-table";
import CreativeTabs from "@/components/creative-tabs";
import { useState } from "react";

interface Campaign {
  id: string;
  name: string;
  advertiser: string;
  videos: any[];
  insights?: boolean | null;
}

interface Insights {
  id: string;
  audiences: any[];
  content: any[];
}

// Helper functions for dynamic brand styling
function getBrandGradient(advertiser: string): string {
  const advertiserLower = advertiser.toLowerCase();
  if (advertiserLower.includes('hershey')) return 'bg-gradient-to-br from-amber-600 to-orange-700';
  if (advertiserLower.includes('dove') || advertiserLower.includes('unilever')) return 'bg-gradient-to-br from-blue-500 to-blue-700';
  if (advertiserLower.includes('allstate')) return 'bg-gradient-to-br from-blue-600 to-blue-800';
  if (advertiserLower.includes('nike')) return 'bg-gradient-to-br from-gray-800 to-black';
  if (advertiserLower.includes('coca') || advertiserLower.includes('coke')) return 'bg-gradient-to-br from-red-600 to-red-800';
  if (advertiserLower.includes('domino')) return 'bg-gradient-to-br from-blue-600 to-red-600';
  return 'bg-gradient-to-br from-slate-600 to-slate-800'; // Default
}

function getBrandDisplay(advertiser: string): { main: string; sub: string } {
  const advertiserLower = advertiser.toLowerCase();
  if (advertiserLower.includes('hershey')) return { main: "HERSHEY'S", sub: "C&C" };
  if (advertiserLower.includes('dove')) return { main: "DOVE", sub: "BEAUTY" };
  if (advertiserLower.includes('unilever')) return { main: "DOVE", sub: "BEAUTY" };
  if (advertiserLower.includes('allstate')) return { main: "ALLSTATE", sub: "INSURANCE" };
  if (advertiserLower.includes('nike')) return { main: "NIKE", sub: "JUST DO IT" };
  if (advertiserLower.includes('coca') || advertiserLower.includes('coke')) return { main: "COCA-COLA", sub: "CLASSIC" };
  if (advertiserLower.includes('domino')) return { main: "DOMINO'S", sub: "PIZZA" };
  const brandName = advertiser.toUpperCase().substring(0, 8);
  return { main: brandName, sub: "BRAND" };
}

function getBrandTagline(advertiser: string, transcript: string): string {
  const advertiserLower = advertiser.toLowerCase();
  const transcriptLower = transcript.toLowerCase();
  
  if (advertiserLower.includes('hershey') || transcriptLower.includes('chocolate')) {
    return '"This is what happens when cookies catch the creamiest wave"';
  }
  if (advertiserLower.includes('dove') || transcriptLower.includes('moisturizing') || transcriptLower.includes('beauty')) {
    return '"Shaped by your beauty since 1957"';
  }
  if (advertiserLower.includes('unilever') && (transcriptLower.includes('dove') || transcriptLower.includes('beauty'))) {
    return '"Real beauty inside and out"';
  }
  if (advertiserLower.includes('allstate') || transcriptLower.includes('insurance')) {
    return '"You\'re in good hands"';
  }
  if (advertiserLower.includes('nike') || transcriptLower.includes('just do it')) {
    return '"Just Do It"';
  }
  if (advertiserLower.includes('coca') || advertiserLower.includes('coke')) {
    return '"Taste the Feeling"';
  }
  
  // Extract key phrase from transcript if available
  if (transcript && transcript.length > 20) {
    const sentences = transcript.split('.').filter(s => s.trim().length > 10);
    if (sentences.length > 0) {
      const keyPhrase = sentences[0].trim().substring(0, 60) + (sentences[0].length > 60 ? '...' : '');
      return `"${keyPhrase}"`;
    }
  }
  
  return '"Experience the difference"';
}

export default function Insights() {
  const [location] = useLocation();
  const campaignId = location.split('/')[2]; // Extract from /insights/:campaignId
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("audience");
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  
  // Query to check if user has any campaigns with insights
  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ['/api/campaigns'],
    enabled: !campaignId,
  });
  
  // Check if user has any campaigns with insights
  const hasCampaignsWithInsights = campaigns?.some(camp => camp.insights);

  // Show error state if no campaign ID is provided
  if (!campaignId) {
    // If user has campaigns with insights, direct to My Campaigns
    if (hasCampaignsWithInsights) {
      return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <div className="mb-6">
                  <FileSearch className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-foreground mb-2">Select a Campaign</h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Please select a campaign from your campaigns list to view its insights.
                  </p>
                </div>
                
                <Link href="/">
                  <Button size="lg" className="font-medium">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Go to My Campaigns
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      );
    } else {
      // If no campaigns with insights, direct to create first campaign
      return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <div className="mb-6">
                  <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-foreground mb-2">Create Your First Campaign</h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Get started by creating your first campaign and generating AI-powered insights.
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
                
                <Link href="/new-campaign">
                  <Button size="lg" className="font-medium">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Create First Campaign
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      );
    }
  }

  const { data: campaign, isLoading: campaignLoading, error: campaignError } = useQuery<Campaign>({
    queryKey: [`/api/campaigns/${campaignId}`],
    enabled: !!campaignId,
    retry: 3,
  });

  const { data: insights, isLoading: insightsLoading, error: insightsError } = useQuery<Insights>({
    queryKey: [`/api/campaigns/${campaignId}/insights`],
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
      // For per-creative format, create CSV from all creative insights
      if (isPerCreativeFormat) {
        let csvContent = 'Creative,Name,Rationale,Demographics,Match Level,Icon\n';
        creativeInsights.forEach((ci: any) => {
          ci.audiences?.forEach((audience: any) => {
            const demographics = typeof audience.demographics === 'object' 
              ? JSON.stringify(audience.demographics).replace(/"/g, '""')
              : audience.demographics;
            csvContent += `"${ci.fileName}","${audience.name}","${audience.rationale}","${demographics}","${audience.matchLevel}","${audience.icon}"\n`;
          });
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'audiences_per_creative.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: "Export successful",
          description: "Per-creative audiences CSV downloaded successfully.",
        });
      } else {
        // Original export logic for old format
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
      }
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
      // For per-creative format, create CSV from all creative insights
      if (isPerCreativeFormat) {
        let csvContent = 'Creative,Audience Name,Channel,Platforms,Placements,Content Profiles,Category (IAB 3.1),Resonance Score,Premium Rating,Rationale\n';
        creativeInsights.forEach((ci: any) => {
          ci.contentProfiles?.forEach((content: any) => {
            const platforms = Array.isArray(content.platforms) ? content.platforms.join('; ') : content.platforms;
            const placements = Array.isArray(content.placements) ? content.placements.join('; ') : content.placements;
            const profiles = Array.isArray(content.contentProfiles) ? content.contentProfiles.join('; ') : content.contentProfiles;
            csvContent += `"${ci.fileName}","${content.audienceName}","${content.channels}","${platforms}","${placements}","${profiles}","${content.category}","${content.resonanceScore}","${content.premiumRating || ''}","${content.rationale}"\n`;
          });
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'content_recommendations_per_creative.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: "Export successful",
          description: "Per-creative content recommendations CSV downloaded successfully.",
        });
      } else {
        // Original export logic for old format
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
      }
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

  // If no campaign ID in URL, redirect to My Campaigns
  if (!campaignId || campaignId === 'insights') {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mb-6">
                <FileSearch className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">Select a Campaign</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Please select a campaign from your campaigns list to view its insights.
                </p>
              </div>
              
              <Link href="/">
                <Button size="lg" className="font-medium">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Go to My Campaigns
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
                <h2 className="text-2xl font-semibold text-foreground mb-2">Insights Not Generated</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  This campaign exists but insights haven't been generated yet. Please generate insights for this campaign first.
                </p>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  Campaign details created
                </div>
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  Video creatives uploaded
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
  
  // Handle new per-creative insights format
  const creativeInsights = insights?.content || [];
  const isPerCreativeFormat = creativeInsights.length > 0 && creativeInsights[0]?.creativeId;
  
  // Get insights for the currently selected video
  let currentCreativeInsight = null;
  let transcriptSummary = null;
  
  if (isPerCreativeFormat) {
    // New format: insights are per creative
    currentCreativeInsight = creativeInsights.find((ci: any) => ci.creativeId === currentVideo?.id) || creativeInsights[selectedVideoIndex] || creativeInsights[0];
    transcriptSummary = currentCreativeInsight?.transcriptSummary;
  } else {
    // Old format: check if video has summary field
    transcriptSummary = currentVideo?.summary || videos[selectedVideoIndex]?.summary || videos[0]?.summary;
  }
  
  // For backward compatibility, handle old format or use current creative's data
  const currentAudiences = currentCreativeInsight?.audiences || (!isPerCreativeFormat ? (insights?.audiences || []) : []);
  const currentContentProfiles = currentCreativeInsight?.contentProfiles || (!isPerCreativeFormat ? creativeInsights : []);
  
  // Function to find content recommendation for an audience
  const findContentRecommendation = (audienceName: string) => {
    return currentContentProfiles.find((content: any) => 
      content.audienceName === audienceName
    );
  };
  
  // Format duration for display
  const formatDuration = (duration: string | number | null) => {
    if (!duration && duration !== 0) return "0:30"; // Default to 30 seconds if no duration
    
    // Handle duration with "s" suffix (e.g., "30s")
    let seconds = 0;
    if (typeof duration === 'string') {
      if (duration.endsWith('s')) {
        seconds = parseFloat(duration.slice(0, -1));
      } else {
        seconds = parseFloat(duration);
      }
    } else {
      seconds = duration;
    }
    
    if (isNaN(seconds) || seconds === 0) return "0:30"; // Default to 30 seconds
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
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{videos.length}</div>
              <div className="text-sm text-muted-foreground">Videos</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {currentAudiences?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Inferred Audiences</div>
            </CardContent>
          </Card>
          <Card className="bg-card border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">
                {currentContentProfiles?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Content Profiles</div>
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
              {videos.map((video: any, index: number) => (
                <div
                  key={video.id}
                  onClick={() => setSelectedVideoIndex(index)}
                  className={`relative cursor-pointer rounded-lg border-2 transition-all flex-shrink-0 overflow-hidden ${
                    selectedVideoIndex === index
                      ? 'border-primary shadow-lg scale-105'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="w-24 h-16 rounded overflow-hidden relative">
                    {/* Video Thumbnail */}
                    {video.url ? (
                      <>
                        <video
                          key={`thumb-${video.id}`}
                          className="w-full h-full object-cover"
                          muted
                          preload="metadata"
                          playsInline
                          crossOrigin="anonymous"
                          onLoadedMetadata={(e) => {
                            // Set current time to get first frame as thumbnail
                            e.currentTarget.currentTime = 0.5;
                          }}
                          onError={(e) => {
                            console.error('Video thumbnail error:', video.url, e);
                            const target = e.currentTarget;
                            console.error('Video error details:', {
                              error: target.error,
                              networkState: target.networkState,
                              readyState: target.readyState,
                              src: target.src
                            });
                          }}
                        >
                          <source src={video.url} type="video/mp4" />
                        </video>
                        <div className="absolute inset-0 flex items-center justify-center hover:bg-black/20 transition-colors">
                          <div className="bg-white/20 backdrop-blur-sm rounded-full p-1 hover:bg-white/30 transition-colors">
                            <Play className="w-2 h-2 text-white fill-white" />
                          </div>
                        </div>
                        {/* Duration badge */}
                        <div className="absolute bottom-1 right-1 text-[10px] text-white bg-black/60 rounded px-1">
                          {formatDuration(video.duration)}
                        </div>
                      </>
                    ) : (
                      // Fallback gradient if no video URL
                      <div className={`w-full h-full ${getBrandGradient(campaign?.advertiser || '')} flex items-center justify-center`}>
                        <Video className="w-6 h-6 text-white/60" />
                      </div>
                    )}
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
              <div key={`video-container-${selectedVideoIndex}`} className={`w-64 h-36 rounded-lg overflow-hidden relative ${getBrandGradient(campaign?.advertiser || '')}`}>
                {/* Dynamic Brand Video Player */}
                {currentVideo?.url ? (
                  <video
                    key={currentVideo?.id || `video-${selectedVideoIndex}`}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                    crossOrigin="anonymous"
                    onLoadedData={() => {
                      console.log(`${campaign?.advertiser || 'Brand'} video loaded`);
                    }}
                    onPlay={() => {
                      // Video is playing, overlay should remain hidden
                    }}
                    onError={(e) => {
                      console.error('Main video error:', currentVideo.url, e);
                      const target = e.currentTarget;
                      console.error('Main video error details:', {
                        error: target.error,
                        networkState: target.networkState,
                        readyState: target.readyState,
                        src: target.src
                      });
                    }}
                  >
                    <source src={currentVideo.url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  // Show brand gradient if no video URL
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="w-8 h-8 text-white/40" />
                  </div>
                )}
                
                {/* Dynamic Brand Video Overlay - Hidden by default */}
                <div 
                  className={`brand-overlay absolute inset-0 ${getBrandGradient(campaign?.advertiser || '')} flex flex-col items-center justify-center text-white transition-all duration-500 cursor-pointer hover:bg-opacity-90 opacity-0 pointer-events-none`}
                  onClick={(e) => {
                    const overlay = e.currentTarget;
                    if (!overlay) return;
                    
                    // Find the video element and play it
                    const parentElement = overlay.parentElement;
                    const videoElement = parentElement?.querySelector('video') as HTMLVideoElement;
                    
                    // Hide overlay
                    overlay.style.opacity = '0';
                    setTimeout(() => {
                      overlay.style.display = 'none';
                    }, 500);
                    
                    // Start video playback
                    if (videoElement) {
                      videoElement.play().catch((error) => {
                        console.log('Video playback failed:', error);
                        // If autoplay fails, just show the video controls
                        videoElement.controls = true;
                      });
                    }
                    
                    // Start a simple progress simulation
                    if (parentElement) {
                      const progressBar = document.createElement('div');
                      progressBar.className = 'absolute bottom-0 left-0 h-1 bg-white';
                      progressBar.style.transition = 'width 30s ease-linear';
                      progressBar.style.width = '0%';
                      parentElement.appendChild(progressBar);
                      setTimeout(() => {
                        if (progressBar.style) {
                          progressBar.style.width = '100%';
                        }
                      }, 100);
                    }
                  }}
                >
                  <div className="text-center mb-3">
                    <div className="text-2xl font-bold tracking-wider mb-1">{getBrandDisplay(campaign?.advertiser || '').main}</div>
                    <div className="text-sm font-medium">{getBrandDisplay(campaign?.advertiser || '').sub}</div>
                  </div>
                  <div className="text-xs opacity-90 text-center px-2 leading-tight mb-2">
                    {getBrandTagline(campaign?.advertiser || '', currentVideo?.transcript || '')}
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
                  {formatDuration(currentVideo?.duration)}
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
            
            {/* Right side content area - Creative Insights */}
            <div className="flex-1 pl-8">
              <div className="h-full flex flex-col pt-2 pr-8">
                <h3 className="text-xl font-semibold text-foreground mb-3">Creative Insights Summary</h3>
                <div className="flex-1 overflow-y-auto">
                  {transcriptSummary ? (
                    <p className="text-base text-foreground/80 leading-relaxed pr-4">
                      {transcriptSummary}
                    </p>
                  ) : (
                    <p className="text-base text-muted-foreground italic">
                      No creative insights available for this video
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insights - Always show tabs structure */}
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
              <ContentRecommendationsTable
                recommendations={currentContentProfiles || []}
                onExportRecommendation={(recommendation) => {
                  toast({
                    title: "Profile exported",
                    description: `Profile details copied to clipboard.`,
                  });
                  navigator.clipboard.writeText(JSON.stringify(recommendation, null, 2));
                }}
              />
            )}
          </TabsContent>
        </Tabs>
    </main>
  );
}
