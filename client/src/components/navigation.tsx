import { Link, useLocation } from "wouter";
import { Edit, ServerCog, ChartLine, Bell, User } from "lucide-react";

// Qortex Q Logo Component
const QortexLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor">
    <path d="M16 2C8.3 2 2 8.3 2 16s6.3 14 14 14 14-6.3 14-14S23.7 2 16 2zm0 24c-5.5 0-10-4.5-10-10S10.5 6 16 6s10 4.5 10 10-4.5 10-10 10z"/>
    <path d="M20.8 12.2c-.4-.4-1-.4-1.4 0L16 15.6l-3.4-3.4c-.4-.4-1-.4-1.4 0s-.4 1 0 1.4L14.6 17l-3.4 3.4c-.4.4-.4 1 0 1.4.2.2.5.3.7.3s.5-.1.7-.3L16 18.4l3.4 3.4c.2.2.5.3.7.3s.5-.1.7-.3c.4-.4.4-1 0-1.4L17.4 17l3.4-3.4c.4-.4.4-1 0-1.4z"/>
    <text x="16" y="20" textAnchor="middle" fontSize="8" fontWeight="bold" fill="currentColor">Q</text>
  </svg>
);

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { id: "planning", label: "Inputs", icon: Edit, path: "/" },
    { id: "analysis", label: "Analysis", icon: ServerCog, path: "/analysis" },
    { id: "insights", label: "Insights", icon: ChartLine, path: "/insights" },
  ];

  return (
    <nav className="bg-background border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <QortexLogo className="h-8 w-8 text-primary mr-3" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Agentic Video Intelligence</h1>
                <p className="text-xs text-muted-foreground">Resonance Score Generator</p>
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
                      <button className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
            <button className="text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">JD</span>
              </div>
              <span className="text-sm font-medium text-foreground">John Doe</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
