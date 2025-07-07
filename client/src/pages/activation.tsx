import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Activation() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="card-shadow">
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="mb-6">
              <AlertTriangle className="h-16 w-16 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-foreground mb-2">Activation Coming Soon</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Media activation and campaign launch features will be available in the next release. Start by creating your campaign and generating insights.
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