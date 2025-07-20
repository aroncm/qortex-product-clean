import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Plus, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CampaignCard from "@/components/campaign-card";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation('/login');
    }
  }, [authLoading, user, setLocation]);

  const { data: campaigns = [], isLoading: campaignsLoading, refetch } = useQuery({
    queryKey: ['/api/campaigns'],
    enabled: !!user,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  // Refetch campaigns when navigating to dashboard
  useEffect(() => {
    if (user) {
      refetch();
    }
  }, [user, refetch]);

  if (authLoading || campaignsLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">My Campaigns</h1>
            <p className="text-lg text-muted-foreground">
              Manage your video intelligence campaigns
            </p>
          </div>
          <Link href="/">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              <Plus className="w-5 h-5 mr-2" />
              New Campaign
            </Button>
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{campaigns.length}</div>
              <p className="text-xs text-muted-foreground">
                {campaigns.filter((c: any) => c.insights?.id).length} completed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {campaigns.filter((c: any) => !c.insights?.id).length}
              </div>
              <p className="text-xs text-muted-foreground">In draft or processing</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${campaigns.reduce((sum: number, c: any) => sum + (parseFloat(c.budget) || 0), 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Across all campaigns</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {campaigns.length === 0 ? (
        <Card className="card-shadow">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <h2 className="text-2xl font-semibold text-foreground mb-2">No campaigns yet</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Create your first campaign to start generating AI-powered audience insights from your video content.
              </p>
              <Link href="/">
                <Button size="lg" className="bg-primary hover:bg-primary/90">
                  <Plus className="w-5 h-5 mr-2" />
                  Create First Campaign
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign: any) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </main>
  );
}