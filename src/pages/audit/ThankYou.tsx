import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/use-seo";
import { Lead, Note, Page, Progress, btn, call , btnStyle } from "./shared";
import { useAuth } from "@/hooks/use-auth";

type State = { payment_status: string; order_ref: string; token: string | null };
type OwnedState = { userId: string; orderId: string; value: State };

const ThankYou = () => {
  useSEO({ title: "Audit Confirmed | BitwellForge", description: "Your Revenue Infrastructure Audit payment.", canonicalPath: "/audit/thank-you" });
  const [params] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const order = params.get("order") ?? "";
  const paypalToken = params.get("token");
  const [loaded, setLoaded] = useState<OwnedState | null>(null);
  const [error, setError] = useState("");
  const state = !authLoading && user && loaded?.userId === user.id && loaded.orderId === order ? loaded.value : null;

  useEffect(() => {
    let stop = false, tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setLoaded(null);
    setError("");
    const run = async () => {
      if (stop) return;
      try {
        setError("");
        // PayPal returns here with its order token; capture and verify server-side.
        if (paypalToken && tries === 0) await call("paypal-capture", { order_id: order, paypal_order_id: paypalToken }).catch(() => null);
        if (stop) return;
        const s = await call<State>("audit-portal", { action: "order", order_id: order });
        if (stop) return;
        setLoaded({ userId: user.id, orderId: order, value: s });
        if (s.payment_status !== "paid" && !["failed", "expired", "refunded"].includes(s.payment_status) && tries++ < 40) timer = setTimeout(run, 6000);
      } catch (e) { if (!stop) setError((e as Error).message); }
    };
    if (!authLoading && user && order) run();
    else if (!authLoading && !user) setError("Please sign in with your verified checkout email to view this order.");
    else if (!order) setError("This page needs an order reference.");
    return () => { stop = true; clearTimeout(timer); };
  }, [order, paypalToken, user, authLoading]);

  const paid = state?.payment_status === "paid";
  const failed = state && ["failed", "expired", "refunded"].includes(state.payment_status);
  return (
    <Page eyebrow="Revenue Infrastructure Audit" title={paid ? "Your Revenue Infrastructure Audit Is Confirmed." : failed ? "Your Payment Was Not Completed." : "Confirming Your Payment."}>
      {error && <Note tone="error">{error}</Note>}
      {!authLoading && !user && <div className="mt-8"><Link to="/audit#purchase" className={btn} style={btnStyle}>Sign in to continue</Link></div>}
      {!state && !error && <Lead>We are verifying your payment with the payment provider. This usually takes a few seconds.</Lead>}
      {state && !paid && !failed && <Lead>Your payment is still being confirmed by the payment provider. This page updates automatically. Crypto payments can take several minutes to confirm.</Lead>}
      {failed && (<><Lead>No charge has been confirmed for this order. You can try again from the audit page.</Lead><Link to="/audit#purchase" className={btn} style={btnStyle}>Return to the audit</Link></>)}
      {paid && (
        <>
          <Lead>Your payment has been successfully received. The next step is to provide the information required for your audit.</Lead>
          <Lead>Our team will review your submission and begin the assessment process.</Lead>
          <Lead>Your complete audit deliverables will be provided within 5–6 days after we receive your completed intake form.</Lead>
          <Progress stages={["Payment Confirmed", "Business Information Submission", "Audit Preparation & Delivery"]} done={1} />
          <p className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-2">Order reference</p>
          <p className="font-heading text-2xl text-foreground mb-10">{state.order_ref}</p>
          {!state.token && <Lead>Your intake link has also been sent to the email address used at checkout.</Lead>}
          {state.token && <Link to={`/audit/intake?t=${state.token}`} className={btn} style={btnStyle}>Complete Your Business Information</Link>}
        </>
      )}
    </Page>
  );
};
export default ThankYou;
