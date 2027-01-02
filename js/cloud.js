/* ProvenPath — real accounts (Supabase) and subscriptions (Razorpay).
   Loaded after app.js. With supabaseUrl unset in js/config.js everything keeps working in the browser
   and checkout is a clearly labelled demo; once it is set, sign-up, sign-in and each learner's journey
   live in Supabase, and payments go through Razorpay Subscriptions via the Edge Functions in supabase/functions.
   Invoices and GST sums are in invoice.js, loaded after this file on the pages that need them. */
(function () {
  const CFG = window.PP_CONFIG || {};
  const PAY = CFG.payments || { paywall: false, freeLessons: 3, plans: [], currency: "₹" };
  const cloudOn = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const loaded = {};
  function loadScript(src) {
    return loaded[src] ||= new Promise((ok, fail) => {
      const s = document.createElement("script"); s.src = src; s.async = true;
      s.onload = ok; s.onerror = () => fail(new Error("Could not load " + src + ". Check your connection."));
      document.head.appendChild(s);
    });
  }
  let sbPromise = null;
  function sb() {
    if (!cloudOn) return Promise.resolve(null);
    return sbPromise ||= loadScript(CFG.supabaseJsUrl).then(() => window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey));
  }
  async function callFn(name, body) {
    const client = await sb();
    const { data, error } = await client.functions.invoke(name, { body: body || {} });
    if (error) {
      let msg = error.message;
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch (e) { /* keep message */ }
      throw new Error(msg);
    }
    return data;
  }

  // ---------- accounts ----------
  if (cloudOn) {
    const localSignUp = PP.signUp, localSignIn = PP.signIn, localSave = PP.saveUser, localDelete = PP.deleteAccount, localSignOut = PP.signOut;
    const strip = u => { const x = { ...u }; delete x.passHash; return x; };
    let pushTimer = null;
    // Saving online takes a moment, and moving to the next page can cut it short. A save that hasn't reached the
    // account yet is noted here, sent again on the next page, and never overwritten by an older online copy.
    const UNSENT = "pp.unsent", unsent = () => PP.read(UNSENT, null);
    const isUnsent = email => (unsent() || {}).email === email;
    async function pushNow(u) {
      const client = await sb(); const { data } = await client.auth.getSession();
      const session = data.session; if (!session || session.user.email !== u.email) return;
      const sending = unsent();
      const { error } = await client.from("profiles").upsert({ id: session.user.id, email: u.email, state: strip(u), updated_at: new Date().toISOString() });
      if (error) throw new Error(error.message);
      const now = unsent();
      if (now && now.email === u.email && sending && now.id === sending.id) PP.write(UNSENT, null);
    }
    PP.saveUser = u => { localSave(u); PP.write(UNSENT, { email: u.email, id: Math.random() }); clearTimeout(pushTimer); pushTimer = setTimeout(() => pushNow(u).catch(console.error), 400); };
    const waiting = PP.currentUser();
    if (waiting && isUnsent(waiting.email)) pushNow(waiting).catch(console.error);
    // The thank-you email goes out from the page after sign-up, because moving to that page would cut the request short.
    // The server sends it once only, and the note is cleared when it answers.
    const WELCOME = "pp.welcome";
    if (waiting && PP.read(WELCOME, null) === waiting.email) callFn("welcome-email").then(() => PP.write(WELCOME, null)).catch(console.error);
    // The details given at sign-up travel with the account, for someone who confirms their email on another device.
    const DETAILS = ["phone", "degree", "gradYear", "institute", "city", "experience"];
    const details = from => Object.fromEntries(DETAILS.filter(k => from && from[k]).map(k => [k, from[k]]));
    PP.signUp = async data => {
      const client = await sb();
      const email = data.email.trim().toLowerCase();
      const { data: res, error } = await client.auth.signUp({ email, password: data.password, options: { data: { name: data.name, role: data.role, ...details(data) }, ...(data.redirectTo ? { emailRedirectTo: data.redirectTo } : {}) } });
      if (error) throw new Error(error.message);
      // An account from before online accounts, kept only in this browser: carry its progress into the online one.
      const all = PP.allUsers(), old = all[email]; delete all[email]; PP.write("pp.users", all);
      let u = await localSignUp(data);
      if (old) { u = { ...old, name: data.name || old.name, passHash: u.passHash, profile: { ...u.profile, ...old.profile, ...details(data) } }; localSave(u); }
      if (!res.session) { PP.setSession(null); throw new Error("Almost there: we've emailed you a link to confirm your address. Click it, then sign in."); }
      if (u.role === "learner") PP.write(WELCOME, email);
      await pushNow(u); return u;
    };
    PP.signIn = async (email, password) => {
      const client = await sb();
      email = email.trim().toLowerCase();
      const { data: res, error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message === "Invalid login credentials" && PP.allUsers()[email]) // an account from before online accounts, kept only in this browser
          throw new Error("Your earlier account was kept only in this browser. Please create your account again with the same email: your progress here is kept.");
        throw new Error(error.message === "Invalid login credentials" ? "Email or password is not right." : error.message);
      }
      const { data: prof } = await client.from("profiles").select("state").eq("id", res.user.id).maybeSingle();
      const all = PP.allUsers();
      let u = prof && prof.state && prof.state.email && !(isUnsent(email) && all[email]) ? prof.state : all[email];
      if (!u) { // first sign-in after confirming the email on another device
        await localSignUp({ email, password, name: (res.user.user_metadata || {}).name || email.split("@")[0], role: (res.user.user_metadata || {}).role || "learner", ...details(res.user.user_metadata) });
        u = PP.allUsers()[email];
      }
      u.passHash = (all[email] || {}).passHash || u.passHash || "";
      localSave(u); PP.setSession(email); await pushNow(u);
      await PP.billing.refresh(u);
      return PP.currentUser();
    };
    // An unfinished assessment is kept in the account as well as in this browser.
    PP.shareDraft = d => { const x = PP.currentUser(); if (x && d) { x.draft = d; PP.saveUser(x); } };
    // Before the assessment opens: take the online copy if it is further along, for example after starting on a phone.
    // Without a quick answer from the account, the copy in this browser is used.
    PP.fetchDraft = async () => {
      const u = PP.currentUser(); if (!u || u.role !== "learner" || u.assessment) return;
      const take = d => { const here = PP.readDraft(u.email); if (d && (!here || d.pos > here.pos)) PP.saveDraft(u.email, d); };
      take(u.draft); // signing in brought this one along
      if (isUnsent(u.email)) return; // this browser has the newest
      const look = async () => {
        const client = await sb(), { data } = await client.auth.getSession();
        if (!data.session || data.session.user.email !== u.email) return null;
        const { data: prof } = await client.from("profiles").select("state").eq("id", data.session.user.id).maybeSingle();
        return prof && prof.state;
      };
      const online = await Promise.race([look().catch(() => null), new Promise(ok => setTimeout(ok, 4000, null))]);
      if (!online || online.email !== u.email) return;
      if (online.assessment) { // finished on another device
        localSave({ ...online, passHash: u.passHash }); PP.saveDraft(u.email, null); location.replace("fit-report.html"); return new Promise(() => {});
      }
      take(online.draft);
    };
    // Until 2 January 2027 an unfinished assessment was kept only in the browser it was begun in. Any page opened there,
    // signed in, copies it to the account, so the learner can carry on from the same question on any device.
    async function rescueDraft() {
      const u = PP.currentUser(); if (!u || u.role !== "learner" || u.assessment) return;
      const d = PP.readDraft(u.email), behind = o => !o || d.pos > o.pos;
      if (!d || !d.A || !(d.pos > 0 || d.trial) || !behind(u.draft)) return;
      const client = await sb(), { data } = await client.auth.getSession();
      if (!data.session || data.session.user.email !== u.email) return;
      const { data: prof, error } = await client.from("profiles").select("state").eq("id", data.session.user.id).maybeSingle();
      if (error) throw new Error(error.message);
      const online = prof && prof.state;
      // Finished or further along on another device: leave the account alone.
      if (!online || online.email !== u.email || online.assessment || !behind(online.draft)) return;
      // Answering has gone on meanwhile, or another save is on its way: that one brings the draft along, or the next page does.
      const now = PP.currentUser(), here = PP.readDraft(u.email);
      if (!now || now.email !== u.email || now.assessment || isUnsent(u.email) || !here || here.pos !== d.pos || !behind(now.draft)) return;
      const { error: failed } = await client.from("profiles").upsert({ id: data.session.user.id, email: u.email, state: { ...online, draft: d }, updated_at: new Date().toISOString() });
      if (failed) throw new Error(failed.message);
      const x = PP.currentUser(); if (x && x.email === u.email && !x.assessment && behind(x.draft)) localSave({ ...x, draft: d });
    }
    rescueDraft().catch(console.error);
    // Forgot password: Supabase emails a link to reset.html, which sets the new password.
    // The same message is shown whether or not the email has an account.
    PP.resetPassword = async email => {
      const client = await sb();
      const to = new URL("reset.html", location.href).href;
      const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: to });
      if (error && /rate|seconds/i.test(error.message)) throw new Error("Please wait a minute before asking for another link.");
    };
    PP.recoverySession = async () => {
      const client = await sb();
      for (let i = 0; i < 20; i++) { const { data } = await client.auth.getSession(); if (data.session) return data.session; await new Promise(r => setTimeout(r, 150)); }
      return null;
    };
    PP.updatePassword = async password => {
      const client = await sb();
      const { data, error } = await client.auth.updateUser({ password });
      if (error) throw new Error(error.message);
      return data.user;
    };
    PP.signOut = async () => { const u = PP.currentUser(); if (u && isUnsent(u.email)) await pushNow(u).catch(console.error); try { const c = await sb(); await c.auth.signOut(); } catch (e) { /* ignore */ } localSignOut(); };
    PP.deleteAccount = async u => { await callFn("delete-account"); localDelete(u); };
  }

  // ---------- subscriptions ----------
  const ACTIVE = ["active", "authenticated"];
  function access(u) {
    const s = u && u.subscription;
    const now = Date.now();
    const until = s && s.currentEnd ? new Date(s.currentEnd).getTime() : 0;
    const paid = !!s && (ACTIVE.includes(s.status) || s.status === "demo" && until > now || ["cancelled", "completed", "pending", "paid"].includes(s.status) && until > now);
    return { paid, sub: s || null, plan: s ? planById(s.plan) : planById("free"), until: until ? new Date(until).toISOString() : null };
  }
  function planById(id) { return PAY.plans.find(p => p.id === id) || null; }
  function lessonAllowed(u, lessonId) {
    if (!PAY.paywall || !u || u.role !== "learner") return true;
    if (access(u).paid || u.done[lessonId]) return true;
    const idx = u.plan.findIndex(p => p.id === lessonId);
    return idx >= 0 && idx < PAY.freeLessons;
  }
  async function refresh(u) {
    if (!cloudOn || !u) return u;
    const client = await sb();
    const { data } = await client.from("subscriptions").select("id,plan,status,current_end,cancel_at_cycle_end").order("created_at", { ascending: false });
    const rows = data || [];
    const best = rows.find(r => ACTIVE.includes(r.status)) || rows.find(r => r.current_end && new Date(r.current_end) > new Date()) || rows[0];
    const x = PP.allUsers()[u.email] || u;
    x.subscription = best ? { id: best.id, plan: best.plan, status: best.status, currentEnd: best.current_end, cancelAtEnd: best.cancel_at_cycle_end } : null;
    PP.saveUser(x); return x;
  }
  function addPeriod(planId) { const d = new Date(); if (planId === "annual") d.setFullYear(d.getFullYear() + 1); else d.setMonth(d.getMonth() + 1); return d.toISOString(); }

  // Opens checkout for a plan. Resolves with the updated user once access is unlocked.
  async function checkout(planId, ui = {}) {
    const u = PP.currentUser(); const plan = planById(planId);
    if (!u) { location.href = "login.html?mode=signup&next=" + encodeURIComponent("pricing.html?plan=" + planId); return; }
    if (!plan || !plan.price) throw new Error("Unknown plan.");
    if (cloudOn && !PAY.enabled && !(await isAdmin())) throw new Error("Payments are not open yet. We'll tell you when they are.");
    if (!cloudOn) { // demo: no gateway, no money
      const x = PP.currentUser();
      x.subscription = { id: "demo_" + Date.now().toString(36), plan: planId, status: "demo", currentEnd: addPeriod(planId) };
      PP.logChange(x, `Subscribed (demo): ${plan.name} plan.`, "Demo checkout: no payment was taken.");
      PP.invoices.addSample(x, plan);
      PP.saveUser(x); return x;
    }
    // "order" = one payment for the period; "subscription" = Razorpay renews it automatically.
    const oneTime = PAY.mode !== "subscription";
    const amount = PP.invoices.totalFor(plan);
    const started = oneTime ? await callFn("create-order", { plan: planId, amount }) : await callFn("create-subscription", { plan: planId, amount });
    await loadScript(CFG.razorpayCheckoutUrl);
    return new Promise((resolve, reject) => {
      const rz = new window.Razorpay({
        key: started.keyId, ...(oneTime ? { order_id: started.orderId, amount: started.amount, currency: started.currency } : { subscription_id: started.subscriptionId }),
        name: "ProvenPath", description: `${plan.name} plan · ${PP.invoices.rupees(amount)} ${oneTime ? "for one " : "a "}${plan.period}, including GST`,
        image: new URL("assets/avrm-logo.png", location.href).href,
        prefill: { name: u.name, email: u.email },
        notes: { plan: planId }, theme: { color: "#1b365d" },
        handler: async resp => {
          try {
            if (ui.onVerifying) ui.onVerifying();
            await callFn("verify-payment", resp);
            const x = await refresh(PP.currentUser());
            PP.logChange(x, oneTime ? `Paid: ${plan.name} plan.` : `Subscribed: ${plan.name} plan.`, "Payment confirmed by Razorpay.");
            PP.saveUser(x); resolve(x);
          } catch (e) { reject(e); }
        },
        modal: { ondismiss: () => reject(new Error("Checkout closed before payment. You have not been charged.")) }
      });
      rz.on("payment.failed", r => reject(new Error((r.error && r.error.description) || "The payment failed. You have not been charged.")));
      rz.open();
    });
  }
  async function cancel() {
    const u = PP.currentUser(); const s = u && u.subscription;
    if (!s) return u;
    if (s.status === "demo" || !cloudOn) { u.subscription = null; PP.logChange(u, "Demo subscription ended.", "You cancelled it."); PP.saveUser(u); return u; }
    await callFn("cancel-subscription");
    const x = await refresh(u);
    PP.logChange(x, "Subscription cancelled.", `Access continues until ${PP.fmtDate(x.subscription.currentEnd)}; you won't be charged again.`);
    PP.saveUser(x); return x;
  }

  // Paywall card used by the lesson page.
  function paywallHtml(u) {
    const esc = PP.esc, paid = PAY.plans.filter(p => p.price);
    return `<div class="card navy paywall"><div class="eyebrow" style="color:#f3b77c">Subscribe to continue</div>
      <h2>You've finished your first ${PAY.freeLessons} lessons</h2>
      <p class="muted">Subscribe to keep going with your plan, earn certificates and get matched to jobs. Your progress so far is saved.</p>
      <div class="row">${paid.map(p => `<a class="btn ${p.badge ? "accent" : ""}" href="pricing.html?plan=${p.id}">${esc(p.name)} · ${esc(PAY.currency)}${p.price.toLocaleString("en-IN")} a ${esc(p.period)}</a>`).join("")}</div></div>`;
  }

  // While payments are closed to students, an admin (Dr) can still pay, to check the live set-up end to end.
  let adminP = null;
  function isAdmin() {
    if (!cloudOn || !PP.currentUser()) return Promise.resolve(false);
    return adminP || (adminP = sb().then(c => c.from("admins").select("user_id")).then(r => !!(r.data && r.data.length)).catch(() => false));
  }
  const canPay = async () => !cloudOn || PAY.enabled || await isAdmin();
  PP.billing = { cloudOn, isAdmin, canPay, sb, callFn, config: PAY, plans: PAY.plans, planById, access, lessonAllowed, refresh, checkout, cancel, paywallHtml };

  // Pricing link in the header when switched on.
  // Someone still signed in with a browser-only account from before: invite them to move it online.
  if (cloudOn && !/login\.html|reset\.html/.test(location.pathname)) {
    const invite = async () => {
      const u = PP.currentUser(); if (!u || /\.example$/.test(u.email)) return;
      const { data } = await (await sb()).auth.getSession();
      if (data.session || document.getElementById("move-online")) return;
      const app = document.getElementById("app") || document.querySelector("main"); if (!app) return;
      app.insertAdjacentHTML("afterbegin", `<div class="note" id="move-online" style="margin-bottom:16px"><b>Keep your progress safe.</b> Your account is saved only in this browser. <a href="login.html?mode=signup">Create your online account</a> with the same email (${PP.esc(u.email)}) to keep everything and sign in from any device.</div>`);
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(() => invite().catch(() => {}), 300)) : setTimeout(() => invite().catch(() => {}), 300);
  }

  if (PAY.showPricing && (PAY.enabled || !cloudOn)) {
    const add = () => { const nav = document.querySelector("#topbar .nav"); if (nav && !nav.querySelector('a[href="pricing.html"]')) nav.insertAdjacentHTML("beforeend", `<a href="pricing.html">Pricing</a>`); };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", add) : setTimeout(add, 0);
  }
})();
