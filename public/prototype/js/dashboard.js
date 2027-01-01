/* Niskala — Beranda: gaya Meja (C) saja. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon;

  var akarBeranda = null, data = null, urutan = 0;

  /* ---------- Bagian bersama ---------- */
  function pintasan(saya) {
    var p = [
      { label: "Buat tugas", ket: "Tambah ke papan", ikon: "plus", ke: "#/tugas" },
      { label: "Unggah berkas", ket: "Simpan di Pustaka", ikon: "upload", ke: "#/pustaka" },
      { label: "Mulai obrolan", ket: "Pribadi atau grup", ikon: "message-circle", ke: "#/obrolan" }
    ];
    if (saya.peran === "admin") p.push({ label: "Undang anggota", ket: "Kelola tim", ikon: "user-plus", ke: "#/tim" });
    else if (saya.peran === "pm") p.push({ label: "Buat proyek", ket: "Mulai dari ringkasan", ikon: "folder-kanban", ke: "#/proyek" });
    else p.push({ label: "Lihat tim", ket: "Direktori anggota", ikon: "users", ke: "#/tim" });
    return p;
  }
  function judulTugas(saya) {
    return saya.peran === "admin" ? "seluruh ruang kerja" : saya.peran === "pm" ? "tim Anda" : "Anda";
  }
  function lede(d) {
    var a = d.angka, n = d.perhatian.length + d.perhatianLain;
    if (!a.total && !a.proyekAktif) return "Belum ada proyek atau tugas untuk " + judulTugas(d.saya) + ". Halaman ini akan terisi begitu pekerjaan pertama dibuat.";
    var k1 = n ? n + " tugas menunggu perhatian" + (a.terlambat ? ", " + a.terlambat + " di antaranya sudah lewat tenggat" : "") + "." : "Tidak ada yang mendesak hari ini.";
    return k1 + " " + a.proyekAktif + " proyek sedang berjalan untuk " + judulTugas(d.saya) + ".";
  }
  function tenggat(t) {
    var tg = N.tgl.tenggat(t.tenggat);
    return '<span class="tenggat tenggat--' + tg.nada + '">' + (tg.nada === "terlambat" ? ik("triangle-alert") : ik("calendar")) + e(tg.teks) + "</span>";
  }
  function kotakSelesai(t) {
    return '<button type="button" class="kotak" data-aksi="status-tugas" data-id="' + t.id + '" data-status="done" aria-label="Tandai selesai: ' + e(t.judul) + '">' + ik("check") + "</button>";
  }
  function siapa(t, d) {
    if (d.saya.peran === "anggota") return "";
    var u = N.pengguna(t.penerima);
    return u ? '<span class="siapa">' + N.avatar(u, 24) + '<span class="sr">Penerima tugas: </span><span class="siapa__nama">' + e(u.panggilan) + "</span></span>" : "";
  }
  function kosongTugas(d) {
    if (!d.angka.total) return N.keadaan({ ikon: "square-kanban", judul: "Belum ada tugas", teks: "Tugas yang ditugaskan kepada " + judulTugas(d.saya) + " akan muncul di sini.", aksi: '<a class="btn btn--utama btn--kecil" href="#/tugas">' + ik("plus") + "Buat tugas pertama</a>" });
    return N.keadaan({ ikon: "circle-check", judul: "Tidak ada yang mendesak", teks: "Semua tugas berprioritas tinggi dan bertenggat dekat sudah tertangani.", aksi: '<a class="btn btn--kecil" href="#/tugas">Lihat papan tugas</a>' });
  }
  function kosongProyek(d) {
    var pm = d.saya.peran !== "anggota";
    return N.keadaan({ ikon: "folder-kanban", judul: "Belum ada proyek aktif", teks: pm ? "Buat proyek untuk mulai membagi pekerjaan kepada tim." : "Anda belum ditambahkan ke proyek mana pun. Hubungi manajer proyek Anda.", aksi: pm ? '<a class="btn btn--utama btn--kecil" href="#/proyek">' + ik("plus") + "Buat proyek</a>" : '<a class="btn btn--kecil" href="#/tim">Lihat direktori tim</a>' });
  }
  function kosongKabar() {
    return N.keadaan({ ikon: "bell", judul: "Belum ada kabar", teks: "Aktivitas tim pada proyek Anda akan tercatat di sini." });
  }
  function tombolSegarkan(kelas) {
    return '<button type="button" class="btn ' + (kelas || "") + '" data-aksi="segarkan">' + ik("refresh-cw") + "Segarkan</button>";
  }
  function kalimatAktivitas(a) {
    var u = N.pengguna(a.aktor);
    return "<strong>" + e(u.panggilan) + "</strong> " + e(a.kata) + " <em>" + e(a.objek) + "</em>" + (a.keterangan ? " " + e(a.keterangan) : "");
  }

  /* ---------- Meja ---------- */
  function arahC(d) {
    var a = d.angka, persen = a.total ? Math.round((a.selesai / a.total) * 100) : 0, kel = 2 * Math.PI * 52;
    var warna = ["peach", "sky", "mint", "lilac"];
    var tim = [];
    d.proyek.forEach(function (p) { p.anggota.forEach(function (id) { if (tim.indexOf(id) === -1 && id !== d.saya.id) tim.push(id); }); });
    return '<div class="dc">' +
      '<header class="dc-ubin dc-salam"><p class="dc-tgl">' + e(N.tgl.panjang()) + '</p><h1 class="display dc-judul">' + e(N.tgl.salam()) + ",<br>" + e(d.saya.panggilan) + "!</h1>" +
        '<p class="dc-lede">' + e(lede(d)) + "</p>" +
        '<div class="dc-salam__kaki"><div class="dc-aksi"><button type="button" class="btn btn--utama" data-aksi="tugas-baru">' + ik("plus") + "Buat tugas</button>" + tombolSegarkan() + "</div>" +
        (tim.length ? '<div class="dc-tim"><span class="avatar-tumpuk">' + tim.slice(0, 5).map(function (id) { return N.avatar(N.pengguna(id), 34); }).join("") + "</span><span>Bekerja dengan " + tim.length + " rekan</span></div>" : "") + "</div></header>" +
      '<section class="dc-ubin dc-cincin" aria-label="Kemajuan tugas"><svg viewBox="0 0 120 120" role="img" aria-label="' + persen + ' persen tugas selesai"><circle cx="60" cy="60" r="52" class="dc-cincin__dasar"/><circle cx="60" cy="60" r="52" class="dc-cincin__isi" stroke-dasharray="' + kel.toFixed(1) + '" stroke-dashoffset="' + (kel * (1 - persen / 100)).toFixed(1) + '"/><text x="60" y="68" text-anchor="middle">' + persen + "%</text></svg>" +
        "<p><strong>" + a.selesai + " dari " + a.total + "</strong> tugas selesai</p></section>" +
      '<section class="dc-angka" aria-label="Ringkasan">' +
        '<a class="dc-ubin dc-bil dc-bil--peach" href="#/tugas/terlambat"><strong class="display">' + a.terlambat + "</strong><span>Terlambat</span></a>" +
        '<a class="dc-ubin dc-bil dc-bil--butter" href="#/tugas/pekan-ini"><strong class="display">' + a.pekanIni + "</strong><span>Tenggat pekan ini</span></a>" +
        '<a class="dc-ubin dc-bil dc-bil--sky" href="#/proyek"><strong class="display">' + a.proyekAktif + "</strong><span>Proyek aktif</span></a>" +
        '<a class="dc-ubin dc-bil dc-bil--mint" href="#/tugas/doing"><strong class="display">' + a.dikerjakan + "</strong><span>Sedang dikerjakan</span></a>" +
      "</section>" +
      '<section class="dc-ubin dc-catatan" aria-labelledby="dc-1"><div class="dc-rubrik"><h2 id="dc-1" class="display">Perlu perhatian</h2><a href="#/tugas">Papan tugas' + ik("arrow-right") + "</a></div>" +
        (d.perhatian.length ? '<ul class="dc-tempel">' + d.perhatian.map(function (t) {
          return "<li><div class=\"dc-tempel__atas\">" + N.tandaPrioritas(t.prioritas) + kotakSelesai(t) + '</div><button type="button" class="dc-tempel__judul" data-aksi="buka-tugas" data-id="' + t.id + '">' + e(t.judul) + "</button>" +
            '<p class="dc-tempel__proyek">' + e(N.proyek(t.proyek).nama) + '</p><div class="dc-tempel__kaki">' + tenggat(t) + siapa(t, d) + "</div></li>";
        }).join("") + "</ul>" + (d.perhatianLain ? '<p class="dc-lain"><a href="#/tugas">+' + d.perhatianLain + " tugas lain</a></p>" : "") : kosongTugas(d)) + "</section>" +
      '<section class="dc-ubin dc-proyek" aria-labelledby="dc-2"><div class="dc-rubrik"><h2 id="dc-2" class="display">Proyek</h2><a href="#/proyek">Semua' + ik("arrow-right") + "</a></div>" +
        (d.proyek.length ? "<ul>" + d.proyek.map(function (p, i) {
          return '<li><a class="dc-pr dc-pr--' + warna[i % 4] + '" href="#/proyek/' + p.id + '"><strong>' + e(p.nama) + "</strong><span>" + p.selesai + "/" + p.jumlah + " tugas · " + e(N.tgl.pendek(p.tenggat)) + '</span><span class="dc-pr__ukur"><span class="batang" role="img" aria-label="Kemajuan ' + p.kemajuan + ' persen"><i style="width:' + p.kemajuan + '%"></i></span><b>' + p.kemajuan + "%</b></span></a></li>";
        }).join("") + "</ul>" : kosongProyek(d)) + "</section>" +
      '<section class="dc-ubin dc-kabar" aria-labelledby="dc-3"><div class="dc-rubrik"><h2 id="dc-3" class="display">Kabar tim</h2><a href="#/warta">Warta' + ik("arrow-right") + "</a></div>" +
        (d.aktivitas.length ? "<ol>" + d.aktivitas.slice(0, 5).map(function (x) {
          return '<li><a href="' + x.tujuan + '">' + N.avatar(N.pengguna(x.aktor), 34) + "<div><p>" + kalimatAktivitas(x) + "</p><small>" + e(N.tgl.lalu(x.waktu)) + "</small></div></a></li>";
        }).join("") + "</ol>" : kosongKabar()) + "</section>" +
      '<nav class="dc-pintas" aria-label="Pintasan"><ul>' + pintasan(d.saya).map(function (p) {
        return '<li><a class="dc-ubin" href="' + p.ke + '"><span class="dc-pintas__ikon">' + ik(p.ikon) + "</span><strong>" + p.label + "</strong><small>" + p.ket + "</small></a></li>";
      }).join("") + "</ul></nav></div>";
  }

  /* ---------- Keadaan muat dan galat ---------- */
  function kerangka() {
    var baris = "";
    for (var i = 0; i < 4; i++) baris += '<div class="kerangka" style="height:58px"></div>';
    return '<div class="kb" aria-busy="true"><p class="sr" role="status">Memuat beranda…</p>' +
      '<div class="kerangka" style="height:14px;width:min(260px,60%)"></div><div class="kerangka" style="height:56px;width:min(520px,90%)"></div><div class="kerangka" style="height:18px;width:min(420px,80%)"></div>' +
      '<div class="kb-4"><div class="kerangka"></div><div class="kerangka"></div><div class="kerangka"></div><div class="kerangka"></div></div>' +
      '<div class="kb-2"><div class="kb-kol">' + baris + '</div><div class="kb-kol">' + baris + "</div></div></div>";
  }
  function galat(err) {
    return N.keadaan({
      galat: true, besar: true, ikon: err.status === 0 ? "wifi-off" : "triangle-alert",
      judul: err.status === 0 ? "Beranda tidak dapat dijangkau" : "Beranda gagal dimuat",
      teks: err.pesan || "Terjadi kesalahan. Coba lagi.",
      aksi: '<button type="button" class="btn btn--utama" data-aksi="segarkan">' + ik("refresh-cw") + "Coba lagi</button>"
    });
  }

  function gambar(isi) {
    if (!akarBeranda || !document.contains(akarBeranda)) return;
    akarBeranda.innerHTML = '<div class="beranda-isi">' + isi + "</div>";
  }
  function gambarData() {
    gambar(arahC(data));
  }

  N.beranda = {
    muat: function (opsi) {
      opsi = opsi || {};
      var nomor = ++urutan;
      if (!opsi.senyap) gambar(kerangka());
      return N.api.beranda().then(function (d) {
        if (nomor !== urutan) return;
        data = d;
        gambarData();
        if (opsi.umpan) N.toast("Beranda diperbarui.");
      }).catch(function (err) {
        if (nomor !== urutan) return;
        data = null;
        gambar(galat(err));
      });
    },
    aktif: function () { return !!(akarBeranda && document.contains(akarBeranda)); }
  };

  N.layarBeranda = function (akar) {
    akarBeranda = akar;
    data = null;
    N.beranda.muat();
  };
})();
