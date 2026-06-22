import * as React from "react";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Building2, Search, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

export default function PropertiesPage() {
  const [searchParams] = useSearchParams();
  const initialEstate = searchParams.get('estate');
  
  const [selectedEstate, setSelectedEstate] = useState<string | null>(initialEstate);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [properties, setProperties] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Properties listener
    const qProps = query(collection(db, "properties"), orderBy("createdAt", "desc"));
    const unsubProps = onSnapshot(qProps, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProperties(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "properties");
      setLoading(false);
    });

    // Projects listener
    const qProjs = query(collection(db, "projects"), orderBy("createdAt", "desc"));
    const unsubProjs = onSnapshot(qProjs, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "projects");
    });

    return () => {
      unsubProps();
      unsubProjs();
    };
  }, []);

  const allProperties = properties;

  const categories = Array.from(new Set(allProperties.map(p => p.category)));

  const filteredProperties = allProperties.filter(p => {
    const matchesEstate = !selectedEstate || p.estate === selectedEstate;
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    const matchesSearch = !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesEstate && matchesCategory && matchesSearch;
  });

  const allProjectsList = projects;

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-20">
      {/* Header */}
      <section className="px-12 py-24 border-b border-brand-line bg-brand-muted pattern-arabic">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-end gap-12">
          <div className="max-w-2xl">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 mb-6 block font-bold">Property Collection 2026</span>
            <h1 className="text-6xl md:text-8xl font-serif font-bold leading-[0.95] tracking-tighter text-brand-ink">
              Our <br /> Portfolio.
            </h1>
          </div>
          <div className="flex flex-col gap-4 text-right">
            <span className="text-[10px] uppercase tracking-widest text-brand-ink/40 font-bold">Active Listings</span>
            <span className="text-6xl font-serif font-bold leading-none text-brand-gold">{filteredProperties.length}</span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="sticky top-24 z-30 bg-white/90 backdrop-blur-md border-b border-brand-line px-12 h-16 flex items-center overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-12 text-[10px] uppercase tracking-[0.2em] font-bold">
          <button 
            onClick={() => { setSelectedEstate(null); setSelectedCategory(null); }}
            className={cn("transition-all py-2 whitespace-nowrap", (!selectedEstate && !selectedCategory) ? "text-brand-ink border-b-2 border-brand-gold" : "text-brand-ink/40 hover:text-brand-ink")}
          >
            All Properties
          </button>
          
          <div className="w-px h-4 bg-brand-line" />
          
          {/* Estate Filters */}
          {allProjectsList.map(project => (
            <button 
              key={project.id || project.name}
              onClick={() => setSelectedEstate(project.name === selectedEstate ? null : project.name)}
              className={cn("transition-all py-2 whitespace-nowrap", selectedEstate === project.name ? "text-brand-ink border-b-2 border-brand-gold" : "text-brand-ink/40 hover:text-brand-ink")}
            >
              {project.name}
            </button>
          ))}

          <div className="w-px h-4 bg-brand-line" />

          {/* Category Filters */}
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              className={cn("transition-all py-2 whitespace-nowrap", selectedCategory === cat ? "text-brand-ink border-b-2 border-brand-gold" : "text-brand-ink/40 hover:text-brand-ink")}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="ml-auto hidden xl:flex items-center gap-4 bg-brand-muted px-6 py-2 border border-brand-line">
          <Search size={14} className="text-brand-ink/40" />
          <input 
            type="text" 
            placeholder="SEARCH COLLECTION..." 
            className="bg-transparent border-none text-[9px] tracking-widest outline-none w-32 focus:w-64 transition-all text-brand-ink font-bold"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      <section className="px-12 py-12">
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-brand-line border border-brand-line">
            {filteredProperties.map((p, index) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-brand-bg relative flex flex-col h-full border-brand-line"
              >
                <Link to={`/properties/${p.id}`} className="flex-1 p-10 flex flex-col justify-between aspect-[3/4.5]">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-brand-ink/30 hidden">REF. {p.id.slice(0,4)}</span>
                      <Badge variant="outline" className="text-[8px] uppercase tracking-widest border-brand-gold/30 rounded-none bg-brand-gold/5 text-brand-gold font-bold">
                        {p.estate}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-brand-ink mb-2 group-hover:text-brand-gold transition-colors">{p.title}</h3>
                    <p className="text-[10px] uppercase tracking-widest text-brand-ink/50 font-bold">{p.category}</p>
                  </div>

                  <div className="space-y-8">
                    <div className="aspect-[4/3] bg-brand-muted overflow-hidden relative">
                      <img 
                        src={p.images?.[0]} 
                        alt={p.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                      />
                      <div className="absolute inset-0 bg-brand-ink/10" />
                    </div>
                    <div className="flex justify-between items-center bg-brand-muted p-6 border-l-4 border-brand-gold">
                      <span className="text-[9px] uppercase tracking-[0.2em] font-extrabold text-brand-ink/30 italic">VALUATION</span>
                      <span className="text-lg font-serif font-bold text-brand-ink">₦{p.price?.toLocaleString()}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-40 text-center space-y-8">
            <X size={40} className="mx-auto text-brand-ink opacity-10 stroke-[1px]" />
            <div className="space-y-4">
              <h2 className="text-3xl font-serif font-bold text-brand-ink/60 uppercase tracking-tight">No Results Identified</h2>
              <p className="text-[10px] uppercase tracking-[0.3em] text-brand-ink/40 font-bold">Try adjusting your filter selection criteria</p>
            </div>
            <button 
              onClick={() => { setSelectedEstate(null); setSelectedCategory(null); setSearchQuery(""); }}
              className="px-8 py-3 bg-brand-ink text-white text-[10px] uppercase tracking-widest font-bold hover:bg-brand-gold transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
