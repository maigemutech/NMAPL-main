import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ESTATES } from '@/constants';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, ArrowRight } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { PageHeader } from '@/components/common/PageHeader';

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
      <PageHeader
        eyebrow="Planned & Ongoing"
        title={<>Our <br /> Developments.</>}
        metric={{ label: 'Project Count', value: allProjects.length }}
      />

      {/* Estates Grid */}
      <section className="px-6 md:px-12 py-16 md:py-24">
        <div className="max-w-7xl mx-auto space-y-20 md:space-y-32">
          {allProjects.map((estate, index) => (
            <motion.div 
              key={estate.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col lg:flex-row gap-20 items-center ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}
            >
              <div className="flex-1 relative group">
                <div className="aspect-[16/10] bg-brand-muted overflow-hidden border border-brand-line shadow-sm relative">
                  {estate.image || estate.imageUrl ? (
                    <>
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                        <Building2 size={32} aria-hidden="true" />
                        <span className="text-sm">Project image unavailable</span>
                      </div>
                      <img
                        src={estate.image || estate.imageUrl}
                        alt={estate.name}
                        loading="lazy"
                        decoding="async"
                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                        className="relative w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                      <Building2 size={32} aria-hidden="true" />
                      <span className="text-sm">Project image coming soon</span>
                    </div>
                  )}
                </div>
                <div className={`absolute -bottom-6 ${index % 2 !== 0 ? '-left-6' : '-right-6'} p-10 bg-brand-ink text-white border-b-8 border-brand-gold shadow-2xl hidden md:block z-10`}>
                  <span className="text-3xl font-serif font-bold italic text-brand-gold">{estate.totalUnits || 0} Units</span>
                </div>
              </div>

              <div className="flex-1 space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Badge className="bg-brand-gold/10 text-brand-gold border-brand-gold/30 rounded-none text-xs uppercase tracking-[0.12em] px-4 font-bold">
                      {estate.status} Project
                    </Badge>
                  </div>
                  <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">{estate.name}</h2>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/60">
                    <MapPin size={12} className="text-brand-gold" />
                    {estate.location}
                  </div>
                </div>

                <p className="text-base text-brand-ink/75 leading-relaxed line-clamp-3">
                  {estate.description}
                </p>

                <div className="pt-4">
                  <Link 
                    to={`/projects/${estate.id}`} 
                    className="group flex items-center gap-4 text-xs uppercase tracking-[0.15em] font-bold text-brand-ink"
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
            <div className="text-center py-20 text-base text-brand-ink/70">
              No active developments identified.
            </div>
          )}
        </div>
      </section>

      {/* Legacy Footer section */}
      <section className="py-24 md:py-40 bg-brand-ink text-white px-6 md:px-12 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-8 md:space-y-12">
          <span className="text-xs uppercase tracking-[0.2em] text-white/70 block font-bold">The Heritage Project</span>
          <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tight text-brand-gold italic">Architectural Permanence.</h2>
          <p className="text-white/75 max-w-2xl mx-auto leading-relaxed text-base">
            Every NMA Property is a commitment to quality and ethical development, managed directly by the subsidiary of the Abuja National Mosque Management Board.
          </p>
        </div>
      </section>
    </div>
  );
}
