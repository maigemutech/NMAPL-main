import { Hero } from '@/components/home/Hero';
import { FeaturedProperties } from '@/components/home/FeaturedProperties';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Watermark } from '@/components/common/Watermark';
import officeImage from '@/images/office.jpg';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-brand-bg">
      <Hero />
      <FeaturedProperties />
      <WhyChooseUs />
      
      {/* Experience section */}
      <section className="relative py-20 md:py-32 bg-white px-6 md:px-12 border-b border-brand-line overflow-hidden">
        <Watermark className="z-0 pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-32 relative z-10">
          <div className="flex-1 relative w-full lg:w-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="relative aspect-video bg-brand-muted overflow-hidden"
            >
              <img 
                src={officeImage}
                alt="Corporate Architecture"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-brand-ink/10" />
            </motion.div>
            <div className="absolute -bottom-4 md:-bottom-8 -right-4 md:-right-8 bg-brand-ink p-6 md:p-10 shadow-2xl text-white hidden sm:block border-l-4 md:border-l-8 border-brand-gold">
              <span className="block text-2xl md:text-4xl font-serif font-bold italic text-brand-gold">100%</span>
              <span className="text-[7px] md:text-[9px] uppercase tracking-[0.3em] opacity-80 font-bold block mt-1 md:mt-2">Ethical Excellence</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-8 md:space-y-10">
            <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 block font-bold">The Heritage</span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">A Subsidiary of Abuja National Mosque Management Board.</h2>
            <p className="text-base text-brand-ink/70 leading-relaxed max-w-lg">
              NMA Properties Management Ltd stands as a beacon of trust within the Nigerian real estate landscape. Established as a subsidiary of the Abuja National Mosque Management Board, we prioritize ethical development and architectural integrity above all.
            </p>
            <div className="pt-4">
              <Link to="/about" className="text-xs uppercase tracking-[0.15em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">
                Learn About Our Heritage
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="py-24 md:py-40 bg-brand-muted px-6 md:px-12 text-center border-b border-brand-line">
        <div className="max-w-4xl mx-auto space-y-10 md:space-y-12">
          <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 block font-bold">Secure Your Future</span>
          <h2 className="text-4xl md:text-7xl font-serif font-bold leading-[0.95] tracking-tighter mb-8 md:mb-12 text-brand-ink">Invest In <br /> Excellence Today.</h2>
          
          <div className="flex flex-col sm:flex-row justify-center gap-6 md:gap-12 pt-4 md:pt-8">
            <Link to="/application" className="text-xs uppercase tracking-[0.15em] font-bold bg-brand-ink text-white px-8 md:px-12 py-4 md:py-5 hover:bg-brand-gold transition-all shadow-xl shadow-brand-ink/10">
              Apply For Property
            </Link>
            <Link to="/contact" className="text-xs uppercase tracking-[0.15em] font-bold border-2 border-brand-ink px-8 md:px-12 py-4 md:py-5 hover:bg-brand-ink hover:text-white transition-all">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
