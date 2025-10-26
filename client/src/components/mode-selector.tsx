import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Music2, Scroll } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  selectedMode: 'classic' | 'bpm' | 'quest';
  onModeChange: (mode: 'classic' | 'bpm' | 'quest') => void;
}

const modes = [
  {
    id: 'classic' as const,
    icon: Sparkles,
    title: 'Classic',
    description: 'AI interprets your scenic description',
    features: ['Custom scenery', 'Vibe-based routing', 'Flexible interpretation'],
  },
  {
    id: 'bpm' as const,
    icon: Music2,
    title: 'BPM Mode',
    description: 'Routes adapt to your music tempo',
    features: ['Music-driven', 'Dynamic pacing', 'Beat-matched'],
  },
  {
    id: 'quest' as const,
    icon: Scroll,
    title: 'Quest Mode',
    description: 'Story unfolds with local lore',
    features: ['Interactive narrative', 'Choice-driven', 'Local history'],
  },
];

export function ModeSelector({ selectedMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-display font-semibold mb-2">Choose Your Drive Mode</h2>
        <p className="text-sm text-muted-foreground">
          Each mode offers a unique late night experience
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;

          return (
            <Card
              key={mode.id}
              className={cn(
                "cursor-pointer transition-all hover-elevate active-elevate-2",
                isSelected && "ring-2 ring-primary bg-primary/5"
              )}
              onClick={() => onModeChange(mode.id)}
              data-testid={`card-mode-${mode.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between mb-2">
                  <Icon className={cn("h-8 w-8", isSelected ? "text-primary" : "text-muted-foreground")} />
                  {isSelected && (
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  )}
                </div>
                <CardTitle className="text-xl">{mode.title}</CardTitle>
                <CardDescription className="text-sm">{mode.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1">
                  {mode.features.map((feature, idx) => (
                    <li key={idx} className="text-xs text-muted-foreground flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
