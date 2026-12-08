import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { PageHeader } from "@/components/common/PageHeader";
import { PropertyCard } from "@/components/common/PropertyCard";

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
      <PageHeader
        eyebrow="Property Collection 2026"
        title={<>Our <br /> Portfolio.</>}
        metric={{ label: 'Active Listings', value: filteredProperties.length }}
        className="pattern-arabic"
      />

      {/* Filter Bar */}
      <div className="sticky top-24 z-30 bg-white/95 backdrop-blur-md border-b border-brand-line px-4 md:px-8 min-h-16 flex items-center overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-6 md:gap-10 text-xs uppercase tracking-[0.12em] font-bold">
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
            className="bg-transparent border-none text-xs tracking-[0.08em] outline-none w-36 focus:w-56 transition-all text-brand-ink font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      <section className="px-4 md:px-12 py-8 md:py-12">
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {filteredProperties.map((p, index) => {
              const propertiesLeft = allProperties.filter(
                property => property.estate === p.estate && property.category === p.category && property.status === "available"
              ).length;

              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="h-full"
                >
                  <PropertyCard property={p} availableCount={propertiesLeft} />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="py-40 text-center space-y-8">
            <X size={40} className="mx-auto text-brand-ink opacity-10 stroke-[1px]" />
            <div className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-brand-ink">No properties found</h2>
              <p className="text-base text-brand-ink/70">Try adjusting your filters or search terms.</p>
            </div>
            <button 
              onClick={() => { setSelectedEstate(null); setSelectedCategory(null); setSearchQuery(""); }}
              className="px-8 py-3 bg-brand-ink text-white text-xs uppercase tracking-[0.12em] font-bold hover:bg-brand-gold transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
