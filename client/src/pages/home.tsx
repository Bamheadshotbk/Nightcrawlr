import { useState, useEffect, useRef } from "react";
import { MapView } from "@/components/map-view";
import { ControlSheet } from "@/components/control-sheet";
import { StatusBar } from "@/components/status-bar";
import { MusicWidget } from "@/components/music-widget";
import { QuestOverlay } from "@/components/quest-overlay";
import { useQuery } from "@tanstack/react-query";
import type { Settings, Route } from "@shared/schema";

export default function Home() {
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [speed, setSpeed] = useState(0);
  const [currentStreet, setCurrentStreet] = useState("Locating...");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<Route | null>(null);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const questActive = activeRoute?.mode === 'quest';

  const requestLocation = () => {
    if ("geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationPermissionDenied(false);
          
          if (position.coords.speed !== null) {
            const speedMph = position.coords.speed * 2.237;
            setSpeed(settings?.units === 'kph' ? speedMph * 1.60934 : speedMph);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          if (error.code === error.PERMISSION_DENIED) {
            setLocationPermissionDenied(true);
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
        }
      );
    }
  };

  useEffect(() => {
    // Automatically request location on mount
    requestLocation();

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [settings?.units]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      <MapView
        location={location}
        onStreetChange={setCurrentStreet}
        routeData={activeRoute?.routeData}
      />

      {/* Location Permission Prompt */}
      {!location && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="max-w-md p-8 rounded-2xl bg-card border shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-display font-bold">Enable Location Access</h2>
            <p className="text-muted-foreground">
              {locationPermissionDenied 
                ? "Location access was denied. Please enable it in your browser settings to use Night Drive."
                : "Night Drive needs your location to generate routes and track your journey. Please allow location access when prompted by your browser."
              }
            </p>
            {locationPermissionDenied && (
              <button
                onClick={requestLocation}
                className="w-full py-3 px-6 rounded-lg bg-primary text-primary-foreground font-semibold hover-elevate active-elevate-2"
                data-testid="button-request-location"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Status Bar */}
      <StatusBar
        speed={speed}
        street={currentStreet}
        distance={activeRoute?.distance || 0}
        voiceEnabled={settings?.voiceNavigationEnabled ?? true}
      />

      {/* Music Widget - Bottom Left */}
      <div className="fixed bottom-6 left-6 z-30">
        <MusicWidget />
      </div>

      {/* Quest Overlay - Full Screen */}
      {questActive && activeRoute?.questStory && (
        <QuestOverlay
          questStory={activeRoute.questStory}
          onClose={() => setActiveRoute(null)}
        />
      )}

      {/* Control Sheet - Bottom Drawer */}
      <ControlSheet
        location={location}
        isOpen={sheetOpen}
        onOpenChange={setSheetOpen}
        onQuestStart={() => {}}
        onRouteCreated={(route) => {
          setActiveRoute(route);
          setSheetOpen(false);
        }}
      />

      {/* Toggle Button - Bottom Right */}
      <button
        onClick={() => setSheetOpen(!sheetOpen)}
        className="fixed bottom-6 right-6 z-40 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-xl hover-elevate active-elevate-2 flex items-center justify-center transition-transform"
        data-testid="button-toggle-sheet"
        aria-label="Toggle control panel"
      >
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      </button>
    </div>
  );
}
