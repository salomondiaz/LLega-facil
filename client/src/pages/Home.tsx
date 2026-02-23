import React, { useState, useEffect } from "react";
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { 
  MapPin, 
  Phone, 
  Search, 
  Crosshair, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Mic,
  Volume2,
  Activity,
  Layers,
  Compass,
  CornerUpRight,
  Navigation,
  Car,
  Footprints,
  Navigation2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// Map container style
const containerStyle = {
  width: '100%',
  height: '100%'
};

// Default center (Villaconejos area or Madrid)
const defaultCenter = {
  lat: 40.0632,
  lng: -3.3765
};

// Dark mode map styles
const mapOptions = {
  styles: [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    {
      featureType: "administrative.locality",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "poi",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "poi.park",
      elementType: "geometry",
      stylers: [{ color: "#263c3f" }],
    },
    {
      featureType: "poi.park",
      elementType: "labels.text.fill",
      stylers: [{ color: "#6b9a76" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#38414e" }],
    },
    {
      featureType: "road",
      elementType: "geometry.stroke",
      stylers: [{ color: "#212a37" }],
    },
    {
      featureType: "road",
      elementType: "labels.text.fill",
      stylers: [{ color: "#9ca5b3" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry",
      stylers: [{ color: "#746855" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry.stroke",
      stylers: [{ color: "#1f2835" }],
    },
    {
      featureType: "road.highway",
      elementType: "labels.text.fill",
      stylers: [{ color: "#f3d19c" }],
    },
    {
      featureType: "transit",
      elementType: "geometry",
      stylers: [{ color: "#2f3948" }],
    },
    {
      featureType: "transit.station",
      elementType: "labels.text.fill",
      stylers: [{ color: "#d59563" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#17263c" }],
    },
    {
      featureType: "water",
      elementType: "labels.text.fill",
      stylers: [{ color: "#515c6d" }],
    },
    {
      featureType: "water",
      elementType: "labels.text.stroke",
      stylers: [{ color: "#17263c" }],
    },
  ],
  disableDefaultUI: true,
  zoomControl: true,
};

// Mock data types
type PrecisionLevel = "high" | "medium" | "low" | "none";

interface AgentMessage {
  id: string;
  role: "agent" | "user" | "system";
  content: string;
  timestamp: Date;
  metadata?: any;
}

export default function Home() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ""
  });

  const [callActive, setCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [precision, setPrecision] = useState<PrecisionLevel>("none");
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [transportMode, setTransportMode] = useState("walking");
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: "sys-1",
      role: "system",
      content: "Sistema GeoAgent AI inicializado. Esperando conexión de llamada...",
      timestamp: new Date()
    }
  ]);

  const [extractedData, setExtractedData] = useState({
    municipality: "",
    knownAddress: "",
    references: [] as string[],
    context: {
      corner: null as boolean | null,
      betweenStreets: "",
      nearbyCommerce: "",
      urbanization: "",
      independentParcel: null as boolean | null,
      accessType: "",
      estateName: ""
    }
  });

  // Call timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callActive) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [callActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleGeolocation = () => {
    setIsLocating(true);
    // Simulate geolocation delay
    setTimeout(() => {
      setUserLocation({ lat: 40.4168, lng: -3.7038 }); // Madrid central
      setIsLocating(false);
      setMessages(prev => [...prev, {
        id: "sys-loc",
        role: "system",
        content: `Ubicación actual detectada: 40.4168° N, 3.7038° W`,
        timestamp: new Date()
      }]);
    }, 1500);
  };

  const startSimulation = () => {
    setCallActive(true);
    setPrecision("none");
    setConfidenceScore(15);
    
    setMessages([
      {
        id: "sys-2",
        role: "system",
        content: "Llamada entrante conectada. Canal de voz activo.",
        timestamp: new Date()
      },
      {
        id: "ag-1",
        role: "agent",
        content: "Hola, soy el Asistente Inteligente de Localización Inmobiliaria de Alta Precisión. Indíqueme la dirección del inmueble o alguna referencia cercana como esquina, negocio, parcela o punto conocido.",
        timestamp: new Date()
      }
    ]);

    // Simulate user response after 3 seconds
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: "usr-1",
        role: "user",
        content: "Hola, pues mira, es una casa en la zona de Las afueras de Villaconejos, pero no tiene número. Está detrás del supermercado Día, por un camino de tierra.",
        timestamp: new Date()
      }]);
      
      setExtractedData(prev => ({
        ...prev,
        municipality: "Villaconejos",
        knownAddress: "Afueras, Camino de tierra",
        references: ["Detrás supermercado Día"]
      }));
      setConfidenceScore(35);
      setPrecision("low");

      // Simulate agent response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: "sys-3",
          role: "system",
          content: "Activando modo: 🔍 Ubicación por contexto físico.",
          timestamp: new Date()
        }, {
          id: "ag-2",
          role: "agent",
          content: "Entendido, zona rural de Villaconejos detrás del supermercado Día. Para aplicar nuestra lógica espacial, ¿la casa está en alguna esquina? ¿es una parcela independiente o está dentro de una finca? ¿Tiene algún nombre la finca?",
          timestamp: new Date()
        }]);

        // Simulate user response
        setTimeout(() => {
          setMessages(prev => [...prev, {
            id: "usr-2",
            role: "user",
            content: "Es una parcela independiente, sí. Le llaman la Finca de los Olivos. Tiene el acceso por la vía lateral, justo a la derecha del supermercado.",
            timestamp: new Date()
          }]);

          setExtractedData(prev => ({
            ...prev,
            context: {
              ...prev.context,
              independentParcel: true,
              estateName: "Finca de los Olivos",
              accessType: "Vía lateral derecha (Supermercado)"
            }
          }));
          setConfidenceScore(88);
          setPrecision("high");

          // Final agent resolution
          setTimeout(() => {
            setMessages(prev => [...prev, {
              id: "ag-3",
              role: "agent",
              content: "He identificado el inmueble con alta precisión. Se encuentra en la parcela situada detrás del supermercado Día, con acceso por la vía lateral derecha. Corresponde a la edificación principal de la 'Finca de los Olivos'. ¿Desea que registre estas coordenadas exactas?",
              timestamp: new Date()
            }]);
          }, 3000);

        }, 4000);
      }, 2500);

    }, 3000);
  };

  const stopSimulation = () => {
    setCallActive(false);
    setMessages(prev => [...prev, {
      id: "sys-end",
      role: "system",
      content: "Llamada finalizada. Sesión guardada.",
      timestamp: new Date()
    }]);
  };

  const getPrecisionColor = (level: PrecisionLevel) => {
    switch(level) {
      case "high": return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
      case "medium": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
      case "low": return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      default: return "text-muted-foreground bg-muted/50 border-border";
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground">
      {/* Top Navigation / Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center border border-primary/20">
              <Crosshair className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-bold tracking-tight text-lg">GeoAgent AI</h1>
            <Badge variant="outline" className="ml-2 bg-primary/5 text-primary border-primary/20 text-[10px] uppercase tracking-wider">
              Modo Catastro
            </Badge>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
              <Activity className="w-4 h-4" />
              <span>Estado: <span className="text-emerald-500">En línea</span></span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Call Interface & Chat */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="border-border/50 shadow-sm glass-panel">
            <CardContent className="p-4">
              <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border rounded-lg bg-muted/30">
                <div className="relative mb-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-colors duration-500 ${callActive ? 'bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]' : 'bg-muted border-border'}`}>
                    <Mic className={`w-6 h-6 ${callActive ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
                  </div>
                  {callActive && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-background"></span>
                    </span>
                  )}
                </div>
                
                <h2 className="text-xl font-bold mb-1 font-mono tracking-tight text-foreground">
                  {callActive ? formatTime(callDuration) : "00:00"}
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  {callActive ? "Enlace de voz activo" : "Esperando conexión entrante"}
                </p>

                <div className="w-full space-y-3">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase text-muted-foreground font-mono self-start ml-1">Modo de Transporte</span>
                    <ToggleGroup 
                      type="single" 
                      value={transportMode} 
                      onValueChange={(val) => val && setTransportMode(val)}
                      className="justify-start w-full bg-background/50 p-1 rounded-md border border-border/50"
                    >
                      <ToggleGroupItem value="walking" className="flex-1 text-xs gap-2" data-testid="toggle-transport-walking">
                        <Footprints className="w-3 h-3" /> Pie
                      </ToggleGroupItem>
                      <ToggleGroupItem value="driving" className="flex-1 text-xs gap-2" data-testid="toggle-transport-driving">
                        <Car className="w-3 h-3" /> Vehículo
                      </ToggleGroupItem>
                    </ToggleGroup>
                  </div>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full text-xs font-mono"
                    onClick={handleGeolocation}
                    disabled={isLocating}
                    data-testid="button-locate-me"
                  >
                    <Navigation2 className={`w-3 h-3 mr-2 ${isLocating ? 'animate-spin' : ''}`} />
                    {isLocating ? "Localizando..." : userLocation ? "Ubicación Actualizada" : "Localizar mi posición"}
                  </Button>

                  <div className="flex gap-3 w-full">
                    {!callActive ? (
                      <Button onClick={startSimulation} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium" data-testid="button-start-call">
                        <Phone className="w-4 h-4 mr-2" /> Simular Llamada
                      </Button>
                    ) : (
                      <Button onClick={stopSimulation} variant="destructive" className="w-full font-medium shadow-[0_0_10px_rgba(var(--destructive),0.3)]" data-testid="button-end-call">
                        <Phone className="w-4 h-4 mr-2 rotate-[135deg]" /> Finalizar
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 border-border/50 shadow-sm flex flex-col glass-panel overflow-hidden min-h-[350px]">
            <CardHeader className="py-3 px-4 border-b border-border/50 bg-muted/20">
              <CardTitle className="text-sm font-medium flex items-center gap-2 text-foreground">
                <Volume2 className="w-4 h-4 text-primary" /> Transcripción en Vivo
              </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1 p-4">
              <div className="flex flex-col gap-4">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.role === 'system' ? (
                      <div className="w-full flex items-center justify-center my-2">
                        <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                          {msg.content}
                        </span>
                      </div>
                    ) : (
                      <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
                        msg.role === 'user' 
                          ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-md' 
                          : 'bg-muted/80 text-foreground border border-border/50 rounded-tl-sm'
                      }`}>
                        <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                          {msg.role === 'agent' ? <Crosshair className="w-3 h-3" /> : <Phone className="w-3 h-3" />}
                          <span className="font-mono">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>
                        </div>
                        <p className="leading-relaxed">{msg.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
        </div>

        {/* Right Column: Extracted Data & Map Dashboard */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* Top Info Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border/50 glass-panel p-4">
              <div className="flex flex-col">
                <span className="text-xs uppercase text-muted-foreground font-mono mb-1">Nivel de Precisión</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`capitalize px-2 py-0.5 font-mono ${getPrecisionColor(precision)}`}>
                    {precision === 'none' ? 'Buscando...' : precision}
                  </Badge>
                  {precision === 'high' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {precision === 'low' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                </div>
              </div>
            </Card>
            
            <Card className="border-border/50 glass-panel p-4 md:col-span-2">
              <div className="flex flex-col">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs uppercase text-muted-foreground font-mono">Confianza Espacial</span>
                  <span className="text-xs font-mono data-value text-foreground">{confidenceScore}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out ${
                      confidenceScore > 75 ? 'bg-emerald-500' : confidenceScore > 40 ? 'bg-amber-500' : 'bg-primary'
                    }`}
                    style={{ width: `${confidenceScore}%` }}
                  />
                </div>
              </div>
            </Card>
          </div>

          <Card className="flex-1 border-border/50 shadow-sm glass-panel overflow-hidden">
            <Tabs defaultValue="map" className="w-full h-full flex flex-col">
              <div className="px-4 py-2 border-b border-border/50 bg-muted/20 flex items-center justify-between">
                <TabsList className="bg-muted/50 border border-border/50">
                  <TabsTrigger value="map" className="text-xs"><MapPin className="w-3 h-3 mr-1"/> Mapa / Raster</TabsTrigger>
                  <TabsTrigger value="data" className="text-xs"><Layers className="w-3 h-3 mr-1"/> Datos Extraídos</TabsTrigger>
                  <TabsTrigger value="logic" className="text-xs"><CornerUpRight className="w-3 h-3 mr-1"/> Lógica Espacial</TabsTrigger>
                </TabsList>
                
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <Compass className="w-3 h-3 animate-spin-slow" style={{ animationDuration: '8s'}}/>
                  <span>EPSG:25830</span>
                </div>
              </div>

              <div className="flex-1 relative">
                
                {/* Map View Tab */}
                <TabsContent value="map" className="m-0 h-full p-0 relative min-h-[400px]">
                  {isLoaded ? (
                    <GoogleMap
                      mapContainerStyle={containerStyle}
                      center={userLocation || defaultCenter}
                      zoom={precision === 'high' ? 18 : 14}
                      options={mapOptions}
                    >
                      {userLocation && (
                        <Marker 
                          position={userLocation}
                          icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 7,
                            fillColor: "#3b82f6",
                            fillOpacity: 1,
                            strokeWeight: 2,
                            strokeColor: "#ffffff",
                          }}
                        />
                      )}
                      {precision === 'high' && (
                        <Marker 
                          position={defaultCenter}
                          icon={{
                            url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
                          }}
                        />
                      )}
                    </GoogleMap>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center flex-col text-muted-foreground bg-muted/20">
                      <div className="w-12 h-12 mb-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      <p className="font-mono text-sm uppercase tracking-widest opacity-50">Cargando Mapa...</p>
                    </div>
                  )}

                  {/* Overlay scanline effects */}
                  <div className="absolute inset-0 scan-line pointer-events-none z-10 opacity-20"></div>

                  {precision === 'high' && (
                    <div className="absolute bottom-4 right-4 z-20 bg-background/90 backdrop-blur border border-emerald-500/30 p-3 rounded-md shadow-lg font-mono text-xs">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-emerald-500 font-bold">OBJETIVO FIJADO</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground mt-2">
                        <span>LAT:</span> <span className="text-foreground">40.0632° N</span>
                        <span>LON:</span> <span className="text-foreground">-3.3765° W</span>
                        <span>PARCELA:</span> <span className="text-foreground">24B</span>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Extracted Data Tab */}
                <TabsContent value="data" className="m-0 h-full p-4 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2">Datos Principales</h3>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Municipio</label>
                          <div className="bg-muted/30 border border-border/50 rounded px-3 py-2 text-sm font-mono data-value min-h-9 text-foreground">
                            {extractedData.municipality || <span className="opacity-30">N/A</span>}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Dirección Conocida</label>
                          <div className="bg-muted/30 border border-border/50 rounded px-3 py-2 text-sm font-mono data-value min-h-9 text-foreground">
                            {extractedData.knownAddress || <span className="opacity-30">N/A</span>}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Referencias Físicas</label>
                          <div className="bg-muted/30 border border-border/50 rounded px-3 py-2 min-h-[80px]">
                            {extractedData.references.length > 0 ? (
                              <ul className="list-disc list-inside text-sm font-mono data-value pl-2 text-foreground">
                                {extractedData.references.map((r, i) => <li key={i}>{r}</li>)}
                              </ul>
                            ) : (
                              <span className="opacity-30 text-sm font-mono text-primary">N/A</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2">Contexto Urbanístico</h3>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <ContextCard label="Parcela Independiente" value={extractedData.context.independentParcel} type="boolean" />
                        <ContextCard label="En Esquina" value={extractedData.context.corner} type="boolean" />
                        <ContextCard label="Nombre Finca" value={extractedData.context.estateName} type="text" />
                        <ContextCard label="Tipo Acceso" value={extractedData.context.accessType} type="text" />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Spatial Logic Tab */}
                <TabsContent value="logic" className="m-0 h-full p-4">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 border border-border/50 rounded-lg bg-primary/5">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Compass className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">Algoritmo de Triangulación Contextual</h4>
                        <p className="text-xs text-muted-foreground">Cruzando referencias de toponimia local con bases de datos catastrales.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <LogicStep 
                        active={extractedData.municipality !== ""} 
                        title="1. Delimitación Administrativa" 
                        desc="Identificando límites municipales y zonas de extrarradio." 
                      />
                      <LogicStep 
                        active={extractedData.references.length > 0} 
                        title="2. Análisis de Referencias de Terceros" 
                        desc="Localizando puntos de interés (POIs) sociales conocidos." 
                      />
                      <LogicStep 
                        active={extractedData.context.independentParcel !== null} 
                        title="3. Validación de Topología de Parcela" 
                        desc="Confirmando estructura física de la edificación y accesos." 
                      />
                      <LogicStep 
                        active={precision === 'high'} 
                        title="4. Geocodificación Final" 
                        desc="Asignación de coordenadas EPSG:25830 de alta precisión." 
                      />
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </Card>
        </div>
      </main>
    </div>
  );
}

function ContextCard({ label, value, type }: { label: string, value: any, type: 'boolean' | 'text' }) {
  const isAvailable = value !== null && value !== "";
  return (
    <div className="p-3 border border-border/50 rounded bg-muted/10 flex flex-col gap-1">
      <span className="text-[10px] uppercase text-muted-foreground font-mono">{label}</span>
      <div className="flex items-center gap-2">
        {type === 'boolean' ? (
          <>
            <div className={`w-2 h-2 rounded-full ${value ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : value === false ? 'bg-rose-500' : 'bg-muted'}`}></div>
            <span className={`text-xs font-bold font-mono ${!isAvailable ? 'opacity-30' : 'text-foreground'}`}>
              {value === true ? 'SÍ' : value === false ? 'NO' : '---'}
            </span>
          </>
        ) : (
          <span className={`text-xs font-bold font-mono truncate ${!isAvailable ? 'opacity-30' : 'text-foreground'}`}>
            {value || '---'}
          </span>
        )}
      </div>
    </div>
  );
}

function LogicStep({ active, title, desc }: { active: boolean, title: string, desc: string }) {
  return (
    <div className={`p-4 rounded-lg border transition-all duration-500 ${active ? 'border-primary/30 bg-primary/5' : 'border-border/50 opacity-40 grayscale'}`}>
      <div className="flex items-center gap-3 mb-1">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {active ? <CheckCircle2 className="w-3 h-3" /> : '•'}
        </div>
        <h5 className="text-xs font-bold text-foreground">{title}</h5>
      </div>
      <p className="text-[11px] text-muted-foreground ml-8">{desc}</p>
    </div>
  );
}