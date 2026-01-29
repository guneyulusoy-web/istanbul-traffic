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
        newPredictions.push({ hour: futureHour, density: avgDensity, time: `${futureHour}:00` });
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
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 18 }).addTo(map);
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
        'Beşiktaş': [41.0429, 29.0094], 'Şişli': [41.0602, 28.9886], 'Kadıköy': [40.9900, 29.0259], 'Üsküdar': [41.0253, 29.0401], 'Bakırköy': [40.9833, 28.8597], 'Fatih': [41.0192, 28.9497], 'Beyoğlu': [41.0371, 28.9778], 'Sarıyer': [41.1664, 29.0484], 'Eyüpsultan': [41.0458, 28.9339], 'Pendik': [40.8782, 29.2323], 'Ortaköy': [41.0553, 29.0297], 'Etiler': [41.0775, 29.0202], 'Nişantaşı': [41.0482, 28.9925], 'Moda': [40.9834, 29.0309], 'Fenerbahçe': [40.9647, 29.0394], 'Acıbadem': [40.9769, 29.0539], 'Bağdat Caddesi': [40.9750, 29.0650], 'Cihangir': [41.0323, 28.9848], 'Arnavutköy': [41.0725, 29.0414], 'Bebek': [41.0831, 29.0431], 'İstinye': [41.1103, 29.0542], 'Çengelköy': [41.0464, 29.0764], 'Kuzguncuk': [41.0251, 29.0551], 'Ataşehir': [40.9830, 29.1253]
      };

      const routeCoords = {
        'Boğaziçi Köprüsü': [41.0429, 29.0094], 'FSM Köprüsü': [41.1664, 29.0484], 'Avrasya Tüneli': [41.0253, 29.0401], 'TEM Otoyolu': [41.1, 28.95], 'E-5 (D-100)': [40.96, 28.95], 'Halkalı-Bakırköy': [40.9833, 28.8597], 'Kadıköy-Üsküdar': [40.9900, 29.0259], 'Şişli-Mecidiyeköy': [41.0602, 28.9886], 'Fatih-Eminönü': [41.0192, 28.9497], 'Taksim-Beşiktaş': [41.0371, 28.9778], 'Ortaköy Sahil Yolu': [41.0553, 29.0297], 'Etiler Caddesi': [41.0775, 29.0202], 'Nişantaşı Caddesi': [41.0482, 28.9925], 'Moda Caddesi': [40.9834, 29.0309], 'Fenerbahçe Caddesi': [40.9647, 29.0394], 'Acıbadem Caddesi': [40.9769, 29.0539], 'Bağdat Caddesi': [40.9750, 29.0650], 'Cihangir Caddesi': [41.0323, 28.9848], 'Arnavutköy Sahil': [41.0725, 29.0414], 'Bebek Sahil': [41.0831, 29.0431], 'İstinye Yolu': [41.1103, 29.0542], 'Çengelköy Yolu': [41.0464, 29.0764], 'Kuzguncuk Caddesi': [41.0251, 29.0551], 'Ataşehir Bulvarı': [40.9830, 29.1253]
      };

      if (selectedDistrict !== 'Tümü' && districtCoords[selectedDistrict]) {
        mapInstanceRef.current.setView(districtCoords[selectedDistrict], 13, { animate: true, duration: 1 });
        filteredRoutes.forEach((route, index) => {
          const density = trafficData[route.name] || 0;
          const color = getTrafficColorHex(density);
          let coords = routeCoords[route.name];
          if (!coords) coords = districtCoords[selectedDistrict];
          const offsetLat = (index - filteredRoutes.length / 2) * 0.008;
          const offsetLon = (index % 2 === 0 ? -0.008 : 0.008);
          const finalCoords = [coords[0] + offsetLat, coords[1] + offsetLon];
          const circle = window.L.circleMarker(finalCoords, { radius: 18, fillColor: color, color: '#fff', weight: 3, opacity: 1, fillOpacity: 0.95 }).addTo(mapInstanceRef.current);
          circle.bindPopup(`<div style="text-align: center;"><b style="font-size: 15px;">${route.name}</b><br><span style="font-size: 12px;">${route.type}</span><br><span style="color: ${color}; font-weight: bold; font-size: 18px;">${Math.round(density)}%</span><br><span style="color: ${color}; font-weight: bold; font-size: 14px;">${getTrafficText(density)}</span></div>`);
          if (index === 0) circle.openPopup();
        });
      } else {
        mapInstanceRef.current.setView([41.0082, 28.9784], 11, { animate: true, duration: 1 });
        Object.entries(districtCoords).forEach(([district, coords]) => {
          const route = routes.find(r => r.district === district);
          if (route) {
            const density = trafficData[route.name] || 0;
            const color = getTrafficColorHex(density);
            const circle = window.L.circleMarker(coords, { radius: 15, fillColor: color, color: '#fff', weight: 2, opacity: 1, fillOpacity: 0.8 }).addTo(mapInstanceRef.current);
            circle.bindPopup(`<div style="text-align: center;"><b style="font-size: 14px;">${district}</b><br><span style="font-size: 12px;">${route.name}</span><br><span style="color: ${color}; font-weight: bold; font-size: 16px;">${Math.round(density)}%</span><br><span style="color: ${color}; font-weight: bold;">${getTrafficText(density)}</span></div>`);
          }
        });
      }

      const temLine = [ [41.1, 28.7], [41.1, 29.3] ];
      const e5Line = [ [40.96, 28.7], [40.96, 29.3] ];
      window.L.polyline(temLine, { color: getTrafficColorHex(trafficData['TEM Otoyolu'] || 0), weight: 6, opacity: 0.8 }).addTo(mapInstanceRef.current).bindPopup(`<div style="text-align:center;"><b>TEM Otoyolu</b><br><span style="font-size:16px;font-weight:bold;">${Math.round(trafficData['TEM Otoyolu'] || 0)}%</span></div>`);
      window.L.polyline(e5Line, { color: getTrafficColorHex(trafficData['E-5 (D-100)'] || 0), weight: 6, opacity: 0.8 }).addTo(mapInstanceRef.current).bindPopup(`<div style="text-align:center;"><b>E-5 Otoyolu</b><br><span style="font-size:16px;font-weight:bold;">${Math.round(trafficData['E-5 (D-100)'] || 0)}%</span></div>`);
    };

    if (Object.keys(trafficData).length > 0) loadLeaflet();
    return () => { if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, [trafficData, selectedDistrict]);

  useEffect(() => {
    const realRoutes = {
      'Taksim-Kadıköy': [ { name: 'Boğaziçi Köprüsü Üzerinden', roads: ['Taksim-Beşiktaş', 'Boğaziçi Köprüsü'], distance: 12 }, { name: 'Avrasya Tüneli Üzerinden', roads: ['Fatih-Eminönü', 'Avrasya Tüneli'], distance: 15 }, { name: 'E-5 Üzerinden', roads: ['E-5 (D-100)'], distance: 18 } ],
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
      if (!availableRoutes) availableRoutes = [{ name: 'Direkt Rota', roads: ['TEM Otoyolu'], distance: 10 }];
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
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">İstanbul Trafik Tahmin Sistemi</h1>
          <p className="text-blue-200">Gerçek zamanlı trafik durumu ve 4 saatlik tahmin</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <div className="bg-cyan-500/20 border border-cyan-400/50 rounded-full px-6 py-2">
              <p className="text-cyan-300 text-sm font-semibold">Sonraki güncelleme: <span className="text-cyan-100 text-lg font-bold">{countdown.toFixed(1)}s</span></p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-2"><Clock className="w-5 h-5 text-blue-400" /><h3 className="text-lg font-semibold">Şu An</h3></div>
            <p className="text-3xl font-bold">{currentTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-sm text-blue-200 mt-1">{currentTime.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-2"><WeatherIcon /><h3 className="text-lg font-semibold">Hava Durumu</h3></div>
            <p className="text-3xl font-bold">{weather.temp}°C</p>
            <p className="text-sm text-blue-200 mt-1">{weather.condition} - Nem: {weather.humidity}%</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-2"><Navigation className="w-5 h-5 text-blue-400" /><h3 className="text-lg font-semibold">Bölge Seçin</h3></div>
            <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-white mt-2">
              <option value="Tümü">Tümü</option>
              <optgroup label="İlçeler">
                <option value="Beşiktaş">Beşiktaş</option>
                <option value="Şişli">Şişli</option>
                <option value="Kadıköy">Kadıköy</option>
                <option value="Üsküdar">Üsküdar</option>
                <option value="Bakırköy">Bakırköy</option>
                <option value="Fatih">Fatih</option>
                <option value="Beyoğlu">Beyoğlu</option>
                <option value="Sarıyer">Sarıyer</option>
                <option value="Eyüpsultan">Eyüpsultan</option>
                <option value="Pendik">Pendik</option>
              </optgroup>
              <optgroup label="Mahalleler">
                <option value="Ortaköy">Ortaköy</option>
                <option value="Etiler">Etiler</option>
                <option value="Nişantaşı">Nişantaşı</option>
                <option value="Moda">Moda</option>
                <option value="Fenerbahçe">Fenerbahçe</option>
                <option value="Acıbadem">Acıbadem</option>
                <option value="Bağdat Caddesi">Bağdat Caddesi</option>
                <option value="Cihangir">Cihangir</option>
                <option value="Arnavutköy">Arnavutköy</option>
                <option value="Bebek">Bebek</option>
                <option value="İstinye">İstinye</option>
                <option value="Çengelköy">Çengelköy</option>
                <option value="Kuzguncuk">Kuzguncuk</option>
                <option value="Ataşehir">Ataşehir</option>
              </optgroup>
            </select>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-2"><Activity className="w-5 h-5 text-purple-400" /><h3 className="text-lg font-semibold">Ortalama Yoğunluk</h3></div>
            <p className="text-3xl font-bold">{displayedAverage}/100</p>
            <div className="mt-2 flex items-center gap-2"><div className="flex-1 bg-gray-700 rounded-full h-2"><div className={`h-2 rounded-full transition-all duration-500 ${getTrafficColor(displayedAverage)}`} style={{ width: `${displayedAverage}%` }}></div></div><span className={`text-xs font-bold ${getTrafficColor(displayedAverage)} px-2 py-1 rounded`}>{getTrafficText(displayedAverage)}</span></div>
            <p className="text-xs text-blue-300 mt-1">{selectedDistrict === 'Tümü' ? 'Tüm bölgeler' : selectedDistrict}</p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6">
          <div className="flex items-center gap-3 mb-4"><MapPin className="w-6 h-6 text-green-400" /><h2 className="text-2xl font-bold">Navigasyon ve Rota Planlama</h2></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white/5 rounded-lg p-4 border border-white/10"><label className="text-sm font-semibold text-green-400 mb-2 block">Başlangıç Noktası</label><select value={startPoint} onChange={(e) => setStartPoint(e.target.value)} className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-white"><option value="">Seçiniz...</option><optgroup label="İlçeler"><option value="Taksim">Taksim</option><option value="Kadıköy">Kadıköy</option><option value="Beşiktaş">Beşiktaş</option><option value="Üsküdar">Üsküdar</option><option value="Bakırköy">Bakırköy</option><option value="Fatih">Fatih</option><option value="Şişli">Şişli</option><option value="Sarıyer">Sarıyer</option><option value="Pendik">Pendik</option><option value="Beyoğlu">Beyoğlu</option></optgroup><optgroup label="Mahalleler"><option value="Ortaköy">Ortaköy</option><option value="Etiler">Etiler</option><option value="Nişantaşı">Nişantaşı</option><option value="Moda">Moda</option><option value="Fenerbahçe">Fenerbahçe</option><option value="Acıbadem">Acıbadem</option><option value="Bağdat Caddesi">Bağdat Caddesi</option><option value="Cihangir">Cihangir</option><option value="Arnavutköy">Arnavutköy</option><option value="Bebek">Bebek</option><option value="İstinye">İstinye</option><option value="Çengelköy">Çengelköy</option><option value="Kuzguncuk">Kuzguncuk</option><option value="Ataşehir">Ataşehir</option></optgroup></select></div>

            <div className="bg-white/5 rounded-lg p-4 border border-white/10"><label className="text-sm font-semibold text-red-400 mb-2 block">Varış Noktası</label><select value={endPoint} onChange={(e) => setEndPoint(e.target.value)} className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-white"><option value="">Seçiniz...</option><optgroup label="İlçeler"><option value="Taksim">Taksim</option><option value="Kadıköy">Kadıköy</option><option value="Beşiktaş">Beşiktaş</option><option value="Üsküdar">Üsküdar</option><option value="Bakırköy">Bakırköy</option><option value="Fatih">Fatih</option><option value="Şişli">Şişli</option><option value="Sarıyer">Sarıyer</option><option value="Pendik">Pendik</option><option value="Beyoğlu">Beyoğlu</option></optgroup><optgroup label="Mahalleler"><option value="Ortaköy">Ortaköy</option><option value="Etiler">Etiler</option><option value="Nişantaşı">Nişantaşı</option><option value="Moda">Moda</option><option value="Fenerbahçe">Fenerbahçe</option><option value="Acıbadem">Acıbadem</option><option value="Bağdat Caddesi">Bağdat Caddesi</option><option value="Cihangir">Cihangir</option><option value="Arnavutköy">Arnavutköy</option><option value="Bebek">Bebek</option><option value="İstinye">İstinye</option><option value="Çengelköy">Çengelköy</option><option value="Kuzguncuk">Kuzguncuk</option><option value="Ataşehir">Ataşehir</option></optgroup></select></div>
          </div>

          {routeOptions.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2"><MapPin className="w-5 h-5 text-cyan-400" />Olası Rotalar ({routeOptions.length} seçenek)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {routeOptions.map((route, idx) => (
                  <div key={idx} onClick={() => setSelectedRoute(idx)} className={`cursor-pointer rounded-lg p-4 border-2 transition-all ${selectedRoute === idx ? 'bg-white/20 border-cyan-400 shadow-lg scale-105' : 'bg-white/5 border-white/20 hover:bg-white/10'}`}>
                    <div className="flex items-center justify-between mb-2"><h4 className="font-bold text-sm">{route.name}</h4>{selectedRoute === idx && <span className="bg-cyan-500 text-white text-xs px-2 py-1 rounded-full">Önerilen</span>}</div>
                    <div className="space-y-2 text-sm"><div className="flex items-center justify-between"><span className="text-blue-300">Mesafe:</span><span className="font-semibold">{route.distance} km</span></div><div className="flex items-center justify-between"><span className="text-blue-300">Süre:</span><span className="font-bold text-lg">⏱️ {route.duration} dk</span></div><div className="flex items-center justify-between"><span className="text-blue-300">Trafik:</span><span className="font-bold" style={{color: route.color}}>{route.traffic}% - {getTrafficText(route.traffic)}</span></div><div className="w-full bg-gray-700 rounded-full h-2 mt-2"><div className="h-2 rounded-full transition-all duration-500" style={{ width: `${route.traffic}%`, backgroundColor: route.color }}></div></div><div className="text-xs text-blue-200 mt-2">📍 {route.roads.join(' → ')}</div></div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-blue-300 mt-4 text-center">En hızlı rota öncelikli olarak sıralanmıştır. Trafik durumuna göre süreler her 2.5 saniyede güncellenir.</p>
            </div>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6"><div className="flex items-center gap-3 mb-4"><Map className="w-6 h-6 text-blue-400" /><h2 className="text-2xl font-bold">Canlı İstanbul Haritası</h2></div><div ref={mapRef} className="w-full rounded-xl overflow-hidden border-2 border-white/20" style={{ height: '500px' }}></div><p className="text-xs text-blue-300 mt-3 text-center">Haritadaki renkli noktalar trafik yoğunluğunu gösterir. Detaylar için noktalara tıklayın.</p></div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6">
          <div className="flex items-center gap-3 mb-4"><Navigation className="w-6 h-6 text-green-400" /><h2 className="text-2xl font-bold">Trafik Haritası - {selectedDistrict}</h2></div>
          <div className="relative bg-slate-800 rounded-xl p-8 overflow-hidden" style={{ minHeight: '500px' }}>
            <svg viewBox="0 0 1000 600" className="w-full h-full">
              <defs>
                <linearGradient id="trafficGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style={{stopColor: 'white', stopOpacity: 0}} /><stop offset="100%" style={{stopColor: 'white', stopOpacity: 0.5}} /></linearGradient>
              </defs>
              <path d="M 400 0 Q 420 150 400 300 Q 380 450 400 600" stroke="#1e40af" strokeWidth="30" fill="none" opacity="0.3"/>
              {selectedDistrict === 'Tümü' && (
                <>
                  <g opacity="0.8"><circle cx="350" cy="100" r="40" fill={getTrafficColorHex(trafficData['FSM Köprüsü'] || 0)} /><text x="350" y="105" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Sarıyer</text></g>
                  <g opacity="0.8"><circle cx="350" cy="250" r="45" fill={getTrafficColorHex(trafficData['Boğaziçi Köprüsü'] || 0)} /><text x="350" y="255" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Beşiktaş</text></g>
                  <g opacity="0.8"><circle cx="320" cy="320" r="42" fill={getTrafficColorHex(trafficData['Taksim-Beşiktaş'] || 0)} /><text x="320" y="325" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Beyoğlu</text></g>
                  <g opacity="0.8"><circle cx="280" cy="220" r="40" fill={getTrafficColorHex(trafficData['Şişli-Mecidiyeköy'] || 0)} /><text x="280" y="225" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Şişli</text></g>
                  <g opacity="0.8"><circle cx="300" cy="380" r="43" fill={getTrafficColorHex(trafficData['Fatih-Eminönü'] || 0)} /><text x="300" y="385" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Fatih</text></g>
                  <g opacity="0.8"><circle cx="240" cy="280" r="38" fill={getTrafficColorHex(trafficData['TEM Otoyolu'] || 0)} /><text x="240" y="285" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">Eyüpsultan</text></g>
                  <g opacity="0.8"><circle cx="250" cy="450" r="40" fill={getTrafficColorHex(trafficData['Halkalı-Bakırköy'] || 0)} /><text x="250" y="455" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Bakırköy</text></g>
                  <g opacity="0.8"><circle cx="480" cy="280" r="44" fill={getTrafficColorHex(trafficData['Avrasya Tüneli'] || 0)} /><text x="480" y="285" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Üsküdar</text></g>
                  <g opacity="0.8"><circle cx="500" cy="360" r="45" fill={getTrafficColorHex(trafficData['Kadıköy-Üsküdar'] || 0)} /><text x="500" y="365" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Kadıköy</text></g>
                  <g opacity="0.8"><circle cx="650" cy="420" r="38" fill={getTrafficColorHex(trafficData['E-5 (D-100)'] || 0)} /><text x="650" y="425" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Pendik</text></g>
                  <line x1="200" y1="200" x2="700" y2="200" stroke={getTrafficColorHex(trafficData['TEM Otoyolu'] || 0)} strokeWidth="8" opacity="0.7"/><text x="450" y="190" textAnchor="middle" fill="white" fontSize="12">TEM</text>
                  <line x1="200" y1="400" x2="700" y2="400" stroke={getTrafficColorHex(trafficData['E-5 (D-100)'] || 0)} strokeWidth="8" opacity="0.7"/><text x="450" y="390" textAnchor="middle" fill="white" fontSize="12">E-5</text>
                  <line x1="350" y1="250" x2="450" y2="260" stroke={getTrafficColorHex(trafficData['Boğaziçi Köprüsü'] || 0)} strokeWidth="6" opacity="0.9"/><text x="400" y="245" textAnchor="middle" fill="white" fontSize="11">Boğaziçi</text>
                  <line x1="350" y1="100" x2="450" y2="110" stroke={getTrafficColorHex(trafficData['FSM Köprüsü'] || 0)} strokeWidth="6" opacity="0.9"/><text x="400" y="95" textAnchor="middle" fill="white" fontSize="11">FSM</text>
                </>
              )}
              {selectedDistrict !== 'Tümü' && (
                <g>
                  {filteredRoutes.map((route, idx) => {
                    const yPos = 150 + (idx * 80);
                    const trafficLevel = trafficData[route.name] || 0;
                    const colorHex = getTrafficColorHex(trafficLevel);
                    return (
                      <g key={route.name}>
                        <rect x="150" y={yPos - 30} width="700" height="60" fill={colorHex} opacity="0.95" rx="10" stroke="white" strokeWidth="2"/>
                        <rect x="155" y={yPos - 25} width={690 * (trafficLevel / 100)} height="50" fill="url(#trafficGradient)" opacity="0.3" rx="8"/>
                        <text x="502" y={yPos - 3} textAnchor="middle" fill="black" fontSize="20" fontWeight="bold" opacity="0.5">{route.name}</text>
                        <text x="500" y={yPos - 5} textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">{route.name}</text>
                        <text x="502" y={yPos + 22} textAnchor="middle" fill="black" fontSize="16" fontWeight="600" opacity="0.5">{Math.round(trafficLevel)}% - {getTrafficText(trafficLevel)}</text>
                        <text x="500" y={yPos + 20} textAnchor="middle" fill="white" fontSize="16" fontWeight="600">{Math.round(trafficLevel)}% - {getTrafficText(trafficLevel)}</text>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>
            <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <h4 className="text-sm font-bold mb-3">Anlık Trafik Durumu</h4>
              <div className="space-y-2 text-xs">
                {(() => {
                  const displayRoutes = selectedDistrict === 'Tümü' ? routes : filteredRoutes;
                  const bos = displayRoutes.filter(r => (trafficData[r.name] || 0) < 25).length;
                  const azYogun = displayRoutes.filter(r => (trafficData[r.name] || 0) >= 25 && (trafficData[r.name] || 0) < 50).length;
                  const yogun = displayRoutes.filter(r => (trafficData[r.name] || 0) >= 50 && (trafficData[r.name] || 0) < 75).length;
                  const amanDur = displayRoutes.filter(r => (trafficData[r.name] || 0) >= 75).length;
                  return (
                    <>
                      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 rounded"></div><span>Boş</span></div><span className="font-bold">{bos} yol</span></div>
                      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-500 rounded"></div><span>Az Yoğun</span></div><span className="font-bold">{azYogun} yol</span></div>
                      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><div className="w-4 h-4 bg-orange-500 rounded"></div><span>Yoğun</span></div><span className="font-bold">{yogun} yol</span></div>
                      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-500 rounded"></div><span>Aman Dur!</span></div><span className="font-bold">{amanDur} yol</span></div>
                      <div className="mt-2 pt-2 border-t border-white/20 text-center"><span className="text-cyan-300">Toplam: {displayRoutes.length} yol</span></div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6">
          <h3 className="text-xl font-bold mb-4">Yoğunluk Seviyesi Açıklaması</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3"><div className="w-12 h-12 bg-green-500 rounded-lg"></div><div><p className="font-semibold">Boş</p><p className="text-xs text-blue-200">0% - 25%</p></div></div>
            <div className="flex items-center gap-3"><div className="w-12 h-12 bg-yellow-500 rounded-lg"></div><div><p className="font-semibold">Az Yoğun</p><p className="text-xs text-blue-200">25% - 50%</p></div></div>
            <div className="flex items-center gap-3"><div className="w-12 h-12 bg-orange-500 rounded-lg"></div><div><p className="font-semibold">Yoğun</p><p className="text-xs text-blue-200">50% - 75%</p></div></div>
            <div className="flex items-center gap-3"><div className="w-12 h-12 bg-red-500 rounded-lg"></div><div><p className="font-semibold">Aman Dur!</p><p className="text-xs text-blue-200">75% - 100%</p></div></div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6">
          <div className="flex items-center gap-3 mb-4"><TrendingUp className="w-6 h-6 text-cyan-400" /><h2 className="text-2xl font-bold">4 Saatlik Trafik Tahmini</h2></div>
          <div className="flex items-end justify-between h-48 gap-2">
            {predictions.map((pred, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div className={`w-full rounded-t-lg transition-all duration-500 ${pred.density < 25 ? 'bg-gradient-to-t from-green-600 to-green-400' : pred.density < 50 ? 'bg-gradient-to-t from-yellow-600 to-yellow-400' : pred.density < 75 ? 'bg-gradient-to-t from-orange-600 to-orange-400' : 'bg-gradient-to-t from-red-600 to-red-400'}`} style={{ height: `${pred.density}%` }}></div>
                <p className="text-sm mt-2 font-semibold">{pred.time}</p>
                <p className="text-xs text-blue-300">{Math.round(pred.density)}%</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-6">
          <div className="flex items-center gap-3 mb-4"><Activity className="w-6 h-6 text-red-400" /><h2 className="text-2xl font-bold">Canlı Trafik Durumu</h2></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRoutes.map(route => (
              <div key={route.name} className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-all">
                <div className="flex justify-between items-start mb-3"><div><h3 className="font-semibold text-lg">{route.name}</h3><p className="text-xs text-blue-300">{route.type} - {route.district}</p></div><span className={`${getTrafficColor(trafficData[route.name] || 0)} px-3 py-1 rounded-full text-xs font-bold`}>{getTrafficText(trafficData[route.name] || 0)}</span></div>
                <div className="w-full bg-gray-700 rounded-full h-2"><div className={`h-2 rounded-full transition-all duration-500 ${getTrafficColor(trafficData[route.name] || 0)}`} style={{ width: `${trafficData[route.name] || 0}%` }}></div></div>
                <p className="text-right text-sm mt-2 text-blue-200">{Math.round(trafficData[route.name] || 0)}% yoğunluk</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-blue-300"><p>Son güncelleme: {currentTime.toLocaleTimeString('tr-TR')}</p><p className="mt-1">Veriler simüle edilmiştir. Gerçek trafik durumu için resmi kaynaklara başvurunuz.</p></div>
      </div>
    </div>
  );
};

export default IstanbulTrafficPredictor;
