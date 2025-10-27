import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface StatusBarProps {
  speed: number;
  street: string;
  distance: number;
  voiceEnabled: boolean;
  onOpenSettings?: () => void;
}

export function StatusBar({ speed, street, distance, voiceEnabled, onOpenSettings }: StatusBarProps) {
  const toggleVoiceMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/settings/voice", { enabled: !voiceEnabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  return (
    <div 
      role="button"
      tabIndex={0}
      className="fixed top-0 left-0 right-0 z-[90] h-20 backdrop-blur-xl bg-background/80 border-b border-border/50 shadow-lg cursor-pointer hover-elevate active-elevate-2"
      onClick={onOpenSettings}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenSettings?.();
        }
      }}
      data-testid="button-status-bar"
      aria-label="Tap to open route settings"
    >
      <div className="flex items-center justify-between h-full px-4 md:px-8">
        <div className="flex items-baseline gap-2">
          <div className="text-4xl md:text-5xl font-mono font-bold tabular-nums" data-testid="text-speed">
            {Math.round(speed)}
          </div>
          <div className="text-lg text-muted-foreground font-mono">mph</div>
        </div>

        <div className="flex-1 text-center px-4 max-w-md">
          <div className="text-xl md:text-2xl font-medium truncate" data-testid="text-street">
            {street}
          </div>
        </div>

        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
          <div className="hidden md:flex items-baseline gap-2">
            <div className="text-2xl font-mono font-semibold tabular-nums" data-testid="text-distance">
              {(distance / 1000).toFixed(1)}
            </div>
            <div className="text-sm text-muted-foreground font-mono">km</div>
          </div>

          <ThemeToggle />

          <Button
            size="icon"
            variant="ghost"
            onClick={() => toggleVoiceMutation.mutate()}
            disabled={toggleVoiceMutation.isPending}
            className="h-12 w-12"
            data-testid="button-toggle-voice"
            aria-label={voiceEnabled ? "Disable voice navigation" : "Enable voice navigation"}
          >
            {voiceEnabled ? (
              <Volume2 className="h-6 w-6" />
            ) : (
              <VolumeX className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
