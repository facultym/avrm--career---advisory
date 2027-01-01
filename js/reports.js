/* ProvenPath — the owner's accounts reports (reports.html). Loaded after invoice.js. Money is in paise.
   Reads the accounts workbook in the browser, works out the reports by the same rules as its Summary and GST
   sheets, and writes the accountant's Excel file. No real figures are in this file: it is public. */
(function () {
  const MONTHS = ["April", "May", "June", "July", "August", "September", "October", "November", "December", "January", "February", "March"];
  const LINES = ["Placements", "ProvenPath", "Advisory and training", "Other"];
  const monthsOf = fy => MONTHS.map((name, i) => ({ name, key: i < 9 ? `${fy}-${String(i + 4).padStart(2, "0")}` : `${fy + 1}-${String(i - 8).padStart(2, "0")}` }));

  // ---------- the reports ----------
  // d: { income, expenses, bank, invoices, reverseRate }. invoices are the website's own student invoices.
  function compute(d, fy, today) {
    const sum = (rows, f) => rows.reduce((t, r) => t + f(r), 0);
    const paidIn = n => sum(d.bank.filter(b => b.pays_for === n), b => b.money_in), paidOut = n => sum(d.bank.filter(b => b.pays_for === n), b => b.money_out);
    // The website issues a student invoice (PP/...) only after payment, so one is always paid.
    const income = d.income.map(r => {
      const total = r.taxable + r.cgst + r.sgst + r.igst + r.round_off, received = r.number.startsWith("PP/") ? total : paidIn(r.number), owed = total - r.tds - received;
      return { ...r, total, received, owed, late: owed > 0 && !!r.due && r.due < today ? Math.round((new Date(today) - new Date(r.due)) / 864e5) : 0 };
    }).concat(d.invoices.map(v => ({ number: v.number, date: v.issued_on, customer: v.buyer.name, gstin: v.buyer.gstin, line: "ProvenPath", what: "ProvenPath plan", sac: v.seller.sac, place: `${v.buyer.state_code}-${v.buyer.state}`,
      taxable: v.taxable, rate: Number(v.gst_rate), cgst: v.cgst, sgst: v.sgst, igst: v.igst, round_off: v.round_off, tds: 0, total: v.total, received: v.total, owed: 0, late: 0, website: true })));
    income.sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number));
    const expenses = d.expenses.map(r => {
      const gst = r.cgst + r.sgst + r.igst, total = r.taxable + gst, paid = paidOut(r.number);
      const reverse = r.reverse_charge === "Yes" || r.reverse_charge === "Check" ? Math.round(r.taxable * d.reverseRate / 100) : 0;
      // GST that can't be claimed back is part of the cost.
      const cost = r.taxable + (r.claim === "No" ? gst + (r.reverse_charge === "Yes" ? reverse : 0) : 0);
      return { ...r, total, paid, owed: total - paid, reverse, cost };
    }).sort((a, b) => a.date.localeCompare(b.date));

    let credit = 0;
    const months = monthsOf(fy).map(m => {
      const inc = income.filter(r => r.date.startsWith(m.key)), exp = expenses.filter(r => r.date.startsWith(m.key)), bank = d.bank.filter(r => r.date.startsWith(m.key));
      const x = { ...m, lines: LINES.map(l => sum(inc.filter(r => r.line === l), r => r.taxable)), income: sum(inc, r => r.taxable), costs: sum(exp, r => r.cost),
        moneyIn: sum(bank, b => b.money_in), moneyOut: sum(bank, b => b.money_out),
        partnerIn: sum(bank.filter(b => b.kind === "Partner puts in"), b => b.money_in), partnerOut: sum(bank.filter(b => b.kind === "Partner takes out"), b => b.money_out),
        cgst: sum(inc, r => r.cgst), sgst: sum(inc, r => r.sgst), igst: sum(inc, r => r.igst),
        claimable: sum(exp.filter(r => r.claim === "Yes"), r => r.cgst + r.sgst + r.igst), creditIn: credit,
        reverse: sum(exp.filter(r => r.reverse_charge === "Yes"), r => r.reverse), reverseCheck: sum(exp.filter(r => r.reverse_charge === "Check"), r => r.reverse),
        gstPaid: paidOut("GST " + m.key) };
      const net = x.cgst + x.sgst + x.igst - x.claimable - credit;
      x.profit = x.income - x.costs; credit = Math.max(0, -net); x.creditOut = credit; x.gstDue = Math.max(0, net) + x.reverse;
      return x;
    });
    const total = {};
    for (const k of ["income", "costs", "profit", "moneyIn", "moneyOut", "partnerIn", "partnerOut", "cgst", "sgst", "igst", "claimable", "reverse", "reverseCheck", "gstDue", "gstPaid"]) total[k] = sum(months, m => m[k]);
    total.lines = LINES.map((l, i) => sum(months, m => m.lines[i]));

    const owedToUs = income.filter(r => r.owed > 0), unpaidBills = expenses.filter(r => r.owed > 0);
    const byType = {}; expenses.forEach(r => { byType[r.type] = (byType[r.type] || 0) + r.cost; });
    const known = new Set([...income, ...expenses].map(r => r.number));
    const checks = [
      ...income.filter(r => !r.website && Math.abs(Math.round(r.taxable * r.rate / 100) - r.cgst - r.sgst - r.igst) > 100).map(r => `Invoice ${r.number}: the GST doesn't match its rate.`),
      ...d.bank.filter(b => (b.kind === "Customer payment" || b.kind === "Bill payment") && !known.has(b.pays_for)).map(b => `Payment on ${PP.invoices.day(b.date)} (${b.details || b.reference || "no details"}) doesn't match an invoice or bill.`)];
    return { fy, months, total, income, expenses, bank: d.bank, questions: d.questions || [], owedToUs, unpaidBills, checks,
      owed: sum(owedToUs, r => r.owed), late: sum(owedToUs.filter(r => r.late), r => r.owed), toPay: sum(unpaidBills, r => r.owed),
      byType: Object.entries(byType).sort((a, b) => b[1] - a[1]) };
  }

  // ---------- reading the workbook ----------
  // An .xlsx file is a zip of XML files. Read here, so that the accounts never pass through anyone else's code.
  async function unzip(buf) {
    const v = new DataView(buf), dec = new TextDecoder(), files = {};
    let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("This is not an Excel workbook (.xlsx).");
    for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) {
      const size = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
      const start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), data = buf.slice(start, start + size), method = v.getUint16(p + 10, true);
      files[dec.decode(new Uint8Array(buf, p + 46, n))] = async () => dec.decode(method ? await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer() : data);
      p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return files;
  }
  async function sheetsOf(buf) {
    const files = await unzip(buf), xml = async n => new DOMParser().parseFromString(await files[n](), "application/xml"), all = (x, t) => Array.from(x.getElementsByTagNameNS("*", t));
    if (!files["xl/workbook.xml"]) throw new Error("This is not an Excel workbook (.xlsx).");
    const text = x => all(x, "t").filter(t => t.parentNode.localName !== "rPh").map(t => t.textContent).join("");
    const shared = files["xl/sharedStrings.xml"] ? all(await xml("xl/sharedStrings.xml"), "si").map(text) : [];
    const rels = Object.fromEntries(all(await xml("xl/_rels/workbook.xml.rels"), "Relationship").map(r => [r.getAttribute("Id"), r.getAttribute("Target").replace(/^\/?(xl\/)?/, "xl/")]));
    const out = {};
    for (const s of all(await xml("xl/workbook.xml"), "sheet")) {
      const cells = out[s.getAttribute("name")] = {};
      all(await xml(rels[s.getAttribute("r:id")]), "c").forEach(c => {
        const t = c.getAttribute("t"), val = all(c, "v")[0], raw = val && val.textContent;
        const x = t === "inlineStr" ? text(c) : raw == null || raw === "" ? (all(c, "f").length ? undefined : null) : t === "s" ? shared[raw] : t === "str" || t === "e" || t === "d" ? raw : Number(raw);
        if (x !== null && x !== "") cells[c.getAttribute("r")] = x; // undefined marks a formula that Excel has not worked out
      });
    }
    return out;
  }
  // Which typed column becomes which field. Headings must match the workbook, so a changed one is noticed.
  const T = "text", D = "date", M = "money", P = "percent";
  const SHEETS = {
    Income: { key: "Invoice no.", cols: { "Invoice date": ["date", D, 1], "Invoice no.": ["number", T, 1], "Customer": ["customer", T, 1], "Customer GSTIN": ["gstin", T], "Income line": ["line", T, 1], "What for": ["what", T], "SAC": ["sac", T], "Before GST (₹)": ["taxable", M, 1], "GST rate": ["rate", P], "CGST (₹)": ["cgst", M], "SGST (₹)": ["sgst", M], "IGST (₹)": ["igst", M], "Round off (₹)": ["round_off", M], "Due date": ["due", D], "TDS deducted by customer (₹)": ["tds", M], "Taken from": ["source", T], "Notes": ["notes", T] } },
    Expenses: { key: "Bill or receipt no.", cols: { "Bill date": ["date", D, 1], "Bill or receipt no.": ["number", T, 1], "Supplier": ["supplier", T, 1], "Supplier GSTIN": ["gstin", T], "Type of cost": ["type", T, 1], "For": ["line", T], "What for": ["what", T], "Before GST (₹)": ["taxable", M, 1], "CGST (₹)": ["cgst", M], "SGST (₹)": ["sgst", M], "IGST (₹)": ["igst", M], "Reverse charge? (Yes / No / Check)": ["reverse_charge", T], "Claim GST back? (Yes / No / Check)": ["claim", T], "Taken from": ["source", T], "Notes": ["notes", T] } },
    Bank: { cols: { "Date": ["date", D, 1], "Account": ["account", T], "Details": ["details", T], "Kind": ["kind", T, 1], "Pays for (invoice or bill no.)": ["pays_for", T], "Money in (₹)": ["money_in", M], "Money out (₹)": ["money_out", M], "Bank reference": ["reference", T], "Taken from": ["source", T] } },
    "To confirm": { cols: { "Who": ["who", T], "Question": ["question", T, 1], "Why it matters": ["why", T], "Answer": ["answer", T] } }
  };
  function rowsOf(cells, name) {
    const { key, cols } = SHEETS[name];
    if (!cells) throw new Error(`The workbook has no sheet called "${name}".`);
    const split = Object.entries(cells).map(([ref, x]) => { const [, c, r] = ref.match(/^([A-Z]+)(\d+)$/); return [c, +r, x]; });
    const col = Object.fromEntries(split.filter(([, r]) => r === 4).map(([c, , x]) => [String(x).trim(), c]));
    for (const h in cols) if (!col[h]) throw new Error(`The ${name} sheet has no column headed "${h}" on row 4.`);
    const typed = new Set(Object.keys(cols).map(h => col[h])), out = [];
    for (const r of [...new Set(split.filter(([c, r]) => r > 4 && typed.has(c)).map(([, r]) => r))].sort((a, b) => a - b)) {
      const row = {}, bad = (h, why) => { throw new Error(`${name} sheet, cell ${col[h]}${r} (${h}): ${why}`); };
      for (const [h, [field, kind, need]] of Object.entries(cols)) {
        const ref = col[h] + r, x = cells[ref];
        if (ref in cells && x === undefined) bad(h, "open the workbook in Excel and save it once, so its sums are worked out.");
        if (x === undefined) { if (need) bad(h, "is empty."); row[field] = kind === M || kind === P ? 0 : null; continue; }
        if (kind === T) row[field] = String(x).trim() || null;
        else if (typeof x !== "number" || !isFinite(x)) bad(h, kind === D ? "is not a date." : "is not a number.");
        else row[field] = kind === D ? new Date(Date.UTC(1899, 11, 30) + Math.floor(x) * 864e5).toISOString().slice(0, 10) : kind === M ? Math.round(x * 100) : Math.round(x * 1e4) / 100;
      }
      out.push({ row: r, ...row });
    }
    const seen = new Set();
    if (key) for (const x of out) { if (seen.has(x.number)) throw new Error(`${name} sheet: number ${x.number} is used twice.`); seen.add(x.number); }
    return out;
  }
  const yearOf = date => +date.slice(0, 4) - (date.slice(5, 7) < "04" ? 1 : 0);
  async function readWorkbook(file) {
    const s = await sheetsOf(await file.arrayBuffer());
    const income = rowsOf(s.Income, "Income"), expenses = rowsOf(s.Expenses, "Expenses"), bank = rowsOf(s.Bank, "Bank");
    const all = [["Income", income], ["Expenses", expenses], ["Bank", bank]].flatMap(([n, rows]) => rows.map(r => [n, r]));
    if (!all.length) throw new Error("The workbook has no entries yet.");
    const fy = yearOf(all[0][1].date), other = all.find(([, r]) => yearOf(r.date) !== fy);
    if (other) throw new Error(`${other[0]} sheet, row ${other[1].row}: the date is in a different financial year from the rest.`);
    const rate = s.GST && s.GST.B4;
    if (typeof rate !== "number") throw new Error("The GST sheet has no reverse charge rate in cell B4.");
    const questions = s["To confirm"] ? rowsOf(s["To confirm"], "To confirm").filter(q => !q.answer).map(({ answer, ...q }) => q) : [];
    const tag = (rows, keep) => rows.map(({ row, ...r }) => ({ fy, ...(keep ? { row } : {}), ...r }));
    return { fy, reverse_rate: rate * 100, file_name: file.name, income: tag(income), expenses: tag(expenses), bank: tag(bank, true), questions: tag(questions, true) };
  }

  // ---------- writing the accountant's file ----------
  // Text goes in as text cells, so nothing a customer typed can run as a formula.
  function crc(b) { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }
  function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    for (const [name, text] of Object.entries(files)) {
      const n = enc.encode(name), b = enc.encode(text), h = new DataView(new ArrayBuffer(26));
      [20, 0x800, 0, 0, 0x21].forEach((x, i) => h.setUint16(i * 2, x, true)); h.setUint32(10, crc(b), true); h.setUint32(14, b.length, true); h.setUint32(18, b.length, true); h.setUint16(22, n.length, true);
      const c = new DataView(new ArrayBuffer(14)); c.setUint32(10, at, true);
      parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), h, n, b); dir.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), h, c, n);
      at += 30 + n.length + b.length;
    }
    const size = dir.reduce((t, x) => t + x.byteLength, 0), count = Object.keys(files).length, e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, count, true); e.setUint16(10, count, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  // sheets: { name: rows }. The first row is the heading. Numbers are rupees; { count } is a whole number and { day: "2026-12-31" } a date.
  function xlsx(sheets) {
    const x = s => PP.esc(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")), names = Object.keys(sheets), ns = "http://schemas.openxmlformats.org/", head = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
    const colName = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + i % 26);
    const shown = v => v && typeof v === "object" ? v.day || v.count : v ?? "";
    const cell = (v, r, c) => v == null || v === "" ? "" : typeof v === "object" ? `<c r="${colName(c)}${r + 1}" s="${v.day ? 4 : 3}"><v>${v.day ? Date.parse(v.day) / 864e5 + 25569 : v.count}</v></c>` : typeof v === "number" ? `<c r="${colName(c)}${r + 1}" s="${r ? 1 : 2}"><v>${v}</v></c>` : `<c r="${colName(c)}${r + 1}" t="inlineStr"${r ? "" : ` s="2"`}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    const files = {
      "[Content_Types].xml": `${head}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${names.map((n, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`,
      "_rels/.rels": `${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml": `${head}<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
      "xl/_rels/workbook.xml.rels": `${head}<Relationships xmlns="${ns}package/2006/relationships">${names.map((n, i) => `<Relationship Id="rId${i + 1}" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rIdS" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml": `${head}<styleSheet xmlns="${ns}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\-mmm\-yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf xfId="0"/><xf xfId="0" numFmtId="4" applyNumberFormat="1"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" numFmtId="1" applyNumberFormat="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
    };
    names.forEach((n, i) => { const rows = sheets[n]; files[`xl/worksheets/sheet${i + 1}.xml`] = `${head}<worksheet xmlns="${ns}spreadsheetml/2006/main"><cols>${rows[0].map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="${Math.min(45, Math.max(11, ...rows.map(r => String(shown(r[c])).length)) + 3)}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.map((r, k) => `<row r="${k + 1}">${r.map((v, c) => cell(v, k, c)).join("")}</row>`).join("")}</sheetData></worksheet>`; });
    return zip(files);
  }
  // R: from compute. key: "2026-12" for one month, or null for the whole year.
  function accountantFile(R, key) {
    const day = d => d ? PP.invoices.day(d) : "", r = p => p / 100, inKey = x => !key || x.date.startsWith(key), sel = R.months.filter(m => !key || m.key === key);
    const add = f => sel.reduce((t, m) => t + f(m), 0);
    return xlsx({
      Summary: [["AVRM Career Advisory", key ? `${sel[0].name} ${key.slice(0, 4)}` : `April ${R.fy} to March ${R.fy + 1}`], ...LINES.map((l, i) => [`Income: ${l}`, r(add(m => m.lines[i]))]),
        ["Total income before GST", r(add(m => m.income))], ["Costs", r(add(m => m.costs))], ["Profit before income tax", r(add(m => m.profit))],
        ["Partner put in", r(add(m => m.partnerIn))], ["Partner took out", r(add(m => m.partnerOut))],
        ["CGST charged", r(add(m => m.cgst))], ["SGST charged", r(add(m => m.sgst))], ["IGST charged", r(add(m => m.igst))], ["GST on bills, marked claimable", r(add(m => m.claimable))],
        ["GST credit brought in", r(sel[0].creditIn)], ["Reverse charge due", r(add(m => m.reverse))], ["Reverse charge still to confirm", r(add(m => m.reverseCheck))], ["Estimated GST to pay", r(add(m => m.gstDue))], ["GST paid", r(add(m => m.gstPaid))],
        ["Working estimate from the records so far, for the accountant to check"]],
      Sales: [["Invoice date", "Invoice no.", "Customer", "Customer GSTIN", "Place of supply", "Income line", "SAC", "Before GST", "GST rate %", "CGST", "SGST", "IGST", "Round off", "Total", "TDS", "Received", "Still owed", "Days past due"],
        ...R.income.filter(inKey).map(x => [day(x.date), x.number, x.customer, x.gstin, x.place, x.line, x.sac, r(x.taxable), Number(x.rate), r(x.cgst), r(x.sgst), r(x.igst), r(x.round_off), r(x.total), r(x.tds), r(x.received), r(x.owed), x.late ? String(x.late) : ""])],
      Bills: [["Bill date", "Bill no.", "Supplier", "Supplier GSTIN", "Type of cost", "For", "What for", "Before GST", "CGST", "SGST", "IGST", "Total", "Cost counted", "Reverse charge?", "Reverse charge GST", "Claim GST back?", "Paid", "Still to pay", "Notes"],
        ...R.expenses.filter(inKey).map(x => [day(x.date), x.number, x.supplier, x.gstin, x.type, x.line, x.what, r(x.taxable), r(x.cgst), r(x.sgst), r(x.igst), r(x.total), r(x.cost), x.reverse_charge, r(x.reverse), x.claim, r(x.paid), r(x.owed), x.notes])],
      Bank: [["Date", "Account", "Details", "Kind", "Pays for", "Money in", "Money out", "Reference"], ...R.bank.filter(inKey).map(x => [day(x.date), x.account, x.details, x.kind, x.pays_for, r(x.money_in), r(x.money_out), x.reference])],
      "To confirm": [["Who", "Question", "Why it matters"], ...R.questions.map(q => [q.who, q.question, q.why])]
    });
  }

  // ---------- made-up figures, shown while the private database is not connected ----------
  function sample() {
    const inc = (date, number, customer, line, taxable, home, due) => ({ date, number, customer, gstin: null, line, what: "", sac: line === "Placements" ? "998512" : "999293", taxable, rate: 18, cgst: home ? taxable * .09 : 0, sgst: home ? taxable * .09 : 0, igst: home ? 0 : taxable * .18, round_off: 0, due, tds: 0 });
    const exp = (date, number, supplier, type, taxable, gst, reverse_charge, claim) => ({ date, number, supplier, gstin: null, type, line: "General", what: "", taxable, cgst: gst / 2, sgst: gst / 2, igst: 0, reverse_charge, claim, notes: "" });
    const bank = (date, kind, pays_for, money_in, money_out) => ({ date, account: "Sample Bank", details: "", kind, pays_for, money_in, money_out, reference: "" });
    return { fy: 2026, reverseRate: 18, invoices: [],
      income: [inc("2026-09-10", "SAMPLE-1", "Sample Company A", "Placements", 4000000, true, "2026-10-10"), inc("2026-10-05", "SAMPLE-2", "Sample Company B", "Placements", 6000000, false, "2026-11-04"), inc("2026-11-12", "SAMPLE-3", "Sample College", "Advisory and training", 2500000, true, "2027-01-12")],
      expenses: [exp("2026-09-15", "BILL-1", "Sample Printer", "Marketing", 500000, 90000, "No", "Yes"), exp("2026-10-20", "BILL-2", "Sample Software", "Software and website", 200000, 0, "Yes", "Check"), exp("2026-11-25", "BILL-3", "Sample Studio", "Course production", 1500000, 270000, "No", "Yes")],
      bank: [bank("2026-10-08", "Customer payment", "SAMPLE-1", 4720000, 0), bank("2026-09-16", "Bill payment", "BILL-1", 0, 590000), bank("2026-10-18", "GST payment", "GST 2026-09", 0, 630000), bank("2026-10-21", "Bill payment", "BILL-2", 0, 200000)] };
  }

  PP.reports = { xlsx, LINES, compute, readWorkbook, accountantFile, sample, yearOf, monthsOf };
})();
