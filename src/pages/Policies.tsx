import { Link, useLocation, useParams } from "react-router-dom";

type PolicyKey = "terms" | "privacy";

export default function PoliciesPage() {
  const { type } = useParams<{ type: PolicyKey }>();
  const { pathname } = useLocation();
  const isPrivacy = type === "privacy" || pathname === "/privacy";

  return (
    <div className="min-h-screen bg-brand-bg pt-32 pb-24 px-6 md:px-12 pattern-arabic">
      <article className="max-w-4xl mx-auto bg-white border border-brand-line p-8 md:p-16">
        <header className="pb-10 border-b border-brand-line">
          <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-bold">
            Legal Information
          </span>
          <h1 className="mt-4 text-4xl md:text-6xl font-serif font-bold text-brand-ink">
            {isPrivacy ? "Privacy Policy" : "Terms and Conditions"}
          </h1>
          <p className="mt-4 text-sm text-brand-ink/60">
            Effective date: 29 December 2026
          </p>
        </header>

        {isPrivacy ? (
          <div className="mt-10 space-y-10 text-brand-ink/75 leading-relaxed">
            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">1. Information We Collect</h2>
              <p>
                We may collect personal information that you provide through forms on this website,
                including your name, email address, telephone number, residential address, gender,
                state of origin, property interests, payment-plan preferences, and inquiry messages.
                Account authentication information may also be processed by our authentication provider.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">2. How We Use Information</h2>
              <p>
                We use your information to process applications and inquiries, verify submissions,
                respond to requests, provide property and account information, improve our services,
                maintain records, prevent misuse, and comply with legal obligations.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">3. Sharing and Storage</h2>
              <p>
                Personal information is limited to authorised personnel and service providers who need
                it to operate our services, including secure hosting and database providers. We do not
                sell personal information. We may disclose information when required by law or to protect
                the rights and safety of users and NMA Properties.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">4. Retention and Security</h2>
              <p>
                We retain personal information only for as long as it is needed for the purpose collected,
                for legal or regulatory requirements, or to resolve disputes. We use reasonable technical
                and organisational safeguards, but no internet or storage system can be guaranteed completely secure.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">5. Your Choices and Rights</h2>
              <p>
                You may request access to, correction of, or deletion of your personal information, subject
                to legal and operational requirements. You may also withdraw consent for optional communications.
                For a privacy request, contact us using the details below.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">6. Contact Us</h2>
              <p>
                NMA Properties Management Ltd<br />
                Abuja National Mosque Complex, Central Business District, Abuja<br />
                Email: info@nmaproperties.com.ng
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-10 space-y-10 text-brand-ink/75 leading-relaxed">
            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">1. Acceptance of Terms</h2>
              <p>
                By using this website or submitting an application or inquiry, you agree to these Terms
                and Conditions. If you do not agree, you should not use the website or submit personal information.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">2. Property Information and Applications</h2>
              <p>
                Property descriptions, prices, payment plans, images, availability, and other information
                are provided for general information and may change without notice. An application or inquiry
                does not create a contract or guarantee allocation, approval, pricing, or availability.
                Final terms are subject to completed verification and executed documentation.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">3. Accurate Information</h2>
              <p>
                You must provide accurate and complete information and promptly update it if it changes.
                We may verify information and reject or suspend an application or account where information
                is incomplete, inaccurate, fraudulent, or inconsistent with these terms.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">4. Payments and Refunds</h2>
              <p>
                No payment obligation is created solely through this website. Any payment, refund, or cancellation
                right will be governed by the applicable written transaction documents and required law.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">5. Acceptable Use</h2>
              <p>
                You may not misuse the website, attempt unauthorised access, interfere with its operation,
                upload unlawful or harmful content, impersonate another person, or use the platform for fraud,
                scraping, or other unlawful activity.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">6. Intellectual Property</h2>
              <p>
                Website content, branding, design, and materials remain the property of NMA Properties or
                their respective owners. You may not reproduce or commercially exploit them without permission.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">7. Limitation of Liability</h2>
              <p>
                To the extent permitted by applicable law, NMA Properties is not liable for indirect or
                consequential losses arising from use of the website or reliance on content. Nothing excludes
                liability that cannot lawfully be excluded.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">8. Governing Law</h2>
              <p>
                These terms are governed by the laws of the Federal Republic of Nigeria, without prejudice
                to any mandatory consumer protections that apply.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl text-brand-ink">9. Contact Us</h2>
              <p>
                NMA Properties Management Ltd<br />
                Abuja National Mosque Complex, Central Business District, Abuja<br />
                Email: info@nmaproperties.com.ng
              </p>
            </section>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-brand-line flex flex-wrap gap-6 text-xs uppercase tracking-[0.12em] font-bold">
          <Link to="/terms" className="text-brand-gold hover:text-brand-ink">Terms and Conditions</Link>
          <Link to="/privacy" className="text-brand-gold hover:text-brand-ink">Privacy Policy</Link>
        </div>
      </article>
    </div>
  );
}
