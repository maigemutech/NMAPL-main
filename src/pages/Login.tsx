import * as React from "react";
import { useState } from "react";
import { auth, firebaseEnvironmentConfigured } from "@/lib/firebase";
import { sendPasswordResetEmail, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { LogIn, Loader2, Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseEnvironmentConfigured || !auth) {
      toast.error("Admin authentication is not configured.");
      return;
    }
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (password.length < 12) {
      toast.error("Password must be at least 12 characters.");
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Login Successful");
      navigate("/dashboard");
    } catch {
      toast.error("Authentication failed. Check your credentials and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!firebaseEnvironmentConfigured || !auth) {
      toast.error("Admin authentication is not configured.");
      return;
    }
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast.success("Login Successful");
      navigate("/dashboard");
    } catch {
      toast.error("Authentication Failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!firebaseEnvironmentConfigured || !auth) {
      toast.error("Admin authentication is not configured.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Enter a valid email address before requesting a reset.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("If an account exists for that address, reset instructions have been sent.");
    } catch {
      toast.error("Unable to process the password reset request.");
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center px-6 md:px-12 pt-32 md:pt-24 pb-12 pattern-arabic">
      <div className="max-w-md w-full space-y-8 md:space-y-12">
        <div className="space-y-6 text-center">
          <span className="text-[10px] uppercase tracking-[0.4em] text-black/40">Secure Access Protocol</span>
          <h1 className="text-4xl md:text-6xl font-serif font-light italic leading-none tracking-tighter text-brand-ink">Identity <br /> Validation.</h1>
          <p className="text-sm text-black/40 leading-relaxed italic">
            "Enter your administrative credentials."
          </p>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-6 bg-white p-10 border border-brand-line shadow-2xl">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] uppercase tracking-widest font-bold opacity-50">Operational Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={16} />
                <Input 
                  id="email"
                  type="email" 
                  placeholder="admin@nma.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-brand-bg border-none rounded-none h-14 pl-12 text-sm focus-visible:ring-1 focus-visible:ring-brand-gold"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-[10px] uppercase tracking-widest font-bold opacity-50">Auth Key</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={16} />
                <Input 
                  id="password"
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-brand-bg border-none rounded-none h-14 pl-12 text-sm focus-visible:ring-1 focus-visible:ring-brand-gold"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-gold text-white h-16 text-[11px] uppercase tracking-[0.3em] font-bold flex items-center justify-center gap-6 group hover:bg-brand-ink transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />}
            {isLoading ? "Validating..." : "Authorize Access"}
          </button>
        </form>

        <button
          type="button"
          onClick={handlePasswordReset}
          className="w-full text-[10px] uppercase tracking-[0.2em] font-bold text-brand-gold hover:text-brand-ink"
        >
          Reset password
        </button>

        <div className="relative py-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-brand-line"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-brand-bg px-4 text-black/30 tracking-widest text-[9px] font-bold italic">Or Use other Sign-in Method</span>
          </div>
        </div>

        <button 
          onClick={handleGoogleLogin} 
          disabled={isLoading}
          className="w-full bg-white border border-brand-line text-brand-ink h-16 text-[11px] uppercase tracking-[0.3em] font-bold flex items-center justify-center gap-6 group hover:bg-brand-bg transition-all disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />}
          Continue with Google
        </button>
        
        <div className="text-center space-y-4">
          <button 
            onClick={() => navigate("/")}
            className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-gold hover:text-brand-ink transition-colors"
          >
            ← Return to Home
          </button>
          <div className="flex justify-center gap-4 text-[9px] uppercase tracking-[0.12em] font-bold">
            <Link to="/terms" className="text-brand-gold hover:text-brand-ink">Terms</Link>
            <Link to="/privacy" className="text-brand-gold hover:text-brand-ink">Privacy</Link>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase tracking-[0.2em] font-bold opacity-30 italic leading-loose">
             <br />
              Access is logged and monitored. Unauthorised attempts are flagged.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
