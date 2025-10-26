import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Navigation, Repeat } from "lucide-react";
import type { RouteGenerationRequest, Route } from "@shared/schema";
import type { NowPlaying } from "@/types/music";

interface RouteConfigProps {
  mode: 'classic' | 'bpm' | 'quest';
  location: { lat: number; lng: number } | null;
  onQuestStart: () => void;
  onClose: () => void;
  onRouteCreated?: (route: Route) => void;
}

const durations = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hr' },
  { value: 120, label: '2 hr' },
];

export function RouteConfig({ mode, location, onQuestStart, onClose, onRouteCreated }: RouteConfigProps) {
  const [duration, setDuration] = useState(30);
  const [isLoop, setIsLoop] = useState(true);
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const { data: nowPlaying } = useQuery<NowPlaying | null>({
    queryKey: ["/api/music/now-playing"],
  });

  const generateRouteMutation = useMutation<Route>({
    mutationFn: async (): Promise<Route> => {
      if (!location) throw new Error('Location not available');

      const request: RouteGenerationRequest = {
        startLocation: location,
        mode,
        routeType: isLoop ? 'loop' : 'out-and-back',
        duration,
        description: description || undefined,
        musicContext: mode === 'bpm' && nowPlaying ? {
          trackName: nowPlaying.trackName,
          artist: nowPlaying.artist,
          bpm: nowPlaying.bpm,
          energy: nowPlaying.analysis?.energy,
        } : undefined,
      };

      const response = await apiRequest("POST", "/api/routes/generate", request);
      return await response.json();
    },
    onSuccess: (route: Route) => {
      toast({
        title: "Route Generated!",
        description: "Your late night drive is ready.",
      });
      
      if (onRouteCreated) {
        onRouteCreated(route);
      }
      
      if (mode === 'quest') {
        onQuestStart();
      }
      
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label className="text-base font-semibold mb-3 block">Drive Duration</Label>
          <div className="grid grid-cols-4 gap-2">
            {durations.map((d) => (
              <Button
                key={d.value}
                variant={duration === d.value ? "default" : "outline"}
                className="h-12"
                onClick={() => setDuration(d.value)}
                data-testid={`button-duration-${d.value}`}
              >
                {d.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-3">
            {isLoop ? <Repeat className="h-5 w-5 text-muted-foreground" /> : <Navigation className="h-5 w-5 text-muted-foreground" />}
            <div>
              <Label htmlFor="route-type" className="text-base font-medium">
                {isLoop ? 'Loop Route' : 'Out & Back'}
              </Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isLoop ? 'Return to starting point' : 'Drive out and return same way'}
              </p>
            </div>
          </div>
          <Switch
            id="route-type"
            checked={isLoop}
            onCheckedChange={setIsLoop}
            data-testid="switch-route-type"
          />
        </div>

        {mode === 'classic' && (
          <div className="space-y-2">
            <Label htmlFor="description" className="text-base font-semibold">
              Describe Your Ideal Drive
            </Label>
            <Textarea
              id="description"
              placeholder="e.g., 'misty coastal roads with ocean views and minimal traffic' or 'winding mountain passes through pine forests'"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-32 resize-none bg-card/50 backdrop-blur"
              maxLength={300}
              data-testid="input-description"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                AI will interpret your description and select matching scenery
              </p>
              <span className="text-xs text-muted-foreground tabular-nums">
                {description.length}/300
              </span>
            </div>
          </div>
        )}

        {mode === 'bpm' && (
          <div className="p-4 rounded-lg border bg-card/50 backdrop-blur">
            <p className="text-sm text-muted-foreground">
              Connect your music service to generate routes that match your current track's tempo and energy.
            </p>
          </div>
        )}

        {mode === 'quest' && (
          <div className="p-4 rounded-lg border border-primary/30 bg-primary/5">
            <p className="text-sm">
              <span className="font-semibold text-primary">Quest Mode</span> will create an immersive story using real local history and legends from your area. Make choices at key intersections to shape your adventure.
            </p>
          </div>
        )}
      </div>

      <Button
        size="lg"
        className="w-full h-16 text-lg font-semibold"
        onClick={() => generateRouteMutation.mutate()}
        disabled={generateRouteMutation.isPending || !location}
        data-testid="button-generate-route"
      >
        {generateRouteMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Generating Route...
          </>
        ) : (
          `Start ${mode === 'quest' ? 'Quest' : 'Drive'}`
        )}
      </Button>
    </div>
  );
}
