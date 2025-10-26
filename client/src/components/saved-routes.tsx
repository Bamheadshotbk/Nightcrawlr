import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Navigation, Trash2, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Route } from "@shared/schema";

interface SavedRoutesProps {
  onClose: () => void;
}

export function SavedRoutes({ onClose }: SavedRoutesProps) {
  const { data: routes, isLoading } = useQuery<Route[]>({
    queryKey: ["/api/routes"],
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!routes || routes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Navigation className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h3 className="text-xl font-semibold mb-2">No saved routes yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Start your first late night drive and save it to build your collection
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-display font-semibold mb-2">Saved Routes</h2>
        <p className="text-sm text-muted-foreground">
          Your collection of late night adventures
        </p>
      </div>

      <div className="grid gap-4">
        {routes.map((route) => (
          <Card
            key={route.id}
            className="hover-elevate active-elevate-2 cursor-pointer transition-all"
            data-testid={`card-route-${route.id}`}
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-xl truncate">{route.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="capitalize">
                      {route.mode}
                    </Badge>
                    <span className="text-xs">•</span>
                    <span className="text-xs">{route.duration} min</span>
                    <span className="text-xs">•</span>
                    <span className="text-xs capitalize">{route.routeType}</span>
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Delete route
                    }}
                    data-testid={`button-delete-${route.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {route.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {route.description}
                </p>
              )}
              {route.aiInterpretation && (
                <div className="p-3 rounded bg-primary/5 border border-primary/20">
                  <p className="text-xs font-semibold text-primary mb-1">AI Interpretation:</p>
                  <p className="text-xs text-muted-foreground">{route.aiInterpretation}</p>
                </div>
              )}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(route.createdAt).toLocaleDateString()}</span>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    // Load route
                    onClose();
                  }}
                  data-testid={`button-load-${route.id}`}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Load Route
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
