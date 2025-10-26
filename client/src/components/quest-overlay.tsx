import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";

interface QuestOverlayProps {
  questStory: string;
  onClose: () => void;
}

export function QuestOverlay({ questStory, onClose }: QuestOverlayProps) {
  const [currentStory, setCurrentStory] = useState<any>(null);

  useEffect(() => {
    try {
      const parsed = JSON.parse(questStory);
      setCurrentStory(parsed);
    } catch (error) {
      console.error('Failed to parse quest story:', error);
      setCurrentStory({
        title: "Quest Mode",
        chapter: "Chapter 1",
        narrative: "Your adventure begins...",
        localLore: "Explore the area to discover its hidden stories.",
        choices: [],
      });
    }
  }, [questStory]);

  if (!currentStory) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-500"
      data-testid="quest-overlay"
    >
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl">
        <CardHeader className="relative">
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            className="absolute right-4 top-4 h-8 w-8"
            data-testid="button-close-quest"
          >
            <X className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl font-display">{currentStory.title}</CardTitle>
          </div>
          <CardDescription>{currentStory.chapter}</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="prose prose-sm dark:prose-invert">
            <p className="text-lg leading-relaxed">{currentStory.narrative}</p>
          </div>

          {currentStory.localLore && (
            <div className="border-l-4 border-primary/30 bg-primary/5 pl-4 py-3 rounded-r">
              <p className="text-sm italic text-muted-foreground leading-relaxed">
                <span className="font-semibold text-primary not-italic">Local Lore:</span>{" "}
                {currentStory.localLore}
              </p>
            </div>
          )}

          {currentStory.choices && currentStory.choices.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Choose Your Path
              </p>
              {currentStory.choices.map((choice: any, idx: number) => (
                <Button
                  key={idx}
                  variant="outline"
                  className="w-full h-auto py-4 px-6 flex flex-col items-start text-left gap-1 hover-elevate active-elevate-2"
                  onClick={() => {
                    // In real implementation, this would trigger route update
                    onClose();
                  }}
                  data-testid={`button-quest-choice-${idx}`}
                >
                  <span className="font-semibold text-base">{choice.direction}</span>
                  <span className="text-xs text-muted-foreground">{choice.consequence}</span>
                </Button>
              ))}
              <Button
                variant="ghost"
                className="w-full"
                onClick={onClose}
                data-testid="button-continue-straight"
              >
                Continue straight ahead
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
