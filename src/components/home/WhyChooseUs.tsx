import { ShieldCheck, Calendar, Award, Headphones } from 'lucide-react';
import { motion } from 'motion/react';
import mosqueImage from '@/images/mosque.jpg';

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
            <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 mb-6 block font-bold">Company Values</span>
            <h2 className="text-4xl md:text-5xl font-serif font-light italic leading-tight tracking-tighter mb-8 self-start">
              Designed for Living, <br /> Built for Legacy.
            </h2>
            <p className="text-base text-brand-ink/70 leading-relaxed max-w-lg mb-10">
              As a subsidiary of Abuja National Mosque Management Board, our commitment to integrity and architectural excellence is reflected in every monolithic form we build.
            </p>
            <div className="grid gap-5">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center bg-white text-brand-gold border border-brand-line">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-brand-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-brand-ink/70">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/3]">
            <div className="absolute inset-3 border border-brand-ink/10 z-0" />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className="relative z-10 w-full h-full p-6 md:p-8"
            >
              <div className="w-full h-full bg-brand-muted relative overflow-hidden">
                <img
                  src={mosqueImage}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  alt="Exterior of the Abuja National Mosque"
                />
                <div className="absolute inset-0 bg-brand-ink/5" aria-hidden="true" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
