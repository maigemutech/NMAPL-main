import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const images = [
  "src/images/logo.jpeg",
  "src/images/office.jpg",
  "src/images/overview.png",
  "src/images/hero1.png"
];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative h-screen min-h-[700px] flex flex-col pt-24 bg-brand-bg overflow-hidden border-b border-black/5 pattern-arabic">
      <div className="flex-1 flex flex-col md:flex-row h-full">
        <div className="flex-1 p-6 md:p-12 lg:p-24 flex flex-col justify-center border-b md:border-b-0 md:border-r border-black/5">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 mb-6 md:mb-8 block font-bold">NMA Properties Management Ltd</span>
            <h1 className="text-4xl md:text-6xl lg:text-8xl font-serif font-bold leading-[0.95] tracking-tighter mb-6 md:mb-8 text-brand-ink">
              Architectural <br /> Distinction.
            </h1>
            <p className="text-xs md:text-sm lg:text-base text-brand-ink/70 max-w-sm leading-relaxed mb-8 md:mb-12">
              Our mission is not just to meet the housing gap in Abuja and Nigeria by providing "functional luxury" homes, but to also be a timeless landmark and reference for functionality, quality, beauty, and sustainability.
            </p>
            <div className="flex flex-wrap gap-8 md:gap-12">
              <Link to="/projects" className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-bold text-brand-ink border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors">
                View Properties
              </Link>
              <Link to="/about" className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-bold text-brand-ink border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors">
                About Us
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="flex-1 bg-brand-muted relative group overflow-hidden h-[40vh] md:h-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <img 
                src={images[index]} 
                alt="Luxury Architecture"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-brand-ink/10 pointer-events-none" />
          
          <div className="absolute bottom-12 left-12 flex gap-3 z-20">
            {images.map((_, i) => (
              <button 
                key={i} 
                onClick={() => setIndex(i)}
                className={`w-12 h-1 transition-all duration-500 ${i === index ? 'bg-brand-gold' : 'bg-white/40'}`}
              />
            ))}
          </div>

          {/* <div className="absolute bottom-12 right-12 text-right z-20">
            <span className="text-[9px] uppercase tracking-[0.3em] text-white/80 mb-2 block font-extrabold">Premier Collection</span>
            <span className="text-lg font-serif font-bold text-white uppercase tracking-tight">Abuja 2026</span>
          </div> */}
        </div>
      </div>
    </section>
  );
}
