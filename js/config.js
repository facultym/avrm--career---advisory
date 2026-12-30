/* ProvenPath — service connections.
   Leave a value as null to use the built-in fallback that runs in the browser.
   aiOutlineEndpoint: POST { course, syllabus } → { modules:[{title, lessons:[{title, skills:[]}]}], scenes:[{title, points, script}], quiz:[{q,o,a,e}], rubric:[] }
   (e.g. an API Gateway + Lambda calling Amazon Bedrock in ap-south-1). */
window.PP_CONFIG = {
  aiOutlineEndpoint: null,

  // ---------- Accounts and subscriptions (see docs/PAYMENTS.md) ----------
  // Fill these in once your Supabase project and Razorpay account are set up. While supabaseUrl is null,
  // accounts stay in the visitor's browser and the pricing page runs a demo checkout (no money moves).
  supabaseUrl: "https://ubklxiwyfzddstucbqgu.supabase.co",
  supabaseAnonKey: "sb_publishable_aFQFxw_Hd4LoorQHnFLr6g_5NTFwY4_", // publishable key: safe to publish
  supabaseJsUrl: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js",
  razorpayCheckoutUrl: "https://checkout.razorpay.com/v1/checkout.js",
  // false until a proper email service (custom SMTP) is set up in Supabase: hides "Forgot password?".
  emailReady: true,
  payments: {
    mode: "order",            // "order" = one payment for each month or year (renew by paying again); "subscription" = Razorpay renews automatically
    enabled: false,           // false = online accounts work, but nobody can pay yet: no prices, no checkout. Switch on with final prices and live keys.
    paywall: false,           // true = lessons after the first few need a subscription. Switch on only after a live test payment works.
    showPricing: false,       // true = show "Pricing" in the site menu
    homePrices: false,        // true = show the "What it costs" section on the home page even before payments open. It appears by itself when enabled is true.
    freeLessons: 3,           // lessons every learner can take before subscribing
    currency: "₹",
    // GST on the prices below: "included" = the price already contains GST, "added" = GST comes on top at checkout.
    // Invoices use the rate saved on invoices.html, so keep the two the same.
    gst: { rate: 18, mode: "added" },     // Dr, 26 Dec: GST is added on top of ₹499
    // With mode "order" the server charges ORDER_PRICE_MONTHLY / ORDER_PRICE_ANNUAL (default 58882 / 589882 paise, GST included): keep the prices below the same.
    // With mode "subscription" a Razorpay plan's amount must be the full total including GST, or checkout is refused.
    plans: [
      { id: "free", name: "Basic", price: 0, period: "", blurb: "Find where you fit.",
        features: ["Career-fit assessment and fit report", "Your personal plan", "First 3 lessons with quizzes"] },
      { id: "monthly", name: "Monthly", price: 499, period: "month", blurb: "Learn at your own pace.",
        features: ["Career-fit assessment and fit report", "Your personal plan", "All lessons in your plan and the catalogue", "Live doubts with the avatar tutor", "Certificates, resume and job matching", "No automatic renewal"] },
      { id: "annual", name: "Yearly", price: 4999, period: "year", blurb: "Best value for placement season.", badge: "Save about 17%",
        features: ["Everything in Monthly", "12 months for about the price of 10"] }
    ]
  },
  // Who can open The Wellspring: "account" = anyone with a ProvenPath account; "plan" = learners on a paid plan.
  // Students pay for the guidance, never for the outside material, which is only linked. Change to "plan" only once payments are on,
  // and reword "comes with your ProvenPath account" in js/about-wellspring.js at the same time.
  wellspring: { access: "account" },
  pdfjsUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs",
  pdfjsWorkerUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs"
};
