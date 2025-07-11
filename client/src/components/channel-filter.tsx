import { Badge } from "@/components/ui/badge";

interface ChannelFilterProps {
  selectedChannel: string;
  onChannelChange: (channel: string) => void;
  availableChannels: string[];
}

export default function ChannelFilter({ selectedChannel, onChannelChange, availableChannels }: ChannelFilterProps) {
  const allChannels = ["All", "Streaming Video", "Online Video", "Social Video", "Display", "Audio", "DOOH"];
  
  // Filter to only show channels that have data
  const visibleChannels = allChannels.filter(channel => 
    channel === "All" || availableChannels.includes(channel)
  );

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2 py-1">
        Filter by Channel:
      </span>
      {visibleChannels.map((channel) => (
        <Badge
          key={channel}
          variant={selectedChannel === channel ? "default" : "outline"}
          className={`cursor-pointer transition-colors ${
            selectedChannel === channel 
              ? "bg-blue-600 hover:bg-blue-700 text-white" 
              : "hover:bg-gray-100 dark:hover:bg-gray-700"
          }`}
          onClick={() => onChannelChange(channel)}
        >
          {channel}
        </Badge>
      ))}
    </div>
  );
}