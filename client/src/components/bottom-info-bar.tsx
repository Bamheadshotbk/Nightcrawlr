import { useState, useEffect } from "react";
import { Clock, MapPin, Music, Square, Flag, Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Route } from "@shared/schema";

interface BottomInfoBarProps {
  route: Route;
  currentPosition: { lat: number; lng: number } | null;
  nowPlaying?: {
    trackName?: string;
    artist?: string;
    bpm?: number;
  } | null;
  onEndRoute?: () => void;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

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

function calculateRemaining(currentStepIndex: number, steps: any[]) {
  let remainingDistance = 0;
  let remainingDuration = 0;
  
  for (let i = currentStepIndex; i < steps.length; i++) {
    remainingDistance += steps[i].distance || 0;
    remainingDuration += steps[i].duration || 0;
  }
  
  return { remainingDistance, remainingDuration };
}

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

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function getETA(seconds: number): string {
  const now = new Date();
  const eta = new Date(now.getTime() + seconds * 1000);
  return eta.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function BottomInfoBar({ route, currentPosition, nowPlaying, onEndRoute }: BottomInfoBarProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showSavedConfirmation, setShowSavedConfirmation] = useState(false);
  const { toast } = useToast();
  
  const navigationSteps = (route.routeData as any)?.navigationSteps || [];
  
  useEffect(() => {
    if (currentPosition && navigationSteps.length > 0) {
      const stepIndex = findCurrentStep(currentPosition, navigationSteps);
      setCurrentStepIndex(stepIndex);
    }
  }, [currentPosition, navigationSteps]);
  
  const { remainingDistance, remainingDuration } = calculateRemaining(currentStepIndex, navigationSteps);
  
  const isQuestMode = route.mode === 'quest';
  
  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-[80] bg-background/95 backdrop-blur-xl border-t-2 border-primary/30 shadow-2xl"
      data-testid="bottom-info-bar"
    >
      <div className="px-4 pt-4 pb-safe">
        {nowPlaying && (nowPlaying.trackName || nowPlaying.artist) && (
          <div className="mb-3 flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
            <Music className="h-5 w-5 text-primary shrink-0" />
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
        )}

        {isQuestMode && route.questStory && (
          <div className="mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Flag className="h-4 w-4 text-amber-500" />
              <div className="text-xs font-semibold text-amber-500 uppercase tracking-wide">
                Quest Mode Active
              </div>
            </div>
            <div className="text-sm text-muted-foreground line-clamp-2">
              {route.questStory}
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center">
            <div className="text-xs text-muted-foreground mb-1">Distance</div>
            <div className="text-xl md:text-2xl font-mono font-bold" data-testid="text-remaining-distance">
              {formatDistance(remainingDistance)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground mb-1">Time</div>
            <div className="text-xl md:text-2xl font-mono font-bold" data-testid="text-remaining-time">
              {formatTime(remainingDuration)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground mb-1">ETA</div>
            <div className="text-xl md:text-2xl font-mono font-bold" data-testid="text-eta">
              {getETA(remainingDuration)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant={showSavedConfirmation ? "default" : "outline"}
            className="h-12 md:h-14 text-base md:text-lg font-semibold"
            onClick={() => {
              setShowSavedConfirmation(true);
              toast({
                title: "Route Saved!",
                description: "Find it in your Saved Routes",
              });
              setTimeout(() => setShowSavedConfirmation(false), 2000);
            }}
            data-testid="button-save-route"
            disabled={showSavedConfirmation}
          >
            {showSavedConfirmation ? (
              <>
                <Check className="h-5 w-5 mr-2" />
                Saved!
              </>
            ) : (
              <>
                <Bookmark className="h-5 w-5 mr-2" />
                Save
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            className="h-12 md:h-14 text-base md:text-lg font-semibold"
            onClick={onEndRoute}
            data-testid="button-end-route"
          >
            <Square className="h-5 w-5 mr-2" />
            End
          </Button>
        </div>
      </div>
    </div>
  );
}
