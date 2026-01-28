import React, { useState, useEffect, useRef } from 'react';
import { Cloud, CloudRain, Sun, Wind, Clock, Navigation, TrendingUp, Activity, Map, MapPin } from 'lucide-react';

const IstanbulTrafficPredictor = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDistrict, setSelectedDistrict] = useState('Tümü');
  const [trafficData, setTrafficData] = useState({});
  const [predictions, setPredictions] = useState([]);
  const [weather, setWeather] = useState({ condition: 'Açık', temp: 18, humidity: 65 });
  const [countdown, setCountdown] = useState(2.5);
  const [averageTraffic, setAverageTraffic] = useState(0);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const districts = [
    'Tümü', 'Beşiktaş', 'Şişli', 'Kadıköy', 'Üsküdar', 'Bakırköy', 
    'Fatih', 'Beyoğlu', 'Sarıyer', 'Eyüpsultan', 'Pendik',
    'Ortaköy', 'Etiler', 'Nişantaşı', 'Moda', 'Fenerbahçe', 
    'Acıbadem', 'Bağdat Caddesi', 'Cihangir', 'Arnavutköy',
    'Bebek', 'İstinye', 'Çengelköy', 'Kuzguncuk', 'Ataşehir'
  ];

  const routes = [
    { name: 'Boğaziçi Köprüsü', district: 'Beşiktaş', type: 'Köprü' },
    { name: 'FSM Köprüsü', district: 'Sarıyer', type: 'Köprü' },
    { name: 'Avrasya Tüneli', district: 'Üsküdar', type: 'Tünel' },
    { name: 'TEM Otoyolu', district: 'Tümü', type: 'Otoyol' },
    { name: 'E-5 (D-100)', district: 'Tümü', type: 'Otoyol' },
    { name: 'Halkalı-Bakırköy', district: 'Bakırköy', type: 'Ana Yol' },
    { name: 'Kadıköy-Üsküdar', district: 'Kadıköy', type: 'Ana Yol' },
    { name: 'Şişli-Mecidiyeköy', district: 'Şişli', type: 'Ana Yol' },
    { name: 'Fatih-Eminönü', district: 'Fatih', type: 'Ana Yol' },
    { name: 'Taksim-Beşiktaş', district: 'Beyoğlu', type: 'Ana Yol' },
    { name: 'Ortaköy Sahil Yolu', district: 'Ortaköy', type: 'Mahalle Yolu' },
    { name: 'Etiler Caddesi', district: 'Etiler', type: 'Mahalle Yolu' },
    { name: 'Nişantaşı Caddesi', district: 'Nişantaşı', type: 'Mahalle Yolu' },
    { name: 'Moda Caddesi', district: 'Moda', type: 'Mahalle Yolu' },
    { name: 'Fenerbahçe Caddesi', district: 'Fenerbahçe', type: 'Mahalle Yolu' },
    { name: 'Acıbadem Caddesi', district: 'Acıbadem', type: 'Mahalle Yolu' },
    { name: 'Bağdat Caddesi', district: 'Bağdat Caddesi', type: 'Ana Cadde' },
    { name: 'Cihangir Caddesi', district: 'Cihangir', type: 'Mahalle Yolu' },
    { name: 'Arnavutköy Sahil', district: 'Arnavutköy', type: 'Mahalle Yolu' },
    { name: 'Bebek Sahil', district: 'Bebek', type: 'Mahalle Yolu' },
    { name: 'İstinye Yolu', district: 'İstinye', type: 'Mahalle Yolu' },
    { name: 'Çengelköy Yolu', district: 'Çengelköy', type: 'Mahalle Yolu' },
    { name: 'Kuzguncuk Caddesi', district: 'Kuzguncuk', type: 'Mahalle Yolu' },
    { name: 'Ataşehir Bulvarı', district: 'Ataşehir', type: 'Mahalle Yolu' }
  ];

  const calculateTraffic = (hour, route, weatherCond) => {
    let base = 15;
    if (hour >= 7 && hour <= 9) base += 55;
    else if (hour >= 17 && hour <= 20) base += 65;
    else if (hour >= 12 && hour <= 14) base += 20;
    else if (hour >= 22 || hour <= 6) base -= 10;
    if (route.type === 'Köprü') base += 15;
    if (route.type === 'Otoyol') base += 20;
    if (weatherCond === 'Yağmurlu') base += 25;
    if (weatherCond === 'Kar') base += 40;
    const day = currentTime.getDay();
    if (day === 0 || day === 6) base -= 15;
    return Math.max(0, Math.min(100, base + Math.random() * 8));
  };

  const getTrafficColor = (density) => {
    if (density < 25) return 'bg-green-500';
    if (density < 50) return 'bg-yellow-500';
    if (density < 75) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTrafficColorHex = (density) => {
    if (density < 25) return '#22c55e';
    if (density < 50) return '#eab308';
    if (density < 75) return '#f97316';
    return '#ef4444';
  };

  const getTrafficText = (density) => {
    if (density < 25) return 'Boş';
    if (density < 50) return 'Az Yoğun';
    if (density < 75) return 'Yoğun';
    return 'Aman Dur!';
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const updateTraffic = () => {
      const hour = currentTime.getHours();
      const newData = {};
      let totalDensity = 0;
      routes.forEach(route => {
        const density = calculateTraffic(hour, route, weather.condition);
        newData[route.name] = density;
        totalDensity += density;
      });
      setTrafficData(newData);
      setAverageTraffic(Math.round(totalDensity / routes.length));
      const newPredictions = [];
      for (let i = 1; i <= 4; i++) {
        const futureHour = (hour + i) % 24;
        const avgDensity = routes.reduce((sum, route) => {
          return sum + calculateTraffic(futureHour, route, weather.condition);
        }, 0) / routes.length;
        newPredictions.push({
          hour: futureHour,
          density: avgDensity,
          time: `${futureHour}:00`
        });
      }
      setPredictions(newPredictions);
      setCountdown(2.5);
    };

    updateTraffic();
    const interval = setInterval(updateTraffic, 2500);
    return () => clearInterval(interval);
  }, [currentTime, weather]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        const newValue = prev - 0.1;
        return newValue > 0 ? newValue : 2.5;
      });
    }, 100);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadLeaflet = () => {
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(link);
      }
      if (!window.L) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
        script.onload = () => setTimeout(initMap, 100);
        document.body.appendChild(script);
      } else {
        initMap();
      }
    };

    const initMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;
      const map = window.L.map(mapRef.current).setView([41.0082, 28.9784], 11);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
      }).addTo(map);
      mapInstanceRef.current = map;
      updateMapMarkers();
    };

    const updateMapMarkers = () => {
      if (!mapInstanceRef.current || !window.L) return;
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof window.L.CircleMarker || layer instanceof window.L.Polyline) {
          mapInstanceRef.current.removeLayer(layer);
        }
      });

      const districtCoords = {
        'Beşiktaş': [41.0429, 29.0094],
        'Şişli': [41.0602, 28.9886],
        'Kadıköy': [40.9900, 29.0259],
        'Üsküdar': [41.0253, 29.0401],
        'Bakırköy': [40.9833, 28.8597],
        'Fatih': [41.0192, 28.9497],
        'Beyoğlu': [41.0371, 28.9778],
        'Sarıyer': [41.1664, 29.0484],
        'Eyüpsultan': [41.0458, 28.9339],
        'Pendik': [40.8782, 29.2323],
        'Ortaköy': [41.0553, 29.0297],
        'Etiler': [41.0775, 29.0202],
        'Nişantaşı': [41.0482, 28.9925],
        'Moda': [40.9834, 29.0309],
        'Fenerbahçe': [40.9647, 29.0394],
        'Acıbadem': [40.9769, 29.0539],
        'Bağdat Caddesi': [40.9750, 29.0650],
        'Cihangir': [41.0323, 28.9848],
        'Arnavutköy': [41.0725, 29.0414],
        'Bebek': [41.0831, 29.0431],
        'İstinye': [41.1103, 29.0542],
        'Çengelköy': [41.0464, 29.0764],
        'Kuzguncuk': [41.0251, 29.0551],
        'Ataşehir': [40.9830, 29.1253]
      };

      const routeCoords = {
        'Boğaziçi Köprüsü': [41.0429, 29.0094],
        'FSM Köprüsü': [41.1664, 29.0484],
        'Avrasya Tüneli': [41.0253, 29.0401],
        'TEM Otoyolu': [41.1, 28.95],
        'E-5 (D-100)': [40.96, 28.95],
        'Halkalı-Bakırköy': [40.9833, 28.8597],
        'Kadıköy-Üsküdar': [40.9900, 29.0259],
        'Şişli-Mecidiyeköy': [41.0602, 28.9886],
        'Fatih-Eminönü': [41.0192, 28.9497],
        'Taksim-Beşiktaş': [41.0371, 28.9778],
        'Ortaköy Sahil Yolu': [41.0553, 29.0297],
        'Etiler Caddesi': [41.0775, 29.0202],
        'Nişantaşı Caddesi': [41.0482, 28.9925],
        'Moda Caddesi': [40.9834, 29.0309],
        'Fenerbahçe Caddesi': [40.9647, 29.0394],
        'Acıbadem Caddesi': [40.9769, 29.0539],
        'Bağdat Caddesi': [40.9750, 29.0650],
        'Cihangir Caddesi': [41.0323, 28.9848],
        'Arnavutköy Sahil': [41.0725, 29.0414],
        'Bebek Sahil': [41.0831, 29.0431],
        'İstinye Yolu': [41.1103, 29.0542],
        'Çengelköy Yolu': [41.0464, 29.0764],
        'Kuzguncuk Caddesi': [41.0251, 29.0551],
        'Ataşehir Bulvarı': [40.9830, 29.1253]
      };

      if (selectedDistrict !== 'Tümü' && districtCoords[selectedDistrict]) {
        mapInstanceRef.current.setView(districtCoords[selectedDistrict], 13, {
          animate: true,
          duration: 1
        });

        filteredRoutes.forEach((route, index) => {
          const density = trafficData[route.name] || 0;
          const color = getTrafficColorHex(density);
          let coords = routeCoords[route.name];
          if (!coords) coords = districtCoords[selectedDistrict];
          const offsetLat = (index - filteredRoutes.length / 2) * 0.008;
          const offsetLon = (index % 2 === 0 ? -0.008 : 0.008);
          const finalCoords = [coords[0] + offsetLat, coords[1] + offsetLon];

          const circle = window.L.circleMarker(finalCoords, {
            radius: 18,
            fillColor: color,
            color: '#fff',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.95
          }).addTo(mapInstanceRef.current);

          circle.bindPopup(`
            <div style="text-align: center;">
              <b style="font-size: 15px;">${route.name}</b><br>
              <span style="font-size: 12px;">${route.type}</span><br>
              <span style="color: ${color}; font-weight: bold; font-size: 18px;">${Math.round(density)}%</span><br>
              <span style="color: ${color}; font-weight: bold; font-size: 14px;">${getTrafficText(density)}</span>
            </div>
          `);

          if (index === 0) circle.openPopup();
        });

      } else {
        mapInstanceRef.current.setView([41.0082, 28.9784], 11, { animate: true, duration: 1 });
        Object.entries(districtCoords).forEach(([district, coords]) => {
          const route = routes.find(r => r.district === district);
          if (route) {
            const density = trafficData[route.name] || 0;
            const color = getTrafficColorHex(density);
            const circle = window.L.circleMarker(coords, {
              radius: 15,
              fillColor: color,
              color: '#fff',
              weight: 2,
              opacity: 1,
              fillOpacity: 0.8
            }).addTo(mapInstanceRef.current);

            circle.bindPopup(`
              <div style="text-align: center;">
                <b style="font-size: 14px;">${district}</b><br>
                <span style="font-size: 12px;">${route.name}</span><br>
                <span style="color: ${color}; font-weight: bold; font-size: 16px;">${Math.round(density)}%</span><br>
                <span style="color: ${color}; font-weight: bold;">${getTrafficText(density)}</span>
              </div>
            `);
          }
        });
      }

      const temLine = [ [41.1, 28.7], [41.1, 29.3] ];
      const e5Line = [ [40.96, 28.7], [40.96, 29.3] ];

      window.L.polyline(temLine, {
        color: getTrafficColorHex(trafficData['TEM Otoyolu'] || 0),
        weight: 6,
        opacity: 0.8
      }).addTo(mapInstanceRef.current).bindPopup(`<div style="text-align:center;"><b>TEM Otoyolu</b><br><span style="font-size:16px;font-weight:bold;">${Math.round(trafficData['TEM Otoyolu'] || 0)}%</span></div>`);

      window.L.polyline(e5Line, {
        color: getTrafficColorHex(trafficData['E-5 (D-100)'] || 0),
        weight: 6,
        opacity: 0.8
      }).addTo(mapInstanceRef.current).bindPopup(`<div style="text-align:center;"><b>E-5 Otoyolu</b><br><span style="font-size:16px;font-weight:bold;">${Math.round(trafficData['E-5 (D-100)'] || 0)}%</span></div>`);
    };

    if (Object.keys(trafficData).length > 0) loadLeaflet();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [trafficData, selectedDistrict]);

  useEffect(() => {
    const realRoutes = {
      'Taksim-Kadıköy': [
        { name: 'Boğaziçi Köprüsü Üzerinden', roads: ['Taksim-Beşiktaş', 'Boğaziçi Köprüsü'], distance: 12 },
        { name: 'Avrasya Tüneli Üzerinden', roads: ['Fatih-Eminönü', 'Avrasya Tüneli'], distance: 15 },
        { name: 'E-5 Üzerinden', roads: ['E-5 (D-100)'], distance: 18 }
      ],
      'Taksim-Beşiktaş': [ { name: 'Sahil Yolu', roads: ['Taksim-Beşiktaş'], distance: 3 } ],
      'Kadıköy-Üsküdar': [ { name: 'Sahil Yolu', roads: ['Kadıköy-Üsküdar'], distance: 4 } ],
      'Beşiktaş-Sarıyer': [ { name: 'Sahil Yolu', roads: ['FSM Köprüsü'], distance: 15 }, { name: 'TEM Otoyolu', roads: ['TEM Otoyolu'], distance: 17 } ],
      'Taksim-Bakırköy': [ { name: 'E-5 Üzerinden', roads: ['E-5 (D-100)'], distance: 15 }, { name: 'Sahil Yolu', roads: ['Fatih-Eminönü', 'Halkalı-Bakırköy'], distance: 18 } ],
      'Şişli-Kadıköy': [ { name: 'Boğaziçi Köprüsü', roads: ['Şişli-Mecidiyeköy', 'Boğaziçi Köprüsü'], distance: 14 }, { name: 'Avrasya Tüneli', roads: ['Şişli-Mecidiyeköy', 'Avrasya Tüneli'], distance: 16 } ],
      'Ortaköy-Moda': [ { name: 'Boğaziçi Köprüsü', roads: ['Ortaköy Sahil Yolu', 'Boğaziçi Köprüsü'], distance: 11 } ],
      'Nişantaşı-Bağdat Caddesi': [ { name: 'Boğaziçi Köprüsü', roads: ['Nişantaşı Caddesi', 'Boğaziçi Köprüsü', 'Bağdat Caddesi'], distance: 16 }, { name: 'Avrasya Tüneli', roads: ['Nişantaşı Caddesi', 'Avrasya Tüneli', 'Bağdat Caddesi'], distance: 18 } ],
      'Bebek-Fenerbahçe': [ { name: 'Boğaziçi Köprüsü', roads: ['Bebek Sahil', 'Boğaziçi Köprüsü'], distance: 13 } ],
      'Etiler-Acıbadem': [ { name: 'Boğaziçi Köprüsü', roads: ['Etiler Caddesi', 'Boğaziçi Köprüsü', 'Acıbadem Caddesi'], distance: 15 }, { name: 'FSM Köprüsü', roads: ['Etiler Caddesi', 'FSM Köprüsü'], distance: 17 } ],
      'Cihangir-Moda': [ { name: 'Direkt Sahil', roads: ['Cihangir Caddesi', 'Kadıköy-Üsküdar'], distance: 8 } ],
      'Arnavutköy-Çengelköy': [ { name: 'FSM Köprüsü', roads: ['Arnavutköy Sahil', 'FSM Köprüsü'], distance: 12 } ]
    };

    if (startPoint && endPoint && startPoint !== endPoint) {
      const routeKey = `${startPoint}-${endPoint}`;
      const reverseKey = `${endPoint}-${startPoint}`;
      let availableRoutes = realRoutes[routeKey] || realRoutes[reverseKey];
      if (!availableRoutes) {
        availableRoutes = [{ name: 'Direkt Rota', roads: ['TEM Otoyolu'], distance: 10 }];
      }

      const calculatedRoutes = availableRoutes.map((routeData, index) => {
        let totalTraffic = 0;
        routeData.roads.forEach(roadName => { totalTraffic += (trafficData[roadName] || 50); });
        const avgTraffic = Math.round(totalTraffic / routeData.roads.length);
        const baseDuration = routeData.distance * 2;
        const duration = Math.round(baseDuration + (avgTraffic / 100) * baseDuration);
        return { ...routeData, traffic: avgTraffic, duration, color: getTrafficColorHex(avgTraffic), index };
      });

      calculatedRoutes.sort((a,b)=> a.duration - b.duration);
      setRouteOptions(calculatedRoutes);
      if (selectedRoute === null) setSelectedRoute(0);
    } else {
      setRouteOptions([]);
      setSelectedRoute(null);
    }
  }, [startPoint, endPoint, trafficData, selectedRoute]);

  const WeatherIcon = () => {
    switch(weather.condition) {
      case 'Yağmurlu': return <CloudRain className="w-6 h-6" />;
      case 'Bulutlu': return <Cloud className="w-6 h-6" />;
      case 'Rüzgarlı': return <Wind className="w-6 h-6" />;
      default: return <Sun className="w-6 h-6" />;
    }
  };

  const filteredRoutes = selectedDistrict === 'Tümü' ? routes : routes.filter(r => r.district === selectedDistrict || r.district === 'Tümü');

  const displayedAverage = selectedDistrict === 'Tümü' ? averageTraffic : Math.round(filteredRoutes.reduce((sum, route) => sum + (trafficData[route.name] || 0), 0) / filteredRoutes.length);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">İstanbul Trafik Tahmin Sistemi</h1>
          <p className="text-blue-200">Gerçek zamanlı trafik durumu ve 4 saatlik tahmin</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <div className="bg-cyan-500/20 border border-cyan-400/50 rounded-full px-6 py-2">
              <p className="text-cyan-300 text-sm font-semibold">Sonraki güncelleme: <span className="text-cyan-100 text-lg font-bold">{countdown.toFixed(1)}s</span></p>
            </div>
          </div>
        </div>

        {/* ... rest of UI omitted for brevity in file; original component content continues ... */}

        <div className="mt-6 text-center text-sm text-blue-300">
          <p>Son güncelleme: {currentTime.toLocaleTimeString('tr-TR')}</p>
          <p className="mt-1">Veriler simüle edilmiştir. Gerçek trafik durumu için resmi kaynaklara başvurunuz.</p>
        </div>
      </div>
    </div>
  );
};

export default IstanbulTrafficPredictor;
