import * as React from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { INITIAL_PROPERTIES } from "@/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, MapPin, Maximize2, Bed, Bath, Shield, CreditCard, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return;
      
      // First check static data
      const staticProp = INITIAL_PROPERTIES.find(p => p.id === id);
      if (staticProp) {
        setProperty(staticProp);
        setLoading(false);
        return;
      }

      // If not in static, check firestore
      try {
        const docSnap = await getDoc(doc(db, "properties", id));
        if (docSnap.exists()) {
          setProperty({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `properties/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-64 flex flex-col items-center gap-8 bg-brand-bg">
        <Loader2 className="animate-spin text-brand-gold" size={40} />
        <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 font-bold">Retrieving Dossier...</span>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen pt-40 text-center bg-brand-bg">
        <h2 className="text-3xl font-serif font-bold mb-4 text-brand-ink">Property Not Found</h2>
        <Link to="/properties" className="text-sm uppercase tracking-widest border-b-2 border-brand-gold text-brand-ink hover:text-brand-gold">Return to Collection</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg pt-24">
      {/* Back Link */}
      <div className="h-16 px-6 md:px-12 border-b border-brand-line flex items-center bg-white/50 backdrop-blur-sm sticky top-24 z-30">
        <Link to="/properties" className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-bold text-brand-ink/60 hover:text-brand-ink transition-all">
          <ArrowLeft size={14} />
          Browse Properties
        </Link>
      </div>

      <main className="flex flex-col lg:flex-row">
        {/* Gallery / Images */}
        <section className="lg:w-[60%] border-r border-brand-line">
          <div className="p-6 md:p-12 space-y-8 md:space-y-12">
            {(property.images?.length > 0 ? property.images : ["https://images.unsplash.com/photo-1600585154340-be6199f3e20a"]).map((img: string, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="aspect-[16/10] bg-brand-muted overflow-hidden relative group border border-brand-line shadow-sm"
              >
                <img src={img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="" />
                <div className="absolute inset-0 bg-brand-ink/5" />
                <div className="absolute inset-x-0 bottom-0 p-8 flex justify-between items-end bg-gradient-to-t from-brand-ink/40 to-transparent">
                  <span className="text-[9px] uppercase tracking-widest text-white font-extrabold">Perspective Index 0{i+1}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Content / Sticky Info */}
        <aside className="lg:w-[40%] p-6 md:p-12 lg:p-20 space-y-16">
          <div className="lg:sticky lg:top-44 space-y-12 pb-12">
            <div>
              <div className="flex justify-between items-start mb-8">
                <Badge className="bg-brand-gold/10 text-brand-gold border-brand-gold/30 rounded-none text-[8px] uppercase tracking-[0.2em] px-4 py-1 font-bold">
                  Active Listing
                </Badge>
              </div>
              <h1 className="text-4xl md:text-6xl font-serif font-bold leading-[0.95] tracking-tighter text-brand-ink mb-6">{property.title}</h1>
              <p className="text-[11px] uppercase tracking-[0.3em] text-brand-gold font-extrabold mb-10">{property.category} — {property.estate}</p>
              
              <div className="h-2 w-24 bg-brand-gold my-8 md:my-12" />
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12 border-y border-brand-line py-10">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-brand-ink/40 block mb-3 font-bold">Space</span>
                  <span className="text-xl font-serif font-bold text-brand-ink">{property.bedrooms} Bed</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-brand-ink/40 block mb-3 font-bold">Category</span>
                  <span className="text-xl font-serif font-bold text-brand-ink">Elite</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-brand-ink/40 block mb-3 font-bold">Valuation</span>
                  <span className="text-xl font-serif font-bold text-brand-gold">₦{property.price?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-[0.4em] font-bold text-brand-ink/40">Architectural Summary</h3>
              <p className="text-sm text-brand-ink/70 leading-relaxed font-medium">
                {property.description} This residence represents a study in architectural excellence and material distinction. Designed to offer unparalleled luxury within a secure, managed environment power by our heritage.
              </p>
            </div>

            <div className="space-y-6 pt-8">
              <Link to={`/application?property=${property.id}`} className="w-full block bg-brand-ink text-white text-center py-6 text-[11px] uppercase tracking-[0.3em] font-bold hover:bg-brand-gold transition-all shadow-xl shadow-brand-ink/10">
                Apply For This Property
              </Link>
              <Link to="/contact" className="w-full block border-2 border-brand-ink text-brand-ink text-center py-6 text-[11px] uppercase tracking-[0.3em] font-bold hover:bg-brand-ink hover:text-white transition-all">
                Request Property Dossier
              </Link>
            </div>

            <div className="pt-16 border-t border-brand-line">
              <div className="flex flex-col gap-2">
                <div className="flex gap-12 text-[9px] uppercase tracking-widest font-extrabold text-brand-ink/30 italic">
                  <span>Project ID: NMA-04-2026-FCT</span>
                  <span>Managed by NMA Properties Ltd</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
