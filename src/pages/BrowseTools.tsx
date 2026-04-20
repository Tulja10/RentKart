import { useState, useMemo, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToolCard } from "@/components/ToolCard";
import { RentalRequestModal } from "@/components/RentalRequestModal";
import { tools as mockTools, categories, userConnections } from "@/lib/mockData";
import { toolsAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, X, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/UserContext";
import type { Tool } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const BrowseTools = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";
  const { toast } = useToast();
  const { currentUser } = useUser();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [maxDistance, setMaxDistance] = useState(10);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"nearest" | "cheapest" | "connections">("connections");
  const [showFilters, setShowFilters] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedToolForRequest, setSelectedToolForRequest] = useState<Tool | null>(null);
  const [tools, setTools] = useState<Tool[]>(mockTools);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [debouncedDistance, setDebouncedDistance] = useState(maxDistance);

  // Debounce distance slider to avoid API spam
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedDistance(maxDistance);
    }, 400);
    return () => clearTimeout(handler);
  }, [maxDistance]);

  // Sync with URL params
  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  // Fetch location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        () => {
          // Fallback to Indore coords if permission denied/unavailable
          setUserLocation({ lat: 22.7196, lng: 75.8577 });
        }
      );
    } else {
      setUserLocation({ lat: 22.7196, lng: 75.8577 });
    }
  }, []);

  // Fetch tools from API when filters or location change
  useEffect(() => {
    const fetchTools = async () => {
      try {
        const params: Record<string, string> = {};
        if (selectedCategory) params.category = selectedCategory;
        if (searchQuery) params.search = searchQuery;
        if (sortBy === "cheapest") params.sort = "cheapest";
        if (availableOnly) params.available = "true";
        if (userLocation) {
          params.lat = userLocation.lat.toString();
          params.lng = userLocation.lng.toString();
          params.maxDistance = debouncedDistance.toString();
        }
        
        const res = await toolsAPI.browse(params);
        if (res.data) {
          setTools(res.data);
        }
      } catch {
        // Fallback to mock data silently
      }
    };
    if (userLocation) {
      fetchTools();
    }
  }, [selectedCategory, searchQuery, sortBy, availableOnly, userLocation, debouncedDistance]);

  // Helper function to get connection priority for sorting
  const getConnectionPriority = (level: string) => {
    switch (level) {
      case "1st":
        return 0;
      case "2nd":
        return 1;
      case "3rd":
        return 2;
      default:
        return 3;
    }
  };

  const filtered = useMemo(() => {
    // Helper function to get connection level with a seller
    const getConnectionLevel = (sellerId: string) => {
      if (!currentUser) return "none";
      const connection = userConnections.find(
        c => c.userId === currentUser.id && c.targetUserId === sellerId
      );
      return connection?.level || "none";
    };

    let result = [...tools];
    if (selectedCategory) result = result.filter(t => t.category === selectedCategory);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.name.toLowerCase().includes(q) || 
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    result = result.filter(t => t.pricePerDay >= priceRange[0] && t.pricePerDay <= priceRange[1]);
    
    // Apply distance filter correctly per-item
    result = result.filter(t => {
      // If tool has no distance (edge case), we show it. 
      // If it has distance, it must be within maxDistance.
      return typeof t.distance !== 'number' || t.distance <= maxDistance;
    });
    if (availableOnly) result = result.filter(t => t.available);
    
    // Sort based on connections if selected, otherwise by distance/price
    result.sort((a, b) => {
      if (sortBy === "connections") {
        const levelA = getConnectionLevel(a.owner.id);
        const levelB = getConnectionLevel(b.owner.id);
        const priorityA = getConnectionPriority(levelA);
        const priorityB = getConnectionPriority(levelB);

        if (priorityA !== priorityB) {
          return priorityA - priorityB;
        }
        // Within same connection level, sort by distance
        return (a.distance || 0) - (b.distance || 0);
      } else if (sortBy === "nearest") {
        return (a.distance || 0) - (b.distance || 0);
      } else {
        return a.pricePerDay - b.pricePerDay;
      }
    });
    return result;
  }, [tools, selectedCategory, searchQuery, priceRange, maxDistance, availableOnly, sortBy, currentUser]);

  const handleRequestRental = (tool: Tool) => {
    setSelectedToolForRequest(tool);
    setRequestModalOpen(true);
  };

  const handleSubmitRequest = (request: {
    toolId: string;
    startDate: string;
    endDate: string;
    proposedPrice: number;
    message: string;
  }) => {
    // In a real app, this would send to backend
    toast({
      title: "Rental Request Sent!",
      description: `Your request for ${selectedToolForRequest?.name} has been sent to ${selectedToolForRequest?.owner.name}`,
    });
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSearchQuery("");
    setPriceRange([0, 500]);
    setMaxDistance(20);
    setAvailableOnly(false);
    navigate("/browse");
  };

  const FilterPanel = () => (
    <div className="space-y-7">
      <div>
        <h4 className="font-bold text-sm mb-3 text-foreground flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-primary" />
          Category
        </h4>
        <Select value={selectedCategory || "all-categories"} onValueChange={(value) => setSelectedCategory(value === "all-categories" ? "" : value)}>
          <SelectTrigger className="w-full rounded-xl">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-categories">All Categories</SelectItem>
            {categories.map(c => (
              <SelectItem key={c.name} value={c.name}>
                <span className="mr-2">{c.icon}</span>{c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border-t border-border/60 pt-6">
        <h4 className="font-bold text-sm mb-4 text-foreground flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-primary" />
          Price Range (₹/day)
        </h4>
        <Slider value={priceRange} onValueChange={setPriceRange} min={0} max={500} step={10} className="mt-2" />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span className="font-semibold bg-secondary rounded-md px-2 py-0.5">₹{priceRange[0]}</span>
          <span className="font-semibold bg-secondary rounded-md px-2 py-0.5">₹{priceRange[1]}</span>
        </div>
      </div>

      <div className="border-t border-border/60 pt-6">
        <h4 className="font-bold text-sm mb-4 text-foreground flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-primary" />
          Max Distance
        </h4>
        <Slider value={[maxDistance]} onValueChange={([v]) => setMaxDistance(v)} min={1} max={20} step={1} className="mt-2" />
        <span className="text-xs font-semibold text-muted-foreground bg-secondary rounded-md px-2 py-0.5 mt-2 inline-block">{maxDistance} km</span>
      </div>

      <div className="border-t border-border/60 pt-6">
        <label className="flex items-center gap-3 text-sm cursor-pointer group">
          <div className={`h-5 w-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${availableOnly ? 'bg-primary border-primary' : 'border-border hover:border-primary/50'}`}>
            {availableOnly && <span className="text-primary-foreground text-xs font-bold">✓</span>}
          </div>
          <input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} className="hidden" />
          <span className="text-foreground font-medium">Available only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container mx-auto flex-1 px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Browse Tools</h1>
            <p className="text-sm text-muted-foreground mt-1">{filtered.length} tools available</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center bg-secondary/80 rounded-xl p-1 border border-border/60">
              {currentUser && (
                <Button variant={sortBy === "connections" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("connections")} className={`rounded-lg text-xs ${sortBy === "connections" ? "bg-card shadow-soft text-foreground" : ""}`}>Your Network</Button>
              )}
              <Button variant={sortBy === "nearest" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("nearest")} className={`rounded-lg text-xs ${sortBy === "nearest" ? "bg-card shadow-soft text-foreground" : ""}`}>Nearest</Button>
              <Button variant={sortBy === "cheapest" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("cheapest")} className={`rounded-lg text-xs ${sortBy === "cheapest" ? "bg-card shadow-soft text-foreground" : ""}`}>Cheapest</Button>
            </div>
            <Button variant="outline" size="sm" className="md:hidden rounded-xl border-border/60" onClick={() => setShowFilters(!showFilters)}>
              {showFilters ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="flex gap-8">
          <aside className="hidden md:block w-64 shrink-0">
            <div className="sticky top-20 rounded-2xl border border-border/60 bg-card p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-foreground">Filters</h3>
              </div>
              <FilterPanel />
            </div>
          </aside>

          {showFilters && (
            <div className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden" onClick={() => setShowFilters(false)}>
              <div className="absolute right-0 top-0 h-full w-80 bg-card border-l border-border/60 p-6 overflow-auto shadow-elevated-lg animate-fade-in" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    <h3 className="font-bold text-foreground">Filters</h3>
                  </div>
                  <button onClick={() => setShowFilters(false)} className="p-1 rounded-lg hover:bg-secondary transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

            {filtered.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map(t => <ToolCard key={t.id} tool={t} onRequestRental={handleRequestRental} />)}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 bg-card rounded-2xl border border-dashed border-border/80 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="h-20 w-20 rounded-full bg-secondary flex items-center justify-center mb-6">
                  <X className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">No tools found</h3>
                <p className="text-muted-foreground max-w-xs mb-8">
                  We couldn't find any tools matching your current filters. Try adjusting your search or distance settings.
                </p>
                <Button 
                  onClick={clearFilters}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-8"
                >
                  Clear all filters
                </Button>
              </div>
            )}
        </div>
      </div>

      <RentalRequestModal
        open={requestModalOpen}
        onOpenChange={setRequestModalOpen}
        tool={selectedToolForRequest}
        onSubmit={handleSubmitRequest}
      />

      <Footer />
    </div>
  );
};

export default BrowseTools;
