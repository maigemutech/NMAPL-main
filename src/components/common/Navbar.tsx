import { Link, useLocation } from 'react-router-dom';
import { Building2, Menu, X, Home, Info, Briefcase, Phone, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import logo from '@/images/logo.jpeg';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';

const navLinks = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Projects', path: '/projects', icon: Briefcase },
  { name: 'Contact', path: '/contact', icon: Phone },
];

const aboutLinks = [
  { name: 'Overview', path: '/about' },
  { name: 'Our Values', path: '/about/values' },
  { name: 'Who We Are', path: '/about/who-we-are' },
  { name: 'What We Do', path: '/about/what-we-do' },
  { name: 'What We Have', path: '/about/what-we-have' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setAboutOpen(false);
    setPropertiesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const propertiesQuery = query(
      collection(db, 'properties'),
      orderBy('createdAt', 'desc'),
      limit(12)
    );
    const unsubscribe = onSnapshot(propertiesQuery, (snapshot) => {
      setProperties(snapshot.docs.map((propertyDoc) => ({
        id: propertyDoc.id,
        ...propertyDoc.data(),
      })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'properties');
    });

    return () => unsubscribe();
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
          <Link
            to="/"
            className={cn(
              'transition-all hover:text-brand-gold',
              location.pathname === '/'
                ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                : 'text-brand-ink/40'
            )}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setAboutOpen(true)}
            onMouseLeave={() => setAboutOpen(false)}
          >
            <button
              type="button"
              aria-expanded={aboutOpen}
              onClick={() => setAboutOpen((open) => !open)}
              className={cn(
                'flex items-center gap-1 transition-all hover:text-brand-gold',
                location.pathname === '/about' || location.pathname.startsWith('/about/')
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                  : 'text-brand-ink/40'
              )}
            >
              About
              <ChevronDown size={12} className={cn('transition-transform', aboutOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {aboutOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-1/2 top-full mt-4 w-56 -translate-x-1/2 border border-brand-line bg-white p-2 shadow-xl"
                >
                  {aboutLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setAboutOpen(false)}
                      className={cn(
                        'block px-4 py-3 text-[11px] normal-case tracking-normal transition-colors hover:bg-brand-muted hover:text-brand-gold',
                        location.pathname === link.path ? 'text-brand-gold' : 'text-brand-ink/70'
                      )}
                    >
                      {link.name}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            className="relative"
            onMouseEnter={() => setPropertiesOpen(true)}
            onMouseLeave={() => setPropertiesOpen(false)}
          >
            <button
              type="button"
              aria-expanded={propertiesOpen}
              onClick={() => setPropertiesOpen((open) => !open)}
              className={cn(
                'flex items-center gap-1 transition-all hover:text-brand-gold',
                location.pathname === '/properties' || location.pathname.startsWith('/properties/')
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                  : 'text-brand-ink/40'
              )}
            >
              Properties
              <ChevronDown size={12} className={cn('transition-transform', propertiesOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {propertiesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-1/2 top-full mt-4 max-h-[70vh] w-72 -translate-x-1/2 overflow-y-auto border border-brand-line bg-white p-2 shadow-xl"
                >
                  <Link
                    to="/properties"
                    onClick={() => setPropertiesOpen(false)}
                    className="block border-b border-brand-line px-4 py-3 text-[11px] normal-case tracking-normal text-brand-gold transition-colors hover:bg-brand-muted"
                  >
                    View All Properties
                  </Link>
                  {properties.map((property) => (
                    <Link
                      key={property.id}
                      to={`/properties/${property.id}`}
                      onClick={() => setPropertiesOpen(false)}
                      className={cn(
                        'block px-4 py-3 text-[11px] normal-case tracking-normal transition-colors hover:bg-brand-muted hover:text-brand-gold',
                        location.pathname === `/properties/${property.id}` ? 'text-brand-gold' : 'text-brand-ink/70'
                      )}
                    >
                      <span className="block font-medium">{property.title || 'Untitled Property'}</span>
                      {property.estate && (
                        <span className="mt-1 block text-[9px] uppercase tracking-[0.08em] text-brand-ink/40">
                          {property.estate}
                        </span>
                      )}
                    </Link>
                  ))}
                  {properties.length === 0 && (
                    <p className="px-4 py-4 text-[10px] normal-case tracking-normal text-brand-ink/45">
                      Loading properties...
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="rounded-xl">
            <button
              type="button"
              aria-expanded={propertiesOpen}
              onClick={() => setPropertiesOpen((open) => !open)}
              className={cn(
                'flex w-full items-center justify-between gap-3 p-3 min-h-12 rounded-xl transition-colors text-sm',
                location.pathname === '/properties' || location.pathname.startsWith('/properties/')
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              <span className="flex items-center gap-3">
                <Building2 size={20} />
                <span className="font-medium">Properties</span>
              </span>
              <ChevronDown size={16} className={cn('transition-transform', propertiesOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {propertiesOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="max-h-80 overflow-y-auto pl-11"
                >
                  <Link
                    to="/properties"
                    onClick={() => setIsOpen(false)}
                    className="block py-2.5 text-sm font-bold text-brand-gold"
                  >
                    View All Properties
                  </Link>
                  {properties.map((property) => (
                    <Link
                      key={property.id}
                      to={`/properties/${property.id}`}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'block py-2.5 text-sm',
                        location.pathname === `/properties/${property.id}` ? 'font-bold text-brand-gold' : 'text-gray-600'
                      )}
                    >
                      {property.title || 'Untitled Property'}
                    </Link>
                  ))}
                  {properties.length === 0 && (
                    <p className="py-2.5 text-sm text-gray-400">Loading properties...</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navLinks.slice(1).map((link) => (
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
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 p-3 min-h-12 rounded-xl transition-colors text-sm',
                location.pathname === '/'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              <Home size={20} />
              <span className="font-medium">Home</span>
            </Link>

            <div className="rounded-xl">
              <button
                type="button"
                aria-expanded={aboutOpen}
                onClick={() => setAboutOpen((open) => !open)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 p-3 min-h-12 rounded-xl transition-colors text-sm',
                  location.pathname === '/about' || location.pathname.startsWith('/about/')
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <span className="flex items-center gap-3">
                  <Info size={20} />
                  <span className="font-medium">About</span>
                </span>
                <ChevronDown size={16} className={cn('transition-transform', aboutOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {aboutOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden pl-11"
                  >
                    {aboutLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          'block py-2.5 text-sm',
                          location.pathname === link.path ? 'font-bold text-brand-gold' : 'text-gray-600'
                        )}
                      >
                        {link.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.slice(1).map((link) => (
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
