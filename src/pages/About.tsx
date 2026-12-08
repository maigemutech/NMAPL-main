import { motion } from 'motion/react';
import { PageHeader } from '@/components/common/PageHeader';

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
      <PageHeader
        eyebrow="The Heritage & Vision"
        title={<>Built on <br /> Integrity.</>}
        description="NMA Properties Management Ltd is a premier real estate developer and property management company. As a subsidiary of the Abuja National Mosque, we carry a legacy of trust and a vision to lead the frontier of excellent property development in Nigeria and beyond."
        className="pattern-arabic"
      />

      {/* Mission & Vision Section */}
      <section className="px-6 md:px-12 py-20 md:py-32 border-b border-brand-line pattern-arabic">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
          <div className="space-y-8">
            <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold">Our Philosophy</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tighter text-brand-ink">A Vision for Excellence.</h2>
            <p className="text-base text-brand-ink/75 leading-relaxed italic border-l-4 border-brand-gold pl-6">
              "To lead the frontier of excellent and sustainable property development and management in Nigeria, Africa and the world at large."
            </p>
          </div>
          <div className="space-y-8">
            <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold">The Mission</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tighter text-brand-ink">Functional Luxury.</h2>
            <p className="text-base text-brand-ink/75 leading-relaxed">
              Our mission is not just to meet the housing gap in Abuja and Nigeria by providing "functional luxury" homes, but to also be a timeless landmark and reference for functionality, quality, beauty, and sustainability.
            </p>
          </div>
        </div>
      </section>

      {/* Profile of Directors */}
      <section className="px-6 md:px-12 py-20 md:py-32">
        <div className="max-w-7xl mx-auto mb-20 text-center">
          <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 block mb-6 font-bold">Governance</span>
          <h2 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-brand-ink">The Board.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-line border border-brand-line">
          {DIRECTORS.map((director, index) => (
            <motion.div
              key={director.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-brand-bg p-8 md:p-10 space-y-8 flex flex-col group justify-between"
            >
              <div className="space-y-6">
                <div className="h-0.5 w-12 bg-brand-gold group-hover:w-full transition-all duration-700" />
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif font-bold text-brand-ink leading-tight">{director.name}</h3>
                  <p className="text-xs uppercase tracking-[0.12em] text-brand-gold font-bold">{director.role}</p>
                </div>
              </div>
              <p className="text-base text-brand-ink/75 leading-relaxed">
                {director.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

    </div>
  );
}
