import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertCircle, Pause, Play, Square, ChevronDown, ChevronUp, Navigation, Music, Clock, MapPin } from "lucide-react";
import type { Route } from "@shared/schema";

interface NavigationPanelProps {
  route: Route;
  currentPosition: { lat: number; lng: number } | null;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  isPaused?: boolean;
  nowPlaying?: {
    trackName?: string;
    artist?: string;
    bpm?: number;
  } | null;
}

// Calculate distance between two points in meters
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Find the current navigation step based on position
function findCurrentStep(position: { lat: number; lng: number }, steps: any[]): number {
  if (!steps || steps.length === 0) return 0;
  
  let minDistance = Infinity;
  let closestStepIndex = 0;
  
  steps.forEach((step, index) => {
    if (step.maneuver?.location) {
      const [lon, lat] = step.maneuver.location;
      const distance = calculateDistance(position.lat, position.lng, lat, lon);
      if (distance < minDistance) {
        minDistance = distance;
        closestStepIndex = index;
      }
    }
  });
  
  return closestStepIndex;
}

// Calculate remaining distance and time from current step
function calculateRemaining(currentStepIndex: number, steps: any[]) {
  let remainingDistance = 0;
  let remainingDuration = 0;
  
  for (let i = currentStepIndex; i < steps.length; i++) {
    remainingDistance += steps[i].distance || 0;
    remainingDuration += steps[i].duration || 0;
  }
  
  return { remainingDistance, remainingDuration };
}

// Format distance for display
function formatDistance(meters: number, imperial: boolean = true): string {
  if (imperial) {
    const miles = meters / 1609.34;
    if (miles < 0.1) {
      const feet = meters * 3.28084;
      return `${Math.round(feet)} ft`;
    }
    return `${miles.toFixed(1)} mi`;
  } else {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }
}

// Format time for display
function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function NavigationPanel({
  route,
  currentPosition,
  onPause,
  onResume,
  onStop,
  isPaused = false,
  nowPlaying,
}: NavigationPanelProps) {
  const [isDirectionsExpanded, setIsDirectionsExpanded] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  
  // Extract navigation steps from route data
  const navigationSteps = (route.routeData as any)?.navigationSteps || [];
  const estimatedDuration = (route.routeData as any)?.estimatedDuration || route.duration * 60;
  
  // Debug logging
  console.log('NavigationPanel - Route data:', {
    hasRouteData: !!route.routeData,
    hasNavigationSteps: navigationSteps.length > 0,
    stepsCount: navigationSteps.length,
    estimatedDuration,
    routeDataKeys: route.routeData ? Object.keys(route.routeData) : [],
  });
  
  // Update current step based on position
  useEffect(() => {
    if (currentPosition && navigationSteps.length > 0) {
      const stepIndex = findCurrentStep(currentPosition, navigationSteps);
      setCurrentStepIndex(stepIndex);
    }
  }, [currentPosition, navigationSteps]);
  
  const currentStep = navigationSteps[currentStepIndex];
  const { remainingDistance, remainingDuration } = calculateRemaining(currentStepIndex, navigationSteps);
  
  // Get instruction text from current step
  const currentInstruction = currentStep?.maneuver?.instruction || "Continue on route";
  const distanceToNextTurn = currentStep?.distance || 0;
  
  return (
    <div className="space-y-4">
      {/* Current Navigation Instruction */}
      {navigationSteps.length > 0 && (
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-primary/10 shrink-0">
              <Navigation className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground mb-1">Next Maneuver</div>
              <div className="font-medium text-lg mb-2">{currentInstruction}</div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono">{formatDistance(distanceToNextTurn)}</span>
                </div>
                {remainingDuration > 0 && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-mono">{formatTime(remainingDuration)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}
      
      {/* Music Display */}
      {nowPlaying && (nowPlaying.trackName || nowPlaying.artist) && (
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Music className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">
                {nowPlaying.trackName || "Unknown Track"}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {nowPlaying.artist || "Unknown Artist"}
                {nowPlaying.bpm && <span className="ml-2">• {nowPlaying.bpm} BPM</span>}
              </div>
            </div>
          </div>
        </Card>
      )}
      
      {/* Route Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">Total</div>
          <div className="text-xl font-mono font-semibold">
            {formatDistance(route.distance || 0)}
          </div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">Remaining</div>
          <div className="text-xl font-mono font-semibold">
            {formatDistance(remainingDistance)}
          </div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">ETA</div>
          <div className="text-xl font-mono font-semibold">
            {formatTime(remainingDuration)}
          </div>
        </Card>
      </div>
      
      {/* Expandable Directions List */}
      {navigationSteps.length > 0 && (
        <Collapsible open={isDirectionsExpanded} onOpenChange={setIsDirectionsExpanded}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between"
              data-testid="button-toggle-directions"
            >
              <span>All Directions ({navigationSteps.length} steps)</span>
              {isDirectionsExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <Card className="max-h-64 overflow-y-auto">
              <div className="divide-y">
                {navigationSteps.map((step: any, index: number) => (
                  <div
                    key={index}
                    className={`p-3 ${index === currentStepIndex ? 'bg-primary/5' : ''}`}
                    data-testid={`direction-step-${index}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`text-xs font-mono px-2 py-1 rounded ${
                        index === currentStepIndex ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {step.maneuver?.instruction || "Continue"}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {formatDistance(step.distance || 0)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      )}
      
      {/* Control Buttons */}
      <div className="space-y-2">
        {isPaused ? (
          <Button
            variant="default"
            className="w-full h-12"
            onClick={onResume}
            data-testid="button-resume-route"
          >
            <Play className="h-5 w-5 mr-2" />
            Resume Navigation
          </Button>
        ) : (
          <Button
            variant="secondary"
            className="w-full h-12"
            onClick={onPause}
            data-testid="button-pause-route"
          >
            <Pause className="h-5 w-5 mr-2" />
            Pause Navigation
          </Button>
        )}

        <Button
          variant="destructive"
          className="w-full h-12"
          onClick={onStop}
          data-testid="button-stop-route"
        >
          <Square className="h-5 w-5 mr-2" />
          End Route
        </Button>
      </div>

      {/* Safety Warning */}
      <Card className="p-3 border-destructive/30 bg-destructive/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Always prioritize safety while driving. Pull over if you need to interact with the app.
          </p>
        </div>
      </Card>
    </div>
  );
}
