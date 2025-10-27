import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { SiSpotify, SiApplemusic } from "react-icons/si";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Zap, TreePine } from "lucide-react";
import type { Settings } from "@shared/schema";

export function SettingsPanel() {
  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<Settings>) => {
      return apiRequest("PATCH", "/api/settings", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!settings) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold mb-2">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Customize your late night drive experience
        </p>
      </div>

      <div className="space-y-6">
        {/* Voice Navigation */}
        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
          <div className="space-y-0.5">
            <Label htmlFor="voice-nav" className="text-base font-medium">
              Voice Navigation
            </Label>
            <p className="text-xs text-muted-foreground">
              Enable turn-by-turn voice guidance
            </p>
          </div>
          <Switch
            id="voice-nav"
            checked={settings.voiceNavigationEnabled}
            onCheckedChange={(checked) =>
              updateSettingsMutation.mutate({ voiceNavigationEnabled: checked })
            }
            data-testid="switch-voice-navigation"
          />
        </div>

        {/* Music Service */}
        <div className="space-y-3">
          <div>
            <Label className="text-base font-medium">Music Service</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Connect your preferred music platform
            </p>
          </div>
          <RadioGroup
            value={settings.musicService}
            onValueChange={(value) =>
              updateSettingsMutation.mutate({ musicService: value as any })
            }
          >
            <div className="flex items-center space-x-3 p-4 rounded-lg border bg-card hover-elevate">
              <RadioGroupItem value="spotify" id="spotify" data-testid="radio-spotify" />
              <Label htmlFor="spotify" className="flex items-center gap-3 cursor-pointer flex-1">
                <SiSpotify className="h-8 w-8 text-[#1DB954]" />
                <div>
                  <div className="font-medium">Spotify</div>
                  <div className="text-xs text-muted-foreground">Connect Spotify account</div>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-lg border bg-card hover-elevate">
              <RadioGroupItem value="apple-music" id="apple-music" data-testid="radio-apple-music" />
              <Label htmlFor="apple-music" className="flex items-center gap-3 cursor-pointer flex-1">
                <SiApplemusic className="h-8 w-8 text-[#FA243C]" />
                <div>
                  <div className="font-medium">Apple Music</div>
                  <div className="text-xs text-muted-foreground">Connect Apple Music account</div>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-lg border bg-card hover-elevate">
              <RadioGroupItem value="none" id="none" data-testid="radio-none" />
              <Label htmlFor="none" className="cursor-pointer flex-1">
                <div className="font-medium">None</div>
                <div className="text-xs text-muted-foreground">Disable music integration</div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Units */}
        <div className="space-y-3">
          <div>
            <Label className="text-base font-medium">Speed Units</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Display speed in miles or kilometers per hour
            </p>
          </div>
          <RadioGroup
            value={settings.units}
            onValueChange={(value) =>
              updateSettingsMutation.mutate({ units: value as any })
            }
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2 p-4 rounded-lg border bg-card hover-elevate">
                <RadioGroupItem value="mph" id="mph" data-testid="radio-mph" />
                <Label htmlFor="mph" className="cursor-pointer flex-1 font-medium">
                  MPH
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-4 rounded-lg border bg-card hover-elevate">
                <RadioGroupItem value="kph" id="kph" data-testid="radio-kph" />
                <Label htmlFor="kph" className="cursor-pointer flex-1 font-medium">
                  KPH
                </Label>
              </div>
            </div>
          </RadioGroup>
        </div>

        {/* Map Style */}
        <div className="space-y-3">
          <div>
            <Label className="text-base font-medium">Map Style</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Choose your preferred map appearance
            </p>
          </div>
          <RadioGroup
            value={settings.mapStyle}
            onValueChange={(value) =>
              updateSettingsMutation.mutate({ mapStyle: value as any })
            }
          >
            <div className="space-y-2">
              {['dark', 'satellite', 'minimal'].map((style) => (
                <div key={style} className="flex items-center space-x-3 p-4 rounded-lg border bg-card hover-elevate">
                  <RadioGroupItem value={style} id={style} data-testid={`radio-map-${style}`} />
                  <Label htmlFor={style} className="cursor-pointer flex-1 font-medium capitalize">
                    {style}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </div>

        {/* Road Preference */}
        <div className="space-y-3">
          <div>
            <Label className="text-base font-medium">Road Preference</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Choose between highways and scenic backroads
            </p>
          </div>
          <div className="p-4 rounded-lg border bg-card space-y-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                <span className="font-medium">Highways</span>
              </div>
              <div className="flex items-center gap-2">
                <TreePine className="h-4 w-4" />
                <span className="font-medium">Backroads</span>
              </div>
            </div>
            <RadioGroup
              value={settings.roadPreference || 'balanced'}
              onValueChange={(value) =>
                updateSettingsMutation.mutate({ roadPreference: value as any })
              }
            >
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center space-y-2 p-3 rounded-lg border bg-background/50 hover-elevate">
                  <RadioGroupItem value="highways" id="highways" data-testid="radio-highways" />
                  <Label htmlFor="highways" className="cursor-pointer text-xs font-medium text-center">
                    Faster
                  </Label>
                </div>
                <div className="flex flex-col items-center space-y-2 p-3 rounded-lg border bg-background/50 hover-elevate">
                  <RadioGroupItem value="balanced" id="balanced" data-testid="radio-balanced" />
                  <Label htmlFor="balanced" className="cursor-pointer text-xs font-medium text-center">
                    Balanced
                  </Label>
                </div>
                <div className="flex flex-col items-center space-y-2 p-3 rounded-lg border bg-background/50 hover-elevate">
                  <RadioGroupItem value="backroads" id="backroads" data-testid="radio-backroads" />
                  <Label htmlFor="backroads" className="cursor-pointer text-xs font-medium text-center">
                    Scenic
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Emergency Pull Over */}
        <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <div className="flex items-start gap-3 mb-3">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1">
              <Label className="text-base font-medium text-destructive">Emergency Stop</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Pull over safely and pause navigation
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            className="w-full h-14"
            data-testid="button-pull-over"
          >
            Pull Over
          </Button>
        </div>
      </div>
    </div>
  );
}
