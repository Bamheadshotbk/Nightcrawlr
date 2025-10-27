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
  const [mapLoaded, setMapLoaded] = useState(false);
  const routeDataRef = useRef<any>(null);
  
  // Update the ref whenever routeData changes
  routeDataRef.current = routeData;

  // Function to draw route on map
  const drawRoute = () => {
    const currentRouteData = routeDataRef.current;
    if (!mapRef.current || !currentRouteData) {
      console.log('Route drawing skipped:', { hasMap: !!mapRef.current, hasRouteData: !!currentRouteData });
      return;
    }

    console.log('Drawing route:', currentRouteData);
    
    try {
      // Remove existing route layer if it exists
      if (mapRef.current.getLayer('route')) {
        mapRef.current.removeLayer('route');
      }
      if (mapRef.current.getSource('route')) {
        mapRef.current.removeSource('route');
      }

      // Validate route data structure
      if (!currentRouteData.features || !currentRouteData.features[0] || !currentRouteData.features[0].geometry) {
        console.error('Invalid route data structure:', currentRouteData);
        return;
      }

      // Add new route source and layer
      mapRef.current.addSource('route', {
        type: 'geojson',
        data: currentRouteData,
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
          'line-color': '#8b5cf6',
          'line-width': 4,
          'line-opacity': 0.8,
        },
      });

      console.log('Route layer added successfully');

      // Fit map bounds to show the entire route
      const coordinates = currentRouteData.features[0].geometry.coordinates;
      if (coordinates && coordinates.length > 0) {
        const mapboxgl = (window as any).mapboxgl;
        const bounds = coordinates.reduce(
          (bounds: any, coord: any) => bounds.extend(coord),
          new mapboxgl.LngLatBounds(coordinates[0], coordinates[0])
        );
        mapRef.current.fitBounds(bounds, {
          padding: { top: 150, bottom: 50, left: 50, right: 50 },
          duration: 1000,
        });
        console.log('Map bounds fitted to route');
      }
    } catch (error) {
      console.error('Error drawing route on map:', error);
    }
  };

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

        // Set mapLoaded after initial load
        mapRef.current.on('load', () => {
          setMapLoaded(true);
          console.log('Map loaded successfully');
          // Draw route if it exists
          drawRoute();
        });

        // Redraw route after style reloads
        mapRef.current.on('styledata', () => {
          if (mapRef.current && mapRef.current.isStyleLoaded()) {
            console.log('Map style reloaded, redrawing route');
            setMapLoaded(true);
            // Redraw route after style is fully loaded
            setTimeout(() => drawRoute(), 100);
          }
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

    // Cleanup function to reset state when component unmounts
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        setMapLoaded(false);
      }
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && location && mapLoaded) {
      const mapboxgl = (window as any).mapboxgl;
      
      try {
        console.log('Updating location marker:', location);
        // Update or create location marker
        if (markerRef.current) {
          markerRef.current.setLngLat([location.lng, location.lat]);
          console.log('Location marker updated');
        } else {
          // Create custom marker element
          const el = document.createElement('div');
          el.className = 'location-marker';
          el.style.width = '24px';
          el.style.height = '24px';
          el.style.borderRadius = '50%';
          el.style.backgroundColor = '#8b5cf6'; // Primary color
          el.style.border = '3px solid white';
          el.style.boxShadow = '0 0 10px rgba(0,0,0,0.5)';
          el.style.zIndex = '1000';
          
          markerRef.current = new mapboxgl.Marker(el)
            .setLngLat([location.lng, location.lat])
            .addTo(mapRef.current);
          console.log('Location marker created');
        }

        // Only fly to location if there's no active route
        // (route fitBounds will handle view when route is active)
        if (!routeData) {
          mapRef.current.flyTo({
            center: [location.lng, location.lat],
            zoom: 14,
            essential: true,
          });
        }
      } catch (error) {
        console.error('Error updating map location:', error);
      }

      // Reverse geocode to get street name (only when map is loaded)
      if (mapLoaded) {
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
    }
  }, [location, onStreetChange, mapLoaded, routeData]);

  // Draw route on map when routeData changes
  useEffect(() => {
    if (mapLoaded && routeData) {
      drawRoute();
    }
  }, [routeData, mapLoaded]);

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
