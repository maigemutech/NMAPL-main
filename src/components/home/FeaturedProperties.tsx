import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query, limit, orderBy } from 'firebase/firestore';
import { Watermark } from '@/components/common/Watermark';
import { PropertyCard } from '@/components/common/PropertyCard';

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
            <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 mb-4 block font-bold">Premier Selection</span>
            <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">Properties</h2>
          </div>
          <Link to="/properties" className="text-xs uppercase tracking-[0.15em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">
            Explore Collection
          </Link>
        </div>

        {loading && allFeatured.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading featured properties">
            {[0, 1, 2].map((item) => (
              <div key={item} className="animate-pulse space-y-4">
                <div className="aspect-[4/3] bg-brand-muted" />
                <div className="h-6 w-2/3 bg-brand-muted" />
                <div className="h-4 w-1/3 bg-brand-muted" />
              </div>
            ))}
          </div>
        ) : allFeatured.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allFeatured.map((property, index) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="h-full"
            >
              <PropertyCard property={property} />
            </motion.div>
          ))}
          </div>
        ) : (
          <div className="border border-brand-line bg-white px-6 py-12 text-center">
            <Building2 className="mx-auto mb-3 text-brand-ink/40" size={28} aria-hidden="true" />
            <p className="text-base text-brand-ink/70">Featured properties will appear here soon.</p>
          </div>
        )}
      </div>
    </section>
  );
}
