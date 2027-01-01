/* Niskala — inti: utilitas, sesi tiruan, layanan data tiruan, toast, dialog. */
(function () {
  "use strict";
  var N = (window.N = {});
  var IKON = window.NISKALA_IKON;

  /* ---------- Utilitas ---------- */
  N.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  N.ikon = function (nama, kelas) {
    return '<svg class="ikon ' + (kelas || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (IKON[nama] || "") + "</svg>";
  };
  N.$ = function (sel, akar) { return (akar || document).querySelector(sel); };
  N.$$ = function (sel, akar) { return Array.prototype.slice.call((akar || document).querySelectorAll(sel)); };

  N.simpan = {
    ambil: function (k, cadangan) {
      try { var v = localStorage.getItem("niskala." + k); return v == null ? cadangan : JSON.parse(v); } catch (e) { return cadangan; }
    },
    taruh: function (k, v) { try { localStorage.setItem("niskala." + k, JSON.stringify(v)); } catch (e) {} },
    hapus: function (k) { try { localStorage.removeItem("niskala." + k); } catch (e) {} }
  };

  /* ---------- Tanggal ---------- */
  var fmtPanjang = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  var fmtPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });
  var fmtHari = new Intl.DateTimeFormat("id-ID", { weekday: "short" });
  var fmtJam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
  function awalHari(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  N.tgl = {
    panjang: function (d) { return fmtPanjang.format(new Date(d || Date.now())); },
    pendek: function (d) { return fmtPendek.format(new Date(d)); },
    hari: function (d) { return fmtHari.format(new Date(d)); },
    jam: function (d) { return fmtJam.format(new Date(d)).replace(":", "."); },
    selisihHari: function (d) { return Math.round((awalHari(d) - awalHari(Date.now())) / 86400000); },
    isoHari: function (d) { var x = new Date(d); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); },
    hariKe: function () { var n = new Date(); return Math.floor((n - new Date(n.getFullYear(), 0, 0)) / 86400000); },
    lalu: function (d) {
      var menit = Math.max(0, Math.round((Date.now() - new Date(d)) / 60000));
      if (menit < 1) return "Baru saja";
      if (menit < 60) return menit + " menit lalu";
      var s = -N.tgl.selisihHari(d);
      if (s === 0) return Math.round(menit / 60) + " jam lalu";
      if (s === 1) return "Kemarin, " + N.tgl.jam(d);
      if (s < 7) return s + " hari lalu";
      return N.tgl.pendek(d);
    },
    // Label tenggat + nada (terlambat | segera | biasa | kosong)
    tenggat: function (d) {
      if (!d) return { teks: "Tanpa tenggat", nada: "kosong" };
      var s = N.tgl.selisihHari(d);
      if (s < 0) return { teks: "Terlambat " + -s + " hari", nada: "terlambat" };
      if (s === 0) return { teks: "Hari ini, " + N.tgl.jam(d), nada: "segera" };
      if (s === 1) return { teks: "Besok", nada: "segera" };
      if (s <= 7) return { teks: s + " hari lagi", nada: "biasa" };
      return { teks: N.tgl.pendek(d), nada: "biasa" };
    },
    salam: function () {
      var j = new Date().getHours();
      return j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 19 ? "Selamat sore" : "Selamat malam";
    }
  };

  /* ---------- Basis data tiruan (di memori, dimuat dari data.js) ---------- */
  // Yang bertahan setelah muat ulang: akun hasil pendaftaran dan perubahan profil (tanpa kata sandi).
  N.muatData = function () {
    N.db = JSON.parse(JSON.stringify(window.NISKALA_DATA));
    N.simpan.ambil("pengguna-baru", []).forEach(function (u) { N.db.pengguna.push(u); });
    var ubahan = N.simpan.ambil("profil", {});
    N.db.pengguna.forEach(function (u) { var x = ubahan[u.id]; if (x) Object.keys(x).forEach(function (k) { u[k] = x[k]; }); });
  };
  N.muatData();
  N.pengguna = function (id) { return N.db.pengguna.filter(function (u) { return u.id === id; })[0] || null; };
  N.proyek = function (id) { return N.db.proyek.filter(function (p) { return p.id === id; })[0] || null; };
  N.berkas = function (id) { return N.db.berkas.filter(function (f) { return f.id === id; })[0] || null; };
  N.obrolan = function (id) { return N.db.percakapan.filter(function (c) { return c.id === id; })[0] || null; };
  N.idBaru = function (awalan) { return awalan + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); };
  N.kemajuan = function (p) {
    var semua = N.db.tugas.filter(function (t) { return t.proyek === p.id; });
    var selesai = semua.filter(function (t) { return t.status === "done"; }).length;
    return { jumlah: semua.length, selesai: selesai, persen: semua.length ? Math.round((selesai / semua.length) * 100) : 0 };
  };
  N.bolehKelola = function (p) { var s = N.sesi.saya(); return !!s && (s.peran === "admin" || (s.peran === "pm" && (!p || p.pemilik === s.id))); };
  N.ukuran = function (b) {
    if (b >= 1e6) return (b / 1e6).toFixed(b >= 1e7 ? 0 : 1).replace(".", ",") + " MB";
    return Math.max(1, Math.round(b / 1000)) + " KB";
  };
  N.ikonBerkas = function (tipe) {
    return { PDF: "file-text", Gambar: "image", Arsip: "archive", Figma: "pen-tool", "Lembar kerja": "table" }[tipe] || "file";
  };
  N.catat = function (kata, objek, keterangan, jenis, proyek, tujuan) {
    N.db.aktivitas.unshift({ id: N.idBaru("a"), aktor: N.sesi.saya().id, kata: kata, objek: objek, keterangan: keterangan || "", jenis: jenis, proyek: proyek || null, waktu: new Date().toISOString(), tujuan: tujuan });
  };
  N.tugas = function (id) { return N.db.tugas.filter(function (t) { return t.id === id; })[0] || null; };
  N.labelStatus = function (id) { return (N.db.statusTugas.filter(function (s) { return s.id === id; })[0] || {}).label || id; };
  N.labelPrioritas = function (id) { return (N.db.prioritas.filter(function (s) { return s.id === id; })[0] || {}).label || id; };

  N.inisial = function (nama) {
    var b = nama.trim().split(/\s+/);
    return (b[0][0] + (b.length > 1 ? b[b.length - 1][0] : "")).toUpperCase();
  };
  N.avatar = function (u, ukuran) {
    if (!u) return "";
    return '<span class="avatar" style="--uk:' + (ukuran || 36) + "px;background:" + u.warna + '" aria-hidden="true">' + N.inisial(u.nama) + "</span>";
  };
  var GLIF = { tinggi: "▲", sedang: "◆", rendah: "▽" };
  N.tandaPrioritas = function (p) {
    return '<span class="tanda tanda--' + p + '"><span aria-hidden="true">' + GLIF[p] + '</span><span class="sr">Prioritas </span>' + N.esc(N.labelPrioritas(p)) + "</span>";
  };

  /* ---------- Sesi tiruan (tanpa kata sandi; bukan kontrol keamanan) ---------- */
  N.sesi = {
    ambil: function () {
      var s = N.simpan.ambil("sesi", null);
      if (!s) { try { s = JSON.parse(sessionStorage.getItem("niskala.sesi")); } catch (e) { s = null; } }
      return s && N.pengguna(s.idPengguna) ? s : null;
    },
    saya: function () { var s = N.sesi.ambil(); return s ? N.pengguna(s.idPengguna) : null; },
    mulai: function (idPengguna, ingat) {
      var s = { idPengguna: idPengguna, sejak: new Date().toISOString() };
      N.sesi.akhiri();
      if (ingat) N.simpan.taruh("sesi", s);
      else { try { sessionStorage.setItem("niskala.sesi", JSON.stringify(s)); } catch (e) {} }
    },
    akhiri: function () { N.simpan.hapus("sesi"); try { sessionStorage.removeItem("niskala.sesi"); } catch (e) {} }
  };

  /* ---------- Skenario tiruan ---------- */
  N.SKENARIO = [
    { id: "sukses", label: "Sukses", ket: "Data normal" },
    { id: "kosong", label: "Kosong", ket: "Daftar tanpa isi" },
    { id: "lambat", label: "Lambat", ket: "Jeda sekitar 3 detik" },
    { id: "galat", label: "Galat server", ket: "Permintaan gagal (500)" },
    { id: "luring", label: "Tanpa jaringan", ket: "Permintaan tidak sampai" }
  ];
  N.skenario = function () {
    var s = N.simpan.ambil("skenario", "sukses");
    return N.SKENARIO.some(function (x) { return x.id === s; }) ? s : "sukses";
  };

  function tunda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function panggil(kerja) {
    var s = N.skenario();
    return tunda(s === "lambat" ? 2800 : 650).then(function () {
      if (s === "galat") throw { status: 500, pesan: "Server sedang bermasalah. Coba lagi beberapa saat lagi." };
      if (s === "luring") throw { status: 0, pesan: "Tidak ada sambungan internet. Periksa jaringan Anda lalu coba lagi." };
      return kerja(s);
    });
  }

  // Aksi simpan: gagal bila jaringan/server tiruan bermasalah atau "Gagalkan penyimpanan" aktif.
  N.gagalTulis = function () { return !!N.simpan.ambil("gagal-tulis", false); };
  function tulis(kerja, ms) {
    return tunda(ms || 450).then(function () {
      var s = N.skenario();
      if (s === "luring") throw { status: 0, pesan: "Tidak ada sambungan internet. Perubahan tidak tersimpan." };
      if (s === "galat" || N.gagalTulis()) throw { status: 500, pesan: "Perubahan tidak tersimpan karena server bermasalah. Coba lagi." };
      return kerja();
    });
  }
  N.panggil = panggil; N.tulis = tulis; N.tunda = tunda; N.cakupan = cakupan;

  function terbuka(t) { return t.status !== "done"; }
  function cakupan(saya) {
    var proyek = N.db.proyek.filter(function (p) {
      if (p.status !== "aktif") return false;
      if (saya.peran === "admin") return true;
      return p.pemilik === saya.id || p.anggota.indexOf(saya.id) > -1;
    });
    var idProyek = proyek.map(function (p) { return p.id; });
    var tugas = N.db.tugas.filter(function (t) {
      if (idProyek.indexOf(t.proyek) === -1) return false;
      if (saya.peran === "admin") return true;
      if (saya.peran === "pm") return t.penerima === saya.id || N.proyek(t.proyek).pemilik === saya.id;
      return t.penerima === saya.id;
    });
    return { proyek: proyek, idProyek: idProyek, tugas: tugas };
  }
  N.wartaSaya = function () {
    var saya = N.sesi.saya();
    if (!saya) return [];
    return N.db.warta.filter(function (w) { return w.untuk.indexOf(saya.id) > -1; });
  };
  N.hitungLencana = function () {
    if (N.skenario() === "kosong") return { warta: 0, obrolan: 0 };
    return {
      warta: N.wartaSaya().filter(function (w) { return !w.dibaca; }).length,
      obrolan: N.db.percakapan.reduce(function (n, c) { var s = N.sesi.saya(); return n + (s && c.anggota.indexOf(s.id) > -1 ? c.belumDibaca[s.id] || 0 : 0); }, 0)
    };
  };

  N.api = {
    masuk: function (email, sandi) {
      return tunda(900).then(function () {
        if (N.skenario() === "luring") throw { status: 0, pesan: "Tidak ada sambungan internet. Periksa jaringan Anda lalu coba lagi." };
        var u = N.db.pengguna.filter(function (x) { return x.email === email.trim().toLowerCase(); })[0];
        if (!u || sandi !== N.db.sandiDemo) throw { status: 401, pesan: "Email atau kata sandi tidak cocok. Periksa kembali lalu coba lagi." };
        return u;
      });
    },

    // Ringkasan Beranda dihitung dari data proyek dan tugas yang sama.
    beranda: function () {
      return panggil(function (s) {
        var saya = N.sesi.saya();
        var c = s === "kosong" ? { proyek: [], idProyek: [], tugas: [] } : cakupan(saya);
        var buka = c.tugas.filter(terbuka);
        var perhatian = buka.filter(function (t) {
          if (t.prioritas === "tinggi") return true;
          return t.tenggat && N.tgl.selisihHari(t.tenggat) <= 2;
        }).sort(function (a, b) {
          return (a.tenggat ? new Date(a.tenggat) : Infinity) - (b.tenggat ? new Date(b.tenggat) : Infinity);
        });
        var proyek = c.proyek.map(function (p) {
          var semua = N.db.tugas.filter(function (t) { return t.proyek === p.id; });
          var selesai = semua.filter(function (t) { return t.status === "done"; }).length;
          return {
            id: p.id, nama: p.nama, klien: p.klien, tenggat: p.tenggat, anggota: p.anggota, pemilik: p.pemilik,
            jumlah: semua.length, selesai: selesai, kemajuan: semua.length ? Math.round((selesai / semua.length) * 100) : 0
          };
        });
        var pekan = [];
        for (var i = 0; i < 7; i++) {
          var d = new Date(); d.setDate(d.getDate() + i);
          pekan.push({ tanggal: d.toISOString(), tugas: buka.filter(function (t) { return t.tenggat && N.tgl.selisihHari(t.tenggat) === i; }) });
        }
        var aktivitas = s === "kosong" ? [] : N.db.aktivitas.filter(function (a) {
          return saya.peran === "admin" || a.proyek === null || c.idProyek.indexOf(a.proyek) > -1;
        }).slice(0, 7);
        return {
          saya: saya,
          angka: {
            proyekAktif: c.proyek.length,
            terbuka: buka.length,
            dikerjakan: buka.filter(function (t) { return t.status === "doing"; }).length,
            akan: buka.filter(function (t) { return t.status === "todo"; }).length,
            selesai: c.tugas.length - buka.length,
            total: c.tugas.length,
            terlambat: buka.filter(function (t) { return t.tenggat && N.tgl.selisihHari(t.tenggat) < 0; }).length,
            pekanIni: buka.filter(function (t) { return t.tenggat && N.tgl.selisihHari(t.tenggat) >= 0 && N.tgl.selisihHari(t.tenggat) <= 7; }).length
          },
          perhatian: perhatian.slice(0, 6),
          perhatianLain: Math.max(0, perhatian.length - 6),
          proyek: proyek,
          pekan: pekan,
          aktivitas: aktivitas
        };
      });
    },

    ubahStatusTugas: function (id, status) {
      return tulis(function () {
        var t = N.tugas(id);
        if (!t) throw { status: 404, pesan: "Tugas tidak ditemukan." };
        var lama = t.status;
        t.status = status;
        if (lama !== status) N.catat(status === "done" ? "menyelesaikan" : "memindahkan", t.judul, status === "done" ? "" : "ke " + N.labelStatus(status), status === "done" ? "selesai" : "tugas", t.proyek, "#/tugas");
        return { tugas: t, statusLama: lama };
      }, 350);
    }
  };

  /* ---------- Toast ---------- */
  N.toast = function (teks, opsi) {
    opsi = opsi || {};
    var area = N.$("#toast");
    var el = document.createElement("div");
    el.className = "toast" + (opsi.galat ? " toast--galat" : "");
    el.innerHTML = N.ikon(opsi.galat ? "circle-alert" : "circle-check") + '<span class="toast__teks">' + N.esc(teks) + "</span>" +
      (opsi.aksi ? '<button type="button" class="toast__aksi">' + N.esc(opsi.labelAksi || "Urungkan") + "</button>" : "");
    while (area.children.length >= 2) area.removeChild(area.firstChild);
    area.appendChild(el);
    var waktu = setTimeout(tutup, opsi.aksi ? 7000 : 4000);
    function tutup() { clearTimeout(waktu); if (el.parentNode) el.parentNode.removeChild(el); }
    if (opsi.aksi) el.querySelector("button").addEventListener("click", function () { tutup(); opsi.aksi(); });
  };

  /* ---------- Dialog (satu elemen <dialog> dipakai bergantian) ---------- */
  var pemicuDialog = null, saatTutup = null;
  N.dialog = {
    buka: function (html, opsi) {
      opsi = opsi || {};
      var dlg = N.$("#dialog");
      var lama = saatTutup; saatTutup = null;
      if (lama) lama();
      if (!dlg.open) pemicuDialog = opsi.pemicu || document.activeElement;
      saatTutup = opsi.tutup || null;
      dlg.className = "dialog" + (opsi.kelas ? " " + opsi.kelas : "");
      dlg.innerHTML = html;
      if (!dlg.open) dlg.showModal();
      var f = N.$("[data-fokus]", dlg);
      if (f) f.focus();
      return dlg;
    },
    tutup: function () { var dlg = N.$("#dialog"); if (dlg.open) dlg.close(); },
    terbuka: function () { return N.$("#dialog").open; }
  };
  N.tutupDialog = N.dialog.tutup;
  document.addEventListener("DOMContentLoaded", function () {
    var dlg = N.$("#dialog");
    dlg.addEventListener("close", function () {
      var cb = saatTutup; saatTutup = null;
      if (cb) cb();
      if (pemicuDialog && document.contains(pemicuDialog)) pemicuDialog.focus();
      pemicuDialog = null;
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  });

  /* ---------- Keadaan bersama ---------- */
  N.keadaan = function (o) {
    return '<div class="keadaan ' + (o.galat ? "keadaan--galat " : "") + (o.besar ? "keadaan--besar" : "") + '"' + (o.galat ? ' role="alert"' : "") + ">" +
      '<span class="keadaan__ikon">' + N.ikon(o.ikon || "inbox") + "</span>" +
      '<h3 class="keadaan__judul">' + N.esc(o.judul) + "</h3>" +
      '<p class="keadaan__teks">' + N.esc(o.teks) + "</p>" + (o.aksi || "") + "</div>";
  };

  N.tandaMerek = function () {
    return '<svg class="merek__tanda" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="21.5" cy="12.5" r="5.5" fill="var(--merek-aksen, var(--accent))"/></svg>';
  };
})();
