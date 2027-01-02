/* EverySite One: สร้างสไลด์รายละเอียดบูธ (PowerPoint และ PDF) และโปสเตอร์จากข้อมูลงาน โหลดเมื่อกดใช้เท่านั้น
หน้า 1-7 วาดจากข้อมูลงาน หน้าที่เหลือเหมือนกันทุกงาน ดึงจากไฟล์ PDF ต้นแบบใน Google Drive ผ่านสิทธิ์แอดมิน ไม่เก็บไว้บนเว็บ */
(() => {
  const W = 1672, H = 941, NV = "#002060", RD = "#e11212", BL = "#1257c4", BK = "#101828", FR = { x: 194, y: 184, w: 1314, h: 604 };
  const img = {}, load = (u) => img[u] || (img[u] = new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => { delete img[u]; no(new Error("โหลดรูปไม่สำเร็จ " + String(u).slice(0, 60))); }; i.src = u; }));
  let fonts; const font = () => fonts || (fonts = Promise.all([["thai", 500], ["thai", 700], ["latin", 500], ["latin", 700], ["latin", 800]].map(([s, w]) => { const f = new FontFace("PromptDeck", `url(vendor/prompt-${s}-${w}-${w === 800 ? "italic" : "normal"}.woff2)`, { weight: String(w), style: w === 800 ? "italic" : "normal", unicodeRange: s === "thai" ? "U+0E01-0E5B,U+200C-200D,U+25CC" : "U+0000-00FF,U+2000-206F,U+2190-21FF" }); return f.load().then((x) => document.fonts.add(x)); })).catch((e) => { fonts = null; throw e; }));
  const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const bytes = async (c, t, q) => new Uint8Array(await (await new Promise((r) => c.toBlob(r, t || "image/jpeg", q || .86))).arrayBuffer());
  const ft = (s, o) => `${o.it ? "italic 800" : o.b === 0 ? 500 : 700} ${s}px PromptDeck, "Noto Sans Thai", sans-serif`;
  const words = (t) => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(t)].map((x) => x.segment) : t.split(/(\s+)/);
  /* ตัดบรรทัดและลดขนาดตัวอักษรให้พอดีกล่อง ใช้ผลเดียวกันทั้ง PDF และ PowerPoint */
  function fit(g, o) {
    const min = o.min || 15; let s = o.s, L;
    for (;; s -= 1) {
      g.font = ft(s, o); L = [];
      const wd = (x) => g.measureText(x).width; (o.alt && s < o.s * .8 ? o.alt : String(o.t)).split("\n").forEach((p) => { let l = ""; (wd(p) <= o.w ? [p] : p.split(/(?<=\s)/).flatMap((x) => wd(x) > o.w ? words(x) : [x])).forEach((w) => { if (l && wd((l + w).trim()) > o.w) { L.push(l.trim()); l = w; } else l += w; }); L.push(l.trim()); });
      if (s <= min || (L.length * s * (o.lh || 1.32) <= o.h && L.every((l) => g.measureText(l).width <= o.w) && (o.max ? L.length <= o.max + (o.alt && s < o.s * .8 ? 1 : 0) : 1))) break;
    }
    o.fs = s; o.L = L; return o;
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const inBox = (i, b) => { const k = Math.min(b.w / i.width, b.h / i.height), w = i.width * k, h = i.height * k; return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }; };
  async function paint(g, p) {
    if (p.bg) g.drawImage(await load(p.bg), 0, 0, W, H); else { g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); }
    for (const o of p.it || []) {
      if (o.k === "r") { rr(g, o.x, o.y, o.w, o.h, o.r || 0); if (o.f) { g.fillStyle = o.f; g.fill(); } if (o.ln) { g.strokeStyle = o.ln; g.lineWidth = o.lw || 2; g.stroke(); } }
      else if (o.k === "i") { const i = await load(o.u); Object.assign(o, o.fill ? {} : inBox(i, o)); g.drawImage(i, o.x, o.y, o.w, o.h); }
      else { fit(g, o); const lh = o.fs * (o.lh || 1.32), y0 = o.va === "t" ? o.y : o.y + (o.h - o.L.length * lh) / 2; g.fillStyle = o.c || NV; g.textAlign = o.a || "center"; g.textBaseline = "middle"; o.L.forEach((l, n) => g.fillText(l, o.a === "left" ? o.x : o.x + o.w / 2, y0 + lh * (n + .48))); }
    }
  }
  /* แบบที่แอดมินปรับเอง: c = สี, bg = พื้นหลัง, rules/lug = เงื่อนไข, bags = ถุงผ้า, pos = ตำแหน่งกล่อง {x,y,w,h,k} k = ขนาดตัวอักษรเทียบของเดิม */
  const HOT = ["#e11212", "#e0101c", "#d3141d"], tint = (c, S) => !S.c || !c ? c : HOT.includes(c) ? S.c.hot || c : c === BL ? S.c.blue || c : c === NV ? S.c.navy || c : c;
  function dress(P, S) {
    P.forEach((p) => {
      p.blocks = {}; if (S.bg && S.bg[p.id]) p.bg = S.bg[p.id];
      (p.it || []).forEach((o) => {
        o.c = tint(o.c, S); const g = o.g && p.grp[o.g], key = o.g || o.key; if (!key) return; const d = g || { x: o.x, y: o.y, w: o.w, h: o.h }, q = (S.pos || {})[key], b = p.blocks[key] = { ...d, k: 1, ...(q || {}) }; p.def = p.def || {}; p.def[key] = d; if (!q) return;
        if (g) { const k = b.w / d.w; b.h = d.h * k; Object.assign(o, { x: b.x + (o.x - d.x) * k, y: b.y + (o.y - d.y) * k, w: o.w * k, h: o.h * k }); if (o.s) { o.s *= k; o.min = (o.min || 15) * k; } if (o.r) o.r *= k; if (o.lw) o.lw *= k; }
        else { Object.assign(o, { x: b.x, y: b.y, w: b.w, h: b.h }); if (o.s) o.s *= b.k; }
      });
    }); return P;
  }
  const nf = (n) => Number(n || 0).toLocaleString("en-US");
  /* ขั้นของรางวัล: [{min, name, qty, pic}] ช่วงบนของแต่ละขั้นคือขั้นถัดไปลบหนึ่ง */
  const span = (T, n) => T[n + 1] ? `${nf(T[n].min)} – ${nf(T[n + 1].min - 1)} บาท` : `${nf(T[n].min)} บาทขึ้นไป`;
  const RULES = ["สิทธิพิเศษนี้เฉพาะชำระเบี้ยปีแรกภายในงานเท่านั้น", "สิทธิพิเศษนี้เฉพาะแบบประกันที่บริษัทกำหนดเท่านั้น", "หากจำนวนสิทธิ์คงเหลือ จะพิจารณาจากเคสที่ติดตามปิดการขายภายใน 15 วันหลังงาน โดยต้องมีรายชื่อของผู้มุ่งหวังในวันงาน และเรียงตามลำดับการส่งเคสจนกว่าจะเต็มจำนวนสิทธิ์", "สงวนสิทธิ์สำหรับลูกค้าเท่านั้น ตัวแทนฝ่ายขายไม่สามารถซื้อเพื่อรับสิทธิ์ด้วยตนเองได้", "ของรางวัลอาจมีการเปลี่ยนแปลงตามสิทธิ์และเงื่อนไขของบริษัท", "การพิจารณาและการตัดสินของบริษัทฯ ถือเป็นที่สิ้นสุด"];
  const LUG = ["ชำระเบี้ยประกันปีแรก (เบี้ยเครดิต) ตั้งแต่ 100,000 บาทขึ้นไป ภายในงาน **แบบประกันตามที่บริษัทกำหนด**", "เรียงตามลำดับการชำระเบี้ยปีแรก ภายในวันงาน", "กรมธรรม์ต้องพ้นระยะเวลา Free Look Period แล้วเท่านั้น", RULES[2], RULES[3], RULES[5]];
  const num = (l) => l.map((x, i) => `${i + 1}. ${x}`).join("\n");
  const t = (x, y, w, h, s, c, tx, o) => ({ k: "t", x, y, w, h, s, c, t: tx, ...o });
  function promo(d0, S) {
    const d = d0.tiers.length ? d0 : { ...d0, tiers: [{ min: 20000, name: "TBC" }, { min: 50000, name: "TBC" }] }, big = d.tiers.find((x) => x.min === 100000 && /ล้อลาก/.test(x.name) && (x.qty || 4) === 4), T = d.tiers.filter((x) => x !== big), all = [...d.tiers].sort((a, b) => a.min - b.min), bag = S.bags || {}, bn = bag.n === undefined ? 50 : bag.n, n = T.length + (bn ? 1 : 0), gap = 26, w = (1492 - gap * (n - 1)) / n, it = [];
    T.forEach((x, i) => {
      const X = 90 + i * (w + gap), m = all.indexOf(x), nx = all[m + 1]; it.push({ k: "r", x: X, y: 142, w, h: 506, r: 26, f: "#ffffff", ln: "#2f6fd6", lw: 3 }, { k: "r", x: X + 18, y: 160, w: 62, h: 62, r: 14, f: "#0b3fb0" }, t(X + 18, 160, 62, 62, 40, "#ffffff", String(i + 1)), { k: "i", u: x.pic || "deck/tbc.jpg", x: X + 60, y: 168, w: w - 90, h: 236 });
      it.push(t(X + 14, 414, w - 28, 46, 31, RD, "ชำระเบี้ย"), t(X + 14, 460, w - 28, 50, 34, BK, nx ? `${nf(x.min)} – ${nf(nx.min - 1)} บาท` : `${nf(x.min)} บาทขึ้นไป`, { max: 1 }), t(X + 14, 510, w - 28, 76, 31, BL, `รับ ${x.name}`, { max: 2, lh: 1.2 }), t(X + 14, 588, w - 28, 46, 29, RD, `(จำกัด ${x.qty || 10} ชิ้น / ฝ่าย)`, { max: 1 }));
    });
    const X = 90 + (n - 1) * (w + gap); if (bn) it.push({ k: "r", x: X, y: 142, w, h: 506, r: 26, f: "#ffffff", ln: "#2f6fd6", lw: 3 }, { k: "r", x: X + 18, y: 160, w: 62, h: 62, r: 14, f: "#0b3fb0" }, t(X + 18, 160, 62, 62, 40, "#ffffff", String(n)), { k: "i", u: bag.pic || "deck/bag.jpg", x: X + 60, y: 168, w: w - 90, h: 218 });
    if (bn) it.push(t(X + 14, 396, w - 28, 46, 29, BK, "ของที่ระลึกสำหรับผู้ทำแบบสอบถาม", { max: 1 }), t(X + 14, 442, w - 28, 50, 32, BL, "รับ " + (bag.name || "ถุงผ้าสปันบอนด์"), { max: 1 }), t(X + 14, 492, w - 28, 46, 30, RD, `(จำกัด ${bn} ชิ้น / ฝ่าย)`, { max: 1 }), t(X + 14, 542, w - 28, 44, 24, BK, "ต้องมีแบบสอบถามครบตามจำนวนที่แจก", { b: 0, max: 1 }), t(X + 14, 584, w - 28, 44, 24, RD, `เช่น แจก ${bn} ชิ้น ต้องมี ${bn} รายชื่อ`, { b: 0, max: 1 }));
    it.forEach((o) => { o.g = "promo.cards"; }); const m0 = it.length; it.push({ k: "r", x: 90, y: 666, w: 1492, h: 246, r: 22, f: "#ffffff", ln: "#bcd3f5", lw: 2 }, t(120, 676, 600, 40, 25, NV, "เงื่อนไขการรับสิทธิ์โปรโมชั่น", { a: "left" }), t(120, 718, big ? 1190 : 1430, 184, 19, BK, num(S.rules || RULES), { a: "left", b: 0, lh: 1.42, va: "t", min: 11 }));
    if (big) it.push({ k: "i", u: "deck/t1.png", x: 1332, y: 760, w: 300, h: 158 }); it.slice(m0).forEach((o) => { o.g = "promo.rules"; });
    /* หน้ากระเป๋าเดินทางมีเงื่อนไขอยู่ในรูป ถ้าแก้ข้อความ ให้วางกล่องใหม่ทับ */
    const L2 = S.lug && S.lug.join() !== LUG.join() ? [{ k: "r", x: 22, y: 704, w: 790, h: 226, r: 18, f: "#f7fbff" }, t(44, 712, 740, 36, 22, NV, "เงื่อนไขการรับสิทธิ์กระเป๋าเดินทาง", { a: "left" }), t(44, 750, 748, 174, 17, BK, num(S.lug), { a: "left", b: 0, va: "t", lh: 1.36, min: 10 })] : [];
    return [{ id: "promo", bg: "deck/promo.jpg", it, grp: { "promo.cards": { x: 90, y: 142, w: 1492, h: 506 }, "promo.rules": { x: 90, y: 666, w: 1492, h: 246 } } }, ...(big ? [{ id: "lug", bg: "deck/lug.jpg", it: S.bg && S.bg.lug ? [] : L2 }] : [])];
  }
  function build(d, tpl, S = {}) {
    const gu = d.per ? `${nf(d.per)} บาท/วัน\n${d.days} วัน = ${nf(d.guar)} บาท` : "ไม่มีเงินการันตี", yr = String(d.year), dt = `วันที่ ${d.span} (${d.days} วัน)`, da = { max: 1, alt: `วันที่ ${d.span}\n(${d.days} วัน)` }, P = [];
    P.push({ id: "cover", bg: "deck/cover.jpg", it: [t(836, 462, 460, 160, 158, "#e0101c", yr, { it: 1, lh: 1, key: "cover.year" })] });
    P.push({ id: "info", bg: "deck/info.jpg", it: [t(892, 184, 594, 120, 40, RD, dt, { ...da, key: "info.date" }), t(892, 339, 594, 108, 36, RD, d.area || "รอข้อมูลจากศูนย์การค้า", { max: 3, lh: 1.26, key: "info.area" }), t(892, 480, 594, 120, 38, RD, d.place, { max: 2, key: "info.place" })] });
    P.push({ id: "goal", bg: "deck/goal.jpg", it: [t(124, 268, 1424, 212, 116, RD, `${nf(d.target)} บาท / ฝ่าย`, { max: 1, key: "goal.target" })] });
    P.push({ id: "guar", bg: "deck/guar.jpg", it: [t(880, 220, 582, 88, 36, NV, dt, { ...da, key: "guar.date" }), t(880, 324, 582, 86, 34, RD, `ติดตามได้ถึง วันที่ ${d.until} (15 วัน)`, { max: 1, key: "guar.until" }), t(880, 446, 582, 160, 62, NV, `${nf(d.target)} บาท`, { max: 1, key: "guar.target" }), t(500, 650, 900, 214, 62, RD, gu, { lh: 1.5, key: "guar.sum" })] });
    P.push({ id: "place", bg: "deck/place.jpg", it: [d.plan ? { k: "i", u: d.plan, x: FR.x + 8, y: FR.y + 8, w: FR.w - 16, h: FR.h - 16, key: "place.plan" } : t(FR.x + 8, FR.y + 8, FR.w - 16, FR.h - 16, 52, RD, "รอข้อมูลจากศูนย์การค้า\nหากได้รับแล้วจะแจ้งให้ทราบโดยเร็ว", { lh: 1.7, key: "place.plan" }), t(492, 816, 960, 64, 32, RD, d.park || "รอข้อมูลจากศูนย์การค้า", { max: 2, lh: 1.15, key: "place.park" })] });
    P.push(...promo(d, S)); (d.extra || []).forEach((u) => P.push({ it: [{ k: "i", u, x: 0, y: 0, w: W, h: H }] }));
    if (d.poster) P.push({ it: [{ k: "i", u: d.poster, x: 0, y: 0, w: W, h: H }] });
    return dress(P, S).concat(tpl);
  }
  /* หน้าที่เหมือนกันทุกงาน: แปลงจาก PDF ต้นแบบเป็นรูปหน้าละรูป */
  let pj; const pdfjs = () => pj || (pj = import("./vendor/pdfjs/pdf.min.mjs").then((m) => { m.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.mjs", document.baseURI).href; return m; }).catch((e) => { pj = null; throw e; }));
  async function pages(data, want, crop) {
    const m = await pdfjs(), task = m.getDocument({ data, isEvalSupported: false }), doc = await task.promise, out = [];
    for (const n of want(doc.numPages)) { const p = await doc.getPage(n), v = p.getViewport({ scale: W / p.getViewport({ scale: 1 }).width }), c = cv(W, Math.round(v.height)), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: g, viewport: v }).promise; let o = c; if (crop) { o = cv(crop.w, crop.h); o.getContext("2d").drawImage(c, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h); } out.push(URL.createObjectURL(new Blob([await bytes(o, "image/jpeg", crop ? .9 : .84)], { type: "image/jpeg" }))); p.cleanup(); }
    await task.destroy(); return out;
  }
  /* รูปพื้นหลังหรือหน้าเสริมที่แอดมินเลือกเอง: ปรับเป็นขนาดสไลด์ cover = เต็มพื้นที่ */
  async function norm(u, w, h, cover) { const i = await load(u), c = cv(w, h), g = c.getContext("2d"), k = (cover ? Math.max : Math.min)(w / i.width, h / i.height); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high"; g.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return URL.createObjectURL(new Blob([await bytes(c, "image/jpeg", .88)], { type: "image/jpeg" })); }
  const pageOf = async (data, n) => (await pages(data, () => [n]))[0];
  const LINK = { app: "https://everysiteone.github.io/DATA-Booth-Mall-/everysite-one/", help: "https://everysiteone.github.io/DATA-Booth-Mall-/everysite-one/guide.html" };
  /* ต้นแบบเดิมมีลิงก์ระบบเก่าและเลขปีในรูปตัวอย่าง จึงแปะทับหน้า 14 และ 19 */
  const template = async (data, from, fix) => (await pages(data, (n) => Array.from({ length: n - from + 1 }, (_, i) => from + i))).map((bg, i) => { const n = from + i; return { bg, it: !fix ? [] : n === 14 ? [{ k: "i", u: "deck/p14.jpg", x: 1336, y: 268, w: 170, h: 72, fill: 1 }] : n === 19 ? [["app", 612, 372], ["help", 1090, 470]].flatMap(([k, x, w]) => [{ k: "r", x, y: 712, w, h: 46, r: 8, f: "#fbfdff" }, t(x, 711, w, 48, 19, "#0b46c0", LINK[k].slice(8).replace("/DATA", "/\nDATA").replace(/\/$/, ""), { lh: 1.2, link: LINK[k] })]).concat([{ k: "r", x: 1304, y: 448, w: 284, h: 42, r: 6, f: "#fdfdff" }, t(1311, 447, 290, 44, 25, "#14226e", "อยู่ในอีเมลที่ผู้ดูแลส่งให้", { a: "left", b: 0, max: 1 }), { k: "r", x: 1162, y: 572, w: 240, h: 34, r: 6, f: "#f0f6fe" }]) : [] }; });
  const planOf = async (data, n) => (await pages(data, () => [n], { x: FR.x + 8, y: FR.y + 8, w: FR.w - 16, h: FR.h - 16 }))[0];

  const enc = new TextEncoder(), cat = (l) => { const o = new Uint8Array(l.reduce((a, b) => a + b.length, 0)); let p = 0; l.forEach((b) => { o.set(b, p); p += b.length; }); return o; };
  async function toPdf(P, step) {
    const out = [], at = []; let pos = 0; const put = (b) => { b = typeof b === "string" ? enc.encode(b) : b; out.push(b); pos += b.length; }, obj = (n, s) => { at[n] = pos; put(`${n} 0 obj\n${s}\nendobj\n`); };
    put("%PDF-1.4\n"); put(new Uint8Array([37, 226, 227, 207, 211, 10])); const N = P.length, id = (i) => 3 + i * 3; obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${N}/Kids[${P.map((_, i) => id(i) + " 0 R").join(" ")}]>>`);
    for (let i = 0; i < N; i++) {
      const p = P[i]; let b; if (p.bg && !(p.it || []).length && /^blob:/.test(p.bg)) b = new Uint8Array(await (await fetch(p.bg)).arrayBuffer()); else { const c = cv(W, H); await paint(c.getContext("2d"), p); b = await bytes(c); }
      const im = await createImageBitmap(new Blob([b], { type: "image/jpeg" })), k = id(i), an = (p.it || []).filter((o) => o.link).map((o) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[o.x, H - o.y - o.h, o.x + o.w, H - o.y].map((v) => (v * 960 / W).toFixed(1)).join(" ")}]/A<</S/URI/URI(${o.link})>>>>`).join("");
      obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 960 540]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R${an ? `/Annots[${an}]` : ""}>>`);
      at[k + 1] = pos; put(`${k + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${im.width}/Height ${im.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`); put(b); put("\nendstream\nendobj\n"); const s = "q 960 0 0 540 0 0 cm /I Do Q"; obj(k + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); im.close(); if (step) step((i + 1) / N);
    }
    const x = pos, M = 3 + N * 3; put(`xref\n0 ${M}\n0000000000 65535 f \n${Array.from({ length: M - 1 }, (_, i) => String(at[i + 1]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${M}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(out, { type: "application/pdf" });
  }

  let crcT; const crc = (b) => { crcT = crcT || Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); let c = ~0; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(F) {
    const a = [], c = []; let pos = 0; const le = (l) => { const o = []; l.forEach(([v, n]) => { for (let i = 0; i < n; i++) o.push(v >>> (8 * i) & 255); }); return new Uint8Array(o); };
    F.forEach(([n, d]) => { const nm = enc.encode(n), b = typeof d === "string" ? enc.encode(d) : d, k = crc(b), m = [[20, 2], [2048, 2], [0, 2], [0, 2], [23585, 2], [k, 4], [b.length, 4], [b.length, 4], [nm.length, 2], [0, 2]], hd = le([[0x04034b50, 4], ...m]); a.push(hd, nm, b); c.push(le([[0x02014b50, 4], [20, 2], ...m, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]]), nm); pos += hd.length + nm.length + b.length; });
    const s = c.reduce((x, y) => x + y.length, 0); return [...a, ...c, le([[0x06054b50, 4], [0, 2], [0, 2], [F.length, 2], [F.length, 2], [s, 4], [pos, 4], [0, 2]])];
  }
  const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), E = (v) => Math.round(v * 12192000 / W), HD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"', RT = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/", PT = "application/vnd.openxmlformats-officedocument.presentationml.";
  const rels = (l) => `${HD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${l.map(([i, ty, tg, ex]) => `<Relationship Id="${i}" Type="${RT}${ty}" Target="${X(tg)}"${ex ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`;
  const GRP = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  /* ขนาด Cordia New ที่กว้างเท่า Prompt ซึ่งใช้ใน PDF */
  const CORDIA = 1.42, sld = (c) => `<a:solidFill><a:srgbClr val="${c.slice(1).toUpperCase()}"/></a:solidFill>`, xf = (o) => `<a:xfrm><a:off x="${E(o.x)}" y="${E(o.y)}"/><a:ext cx="${E(o.w)}" cy="${E(o.h)}"/></a:xfrm>`;
  function theme() {
    const c = [["dk1", "000000"], ["lt1", "FFFFFF"], ["dk2", "002060"], ["lt2", "EAF1FB"], ["accent1", "1257C4"], ["accent2", "E11212"], ["accent3", "5FA8F5"], ["accent4", "F2A516"], ["accent5", "0B3FB0"], ["accent6", "70AD47"], ["hlink", "0563C1"], ["folHlink", "954F72"]], f = '<a:latin typeface="Cordia New"/><a:ea typeface=""/><a:cs typeface="Cordia New"/>', s = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', l = `<a:ln w="9525">${s}</a:ln>`, e = "<a:effectStyle><a:effectLst/></a:effectStyle>";
    return `${HD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="EverySite"><a:themeElements><a:clrScheme name="EverySite">${c.map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join("")}</a:clrScheme><a:fontScheme name="EverySite"><a:majorFont>${f}</a:majorFont><a:minorFont>${f}</a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>${s + s + s}</a:fillStyleLst><a:lnStyleLst>${l + l + l}</a:lnStyleLst><a:effectStyleLst>${e + e + e}</a:effectStyleLst><a:bgFillStyleLst>${s + s + s}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
  }
  async function toPptx(P, title) {
    const g = cv(8, 8).getContext("2d"), F = [], media = new Map(), pic = async (u) => { if (!media.has(u)) { const i = await load(u); let b = new Uint8Array(await (await fetch(u)).arrayBuffer()), png = b[0] === 137 && b[1] === 80; if (!png && !(b[0] === 255 && b[1] === 216)) { const c = cv(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); b = await bytes(c, "image/png"); png = true; } media.set(u, { n: `image${media.size + 1}.${png ? "png" : "jpeg"}`, b, i }); } return media.get(u); };
    const slides = [];
    for (const p of P) {
      let n = 2, s = ""; const R = [["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"]], ref = (ty, tg, ex) => { const h = R.find((r) => r[2] === tg); if (h) return h[0]; R.push([`rId${R.length + 1}`, ty, tg, ex]); return `rId${R.length}`; };
      const picX = async (u, o, nm) => { const m = await pic(u), b = o.fill ? o : inBox(m.i, o); return `<p:pic><p:nvPicPr><p:cNvPr id="${n++}" name="${nm}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${ref("image", "../media/" + m.n)}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xf(b)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`; };
      if (p.bg) s += await picX(p.bg, { x: 0, y: 0, w: W, h: H, fill: 1 }, "พื้นหลัง");
      for (const o of p.it || []) {
        if (o.k === "i") s += await picX(o.u, o, "รูป " + n);
        else if (o.k === "r") s += `<p:sp><p:nvSpPr><p:cNvPr id="${n}" name="กรอบ ${n++}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf(o)}<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.round((o.r || 0) / Math.min(o.w, o.h) * 100000)}"/></a:avLst></a:prstGeom>${o.f ? sld(o.f) : "<a:noFill/>"}<a:ln${o.ln ? ` w="${E(o.lw || 2)}"` : ""}>${o.ln ? sld(o.ln) : "<a:noFill/>"}</a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="th-TH"/></a:p></p:txBody></p:sp>`;
        else { fit(g, o); const sz = Math.round(o.fs * 960 / W * CORDIA) * 100, fam = o.it ? "Arial Black" : "Cordia New", z = o.it ? Math.round(o.fs * 960 / W * .86) * 100 : sz, rp = `lang="th-TH" sz="${z}" b="${o.b === 0 ? 0 : 1}"${o.it ? ' i="1"' : ""}`; s += `<p:sp><p:nvSpPr><p:cNvPr id="${n}" name="ข้อความ ${n++}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xf(o)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${o.va === "t" ? "t" : "ctr"}"><a:noAutofit/></a:bodyPr><a:lstStyle/>${o.L.map((l) => `<a:p><a:pPr algn="${o.a === "left" ? "l" : "ctr"}"><a:lnSpc><a:spcPts val="${Math.round(o.fs * (o.lh || 1.32) * 960 / W) * 100}"/></a:lnSpc></a:pPr><a:r><a:rPr ${rp}>${sld(o.c || NV)}<a:latin typeface="${fam}"/><a:cs typeface="${fam}"/>${o.link ? `<a:hlinkClick r:id="${ref("hyperlink", o.link, 1)}"/>` : ""}</a:rPr><a:t>${X(l)}</a:t></a:r></a:p>`).join("")}</p:txBody></p:sp>`; }
      }
      slides.push([`${HD}<p:sld ${NS}><p:cSld><p:spTree>${GRP}${s}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`, rels(R)]);
    }
    const N = slides.length, ov = (n, t1) => `<Override PartName="${n}" ContentType="${t1}"/>`;
    F.push(["[Content_Types].xml", `${HD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/>${ov("/ppt/presentation.xml", PT + "presentation.main+xml")}${ov("/ppt/slideMasters/slideMaster1.xml", PT + "slideMaster+xml")}${ov("/ppt/slideLayouts/slideLayout1.xml", PT + "slideLayout+xml")}${ov("/ppt/theme/theme1.xml", "application/vnd.openxmlformats-officedocument.theme+xml")}${ov("/docProps/core.xml", "application/vnd.openxmlformats-package.core-properties+xml")}${slides.map((_, i) => ov(`/ppt/slides/slide${i + 1}.xml`, PT + "slide+xml")).join("")}</Types>`]);
    F.push(["_rels/.rels", `${HD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`]);
    F.push(["docProps/core.xml", `${HD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${X(title)}</dc:title><dc:creator>Every Site</dc:creator></cp:coreProperties>`]);
    F.push(["ppt/presentation.xml", `${HD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`], ["ppt/_rels/presentation.xml.rels", rels([["rId1", "slideMaster", "slideMasters/slideMaster1.xml"], ...slides.map((_, i) => [`rId${i + 2}`, "slide", `slides/slide${i + 1}.xml`]), [`rId${N + 2}`, "theme", "theme/theme1.xml"]])]);
    F.push(["ppt/slideMasters/slideMaster1.xml", `${HD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${GRP}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`], ["ppt/slideMasters/_rels/slideMaster1.xml.rels", rels([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "theme", "../theme/theme1.xml"]])]);
    F.push(["ppt/slideLayouts/slideLayout1.xml", `${HD}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${GRP}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`], ["ppt/slideLayouts/_rels/slideLayout1.xml.rels", rels([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]])], ["ppt/theme/theme1.xml", theme()]);
    slides.forEach(([s, r], i) => F.push([`ppt/slides/slide${i + 1}.xml`, s], [`ppt/slides/_rels/slide${i + 1}.xml.rels`, r])); media.forEach((m) => F.push(["ppt/media/" + m.n, m.b]));
    return new Blob(zip(F), { type: PT + "presentation" });
  }

  /* โปสเตอร์ A4: ของรางวัลทุกขั้นด้านบน ตามด้วยเกณฑ์ของแต่ละขั้นและเงื่อนไข */
  async function posterCv(d, S = {}) {
    await font(); const PW = 1414, PH = 2000, c = cv(PW, PH), g = c.getContext("2d"), T = [...d.tiers].sort((a, b) => a.min - b.min), n = T.length || 1; own = S.bg && S.bg.poster, blocks = {}, def = {}; g.drawImage(await load(own || "deck/poster.jpg"), 0, 0, PW, PH);
    /* แต่ละส่วนย้ายและย่อขยายได้ทั้งก้อน */
    const blk = (key, b, fn) => { const q = (S.pos || {})[key], k = q ? q.w / b.w : 1; def[key] = b; blocks[key] = q ? { x: q.x, y: q.y, w: q.w, h: b.h * k } : { ...b }; g.save(); if (q) { g.translate(q.x, q.y); g.scale(k, k); g.translate(-b.x, -b.y); } fn(); g.restore(); };
    if (!own) { g.save(); g.translate(707, 800); g.scale(1.9, 1); const gl = g.createRadialGradient(0, 0, 20, 0, 0, 350); gl.addColorStop(0, "rgba(255,255,255,.95)"); gl.addColorStop(.5, "rgba(255,255,255,.55)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(-380, -350, 760, 700); g.restore(); }
    const pics = await Promise.all(T.map((x) => load(x.pic || "deck/tbc.jpg"))), cut = (i, b, line) => { const q = inBox(i, b); if (line) { const m = cv(Math.ceil(q.w), Math.ceil(q.h)), k = m.getContext("2d"); k.drawImage(i, 0, 0, q.w, q.h); k.globalCompositeOperation = "source-in"; k.fillStyle = "#fff"; k.fillRect(0, 0, m.width, m.height); for (let a = 0; a < 48; a++) g.drawImage(m, q.x + Math.cos(a * Math.PI / 24) * line, q.y + Math.sin(a * Math.PI / 24) * line); } g.imageSmoothingQuality = "high"; g.drawImage(i, q.x, q.y, q.w, q.h); }, cw = 1254 / n;
    blk("poster.hero", { x: 80, y: n > 2 ? 610 : 560, w: 1254, h: n > 2 ? 440 : 520 }, () => T.forEach((x, i) => cut(pics[i], { x: 80 + i * cw + 24, y: n > 2 ? 610 : 560, w: cw - 48, h: n > 2 ? 440 : 520 }, 15)));
    const dots = (y) => { g.fillStyle = "#4a8fe0"; for (let x = 12; x < PW; x += 21) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }, tx = (o) => { fit(g, o); const lh = o.fs * (o.lh || 1.32), y0 = o.va === "t" ? o.y : o.y + (o.h - o.L.length * lh) / 2; g.fillStyle = tint(o.c, S); g.textAlign = o.a || "left"; g.textBaseline = "middle"; o.L.forEach((l, k) => g.fillText(l, o.a === "center" ? o.x + o.w / 2 : o.x, y0 + lh * (k + .52))); };
    if (!own) dots(1142); const side = n < 3, w = 1334 / n;
    blk("poster.row", { x: 40, y: 1176, w: 1334, h: side ? 340 : 296 }, () => T.forEach((x, i) => { const X0 = 40 + i * w, px = side ? X0 + 262 : X0 + 8, pw = side ? w - 272 : w - 16, a = side ? "left" : "center", y = side ? 1222 : 1182; if (side) cut(pics[i], { x: X0, y: 1196, w: 246, h: 300 }); tx({ x: px, y, w: pw, h: 56, s: 38, c: BK, t: "ชำระเบี้ย", b: 0, a }); tx({ x: px, y: y + 56, w: pw, h: 62, s: 42, c: "#d3141d", t: span(T, i), a, max: 1 }); tx({ x: px, y: y + 120, w: pw, h: 112, s: 39, c: BL, t: "รับ " + x.name, a, max: 2, lh: 1.25 }); tx({ x: px, y: y + 234, w: pw, h: 56, s: 36, c: "#d3141d", t: `(จำกัด ${x.qty || 10} ${/ล้อลาก/.test(x.name) ? "ใบ" : "ชิ้น"}/ฝ่าย)`, b: 0, a, max: 1 }); }));
    const lug = T.some((x) => x.min >= 100000 && /ล้อลาก/.test(x.name)), y1 = side ? 1548 : 1484; if (!own) dots(y1);
    const cond = (y, h, ttl, l) => { g.font = ft(30, {}); const tw = g.measureText(ttl).width + 64; rr(g, 56, y, tw, 50, 25); g.fillStyle = "#8fd6ff"; g.fill(); tx({ x: 88, y, w: tw, h: 50, s: 30, c: NV, t: ttl }); tx({ x: 72, y: y + 58, w: 1286, h: h - 58, s: 26, min: 15, c: BK, t: num(l), b: 0, va: "t", lh: 1.38 }); }, RL = S.rules || RULES;
    blk("poster.rules", { x: 56, y: y1 + 16, w: 1302, h: PH - y1 - 30 }, () => { if (lug) { cond(y1 + 16, 236, "เงื่อนไขการรับสิทธิ์กระเป๋าเดินทาง", S.lug || LUG); cond(y1 + 260, 236, "เงื่อนไขการรับสิทธิ์โปรโมชั่น", RL); } else cond(y1 + 32, PH - y1 - 50, "เงื่อนไขการรับสิทธิ์โปรโมชั่น", RL); });
    return { c, blocks, def };
  }
  const poster = async (d, S) => { const { c } = await posterCv(d, S); return new Promise((r) => c.toBlob(r, "image/png")); };
  /* ภาพตัวอย่างหนึ่งหน้าในหน้าปรับแบบ พร้อมตำแหน่งกล่องที่ลากได้ */
  async function view(d, S, id) { await font(); if (id === "poster") return posterCv(d, S); const p = build(d, [], S).find((x) => x.id === id), c = cv(W, H); await paint(c.getContext("2d"), p); return { c, blocks: p.blocks, def: p.def }; }
  const ready = (d, tpl, S) => font().then(() => build(d, tpl, S));
  window.DECK = { ready, template, planOf, toPdf, toPptx, poster, font, paint, cv, load, view, norm, pageOf, RULES, LUG, W, H };
})();
