import { Link, useLocation } from "wouter";
import { Edit, ChartLine, Zap, Bell, User } from "lucide-react";
import { AuthNav } from "./auth-nav";

// Qortex Q Logo Component
const QortexLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={className} fill="currentColor">
    {/* Geometric Q design inspired by Qortex logo */}
    {/* Outer frame */}
    <path d="M8 8 L8 28 L20 28 L20 24 L12 24 L12 12 L28 12 L28 24 L24 24 L24 28 L32 28 L32 8 Z" />
    {/* Inner overlap creating depth */}
    <path d="M12 12 L12 20 L20 20 L20 16 L16 16 L16 12 Z" opacity="0.3" />
    {/* Q tail */}
    <path d="M20 20 L28 28 L32 28 L32 24 L28 24 L24 20 Z" />
  </svg>
);

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { id: "planning", label: "Inputs", icon: Edit, path: "/" },
    { id: "insights", label: "Insights", icon: ChartLine, path: "/insights" },
    { id: "activation", label: "Activation", icon: Zap, path: "/activation" },
  ];

  return (
    <nav className="bg-background border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <QortexLogo className="h-8 w-8 text-primary mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Agentic Video Intelligence</h1>
                <p className="text-sm text-muted-foreground">by Qortex</p>
              </div>
            </div>
            <div className="ml-8">
              <div className="flex space-x-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.path || 
                    (item.id === "analysis" && location.startsWith("/analysis")) ||
                    (item.id === "insights" && location.startsWith("/insights"));
                  
                  return (
                    <Link key={item.id} href={item.path}>
                      <button className={`px-4 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive 
                          ? "text-primary bg-primary/10" 
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      }`}>
                        <Icon className="w-4 h-4 mr-2 inline" />
                        {item.label}
                      </button>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/">
              <button className="text-base font-medium text-muted-foreground hover:text-foreground hover:underline">
                My Campaigns
              </button>
            </Link>
            <button className="text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
            </button>
            <AuthNav />
          </div>
        </div>
      </div>
    </nav>
  );
}
