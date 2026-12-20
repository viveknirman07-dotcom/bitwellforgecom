import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";
import { Note, btn, btnGhost, call, field , btnStyle } from "./shared";

const Purchase = () => {
  const [params] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({ full_name: "", email: "" });
  const [signInEmail, setSignInEmail] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [busy, setBusy] = useState<"" | "paypal" | "nowpayments">("");
  const [error, setError] = useState("");
  useEffect(() => { if (user?.email) setForm((current) => ({ ...current, email: user.email ?? "" })); }, [user]);
  const google = async () => {
    setAuthMsg("");
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/audit#purchase` });
    if (r.error) setAuthMsg("Google sign in could not be started. Please try again.");
  };
  const magic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signInEmail.trim())) return setAuthMsg("Please enter a valid email address.");
    const { error: signInError } = await supabase.auth.signInWithOtp({ email: signInEmail.trim(), options: { emailRedirectTo: `${window.location.origin}/audit#purchase` } });
    setAuthMsg(signInError ? "The sign in link could not be sent. Please try again." : "Check your inbox for a sign in link, then return here to continue.");
  };
  const pay = async (provider: "paypal" | "nowpayments") => {
    if (!form.full_name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Please enter your name and a valid email.");
    setBusy(provider); setError("");
    try { sessionStorage.setItem("bf-audit-email", form.email.trim()); } catch { /* storage unavailable */ }
    try {
      const r = await call<{ approve_url: string }>("audit-checkout", { ...form, provider });
      if (!r.approve_url) throw new Error("The payment page could not be opened. Please try again.");
      window.location.href = r.approve_url;
    } catch (e) { setError((e as Error).message); setBusy(""); }
  };
  return (
    <div id="purchase" className="border-t border-gold/15 py-14 md:py-20 grid lg:grid-cols-12 gap-10 lg:gap-16">
      <div className="lg:col-span-5">
        <p className="text-[10px] tracking-[0.25em] uppercase text-gold/80 mb-4">Commission the audit</p>
        <div className="font-heading leading-none text-foreground mb-5" style={{ fontSize: "clamp(44px, 5vw, 56px)" }}>$1,199 <span style={{ fontSize: 13 }} className="font-body text-muted-foreground tracking-[0.2em]">USD</span></div>
        <p className="text-muted-foreground text-[15px] leading-[1.85] font-light max-w-md">Includes the Complete Audit Report, Executive Findings PDF, 90-Day Priority Roadmap and a 45–60-minute findings presentation.</p>
      </div>
      <div className="lg:col-span-7">
        {params.get("cancelled") && <div className="mb-6"><Note>Your payment was cancelled. Nothing has been charged.</Note></div>}
        {authLoading ? <Loader2 className="animate-spin" size={20} /> : !user ? (
          <div className="max-w-xl">
            <p className="text-[11px] tracking-[0.18em] uppercase text-muted-foreground mb-4">Sign in to commission the audit</p>
            <p className="text-[15px] leading-[1.8] text-muted-foreground mb-8">Your verified account email protects your order, payment status and client journey. Continue with Google or request a one time sign in link.</p>
            <button type="button" onClick={google} className={`${btn} w-full justify-between mb-7`} style={btnStyle}>Continue with Google <ArrowRight size={17} /></button>
            <form onSubmit={magic}>
              <label className="block mb-6"><span className="block text-[11px] tracking-[0.18em] uppercase text-muted-foreground">Email address</span>
                <input className={field} type="email" maxLength={255} value={signInEmail} onChange={(e) => setSignInEmail(e.target.value)} placeholder="you@company.com" /></label>
              <button type="submit" className={`${btnGhost} w-full justify-between`}>Email me a sign in link <ArrowRight size={17} /></button>
            </form>
            {authMsg && <div className="mt-6"><Note>{authMsg}</Note></div>}
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6 mb-10">
              <label className="block"><span className="block text-[11px] tracking-[0.18em] uppercase text-muted-foreground">Full name</span>
                <input className={field} maxLength={120} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
              <label className="block"><span className="block text-[11px] tracking-[0.18em] uppercase text-muted-foreground">Verified account email</span>
                <input className={field} type="email" readOnly aria-readonly="true" maxLength={255} value={form.email} /></label>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button className={btn} style={btnStyle} disabled={!!busy} onClick={() => pay("paypal")}>{busy === "paypal" ? "Opening PayPal" : "Pay $1,199 with PayPal"}</button>
              <button className={btnGhost} disabled={!!busy} onClick={() => pay("nowpayments")}>{busy === "nowpayments" ? "Opening" : "Pay with crypto"}</button>
            </div>
            {error && <div className="mt-6"><Note tone="error">{error}</Note></div>}
          </>
        )}
      </div>
    </div>
  );
};
export default Purchase;
