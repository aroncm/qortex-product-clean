import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Activation() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="card-shadow">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="h-8 w-8 text-primary" />
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Activation Coming Soon</h2>
              <p className="text-muted-foreground">
                Media activation and campaign launch features will be available in the next release.
              </p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Link href="/">
              <Button className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Inputs</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}