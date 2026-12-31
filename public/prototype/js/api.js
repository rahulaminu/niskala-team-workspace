/* Niskala — layanan data tiruan untuk semua layar. Setiap fungsi mengembalikan Promise,
   mengikuti keadaan "Mode tiruan" (sukses, kosong, lambat, galat, tanpa jaringan). */
(function () {
  "use strict";
  var N = window.N, api = N.api, panggil = N.panggil, tulis = N.tulis;
  function saya() { return N.sesi.saya(); }
  function wajib(data, aturan) {
    var kolom = {};
    Object.keys(aturan).forEach(function (k) { if (!String(data[k] == null ? "" : data[k]).trim()) kolom[k] = aturan[k]; });
    if (Object.keys(kolom).length) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: kolom };
  }
  function ringkasProyek(p) {
    var k = N.kemajuan(p);
    return { id: p.id, nama: p.nama, klien: p.klien, deskripsi: p.deskripsi, status: p.status, pemilik: p.pemilik, anggota: p.anggota, tenggat: p.tenggat, diperbarui: p.diperbarui, jumlah: k.jumlah, selesai: k.selesai, kemajuan: k.persen };
  }
  function proyekAktif() { return N.db.proyek.filter(function (p) { return p.status === "aktif"; }); }

  /* ---------- Tugas ---------- */
  api.tugas = {
    daftar: function () {
      return panggil(function (s) {
        var aktif = proyekAktif(), id = aktif.map(function (p) { return p.id; });
        return { tugas: s === "kosong" ? [] : N.db.tugas.filter(function (t) { return id.indexOf(t.proyek) > -1; }), proyek: aktif, pengguna: N.db.pengguna };
      });
    },
    simpan: function (d) {
      return tulis(function () {
        wajib(d, { judul: "Judul wajib diisi.", proyek: "Pilih proyek untuk tugas ini." });
        if (d.judul.trim().length < 4) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { judul: "Judul terlalu pendek, minimal 4 huruf." } };
        var t = d.id ? N.tugas(d.id) : null, baru = !t;
        if (baru) { t = { id: N.idBaru("t") }; N.db.tugas.push(t); }
        t.judul = d.judul.trim(); t.deskripsi = (d.deskripsi || "").trim(); t.status = d.status || "todo";
        t.penerima = d.penerima || null; t.prioritas = d.prioritas || "sedang"; t.proyek = d.proyek;
        t.tenggat = d.tenggat ? new Date(d.tenggat + "T17:00:00").toISOString() : null;
        N.catat(baru ? "membuat" : "memperbarui", t.judul, "", "tugas", t.proyek, "#/tugas");
        return { tugas: t, baru: baru };
      });
    },
    hapus: function (id) {
      return tulis(function () {
        var t = N.tugas(id);
        if (!t) throw { status: 404, pesan: "Tugas tidak ditemukan." };
        N.db.tugas.splice(N.db.tugas.indexOf(t), 1);
        return t;
      });
    }
  };

  /* ---------- Proyek ---------- */
  api.proyek = {
    daftar: function () { return panggil(function (s) { return s === "kosong" ? [] : N.db.proyek.map(ringkasProyek); }); },
    rinci: function (id) {
      return panggil(function (s) {
        var p = N.proyek(id);
        if (!p) throw { status: 404, pesan: "Proyek ini tidak ditemukan. Mungkin sudah dihapus atau tautannya salah." };
        var kosong = s === "kosong";
        return {
          proyek: ringkasProyek(p),
          tugas: kosong ? [] : N.db.tugas.filter(function (t) { return t.proyek === id; }),
          aktivitas: kosong ? [] : N.db.aktivitas.filter(function (a) { return a.proyek === id; }).slice(0, 8),
          berkas: kosong ? [] : N.db.berkas.filter(function (f) { return f.proyek === id; })
        };
      });
    },
    simpan: function (d) {
      return tulis(function () {
        wajib(d, { nama: "Nama proyek wajib diisi.", klien: "Nama klien wajib diisi.", tenggat: "Tenggat wajib diisi." });
        var kembar = N.db.proyek.filter(function (p) { return p.id !== d.id && p.nama.toLowerCase() === d.nama.trim().toLowerCase(); })[0];
        if (kembar) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { nama: "Sudah ada proyek dengan nama ini." } };
        var p = d.id ? N.proyek(d.id) : null, baru = !p;
        if (baru) { p = { id: N.idBaru("p"), status: "aktif", pemilik: saya().id }; N.db.proyek.unshift(p); }
        p.nama = d.nama.trim(); p.klien = d.klien.trim(); p.deskripsi = (d.deskripsi || "").trim();
        p.tenggat = new Date(d.tenggat + "T17:00:00").toISOString();
        p.anggota = (d.anggota || []).slice();
        if (p.anggota.indexOf(p.pemilik) === -1) p.anggota.unshift(p.pemilik);
        p.diperbarui = new Date().toISOString();
        N.catat(baru ? "membuat proyek" : "memperbarui proyek", p.nama, "", "proyek", p.id, "#/proyek/" + p.id);
        return { proyek: p, baru: baru };
      });
    },
    arsip: function (id, arsip) {
      return tulis(function () {
        var p = N.proyek(id);
        if (!p) throw { status: 404, pesan: "Proyek tidak ditemukan." };
        p.status = arsip ? "arsip" : "aktif"; p.diperbarui = new Date().toISOString();
        N.catat(arsip ? "mengarsipkan proyek" : "memulihkan proyek", p.nama, "", "proyek", p.id, "#/proyek/" + p.id);
        return p;
      });
    }
  };

  /* ---------- Obrolan ---------- */
  function judulObrolan(c) {
    if (c.jenis === "grup") return c.judul;
    var lain = N.pengguna(c.anggota.filter(function (id) { return id !== saya().id; })[0]);
    return lain ? lain.nama : "Obrolan";
  }
  function ringkasObrolan(c) {
    var pesan = N.db.pesan.filter(function (m) { return m.obrolan === c.id; });
    var akhir = pesan[pesan.length - 1] || null;
    return { id: c.id, jenis: c.jenis, judul: judulObrolan(c), anggota: c.anggota, lawan: c.jenis === "pribadi" ? N.pengguna(c.anggota.filter(function (id) { return id !== saya().id; })[0]) : null, terakhir: akhir, waktu: akhir ? akhir.waktu : c.dibuat || new Date(0).toISOString(), belum: c.belumDibaca[saya().id] || 0 };
  }
  api.obrolan = {
    daftar: function () {
      return panggil(function (s) {
        if (s === "kosong") return [];
        return N.db.percakapan.filter(function (c) { return c.anggota.indexOf(saya().id) > -1; }).map(ringkasObrolan).sort(function (a, b) { return new Date(b.waktu) - new Date(a.waktu); });
      });
    },
    pesan: function (id) {
      return panggil(function () {
        var c = N.obrolan(id);
        if (!c || c.anggota.indexOf(saya().id) === -1) throw { status: 404, pesan: "Percakapan ini tidak ditemukan atau Anda bukan anggotanya." };
        c.belumDibaca[saya().id] = 0;
        return { obrolan: ringkasObrolan(c), pesan: N.db.pesan.filter(function (m) { return m.obrolan === id; }) };
      });
    },
    kirim: function (id, teks) {
      return tulis(function () {
        var m = { id: N.idBaru("m"), obrolan: id, dari: saya().id, teks: teks, waktu: new Date().toISOString() };
        N.db.pesan.push(m);
        return m;
      }, 800);
    },
    buat: function (d) {
      return tulis(function () {
        var anggota = (d.anggota || []).filter(function (x) { return x !== saya().id; });
        if (d.jenis === "grup") {
          var kolom = {};
          if (!(d.judul || "").trim()) kolom.judul = "Nama grup wajib diisi.";
          if (anggota.length < 2) kolom.anggota = "Pilih sedikitnya dua anggota untuk grup.";
          if (Object.keys(kolom).length) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: kolom };
        } else {
          if (!d.dengan) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { dengan: "Pilih rekan yang ingin diajak mengobrol." } };
          var ada = N.db.percakapan.filter(function (c) { return c.jenis === "pribadi" && c.anggota.indexOf(saya().id) > -1 && c.anggota.indexOf(d.dengan) > -1; })[0];
          if (ada) return ada;
          anggota = [d.dengan];
        }
        var c = { id: N.idBaru("c"), jenis: d.jenis, judul: d.jenis === "grup" ? d.judul.trim() : "", anggota: [saya().id].concat(anggota), belumDibaca: {}, dibuat: new Date().toISOString() };
        N.db.percakapan.push(c);
        return c;
      });
    }
  };

  /* ---------- Pustaka ---------- */
  api.berkas = {
    daftar: function () { return panggil(function (s) { return s === "kosong" ? [] : N.db.berkas.slice().sort(function (a, b) { return new Date(b.diunggah) - new Date(a.diunggah); }); }); },
    unggah: function (d) {
      return tulis(function () {
        var f = { id: N.idBaru("f"), nama: d.nama, tipe: d.tipe, ukuran: d.ukuran, pemilik: saya().id, diunggah: new Date().toISOString(), proyek: d.proyek || null };
        N.db.berkas.push(f);
        N.catat("mengunggah", f.nama, "ke Pustaka", "berkas", f.proyek, "#/pustaka");
        return f;
      }, 200);
    },
    hapus: function (id) {
      return tulis(function () {
        var f = N.berkas(id);
        if (!f) throw { status: 404, pesan: "Berkas tidak ditemukan." };
        N.db.berkas.splice(N.db.berkas.indexOf(f), 1);
        return f;
      });
    }
  };

  /* ---------- Warta ---------- */
  api.warta = {
    daftar: function () { return panggil(function (s) { return s === "kosong" ? [] : N.wartaSaya().slice().sort(function (a, b) { return new Date(b.waktu) - new Date(a.waktu); }); }); },
    baca: function (id, dibaca) {
      return tulis(function () {
        var w = N.db.warta.filter(function (x) { return x.id === id; })[0];
        if (!w) throw { status: 404, pesan: "Warta tidak ditemukan." };
        w.dibaca = dibaca !== false;
        return w;
      }, 250);
    },
    bacaSemua: function () { return tulis(function () { var n = 0; N.wartaSaya().forEach(function (w) { if (!w.dibaca) { w.dibaca = true; n++; } }); return n; }); }
  };

  /* ---------- Tim dan profil ---------- */
  function ringkasAnggota(u) {
    var proyek = proyekAktif().filter(function (p) { return p.anggota.indexOf(u.id) > -1; });
    return { pengguna: u, proyek: proyek.length, terbuka: N.db.tugas.filter(function (t) { return t.penerima === u.id && t.status !== "done"; }).length };
  }
  function simpanProfil(u, bidang) {
    var baru = N.simpan.ambil("pengguna-baru", []), i = baru.map(function (x) { return x.id; }).indexOf(u.id);
    if (i > -1) { baru[i] = u; N.simpan.taruh("pengguna-baru", baru); return; }
    var semua = N.simpan.ambil("profil", {});
    semua[u.id] = semua[u.id] || {};
    bidang.forEach(function (k) { semua[u.id][k] = u[k]; });
    N.simpan.taruh("profil", semua);
  }
  api.tim = {
    daftar: function () { return panggil(function (s) { return s === "kosong" ? [] : N.db.pengguna.map(ringkasAnggota); }); },
    rinci: function (id) {
      return panggil(function (s) {
        var u = N.pengguna(id);
        if (!u) throw { status: 404, pesan: "Anggota ini tidak ditemukan di Studio Lentera." };
        var kosong = s === "kosong";
        return {
          pengguna: u,
          proyek: kosong ? [] : proyekAktif().filter(function (p) { return p.anggota.indexOf(id) > -1; }).map(ringkasProyek),
          tugas: kosong ? [] : N.db.tugas.filter(function (t) { return t.penerima === id && t.status !== "done" && (N.proyek(t.proyek) || {}).status === "aktif"; }),
          selesai: kosong ? 0 : N.db.tugas.filter(function (t) { return t.penerima === id && t.status === "done"; }).length
        };
      });
    },
    undang: function (d) {
      return tulis(function () {
        wajib(d, { nama: "Nama lengkap wajib diisi.", email: "Email wajib diisi.", jabatan: "Jabatan wajib diisi." });
        var email = d.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { email: "Format email belum benar." } };
        if (N.db.pengguna.some(function (u) { return u.email === email; })) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { email: "Email ini sudah terdaftar di ruang kerja." } };
        var u = penggunaBaru(d.nama, email, d.peran || "anggota", d.jabatan.trim());
        u.status = "Diundang";
        N.catat("mengundang", u.nama, "ke ruang kerja " + N.db.ruangKerja.nama, "proyek", null, "#/tim/" + u.id);
        return u;
      });
    },
    ubahPeran: function (id, peran) {
      return tulis(function () {
        var u = N.pengguna(id);
        if (!u) throw { status: 404, pesan: "Anggota tidak ditemukan." };
        u.peran = peran; simpanProfil(u, ["peran"]);
        return u;
      });
    }
  };
  function penggunaBaru(nama, email, peran, jabatan) {
    var w = N.db.warnaAvatar;
    var u = { id: N.idBaru("u"), nama: nama.trim().replace(/\s+/g, " "), email: email, peran: peran, jabatan: jabatan, warna: w[N.db.pengguna.length % w.length], status: "Daring", bio: "", telepon: "", lokasi: "", bergabung: new Date().toISOString() };
    u.panggilan = u.nama.split(" ")[0];
    N.db.pengguna.push(u);
    var baru = N.simpan.ambil("pengguna-baru", []); baru.push(u); N.simpan.taruh("pengguna-baru", baru);
    return u;
  }
  api.profil = {
    simpan: function (d) {
      return tulis(function () {
        wajib(d, { nama: "Nama lengkap wajib diisi.", panggilan: "Nama panggilan wajib diisi.", jabatan: "Jabatan wajib diisi." });
        if (d.telepon && !/^[0-9+\-\s]{8,16}$/.test(d.telepon.trim())) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { telepon: "Nomor telepon hanya berisi angka, 8–16 digit." } };
        var u = saya(), bidang = ["nama", "panggilan", "jabatan", "bio", "telepon", "lokasi", "warna", "status"];
        bidang.forEach(function (k) { if (d[k] != null) u[k] = String(d[k]).trim(); });
        simpanProfil(u, bidang);
        return u;
      });
    }
  };

  /* ---------- Pengaturan (bertahan setelah muat ulang) ---------- */
  function pengaturanAwal() {
    var p = { jenis: {}, surelHarian: true, suara: false };
    N.db.jenisWarta.forEach(function (j) { p.jenis[j.id] = j.aktif; });
    return p;
  }
  api.pengaturan = {
    ambil: function () {
      return panggil(function () {
        var awal = pengaturanAwal(), s = N.simpan.ambil("pengaturan." + saya().id, null);
        if (s) { Object.keys(s.jenis || {}).forEach(function (k) { awal.jenis[k] = s.jenis[k]; }); awal.surelHarian = s.surelHarian; awal.suara = s.suara; }
        return awal;
      });
    },
    simpan: function (p) { return tulis(function () { N.simpan.taruh("pengaturan." + saya().id, p); return p; }, 300); },
    ubahSandi: function (d) {
      return tulis(function () {
        if (d.lama !== N.db.sandiDemo) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { lama: "Kata sandi saat ini tidak cocok." } };
        return true; // Prototipe: kata sandi tidak pernah disimpan atau diubah sungguhan.
      }, 700);
    }
  };

  /* ---------- Pendaftaran ---------- */
  api.daftar = function (d) {
    return N.tunda(900).then(function () {
      if (N.skenario() === "luring") throw { status: 0, pesan: "Tidak ada sambungan internet. Periksa jaringan Anda lalu coba lagi." };
      if (N.skenario() === "galat") throw { status: 500, pesan: "Pendaftaran gagal karena server bermasalah. Coba lagi beberapa saat lagi." };
      var email = d.email.trim().toLowerCase();
      if (N.db.pengguna.some(function (u) { return u.email === email; })) throw { status: 422, pesan: "Periksa kembali isian yang ditandai.", kolom: { email: "Email ini sudah terdaftar. Silakan masuk." } };
      return penggunaBaru(d.nama, email, "anggota", (d.jabatan || "").trim() || "Anggota Tim");
    });
  };
})();
