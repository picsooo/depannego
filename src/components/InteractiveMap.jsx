import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, AlertCircle, Layers } from 'lucide-react';
import { PORTRAITS } from '../data/photos.js';

const DEFAULT_CENTER = [36.7538, 3.0588]; // Alger Centre par défaut

// Fonds de carte nets (tuiles Retina @2x)
const TILES = {
  clair: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  sombre: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
};

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="map-wrapper">
          <div className="map-shell map-error">
            <span className="map-status"><i /> Carte momentanément indisponible</span>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function InteractiveMap(props) {
  return (
    <MapErrorBoundary>
      <MapInner {...props} />
    </MapErrorBoundary>
  );
}

function MapInner({
  small = false,
  tall = false,
  providers = [],
  selectedProvider = null,
  onSelectProvider = null,
  showRoute = false,
  customCenter = null,
  customLabel = ''
}) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const tileRef = useRef(null);
  const userMarkerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const onSelectRef = useRef(onSelectProvider);
  onSelectRef.current = onSelectProvider;

  const [ready, setReady] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);
  const [style, setStyle] = useState('clair');
  const [status, setStatus] = useState('Chargement de la carte…');
  const [gpsActive, setGpsActive] = useState(false);
  const [gpsNotice, setGpsNotice] = useState('');
  const [userCoords, setUserCoords] = useState(customCenter || DEFAULT_CENTER);

  // 1) Création de la carte (une seule fois)
  useEffect(() => {
    if (!hostRef.current) return undefined;
    let watchId = null;
    const initialPos = customCenter || DEFAULT_CENTER;

    const map = L.map(hostRef.current, {
      zoomControl: false,
      scrollWheelZoom: !small,
      attributionControl: true,
      fadeAnimation: true,
      zoomAnimation: true
    }).setView(initialPos, 13);
    mapRef.current = map;

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const userIcon = L.divIcon({
      className: 'dg-map-marker',
      html: '<span class="dg-user-dot"><i></i></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });
    userMarkerRef.current = L.marker(initialPos, { icon: userIcon, zIndexOffset: 1000 })
      .addTo(map)
      .bindPopup(`<b>${escapeHtml(customLabel || 'Votre position')}</b>`);

    markersLayerRef.current = L.layerGroup().addTo(map);
    setReady(true);
    setStatus('Carte active');

    // La carte peut être créée dans un conteneur qui s'anime : on recalcule sa taille
    const ro = new ResizeObserver(() => { try { map.invalidateSize(); } catch { /* ignore */ } });
    ro.observe(hostRef.current);

    if (!customCenter && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const live = [pos.coords.latitude, pos.coords.longitude];
          if (!Number.isFinite(live[0]) || !Number.isFinite(live[1])) return;
          setUserCoords(live);
          setGpsActive(true);
          setGpsNotice('');
          userMarkerRef.current?.setLatLng(live);
          setStatus('GPS actif · position détectée');
        },
        () => {
          setGpsActive(false);
          setStatus('Position par défaut · Alger Centre');
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
      );
    }

    return () => {
      ro.disconnect();
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) Fond de carte (clair / sombre)
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    setTilesLoaded(false);
    const layer = L.tileLayer(TILES[style], {
      maxZoom: 19,
      subdomains: 'abcd',
      detectRetina: true,
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    });
    layer.on('load', () => setTilesLoaded(true));
    layer.on('tileerror', () => setStatus('Connexion Internet requise pour la carte'));
    layer.addTo(map);
    tileRef.current = layer;
  }, [ready, style]);

  // 3) Marqueurs + itinéraire (se met à jour dès que la carte est prête)
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!ready || !map || !layer) return;

    layer.clearLayers();
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    const list = providers.length > 0 ? providers : selectedProvider ? [selectedProvider] : [];
    const boundsPoints = [userCoords];

    list.forEach((p, i) => {
      if (!p.coords) return;
      const isSelected = selectedProvider && selectedProvider.id === p.id;
      const photo = PORTRAITS.get(p.photo) || p.photo;
      const icon = L.divIcon({
        className: 'dg-map-marker',
        html: `<div class="dg-pro-pin ${isSelected ? 'is-active' : ''} ${p.type === 'mecanicien' ? 'is-meca' : ''}" style="animation-delay:${i * 70}ms">
                 <img src="${photo}" alt="" onerror="this.style.display='none'"/>
                 <span class="dg-pin-badge">${p.type === 'mecanicien' ? '🔧' : '🚛'}</span>
               </div>`,
        iconSize: [44, 52],
        iconAnchor: [22, 50],
        popupAnchor: [0, -46]
      });

      const marker = L.marker(p.coords, { icon, riseOnHover: true }).addTo(layer);
      marker.bindPopup(
        `<div class="dg-popup">
          <strong>${escapeHtml(p.name)}</strong>
          <span>${escapeHtml(p.city)} · ★ ${escapeHtml(p.rating)}</span>
          <em>${escapeHtml(p.eta)} · ${escapeHtml(p.price)}</em>
        </div>`,
        { closeButton: false }
      );
      marker.on('mouseover', () => marker.openPopup());
      marker.on('click', () => onSelectRef.current && onSelectRef.current(p));
      boundsPoints.push(p.coords);
    });

    let cancelled = false;
    if (showRoute && selectedProvider?.coords) {
      const target = selectedProvider.coords;
      routeLayerRef.current = L.polyline([userCoords, target], {
        color: '#00C27A',
        weight: 4,
        opacity: 0.6,
        dashArray: '6 10',
        className: 'dg-route-preview'
      }).addTo(map);

      fetch(
        `https://router.project-osrm.org/route/v1/driving/${userCoords[1]},${userCoords[0]};${target[1]},${target[0]}?overview=full&geometries=geojson`
      )
        .then((r) => r.json())
        .then((data) => {
          if (cancelled || !mapRef.current || !data.routes?.[0]) return;
          if (routeLayerRef.current) mapRef.current.removeLayer(routeLayerRef.current);
          const group = L.layerGroup([
            L.geoJSON(data.routes[0].geometry, { style: { color: '#0B3D2C', weight: 9, opacity: 0.35 } }),
            L.geoJSON(data.routes[0].geometry, { style: { color: '#00C27A', weight: 5, opacity: 1, className: 'dg-route-line' } })
          ]).addTo(mapRef.current);
          routeLayerRef.current = group;
          const r = data.routes[0];
          setStatus(`Itinéraire · ${(r.distance / 1000).toFixed(1)} km · ${Math.round(r.duration / 60)} min`);
        })
        .catch(() => {});
    }

    // Cadrage : animé seulement si la carte a une vraie taille à l'écran
    // (sinon Leaflet calcule des coordonnées NaN et plante).
    const frame = () => {
      try {
        const size = map.getSize();
        const visible = size.x > 0 && size.y > 0 && document.visibilityState === 'visible';
        if (boundsPoints.length > 1) {
          const b = L.latLngBounds(boundsPoints).pad(0.25);
          if (visible) map.flyToBounds(b, { maxZoom: 14, duration: 0.8 });
          else map.fitBounds(b, { maxZoom: 14, animate: false });
        } else if (visible) {
          map.flyTo(userCoords, 13, { duration: 0.8 });
        } else {
          map.setView(userCoords, 13, { animate: false });
        }
      } catch {
        try { map.setView(userCoords, 13, { animate: false }); } catch { /* carte pas prête */ }
      }
    };
    map.invalidateSize();
    frame();

    return () => {
      cancelled = true;
    };
  }, [ready, providers, selectedProvider, showRoute, userCoords]);

  const handleRecenter = () => {
    if (!navigator.geolocation) {
      setGpsNotice('Géolocalisation non supportée — position par défaut (Alger Centre).');
      mapRef.current?.setView(DEFAULT_CENTER, 14);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        setGpsActive(true);
        setGpsNotice('');
        userMarkerRef.current?.setLatLng(coords);
        try { mapRef.current?.flyTo(coords, 15, { duration: 0.9 }); } catch { mapRef.current?.setView(coords, 15); }
        setStatus('Centré sur votre position');
      },
      () => {
        setGpsActive(false);
        setGpsNotice('Autorisation GPS refusée — position par défaut (Alger Centre).');
        mapRef.current?.setView(DEFAULT_CENTER, 14);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="map-wrapper">
      <div className={`map-shell ${small ? 'map-small' : ''} ${tall ? 'map-tall' : ''} ${tilesLoaded ? 'is-loaded' : ''}`}>
        <div ref={hostRef} className="leaflet-map" />
        <div className="map-skeleton" aria-hidden="true" />
        <div className="map-tools">
          <button
            type="button"
            className="map-locate"
            onClick={() => setStyle((s) => (s === 'clair' ? 'sombre' : 'clair'))}
            title="Changer le fond de carte"
            aria-label="Changer le fond de carte"
          >
            <Layers size={17} />
          </button>
          <button
            type="button"
            className="map-locate"
            onClick={handleRecenter}
            title="Centrer sur ma position"
            aria-label="Centrer sur ma position"
          >
            <LocateFixed size={17} />
          </button>
        </div>
        <span className="map-status">
          <i className={gpsActive ? 'gps-on' : ''} />
          {status}
        </span>
      </div>
      {gpsNotice && (
        <div className="gps-fallback-banner">
          <AlertCircle size={14} />
          <span>{gpsNotice}</span>
        </div>
      )}
    </div>
  );
}
