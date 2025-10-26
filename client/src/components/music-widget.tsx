import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Music2, ChevronDown, ChevronUp } from "lucide-react";
import { SiSpotify, SiApplemusic } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import type { NowPlaying } from "@/types/music";
import type { Settings } from "@shared/schema";

export function MusicWidget() {
  const [expanded, setExpanded] = useState(false);

  const { data: nowPlaying } = useQuery<NowPlaying | null>({
    queryKey: ["/api/music/now-playing"],
    refetchInterval: 5000, // Poll every 5 seconds
  });

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  if (!nowPlaying) {
    return (
      <Card className="w-64 p-4 backdrop-blur-xl bg-card/80 border-border/50 shadow-xl">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Music2 className="h-5 w-5" />
          <span className="text-sm">No music playing</span>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={`backdrop-blur-xl bg-card/80 border-border/50 shadow-xl transition-all ${
        expanded ? 'w-80' : 'w-64'
      }`}
      data-testid="music-widget"
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {nowPlaying.albumArt && (
            <img
              src={nowPlaying.albumArt}
              alt="Album art"
              className="w-12 h-12 rounded"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate" data-testid="text-track-name">
              {nowPlaying.trackName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {nowPlaying.artist}
            </p>
            {nowPlaying.bpm && (
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="text-xs font-mono">
                  {nowPlaying.bpm} BPM
                </Badge>
                {settings?.musicService && (
                  <div className="text-muted-foreground">
                    {settings.musicService === 'spotify' ? (
                      <SiSpotify className="h-4 w-4" />
                    ) : (
                      <SiApplemusic className="h-4 w-4" />
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            onClick={() => setExpanded(!expanded)}
            data-testid="button-toggle-music-widget"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        {expanded && nowPlaying.analysis && (
          <div className="mt-4 pt-4 border-t space-y-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">
              Mood Analysis
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-xs text-muted-foreground">Energy</span>
                <div className="h-2 bg-secondary rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${(nowPlaying.analysis.energy || 0) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Valence</span>
                <div className="h-2 bg-secondary rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${(nowPlaying.analysis.valence || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
