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
import { getPropertyInventory } from "@/lib/propertyInventory";
import { PropertyAvailability } from "@/components/common/PropertyAvailability";
import { collection, addDoc, doc, getDocFromServer, serverTimestamp, query, orderBy, onSnapshot } from "firebase/firestore";
import { Building2, ChevronRight, ArrowLeft, Check, Loader2 } from "lucide-react";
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
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);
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
  const availableProperties = allProperties.filter((property) => {
    const inventory = getPropertyInventory(property);
    return inventory !== null && inventory.availableUnits > 0;
  });

  const selectedPropertyId = watch("propertyId");
  const selectedProperty = allProperties.find(p => p.id === selectedPropertyId);
  const selectedInventory = selectedProperty ? getPropertyInventory(selectedProperty) : null;

  const onSubmit = async (data: ApplicationForm) => {
    setIsSubmitting(true);
    try {
      if (!auth.currentUser) {
        toast.error("Please sign in before submitting an application.");
        navigate("/login");
        return;
      }
      const propertySnapshot = await getDocFromServer(doc(db, "properties", data.propertyId));
      const inventory = propertySnapshot.exists()
        ? getPropertyInventory(propertySnapshot.data())
        : null;
      if (!inventory || inventory.availableUnits === 0) {
        toast.error("This property is no longer available. Please select another property.");
        return;
      }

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
        termsAccepted: true,
        privacyAccepted: true,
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
    if (!termsAccepted) {
      setTermsError(true);
      toast.error("Please accept the Terms and Conditions before submitting.");
      return;
    }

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
    <div className="min-h-screen bg-brand-bg pt-24 pb-20 px-6 md:px-12">
      <div className="max-w-4xl mx-auto flex flex-col min-h-[calc(100vh-200px)]">
        {/* Progress */}
        <div className="mb-12 md:mb-20 flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-3 md:gap-8 text-xs uppercase tracking-[0.12em] font-bold">
            <span className={cn("transition-opacity", step === 1 ? "opacity-100" : "opacity-20")}>01 Identity</span>
            <span className={cn("transition-opacity", step === 2 ? "opacity-100" : "opacity-20")}>02 Selection</span>
            <span className={cn("transition-opacity", step === 3 ? "opacity-100" : "opacity-20")}>03 Confirm</span>
          </div>
          <div className="text-xs uppercase tracking-[0.12em] text-brand-ink/60">Step {step} of 3</div>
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
                  <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tight mb-6 text-brand-ink">Client <br /> Registration.</h1>
                  <p className="text-base text-brand-ink/70 leading-relaxed">Required for the initial application phase.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Full Legal Name</Label>
                    <Input {...register("fullName")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus-visible:ring-0 focus-visible:border-brand-gold transition-all text-base" placeholder="e.g. Abubakar Musa" />
                    {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Email Address</Label>
                    <Input {...register("email")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus-visible:ring-0 focus-visible:border-brand-gold transition-all text-base" placeholder="you@example.com" />
                    {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Contact Number</Label>
                    <Input {...register("phone")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus-visible:ring-0 focus-visible:border-brand-gold transition-all text-base" placeholder="+234 ..." />
                    {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Gender</Label>
                    <Select onValueChange={(val: string | null) => {
                      if (val !== null) setValue("gender", val, { shouldValidate: true });
                    }}>
                      <SelectTrigger className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus:ring-0 focus:border-brand-gold transition-all text-sm">
                        <SelectValue placeholder="SELECT GENDER" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none border-brand-line text-sm">
                        <SelectItem value="male">MALE</SelectItem>
                        <SelectItem value="female">FEMALE</SelectItem>
                        <SelectItem value="other">OTHER</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && <p className="text-xs text-red-600">{errors.gender.message}</p>}
                  </div>
                  <div className="space-y-2 md:col-span-1">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">State of Origin</Label>
                    <Input {...register("stateOfOrigin")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus-visible:ring-0 focus-visible:border-brand-gold transition-all text-base" placeholder="State, country" />
                    {errors.stateOfOrigin && <p className="text-xs text-red-600">{errors.stateOfOrigin.message}</p>}
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Residential Address</Label>
                    <Input {...register("address")} className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus-visible:ring-0 focus-visible:border-brand-gold transition-all text-base" placeholder="Street address, city" />
                    {errors.address && <p className="text-xs text-red-600">{errors.address.message}</p>}
                  </div>
                </div>

                <div className="pt-12">
                  <button type="button" onClick={nextStep} className="group flex items-center gap-4 text-xs uppercase tracking-[0.15em] font-bold text-brand-ink">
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
                  <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight tracking-tight mb-6 text-brand-ink">Unit <br /> Selection.</h1>
                  <p className="text-base text-brand-ink/70 leading-relaxed">Select your preferred property and payment configuration.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-12">
                    <div className="space-y-4">
                      <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Property Name</Label>
                      <Select defaultValue={propertyIdFromUrl} onValueChange={(val: string | null) => {
                        if (val !== null) setValue("propertyId", val, { shouldValidate: true });
                      }}>
                        <SelectTrigger className="rounded-none border-t-0 border-x-0 border-b border-brand-line bg-transparent px-0 h-12 focus:ring-0 focus:border-brand-gold transition-all text-sm">
                          <SelectValue placeholder="SELECT PROPERTY">
                            {selectedProperty ? `${selectedProperty.title}` : undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-brand-line text-sm">
                          {availableProperties.map(p => {
                            const inventory = getPropertyInventory(p);
                            return (
                              <SelectItem key={p.id} value={p.id}>
                                {p.title} — {p.estate} ({inventory?.availableUnits} available)
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      {availableProperties.length === 0 && (
                        <p className="text-sm text-brand-ink/65">No properties currently have available units.</p>
                      )}
                      {errors.propertyId && <p className="text-xs text-red-600">{errors.propertyId.message}</p>}
                    </div>

                    <div className="space-y-4">
                      <Label className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/70">Payment Plan</Label>
                      <div className="flex gap-px bg-brand-line border border-brand-line">
                        <button 
                          type="button"
                          onClick={() => setValue("paymentPlan", "100%", { shouldValidate: true })}
                          className={cn("flex-1 py-5 text-xs uppercase tracking-[0.1em] font-bold transition-all", watch("paymentPlan") === "100%" ? "bg-brand-ink text-white" : "bg-brand-bg text-brand-ink/70 hover:bg-brand-ink/5")}
                        >
                          Outright (100%)
                        </button>
                        <button 
                          type="button"
                          onClick={() => setValue("paymentPlan", "Installments", { shouldValidate: true })}
                          className={cn("flex-1 py-5 text-xs uppercase tracking-[0.1em] font-bold transition-all", watch("paymentPlan") === "Installments" ? "bg-brand-ink text-white" : "bg-brand-bg text-brand-ink/70 hover:bg-brand-ink/5")}
                        >
                          Installments
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-10 bg-brand-muted border-l-4 border-brand-gold space-y-8">
                    <span className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/60">Order Summary</span>
                    {selectedProperty ? (
                      <div className="space-y-6">
                        <div className="aspect-video bg-brand-bg relative overflow-hidden">
                          {selectedProperty.images?.[0] ? (
                            <>
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                                <Building2 size={28} aria-hidden="true" />
                                <span className="text-sm">Property image unavailable</span>
                              </div>
                              <img
                                src={selectedProperty.images[0]}
                                className="relative z-10 w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                                onError={(event) => { event.currentTarget.style.display = 'none'; }}
                                alt={`${selectedProperty.title}, property preview`}
                              />
                            </>
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                              <Building2 size={28} aria-hidden="true" />
                              <span className="text-sm">Property image coming soon</span>
                            </div>
                          )}
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-serif font-bold text-xl text-brand-ink">{selectedProperty.title}</h4>
                          <p className="text-sm uppercase tracking-[0.1em] text-brand-ink/70 font-semibold">{selectedProperty.category}</p>
                        </div>
                        <div className="pt-6 border-t border-brand-line flex justify-between items-center">
                          <span className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/60">Price</span>
                          <span className="text-xl font-serif font-bold text-brand-ink">
                            {selectedProperty.price != null ? `₦${selectedProperty.price.toLocaleString()}` : 'Contact for price'}
                          </span>
                        </div>
                        {selectedInventory ? (
                          <PropertyAvailability
                            compact
                            totalUnits={selectedInventory.totalUnits}
                            soldUnits={selectedInventory.soldUnits}
                          />
                        ) : (
                          <p className="text-sm text-brand-ink/60">Availability unconfirmed</p>
                        )}
                      </div>
                    ) : <p className="text-sm text-brand-ink/65">Select a property to see its summary.</p>}
                  </div>
                </div>

                <div className="pt-12 space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="terms-accepted" className="flex items-start gap-3 text-sm leading-relaxed text-brand-ink/75 cursor-pointer">
                      <input
                        id="terms-accepted"
                        type="checkbox"
                        checked={termsAccepted}
                        aria-invalid={termsError}
                        aria-describedby={termsError ? "terms-error" : undefined}
                        onChange={(event) => {
                          setTermsAccepted(event.target.checked);
                          if (event.target.checked) setTermsError(false);
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-brand-ink"
                      />
                      <span>
                        I have read and agree to the{" "}
                        <Link to="/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-brand-gold">
                          Terms and Conditions
                        </Link>{" "}
                        and{" "}
                        <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-brand-gold">
                          Privacy Policy
                        </Link>.
                      </span>
                    </label>
                    {termsError && <p id="terms-error" className="pl-7 text-xs text-red-600">Please accept the Terms and Conditions to continue.</p>}
                  </div>

                  <div className="flex items-center justify-between">
                  <button type="button" onClick={prevStep} className="flex items-center gap-4 text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/60 hover:text-brand-ink transition-colors">
                    <ArrowLeft size={14} />
                    Identity Phase
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="group flex items-center gap-4 text-xs uppercase tracking-[0.12em] font-bold disabled:opacity-40 text-brand-ink"
                  >
                    {isSubmitting ? "Committing..." : "Submit Application"}
                    <div className="w-12 h-12 rounded-full border border-brand-line flex items-center justify-center group-hover:bg-brand-ink group-hover:border-brand-ink group-hover:text-white transition-all">
                      {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    </div>
                  </button>
                  </div>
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
                  <Link to="/" className="text-xs uppercase tracking-[0.12em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">Return Home</Link>
                  <Link to="/properties" className="text-xs uppercase tracking-[0.12em] font-bold border-b-2 border-brand-gold pb-1 hover:text-brand-gold transition-colors text-brand-ink">Continue Browsing</Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
