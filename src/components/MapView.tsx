import React, { useEffect, useRef, useState } from 'react';
import { Hospital } from '../types';
import { MapPin, PhoneCall, ShieldCheck, Navigation } from 'lucide-react';

declare global {
  interface Window {
    google?: any;
    __GOOGLE_MAPS_API_KEY__?: string;
  }
}

interface MapViewProps {
  hospitals: Hospital[];
  selectedHospital: Hospital | null;
  onSelectHospital: (hospital: Hospital) => void;
  selectedState?: string;
  selectedDistrict?: string;
}

export const MapView: React.FC<MapViewProps> = ({
  hospitals,
  selectedHospital,
  onSelectHospital,
  selectedState = 'ALL',
  selectedDistrict = 'ALL',
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [apiConfigured, setApiConfigured] = useState(false);
  const googleMapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Check maps status or API key
  useEffect(() => {
    fetch('/api/maps-status')
      .then((res) => res.json())
      .then((data) => {
        setApiConfigured(data.configured);
      })
      .catch(() => setApiConfigured(false));
  }, []);

  // Load Google Maps JavaScript API if configured or fallback to iframe
  useEffect(() => {
    if (!apiConfigured) {
      setMapLoaded(false);
      return;
    }

    // Check if google maps is already loaded
    if ((window as any).google && (window as any).google.maps) {
      setMapLoaded(true);
      return;
    }

    // Load Google Maps script
    const scriptId = 'google-maps-js-api';
    if (document.getElementById(scriptId)) {
      setMapLoaded(true);
      return;
    }

    // Fetch key or use demo / env
    const apiKey = (window as any).__GOOGLE_MAPS_API_KEY__ || '';
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapLoaded(true);
    script.onerror = () => setMapError('Failed to load Google Maps JavaScript API');
    document.head.appendChild(script);

    return () => {
      // cleanup script if needed
    };
  }, [apiConfigured]);

  // Initialize and update Google Map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !window.google || !window.google.maps) {
      return;
    }

    // Default center: India or selected district/state center
    let centerLat = 20.5937;
    let centerLng = 78.9629;
    let zoomLevel = 5;

    if (selectedHospital) {
      centerLat = selectedHospital.latitude;
      centerLng = selectedHospital.longitude;
      zoomLevel = 15;
    } else if (hospitals.length > 0) {
      // Average lat/lng of filtered hospitals
      const valid = hospitals.filter((h) => h.latitude && h.longitude);
      if (valid.length > 0) {
        const sumLat = valid.reduce((acc, h) => acc + h.latitude, 0);
        const sumLng = valid.reduce((acc, h) => acc + h.longitude, 0);
        centerLat = sumLat / valid.length;
        centerLng = sumLng / valid.length;
        zoomLevel = valid.length === 1 ? 14 : 10;
      }
    }

    if (!googleMapInstanceRef.current) {
      googleMapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: centerLat, lng: centerLng },
        zoom: zoomLevel,
        styles: [
          {
            featureType: 'poi.medical',
            stylers: [{ visibility: 'on' }],
          },
        ],
      });
    } else {
      googleMapInstanceRef.current.setCenter({ lat: centerLat, lng: centerLng });
      googleMapInstanceRef.current.setZoom(zoomLevel);
    }

    // Clear existing markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Add markers for each hospital
    hospitals.forEach((hospital) => {
      if (!hospital.latitude || !hospital.longitude) return;

      const marker = new window.google.maps.Marker({
        position: { lat: hospital.latitude, lng: hospital.longitude },
        map: googleMapInstanceRef.current,
        title: hospital.name,
        animation: selectedHospital?.id === hospital.id ? window.google.maps.Animation.DROP : undefined,
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; max-width: 240px; font-family: inherit;">
            <div style="font-weight: 700; font-size: 14px; color: #111; margin-bottom: 4px;">${hospital.name}</div>
            <div style="font-size: 11px; color: #666; margin-bottom: 6px;">${hospital.category} • ${hospital.city}, ${hospital.district}</div>
            <div style="font-size: 11px; font-weight: 600; color: #047857; margin-bottom: 8px;">${hospital.bedCount ? hospital.bedCount + ' Beds' : 'Verified Facility'}</div>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + ' ' + hospital.city + ' ' + hospital.state)}" target="_blank" style="font-size: 11px; color: #dc2626; font-weight: 700; text-decoration: none;">Open in Google Maps →</a>
          </div>
        `,
      });

      marker.addListener('click', () => {
        infoWindow.open(googleMapInstanceRef.current, marker);
        onSelectHospital(hospital);
      });

      markersRef.current.push(marker);
    });
  }, [mapLoaded, hospitals, selectedHospital]);

  // If map is not loaded or API key not configured, fallback to iframe map view
  if (!mapLoaded || mapError) {
    const embedQuery = selectedHospital
      ? `${selectedHospital.name}, ${selectedHospital.city}, ${selectedHospital.state}, India`
      : selectedDistrict !== 'ALL'
      ? `${selectedDistrict} hospitals, ${selectedState}, India`
      : selectedState !== 'ALL'
      ? `${selectedState} hospitals, India`
      : 'Hospitals and blood banks in India';

    return (
      <div className="w-full h-full relative bg-gray-100 flex flex-col">
        <div className="p-3 bg-white border-b border-gray-100 flex items-center justify-between text-xs text-gray-600">
          <span className="flex items-center gap-1.5 font-medium">
            <MapPin className="w-4 h-4 text-red-600" />
            Showing interactive map markers for <strong className="text-gray-900">{hospitals.length}</strong> hospitals
          </span>
          <span className="text-[10px] bg-rose-50 text-red-600 px-2 py-0.5 rounded font-bold">
            Interactive Embed Mode
          </span>
        </div>
        <div className="flex-1 w-full h-[650px]">
          <iframe
            title="Google Maps Hospitals View"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            src={`https://maps.google.com/maps?q=${encodeURIComponent(embedQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
          />
        </div>
      </div>
    );
  }

  return <div ref={mapRef} className="w-full h-[650px] rounded-2xl shadow-inner" />;
};
