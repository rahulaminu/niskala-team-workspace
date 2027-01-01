/* Pemeriksaan tata letak prototipe Niskala di 360px, 768px, dan 1280px memakai Chrome headless (CDP). */
import { spawn } from "node:child_process";
import path from "node:path";
import os from "node:os";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9333;
const dasar = path.resolve("public/prototype");
const url = "file:///" + path.join(dasar, "index.html").replace(/\\/g, "/");
const profil = path.join(os.tmpdir(), "opencode", "niskala-chrome");
const proc = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`, "about:blank"], { stdio: "ignore" });

const tutup = () => { try { proc.kill(); } catch {} };
process.on("exit", tutup);
const tunda = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
try {
  var target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await tunda(150);
    try {
      const daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = daftar.find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome headless tidak merespons");

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let no = 0;
  const menunggu = new Map();
  const lonceng = [];
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === "Runtime.exceptionThrown") lonceng.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.id && menunggu.has(m.id)) { const { selesai, gagal } = menunggu.get(m.id); menunggu.delete(m.id); m.error ? gagal(new Error(m.error.message)) : selesai(m.result); }
  });
  function cdp(method, params = {}) {
    const id = ++no;
    return new Promise((selesai, gagal) => { menunggu.set(id, { selesai, gagal }); ws.send(JSON.stringify({ id, method, params })); });
  }
  async function nilai(ungkapan) {
    const r = await cdp("Runtime.evaluate", { expression: ungkapan, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + (r.exceptionDetails.exception?.description || ""));
    return r.result.value;
  }

  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Page.navigate", { url: url + "#/masuk" });
  await tunda(500);
  await nilai(`localStorage.clear(); sessionStorage.clear(); true`);
  await cdp("Page.reload");
  await tunda(500);
  await nilai(`localStorage.setItem("niskala.sesi", JSON.stringify({ idPengguna: "u3", sejak: new Date().toISOString() })); location.hash = "#/beranda"; true`);

  const rute = [
    ["#/beranda", "Perlu perhatian"],
    ["#/obrolan", "Percakapan"],
    ["#/obrolan/c1", "Kasir Kopi Senja"],
    ["#/pustaka", "Unggah berkas"],
    ["#/proyek", "Cari proyek"],
    ["#/proyek/p1", "Aplikasi Kasir Kopi Senja"],
    ["#/tugas", "Buat tugas"],
    ["#/tugas/p1", "Buat tugas"],
    ["#/warta", "Tandai semua dibaca"],
    ["#/tim", "Laras Wibisono"],
    ["#/tim/u3", "Sekar Ayuningtyas"],
    ["#/profil", "Ubah profil"],
    ["#/pengaturan", "Ubah kata sandi"],
    ["#/masuk", "Masuk ke ruang kerja"],
    ["#/daftar", "Buat akun baru"]
  ];
  const lebar = [360, 768, 1280];
  const galat = [];

  for (const [hash, teks] of rute) {
    const hasil = await nilai(`(async () => {
      const tamu = ${JSON.stringify(hash === "#/masuk" || hash === "#/daftar")};
      if (tamu) { sessionStorage.removeItem("niskala.sesi"); localStorage.removeItem("niskala.sesi"); }
      else localStorage.setItem("niskala.sesi", JSON.stringify({ idPengguna: "u3", sejak: new Date().toISOString() }));
      location.hash = ${JSON.stringify(hash)};
      await new Promise(r => setTimeout(r, 950));
      const isi = document.getElementById("app").textContent || "";
      return { isi, arah: document.querySelectorAll("[data-arah]").length, induk: document.documentElement.getAttribute("data-arah") };
    })()`);
    if (!hasil.isi.includes(teks)) galat.push(`${hash}: tidak memuat “${teks}”`);
    if (hasil.arah !== 1 || hasil.induk !== "c") galat.push(`${hash}: data-arah bukan tunggal pada html`);
    for (const w of lebar) {
      await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
      const u = await nilai(`({ gw: document.documentElement.scrollWidth, jw: window.innerWidth, bw: document.body.scrollWidth })`);
      if (Math.max(u.gw, u.bw) > u.jw + 1) galat.push(`${hash} @ ${w}px: limpah mendatar (isi ${Math.max(u.gw, u.bw)}px > ${u.jw}px)`);
    }
  }

  // Uji interaksi kunci: unggah berkas, tandai warta dibaca, dan daftar akun.
  const interaksi = await nilai(`(async () => {
    const hasil = [];
    const tunda = (ms) => new Promise(r => setTimeout(r, ms));
    const isi = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
    const klik = (sel) => document.querySelector(sel).click();
    localStorage.setItem("niskala.sesi", JSON.stringify({ idPengguna: "u3", sejak: new Date().toISOString() }));
    location.hash = "#/pustaka"; await tunda(900);
    klik('[data-aksi="berkas-unggah"]');
    isi("#df-nama", "panduan-baru.pdf");
    document.querySelector("#dialog form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await tunda(900);
    hasil.push(["unggah berkas", document.body.textContent.includes("panduan-baru.pdf")]);
    location.hash = "#/warta"; await tunda(900);
    klik('[data-aksi="warta-baca-semua"]'); await tunda(600);
    hasil.push(["tandai semua dibaca", !document.querySelector("#atas-warta .lencana")]);
    localStorage.removeItem("niskala.sesi"); sessionStorage.removeItem("niskala.sesi");
    location.hash = "#/daftar"; await tunda(500);
    isi("#daftar-nama", "Tes Pengguna"); isi("#daftar-email", "tes@lentera.studio");
    isi("#daftar-sandi", "rahasia123"); isi("#daftar-konfirmasi", "rahasia123");
    document.querySelector("#daftar-setuju").checked = true;
    document.querySelector("#utama form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await tunda(1200);
    hasil.push(["daftar akun", !!N.sesi.saya() && location.hash === "#/beranda"]);
    return hasil;
  })()`);
  for (const [nama, lulus] of interaksi) if (!lulus) galat.push("Interaksi gagal: " + nama);
  if (lonceng.length) galat.push("Galat JS: " + lonceng.join(" | "));

  if (galat.length) { console.error("Gagal:\n" + galat.join("\n")); process.exitCode = 1; }
  else console.log(`Lulus: ${rute.length} layar × ${lebar.length} lebar (360/768/1280px), tanpa limpah mendatar, data-arah tunggal, ${interaksi.length} interaksi.`);
} catch (e) {
  console.error("Gagal menjalankan pemeriksaan:", e.message);
  process.exitCode = 1;
} finally {
  if (ws) ws.close();
  tutup();
}
