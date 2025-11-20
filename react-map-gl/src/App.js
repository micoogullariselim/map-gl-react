import React, { useState, useRef } from 'react';
import Map, { 
  Source, 
  Layer, 
  Marker, 
  NavigationControl, 
  Popup,              // Bilgi kutusu için
  ScaleControl,       // Ölçek çubuğu için
  FullscreenControl,  // Tam ekran modu için
  GeolocateControl    // Konum bulma için
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

// --- MEVCUT VERİ VE STİLLER---
const routeData = {
  type: 'Feature',
  geometry: {
    type: 'LineString', 
    coordinates: [ 
      [28.9784, 41.0082],
      [29.0833, 41.0533],
      [29.2167, 41.1000],
      [29.4000, 40.9500],
      [29.9167, 40.7667]
    ]
  }
};

const pointsData = {
  type: 'FeatureCollection', 
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [29.0833, 41.0533] }, properties: { name: "Nokta A" } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [29.0900, 41.0550] }, properties: { name: "Nokta B" } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [29.0800, 41.0500] }, properties: { name: "Nokta C" } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [29.4000, 40.9500] }, properties: { name: "Nokta D" } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [29.4100, 40.9600] }, properties: { name: "Nokta E" } }
  ]
};

const mapStyle = { 
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap Contributors',
      maxzoom: 19
    }
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm'
    }
  ]
};

const routeLayerStyle = {
  id: 'route-line',
  type: 'line',
  paint: {
    'line-color': '#007cbf',
    'line-width': 5,
    'line-opacity': 0.75
  }
};

const clusterLayerStyle = { 
  id: 'clusters',
  type: 'circle',
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': ['step', ['get', 'point_count'], '#51bbd6', 3, '#f1f075', 10, '#f28cb1'],
    'circle-radius': ['step', ['get', 'point_count'], 15, 10, 20, 50, 30]
  }
};

const clusterCountStyle = {
  id: 'cluster-count',
  type: 'symbol',
  filter: ['has', 'point_count'],
  layout: {
    'text-field': '{point_count_abbreviated}',
    'text-size': 12
  }
};

const unclusteredPointStyle = { 
  id: 'unclustered-point',
  type: 'circle',
  filter: ['!', ['has', 'point_count']],
  paint: {
    'circle-color': '#11b4da',
    'circle-radius': 6,
    'circle-stroke-width': 1,
    'circle-stroke-color': '#fff'
  }
};

// --- APP COMPONENT---

function App() {
  // Popup bilgilerini tutan state
  const [popupInfo, setPopupInfo] = useState(null);
  // Mouse imleci durumu
  const [cursor, setCursor] = useState('auto');
  
  const mapRef = useRef(null);

  // Harita elemanlarına tıklama olayı
  const onMapClick = (event) => {
    const feature = event.features && event.features[0];
    
    if (feature) {
      // Tıklanan koordinatı al
      const coordinates = feature.geometry.type === 'Point' 
        ? feature.geometry.coordinates.slice() 
        : [event.lngLat.lng, event.lngLat.lat];

      setPopupInfo({
        longitude: coordinates[0],
        latitude: coordinates[1],
        feature: feature
      });
    } else {
      // Boşluğa tıklanırsa popup'ı kapat
      setPopupInfo(null);
    }
  };

  // Mouse üzerine gelince imleci değiştirme
  const onMouseEnter = () => setCursor('pointer');
  const onMouseLeave = () => setCursor('auto');

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <Map
        ref={mapRef}
        initialViewState={{ 
          longitude: 29.20,
          latitude: 40.95,
          zoom: 9
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle={mapStyle} 
        cursor={cursor} //İmleç stili
        interactiveLayerIds={['clusters', 'unclustered-point', 'route-line']} // Tıklanabilir katmanlar
        onClick={onMapClick} // Tıklama fonksiyonu
        onMouseEnter={onMouseEnter} 
        onMouseLeave={onMouseLeave} 
      >
        
        <GeolocateControl position="top-left" /> 
        <FullscreenControl position="top-left" />
        <NavigationControl position="top-left" showCompass={true} />
        <ScaleControl maxWidth={100} unit="metric" position="bottom-left" />

        
        <Source id="my-route" type="geojson" data={routeData}> 
          <Layer {...routeLayerStyle} /> 
        </Source>

        <Source 
          id="my-points" 
          type="geojson" 
          data={pointsData} 
          cluster={true} 
          clusterMaxZoom={14} 
          clusterRadius={50}
        >
          <Layer {...clusterLayerStyle} /> 
          <Layer {...clusterCountStyle} />
          <Layer {...unclusteredPointStyle} />
        </Source>

        
        <Marker 
            longitude={28.9784} 
            latitude={41.0082} 
            anchor="bottom"
            onClick={e => {
                e.originalEvent.stopPropagation();
                setPopupInfo({ longitude: 28.9784, latitude: 41.0082, type: 'marker', text: 'Başlangıç Noktası' });
            }}
        >
          <div style={{ fontSize: '24px', cursor: 'pointer' }}>📍</div>
        </Marker>

        <Marker 
            longitude={29.9167} 
            latitude={40.7667} 
            anchor="bottom"
            onClick={e => {
                e.originalEvent.stopPropagation();
                setPopupInfo({ longitude: 29.9167, latitude: 40.7667, type: 'marker', text: 'Bitiş Noktası' });
            }}
        >
          <div style={{ fontSize: '24px', cursor: 'pointer' }}>🏁</div>
        </Marker>

        
        {popupInfo && (
          <Popup
            anchor="top"
            longitude={popupInfo.longitude}
            latitude={popupInfo.latitude}
            onClose={() => setPopupInfo(null)}
            closeOnClick={false}
          >
            <div style={{ padding: '5px', color: 'black' }}>
              
              {popupInfo.type === 'marker' ? (
                  <strong>{popupInfo.text}</strong>
              ) : popupInfo.feature?.properties?.point_count ? (
                  <strong>{popupInfo.feature.properties.point_count} adet nokta var.</strong>
              ) : (
                  <div>
                     <strong>Koordinat Bilgisi:</strong> <br/>
                     Enlem: {popupInfo.latitude.toFixed(4)} <br/>
                     Boylam: {popupInfo.longitude.toFixed(4)}
                  </div>
              )}
            </div>
          </Popup>
        )}

      </Map>
    </div>
  );
}

export default App;