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
  const [locationRequested, setLocationRequested] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const questActive = activeRoute?.mode === 'quest';

  const requestLocation = () => {
    if ("geolocation" in navigator) {
      setLocationRequested(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationPermissionDenied(false);
          setLocationRequested(false);
          
          if (position.coords.speed !== null) {
            const speedMph = position.coords.speed * 2.237;
            setSpeed(settings?.units === 'kph' ? speedMph * 1.60934 : speedMph);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationRequested(false);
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
      {!location && !locationRequested && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="max-w-md p-8 rounded-2xl bg-card border shadow-2xl text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold mb-2">Night Drive</h1>
              <p className="text-muted-foreground">
                Your AI-powered late night route planner
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              {locationPermissionDenied 
                ? "Location access was denied. Please enable it in your browser settings or click below to try again."
                : "Click the button below to enable location access. Your browser will ask for permission to share your location."
              }
            </p>
            <button
              onClick={requestLocation}
              className="w-full py-4 px-6 rounded-lg bg-primary text-primary-foreground font-semibold text-lg hover-elevate active-elevate-2"
              data-testid="button-enable-location"
            >
              {locationPermissionDenied ? "Try Again" : "Enable Location & Start"}
            </button>
          </div>
        </div>
      )}
      
      {/* Loading state while waiting for permission */}
      {!location && locationRequested && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="max-w-md p-8 rounded-2xl bg-card border shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 mx-auto">
              <svg className="animate-spin h-16 w-16 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h2 className="text-xl font-semibold">Waiting for permission...</h2>
            <p className="text-sm text-muted-foreground">
              Please check your browser's address bar and allow location access when prompted.
            </p>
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
