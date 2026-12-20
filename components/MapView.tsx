import React, { useEffect, useRef, useState } from 'react';
import { Property } from '../types';
import { Locate, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Access the global L variable from the Leaflet CDN script
declare const L: any;

interface MapViewProps {
  properties: Property[];
}

const MapView: React.FC<MapViewProps> = ({ properties }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const clusterGroupRef = useRef<any>(null);
  const [loadingLocate, setLoadingLocate] = useState(false);
  const navigate = useNavigate();

  // Helper to format price for small marker tags
  const formatMarkerPrice = (price: number, type: 'buy' | 'rent') => {
    if (type === 'rent') {
      if (price >= 1000) {
         return `$${(price / 1000).toFixed(1)}k`;
      }
      return `$${price}`;
    }
    // Buy
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(1)}M`;
    }
    if (price >= 1000) {
      return `$${Math.round(price / 1000)}k`;
    }
    return `$${price}`;
  };

  useEffect(() => {
    // Ensure Leaflet is loaded
    if (typeof L === 'undefined') return;

    if (!mapContainerRef.current) return;

    // Initialize map if it hasn't been created yet
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false // We will add zoom control manually to top-right
      }).setView([39.8283, -98.5795], 4);
      
      // Add Zoom control to top-right
      L.control.zoom({
        position: 'topright'
      }).addTo(mapInstanceRef.current);

      // Add a nice light tile layer (CartoDB Positron)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(mapInstanceRef.current);
    }

    // Initialize Cluster Group
    if (!clusterGroupRef.current) {
      clusterGroupRef.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        spiderfyOnMaxZoom: true,
        removeOutsideVisibleBounds: true,
        // Custom cluster icon
        iconCreateFunction: function (cluster: any) {
          const count = cluster.getChildCount();
          return L.divIcon({
            html: `<div class="cluster-circle">${count}</div>`,
            className: 'custom-cluster-icon',
            iconSize: L.point(40, 40)
          });
        }
      });
      mapInstanceRef.current.addLayer(clusterGroupRef.current);
    }

    // Clear existing markers from the cluster group
    clusterGroupRef.current.clearLayers();

    const bounds = L.latLngBounds([]);

    properties.forEach(property => {
      const { lat, lng } = property.coordinates;
      
      // Create DOM element for popup content instead of a string
      // This allows us to attach event listeners manually
      const popupNode = document.createElement('div');
      popupNode.className = "font-sans min-w-[240px]";
      
      popupNode.innerHTML = `
        <div class="block relative group h-36 w-full overflow-hidden bg-slate-100 cursor-pointer popup-trigger">
          <img src="${property.imageUrl}" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="${property.title}" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div class="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-slate-800 shadow-sm z-10">
            ${property.listingType === 'buy' ? 'For Sale' : 'For Rent'}
          </div>
        </div>
        <div class="p-4">
          <div class="mb-3">
            <h3 class="font-bold text-slate-900 text-sm leading-tight mb-1 line-clamp-1 hover:text-primary-600 transition-colors cursor-pointer popup-trigger">
              ${property.title}
            </h3>
            <p class="text-xs text-slate-500 line-clamp-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><path d="M20 10c0 6-9 13-9 13s-9-7-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${property.address}
            </p>
          </div>
          
          <div class="flex items-end justify-between mb-4 pb-3 border-b border-slate-100">
            <p class="text-primary-600 font-bold text-base">
              $${property.price.toLocaleString('en-US')}
              ${property.listingType === 'rent' ? '<span class="text-xs font-normal text-slate-400">/mo</span>' : ''}
            </p>
            <div class="flex gap-2 text-[10px] text-slate-500 font-medium">
               <span class="flex items-center gap-0.5"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg> ${property.bedrooms} bd</span>
               <span class="flex items-center gap-0.5"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-1C5.5 2.5 5 3 5 4v8a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5v-8a1.5 1.5 0 0 0-1.5-1.5c-1 0-1.5.5-1.5 1.5v6"/></svg> ${property.bathrooms} ba</span>
            </div>
          </div>

          <button 
             class="flex items-center justify-center w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2.5 rounded-lg transition-all shadow-sm hover:shadow-md active:transform active:scale-95 popup-trigger">
            View Details
          </button>
        </div>
      `;

      // Attach navigation handlers to the DOM elements manually
      const triggers = popupNode.querySelectorAll('.popup-trigger');
      triggers.forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          // Use React Router's navigate with MemoryRouter to avoid Location.assign/hash errors
          navigate(`/property/${property.id}`);
        });
      });

      // Custom Price Marker
      const priceText = formatMarkerPrice(property.price, property.listingType);
      const customIcon = L.divIcon({
        className: 'custom-price-marker',
        html: `<div class="price-tag">${priceText}</div>`,
        iconSize: [40, 24], // approximate size
        iconAnchor: [20, 12]
      });

      const marker = L.marker([lat, lng], { icon: customIcon })
        .bindPopup(popupNode, {
          closeButton: true,
          maxWidth: 260,
          minWidth: 240,
          className: 'property-popup'
        });

      clusterGroupRef.current.addLayer(marker);
      bounds.extend([lat, lng]);
    });

    // Fit map to bounds of all markers if there are any
    if (properties.length > 0) {
      setTimeout(() => {
        if (mapInstanceRef.current && bounds.isValid()) {
             mapInstanceRef.current.fitBounds(bounds, { 
                 padding: [50, 50],
                 maxZoom: 16 
             });
        }
      }, 100);
    } else {
      mapInstanceRef.current.setView([39.8283, -98.5795], 4);
    }

  }, [properties, navigate]); // Added navigate to dependency array

  const handleLocateMe = () => {
    if (!mapInstanceRef.current) return;
    setLoadingLocate(true);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          mapInstanceRef.current.flyTo([latitude, longitude], 13, {
            animate: true,
            duration: 1.5
          });
          
          // Add a user location marker (blue dot)
          L.circleMarker([latitude, longitude], {
            radius: 8,
            fillColor: '#0ea5e9',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 1
          }).addTo(mapInstanceRef.current).bindPopup("You are here").openPopup();

          setLoadingLocate(false);
        },
        (error) => {
          console.error("Error getting location", error);
          setLoadingLocate(false);
          alert("Could not access your location. Please check your permissions.");
        }
      );
    } else {
      setLoadingLocate(false);
      alert("Geolocation is not available in this browser.");
    }
  };

  return (
    <div className="relative w-full h-[600px] rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Locate Me Button */}
      <button 
        onClick={handleLocateMe}
        disabled={loadingLocate}
        className="absolute top-4 left-4 z-[400] bg-white text-slate-700 hover:text-primary-600 p-2.5 rounded-lg shadow-md border border-slate-200 transition-all hover:shadow-lg disabled:opacity-70"
        title="Find near me"
      >
        {loadingLocate ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
        ) : (
          <Locate className="h-5 w-5" />
        )}
      </button>
    </div>
  );
};

export default MapView;