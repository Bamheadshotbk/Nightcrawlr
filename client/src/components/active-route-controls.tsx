import { Button } from "@/components/ui/button";
import { AlertCircle, Pause, Play, Square, MapPin, Scroll } from "lucide-react";
import type { Route } from "@shared/schema";

interface ActiveRouteControlsProps {
  route: Route;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onViewQuest?: () => void;
  isPaused?: boolean;
}

export function ActiveRouteControls({
  route,
  onPause,
  onResume,
  onStop,
  onViewQuest,
  isPaused = false,
}: ActiveRouteControlsProps) {
  const isQuestMode = route.mode === 'quest';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold mb-2">Active Route</h2>
        <p className="text-sm text-muted-foreground">
          Your {route.mode} mode drive is in progress
        </p>
      </div>

      {/* Route Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border bg-card">
          <div className="text-xs text-muted-foreground mb-1">Duration</div>
          <div className="text-2xl font-mono font-semibold">
            {route.duration}
            <span className="text-sm text-muted-foreground ml-1">min</span>
          </div>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="text-xs text-muted-foreground mb-1">Distance</div>
          <div className="text-2xl font-mono font-semibold">
            {((route.distance || 0) / 1000).toFixed(1)}
            <span className="text-sm text-muted-foreground ml-1">km</span>
          </div>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="text-xs text-muted-foreground mb-1">Type</div>
          <div className="text-2xl font-mono font-semibold capitalize">
            {route.routeType}
          </div>
        </div>
      </div>

      {/* Route Description */}
      {route.description && (
        <div className="p-4 rounded-lg border bg-card">
          <div className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
            <MapPin className="h-3 w-3" />
            <span>Route Description</span>
          </div>
          <p className="text-sm">{route.description}</p>
        </div>
      )}

      {/* Quest Story Preview (if quest mode) */}
      {isQuestMode && route.questStory && (
        <div className="p-4 rounded-lg border bg-primary/10 border-primary/30">
          <div className="text-xs text-primary mb-2 flex items-center gap-2">
            <Scroll className="h-3 w-3" />
            <span>Quest Story Available</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {route.questStory}
          </p>
          {onViewQuest && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={onViewQuest}
              data-testid="button-view-quest"
            >
              <Scroll className="h-4 w-4 mr-2" />
              View Full Story
            </Button>
          )}
        </div>
      )}

      {/* Control Buttons */}
      <div className="space-y-3">
        {isPaused ? (
          <Button
            variant="default"
            className="w-full h-14"
            onClick={onResume}
            data-testid="button-resume-route"
          >
            <Play className="h-5 w-5 mr-2" />
            Resume Navigation
          </Button>
        ) : (
          <Button
            variant="secondary"
            className="w-full h-14"
            onClick={onPause}
            data-testid="button-pause-route"
          >
            <Pause className="h-5 w-5 mr-2" />
            Pause Navigation
          </Button>
        )}

        <Button
          variant="destructive"
          className="w-full h-14"
          onClick={onStop}
          data-testid="button-stop-route"
        >
          <Square className="h-5 w-5 mr-2" />
          End Route
        </Button>
      </div>

      {/* Safety Warning */}
      <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">
              Always prioritize safety while driving. Pull over if you need to interact with the app.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
