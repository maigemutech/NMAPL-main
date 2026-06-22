import { motion } from 'motion/react';
import { INITIAL_PROPERTIES } from '@/constants';
import { Link } from 'react-router-dom';
import { Building2, Bed, Maximize2, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query, limit, orderBy } from 'firebase/firestore';
import { Watermark } from '@/components/common/Watermark';

export function FeaturedProperties() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "properties"), orderBy("createdAt", "desc"), limit(6));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProperties(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "properties");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const allFeatured = properties.slice(0, 3);

  return (
    <section className="relative py-20 md:py-32 bg-brand-bg px-6 md:px-12 border-b border-black/5 overflow-hidden">
      <Watermark className="z-0 pointer-events-none" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 md:mb-20 gap-8">
          <div className="max-w-xl">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 mb-4 block font-bold">Premier Selection</span>
            <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">Properties</h2>
          </div>
          <Link to="/properties" className="text-[11px] uppercase tracking-[0.3em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">
            Explore Collection
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-line border border-brand-line">
          {allFeatured.map((property, index) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-brand-bg group cursor-pointer"
            >
              <Link to={`/properties/${property.id}`} className="p-10 aspect-[4/5.5] flex flex-col justify-between block h-full">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-brand-ink/30 hidden">REF. 2026/0{index + 1}</span>
                    <Badge variant="outline" className="text-[8px] uppercase tracking-widest border-brand-gold/30 rounded-none bg-brand-gold/5 text-brand-gold font-bold">
                      {property.estate}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-brand-ink mb-2 group-hover:text-brand-gold transition-all duration-300">{property.title}</h3>
                  <p className="text-[10px] uppercase tracking-widest text-brand-ink/50 font-bold">{property.category}</p>
                </div>

                <div className="space-y-8">
                  <div className="aspect-[4/3] bg-brand-muted overflow-hidden relative">
                    <img 
                      src={property.images?.[0]} 
                      alt={property.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000"
                    />
                    <div className="absolute inset-0 bg-brand-ink/10" />
                  </div>
                  <div className="flex justify-between items-center bg-brand-muted p-6 border-l-4 border-brand-gold">
                    <span className="text-[9px] uppercase tracking-widest font-bold text-brand-ink/40 italic">Valuation</span>
                    <span className="text-lg font-serif font-bold text-brand-ink">₦{property.price?.toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
