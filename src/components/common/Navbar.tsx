import { Link, useLocation } from 'react-router-dom';
import { Building2, Menu, X, Home, Info, Briefcase, Phone, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import logo from '@/images/logo.jpeg';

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
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setAboutOpen(false);
    setPropertiesOpen(false);
    setProjectsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const propertiesQuery = query(
      collection(db, 'properties'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribeProperties = onSnapshot(propertiesQuery, (snapshot) => {
      setProperties(snapshot.docs.map((propertyDoc) => ({
        id: propertyDoc.id,
        ...propertyDoc.data(),
      })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'properties');
    });

    const projectsQuery = query(
      collection(db, 'projects'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribeProjects = onSnapshot(projectsQuery, (snapshot) => {
      setProjects(snapshot.docs.map((projectDoc) => ({
        id: projectDoc.id,
        ...projectDoc.data(),
      })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'projects');
    });

    return () => {
      unsubscribeProperties();
      unsubscribeProjects();
    };
  }, []);

  const closeAllMenus = () => {
    setIsOpen(false);
    setAboutOpen(false);
    setPropertiesOpen(false);
    setProjectsOpen(false);
  };

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 h-24 px-6 md:px-12 flex items-center justify-between border-b border-black/5 transition-all duration-500',
        scrolled ? 'bg-white/90 backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className="relative mx-auto flex w-full max-w-screen-2xl items-center justify-between">
        <Link to="/" onClick={closeAllMenus} className="flex items-center gap-2 group">
          <img src={logo} alt="NMA Logo" className="h-12 w-auto object-contain" />
          <div className="w-px h-6 bg-black/10 mx-2" />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-ink/80 leading-none">Properties</span>
            <span className="text-[10px] uppercase tracking-[0.12em] text-brand-ink/55 mt-1">Management Ltd</span>
          </div>
        </Link>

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
            <Link
              to="/about"
              aria-expanded={aboutOpen}
              onClick={() => setAboutOpen(false)}
              className={cn(
                'flex items-center gap-1 transition-all hover:text-brand-gold',
                location.pathname === '/about' || location.pathname.startsWith('/about/')
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                  : 'text-brand-ink/40'
              )}
            >
              About
              <ChevronDown size={12} className={cn('transition-transform', aboutOpen && 'rotate-180')} />
            </Link>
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
            <Link
              to="/properties"
              aria-expanded={propertiesOpen}
              onClick={() => setPropertiesOpen(false)}
              className={cn(
                'flex items-center gap-1 transition-all hover:text-brand-gold',
                location.pathname === '/properties' || location.pathname.startsWith('/properties/')
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                  : 'text-brand-ink/40'
              )}
            >
              Properties
              <ChevronDown size={12} className={cn('transition-transform', propertiesOpen && 'rotate-180')} />
            </Link>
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
                  {properties.slice(0, 3).map((property) => (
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
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            className="relative"
            onMouseEnter={() => setProjectsOpen(true)}
            onMouseLeave={() => setProjectsOpen(false)}
          >
            <Link
              to="/projects"
              aria-expanded={projectsOpen}
              onClick={() => setProjectsOpen(false)}
              className={cn(
                'flex items-center gap-1 transition-all hover:text-brand-gold',
                location.pathname === '/projects' || location.pathname.startsWith('/projects/')
                  ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                  : 'text-brand-ink/40'
              )}
            >
              Projects
              <ChevronDown size={12} className={cn('transition-transform', projectsOpen && 'rotate-180')} />
            </Link>
            <AnimatePresence>
              {projectsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-1/2 top-full mt-4 max-h-[70vh] w-72 -translate-x-1/2 overflow-y-auto border border-brand-line bg-white p-2 shadow-xl"
                >
                  <Link
                    to="/projects"
                    onClick={() => setProjectsOpen(false)}
                    className="block border-b border-brand-line px-4 py-3 text-[11px] normal-case tracking-normal text-brand-gold transition-colors hover:bg-brand-muted"
                  >
                    View All Projects
                  </Link>
                  {projects.slice(0, 3).map((project) => (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      onClick={() => setProjectsOpen(false)}
                      className={cn(
                        'block px-4 py-3 text-[11px] normal-case tracking-normal transition-colors hover:bg-brand-muted hover:text-brand-gold',
                        location.pathname === `/projects/${project.id}` ? 'text-brand-gold' : 'text-brand-ink/70'
                      )}
                    >
                      <span className="block font-medium">{project.name || 'Untitled Project'}</span>
                      {project.location && (
                        <span className="mt-1 block text-[9px] uppercase tracking-[0.08em] text-brand-ink/40">
                          {project.location}
                        </span>
                      )}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/contact"
            className={cn(
              'transition-all hover:text-brand-gold',
              location.pathname === '/contact'
                ? 'text-brand-ink border-b-2 border-brand-gold pb-1'
                : 'text-brand-ink/40'
            )}
          >
            Contact
          </Link>
        </div>

        <button
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          className="p-3 lg:hidden"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 max-h-[calc(100vh-6rem)] overflow-y-auto bg-white shadow-xl p-6 flex flex-col gap-2 border-t border-gray-100 lg:hidden"
          >
            <Link to="/" onClick={closeAllMenus} className="flex items-center gap-3 p-3 min-h-12 rounded-xl text-sm text-gray-600">
              <Home size={20} />
              <span className="font-medium">Home</span>
            </Link>

            <div className="flex items-center justify-between rounded-xl">
              <Link
                to="/about"
                onClick={closeAllMenus}
                className="flex flex-1 items-center gap-3 p-3 min-h-12 text-sm text-gray-600"
              >
                <Info size={20} />
                <span className="font-medium">About</span>
              </Link>
              <button
                type="button"
                aria-expanded={aboutOpen}
                onClick={() => setAboutOpen((open) => !open)}
                className="p-3 text-gray-600"
              >
                <ChevronDown size={16} className={cn('transition-transform', aboutOpen && 'rotate-180')} />
              </button>
            </div>
            {aboutOpen && (
              <div className="pl-11">
                {aboutLinks.map((link) => (
                  <Link key={link.path} to={link.path} onClick={closeAllMenus} className="block py-2.5 text-sm text-gray-600">
                    {link.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl">
              <Link
                to="/properties"
                onClick={closeAllMenus}
                className="flex flex-1 items-center gap-3 p-3 min-h-12 text-sm text-gray-600"
              >
                <Building2 size={20} />
                <span className="font-medium">Properties</span>
              </Link>
              <button
                type="button"
                aria-expanded={propertiesOpen}
                onClick={() => setPropertiesOpen((open) => !open)}
                className="p-3 text-gray-600"
              >
                <ChevronDown size={16} className={cn('transition-transform', propertiesOpen && 'rotate-180')} />
              </button>
            </div>
            {propertiesOpen && (
              <div className="max-h-72 overflow-y-auto pl-11">
                <Link to="/properties" onClick={closeAllMenus} className="block py-2.5 text-sm font-bold text-brand-gold">View All Properties</Link>
                {properties.slice(0, 3).map((property) => (
                  <Link key={property.id} to={`/properties/${property.id}`} onClick={closeAllMenus} className="block py-2.5 text-sm text-gray-600">
                    {property.title || 'Untitled Property'}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl">
              <Link
                to="/projects"
                onClick={closeAllMenus}
                className="flex flex-1 items-center gap-3 p-3 min-h-12 text-sm text-gray-600"
              >
                <Briefcase size={20} />
                <span className="font-medium">Projects</span>
              </Link>
              <button
                type="button"
                aria-expanded={projectsOpen}
                onClick={() => setProjectsOpen((open) => !open)}
                className="p-3 text-gray-600"
              >
                <ChevronDown size={16} className={cn('transition-transform', projectsOpen && 'rotate-180')} />
              </button>
            </div>
            {projectsOpen && (
              <div className="max-h-72 overflow-y-auto pl-11">
                <Link to="/projects" onClick={closeAllMenus} className="block py-2.5 text-sm font-bold text-brand-gold">View All Projects</Link>
                {projects.slice(0, 3).map((project) => (
                  <Link key={project.id} to={`/projects/${project.id}`} onClick={closeAllMenus} className="block py-2.5 text-sm text-gray-600">
                    {project.name || 'Untitled Project'}
                  </Link>
                ))}
              </div>
            )}

            <Link to="/contact" onClick={closeAllMenus} className="flex items-center gap-3 p-3 min-h-12 rounded-xl text-sm text-gray-600">
              <Phone size={20} />
              <span className="font-medium">Contact</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
