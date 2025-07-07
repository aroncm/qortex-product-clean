import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Planning from "@/pages/planning";
import Analysis from "@/pages/analysis";
import Insights from "@/pages/insights";
import Activation from "@/pages/activation";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Planning} />
      <Route path="/analysis/:campaignId" component={Analysis} />
      <Route path="/insights/:campaignId" component={Insights} />
      <Route path="/insights" component={Insights} />
      <Route path="/activation" component={Activation} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
