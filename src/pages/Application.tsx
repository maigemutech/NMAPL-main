import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { db, handleFirestoreError, OperationType, auth } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from "firebase/firestore";
import { ChevronRight, ArrowLeft, Check, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

const applicationSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string()
    .min(11, "Phone number must be at least 11 digits")
    .regex(/^\+?[0-9]+$/, "Phone number must contain only numbers"),
  gender: z.string().min(1, "Please select gender"),
  stateOfOrigin: z.string().min(1, "Please enter state of origin"),
  address: z.string().min(10, "Please enter full residential address"),
  propertyId: z.string().min(1, "Please select a property"),
  paymentPlan: z.string().min(1, "Please select a payment plan"),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

export default function ApplicationPage() {
  const [searchParams] = useSearchParams();
  const propertyIdFromUrl = searchParams.get('property') || "";
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, "properties"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProperties(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "properties");
    });
    return () => unsubscribe();
  }, []);

  const { register, handleSubmit, setValue, watch, trigger, formState: { errors, isValid } } = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      propertyId: propertyIdFromUrl,
      paymentPlan: "Installments",
    },
    mode: "onChange",
  });

  const allProperties = properties;

  const selectedPropertyId = watch("propertyId");
  const selectedProperty = allProperties.find(p => p.id === selectedPropertyId);

  const onSubmit = async (data: ApplicationForm) => {
    setIsSubmitting(true);
    try {
      const { fullName, email, phone, gender, stateOfOrigin, address, propertyId, paymentPlan } = data;
      
      const docRef = await addDoc(collection(db, "applications"), {
        propertyId,
        paymentPlan,
        personalInfo: {
          fullName,
          email,
          phone,
          gender,
          stateOfOrigin,
          address
        },
        userId: auth.currentUser?.uid || null,
        status: "pending",
        applicationNumber: `NMA-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: serverTimestamp(),
      });
      setApplicationId(docRef.id);
      setStep(3);
      toast.success("Application submitted successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "applications");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    const isStep1Valid = await trigger(["fullName", "email", "phone", "gender", "stateOfOrigin", "address"]);
    if (!isStep1Valid) {
      toast.error("Please fill in all required fields in Step 1 correctly.");
      return;
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const result = await trigger();
    if (!result) {
      const errorFields = Object.keys(errors);
      const step1Fields = ["fullName", "email", "phone", "gender", "stateOfOrigin", "address"];
      const hasStep1Errors = errorFields.some(key => step1Fields.includes(key));

      if (hasStep1Errors) {
        setStep(1);
        toast.error("Please fill in all required fields in Step 1 correctly.");
      } else {
        toast.error("Please select a target property in Step 2.");
      }
      return;
    }
    await handleSubmit(onSubmit)();
  };

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-20 px-12">
      <div className="max-w-4xl mx-auto flex flex-col min-h-[calc(100vh-200px)]">
        {/* Progress */}
        <div className="mb-20 flex justify-between items-center">
          <div className="flex gap-12 text-[10px] uppercase tracking-[0.4em] font-bold">
            <span className={cn("transition-opacity", step === 1 ? "opacity-100" : "opacity-20")}>01 Identity</span>
            <span className={cn("transition-opacity", step === 2 ? "opacity-100" : "opacity-20")}>02 Selection</span>
            <span className={cn("transition-opacity", step === 3 ? "opacity-100" : "opacity-20")}>03 Confirm</span>
          </div>
          <div className="text-[10px] uppercase tracking-widest text-black/40">Step {step} of 3</div>
        </div>

        <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="max-w-xl">
                  <h1 className="text-6xl font-serif font-bold leading-none tracking-tighter mb-6 text-brand-ink">Client <br /> Registration.</h1>
                  <p className="text-sm text-brand-ink/50 leading-relaxed font-bold uppercase tracking-wider">Required identity parameters for the initial application phase.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Full Legal Name</Label>
                    <Input {...register("fullName")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus-visible:ring-0 focus-visible:border-brand-gold transition-all font-bold text-[11px]" placeholder="EX: ABUBAKAR MUSA" />
                    {errors.fullName && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.fullName.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Email Address</Label>
                    <Input {...register("email")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus-visible:ring-0 focus-visible:border-brand-gold transition-all font-bold text-[11px]" placeholder="USER@EMAIL.COM" />
                    {errors.email && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Contact Number</Label>
                    <Input {...register("phone")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus-visible:ring-0 focus-visible:border-brand-gold transition-all font-bold text-[11px]" placeholder="+234 ..." />
                    {errors.phone && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.phone.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Gender</Label>
                    <Select onValueChange={(val: string) => setValue("gender", val, { shouldValidate: true })}>
                      <SelectTrigger className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus:ring-0 focus:border-brand-gold transition-all text-[11px] uppercase tracking-widest font-bold">
                        <SelectValue placeholder="SELECT GENDER" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-brand-line text-[10px] uppercase tracking-widest font-bold">
                        <SelectItem value="male">MALE</SelectItem>
                        <SelectItem value="female">FEMALE</SelectItem>
                        <SelectItem value="other">OTHER</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.gender.message}</p>}
                  </div>
                  <div className="space-y-2 md:col-span-1">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">State of Origin</Label>
                    <Input {...register("stateOfOrigin")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus-visible:ring-0 focus-visible:border-brand-gold transition-all font-bold text-[11px]" placeholder="ABUJA, FCT" />
                    {errors.stateOfOrigin && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.stateOfOrigin.message}</p>}
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Residential Address</Label>
                    <Input {...register("address")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-10 focus-visible:ring-0 focus-visible:border-brand-gold transition-all font-bold text-[11px]" placeholder="STREET ADDRESS, CITY" />
                    {errors.address && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.address.message}</p>}
                  </div>
                </div>

                <div className="pt-12">
                  <button type="button" onClick={nextStep} className="group flex items-center gap-6 text-[11px] uppercase tracking-[0.3em] font-bold text-brand-ink">
                    Continue to Selection
                    <div className="w-12 h-12 rounded-full border border-brand-line flex items-center justify-center group-hover:bg-brand-gold group-hover:border-brand-gold group-hover:text-white transition-all">
                      <ChevronRight size={16} />
                    </div>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="max-w-xl">
                  <h1 className="text-6xl font-serif font-bold leading-none tracking-tighter mb-6 text-brand-ink">Unit <br /> Selection.</h1>
                  <p className="text-sm text-brand-ink/50 leading-relaxed font-bold uppercase tracking-wider">Select your preferred property and payment configuration.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-12">
                    <div className="space-y-4">
                      <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Property Name</Label>
                      <Select defaultValue={propertyIdFromUrl} onValueChange={(val: string) => setValue("propertyId", val, { shouldValidate: true })}>
                        <SelectTrigger className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus:ring-0 focus:border-brand-gold transition-all text-[11px] uppercase tracking-widest font-bold">
                          <SelectValue placeholder="SELECT PROPERTY">
                            {selectedProperty ? `${selectedProperty.title}` : undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-brand-line text-[10px] uppercase tracking-widest font-bold">
                          {allProperties.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.title} — {p.estate}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.propertyId && <p className="text-[9px] text-red-500 uppercase tracking-widest">{errors.propertyId.message}</p>}
                    </div>

                    <div className="space-y-4">
                      <Label className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-40">Payment Plan</Label>
                      <div className="flex gap-px bg-brand-line border border-brand-line">
                        <button 
                          type="button"
                          onClick={() => setValue("paymentPlan", "100%", { shouldValidate: true })}
                          className={cn("flex-1 py-5 text-[10px] uppercase tracking-widest font-bold transition-all", watch("paymentPlan") === "100%" ? "bg-brand-ink text-white" : "bg-brand-bg text-brand-ink opacity-40 hover:opacity-70")}
                        >
                          Outright (100%)
                        </button>
                        <button 
                          type="button"
                          onClick={() => setValue("paymentPlan", "Installments", { shouldValidate: true })}
                          className={cn("flex-1 py-5 text-[10px] uppercase tracking-widest font-bold transition-all", watch("paymentPlan") === "Installments" ? "bg-brand-ink text-white" : "bg-brand-bg text-brand-ink opacity-40 hover:opacity-70")}
                        >
                          Installments
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-10 bg-brand-muted border-l-4 border-brand-gold space-y-8">
                    <span className="text-[9px] uppercase tracking-widest font-bold text-brand-ink/30">Order Summary</span>
                    {selectedProperty ? (
                      <div className="space-y-6">
                        <div className="aspect-video bg-brand-bg relative overflow-hidden">
                          <img src={selectedProperty.images?.[0]} className="w-full h-full object-cover" alt="" />
                          <div className="absolute inset-0 bg-brand-ink/5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-serif font-bold text-xl text-brand-ink">{selectedProperty.title}</h4>
                          <p className="text-[10px] uppercase tracking-widest text-brand-ink/50 font-bold">{selectedProperty.category}</p>
                        </div>
                        <div className="pt-6 border-t border-brand-line flex justify-between items-center">
                          <span className="text-[9px] uppercase tracking-widest font-extrabold text-brand-ink/30 italic">VALUATION</span>
                          <span className="text-xl font-serif font-bold text-brand-ink">₦{selectedProperty.price?.toLocaleString()}</span>
                        </div>
                      </div>
                    ) : <p className="text-[10px] uppercase tracking-widest opacity-20 font-bold italic">Awaiting Selection...</p>}
                  </div>
                </div>

                <div className="pt-12 flex items-center justify-between">
                  <button type="button" onClick={prevStep} className="flex items-center gap-4 text-[10px] uppercase tracking-[0.3em] font-bold text-brand-ink/40 hover:text-brand-ink transition-colors">
                    <ArrowLeft size={14} />
                    Identity Phase
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="group flex items-center gap-6 text-[11px] uppercase tracking-[0.3em] font-bold disabled:opacity-20 text-brand-ink"
                  >
                    {isSubmitting ? "Committing..." : "Submit Application"}
                    <div className="w-12 h-12 rounded-full border border-brand-line flex items-center justify-center group-hover:bg-brand-ink group-hover:border-brand-ink group-hover:text-white transition-all">
                      {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    </div>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-12 py-20"
              >
                <div className="w-24 h-24 rounded-full bg-brand-ink text-brand-gold flex items-center justify-center mx-auto mb-12 shadow-xl shadow-brand-ink/10">
                  <Check size={40} />
                </div>
                <div className="space-y-6">
                  <h1 className="text-6xl font-serif font-bold leading-none tracking-tighter text-brand-ink uppercase">Success.</h1>
                  <p className="text-sm text-brand-ink/40 max-w-sm mx-auto leading-relaxed font-bold tracking-tight">
                    Your application has been received and stored in our secure database. Ref ID:
                  </p>
                  <div className="text-2xl font-serif font-bold p-8 bg-brand-muted border-brand-line border inline-block mt-4 tracking-widest text-brand-ink">
                    {applicationId ? `NMA-${applicationId.slice(0,8).toUpperCase()}` : "PROCESSING..."}
                  </div>
                </div>
                <div className="pt-12 flex justify-center gap-12">
                  <Link to="/" className="text-[10px] uppercase tracking-[0.3em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">Return Home</Link>
                  <Link to="/properties" className="text-[10px] uppercase tracking-[0.3em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">Continue Browsing</Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
