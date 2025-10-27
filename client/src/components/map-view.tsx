import { useEffect, useRef } from "react";

interface MapViewProps {
  location: { lat: number; lng: number } | null;
  onStreetChange?: (street: string) => void;
  routeData?: any;
}

export function MapView({ location, onStreetChange, routeData }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize Mapbox map
    if (typeof window !== 'undefined' && (window as any).mapboxgl) {
      const mapboxgl = (window as any).mapboxgl;
      mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [-98.5795, 39.8283], // Center of US
        zoom: 4,
      });

      mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-left');
    }
  }, []);

  useEffect(() => {
    if (mapRef.current && location) {
      const mapboxgl = (window as any).mapboxgl;
      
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
    }
  }, [routeData]);

  return (
    <div
      ref={mapContainerRef}
      className="absolute inset-0 w-full h-full"
      data-testid="map-container"
    />
  );
}
