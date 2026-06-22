import { Mail, Phone, MapPin } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from '@/context/SidebarContext';
import { cn } from '@/lib/utils';

export function Footer() {
  const location = useLocation();
  const { isOpen } = useSidebar();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <footer className={cn(
      "bg-white py-16 border-t border-brand-line px-12 transition-all duration-300 pattern-arabic",
      isDashboard && (isOpen ? "lg:ml-64" : "lg:ml-20")
    )}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-20">
        <div className="max-w-sm space-y-8">
          <div className="space-y-4">
            <div className="text-xl font-serif font-bold tracking-tighter text-brand-gold uppercase">NMA Properties</div>
            <p className="text-[10px] text-brand-ink/50 uppercase tracking-[0.2em] font-bold leading-relaxed">
              A subsidiary of Abuja National Mosque Management Board (ANMMB). Delivering architectural distinction and premium real estate solutions.
            </p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-4 group">
              <MapPin size={12} className="text-brand-gold" />
              <span className="text-[9px] uppercase tracking-widest text-brand-ink/70 font-bold">National Mosque Complex, CBD, Abuja</span>
            </div>
            <div className="flex items-center gap-4">
              <Mail size={12} className="text-brand-gold" />
              <span className="text-[9px] uppercase tracking-widest text-brand-ink/70 font-bold">info@nmaproperties.com.ng</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 md:gap-24">
          <div className="space-y-6">
            <span className="text-[8px] uppercase tracking-[0.4em] font-bold text-brand-gold block border-b border-brand-line pb-2">Explore</span>
            <ul className="space-y-3 text-[9px] uppercase tracking-[0.2em] font-bold">
              <li><Link to="/about" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Our Company</Link></li>
              <li><Link to="/properties" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Properties</Link></li>
              <li><Link to="/projects" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Developments</Link></li>
              <li><Link to="/application" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Apply Now</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <span className="text-[8px] uppercase tracking-[0.4em] font-bold text-brand-gold block border-b border-brand-line pb-2">Information</span>
            <ul className="space-y-3 text-[9px] uppercase tracking-[0.2em] font-bold">
              <li><Link to="/contact" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Terms of Use</Link></li>
              <li><Link to="/about" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="text-brand-ink/50 hover:text-brand-gold transition-colors">Contact Us</Link></li>
              <li className="pt-2"><Link to="/login" className="text-brand-gold hover:text-brand-ink transition-colors border border-brand-gold/30 px-3 py-1 inline-block">Admin Portal</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mt-16 pt-8 border-t border-brand-line text-[8px] uppercase tracking-[0.3em] font-bold text-brand-ink/20">
        <div>© {new Date().getFullYear()} NMA Properties Management Ltd</div>
        <div className="flex gap-12 mt-6 md:mt-0">
          
          <span className="hidden sm:inline text-brand-gold/50">Excellence in Permanence</span>
        </div>
      </div>
    </footer>
  );
}
