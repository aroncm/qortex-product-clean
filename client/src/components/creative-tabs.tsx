import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AudienceCard from "@/components/audience-card";
import ContentRecommendationsTable from "@/components/content-recommendations-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CreativeInsight {
  creativeId: string;
  fileName: string;
  transcriptSummary: string;
  audiences: any[];
  contentProfiles: any[];
}

interface CreativeTabsProps {
  insights: CreativeInsight[];
}

export default function CreativeTabs({ insights }: CreativeTabsProps) {
  if (!insights || insights.length === 0) {
    return (
      <Card className="card-shadow">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">No insights generated yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue={insights[0].creativeId} className="w-full">
      <TabsList className="w-full overflow-x-auto flex-wrap h-auto p-1">
        {insights.map((ci) => (
          <TabsTrigger 
            key={ci.creativeId} 
            value={ci.creativeId}
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {ci.fileName || "Video"}
          </TabsTrigger>
        ))}
      </TabsList>

      {insights.map((ci) => (
        <TabsContent key={ci.creativeId} value={ci.creativeId} className="mt-6">
          <div className="space-y-8">
            {/* Audience Segments Section */}
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-foreground">
                  Audience Segments for {ci.fileName}
                </h2>
                <p className="text-muted-foreground mt-1">
                  AI-generated audience profiles based on video analysis
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ci.audiences.map((audience, index) => (
                  <AudienceCard key={index} audience={audience} index={index} />
                ))}
              </div>
            </div>

            {/* Content Recommendations Section */}
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-foreground">
                  Content Recommendations
                </h2>
                <p className="text-muted-foreground mt-1">
                  Platform-specific placement recommendations with relevance scores
                </p>
              </div>
              
              <ContentRecommendationsTable recommendations={ci.contentProfiles} />
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}