/* Niskala — kerangka aplikasi: navigasi, kepala, pencarian, menu, laci. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon;

  N.NAV = [
    { id: "beranda", label: "Beranda", ikon: "house" },
    { id: "obrolan", label: "Obrolan", ikon: "messages-square", lencana: "obrolan" },
    { id: "pustaka", label: "Pustaka", ikon: "library" },
    { id: "proyek", label: "Proyek", ikon: "folder-kanban" },
    { id: "tugas", label: "Tugas", ikon: "square-kanban" },
    { id: "warta", label: "Warta", ikon: "bell", lencana: "warta" },
    { id: "tim", label: "Tim", ikon: "users" },
    { id: "pengaturan", label: "Pengaturan", ikon: "settings" }
  ];


  function lencana(n, label) { return n ? '<span class="lencana" aria-label="' + n + " " + label + '">' + n + "</span>" : ""; }

  function htmlNav(rute) {
    var hit = N.hitungLencana();
    return N.NAV.map(function (n, i) {
      return '<li><a class="nav__item" href="#/' + n.id + '"' + (n.id === rute ? ' aria-current="page"' : "") + ' title="' + n.label + '">' +
        '<span class="nav__no" aria-hidden="true">' + ("0" + (i + 1)).slice(-2) + "</span>" + ik(n.ikon) + '<span class="nav__label">' + n.label + "</span>" +
        (n.lencana ? lencana(hit[n.lencana], "belum dibaca") : "") + "</a></li>";
    }).join("");
  }
  function htmlTab(rute) {
    var hit = N.hitungLencana();
    var tab = ["beranda", "obrolan", "tugas", "warta"].map(function (id) {
      var n = N.NAV.filter(function (x) { return x.id === id; })[0];
      return '<a class="tabbar__item" href="#/' + n.id + '"' + (n.id === rute ? ' aria-current="page"' : "") + ">" + ik(n.ikon) + "<span>" + n.label + "</span>" + (n.lencana ? lencana(hit[n.lencana], "belum dibaca") : "") + "</a>";
    }).join("");
    return tab + '<button type="button" class="tabbar__item" data-aksi="laci" aria-controls="sisi">' + ik("menu") + "<span>Menu</span></button>";
  }
  function htmlTiruan() {
    var kini = N.skenario();
    return '<p class="mono pop__judul">Keadaan data tiruan</p>' + N.SKENARIO.map(function (s) {
      return '<button type="button" class="pop__item" data-aksi="skenario" data-id="' + s.id + '" aria-pressed="' + (s.id === kini) + '"><span><strong>' + s.label + "</strong> · " + s.ket + "</span>" + (s.id === kini ? ik("check") : "") + "</button>";
    }).join("") + '<div class="pop__garis"></div>' +
      '<button type="button" class="pop__item" data-aksi="atur-ulang">' + ik("rotate-ccw") + "Atur ulang data tiruan</button>" +
      '<p class="pop__catatan">Semua data di prototipe ini fiktif. Pilih keadaan untuk melihat tampilan memuat, kosong, dan galat.</p>';
  }
  function labelTiruan() {
    var s = N.SKENARIO.filter(function (x) { return x.id === N.skenario(); })[0];
    return ik("flask-conical") + "<span>Mode tiruan · </span>" + s.label;
  }
  function htmlWartaPop() {
    var belum = N.skenario() === "kosong" ? [] : N.wartaSaya().filter(function (w) { return !w.dibaca; }).sort(function (a, b) { return new Date(b.waktu) - new Date(a.waktu); });
    var isi = belum.length ? belum.slice(0, 6).map(function (w) {
      var j = N.db.jenisWarta.filter(function (x) { return x.id === w.jenis; })[0];
      var aman = /^#\//.test(w.tujuan || "") ? w.tujuan : "#/warta";
      return '<a class="pop__item pop__warta-item" href="' + e(aman) + '" data-aksi="pop-warta-baca" data-id="' + e(w.id) + '">' +
        '<span class="pop__warta-ikon">' + ik(j ? j.ikon : "bell") + "</span>" +
        '<span class="pop__warta-teks"><strong>' + e(w.judul) + "</strong>" +
        (w.pesan ? "<small>" + e(w.pesan) + "</small>" : "") +
        '<span class="pop__warta-waktu">' + e(N.tgl.lalu(w.waktu)) + "</span></span></a>";
    }).join("") : '<p class="pop__catatan" role="status">Tidak ada warta belum dibaca.</p>';
    return '<div class="pop__kepala"><p class="mono pop__judul">Belum dibaca' + (belum.length ? " (" + belum.length + ")" : "") + "</p>" +
      (belum.length ? '<button type="button" class="pop__tautan" data-aksi="pop-warta-semua">Tandai semua</button>' : "") + "</div>" +
      '<div class="pop__warta-daftar">' + isi + "</div>" +
      '<div class="pop__garis"></div><a class="pop__item" href="#/warta">' + ik("bell") + "Lihat semua warta</a>";
  }
  N.AKSI["pop-warta-baca"] = function (el) {
    var id = el.getAttribute("data-id");
    N.cangkang.tutupPop();
    N.api.warta.baca(id, true).then(function () {
      N.cangkang.tandai(N.rute().nama);
      if (N.rute().nama === "warta" && N.layarAktif) N.layarAktif.muat({ senyap: true });
    }).catch(function () {});
  };
  N.AKSI["pop-warta-semua"] = function () {
    N.api.warta.bacaSemua().then(function () {
      N.cangkang.tandai(N.rute().nama);
      if (N.rute().nama === "warta" && N.layarAktif) N.layarAktif.muat({ senyap: true });
      N.toast("Semua warta ditandai dibaca.");
    }).catch(function (err) { N.toast(err.pesan || "Gagal menandai warta.", { galat: true }); });
  };

  N.cangkang = {
    pasang: function (akar, rute) {
      var saya = N.sesi.saya();
      akar.innerHTML =
        '<div class="cangkang" id="cangkang">' +
          '<aside class="sisi" id="sisi" aria-label="Navigasi utama">' +
            '<a class="merek" href="#/beranda" aria-label="Niskala, ke Beranda">' + N.tandaMerek() + '<span class="merek__nama">Niskala</span></a>' +
            '<button type="button" class="btn btn--tenang btn--ikon sisi__tutup" data-aksi="tutup-laci" aria-label="Tutup menu">' + ik("x") + "</button>" +
            '<div class="sisi__ruang"><strong>' + e(N.db.ruangKerja.nama) + '</strong><span class="mono">' + e(N.db.ruangKerja.sektor) + "</span></div>" +
            '<nav aria-label="Menu utama"><ul class="nav" id="nav">' + htmlNav(rute) + "</ul></nav>" +
            '<div class="sisi__kaki"><a class="sisi__saya" href="#/profil" title="Profil Saya">' + N.avatar(saya, 36) + "<div><strong>" + e(saya.nama) + "</strong><span>" + e(N.db.peran[saya.peran]) + "</span></div></a></div>" +
          "</aside>" +
          '<button type="button" class="tirai" data-aksi="tutup-laci" aria-label="Tutup menu" tabindex="-1"></button>' +
          '<div class="pokok">' +
            '<header class="atas">' +
              '<button type="button" class="atas__tombol atas__menu" data-aksi="laci" aria-controls="sisi" aria-expanded="false" aria-label="Buka menu">' + ik("menu") + "</button>" +
              '<div class="atas__judul"><strong id="atas-judul"></strong><span class="mono">' + e(N.tgl.panjang()) + "</span></div>" +
              '<div class="cari pop-wadah" role="search">' + ik("search") +
                '<label class="sr" for="cari">Cari proyek, tugas, atau anggota</label>' +
                '<input class="cari__masukan" id="cari" type="search" autocomplete="off" placeholder="Cari proyek, tugas, anggota…" aria-controls="cari-hasil" aria-expanded="false">' +
                '<span class="cari__kunci" aria-hidden="true">/</span><div class="pop cari__hasil" id="cari-hasil" hidden></div></div>' +
              '<button type="button" class="atas__tombol atas__tombol-cari" data-aksi="cari-buka" aria-label="Cari">' + ik("search") + "</button>" +
              '<div class="pop-wadah"><button type="button" class="tiruan" id="tiruan-tombol" data-pop="pop-tiruan" aria-expanded="false" aria-haspopup="true" aria-label="Mode tiruan: ubah keadaan data">' + labelTiruan() + "</button>" +
                '<div class="pop" id="pop-tiruan" hidden>' + htmlTiruan() + "</div></div>" +
              '<div class="pop-wadah"><button type="button" class="atas__tombol" id="atas-warta" data-pop="pop-warta" aria-expanded="false" aria-haspopup="true"></button>' +
                '<div class="pop pop--warta" id="pop-warta" hidden></div></div>' +
              '<div class="pop-wadah"><button type="button" class="atas__tombol atas__saya" data-pop="pop-saya" aria-expanded="false" aria-haspopup="true" aria-label="Menu akun ' + e(saya.nama) + '">' + N.avatar(saya, 36) + "</button>" +
                '<div class="pop" id="pop-saya" hidden><div style="padding:8px 10px 10px"><strong>' + e(saya.nama) + '</strong><br><span style="color:var(--ink-3);font-size:var(--t-sm)">' + e(saya.jabatan) + " · " + e(N.db.peran[saya.peran]) + '</span></div><div class="pop__garis"></div>' +
                '<a class="pop__item" href="#/profil">' + ik("user") + 'Profil Saya</a><a class="pop__item" href="#/pengaturan">' + ik("settings") + "Pengaturan</a>" +
                '<div class="pop__garis"></div><button type="button" class="pop__item" data-aksi="keluar">' + ik("log-out") + "Keluar</button></div></div>" +
            "</header>" +
            '<main class="isi" id="utama" tabindex="-1"></main>' +
          "</div>" +
          '<nav class="tabbar" id="tabbar" aria-label="Navigasi cepat">' + htmlTab(rute) + "</nav>" +
        "</div>";
      N.cangkang.tandai(rute);
      pasangCari();
      return N.$("#utama", akar);
    },
    terpasang: function () { return !!N.$("#cangkang"); },
    tandai: function (rute) {
      var nav = N.$("#nav"); if (!nav) return;
      nav.innerHTML = htmlNav(rute);
      N.$("#tabbar").innerHTML = htmlTab(rute);
      var n = N.NAV.filter(function (x) { return x.id === rute; })[0];
      N.$("#atas-judul").textContent = n ? n.label : (N.JUDUL && N.JUDUL[rute]) || "Niskala";
      var w = N.hitungLencana().warta;
      var bel = N.$("#atas-warta");
      bel.setAttribute("aria-label", "Warta" + (w ? ", " + w + " belum dibaca" : ""));
      bel.innerHTML = ik("bell") + (w ? '<span class="lencana" aria-hidden="true">' + w + "</span>" : "");
      var popWarta = N.$("#pop-warta");
      if (popWarta) popWarta.innerHTML = htmlWartaPop();
      N.$("#tiruan-tombol").innerHTML = labelTiruan();
      N.$("#pop-tiruan").innerHTML = htmlTiruan();
    },
    bukaLaci: function () {
      N.$("#cangkang").classList.add("laci-buka");
      N.$$('[data-aksi="laci"]').forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
      N.$(".sisi__tutup").focus();
    },
    tutupLaci: function (fokus) {
      var c = N.$("#cangkang");
      if (!c || !c.classList.contains("laci-buka")) return;
      c.classList.remove("laci-buka");
      N.$$('[data-aksi="laci"]').forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (fokus) { var m = N.$(".atas__menu"); if (m && m.offsetParent) m.focus(); }
    },
    tutupPop: function (kecuali) {
      N.$$(".pop").forEach(function (p) {
        if (p.id === kecuali || p.hidden) return;
        p.hidden = true;
        var t = N.$('[data-pop="' + p.id + '"]') || (p.id === "cari-hasil" ? N.$("#cari") : null);
        if (t) t.setAttribute("aria-expanded", "false");
      });
    },
    tukarPop: function (tombol) {
      var p = N.$("#" + tombol.getAttribute("data-pop"));
      var buka = p.hidden;
      N.cangkang.tutupPop();
      p.hidden = !buka;
      tombol.setAttribute("aria-expanded", String(buka));
      if (buka) { var f = N.$("button, a", p); if (f) f.focus(); }
    }
  };

  /* ---------- Pencarian ---------- */
  function pasangCari() {
    var masukan = N.$("#cari"), hasil = N.$("#cari-hasil");
    function tutup() { hasil.hidden = true; masukan.setAttribute("aria-expanded", "false"); }
    function cari() {
      var q = masukan.value.trim().toLowerCase();
      if (!q) { tutup(); return; }
      function cocok(s) { return s.toLowerCase().indexOf(q) > -1; }
      var kosong = N.skenario() === "kosong";
      var butir = [];
      N.NAV.forEach(function (n) { if (cocok(n.label)) butir.push({ ikon: n.ikon, judul: n.label, ket: "Halaman", href: "#/" + n.id }); });
      if (!kosong) {
        N.db.proyek.forEach(function (p) { if (cocok(p.nama) || cocok(p.klien)) butir.push({ ikon: "folder-kanban", judul: p.nama, ket: "Proyek · " + p.klien, href: "#/proyek/" + p.id }); });
        N.db.tugas.forEach(function (t) { if (cocok(t.judul)) butir.push({ ikon: "square-kanban", judul: t.judul, ket: "Tugas · " + (N.proyek(t.proyek) || {}).nama, tugas: t.id }); });
        N.db.pengguna.forEach(function (u) { if (cocok(u.nama) || cocok(u.jabatan)) butir.push({ ikon: "user", judul: u.nama, ket: "Anggota · " + u.jabatan, href: "#/tim/" + u.id }); });
      }
      butir = butir.slice(0, 8);
      hasil.innerHTML = butir.length
        ? '<p class="mono pop__judul">' + butir.length + " hasil</p>" + butir.map(function (b) {
            var isi = ik(b.ikon) + "<div><strong>" + e(b.judul) + "</strong><small>" + e(b.ket) + "</small></div>";
            return b.tugas ? '<button type="button" class="pop__item" data-aksi="buka-tugas" data-id="' + b.tugas + '">' + isi + "</button>" : '<a class="pop__item" href="' + b.href + '">' + isi + "</a>";
          }).join("")
        : '<p class="pop__catatan" role="status">Tidak ada hasil untuk “' + e(masukan.value.trim()) + "”. Coba kata lain, misalnya nama proyek atau anggota.</p>";
      hasil.hidden = false;
      masukan.setAttribute("aria-expanded", "true");
    }
    masukan.addEventListener("input", cari);
    masukan.addEventListener("focus", function () { N.cangkang.tutupPop("cari-hasil"); if (masukan.value.trim()) cari(); });
    masukan.addEventListener("keydown", function (ev) {
      var butir = N.$$(".pop__item", hasil);
      if (ev.key === "ArrowDown" && butir.length) { ev.preventDefault(); butir[0].focus(); }
      if (ev.key === "Enter" && butir.length) { ev.preventDefault(); butir[0].click(); }
      if (ev.key === "Escape") { if (masukan.value) { masukan.value = ""; tutup(); ev.stopPropagation(); } else { masukan.blur(); N.$("#cangkang").classList.remove("cari-buka"); } }
    });
    hasil.addEventListener("keydown", function (ev) {
      var butir = N.$$(".pop__item", hasil), i = butir.indexOf(document.activeElement);
      if (ev.key === "ArrowDown") { ev.preventDefault(); (butir[i + 1] || butir[0]).focus(); }
      if (ev.key === "ArrowUp") { ev.preventDefault(); (i <= 0 ? masukan : butir[i - 1]).focus(); }
      if (ev.key === "Escape") { ev.stopPropagation(); tutup(); masukan.focus(); }
    });
    hasil.addEventListener("click", function (ev) {
      if (ev.target.closest(".pop__item")) { masukan.value = ""; tutup(); N.$("#cangkang").classList.remove("cari-buka"); }
    });
  }

})();
