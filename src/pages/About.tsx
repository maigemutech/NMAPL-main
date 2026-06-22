import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';

const DIRECTORS = [
  {
    name: "Ustaz Abubakr Siddeeq Muhammad",
    role: "Director",
    description: "An Islamic Scholar and Businessman. He has been running successful businesses in Nigeria and internationally."
  },
  {
    name: "Arc. Umaru Usman Karaye (FNIA)",
    role: "Director / Professional Architect",
    description: "Umaru Usman Karaye has been a member of Company’s Board of Directors since March 2020. He is a fellow architect, a senior project manager, an experienced building constructor, and a business development manager with over forty years' experience in the building and construction industry."
  },
  {
    name: "Ahmed Belel Ismaila, Esq",
    role: "Director",
    description: "An accomplished Lawyer with extensive experience in legal matters and corporate governance."
  },
  {
    name: "Malam Umoru A. Jafaru",
    role: "Director",
    description: "A retired Civil Servant and Administrator with a wealth of experience in public service."
  },
  {
    name: "Dr. Shehu Usman Muhammad",
    role: "Director",
    description: "An Islamic Scholar committed to the ethical and spiritual guidance of the organization."
  },
  {
    name: "Malam Ismail A. Shehu",
    role: "Ag. Administrative Secretary",
    description: "A retired Foreign Service Officer and Administrator. He currently serves at the Abuja National Mosque Management Board as the Ag. Administrative Secretary."
  }
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-20">
      {/* Hero Header */}
      <section className="px-12 py-24 border-b border-brand-line bg-brand-muted pattern-arabic">
        <div className="max-w-screen-2xl mx-auto">
          <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 mb-6 block font-bold">The Heritage & Vision</span>
          <h1 className="text-6xl md:text-8xl font-serif font-bold leading-[0.95] tracking-tighter text-brand-ink mb-12">
            Built on <br /> Integrity.
          </h1>
          <p className="text-lg text-brand-ink/70 max-w-2xl leading-relaxed font-medium">
            NMA Properties Management Ltd is a premier real estate developer and property management company. As a subsidiary of the Abuja National Mosque, we carry a legacy of trust and a vision to lead the frontier of excellent property development in Nigeria and beyond.
          </p>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="px-12 py-32 border-b border-brand-line pattern-arabic">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-24">
          <div className="space-y-8">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">Our Philosophy</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tighter text-brand-ink">A Vision for Excellence.</h2>
            <p className="text-brand-ink/60 leading-relaxed italic border-l-4 border-brand-gold pl-6">
              "To lead the frontier of excellent and sustainable property development and management in Nigeria, Africa and the world at large."
            </p>
          </div>
          <div className="space-y-8">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">The Mission</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tighter text-brand-ink">Functional Luxury.</h2>
            <p className="text-brand-ink/60 leading-relaxed">
              Our mission is not just to meet the housing gap in Abuja and Nigeria by providing "functional luxury" homes, but to also be a timeless landmark and reference for functionality, quality, beauty, and sustainability.
            </p>
          </div>
        </div>
      </section>

      {/* Corporate Strategy */}
      <section className="py-32 px-12 bg-white border-b border-brand-line overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-32">
          <div className="flex-1 relative order-2 lg:order-1">
            <div className="aspect-[4/5] bg-brand-muted relative overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80" 
                alt="Architecture and Design" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-brand-ink/10" />
            </div>
            <div className="absolute -top-12 -right-12 p-12 bg-brand-ink text-white border-b-8 border-brand-gold shadow-2xl">
              <span className="text-3xl font-serif font-bold">40+</span>
              <span className="block text-[8px] uppercase tracking-widest mt-2 opacity-60">Years of Expertise</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-10 order-1 lg:order-2">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 block font-bold">Our Approach</span>
            <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tighter text-brand-ink">Structural Integrity <br /> In Every Project.</h2>
            <div className="space-y-6 text-brand-ink/70">
              <p>
                We focus on providing value for money in the real estate atmosphere by designing, constructing and managing customer/client desired satisfactory and dream projects.
              </p>
              <p>
                With upcoming bespoke estate projects traversing across Abuja's most high ranking districts, NMA Properties Management Ltd is synonymous with excellence and reliability.
              </p>
            </div>
            <div className="pt-8">
              <Badge variant="outline" className="border-brand-gold text-brand-gold text-[10px] uppercase tracking-[0.2em] px-6 py-2 rounded-none font-bold">Professional Excellence</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Profile of Directors */}
      <section className="px-12 py-32">
        <div className="max-w-7xl mx-auto mb-20 text-center">
          <span className="text-[10px] uppercase tracking-[0.4em] text-brand-ink/40 block mb-6 font-bold">Governance</span>
          <h2 className="text-5xl md:text-7xl font-serif font-bold tracking-tighter text-brand-ink">Leadership Board.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-line border border-brand-line">
          {DIRECTORS.map((director, index) => (
            <motion.div
              key={director.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-brand-bg p-12 space-y-8 flex flex-col group justify-between"
            >
              <div className="space-y-6">
                <div className="h-0.5 w-12 bg-brand-gold group-hover:w-full transition-all duration-700" />
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif font-bold text-brand-ink leading-tight">{director.name}</h3>
                  <p className="text-[9px] uppercase tracking-widest text-brand-gold font-extrabold">{director.role}</p>
                </div>
              </div>
              <p className="text-sm text-brand-ink/60 leading-relaxed font-medium">
                {director.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mosque Connection */}
      <section className="py-40 bg-brand-ink text-white px-12 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img 
            src="https://images.unsplash.com/photo-1590076215667-873d96c89bb1?auto=format&fit=crop&q=80" 
            alt="Motif" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="max-w-4xl mx-auto relative z-10 space-y-12">
          <Badge className="bg-brand-gold text-brand-ink border-none rounded-none text-[8px] uppercase tracking-[0.3em] font-bold px-6">Official Subsidiary</Badge>
          <h2 className="text-4xl md:text-6xl font-serif font-bold leading-[1.1] tracking-tighter">Under the Auspices of <br /> Abuja National Mosque Management Board.</h2>
          <p className="text-white/60 max-w-2xl mx-auto leading-relaxed uppercase tracking-widest text-[10px] font-bold">
            Upholding ethical standards, community development, and architectural permanence.
          </p>
        </div>
      </section>
    </div>
  );
}
