/* Pemeriksaan cepat prototipe Niskala: muat semua skrip, buka semua rute, pastikan tanpa galat. */
import fs from "node:fs";
import path from "node:path";
import { JSDOM, VirtualConsole } from "jsdom";

const dasar = path.resolve("public/prototype");
const html = fs.readFileSync(path.join(dasar, "index.html"), "utf8");
const galat = [];
const konsol = new VirtualConsole();
konsol.on("jsdomError", (e) => galat.push(e.message));
konsol.on("error", (m) => galat.push(String(m)));

const dom = new JSDOM(html, {
  url: "http://localhost/prototype/index.html",
  runScripts: "outside-only",
  pretendToBeVisual: true,
  virtualConsole: konsol
});
const { window } = dom;
window.URL.createObjectURL = () => "blob:contoh";
window.URL.revokeObjectURL = () => {};
window.scrollTo = () => {};
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.addEventListener("error", (e) => galat.push(e.error?.stack || e.message));

const skrip = [...dom.window.document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
for (const s of skrip) {
  window.eval(fs.readFileSync(path.join(dasar, s), "utf8"));
}

const N = window.N;
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const periksa = (kondisi, pesan) => { if (!kondisi) galat.push(pesan); };

periksa(dom.window.document.documentElement.getAttribute("data-arah") === "c", "Arah desain bukan Meja (c)");
periksa(typeof N.layarDaftar === "function", "N.layarDaftar tidak ada");
periksa(!N.TAHAP, "N.TAHAP masih ada");

const tamu = [
  ["#/masuk", "Masuk ke ruang kerja"],
  ["#/daftar", "Buat akun baru"]
];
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
  ["#/tim", "Sekar Ayuningtyas"],
  ["#/tim/u3", "Sekar Ayuningtyas"],
  ["#/profil", "Ubah profil"],
  ["#/pengaturan", "Ubah kata sandi"]
];

async function buka(daftar) {
  for (const [hash, teks] of daftar) {
    window.location.hash = hash;
    await tunggu(800);
    const isi = window.document.getElementById("app").textContent || "";
    periksa(isi.includes(teks), `Rute ${hash}: tidak memuat “${teks}”`);
    periksa(!isi.includes("belum dibangun"), `Rute ${hash}: masih ada placeholder tahap`);
    if (hash === "#/beranda") periksa(!!window.document.querySelector(".dc-cincin"), "Beranda bukan gaya Meja");
  }
}

await buka(tamu);
N.sesi.mulai("u3", true);
await buka(rute);

if (galat.length) {
  console.error("Gagal:\n" + galat.join("\n"));
  process.exit(1);
}
console.log(`Lulus: ${tamu.length + rute.length} rute dimuat tanpa galat, arah Meja tunggal.`);
dom.window.close();
