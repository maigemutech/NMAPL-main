import { Link, useLocation } from 'react-router-dom';
import { Building2, Menu, X, Home, Info, Briefcase, Phone } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import logo from '@/images/logo.jpeg';

const navLinks = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'About', path: '/about', icon: Info },
  { name: 'Properties', path: '/properties', icon: Building2 },
  { name: 'Projects', path: '/projects', icon: Briefcase },
  { name: 'Contact', path: '/contact', icon: Phone },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500 h-24 px-6 md:px-12 flex items-center justify-between border-b border-black/5',
        scrolled ? 'bg-white/90 backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className="relative mx-auto flex w-full max-w-screen-2xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="NMA Logo" className="h-12 w-auto object-contain" />
          <div className="w-px h-6 bg-black/10 mx-2" />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-ink/80 leading-none">Properties</span>
            <span className="text-[10px] uppercase tracking-[0.12em] text-brand-ink/55 mt-1">Management Ltd</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 text-xs uppercase tracking-[0.12em] font-bold lg:flex xl:gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'transition-all hover:text-brand-gold',
                location.pathname === link.path 
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1' 
                  : 'text-brand-ink/40'
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          className="p-3 lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white shadow-xl p-6 flex flex-col gap-2 border-t border-gray-100 lg:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 p-3 min-h-12 rounded-xl transition-colors text-sm',
                  location.pathname === link.path
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <link.icon size={20} />
                <span className="font-medium">{link.name}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
