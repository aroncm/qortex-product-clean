import { Link, useLocation } from "wouter";
import { Video, Edit, ServerCog, ChartLine, Bell, User } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { id: "planning", label: "Planning", icon: Edit, path: "/" },
    { id: "analysis", label: "Analysis", icon: ServerCog, path: "/analysis" },
    { id: "insights", label: "Insights", icon: ChartLine, path: "/insights" },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Video className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-xl font-bold text-gray-900">AVIIG</h1>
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
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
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
            <button className="text-gray-400 hover:text-gray-500">
              <Bell className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">JD</span>
              </div>
              <span className="text-sm font-medium text-gray-700">John Doe</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
