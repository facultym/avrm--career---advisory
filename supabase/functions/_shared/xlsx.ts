// Writes a one-sheet Excel file. The same format as xlsx() in js/reports.js, for use on the server.
// Text goes in as text cells, so nothing a student typed can run as a formula.
export type Cell = string | { count: number } | { day: string }; // day: "2026-12-31"

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc(b: Uint8Array): number { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }

function zip(files: Record<string, string>): Uint8Array {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], dir: Uint8Array[] = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = enc.encode(name), b = enc.encode(text), h = new DataView(new ArrayBuffer(26));
    [20, 0x800, 0, 0, 0x21].forEach((x, i) => h.setUint16(i * 2, x, true));
    h.setUint32(10, crc(b), true); h.setUint32(14, b.length, true); h.setUint32(18, b.length, true); h.setUint16(22, n.length, true);
    const head = new Uint8Array(h.buffer), c = new DataView(new ArrayBuffer(14));
    c.setUint32(10, at, true);
    parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), head, n, b);
    dir.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), head, new Uint8Array(c.buffer), n);
    at += 30 + n.length + b.length;
  }
  const size = dir.reduce((t, x) => t + x.length, 0), count = Object.keys(files).length, e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, count, true); e.setUint16(10, count, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  const all = [...parts, ...dir, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((t, x) => t + x.length, 0));
  let pos = 0;
  for (const x of all) { out.set(x, pos); pos += x.length; }
  return out;
}

// The first row is the heading.
export function xlsx(sheet: string, rows: Cell[][]): Uint8Array {
  // deno-lint-ignore no-control-regex
  const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const ns = "http://schemas.openxmlformats.org/", head = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  const col = (i: number) => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + i % 26);
  const cell = (v: Cell, r: number, c: number) => {
    const at = `r="${col(c)}${r + 1}"`;
    if (typeof v === "string") return v === "" ? "" : `<c ${at} t="inlineStr"${r ? "" : ` s="1"`}><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    return "day" in v ? `<c ${at} s="3"><v>${Date.parse(v.day) / 864e5 + 25569}</v></c>` : `<c ${at} s="2"><v>${v.count}</v></c>`;
  };
  const width = (c: number) => rows.reduce((w, r) => Math.max(w, Math.min(45, typeof r[c] === "string" ? (r[c] as string).length : 11)), 8) + 3;
  return zip({
    "[Content_Types].xml": `${head}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    "_rels/.rels": `${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${head}<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets><sheet name="${esc(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rIdS" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `${head}<styleSheet xmlns="${ns}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\-mmm\\-yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" numFmtId="1" applyNumberFormat="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml": `${head}<worksheet xmlns="${ns}spreadsheetml/2006/main"><cols>${rows[0].map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="${width(c)}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.map((r, k) => `<row r="${k + 1}">${r.map((v, c) => cell(v, k, c)).join("")}</row>`).join("")}</sheetData></worksheet>`,
  });
}
