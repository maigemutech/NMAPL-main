import { ShieldCheck, Calendar, Award, Headphones } from 'lucide-react';
import { motion } from 'motion/react';

const features = [
  {
    icon: ShieldCheck,
    title: 'Secure Environment',
    description: 'Our estates at Ziy and Amariya offer 24/7 world-class security and access control systems for your peace of mind.'
  },
  {
    icon: Calendar,
    title: 'Flexible Payment Plans',
    description: 'We offer structured up to 12-month payment options to make luxury home ownership accessible and stress-free.'
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Built to the highest standards with premium materials and finishes that define luxury Nigerian real estate.'
  },
  {
    icon: Headphones,
    title: 'Expert Management',
    description: 'Professional property management ensuring your investment maintains its value and your home remains pristine.'
  }
];

export function WhyChooseUs() {
  return (
    <section className="py-20 md:py-32 bg-brand-muted px-6 md:px-12 border-b border-black/5">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-black/40 mb-6 block">Company Values</span>
            <h2 className="text-4xl md:text-5xl font-serif font-light italic leading-tight tracking-tighter mb-8 self-start">
              Designed for Living, <br /> Built for Legacy.
            </h2>
            <p className="text-sm text-black/60 leading-relaxed max-w-sm mb-12">
              As a subsidiary of Abuja National Mosque Management Board, our commitment to integrity and architectural excellence is reflected in every monolithic form we build.
            </p>
            <div className="flex flex-col gap-6">
              {['Secure Environment', 'Flexible Payment Plans', 'Premium Quality', 'Expert Management'].map((text, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-8 h-px bg-black/20 group-hover:w-12 transition-all duration-500" />
                  <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-black/80">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-square">
            <div className="absolute inset-4 border border-black/5 z-0" />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className="relative z-10 w-full h-full p-12"
            >
              <div className="w-full h-full bg-[#F0F0EE] flex items-center justify-center relative overflow-hidden">
                <img 
                  src="\src\images\mosque.jpg" 
                  className="w-full h-full object-cover opacity-50 grayscale" 
                  alt="Architecture Detail" 
                />
                
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
