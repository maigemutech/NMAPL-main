import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { cn } from '@/lib/utils';

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string()
    .min(5, "Phone number must be at least 5 characters")
    .regex(/^\+?[0-9]+$/, "Phone number must contain only numbers"),
  subject: z.string().min(1, "Please select an inquiry subject"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    }
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "contacts"), {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        createdAt: serverTimestamp(),
      });
      toast.success("Message sent successfully. We will get back to you soon.");
      reset();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "contacts");
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <header className="mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold mb-4 block"
          >
            Connect With Us
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-serif font-light italic leading-[0.9] tracking-tighter text-brand-ink"
          >
            Get in <br /> Touch.
          </motion.h1>
        </header>

        <div className="grid lg:grid-cols-2 gap-24">
          {/* Contact Info */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-16"
          >
            <div className="space-y-12">
              <div className="flex gap-8 group">
                <div className="w-12 h-12 bg-white border border-brand-line flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-white transition-all duration-500">
                  <MapPin size={20} />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-brand-ink/40">Our Address</p>
                  <p className="text-xl font-serif italic text-brand-ink">
                    Abuja National Mosque Complex,<br />
                    Central Business District, Abuja.
                  </p>
                </div>
              </div>

              <div className="flex gap-8 group">
                <div className="w-12 h-12 bg-white border border-brand-line flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-white transition-all duration-500">
                  <Phone size={20} />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-brand-ink/40">Phone Support</p>
                  <p className="text-xl font-serif italic text-brand-ink">
                    +234 (0) 906 000 0000
                  </p>
                </div>
              </div>

              <div className="flex gap-8 group">
                <div className="w-12 h-12 bg-white border border-brand-line flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-white transition-all duration-500">
                  <Mail size={20} />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-brand-ink/40">Email Inquiry</p>
                  <p className="text-xl font-serif italic text-brand-ink">
                    info@nmaproperties.com.ng
                  </p>
                </div>
              </div>
            </div>

            <div className="p-12 border border-brand-line bg-white/50 space-y-6">
              <div className="flex items-center gap-4 text-brand-gold">
                <Clock size={20} />
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold">Operating Hours</h3>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Weekdays</p>
                  <p className="font-serif italic text-lg text-brand-ink">08:00 AM - 05:00 PM</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Weekends</p>
                  <p className="font-serif italic text-lg text-brand-ink">Closed</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white border border-brand-line p-12 md:p-16 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 -mr-16 -mt-16 rounded-full blur-3xl" />
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="name" className={cn("text-[9px] uppercase tracking-[0.2em] font-bold transition-colors duration-300", errors.name ? "text-red-500 opacity-100" : "opacity-40")}>Your Name</Label>
                  <Input 
                    id="name"
                    {...register("name")}
                    placeholder="John Doe"
                    className={cn(
                      "bg-brand-bg/50 border-brand-line rounded-none focus:ring-brand-gold/20 h-14 transition-all duration-300",
                      errors.name && "border-red-500/60 focus:ring-red-500/10 focus-visible:ring-red-500/20 focus-visible:border-red-500 text-red-900"
                    )}
                  />
                  {errors.name && <p className="text-red-500 text-[10px] uppercase tracking-widest">{errors.name.message}</p>}
                </div>
                <div className="space-y-3">
                  <Label htmlFor="email" className={cn("text-[9px] uppercase tracking-[0.2em] font-bold transition-colors duration-300", errors.email ? "text-red-500 opacity-100" : "opacity-40")}>Email Address</Label>
                  <Input 
                    id="email"
                    type="email"
                    {...register("email")}
                    placeholder="john@example.com"
                    className={cn(
                      "bg-brand-bg/50 border-brand-line rounded-none focus:ring-brand-gold/20 h-14 transition-all duration-300",
                      errors.email && "border-red-500/60 focus:ring-red-500/10 focus-visible:ring-red-500/20 focus-visible:border-red-500 text-red-900"
                    )}
                  />
                  {errors.email && <p className="text-red-500 text-[10px] uppercase tracking-widest">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="phone" className={cn("text-[9px] uppercase tracking-[0.2em] font-bold transition-colors duration-300", errors.phone ? "text-red-500 opacity-100" : "opacity-40")}>Phone Number</Label>
                  <Input 
                    id="phone"
                    type="tel"
                    {...register("phone")}
                    placeholder="+234 906 000 0000"
                    className={cn(
                      "bg-brand-bg/50 border-brand-line rounded-none focus:ring-brand-gold/20 h-14 transition-all duration-300",
                      errors.phone && "border-red-500/60 focus:ring-red-500/10 focus-visible:ring-red-500/20 focus-visible:border-red-500 text-red-900"
                    )}
                  />
                  {errors.phone && <p className="text-red-500 text-[10px] uppercase tracking-widest">{errors.phone.message}</p>}
                </div>
                <div className="space-y-3">
                  <Label htmlFor="subject" className={cn("text-[9px] uppercase tracking-[0.2em] font-bold transition-colors duration-300", errors.subject ? "text-red-500 opacity-100" : "opacity-40")}>Inquiry Subject</Label>
                  <Select 
                    value={watch("subject")} 
                    onValueChange={(val: string) => setValue("subject", val, { shouldValidate: true })}
                  >
                    <SelectTrigger 
                      id="subject"
                      className={cn(
                        "bg-brand-bg/50 border-brand-line rounded-none focus:ring-brand-gold/20 h-14 w-full transition-all duration-300 text-[11px] uppercase tracking-widest font-bold",
                        errors.subject && "border-red-500/60 focus:ring-red-500/10 focus-visible:ring-red-500/20 focus-visible:border-red-500 text-red-900"
                      )}
                    >
                      <SelectValue placeholder="SELECT SUBJECT" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-brand-line rounded-none">
                      <SelectItem value="General Inquiry" className="text-[10px] uppercase tracking-widest font-bold hover:bg-brand-bg">General Inquiry</SelectItem>
                      <SelectItem value="Property Information" className="text-[10px] uppercase tracking-widest font-bold hover:bg-brand-bg">Property Information</SelectItem>
                      <SelectItem value="Partnership" className="text-[10px] uppercase tracking-widest font-bold hover:bg-brand-bg">Partnership</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.subject && <p className="text-red-500 text-[10px] uppercase tracking-widest">{errors.subject.message}</p>}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="message" className={cn("text-[9px] uppercase tracking-[0.2em] font-bold transition-colors duration-300", errors.message ? "text-red-500 opacity-100" : "opacity-40")}>Detailed Message</Label>
                <Textarea 
                  id="message"
                  {...register("message")}
                  placeholder="How can we assist you today?"
                  className={cn(
                    "bg-brand-bg/50 border-brand-line rounded-none focus:ring-brand-gold/20 min-h-[200px] resize-none transition-all duration-300",
                    errors.message && "border-red-500/60 focus:ring-red-500/10 focus-visible:ring-red-500/20 focus-visible:border-red-500 text-red-900"
                  )}
                />
                {errors.message && <p className="text-red-500 text-[10px] uppercase tracking-widest">{errors.message.message}</p>}
              </div>

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full h-16 bg-brand-ink hover:bg-brand-gold text-white text-[10px] uppercase tracking-[0.3em] font-bold transition-all duration-500 rounded-none shadow-xl shadow-brand-ink/10"
              >
                {isSubmitting ? "Transmission in Progress..." : "Submit Inquiry"}
                <Send size={16} className="ml-3" />
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
