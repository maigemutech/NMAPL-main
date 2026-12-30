import * as React from "react";
import { useState, useEffect } from "react";
import { db, auth, handleFirestoreError, OperationType } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, where, getDoc, addDoc, serverTimestamp, deleteDoc, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { LogOut, Filter, CheckCircle, XCircle, Clock, Search, ChevronDown, ShieldAlert, Users, Plus, Trash2, Pencil, Database, LayoutDashboard, Building2, Briefcase, FileText, Menu, X, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { getPropertyInventory } from "@/lib/propertyInventory";
import { useSidebar } from "@/context/SidebarContext";
import { ImageUpload } from "@/components/ImageUpload";
import { FileUpload } from "@/components/FileUpload";
import { ESTATES, INITIAL_PROPERTIES } from '@/constants';

interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  propertyId: string;
  paymentPlan: string;
  status: 'pending' | 'approved' | 'rejected' | 'verified';
  applicationNumber: string;
  createdAt: any;
  userId: string;
  personalInfo?: {
    fullName: string;
    email: string;
    phone: string;
    gender: string;
    stateOfOrigin: string;
    address: string;
  };
}

export default function DashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [view, setView] = useState<'applications' | 'users' | 'properties' | 'projects' | 'inquiries'>('applications');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const { isOpen: isSidebarOpen, setIsOpen: setIsSidebarOpen } = useSidebar();
  
  // Modals
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  
  // Project Management State
  const [projects, setProjects] = useState<any[]>([]);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjectRef, setEditingProjectRef] = useState<any>(null);
  const [newProjectObj, setNewProjectObj] = useState({
    name: '',
    description: '',
    location: 'Abuja, Nigeria',
    status: 'active' as 'planning' | 'active' | 'completed',
    image: '',
    images: [] as string[],
    totalUnits: 0,
    amenities: '',
    locationDescription: '',
    nearbyLandmarks: '',
    buildingIntro: '',
    buildingTypes: '', // We will parse this as "Title: Description\nTitle: Description"
    brochureUrl: ''
  });

  // User Management State
  const [users, setUsers] = useState<any[]>([]);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', fullName: '', role: 'staff' as 'admin' | 'staff' });

  // Property Management State
  const [properties, setProperties] = useState<any[]>([]);
  const [isPropertyModelOpen, setIsPropertyModelOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const [newProperty, setNewProperty] = useState({
    title: '',
    projectId: '',
    estate: 'Ziy Estate',
    category: 'Semi-Detached Terrace (Luxury)',
    bedrooms: 0,
    description: '',
    location: 'FCT, Abuja',
    images: [] as string[], 
    price: 0,
    status: 'available' as 'available' | 'pending' | 'sold',
    totalUnits: 1,
    soldUnits: 0,
    features: '' 
  });

  const navigate = useNavigate();

  const getPropertyTitle = (propertyId: string) => {
    if (!propertyId) return "N/A";
    const found = properties.find(p => p.id === propertyId);
    return found ? `${found.title}` : `NM-RES-${propertyId.slice(0, 8).toUpperCase()}`;
  };

  const seedDatabase = async () => {
    try {
      toast.loading("Synchronizing static archives with database...", { id: "seed" });
      
      // Seed Projects
      for (const estate of ESTATES) {
        const docId = estate.id;
        const { id, ...data } = estate;
        await setDoc(doc(db, "projects", docId), {
          ...data,
          status: estate.status.toLowerCase() === 'ongoing' ? 'active' : estate.status.toLowerCase() === 'selling' ? 'active' : 'completed',
          createdAt: serverTimestamp()
        }, { merge: true });
      }

      // Seed Properties
      for (const prop of INITIAL_PROPERTIES) {
        const docId = prop.id;
        // @ts-ignore
        const { id, ...data } = prop;
        const inventory = getPropertyInventory(prop);
        
        // Map estate name to project ID
        let projectId = '';
        if (prop.estate === 'Ziy Estate') projectId = 'ziy-estate';
        if (prop.estate === 'Amariya Estate') projectId = 'amariya-estate';

        await setDoc(doc(db, "properties", docId as string), {
          ...data,
          projectId,
          totalUnits: inventory?.totalUnits ?? 1,
          soldUnits: inventory?.soldUnits ?? 0,
          createdAt: serverTimestamp()
        }, { merge: true });
      }

      toast.success("Migration complete: Cloud archives are now in sync", { id: "seed" });
    } catch {
      toast.error("Migration failed. Access restricted.");
    }
  };

  useEffect(() => {
    let unsubData: (() => void) | null = null;
    let unsubUsers: (() => void) | null = null;
    let unsubProps: (() => void) | null = null;
    let unsubProjects: (() => void) | null = null;
    let unsubInquiries: (() => void) | null = null;

    const setupDashboard = async (user: any) => {
      try {
        setLoading(true);
        // Check if user is an admin or staff from the users collection
        const userDoc = await getDoc(doc(db, "users", user.uid));
        
        let role = 'staff';
        const token = await user.getIdTokenResult();
        if (typeof token.claims.role === 'string') {
          role = token.claims.role;
        } else if (userDoc.exists()) {
          role = userDoc.data()?.role;
        } else {
          toast.error("Unauthorized: Role not assigned.");
          await auth.signOut();
          return;
        }
        if (role !== 'admin' && role !== 'staff') {
          toast.error("Unauthorized role.");
          await auth.signOut();
          return;
        }

        setIsAdmin(role === 'admin');
        setUserRole(role);

        // Apps listener
        const applicationsRef = collection(db, "applications");
        const q = query(applicationsRef, orderBy("createdAt", "desc"));

        unsubData = onSnapshot(q, (snapshot) => {
          const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
          setApplications(docs);
          setLoading(false);
        }, (error) => {
          if (auth.currentUser) {
            handleFirestoreError(error, OperationType.LIST, "applications");
          }
          setLoading(false);
        });

        // Users listener (Admins only)
        if (role === 'admin') {
          const usersRef = collection(db, "users");
          unsubUsers = onSnapshot(usersRef, (snapshot) => {
            const userDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(userDocs);
          }, (error) => {
            if (auth.currentUser) {
              handleFirestoreError(error, OperationType.LIST, "users");
            }
          });
        }

        // Properties listener
        const propsRef = collection(db, "properties");
        unsubProps = onSnapshot(propsRef, (snapshot) => {
          const propDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setProperties(propDocs);
        }, (error) => {
          if (auth.currentUser) {
            handleFirestoreError(error, OperationType.LIST, "properties");
          }
        });

        // Projects listener
        const projRef = collection(db, "projects");
        unsubProjects = onSnapshot(projRef, (snapshot) => {
          const projectDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setProjects(projectDocs);
        }, (error) => {
          if (auth.currentUser) {
            handleFirestoreError(error, OperationType.LIST, "projects");
          }
        });

        // Inquiries/Contacts listener
        const contactsRef = collection(db, "contacts");
        const qContacts = query(contactsRef, orderBy("createdAt", "desc"));
        unsubInquiries = onSnapshot(qContacts, (snapshot) => {
          const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setInquiries(docs);
        }, (error) => {
          if (auth.currentUser) {
            handleFirestoreError(error, OperationType.LIST, "contacts");
          }
        });

      } catch {
        toast.error("Failed to load dashboard data");
        setLoading(false);
      }
    };

    const unsubAuth = auth.onAuthStateChanged((user) => {
      if (unsubData) unsubData();
      if (unsubUsers) unsubUsers();
      if (unsubProps) unsubProps();
      if (unsubProjects) unsubProjects();
      if (unsubInquiries) unsubInquiries();

      if (!user) {
        setApplications([]);
        setUsers([]);
        setProperties([]);
        setProjects([]);
        setInquiries([]);
        setLoading(false);
        navigate("/login");
        return;
      }

      setupDashboard(user);
    });

    return () => {
      unsubAuth();
      if (unsubData) unsubData();
      if (unsubUsers) unsubUsers();
      if (unsubProps) unsubProps();
      if (unsubProjects) unsubProjects();
      if (unsubInquiries) unsubInquiries();
    };
  }, [navigate]);

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedBuildingTypes = newProjectObj.buildingTypes
        .split('\n')
        .filter(line => line.includes(':'))
        .map(line => {
          const [title, ...descParts] = line.split(':');
          return { title: title.trim(), description: descParts.join(':').trim() };
        });

      const data = {
        ...newProjectObj,
        totalUnits: Number(newProjectObj.totalUnits),
        amenities: newProjectObj.amenities.split(',').map(s => s.trim()).filter(Boolean),
        nearbyLandmarks: newProjectObj.nearbyLandmarks.split(',').map(s => s.trim()).filter(Boolean),
        buildingTypes: parsedBuildingTypes,
        createdAt: serverTimestamp()
      };
      
      if (editingProjectRef) {
        await updateDoc(doc(db, "projects", editingProjectRef.id), data);
        toast.success("Project updated in archives");
      } else {
        await addDoc(collection(db, "projects"), data);
        toast.success("Project registered successfully");
      }
      setIsProjectModalOpen(false);
      setEditingProjectRef(null);
      setNewProjectObj({ 
        name: '', description: '', location: 'Abuja, Nigeria', status: 'active', image: '', 
        images: [], totalUnits: 0, amenities: '', locationDescription: '', 
        nearbyLandmarks: '', buildingIntro: '', buildingTypes: '', brochureUrl: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "projects");
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm("This will de-archive the entire project. Continue?")) return;
    try {
      await deleteDoc(doc(db, "projects", id));
      toast.success("Project removed");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  };

  const startEditProject = (proj: any) => {
    setEditingProjectRef(proj);
    const buildingTypesStr = proj.buildingTypes?.map((bt: any) => `${bt.title}: ${bt.description}`).join('\n') || '';
    setNewProjectObj({ 
      ...proj,
      amenities: proj.amenities?.join(', ') || '',
      nearbyLandmarks: proj.nearbyLandmarks?.join(', ') || '',
      buildingTypes: buildingTypesStr,
      brochureUrl: proj.brochureUrl || ''
    });
    setIsProjectModalOpen(true);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.fullName) {
      toast.error("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUser.email)) {
      toast.error("Please enter a valid operational email");
      return;
    }

    try {
      await addDoc(collection(db, "users"), {
        ...newUser,
        createdAt: serverTimestamp(),
      });
      toast.success("User authorized successfully");
      setIsAddingUser(false);
      setNewUser({ email: '', fullName: '', role: 'staff' as 'admin' | 'staff' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "users");
      toast.error("Failed to add user");
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Remove this user's access?")) return;
    try {
      await deleteDoc(doc(db, "users", userId));
      toast.success("Access revoked");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
    }
  };

  const handlePropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalUnits = Number(newProperty.totalUnits);
    const soldUnits = Number(newProperty.soldUnits);
    if (
      !Number.isSafeInteger(totalUnits) ||
      totalUnits < 1 ||
      totalUnits > 10000 ||
      !Number.isSafeInteger(soldUnits) ||
      soldUnits < 0 ||
      soldUnits > totalUnits
    ) {
      toast.error("Enter a valid total and sold unit count. Sold units cannot exceed the total.");
      return;
    }

    try {
      const propertyData = {
        ...newProperty,
        price: Number(newProperty.price),
        bedrooms: Number(newProperty.bedrooms),
        totalUnits,
        soldUnits,
        status: soldUnits === totalUnits
          ? 'sold'
          : newProperty.status === 'sold'
            ? 'available'
            : newProperty.status,
        features: newProperty.features.split(',').map(s => s.trim()).filter(Boolean),
        createdAt: serverTimestamp(),
      };

      if (editingProperty) {
        await updateDoc(doc(db, "properties", editingProperty.id), propertyData);
        setProperties((currentProperties) => currentProperties.map((property) => (
          property.id === editingProperty.id
            ? { ...property, ...propertyData, createdAt: property.createdAt }
            : property
        )));
        toast.success("Property updated archive");
      } else {
        await addDoc(collection(db, "properties"), propertyData);
        setNewProperty({
          title: '', projectId: '', estate: 'Ziy Estate', category: 'Semi-Detached Terrace (Luxury Plus)',
          bedrooms: 0, description: '', location: 'FCT, Abuja',
          images: [], price: 0, status: 'available', totalUnits: 1, soldUnits: 0, features: ''
        });
        toast.success("Property added to registry");
      }
      
      setIsPropertyModelOpen(false);
      setEditingProperty(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "properties");
    }
  };

  const deleteProperty = async (id: string) => {
    if (!confirm("De-list this property permanently?")) return;
    try {
      await deleteDoc(doc(db, "properties", id));
      toast.success("Property de-listed");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
    }
  };

  const startEditProperty = (prop: any) => {
    const inventory = getPropertyInventory(prop);
    setEditingProperty(prop);
    setNewProperty({
      ...prop,
      totalUnits: inventory?.totalUnits ?? 0,
      soldUnits: inventory?.soldUnits ?? 0,
      images: prop.images || [],
      features: prop.features?.join(', ') || ''
    });
    setIsPropertyModelOpen(true);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, "applications", id), { status });
      toast.success(`Application ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `applications/${id}`);
      toast.error("Status update failed");
    }
  };

  const toggleTreated = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, "contacts", id), {
        treated: !currentStatus
      });
      toast.success(!currentStatus ? "Inquiry marked as treated" : "Inquiry marked as untreated");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `contacts/${id}`);
      toast.error("Failed to update status");
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Permanently delete this inquiry?")) return;
    try {
      await deleteDoc(doc(db, "contacts", id));
      toast.success("Inquiry deleted");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contacts/${id}`);
      toast.error("Failed to delete inquiry");
    }
  };

  const filtered = applications.filter(app => filter === 'all' || app.status === filter);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <span className="text-[10px] uppercase tracking-[0.5em] animate-pulse">Syncing Archive...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-24 h-[calc(100vh-6rem)] bg-brand-ink text-white transition-all duration-300 z-50 overflow-hidden pattern-arabic-white",
          isSidebarOpen ? "w-64" : "w-0 lg:w-20"
        )}
      >
        <div className="flex flex-col h-full">
          <div className={cn("p-6 flex items-center border-b border-white/10", isSidebarOpen ? "justify-between" : "justify-center")}>
            {isSidebarOpen && (
              <motion.span 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="font-serif italic font-bold text-xl tracking-tight"
              >
                NMA <span className="text-brand-gold">Admin</span>
              </motion.span>
            )}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/10 rounded transition-colors">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <nav className="flex-1 py-6 px-4 space-y-2">
            {[
              { id: 'applications', label: 'Request', icon: LayoutDashboard },
              { id: 'properties', label: 'Inventory', icon: Building2 },
              { id: 'projects', label: 'Developments', icon: Briefcase },
              { id: 'inquiries', label: 'Inquiries', icon: Mail },
              { id: 'users', label: 'Team', icon: Users, adminOnly: true },
            ].filter(item => !item.adminOnly || isAdmin).map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id as any)}
                className={cn(
                  "w-full flex items-center gap-4 p-3 rounded-lg transition-all",
                  view === item.id 
                    ? "bg-brand-gold text-white shadow-lg shadow-brand-gold/20" 
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon size={20} />
                {isSidebarOpen && <span className="text-xs font-bold uppercase tracking-widest">{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="p-6 border-t border-white/10 space-y-4">
            {/* Seed Database button removed - start with clean slate */}
            <button 
              onClick={() => auth.signOut()}
              className="w-full flex items-center gap-4 p-3 rounded-lg text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all font-bold"
            >
              <LogOut size={20} />
              {isSidebarOpen && <span className="text-xs uppercase tracking-widest">Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300 pt-24",
        isSidebarOpen ? "ml-0 lg:ml-64" : "ml-0 lg:ml-20"
      )}>
        <div className="p-4 md:p-12 max-w-7xl mx-auto">
          <header className="flex flex-col md:flex-row justify-between items-start gap-8 mb-12">
            <div className="flex items-center gap-4">
              {!isSidebarOpen && (
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-2 lg:hidden bg-brand-ink text-white rounded-md hover:bg-brand-gold transition-colors"
                >
                  <Menu size={20} />
                </button>
              )}
              <div className="space-y-1">
                <h1 className="text-4xl font-serif italic text-brand-ink">
                {view === 'applications' ? 'Candidates Registry' : 
                 view === 'properties' ? 'Unit Inventory' : 
                 view === 'projects' ? 'Project Archive' : 
                 view === 'inquiries' ? 'User Inquiries' : 'Personnel Management'}
              </h1>
              <p className="text-[10px] uppercase font-bold tracking-[0.3em] opacity-40">NMA Management System / Operational Data</p>
            </div>
          </div>
            
            <div className="flex flex-wrap gap-6 md:gap-10">
              <div className="text-right">
                <p className="text-[9px] uppercase font-bold tracking-[0.2em] opacity-30 mb-1">Status</p>
                <Badge className="bg-emerald-500/10 text-emerald-600 border-none rounded-sm text-[9px] font-bold uppercase tracking-widest px-3 h-6 whitespace-nowrap">Live Node</Badge>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase font-bold tracking-[0.2em] opacity-30 mb-1">Authenticated</p>
                <p className="text-[11px] font-bold text-brand-ink truncate max-w-[150px]">{auth.currentUser?.email}</p>
              </div>
            </div>
          </header>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {(view === 'inquiries' ? [
              { label: 'Total Inquiries', value: inquiries.length, trend: 'Contact Registry' },
              { label: 'Pending', value: inquiries.filter(i => !i.treated).length, trend: 'Awaiting Action' },
              { label: 'Treated', value: inquiries.filter(i => i.treated).length, trend: 'Resolved Queries' },
              { label: 'Partnerships', value: inquiries.filter(i => i.subject === 'Partnership').length, trend: 'Capital/Allies' },
              ] : view === 'properties' ? [
                {
                  label: 'Property Listings',
                  value: properties.length,
                  trend: 'Managed Inventory'
                },
                {
                  label: 'Total Units',
                  value: properties.reduce((sum, property) => sum + (getPropertyInventory(property)?.totalUnits ?? 0), 0),
                  trend: 'Across Listings'
                },
                {
                  label: 'Bought',
                  value: properties.reduce((sum, property) => sum + (getPropertyInventory(property)?.soldUnits ?? 0), 0),
                  trend: 'Marked Sold'
                },
                {
                  label: 'Remaining',
                  value: properties.reduce((sum, property) => sum + (getPropertyInventory(property)?.availableUnits ?? 0), 0),
                  trend: 'Available Units'
                },
              ] : [
                { label: 'Total Request', value: applications.length, trend: 'Operational' },
                { label: 'Pending', value: applications.filter(a => a.status === 'pending').length, trend: 'Awaiting Action' },
                { label: 'Approved', value: applications.filter(a => a.status === 'approved' || a.status === 'verified').length, trend: 'Authorized' },
                { label: 'Inventory', value: properties.length, trend: 'Property Listings' },
              ]).map((stat, i) => (
              <div key={i} className="bg-white p-6 border border-brand-line shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-[9px] uppercase font-bold tracking-[0.2em] opacity-30">{stat.label}</span>
                  <span className="text-[8px] uppercase font-bold text-brand-gold px-2 py-0.5 bg-brand-gold/5">{stat.trend}</span>
                </div>
                <div className="text-4xl font-serif italic text-brand-ink">{stat.value}</div>
              </div>
            ))}
          </div>
          {/* Action Toolbar */}
          <div className="bg-white border border-brand-line p-2 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-wrap p-1 gap-2">
              {['applications', 'properties', 'projects', 'inquiries'].concat(isAdmin ? ['users'] : []).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v as any)}
                  className={cn(
                    "px-6 py-2 text-[10px] uppercase font-bold tracking-widest transition-all",
                    view === v 
                      ? "bg-brand-ink text-white shadow-sm" 
                      : "text-brand-ink/40 hover:bg-black/5 hover:text-brand-ink"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="px-4">
              <AnimatePresence mode="wait">
                {view === 'applications' ? (
                  <motion.div 
                    key="filters" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex gap-6"
                  >
                    {['all', 'pending', 'approved', 'rejected'].map(f => (
                      <button 
                        key={f} onClick={() => setFilter(f as any)}
                        className={cn(
                          "text-[9px] uppercase font-bold tracking-widest transition-all",
                          filter === f ? "text-brand-gold" : "text-brand-ink/20 hover:text-brand-ink"
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </motion.div>
                ) : view === 'inquiries' ? null : (
                  <motion.button
                    key="add-btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => {
                      if (view === 'users') setIsAddingUser(true);
                      if (view === 'properties') {
                        setEditingProperty(null);
                        setNewProperty({
                          title: '', projectId: '', estate: 'Ziy Estate', category: 'Semi-Detached Terrace (Luxury)',
                          bedrooms: 0, description: '', location: 'FCT, Abuja',
                          images: [], price: 0, status: 'available', totalUnits: 1, soldUnits: 0, features: ''
                        });
                        setIsPropertyModelOpen(true);
                      }
                      if (view === 'projects') {
                        setEditingProjectRef(null);
                        setNewProjectObj({ 
                          name: '', description: '', location: 'Abuja, Nigeria', status: 'active', image: '',
                          images: [], totalUnits: 0, amenities: '', locationDescription: '', 
                          nearbyLandmarks: '', buildingIntro: '', buildingTypes: '', brochureUrl: ''
                        });
                        setIsProjectModalOpen(true);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-ink text-white text-[9px] uppercase font-bold tracking-widest hover:bg-brand-gold transition-colors"
                  >
                    <Plus size={14} /> Add {view === 'properties' ? 'Property' : view.slice(0, -1)}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Table Area */}
          <div className="bg-white border border-brand-line shadow-sm overflow-hidden">
            <AnimatePresence mode="wait">
              {view === 'applications' ? (
                <motion.div 
                  key="apps-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/5 border-b border-brand-line text-[9px] uppercase font-bold tracking-widest text-brand-ink/40">
                        <th className="p-6">Ref No.</th>
                        <th className="p-6">Candidate</th>
                        <th className="p-6">Property Name</th>
                        <th className="p-6">Status</th>
                        <th className="p-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-line">
                      {filtered.map((app) => (
                        <tr key={app.id} className="hover:bg-brand-muted/30 transition-colors">
                          <td className="p-6 font-mono text-[10px] text-brand-ink/40 whitespace-nowrap">{app.applicationNumber}</td>
                          <td className="p-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-brand-ink">{app.personalInfo?.fullName || app.fullName}</span>
                              <span className="text-[10px] text-brand-ink/40 uppercase tracking-widest leading-none mt-1">{app.personalInfo?.email || app.email}</span>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="text-[10px] font-bold text-brand-ink/60 uppercase tracking-widest">{getPropertyTitle(app.propertyId)}</span>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              <div className={cn("w-1.5 h-1.5 rounded-full", 
                                app.status === 'pending' ? 'bg-amber-500' :
                                app.status === 'approved' ? 'bg-emerald-500' : 
                                app.status === 'verified' ? 'bg-blue-500' : 'bg-red-500'
                              )} />
                              <span className={cn("text-[10px] font-bold uppercase tracking-widest", 
                                app.status === 'pending' ? 'text-amber-600' :
                                app.status === 'approved' ? 'text-emerald-600' : 
                                app.status === 'verified' ? 'text-blue-600' : 'text-red-600'
                              )}>
                                {app.status}
                              </span>
                            </div>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => setSelectedApp(app)}
                                className="p-2 hover:bg-black/5 text-brand-ink/40 hover:text-brand-ink transition-all rounded"
                              >
                                <Search size={16} />
                              </button>
                              {app.status === 'pending' && isAdmin && (
                                <button 
                                  onClick={() => updateStatus(app.id, 'approved')}
                                  className="p-2 hover:bg-emerald-50 text-emerald-500 transition-all rounded"
                                >
                                  <CheckCircle size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length === 0 && (
                    <div className="p-20 text-center text-[10px] uppercase font-bold tracking-[0.4em] opacity-20 italic">No records found.</div>
                  )}
                </motion.div>
              ) : view === 'properties' ? (
                <motion.div 
                  key="props-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/5 border-b border-brand-line text-[9px] uppercase font-bold tracking-widest text-brand-ink/40">
                        <th className="p-6">Unit Label</th>
                        <th className="p-6">Estate / Class</th>
                        <th className="p-6">Valuation</th>
                        <th className="p-6">Sold / Remaining</th>
                        <th className="p-6">Status</th>
                        <th className="p-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-line">
                      {properties.map((prop) => {
                        const inventory = getPropertyInventory(prop);
                        return (
                          <tr key={prop.id} className="hover:bg-brand-muted/30 transition-colors">
                            <td className="p-6 font-bold text-brand-ink text-sm uppercase">{prop.title}</td>
                            <td className="p-6">
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-bold text-brand-ink uppercase tracking-widest">{prop.estate}</span>
                                <span className="text-[9px] text-brand-ink/40 uppercase tracking-widest leading-none">{prop.category}</span>
                              </div>
                            </td>
                            <td className="p-6 font-mono font-bold text-xs">₦{prop.price?.toLocaleString()}</td>
                            <td className="p-6 text-xs text-brand-ink/70">
                              {inventory
                                ? `${inventory.soldUnits} sold / ${inventory.totalUnits} total · ${inventory.availableUnits} left`
                                : 'Inventory needs review'}
                            </td>
                            <td className="p-6">
                              <Badge variant="outline" className={cn(
                                "rounded-none text-[8px] uppercase tracking-widest px-3 border-brand-line",
                                prop.status === 'available' ? "bg-emerald-50 text-emerald-600" : "bg-black/5"
                              )}>
                                {prop.status}
                              </Badge>
                            </td>
                            <td className="p-6 text-right">
                              <div className="flex justify-end gap-2 text-brand-ink/40">
                                <button onClick={() => startEditProperty(prop)} className="p-2 hover:bg-black/5 hover:text-brand-ink rounded transition-all"><Pencil size={16} /></button>
                                <button onClick={() => deleteProperty(prop.id)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded transition-all"><Trash2 size={16} /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </motion.div>
              ) : view === 'projects' ? (
                <motion.div 
                  key="proj-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/5 border-b border-brand-line text-[9px] uppercase font-bold tracking-widest text-brand-ink/40">
                        <th className="p-6">Development</th>
                        <th className="p-6">Location</th>
                        <th className="p-6">Status</th>
                        <th className="p-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-line">
                      {projects.map((proj) => (
                        <tr key={proj.id} className="hover:bg-brand-muted/30 transition-colors">
                          <td className="p-6">
                            <div className="flex flex-col">
                              <span className="font-bold text-brand-ink text-sm uppercase">{proj.name}</span>
                              <span className="text-[10px] text-brand-ink/40 line-clamp-1 max-w-xs">{proj.description}</span>
                            </div>
                          </td>
                          <td className="p-6 text-[10px] font-bold text-brand-ink/60 uppercase tracking-widest">{proj.location}</td>
                          <td className="p-6">
                            <Badge className={cn(
                              "rounded-none text-[8px] uppercase tracking-widest px-3",
                              proj.status === 'active' ? "bg-emerald-600" : "bg-brand-ink/20 text-brand-ink"
                            )}>
                              {proj.status}
                            </Badge>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end gap-2 text-brand-ink/40">
                              <button onClick={() => startEditProject(proj)} className="p-2 hover:bg-black/5 hover:text-brand-ink rounded transition-all"><Pencil size={16} /></button>
                              <button onClick={() => deleteProject(proj.id)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded transition-all"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              ) : view === 'inquiries' ? (
                <motion.div 
                  key="inquiries-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/5 border-b border-brand-line text-[9px] uppercase font-bold tracking-widest text-brand-ink/40">
                        <th className="p-6">Date</th>
                        <th className="p-6">Name</th>
                        <th className="p-6">Subject</th>
                        <th className="p-6">Status</th>
                        <th className="p-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-line">
                      {inquiries.map((inq) => (
                        <tr key={inq.id} className="hover:bg-brand-muted/30 transition-colors">
                          <td className="p-6 font-mono text-[10px] text-brand-ink/40 whitespace-nowrap">
                            {inq.createdAt?.seconds ? new Date(inq.createdAt.seconds * 1000).toLocaleDateString() : 'RECENT'}
                          </td>
                          <td className="p-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-brand-ink">{inq.name}</span>
                              <span className="text-[10px] text-brand-ink/40 uppercase tracking-widest leading-none mt-1">{inq.email} • {inq.phone}</span>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="text-[10px] font-bold text-brand-ink/60 uppercase tracking-widest">{inq.subject}</span>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              <div className={cn("w-1.5 h-1.5 rounded-full", 
                                inq.treated ? 'bg-emerald-500' : 'bg-amber-500'
                              )} />
                              <span className={cn("text-[10px] font-bold uppercase tracking-widest", 
                                inq.treated ? 'text-emerald-600' : 'text-amber-600'
                              )}>
                                {inq.treated ? 'Treated' : 'Pending'}
                              </span>
                            </div>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end items-center gap-3">
                              {/* Open detail view */}
                              <button 
                                onClick={() => setSelectedInquiry(inq)}
                                className="p-2 hover:bg-black/5 text-brand-ink/40 hover:text-brand-ink transition-all rounded"
                                title="Read Inquiry"
                              >
                                <Search size={16} />
                              </button>
                              
                              {/* Toggle treated status */}
                              <button 
                                onClick={() => toggleTreated(inq.id, !!inq.treated)}
                                className={cn(
                                  "p-2 transition-all rounded",
                                  inq.treated 
                                    ? "hover:bg-amber-50 text-emerald-500 hover:text-amber-550" 
                                    : "hover:bg-emerald-50 text-brand-ink/40 hover:text-emerald-500"
                                )}
                                title={inq.treated ? "Mark as Pending" : "Mark as Treated"}
                              >
                                <CheckCircle size={16} />
                              </button>

                              {/* Delete - Admin only */}
                              {isAdmin && (
                                <button 
                                  onClick={() => deleteInquiry(inq.id)}
                                  className="p-2 hover:bg-red-50 text-red-100 hover:text-red-600 transition-all rounded"
                                  title="Delete Inquiry"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {inquiries.length === 0 && (
                    <div className="p-20 text-center text-[10px] uppercase font-bold tracking-[0.4em] opacity-20 italic">No inquiries found.</div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  key="users-table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/5 border-b border-brand-line text-[9px] uppercase font-bold tracking-widest text-brand-ink/40">
                        <th className="p-6">Name</th>
                        <th className="p-6">Operational Email</th>
                        <th className="p-6">Role</th>
                        <th className="p-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-line">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-brand-muted/30 transition-colors">
                          <td className="p-6 font-bold text-brand-ink uppercase text-xs">{user.fullName}</td>
                          <td className="p-6 font-mono text-[11px] text-brand-ink/60">{user.email}</td>
                          <td className="p-6">
                            <Badge variant="outline" className={cn(
                              "rounded-none text-[8px] uppercase tracking-widest px-3 border-brand-line",
                              user.role === 'admin' ? "bg-brand-gold/10 text-brand-gold border-brand-gold" : "bg-black/5"
                            )}>
                              {user.role}
                            </Badge>
                          </td>
                          <td className="p-6 text-right">
                            {user.email !== auth.currentUser?.email && (
                              <button onClick={() => deleteUser(user.id)} className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 transition-all rounded"><Trash2 size={16} /></button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Modals Portions */}

        {/* Application Details Modal */}
        <AnimatePresence>
          {selectedApp && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-brand-ink/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-brand-bg w-full max-w-2xl p-12 border border-brand-line shadow-2xl relative my-auto scrollbar-hide"
              >
                <div className="flex justify-between items-start mb-12">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">Candidate Review</span>
                    <h3 className="text-4xl font-serif italic">{selectedApp.personalInfo?.fullName || selectedApp.fullName}</h3>
                    <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">REF: {selectedApp.applicationNumber}</p>
                  </div>
                  <button onClick={() => setSelectedApp(null)} className="p-2 hover:bg-black/5 transition-colors">
                    <XCircle size={24} className="opacity-20 hover:opacity-100" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-12 mb-12 py-12 border-y border-black/5">
                  <div className="space-y-6">
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Operational Email</span>
                      <p className="text-xs font-bold leading-none">{selectedApp.personalInfo?.email || selectedApp.email}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Contact Terminal</span>
                      <p className="text-xs font-bold leading-none">{selectedApp.personalInfo?.phone || selectedApp.phone}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Identity/Gender</span>
                      <p className="text-xs font-bold leading-none uppercase">{selectedApp.personalInfo?.gender || 'Not Specified'}</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Origin Point</span>
                      <p className="text-xs font-bold leading-none uppercase">{selectedApp.personalInfo?.stateOfOrigin || 'Unknown'}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Property Name</span>
                      <p className="text-xs font-bold leading-none uppercase">{getPropertyTitle(selectedApp.propertyId)}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Acquisition Strategy</span>
                      <p className="text-xs font-bold leading-none uppercase">{selectedApp.paymentPlan}</p>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Residential Vector</span>
                    <p className="text-xs font-bold italic opacity-60 leading-relaxed uppercase">{selectedApp.personalInfo?.address || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {selectedApp.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => { updateStatus(selectedApp.id, 'approved'); setSelectedApp(null); }}
                        className="flex-1 h-14 bg-emerald-600 text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-emerald-700 transition-all"
                      >
                        Approve Candidate
                      </button>
                      <button 
                        onClick={() => { updateStatus(selectedApp.id, 'rejected'); setSelectedApp(null); }}
                        className="flex-1 h-14 bg-red-600 text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-red-700 transition-all"
                      >
                        Reject candidate
                      </button>
                    </>
                  ) : selectedApp.status === 'approved' ? (
                    <button 
                      onClick={() => { updateStatus(selectedApp.id, 'verified'); setSelectedApp(null); }}
                      className="flex-1 h-14 bg-blue-600 text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-blue-700 transition-all"
                    >
                      Authenticate Verification
                    </button>
                  ) : (
                    <button 
                      onClick={() => { updateStatus(selectedApp.id, 'pending'); setSelectedApp(null); }}
                      className="flex-1 h-14 border border-black/10 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-black/5 transition-all"
                    >
                      Restore to Pending
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Inquiry Detail Modal */}
        <AnimatePresence>
          {selectedInquiry && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-brand-ink/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-brand-bg w-full max-w-xl p-12 border border-brand-line shadow-2xl relative my-auto scrollbar-hide"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">User Inquiry Details</span>
                    <h3 className="text-4xl font-serif italic">{selectedInquiry.name}</h3>
                    <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Subject: {selectedInquiry.subject}</p>
                  </div>
                  <button onClick={() => setSelectedInquiry(null)} className="p-2 hover:bg-black/5 transition-colors">
                    <XCircle size={24} className="opacity-20 hover:opacity-100" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8 py-8 border-y border-black/5">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Email Endpoint</span>
                    <a href={`mailto:${selectedInquiry.email}`} className="text-xs font-bold underline hover:text-brand-gold block truncate">{selectedInquiry.email}</a>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Phone Number</span>
                    <a href={`tel:${selectedInquiry.phone}`} className="text-xs font-bold underline hover:text-brand-gold block">{selectedInquiry.phone || 'N/A'}</a>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-2">Message Body</span>
                    <div className="p-6 bg-black/5 text-xs text-brand-ink/80 leading-relaxed font-sans whitespace-pre-wrap selection:bg-brand-gold/30">
                      {selectedInquiry.message}
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-widest opacity-30 font-bold block mb-1">Operational State</span>
                    <Badge variant="outline" className={cn(
                      "rounded-none text-[8px] uppercase tracking-widest px-3 border-brand-line mt-1",
                      selectedInquiry.treated ? "bg-emerald-50 text-emerald-600 font-bold" : "bg-amber-50 text-amber-600 font-bold"
                    )}>
                      {selectedInquiry.treated ? 'Treated / Handled' : 'Pending Action'}
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => { toggleTreated(selectedInquiry.id, !!selectedInquiry.treated); setSelectedInquiry(null); }}
                    className={cn(
                      "flex-1 h-14 text-[10px] uppercase tracking-[0.3em] font-bold transition-all border",
                      selectedInquiry.treated 
                        ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100" 
                        : "border-emerald-200 bg-emerald-600 text-white hover:bg-emerald-700"
                    )}
                  >
                    {selectedInquiry.treated ? 'Mark as Untreated' : 'Mark as Treated'}
                  </button>
                  <button 
                    onClick={() => setSelectedInquiry(null)}
                    className="flex-1 h-14 border border-black/10 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-black/5 transition-all"
                  >
                    Close Review
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add User Modal */}
        <AnimatePresence>
          {isAddingUser && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-brand-ink/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-brand-bg w-full max-w-lg p-10 border border-brand-line shadow-2xl relative my-auto scrollbar-hide"
              >
                <div className="mb-12 text-center">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-black/40 mb-4 block">Authorization Protocol</span>
                  <h3 className="text-4xl font-serif italic">New Access Node</h3>
                </div>
                
                <form onSubmit={handleAddUser} className="space-y-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Full Name</Label>
                    <Input 
                      required
                      value={newUser.fullName}
                      onChange={e => setNewUser({...newUser, fullName: e.target.value})}
                      className="bg-white border-brand-line rounded-none h-14"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Operational Email</Label>
                    <Input 
                      required
                      type="email"
                      value={newUser.email}
                      onChange={e => setNewUser({...newUser, email: e.target.value})}
                      className="bg-white border-brand-line rounded-none h-14"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Privilege Class</Label>
                    <Select 
                      value={newUser.role} 
                      onValueChange={(val: any) => setNewUser({...newUser, role: val})}
                    >
                      <SelectTrigger className="bg-white border-brand-line rounded-none h-14 uppercase tracking-widest text-[10px]">
                        <SelectValue>
                          {newUser.role === 'staff' ? 'Staff Observer' : newUser.role === 'admin' ? 'Admin Controller' : 'Select Role'}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-brand-line">
                        <SelectItem value="staff" className="uppercase tracking-widest text-[10px]">Staff Observer</SelectItem>
                        <SelectItem value="admin" className="uppercase tracking-widest text-[10px]">Admin Controller</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button"
                      onClick={() => setIsAddingUser(false)}
                      className="flex-1 h-16 border border-black/10 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-black/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 h-16 bg-brand-gold text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-brand-ink transition-all"
                    >
                      Confirm Access
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add/Edit Property Modal */}
        <AnimatePresence>
          {isPropertyModelOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-brand-ink/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-brand-bg w-full max-w-2xl p-10 border border-brand-line shadow-2xl relative my-auto scrollbar-hide"
              >
                <div className="mb-10 text-center">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-black/40 mb-4 block">Asset Registration</span>
                  <h3 className="text-4xl font-serif italic">{editingProperty ? "Re-index Unit" : "Register New Unit"}</h3>
                  {editingProperty && !getPropertyInventory(editingProperty) && (
                    <p className="mt-4 text-sm text-brand-ink/65">
                      Set the actual total and sold unit counts before saving this listing.
                    </p>
                  )}
                </div>
                
                <form onSubmit={handlePropertySubmit} className="grid grid-cols-2 gap-6">
                  <div className="col-span-2 space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Property Title</Label>
                    <Input 
                      required
                      value={newProperty.title}
                      onChange={e => setNewProperty({...newProperty, title: e.target.value})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Project / Estate</Label>
                    <Select 
                      value={newProperty.projectId} 
                      onValueChange={(val: any) => {
                        const proj = projects.find(p => p.id === val);
                        setNewProperty({...newProperty, projectId: val, estate: proj?.name || ''})
                      }}
                    >
                      <SelectTrigger className="bg-white border-brand-line rounded-none h-12 text-xs">
                        <SelectValue placeholder="Select Project...">
                          {newProperty.projectId && projects.find(p => p.id === newProperty.projectId)?.name}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        {projects.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Category</Label>
                    <Select value={newProperty.category} onValueChange={(val: any) => setNewProperty({...newProperty, category: val})}>
                      <SelectTrigger className="bg-white border-brand-line rounded-none h-12 text-xs">
                        <SelectValue>
                          {newProperty.category || 'Select Category'}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="Semi-Detached Terrace (Luxury)">Semi-Detached (Luxury)</SelectItem>
                        <SelectItem value="Semi-Detached Terrace (Legendary)">Semi-Detached (Legendary)</SelectItem>
                        <SelectItem value="Semi-Detached Terrace (Premium)">Semi-Detached (Premium)</SelectItem>
                        <SelectItem value="Luxury Apartments">Luxury Apartments</SelectItem>
                        <SelectItem value="Shops">Shops</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Price (₦)</Label>
                    <Input 
                      type="number"
                      required
                      value={newProperty.price}
                      onChange={e => setNewProperty({...newProperty, price: Number(e.target.value)})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Bedrooms</Label>
                    <Input 
                      type="number"
                      value={newProperty.bedrooms}
                      onChange={e => setNewProperty({...newProperty, bedrooms: Number(e.target.value)})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Total Units</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10000}
                      step={1}
                      required
                      placeholder="Set total"
                      value={newProperty.totalUnits || ''}
                      onChange={e => setNewProperty({...newProperty, totalUnits: Number(e.target.value)})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Units Bought</Label>
                    <Input
                      type="number"
                      min={0}
                      max={newProperty.totalUnits}
                      step={1}
                      required
                      value={newProperty.soldUnits}
                      onChange={e => setNewProperty({...newProperty, soldUnits: Number(e.target.value)})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <ImageUpload 
                      value={newProperty.images}
                      onChange={(urls) => setNewProperty({...newProperty, images: urls})}
                      onRemove={(url) => setNewProperty({...newProperty, images: newProperty.images.filter(u => u !== url)})}
                      label="Property Assets (Imagery)"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Short Description</Label>
                    <Input 
                      placeholder="Brief overview of features..."
                      value={newProperty.description}
                      onChange={e => setNewProperty({...newProperty, description: e.target.value})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest opacity-40">Features (Comma separated)</Label>
                    <Input 
                      placeholder="Smart Home, Penthouse, Private Garden..."
                      value={newProperty.features}
                      onChange={e => setNewProperty({...newProperty, features: e.target.value})}
                      className="bg-white border-brand-line rounded-none h-12"
                    />
                  </div>
                  
                  <div className="flex gap-4 pt-4 col-span-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsPropertyModelOpen(false);
                        setEditingProperty(null);
                      }}
                      className="flex-1 h-16 border border-black/10 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-black/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 h-16 bg-brand-gold text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-brand-ink transition-all"
                    >
                      {editingProperty ? "Update Archive" : "Authorize Listing"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add/Edit Project Modal */}
        <AnimatePresence>
          {isProjectModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-brand-ink/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-brand-bg w-full max-w-2xl p-10 border border-brand-line shadow-2xl relative my-auto scrollbar-hide"
              >
                <div className="mb-8 text-center">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-black/40 mb-4 block">Archive Strategy</span>
                  <h3 className="text-4xl font-serif italic">{editingProjectRef ? "Edit Project" : "New Project"}</h3>
                </div>
                
                <form onSubmit={handleProjectSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Project Name</Label>
                        <Input 
                          required
                          value={newProjectObj.name}
                          onChange={e => setNewProjectObj({...newProjectObj, name: e.target.value})}
                          className="bg-white border-brand-line rounded-none h-12"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Location</Label>
                        <Input 
                          required
                          value={newProjectObj.location}
                          onChange={e => setNewProjectObj({...newProjectObj, location: e.target.value})}
                          className="bg-white border-brand-line rounded-none h-12"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Status</Label>
                        <Select 
                          value={newProjectObj.status} 
                          onValueChange={(val: any) => setNewProjectObj({...newProjectObj, status: val})}
                        >
                          <SelectTrigger className="bg-white border-brand-line rounded-none h-12 uppercase tracking-widest text-[10px]">
                            <SelectValue>
                              {newProjectObj.status ? newProjectObj.status.toUpperCase() : 'Select Status'}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent className="rounded-none border-brand-line text-[10px] uppercase tracking-widest font-bold">
                            <SelectItem value="planning">PLANNING</SelectItem>
                            <SelectItem value="active">ACTIVE</SelectItem>
                            <SelectItem value="completed">COMPLETED</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Total Units</Label>
                        <Input 
                          type="number"
                          value={newProjectObj.totalUnits}
                          onChange={e => setNewProjectObj({...newProjectObj, totalUnits: parseInt(e.target.value) || 0})}
                          className="bg-white border-brand-line rounded-none h-12"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Brief Description</Label>
                        <textarea 
                          value={newProjectObj.description}
                          onChange={e => setNewProjectObj({...newProjectObj, description: e.target.value})}
                          className="w-full bg-white border border-brand-line rounded-none p-3 text-xs min-h-[100px] focus:outline-none focus:ring-1 focus:ring-brand-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Amenities (Comma separated)</Label>
                        <Input 
                          value={newProjectObj.amenities}
                          onChange={e => setNewProjectObj({...newProjectObj, amenities: e.target.value})}
                          className="bg-white border-brand-line rounded-none h-12"
                          placeholder="Swimming Pool, Smart Security, GYM..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-brand-line pt-6">
                    <div className="space-y-4">
                      <ImageUpload 
                        value={newProjectObj.image ? [newProjectObj.image] : []}
                        onChange={(urls) => setNewProjectObj({...newProjectObj, image: urls[0] || ''})}
                        onRemove={() => setNewProjectObj({...newProjectObj, image: ''})}
                        maxImages={1}
                        label="Project Hero Image (Cover)"
                      />
                    </div>
                    <div className="space-y-4">
                      <ImageUpload 
                        value={newProjectObj.images}
                        onChange={(urls) => setNewProjectObj({...newProjectObj, images: urls})}
                        onRemove={(url) => setNewProjectObj({...newProjectObj, images: newProjectObj.images.filter(u => u !== url)})}
                        maxImages={10}
                        label="Project Gallery Assets"
                      />
                    </div>
                  </div>

                  <div className="border-t border-brand-line pt-6">
                    <FileUpload 
                      value={newProjectObj.brochureUrl}
                      onChange={(url) => setNewProjectObj({...newProjectObj, brochureUrl: url})}
                      onRemove={() => setNewProjectObj({...newProjectObj, brochureUrl: ''})}
                      label="Property Brochure / Prospectus (PDF)"
                    />
                  </div>

                  <div className="space-y-6 border-t border-brand-line pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Location Strategic Position Description</Label>
                        <textarea 
                          value={newProjectObj.locationDescription}
                          onChange={e => setNewProjectObj({...newProjectObj, locationDescription: e.target.value})}
                          className="w-full bg-white border border-brand-line rounded-none p-3 text-xs min-h-[100px] focus:outline-none focus:ring-1 focus:ring-brand-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Nearby Landmarks (Comma separated)</Label>
                        <Input 
                          value={newProjectObj.nearbyLandmarks}
                          onChange={e => setNewProjectObj({...newProjectObj, nearbyLandmarks: e.target.value})}
                          className="bg-white border-brand-line rounded-none h-12 font-mono text-[10px]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Building Philosophy Intro</Label>
                        <textarea 
                          value={newProjectObj.buildingIntro}
                          onChange={e => setNewProjectObj({...newProjectObj, buildingIntro: e.target.value})}
                          className="w-full bg-white border border-brand-line rounded-none p-3 text-xs min-h-[100px] focus:outline-none focus:ring-1 focus:ring-brand-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest opacity-40">Building Types (Title: Description, one per line)</Label>
                        <textarea 
                          placeholder="Luxury Terrace: 4-Bedroom Semi-Detached with BQ&#10;Premium Shop: 45sqm retail space with basement"
                          value={newProjectObj.buildingTypes}
                          onChange={e => setNewProjectObj({...newProjectObj, buildingTypes: e.target.value})}
                          className="w-full bg-white border border-brand-line rounded-none p-3 text-xs min-h-[100px] focus:outline-none focus:ring-1 focus:ring-brand-gold font-mono leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-8">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsProjectModalOpen(false);
                        setEditingProjectRef(null);
                      }}
                      className="flex-1 h-14 border border-black/10 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-black/5 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 h-14 bg-brand-gold text-white text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-brand-ink transition-all"
                    >
                      {editingProjectRef ? "Update Project" : "Register Project"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
}
