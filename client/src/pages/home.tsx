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

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const questActive = activeRoute?.mode === 'quest';

  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          
          if (position.coords.speed !== null) {
            const speedMph = position.coords.speed * 2.237;
            setSpeed(settings?.units === 'kph' ? speedMph * 1.60934 : speedMph);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
        }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [settings?.units]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      <MapView
        location={location}
        onStreetChange={setCurrentStreet}
        routeData={activeRoute?.routeData}
      />

      <StatusBar
        speed={speed}
        street={currentStreet}
        distance={activeRoute?.distance || 0}
        voiceEnabled={settings?.voiceNavigationEnabled ?? true}
      />

      <MusicWidget />

      {questActive && activeRoute?.questStory && (
        <QuestOverlay
          questStory={activeRoute.questStory}
          onClose={() => setActiveRoute(null)}
        />
      )}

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

      <button
        onClick={() => setSheetOpen(!sheetOpen)}
        className="fixed bottom-6 right-6 z-40 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-xl hover-elevate active-elevate-2 flex items-center justify-center"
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
