import { deflateRawSync, inflateRawSync } from "node:zlib";

export type Cell = string | number | boolean | null;

function xml(value: unknown): string {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function colName(index: number): string {
  let n = index + 1, out = "";
  while (n) { const r = (n - 1) % 26; out = String.fromCharCode(65 + r) + out; n = Math.floor((n - 1) / 26); }
  return out;
}
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; }
  return table;
})();
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zip(files: Record<string, string>): Uint8Array {
  const locals: Buffer[] = [], centrals: Buffer[] = [];
  let offset = 0;
  for (const [name, value] of Object.entries(files)) {
    const filename = Buffer.from(name), raw = Buffer.from(value, "utf8"), compressed = deflateRawSync(raw), crc = crc32(raw);
    const local = Buffer.alloc(30 + filename.length);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0, 6); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(compressed.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(filename.length, 26); filename.copy(local, 30);
    locals.push(local, compressed);
    const central = Buffer.alloc(46 + filename.length);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0, 8); central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(compressed.length, 20); central.writeUInt32LE(raw.length, 24); central.writeUInt16LE(filename.length, 28);
    central.writeUInt32LE(offset, 42); filename.copy(central, 46); centrals.push(central);
    offset += local.length + compressed.length;
  }
  const centralBytes = Buffer.concat(centrals), localBytes = Buffer.concat(locals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(centrals.length, 8); end.writeUInt16LE(centrals.length, 10);
  end.writeUInt32LE(centralBytes.length, 12); end.writeUInt32LE(localBytes.length, 16);
  return Buffer.concat([localBytes, centralBytes, end]);
}
function unzip(input: Uint8Array): Map<string, string> {
  const b = Buffer.from(input); let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (b.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("ملف Excel غير صالح.");
  const count = b.readUInt16LE(eocd + 10), start = b.readUInt32LE(eocd + 16), out = new Map<string, string>(); let p = start, totalUncompressed = 0;
  if (count > 100) throw new Error("ملف Excel يحتوي على عدد ملفات داخلي غير مسموح.");
  for (let i = 0; i < count; i++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error("بنية ملف Excel غير مدعومة.");
    const method = b.readUInt16LE(p + 10), size = b.readUInt32LE(p + 20), nameLen = b.readUInt16LE(p + 28), extraLen = b.readUInt16LE(p + 30), commentLen = b.readUInt16LE(p + 32), localOffset = b.readUInt32LE(p + 42);
    const name = b.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    const localName = b.readUInt16LE(localOffset + 26), localExtra = b.readUInt16LE(localOffset + 28), dataStart = localOffset + 30 + localName + localExtra;
    const packed = b.subarray(dataStart, dataStart + size);
    totalUncompressed += b.readUInt32LE(p + 24);
    if (totalUncompressed > 20 * 1024 * 1024) throw new Error("محتوى ملف Excel بعد فك الضغط أكبر من الحد المسموح.");
    if (/vbaProject\.bin|externalLinks/i.test(name)) throw new Error("ملفات Excel التي تحتوي على ماكرو أو روابط خارجية غير مسموحة.");
    if (name.startsWith("xl/") && (name.endsWith(".xml") || name.endsWith(".rels"))) {
      if (method !== 0 && method !== 8) throw new Error("طريقة ضغط ملف Excel غير مدعومة.");
      out.set(name, (method === 8 ? inflateRawSync(packed) : packed).toString("utf8"));
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}
function columnIndex(ref: string): number {
  const letters = ref.replace(/[0-9]/g, ""); let n = 0;
  for (const c of letters) n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}
function unescapeXml(s: string): string {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
export function createXlsx(headers: string[], rows: Cell[][], sheetName = "Data"): Uint8Array {
  const all = [headers, ...rows], rowXml = all.map((row, ri) => {
    const cells = row.map((v, ci) => {
      const ref = colName(ci) + (ri + 1);
      if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
      if (typeof v === "boolean") return `<c r="${ref}" t="b"><v>${v ? 1 : 0}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    }).join("");
    return `<row r="${ri + 1}">${cells}</row>`;
  }).join("");
  const safeSheet = sheetName.replace(/[\\/*?:\[\]]/g, "").slice(0, 31) || "Data";
  return zip({
    "[Content_Types].xml": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    "_rels/.rels": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(safeSheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    "xl/worksheets/sheet1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowXml}</sheetData></worksheet>`
  });
}
export function parseXlsx(input: Uint8Array): string[][] {
  if (input.byteLength > 5 * 1024 * 1024) throw new Error("حجم الملف أكبر من 5 ميجابايت.");
  const files = unzip(input), sheet = files.get("xl/worksheets/sheet1.xml");
  if (!sheet) throw new Error("الملف لا يحتوي على ورقة العمل الأولى المطلوبة.");
  const sharedXml = files.get("xl/sharedStrings.xml") ?? "";
  const shared = [...sharedXml.matchAll(/<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g)].map(m => [...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(x => unescapeXml(x[1])).join(""));
  const rows: string[][] = [];
  for (const rm of sheet.matchAll(/<row(?:\s[^>]*)?>([\s\S]*?)<\/row>/g)) {
    const row: string[] = [];
    for (const cm of rm[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
      const ref = cm[1].match(/\br="([^"]+)"/)?.[1] ?? "A1", idx = columnIndex(ref), body = cm[2], type = cm[1].match(/\bt="([^"]+)"/)?.[1];
      if (/<f(?:\s|>)/i.test(body)) throw new Error("لا يُسمح باستيراد خلايا تحتوي على معادلات Excel.");
      let value = "";
      if (type === "inlineStr") value = [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(x => unescapeXml(x[1])).join("");
      else { const raw = body.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? ""; value = type === "s" ? (shared[Number(raw)] ?? "") : unescapeXml(raw); }
      row[idx] = value;
    }
    rows.push(row.map(v => v ?? ""));
  }
  if (!rows.length) throw new Error("ملف Excel فارغ.");
  return rows;
}

export function toXlsxArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
