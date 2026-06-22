import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ESTATES } from '@/constants';
import { Badge } from '@/components/ui/badge';
import { MapPin, ArrowRight } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "projects");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const allProjects = [...projects, ...ESTATES.filter(e => !projects.find(p => p.name === e.name))];

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-20">
      {/* Header */}
      <section className="px-12 py-24 border-b border-brand-line bg-brand-muted">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-end gap-12">
          <div className="max-w-2xl">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 mb-6 block font-bold">Planned & Ongoing</span>
            <h1 className="text-6xl md:text-8xl font-serif font-bold leading-[0.95] tracking-tighter text-brand-ink">
              Our <br /> Developments.
            </h1>
          </div>
          <div className="flex flex-col gap-4 text-right">
            <span className="text-[10px] uppercase tracking-widest text-brand-ink/40 font-bold">Project Count</span>
            <span className="text-6xl font-serif font-bold leading-none text-brand-gold">{allProjects.length}</span>
          </div>
        </div>
      </section>

      {/* Estates Grid */}
      <section className="px-12 py-24">
        <div className="max-w-7xl mx-auto space-y-32">
          {allProjects.map((estate, index) => (
            <motion.div 
              key={estate.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col lg:flex-row gap-20 items-center ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}
            >
              <div className="flex-1 relative group overflow-hidden">
                <div className="aspect-[16/10] bg-brand-muted overflow-hidden border border-brand-line shadow-sm">
                  <img 
                    src={estate.image || estate.imageUrl} 
                    alt={estate.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-brand-ink/10 group-hover:bg-transparent transition-colors" />
                </div>
                <div className={`absolute -bottom-6 ${index % 2 !== 0 ? '-left-6' : '-right-6'} p-10 bg-brand-ink text-white border-b-8 border-brand-gold shadow-2xl hidden md:block z-10`}>
                  <span className="text-3xl font-serif font-bold italic text-brand-gold">{estate.totalUnits || 0} Units</span>
                </div>
              </div>

              <div className="flex-1 space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Badge className="bg-brand-gold/10 text-brand-gold border-brand-gold/30 rounded-none text-[9px] uppercase tracking-widest px-4 font-bold">
                      {estate.status} Project
                    </Badge>
                  </div>
                  <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">{estate.name}</h2>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-brand-ink/40">
                    <MapPin size={12} className="text-brand-gold" />
                    {estate.location}
                  </div>
                </div>

                <p className="text-brand-ink/70 leading-relaxed font-medium line-clamp-3">
                  {estate.description}
                </p>

                <div className="pt-4">
                  <Link 
                    to={`/projects/${estate.id}`} 
                    className="group flex items-center gap-6 text-[11px] uppercase tracking-[0.3em] font-bold text-brand-ink"
                  >
                    More Information
                    <div className="w-12 h-12 rounded-full border border-brand-line flex items-center justify-center group-hover:bg-brand-ink group-hover:border-brand-ink group-hover:text-white transition-all">
                      <ArrowRight size={16} />
                    </div>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
          {allProjects.length === 0 && !loading && (
            <div className="text-center py-20 text-[10px] uppercase tracking-[0.4em] opacity-30 italic">
              No active developments identified.
            </div>
          )}
        </div>
      </section>

      {/* Legacy Footer section */}
      <section className="py-40 bg-brand-ink text-white px-12 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-12">
          <span className="text-[10px] uppercase tracking-[0.5em] text-white/30 block font-bold">The Heritage Project</span>
          <h2 className="text-5xl md:text-7xl font-serif font-bold leading-none tracking-tighter text-brand-gold italic">Architectural Permanence.</h2>
          <p className="text-white/50 max-w-2xl mx-auto leading-relaxed text-sm font-medium">
            Every NMA Property is a commitment to quality and ethical development, managed directly by the subsidiary of the Abuja National Mosque Management Board.
          </p>
        </div>
      </section>
    </div>
  );
}
