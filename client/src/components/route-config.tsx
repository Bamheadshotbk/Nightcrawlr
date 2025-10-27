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
  const [useManualAddress, setUseManualAddress] = useState(false);
  const [startAddress, setStartAddress] = useState('');
  const [endAddress, setEndAddress] = useState('');
  const [startCoords, setStartCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [endCoords, setEndCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geocoding, setGeocoding] = useState(false);
  const { toast } = useToast();

  const { data: nowPlaying } = useQuery<NowPlaying | null>({
    queryKey: ["/api/music/now-playing"],
  });

  const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number; address: string } | null> => {
    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    if (!token) {
      throw new Error('Mapbox token not configured');
    }
    
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${token}&limit=1`
    );
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      return {
        lat,
        lng,
        address: data.features[0].place_name,
      };
    }
    return null;
  };

  const handleGeocodeAddresses = async (): Promise<{
    start: { lat: number; lng: number; address: string };
    end?: { lat: number; lng: number; address: string };
  } | null> => {
    if (!startAddress) {
      toast({
        title: "Start address required",
        description: "Please enter a starting address",
        variant: "destructive",
      });
      return null;
    }

    // Validate end address for out-and-back routes
    if (!isLoop && !endAddress) {
      toast({
        title: "Destination required",
        description: "Please enter a destination address for out-and-back routes",
        variant: "destructive",
      });
      return null;
    }

    setGeocoding(true);
    try {
      const start = await geocodeAddress(startAddress);
      if (!start) {
        toast({
          title: "Geocoding failed",
          description: "Could not find the starting address",
          variant: "destructive",
        });
        setGeocoding(false);
        return null;
      }
      setStartCoords(start);

      let end = undefined;
      if (!isLoop && endAddress) {
        end = await geocodeAddress(endAddress);
        if (!end) {
          toast({
            title: "Geocoding failed",
            description: "Could not find the destination address",
            variant: "destructive",
          });
          setGeocoding(false);
          return null;
        }
        setEndCoords(end);
      }
      
      setGeocoding(false);
      return { start, end };
    } catch (error) {
      toast({
        title: "Geocoding error",
        description: "Failed to convert addresses to coordinates",
        variant: "destructive",
      });
      setGeocoding(false);
      return null;
    }
  };

  const generateRouteMutation = useMutation<Route>({
    mutationFn: async (): Promise<Route> => {
      let finalStartLocation;
      let finalEndLocation;

      if (useManualAddress) {
        // Geocode addresses if not already done
        const geocodedAddresses = startCoords && (!isLoop ? endCoords : true)
          ? { start: startCoords, end: endCoords || undefined }
          : await handleGeocodeAddresses();
        
        if (!geocodedAddresses) {
          throw new Error('Failed to geocode addresses');
        }
        
        finalStartLocation = geocodedAddresses.start;
        finalEndLocation = geocodedAddresses.end;
      } else {
        if (!location) throw new Error('Location not available');
        finalStartLocation = location;
        finalEndLocation = undefined;
      }

      const request: RouteGenerationRequest = {
        startLocation: finalStartLocation,
        endLocation: finalEndLocation,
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

        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
          <div>
            <Label htmlFor="manual-address" className="text-base font-medium">
              Enter Addresses Manually
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Plan routes from anywhere
            </p>
          </div>
          <Switch
            id="manual-address"
            checked={useManualAddress}
            onCheckedChange={(checked) => {
              setUseManualAddress(checked);
              setStartCoords(null);
              setEndCoords(null);
            }}
            data-testid="switch-manual-address"
          />
        </div>

        {useManualAddress && (
          <div className="space-y-4 p-4 rounded-lg border bg-card/50">
            <div className="space-y-2">
              <Label htmlFor="start-address" className="text-sm font-medium">
                Starting Address*
              </Label>
              <Textarea
                id="start-address"
                placeholder="e.g., 1600 Amphitheatre Parkway, Mountain View, CA"
                value={startAddress}
                onChange={(e) => {
                  setStartAddress(e.target.value);
                  setStartCoords(null);
                }}
                className="min-h-16 resize-none"
                data-testid="input-start-address"
              />
            </div>

            {!isLoop && (
              <div className="space-y-2">
                <Label htmlFor="end-address" className="text-sm font-medium">
                  Destination Address
                </Label>
                <Textarea
                  id="end-address"
                  placeholder="e.g., Pier 39, San Francisco, CA"
                  value={endAddress}
                  onChange={(e) => {
                    setEndAddress(e.target.value);
                    setEndCoords(null);
                  }}
                  className="min-h-16 resize-none"
                  data-testid="input-end-address"
                />
              </div>
            )}

            {startCoords && (
              <p className="text-xs text-green-600 dark:text-green-400">
                ✓ Addresses geocoded successfully
              </p>
            )}
          </div>
        )}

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
        disabled={generateRouteMutation.isPending || geocoding || (!useManualAddress && !location) || (useManualAddress && !startAddress)}
        data-testid="button-generate-route"
      >
        {generateRouteMutation.isPending || geocoding ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {geocoding ? 'Finding Addresses...' : 'Generating Route...'}
          </>
        ) : (
          `Start ${mode === 'quest' ? 'Quest' : 'Drive'}`
        )}
      </Button>
    </div>
  );
}
