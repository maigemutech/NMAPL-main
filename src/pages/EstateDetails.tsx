import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ESTATES } from '@/constants';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { ArrowLeft, Building2, MapPin, FileDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function EstateDetailsPage() {
  const { id } = useParams();
  const [estate, setEstate] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEstate = async () => {
      // First check static data
      const staticEstate = ESTATES.find(e => e.id === id);
      if (staticEstate) {
        setEstate(staticEstate);
        setLoading(false);
        return;
      }

      // If not static, fetch from Firestore
      try {
        const docRef = doc(db, "projects", id as string);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setEstate({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `projects/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchEstate();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-40 flex flex-col items-center justify-center bg-brand-bg text-brand-ink/40">
        <Loader2 className="animate-spin mb-4" size={32} />
        <span className="text-xs uppercase tracking-[0.15em] font-bold">Loading</span>
      </div>
    );
  }

  if (!estate) {
    return (
      <div className="min-h-screen pt-40 text-center bg-brand-bg">
        <h2 className="text-3xl font-serif font-bold mb-4 text-brand-ink">Project Record Not Found</h2>
        <Link to="/projects" className="text-sm uppercase tracking-widest border-b-2 border-brand-gold text-brand-ink hover:text-brand-gold">Return to Portfolio Index</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg pt-24">
      {/* Back Link */}
      <div className="h-16 px-6 md:px-12 border-b border-brand-line flex items-center bg-white/50 backdrop-blur-sm sticky top-24 z-30">
        <Link to="/projects" className="flex items-center gap-3 text-xs uppercase tracking-[0.15em] font-bold text-brand-ink/70 hover:text-brand-ink transition-all">
          <ArrowLeft size={14} />
          Back
        </Link>
      </div>

      {/* Hero Section */}
      <section className="px-6 md:px-12 py-16 md:py-24 border-b border-brand-line overflow-hidden">
        <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-24 items-center">
          <div className="flex-1 space-y-8 md:space-y-10">
            <div className="space-y-4 text-center lg:text-left">
              <Badge className="bg-brand-gold/10 text-brand-gold border-brand-gold/30 rounded-none text-xs uppercase tracking-[0.12em] px-4 py-1 font-bold">
                {estate.status} Development
              </Badge>
              <h1 className="text-4xl md:text-6xl lg:text-8xl font-serif font-bold leading-[0.95] tracking-tighter text-brand-ink">{estate.name}</h1>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-xs uppercase tracking-[0.12em] font-bold text-brand-gold">
                <MapPin size={14} />
                {estate.location}
              </div>
            </div>
            <p className="text-base md:text-lg text-brand-ink/70 leading-relaxed font-medium text-center lg:text-left">
              {estate.description}
            </p>
            {estate.brochureUrl && (
              <div className="pt-6 flex justify-center lg:justify-start">
                <a 
                  href={estate.brochureUrl} 
                  download
                  className={cn(
                    buttonVariants(),
                    "bg-brand-gold hover:bg-brand-ink text-white rounded-none px-10 py-7 text-xs uppercase tracking-[0.15em] font-bold transition-all shadow-xl hover:shadow-2xl flex gap-4 w-full md:w-auto h-auto"
                  )}
                >
                  <FileDown size={18} />
                  Download Brochure
                </a>
              </div>
            )}
          </div>
          <div className="flex-1 w-full max-w-2xl lg:max-w-none">
            {estate.images && estate.images.length > 0 ? (
              <div className="px-0 md:px-0">
                <Carousel className="w-full">
                  <CarouselContent>
                    {(estate.images || []).map((img: string, index: number) => (
                      <CarouselItem key={index}>
                        <div className="aspect-[16/10] bg-brand-muted relative border border-brand-line overflow-hidden shadow-2xl">
                          <img src={img} loading="lazy" decoding="async" className="w-full h-full object-cover" alt={`${estate.name}, view ${index + 1}`} />
                          <div className="absolute inset-0 bg-brand-ink/5" />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <div className="hidden md:block">
                    <CarouselPrevious className="-left-12 bg-white border-brand-line text-brand-ink hover:bg-brand-gold hover:text-white rounded-none" />
                    <CarouselNext className="-right-12 bg-white border-brand-line text-brand-ink hover:bg-brand-gold hover:text-white rounded-none" />
                  </div>
                </Carousel>
              </div>
            ) : (
              <div className="aspect-[16/10] bg-brand-muted relative border border-brand-line overflow-hidden shadow-2xl">
                {estate.image || estate.imageUrl ? (
                  <>
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                      <Building2 size={32} aria-hidden="true" />
                      <span className="text-sm">Project image unavailable</span>
                    </div>
                    <img
                      src={estate.image || estate.imageUrl}
                      loading="lazy"
                      decoding="async"
                      onError={(event) => { event.currentTarget.style.display = 'none'; }}
                      className="relative w-full h-full object-cover"
                      alt={estate.name}
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                    <Building2 size={32} aria-hidden="true" />
                    <span className="text-sm">Project image coming soon</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Construction Feed */}
      <section className="px-6 md:px-12 py-20 md:py-32 border-b border-brand-line bg-white">
        <div className="max-w-screen-2xl mx-auto">
          <div className="mb-10 md:mb-14">
            <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 font-bold block mb-6">Project Updates</span>
            <h2 className="text-3xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">
              Live Construction Feed.
            </h2>
          </div>
          <div className="border border-brand-line overflow-hidden rounded-xl shadow-xl bg-brand-muted">
            <iframe
              src="https://dandalee.com/embed/projects/f90f879f-daa2-4e55-a003-fb9f0041733b/cameras?key=dk_pub_test_UYmYdsDlSghgwcmLunPF9Umnho8ZYaSl"
              width="100%"
              height="540"
              className="block w-full h-[540px] max-md:h-[420px]"
              style={{ border: 0, borderRadius: 12, overflow: 'hidden' }}
              allow="fullscreen; autoplay"
              loading="lazy"
              title="Live Construction Feed powered by Dandalee"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* Facilities & Amenities Section */}
      {estate.amenities && estate.amenities.length > 0 && (
        <section className="px-6 md:px-12 py-20 md:py-32 bg-brand-ink text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row justify-between items-start gap-12 lg:gap-20 mb-16 md:mb-20">
              <div className="max-w-xl">
                <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold block mb-6">Lifestyle Amenities</span>
                <h2 className="text-3xl md:text-6xl font-serif font-bold leading-tight tracking-tighter">Facilities & <br /> Elite Amenities.</h2>
              </div>
              <div className="lg:pt-16 max-w-sm">
                <p className="text-white/75 text-base leading-relaxed">
                  Curated infrastructure designed to elevate the residential experience through technology, wellness, and convenience.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
              {(estate.amenities || []).map((amenity: string, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="p-10 bg-brand-ink hover:bg-white/5 transition-colors group"
                >
                  <div className="flex items-start gap-6">
                    <div className="w-1.5 h-6 bg-brand-gold group-hover:h-full transition-all duration-500 shrink-0" />
                    <p className="text-base leading-relaxed">{amenity}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Building Types Section */}
      {(estate.buildingIntro || (estate.buildingTypes && estate.buildingTypes.length > 0)) && (
        <section className="px-6 md:px-12 py-20 md:py-32 border-t border-brand-line bg-brand-bg">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-16 md:mb-24">
              <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 font-bold block mb-6">Residential & Commercial</span>
              <h2 className="text-3xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">Building Types.</h2>
              <p className="text-brand-ink/70 leading-relaxed font-medium mt-8 text-base md:text-lg">
                {estate.buildingIntro}
              </p>
            </div>

            <div className="space-y-4">
              {estate.buildingTypes?.map((type: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white border border-brand-line p-10 flex flex-col md:flex-row md:items-center gap-10 hover:border-brand-gold transition-colors"
                >
                  <div className="md:w-64 shrink-0">
                    <h3 className="text-xl font-serif font-bold text-brand-gold italic">{type.title || type.name}</h3>
                    {type.size && <span className="text-sm font-semibold text-brand-ink/60">{type.size}</span>}
                  </div>
                  <div className="flex-1">
                    <p className="text-base text-brand-ink/75 leading-relaxed">
                      {type.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Location Section */}
      <section className="px-6 md:px-12 py-20 md:py-32 border-t border-brand-line bg-white">
        <div className="max-w-screen-2xl mx-auto">
          {(estate.locationDescription || (estate.nearbyLandmarks && estate.nearbyLandmarks.length > 0)) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
              <div className="space-y-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 font-bold block">Strategic Position</span>
                <h2 className="text-3xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">Connectivity & Locale.</h2>
                <p className="text-brand-ink/70 leading-relaxed font-medium text-base md:text-lg">
                  {estate.locationDescription}
                </p>
                <div className="pt-8 border-t border-brand-line">
                  <p className="text-sm md:text-base text-brand-ink/65 leading-relaxed italic">
                    The estate sits in one of Abuja's strategic transition zones and offers the serenity of a residential suburb with the huge advantage of proximity to a host of public centers and facilities.
                  </p>
                </div>
              </div>
              <div className="bg-brand-muted p-8 md:p-12 border border-brand-line space-y-12">
                <h3 className="text-xs uppercase tracking-[0.15em] font-bold text-brand-gold">Nearby Landmarks</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
                  {estate.nearbyLandmarks?.map((landmark: string, i: number) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0" />
                      <span className="text-sm font-medium text-brand-ink/75">{landmark}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
