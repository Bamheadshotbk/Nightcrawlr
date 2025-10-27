import { useEffect, useRef, useState } from "react";

interface MapViewProps {
  location: { lat: number; lng: number } | null;
  onStreetChange?: (street: string) => void;
  routeData?: any;
}

export function MapView({ location, onStreetChange, routeData }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize Mapbox map with error handling
    if (typeof window !== 'undefined' && (window as any).mapboxgl) {
      const mapboxgl = (window as any).mapboxgl;
      mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

      try {
        mapRef.current = new mapboxgl.Map({
          container: mapContainerRef.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-98.5795, 39.8283], // Center of US
          zoom: 4,
          failIfMajorPerformanceCaveat: false, // Allow fallback rendering
        });

        mapRef.current.on('error', (e: any) => {
          console.warn('Mapbox error (non-blocking):', e);
        });

        // Add navigation controls to top-right to avoid overlap with status bar
        mapRef.current.addControl(new mapboxgl.NavigationControl({
          showCompass: true,
          showZoom: true,
          visualizePitch: true,
        }), 'top-right');
      } catch (error) {
        console.error('Failed to initialize map:', error);
        setMapError(true);
      }
    }
  }, []);

  useEffect(() => {
    if (mapRef.current && location) {
      const mapboxgl = (window as any).mapboxgl;
      
      try {
        // Update or create location marker
        if (markerRef.current) {
          markerRef.current.setLngLat([location.lng, location.lat]);
        } else {
          // Create custom marker element
          const el = document.createElement('div');
          el.className = 'location-marker';
          el.style.width = '24px';
          el.style.height = '24px';
          el.style.borderRadius = '50%';
          el.style.backgroundColor = 'hsl(var(--primary))';
          el.style.border = '3px solid white';
          el.style.boxShadow = '0 0 10px rgba(0,0,0,0.5)';
          
          markerRef.current = new mapboxgl.Marker(el)
            .setLngLat([location.lng, location.lat])
            .addTo(mapRef.current);
        }

        mapRef.current.flyTo({
          center: [location.lng, location.lat],
          zoom: 14,
          essential: true,
        });
      } catch (error) {
        console.warn('Error updating map location:', error);
      }

      // Reverse geocode to get street name
      const token = import.meta.env.VITE_MAPBOX_TOKEN || '';
      fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${location.lng},${location.lat}.json?access_token=${token}`
      )
        .then((res) => res.json())
        .then((data) => {
          const street = data.features?.[0]?.text || "Unknown Street";
          onStreetChange?.(street);
        })
        .catch(() => onStreetChange?.("Unknown Street"));
    }
  }, [location, onStreetChange]);

  // Draw route on map when routeData changes
  useEffect(() => {
    if (mapRef.current && routeData) {
      try {
        // Remove existing route layer if it exists
        if (mapRef.current.getLayer('route')) {
          mapRef.current.removeLayer('route');
        }
        if (mapRef.current.getSource('route')) {
          mapRef.current.removeSource('route');
        }

        // Add new route source and layer
        mapRef.current.addSource('route', {
          type: 'geojson',
          data: routeData,
        });

        mapRef.current.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': 'hsl(var(--primary))',
            'line-width': 4,
            'line-opacity': 0.8,
          },
        });

        // Fit map bounds to show the entire route
        const coordinates = routeData.features[0].geometry.coordinates;
        if (coordinates && coordinates.length > 0) {
          const bounds = coordinates.reduce(
            (bounds: any, coord: any) => bounds.extend(coord),
            new (window as any).mapboxgl.LngLatBounds(coordinates[0], coordinates[0])
          );
          mapRef.current.fitBounds(bounds, {
            padding: 50,
            duration: 1000,
          });
        }
      } catch (error) {
        console.warn('Error drawing route on map:', error);
      }
    }
  }, [routeData]);

  if (mapError) {
    return (
      <div className="absolute inset-0 w-full h-full bg-background flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <p className="text-muted-foreground mb-2">Map visualization unavailable</p>
          <p className="text-sm text-muted-foreground">Route planning features are still fully functional</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mapContainerRef}
      className="absolute inset-0 w-full h-full"
      data-testid="map-container"
    />
  );
}
