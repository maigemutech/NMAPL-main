import { motion } from "motion/react";
import { Link, useParams } from "react-router-dom";
import { Building2, BriefcaseBusiness, Handshake, Leaf, ShieldCheck, Users, Gem, HeartHandshake } from "lucide-react";

type AboutSection = "values" | "who-we-are" | "what-we-do" | "what-we-have";

const ABOUT_LINKS: { name: string; path: string }[] = [
  { name: "Overview", path: "/about" },
  { name: "Our Values", path: "/about/values" },
  { name: "Who We Are", path: "/about/who-we-are" },
  { name: "What We Do", path: "/about/what-we-do" },
  { name: "What We Have", path: "/about/what-we-have" },
];

export const VALUES = [
  {
    title: "Integrity",
    description: "We conduct our business honestly and transparently, honouring commitments and building lasting trust with clients, partners, and communities.",
    icon: ShieldCheck,
  },
  {
    title: "Excellence",
    description: "We pursue high standards in planning, design, construction, management, and service, ensuring every detail reflects quality and permanence.",
    icon: Gem,
  },
  {
    title: "Responsibility",
    description: "We act with care for the people affected by our work, taking our duties to owners, residents, regulators, and the wider community seriously.",
    icon: HeartHandshake,
  },
  {
    title: "Sustainability",
    description: "We consider long-term environmental, social, and operational impact so that our developments remain functional and valuable for generations.",
    icon: Leaf,
  },
  {
    title: "Partnership",
    description: "We listen, collaborate, and communicate clearly with stakeholders, working as a dependable partner throughout every property journey.",
    icon: Users,
  },
];

