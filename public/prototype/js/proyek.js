/* Niskala — Proyek: daftar, rincian, buat/ubah, arsip. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  function tumpuk(ids, maks) {
    var lebih = ids.length - maks;
    return '<span class="avatar-tumpuk">' + ids.slice(0, maks).map(function (id) { return N.avatar(N.pengguna(id), 30); }).join("") + (lebih > 0 ? '<span class="avatar avatar--lebih" style="--uk:30px" aria-hidden="true">+' + lebih + "</span>" : "") + '</span><span class="sr">' + ids.length + " anggota</span>";
  }
  function tandaStatus(p) {
    return p.status === "arsip" ? '<span class="tanda tanda--rendah">' + ik("archive") + "Arsip</span>" : '<span class="tanda tanda--ok">Aktif</span>';
  }

  N.formProyek = function (id, pemicu) {
    var p = id ? N.proyek(id) : null, saya = N.sesi.saya(), pemilik = p ? p.pemilik : saya.id;
    ui.dialogForm({
      pita: p ? "Ubah proyek" : "Proyek baru", judul: p ? p.nama : "Buat proyek", label: p ? "Simpan perubahan" : "Buat proyek", ikon: p ? "check" : "plus", pemicu: pemicu, lebar: true,
      nilai: p ? { nama: p.nama, klien: p.klien, deskripsi: p.deskripsi, tenggat: N.tgl.isoHari(p.tenggat), anggota: p.anggota } : { anggota: [saya.id] },
      kolom: [
        { nama: "nama", label: "Nama proyek", wajib: true, maks: 70, fokus: true, placeholder: "Contoh: Aplikasi Antrean Klinik Sehat" },
        { nama: "klien", label: "Klien", wajib: true, maks: 60, setengah: true, placeholder: "Nama perusahaan klien" },
        { nama: "tenggat", label: "Tenggat", jenis: "tanggal", wajib: true, setengah: true },
        { nama: "deskripsi", label: "Ringkasan", jenis: "area", baris: 3, maks: 300, placeholder: "Satu atau dua kalimat tentang tujuan proyek." },
        { nama: "anggota", label: "Anggota proyek", jenis: "banyak", bantuan: "Manajer proyek selalu menjadi anggota.", opsi: N.db.pengguna.map(function (u) { return [u.id, u.nama + (u.id === pemilik ? " (manajer proyek)" : ""), N.avatar(u, 24), u.id === pemilik]; }) }
      ],
      simpan: function (d) { d.id = p ? p.id : null; if (d.anggota.indexOf(pemilik) === -1) d.anggota.push(pemilik); return N.api.proyek.simpan(d); },
      berhasil: function (h) {
        N.toast(h.baru ? "Proyek “" + h.proyek.nama + "” dibuat." : "Perubahan proyek disimpan.");
        if (h.baru) location.hash = "#/proyek/" + h.proyek.id; else if (N.layarAktif) N.layarAktif.muat({ senyap: true });
      }
    });
  };
  N.AKSI["proyek-baru"] = function (el) { N.formProyek(null, el); };
  N.AKSI["proyek-ubah"] = function (el) { N.formProyek(el.getAttribute("data-id"), el); };
  N.AKSI["proyek-arsip"] = function (el) {
    var p = N.proyek(el.getAttribute("data-id")), arsip = p.status === "aktif";
    ui.konfirmasi(arsip
      ? { pita: "Arsipkan proyek", judul: "Arsipkan “" + p.nama + "”?", teks: "Proyek dan tugasnya tidak lagi tampil di Beranda dan papan Tugas. Anda dapat memulihkannya kapan saja dari daftar Proyek.", label: "Arsipkan", ikon: "archive", bahaya: true, pemicu: el }
      : { pita: "Pulihkan proyek", judul: "Pulihkan “" + p.nama + "”?", teks: "Proyek kembali aktif dan tugasnya tampil lagi di papan Tugas.", label: "Pulihkan", ikon: "archive-restore", pemicu: el }
    ).then(function (ya) {
      if (!ya) return;
      N.api.proyek.arsip(p.id, arsip).then(function () {
        N.toast(arsip ? "Proyek “" + p.nama + "” diarsipkan." : "Proyek “" + p.nama + "” dipulihkan.");
        if (N.layarAktif) N.layarAktif.muat({ senyap: true });
      }).catch(ui.gagal);
    });
  };

  /* ---------- Daftar ---------- */
  function daftar(akar) {
    var el = ui.bingkai(akar, "lp"), saya = N.sesi.saya();
    var st = { d: null, q: "", status: "aktif", saya: false };
    var bolehBuat = saya.peran !== "anggota";

    function isi() {
      var q = st.q.trim().toLowerCase();
      var cocok = st.d.filter(function (p) {
        if (st.status !== "semua" && p.status !== st.status) return false;
        if (st.saya && p.anggota.indexOf(saya.id) === -1) return false;
        return !q || (p.nama + " " + p.klien + " " + p.deskripsi).toLowerCase().indexOf(q) > -1;
      });
      var wadah = N.$("#lp-isi", el);
      if (!st.d.length) {
        wadah.innerHTML = N.keadaan({ besar: true, ikon: "folder-kanban", judul: "Belum ada proyek", teks: bolehBuat ? "Buat proyek pertama untuk mulai membagi pekerjaan kepada tim." : "Belum ada proyek di ruang kerja ini. Manajer proyek Anda dapat membuatnya.", aksi: bolehBuat ? '<button type="button" class="btn btn--utama" data-aksi="proyek-baru">' + ik("plus") + "Buat proyek</button>" : "" });
        return;
      }
      if (!cocok.length) {
        wadah.innerHTML = N.keadaan({ besar: true, ikon: "list-filter", judul: "Tidak ada proyek yang cocok", teks: st.status === "arsip" && !q && !st.saya ? "Belum ada proyek yang diarsipkan." : "Coba kata kunci lain atau ubah saringan.", aksi: '<button type="button" class="btn" data-lokal="ulang">' + ik("rotate-ccw") + "Hapus saringan</button>" });
        return;
      }
      wadah.innerHTML = '<p class="mono lt-ringkas">' + cocok.length + " dari " + st.d.length + ' proyek ditampilkan</p><ul class="pr-daftar">' + cocok.map(function (p, i) {
        var pm = N.pengguna(p.pemilik), tg = N.tgl.tenggat(p.tenggat), anggota = p.anggota.indexOf(saya.id) > -1, arsip = p.status === "arsip";
        return '<li><a class="pr-kartu' + (arsip ? " pr-kartu--arsip" : "") + '" href="#/proyek/' + p.id + '">' +
          '<div class="pr-kartu__atas"><span class="mono pr-kartu__no" aria-hidden="true">' + ("0" + (i + 1)).slice(-2) + "</span>" +
            '<span class="mono pr-kartu__klien">' + e(p.klien) + "</span>" +
            (arsip ? tandaStatus(p) : (anggota ? '<span class="tanda tanda--ok">Anda anggota</span>' : "")) + "</div>" +
          '<h2 class="display pr-kartu__nama">' + e(p.nama) + "</h2>" +
          '<p class="pr-kartu__desk">' + e(p.deskripsi || "Belum ada ringkasan.") + "</p>" +
          '<div class="pr-kartu__ukur"><div class="pr-kartu__persen"><strong class="display">' + p.kemajuan + '%</strong><span>' + p.selesai + " dari " + p.jumlah + " tugas selesai</span></div>" +
            '<span class="batang" role="img" aria-label="Kemajuan ' + p.kemajuan + ' persen"><i style="width:' + p.kemajuan + '%"></i></span></div>' +
          '<div class="pr-kartu__kaki"><div class="pr-kartu__tim">' + tumpuk(p.anggota, 4) + "<small>PM " + e(pm ? pm.panggilan : "—") + "</small></div>" +
            (arsip ? '<span class="tenggat">' + ik("archive") + "Diarsipkan</span>" : '<span class="tenggat tenggat--' + tg.nada + '">' + ik("calendar") + "Tenggat " + e(N.tgl.pendek(p.tenggat)) + "</span>") + "</div>" +
          "</a></li>";
      }).join("") + "</ul>";
    }
    function gambar(d) {
      st.d = d;
      var n = function (s) { return d.filter(function (p) { return p.status === s; }).length; };
      el.innerHTML = ui.kepala({
        pita: ["Buku proyek", n("aktif") + " aktif · " + n("arsip") + " arsip", N.db.ruangKerja.nama],
        judul: "Proyek", lede: "Semua pekerjaan klien " + N.db.ruangKerja.nama + ", dari yang sedang berjalan sampai yang sudah diserahterimakan.",
        aksi: bolehBuat ? '<button type="button" class="btn btn--utama" data-aksi="proyek-baru">' + ik("plus") + "Buat proyek</button>" : ""
      }) + '<div class="bilah-saring" role="search" aria-label="Saring proyek">' + ui.cari("Cari proyek", st.q, "Cari nama proyek atau klien…") +
        '<div class="saring"><span class="mono">Status</span>' + ui.segmen("status", "Status proyek", [["aktif", "Aktif", n("aktif")], ["arsip", "Arsip", n("arsip")], ["semua", "Semua", d.length]], st.status) + "</div>" +
        '<label class="centang saring__centang"><input type="checkbox" id="lp-saya"' + (st.saya ? " checked" : "") + "> Hanya proyek saya</label></div>" +
        '<div id="lp-isi"></div>';
      isi();
    }
    el.addEventListener("input", function (ev) {
      if (ev.target.getAttribute("data-saring") === "q") { st.q = ev.target.value; isi(); }
      if (ev.target.id === "lp-saya") { st.saya = ev.target.checked; isi(); }
    });
    el.addEventListener("click", function (ev) {
      var seg = ev.target.closest('[data-seg="status"]');
      if (seg) {
        st.status = seg.getAttribute("data-nilai");
        N.$$('[data-seg="status"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b === seg)); });
        isi();
      }
      if (ev.target.closest('[data-lokal="ulang"]')) { st.q = ""; st.status = "semua"; st.saya = false; gambar(st.d); N.$('[data-saring="q"]', el).focus(); }
    });
    ui.muat(el, { nama: "daftar proyek", api: N.api.proyek.daftar, gambar: gambar, kerangka: ui.kerangka(4, 104) });
  }

  /* ---------- Rincian ---------- */
  function rinci(akar, id) {
    var el = ui.bingkai(akar, "lr");
    function barisTugas(t) {
      var u = N.pengguna(t.penerima), selesai = t.status === "done";
      return '<li class="' + (selesai ? "selesai" : "") + '">' +
        (selesai ? '<span class="kotak kotak--isi" aria-hidden="true">' + ik("check") + "</span>" : '<button type="button" class="kotak" data-aksi="status-tugas" data-id="' + t.id + '" data-status="done" aria-label="Tandai selesai: ' + e(t.judul) + '">' + ik("check") + "</button>") +
        '<div class="da-tugas__isi"><button type="button" class="da-tugas__judul" data-aksi="buka-tugas" data-id="' + t.id + '">' + e(t.judul) + "</button>" +
        '<p class="da-tugas__meta"><span>' + e(N.labelStatus(t.status)) + "</span>" + N.htmlTenggat(t, t.status) + (u ? '<span class="siapa">' + N.avatar(u, 24) + '<span class="siapa__nama">' + e(u.panggilan) + "</span></span>" : "") + "</p></div>" + N.tandaPrioritas(t.prioritas) + "</li>";
    }
    function gambar(d) {
      var p = d.proyek, kelola = N.bolehKelola(p), pm = N.pengguna(p.pemilik), tg = N.tgl.tenggat(p.tenggat);
      var buka = d.tugas.filter(function (t) { return t.status !== "done"; });
      var urut = { doing: 0, todo: 1, done: 2 };
      var tugas = d.tugas.slice().sort(function (a, b) { return urut[a.status] - urut[b.status] || (a.tenggat ? new Date(a.tenggat) : 9e15) - (b.tenggat ? new Date(b.tenggat) : 9e15); });
      document.title = p.nama + " — Niskala";
      el.innerHTML = ui.kepala({
        kembali: ["#/proyek", "Semua proyek"], pita: ["Proyek", p.klien, p.status === "arsip" ? "Diarsipkan" : "Aktif"],
        judul: p.nama, lede: p.deskripsi || "Belum ada ringkasan untuk proyek ini.",
        aksi: (p.status === "aktif" ? '<button type="button" class="btn btn--utama" data-aksi="tugas-baru" data-proyek="' + p.id + '">' + ik("plus") + "Buat tugas</button>" : "") +
          (kelola ? '<button type="button" class="btn" data-aksi="proyek-ubah" data-id="' + p.id + '">' + ik("pencil") + "Ubah</button>" +
            '<button type="button" class="btn" data-aksi="proyek-arsip" data-id="' + p.id + '">' + ik(p.status === "aktif" ? "archive" : "archive-restore") + (p.status === "aktif" ? "Arsipkan" : "Pulihkan") + "</button>" : "")
      }) +
      (p.status === "arsip" ? '<p class="catatan">' + ik("archive") + "<span>Proyek ini diarsipkan. Isinya masih dapat dibaca, tetapi tidak tampil di Beranda dan papan Tugas.</span></p>" : "") +
      '<section class="da-angka" aria-label="Ringkasan proyek">' +
        '<div><span class="mono">Kemajuan</span><strong class="display">' + p.kemajuan + '%</strong><span class="batang batang--aksen" role="img" aria-label="Kemajuan ' + p.kemajuan + ' persen"><i style="width:' + p.kemajuan + '%"></i></span></div>' +
        '<div><span class="mono">Tugas terbuka</span><strong class="display">' + buka.length + "</strong><small>" + p.selesai + " dari " + p.jumlah + " selesai</small></div>" +
        '<div><span class="mono">Tenggat</span><strong class="display lr-tgl">' + e(N.tgl.pendek(p.tenggat)) + '</strong><small class="tenggat tenggat--' + (p.status === "arsip" ? "biasa" : tg.nada) + '">' + e(p.status === "arsip" ? "Sudah diserahterimakan" : tg.teks) + "</small></div>" +
        '<div><span class="mono">Manajer proyek</span><strong class="display lr-tgl">' + e(pm ? pm.panggilan : "—") + "</strong><small>" + p.anggota.length + " anggota</small></div>" +
      "</section>" +
      '<div class="da-kisi"><div class="da-kolom">' +
        '<section aria-labelledby="lr-1">' + ui.rubrik("01", "Tugas", p.status === "aktif" ? '<a href="#/tugas/' + p.id + '">Buka di papan' + ik("arrow-right") + "</a>" : "", "lr-1") +
          (tugas.length ? '<ul class="da-tugas">' + tugas.map(barisTugas).join("") + "</ul>" : N.keadaan({ ikon: "square-kanban", judul: "Belum ada tugas", teks: "Pecah pekerjaan proyek ini menjadi tugas supaya mudah dibagi.", aksi: p.status === "aktif" ? '<button type="button" class="btn btn--utama btn--kecil" data-aksi="tugas-baru" data-proyek="' + p.id + '">' + ik("plus") + "Buat tugas pertama</button>" : "" })) + "</section>" +
        '<section aria-labelledby="lr-2">' + ui.rubrik("02", "Berkas", '<a href="#/pustaka">Pustaka' + ik("arrow-right") + "</a>", "lr-2") +
          (d.berkas.length ? '<ul class="lr-berkas">' + d.berkas.map(function (f) {
            return '<li><button type="button" data-aksi="berkas-lihat" data-id="' + f.id + '">' + ik(N.ikonBerkas(f.tipe)) + "<span><strong>" + e(f.nama) + "</strong><small>" + e(f.tipe) + " · " + N.ukuran(f.ukuran) + " · " + e(N.pengguna(f.pemilik).panggilan) + ", " + e(N.tgl.lalu(f.diunggah).toLowerCase()) + "</small></span></button></li>";
          }).join("") + "</ul>" : N.keadaan({ ikon: "library", judul: "Belum ada berkas", teks: "Berkas yang diunggah untuk proyek ini akan muncul di sini.", aksi: '<a class="btn btn--kecil" href="#/pustaka">Buka Pustaka</a>' })) + "</section>" +
      '</div><aside class="da-samping">' +
        '<section aria-labelledby="lr-3">' + ui.rubrik("03", "Anggota", '<span class="mono">' + p.anggota.length + " orang</span>", "lr-3") +
          '<ul class="lr-orang">' + p.anggota.map(function (uid) {
            var u = N.pengguna(uid);
            return u ? '<li><a href="#/tim/' + u.id + '">' + N.avatar(u, 38) + "<span><strong>" + e(u.nama) + "</strong><small>" + e(u.jabatan) + "</small></span>" + (uid === p.pemilik ? '<span class="tanda tanda--rendah">PM</span>' : "") + "</a></li>" : "";
          }).join("") + "</ul></section>" +
        '<section aria-labelledby="lr-4">' + ui.rubrik("04", "Aktivitas", "", "lr-4") +
          (d.aktivitas.length ? '<ol class="da-kabar">' + d.aktivitas.map(function (a) {
            var u = N.pengguna(a.aktor), isi = '<span class="mono">' + e(N.tgl.lalu(a.waktu)) + "</span><p><strong>" + e(u ? u.panggilan : "Seseorang") + "</strong> " + e(a.kata) + " <em>" + e(a.objek) + "</em>" + (a.keterangan ? " " + e(a.keterangan) : "") + "</p>";
            return "<li>" + (a.tujuan ? '<a class="lr-kabar" href="' + e(a.tujuan) + '">' + isi + "</a>" : '<div class="lr-kabar">' + isi + "</div>") + "</li>";
          }).join("") + "</ol>" : N.keadaan({ ikon: "bell", judul: "Belum ada aktivitas", teks: "Perubahan pada proyek ini akan tercatat di sini." })) + "</section>" +
      "</aside></div>";
    }
    ui.muat(el, { nama: "proyek", api: function () { return N.api.proyek.rinci(id); }, gambar: gambar, kerangka: ui.kerangka(5, 72) });
  }

  N.LAYAR.proyek = function (akar, param) { var id = typeof param === "string" ? param : param && param.id || null; if (id) rinci(akar, id); else daftar(akar); };
})();
