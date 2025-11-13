import { useState, useEffect } from "react";
import { Navigation, ChevronDown, ChevronUp, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Route } from "@shared/schema";

interface TopInstructionBarProps {
  route: Route;
  currentPosition: { lat: number; lng: number } | null;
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

export function TopInstructionBar({ route, currentPosition }: TopInstructionBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  
  const navigationSteps = (route.routeData as any)?.navigationSteps || [];
  
  useEffect(() => {
    if (currentPosition && navigationSteps.length > 0) {
      const stepIndex = findCurrentStep(currentPosition, navigationSteps);
      setCurrentStepIndex(stepIndex);
    }
  }, [currentPosition, navigationSteps]);
  
  if (navigationSteps.length === 0) {
    return null;
  }
  
  const currentStep = navigationSteps[currentStepIndex];
  const currentInstruction = currentStep?.maneuver?.instruction || "Continue on route";
  const distanceToNextTurn = currentStep?.distance || 0;
  
  return (
    <>
      <div 
        className="fixed left-0 right-0 z-[80] mx-4 md:mx-8"
        style={{ top: 'max(6rem, env(safe-area-inset-top) + 6rem)' }}
        data-testid="top-instruction-bar"
      >
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="bg-background/95 backdrop-blur-xl border-2 border-primary/30 rounded-2xl shadow-2xl overflow-hidden cursor-pointer hover-elevate active-elevate-2"
          data-testid="button-expand-directions"
        >
          <div className="p-4 md:p-5">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                <Navigation className="h-7 w-7 md:h-8 md:w-8 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-lg md:text-xl font-semibold leading-tight mb-2">
                  {currentInstruction}
                </div>
                <div className="text-2xl md:text-3xl font-mono font-bold text-primary">
                  {formatDistance(distanceToNextTurn)}
                </div>
              </div>
              <div className="shrink-0 pt-2">
                {isExpanded ? (
                  <ChevronUp className="h-6 w-6 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div 
          className="fixed inset-0 z-[85] bg-background/95 backdrop-blur-sm"
          onClick={() => setIsExpanded(false)}
          data-testid="directions-overlay"
        >
          <div className="h-full flex flex-col p-4 pt-24">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">All Directions</h2>
              <button
                onClick={() => setIsExpanded(false)}
                className="p-2 rounded-lg hover-elevate active-elevate-2"
                data-testid="button-close-directions"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <Card className="divide-y">
                {navigationSteps.map((step: any, index: number) => (
                  <div
                    key={index}
                    className={`p-4 ${index === currentStepIndex ? 'bg-primary/10' : ''}`}
                    data-testid={`direction-step-${index}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`text-xs font-mono px-3 py-1.5 rounded-lg shrink-0 ${
                        index === currentStepIndex ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-base font-medium mb-1">
                          {step.maneuver?.instruction || "Continue"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDistance(step.distance || 0)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
