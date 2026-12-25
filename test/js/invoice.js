/* ProvenPath — GST invoices: sums, the printed invoice, and reading them back.
   Loaded after cloud.js on pricing, account, invoice and invoices pages. Money is in paise throughout.
   Real invoices are made on the server (issue_invoice in supabase/migrations/0002_gst_invoices.sql).
   The browser makes only samples, while online payments are not switched on. */
(function () {
  const B = PP.billing, esc = PP.esc;
  const GST = B.config.gst || { rate: 18, mode: "included" };
  // GST state codes. Same list as gst_states in the database.
  const STATES = { "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh" };

  // ---------- sums ----------
  const rupees = p => "₹" + (p / 100).toLocaleString("en-IN", { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });
  // What the learner pays for a plan, GST included.
  const totalFor = plan => Math.round(plan.price * 100 * (GST.mode === "added" ? 1 + GST.rate / 100 : 1));
  // Splits a total that contains GST, the same way as issue_invoice in the database.
  function split(total, rate, sameState) {
    const taxable = Math.round(total * 100 / (100 + rate));
    const cgst = sameState ? Math.round(taxable * rate / 200) : 0, igst = sameState ? 0 : Math.round(taxable * rate / 100);
    return { taxable, cgst, sgst: cgst, igst, round_off: total - taxable - 2 * cgst - igst, total };
  }
  function words(paise) {
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const two = n => n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? "-" + ones[n % 10] : "");
    const say = n => {
      const out = [];
      for (const [size, name] of [[1e7, "Crore"], [1e5, "Lakh"], [1e3, "Thousand"], [100, "Hundred"]]) if (n >= size) { out.push(say(Math.floor(n / size)), name); n %= size; }
      if (n) out.push((out.length ? "and " : "") + two(n));
      return out.join(" ");
    };
    const r = Math.floor(paise / 100), p = paise % 100;
    return `Rupees ${r ? say(r) : "Zero"}${p ? ` and ${two(p)} Paise` : ""} only.`;
  }

  // ---------- the invoice, laid out like AVRM's own tax invoice ----------
  const IST = "Asia/Kolkata";
  const day = d => new Date(d).toLocaleDateString("en-GB", { timeZone: IST, day: "2-digit", month: "2-digit", year: "numeric" });
  const lines = s => esc(s).replace(/\n/g, "<br>");
  const money = p => "₹ " + (p < 0 ? "− " : "") + (Math.abs(p) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 });
  function html(v) {
    const s = v.seller, b = v.buyer, plan = B.planById(v.plan), half = v.gst_rate / 2;
    const rows = [["Subtotal", v.taxable], ...(v.igst ? [[`IGST (${v.gst_rate} %)`, v.igst]] : [[`CGST (${half} %)`, v.cgst], [`SGST (${half} %)`, v.sgst]]), ...(v.round_off ? [["Round Off", v.round_off]] : [])];
    const contact = [s.phone && "Tel: " + s.phone, "Email: " + s.email].filter(Boolean).map(esc).join(" &nbsp;|&nbsp; ");
    return `<article class="inv${v.sample ? " inv-sample" : ""}" data-plain>
      <header class="inv-top"><img src="assets/avrm-logo.png" alt="AVRM Career Advisory">
        <div><b class="inv-name">${esc(s.legal_name)}</b>${s.tagline ? `<i>${esc(s.tagline)}</i>` : ""}
          <span>${lines(s.address)}</span><span>${contact}</span><b>GSTIN: ${esc(s.gstin)}${s.pan ? ` | PAN: ${esc(s.pan)}` : ""}</b></div></header>
      <h1>TAX INVOICE</h1>
      <div class="inv-two">
        <section><h2>BILL TO</h2><div><b class="inv-buyer">${esc(b.name)}</b>${b.address ? `<span>${lines(b.address)}</span>` : ""}
          <span>${esc(b.state)} (State Code ${esc(b.state_code)})</span>${b.email ? `<span>Email: ${esc(b.email)}</span>` : ""}${b.gstin ? `<span>GSTIN: ${esc(b.gstin)}</span>` : ""}</div></section>
        <section><h2>INVOICE DETAILS</h2><div>
          <span><b>Invoice No.:</b> ${esc(v.number)}</span><span><b>Invoice Date:</b> ${day(v.issued_on)}</span>
          <span><b>Place of Supply:</b> ${esc(b.state)} (${esc(b.state_code)})</span><span><b>Reverse Charge:</b> No</span>
          <span><b>Payment Status:</b> ${v.sample ? "Sample, nothing paid" : "Paid"}</span></div></section></div>
      <h3>BILLING DETAILS</h3>
      <div class="inv-scroll"><table>
        <thead><tr><th></th><th colspan="2">Nature of Service: ${esc(s.service_name)}</th><th>SAC Code: ${esc(s.sac)}</th></tr>
          <tr><th>Sr. No.</th><th>Programme</th><th>Period</th><th>Amount (₹)</th></tr></thead>
        <tbody><tr><td>1</td><td>ProvenPath, ${esc(plan ? plan.name : v.plan)} plan</td><td>${v.period_start && v.period_end ? `${day(v.period_start)} to ${day(v.period_end)}` : ""}</td><td>${money(v.taxable)}</td></tr>
          ${rows.map(([k, n]) => `<tr><td></td><td></td><th>${k}</th><td>${money(n)}</td></tr>`).join("")}
          <tr class="inv-total"><td></td><td></td><th>TOTAL ${v.sample ? "" : "PAID"}</th><td>${money(v.total)}</td></tr></tbody></table></div>
      <p><b>Amount in Words:</b> <i>${words(v.total)}</i></p>
      <h3>PAYMENT DETAILS</h3>
      <p>${v.sample ? "Sample only. No payment was taken." : `<b>Received on:</b> ${day(v.paid_at)}<br><b>Paid through:</b> Razorpay<br><b>Payment Reference:</b> ${esc(v.payment_id)}`}</p>
      <h3>TERMS &amp; CONDITIONS</h3>
      <ol><li>This invoice has been paid in full. No further payment is due.</li>
        <li>GST is charged as applicable under the CGST/SGST/IGST framework based on place of supply.</li>
        <li>We hereby declare that the information contained in this invoice is correct to the best of our knowledge and belief.</li>
        <li>For any queries, please contact ${esc(s.email)} and quote the invoice number.</li></ol>
      <div class="inv-sign"><b>For ${esc(s.legal_name)}</b><span>Authorised Signatory</span>${s.signatory ? `<i>${esc(s.signatory)}</i>` : ""}</div>
      <footer>${esc(s.legal_name)} &nbsp;|&nbsp; ${esc(s.email)} &nbsp;|&nbsp; This is a computer-generated invoice.</footer>
    </article>`;
  }

  // ---------- billing details and invoices of the signed-in learner ----------
  const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const userId = async c => {
    const { data } = await c.auth.getUser(); // empty when this browser's sign-in is older than the online accounts, or has expired
    if (!data.user) throw new Error("Please sign out and sign in again to continue.");
    return data.user.id;
  };
  async function details() {
    if (!B.cloudOn) return PP.currentUser().billing || null;
    const c = await B.sb(); return must(await c.from("billing_details").select("name,address,state_code,gstin").eq("user_id", await userId(c)).maybeSingle());
  }
  async function saveDetails(d) {
    const x = { name: d.name.trim(), address: d.address.trim(), state_code: d.state_code, gstin: d.gstin.trim().toUpperCase() || null };
    if (!x.name || !STATES[x.state_code]) throw new Error("Please fill in the name and state for your invoice.");
    if (x.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(x.gstin)) throw new Error("That GSTIN doesn't look right. It has 15 letters and digits. Leave it empty if you don't have one.");
    if (x.gstin && x.gstin.slice(0, 2) !== x.state_code) throw new Error("The GSTIN belongs to a different state from the one you chose.");
    if (x.gstin && !x.address) throw new Error("Please add the address registered with your GSTIN.");
    if (!B.cloudOn) { const u = PP.currentUser(); u.billing = x; PP.saveUser(u); return; }
    const c = await B.sb();
    const { error } = await c.from("billing_details").upsert({ user_id: await userId(c), ...x, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.code === "23514" ? "That GSTIN is not valid. Please check it, or leave it empty." : error.message);
  }
  async function mine() {
    if (!B.cloudOn) return PP.currentUser().sampleInvoices || [];
    const c = await B.sb(); // an admin can read every invoice, so ask for this account's only
    return must(await c.from("invoices").select("id,number,issued_on,total,payment_id").eq("user_id", await userId(c)).order("created_at", { ascending: false }));
  }
  // This account's payments, newest first, each with its invoice once made. Demo mode has none.
  async function myPayments() {
    if (!B.cloudOn) return [];
    const c = await B.sb();
    return must(await c.from("payments").select("id,plan,amount,paid_at,period_end,invoices!left(id,number)").eq("user_id", await userId(c)).order("paid_at", { ascending: false }));
  }
  async function byId(id) {
    if (!B.cloudOn) return (PP.currentUser().sampleInvoices || []).find(v => v.id === id) || null;
    const c = await B.sb(); return must(await c.from("invoices").select("*").eq("id", id).maybeSingle());
  }

  // ---------- samples, while payments are not switched on ----------
  const SAMPLE_SELLER = { legal_name: "AVRM Career Advisory", tagline: "Career Outcomes & Corporate Relations Advisory", address: "Registered address appears here", phone: "", email: "handhold@provenpath.co.in", gstin: "NOT A REAL INVOICE", pan: "", signatory: "", service_name: "Online Career Training and Coaching", sac: "999293", state_code: "29" };
  function sample(plan, buyer, n = 1) {
    const now = new Date(), end = new Date(now);
    if (plan.period === "year") end.setFullYear(end.getFullYear() + 1); else end.setMonth(end.getMonth() + 1);
    return { id: "sample" + n, sample: true, number: "SAMPLE/" + String(n).padStart(4, "0"), issued_on: now.toISOString(), paid_at: now.toISOString(), payment_id: "", plan: plan.id,
      period_start: now.toISOString(), period_end: end.toISOString(), seller: SAMPLE_SELLER, buyer: { ...buyer, state: STATES[buyer.state_code] }, gst_rate: GST.rate,
      ...split(totalFor(plan), GST.rate, buyer.state_code === SAMPLE_SELLER.state_code) };
  }
  function addSample(u, plan) { // the caller saves the user
    const list = u.sampleInvoices ||= [];
    list.unshift(sample(plan, { name: u.name, address: "", state_code: SAMPLE_SELLER.state_code, ...u.billing, email: u.email }, list.length + 1));
  }

  PP.invoices = { GST, STATES, rupees, totalFor, split, words, html, day, must, details, saveDetails, mine, myPayments, byId, sample, addSample };
})();
