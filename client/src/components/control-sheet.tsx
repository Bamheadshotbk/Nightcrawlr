import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModeSelector } from "@/components/mode-selector";
import { RouteConfig } from "@/components/route-config";
import { SavedRoutes } from "@/components/saved-routes";
import { SettingsPanel } from "@/components/settings-panel";
import { Map, Clock, Settings } from "lucide-react";

import type { Route } from "@shared/schema";

interface ControlSheetProps {
  location: { lat: number; lng: number } | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onQuestStart: () => void;
  onRouteCreated?: (route: Route) => void;
  manualAddressMode: boolean;
}

export function ControlSheet({ location, isOpen, onOpenChange, onQuestStart, onRouteCreated, manualAddressMode }: ControlSheetProps) {
  const [selectedMode, setSelectedMode] = useState<'classic' | 'bpm' | 'quest'>('classic');

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[60vh] md:h-[70vh] rounded-t-3xl p-0 border-t-2 border-primary/20"
      >
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-center py-4 cursor-grab active:cursor-grabbing">
            <div className="w-12 h-1.5 rounded-full bg-muted-foreground/50" />
          </div>

          <Tabs defaultValue="route" className="flex-1 flex flex-col">
            <TabsList className="w-full grid grid-cols-3 rounded-none border-b bg-transparent h-14">
              <TabsTrigger
                value="route"
                className="gap-2 data-[state=active]:bg-primary/10"
                data-testid="tab-route"
              >
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline">Route</span>
              </TabsTrigger>
              <TabsTrigger
                value="saved"
                className="gap-2 data-[state=active]:bg-primary/10"
                data-testid="tab-saved"
              >
                <Clock className="h-4 w-4" />
                <span className="hidden sm:inline">Saved</span>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="gap-2 data-[state=active]:bg-primary/10"
                data-testid="tab-settings"
              >
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto">
              <TabsContent value="route" className="m-0 p-6 space-y-6">
                <ModeSelector
                  selectedMode={selectedMode}
                  onModeChange={setSelectedMode}
                />
                <RouteConfig
                  mode={selectedMode}
                  location={location}
                  onQuestStart={onQuestStart}
                  onClose={() => onOpenChange(false)}
                  onRouteCreated={onRouteCreated}
                  manualAddressMode={manualAddressMode}
                />
              </TabsContent>

              <TabsContent value="saved" className="m-0 p-6">
                <SavedRoutes onClose={() => onOpenChange(false)} />
              </TabsContent>

              <TabsContent value="settings" className="m-0 p-6">
                <SettingsPanel />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}