export default function AboutPages() {
  const { section } = useParams<{ section: AboutSection }>();

  const isValues = section === "values";
  const isWhoWeAre = section === "who-we-are";
  const isWhatWeDo = section === "what-we-do";
  const isWhatWeHave = section === "what-we-have";

  const title = isValues
    ? "Our Values"
    : isWhoWeAre
      ? "Who We Are"
      : isWhatWeDo
        ? "What We Do"
        : "What We Have";

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-24">
      <header className="px-6 md:px-12 py-16 md:py-24 border-b border-brand-line pattern-arabic">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold">About NMA Properties</span>
          <h1 className="mt-5 text-5xl md:text-8xl font-serif font-bold tracking-tight text-brand-ink">{title}</h1>
        </div>
      </header>

      <nav aria-label="About pages" className="border-b border-brand-line bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex gap-8 overflow-x-auto">
          {ABOUT_LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`shrink-0 py-5 text-xs uppercase tracking-[0.12em] font-bold border-b-2 transition-colors ${
                (link.path === `/about/${section}` || (link.path === "/about" && !section))
                  ? "border-brand-gold text-brand-ink"
                  : "border-transparent text-brand-ink/45 hover:text-brand-gold"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </nav>

      {isValues && (
        <section className="px-6 md:px-12 py-20 md:py-28">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-16 space-y-6">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-brand-ink">Principles that guide every decision.</h2>
              <p className="text-brand-ink/70 leading-relaxed">
                Our values shape how we develop property, serve clients, manage assets, and work with the communities around us.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-line border border-brand-line">
              {VALUES.map((value, index) => (
                <motion.article
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="bg-white p-8 md:p-10 min-h-72 space-y-6"
                >
                  <value.icon className="text-brand-gold" size={28} />
                  <h3 className="text-2xl font-serif font-bold text-brand-ink">{value.title}</h3>
                  <p className="text-brand-ink/70 leading-relaxed">{value.description}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {isWhoWeAre && (
        <section className="px-6 md:px-12 py-20 md:py-28">
          <div className="max-w-5xl mx-auto space-y-16">
            <div className="space-y-6">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-brand-ink">A trusted property company with a lasting heritage.</h2>
              <p className="text-lg text-brand-ink/70 leading-relaxed">
                NMA Properties Management Ltd is a premier real estate development and property management company committed to delivering functional, high-quality, and enduring places to live and invest.
              </p>
              <p className="text-lg text-brand-ink/70 leading-relaxed">
                As a subsidiary of the Abuja National Mosque Management Board (ANMMB), the company operates with a strong foundation of trust, accountability, institutional stewardship, and service to the wider community.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <article className="border border-brand-line bg-brand-muted p-8 md:p-10 space-y-5">
                <span className="text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Our Vision</span>
                <h3 className="text-3xl font-serif font-bold text-brand-ink">Excellence for generations.</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  To lead the frontier of excellent and sustainable property development and management in Nigeria, Africa, and the world at large.
                </p>
              </article>
              <article className="border border-brand-line bg-brand-muted p-8 md:p-10 space-y-5">
                <span className="text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Our Mission</span>
                <h3 className="text-3xl font-serif font-bold text-brand-ink">Functional luxury, thoughtfully delivered.</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  To help meet Nigeria's housing needs through properties distinguished by functionality, quality, beauty, sustainability, and lasting value.
                </p>
              </article>
            </div>
          </div>
        </section>
      )}

      {isWhatWeDo && (
        <section className="px-6 md:px-12 py-20 md:py-28">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="max-w-3xl space-y-5">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-brand-ink">Property expertise across every stage.</h2>
              <p className="text-brand-ink/70 leading-relaxed">
                We combine development knowledge, asset management, and transaction support to provide clear and professional real estate services.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <article className="border border-brand-line p-8 md:p-10 space-y-6">
                <Building2 className="text-brand-gold" size={32} />
                <span className="block text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Development</span>
                <h3 className="text-3xl font-serif font-bold text-brand-ink">Creating quality places.</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  We undertake the planning and delivery of residential and commercial developments, with attention to location, architecture, infrastructure, safety, amenities, and long-term usability. Our approach connects thoughtful design with practical, sustainable construction.
                </p>
              </article>
              <article className="border border-brand-line p-8 md:p-10 space-y-6">
                <BriefcaseBusiness className="text-brand-gold" size={32} />
                <span className="block text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Managing</span>
                <h3 className="text-3xl font-serif font-bold text-brand-ink">Protecting property value.</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  We provide professional property management focused on orderly operations, asset care, tenant and owner support, facilities oversight, documentation, and maintenance coordination. Our aim is to preserve the value and performance of every managed property.
                </p>
              </article>
              <article className="border border-brand-line p-8 md:p-10 space-y-6">
                <Handshake className="text-brand-gold" size={32} />
                <span className="block text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Transactions</span>
                <h3 className="text-3xl font-serif font-bold text-brand-ink">Guiding informed decisions.</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  We support property sales, leasing, enquiries, applications, and other agreed transactions through clear information, verification, professional communication, and structured documentation. Terms are confirmed transparently before commitment.
                </p>
              </article>
            </div>
          </div>
        </section>
      )}

      {isWhatWeHave && (
        <section className="px-6 md:px-12 py-20 md:py-28">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="max-w-3xl space-y-5">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-brand-ink">Our development portfolio.</h2>
              <p className="text-brand-ink/70 leading-relaxed">
                Our portfolio includes development projects at different stages of planning, delivery, or completion. Current availability and project status should be confirmed through the latest project information on this website.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-px bg-brand-line border border-brand-line">
              <article className="bg-white p-8 md:p-10 space-y-5">
                <span className="text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Completed</span>
                <h3 className="text-2xl font-serif font-bold text-brand-ink">Delivered developments</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  Completed projects, where available, are presented with confirmed details and management status in our current portfolio.
                </p>
              </article>
              <article className="bg-white p-8 md:p-10 space-y-5">
                <span className="text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Ongoing</span>
                <h3 className="text-2xl font-serif font-bold text-brand-ink">Active developments</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  Active projects reflect developments currently in planning or construction. Project information may change as delivery progresses.
                </p>
              </article>
              <article className="bg-white p-8 md:p-10 space-y-5">
                <span className="text-xs uppercase tracking-[0.15em] text-brand-gold font-bold">Upcoming</span>
                <h3 className="text-2xl font-serif font-bold text-brand-ink">Future opportunities</h3>
                <p className="text-brand-ink/70 leading-relaxed">
                  Upcoming developments are announced when project scope, timing, and availability have been confirmed.
                </p>
              </article>
            </div>

            <Link
              to="/projects"
              className="inline-flex items-center border-b-2 border-brand-gold pb-2 text-xs uppercase tracking-[0.15em] font-bold text-brand-ink hover:text-brand-gold transition-colors"
            >
              View current developments
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
