/* Niskala — perute berbasis hash, penjaga sesi, dan penanganan aksi. */
(function () {
  "use strict";
  var N = window.N;
  var app = document.getElementById("app");
  var pertama = true;

  function ruteKini() { return (location.hash.replace(/^#\/?/, "").split("/")[0] || "").toLowerCase(); }

  function arahkan() {
    var rute = ruteKini();
    var saya = N.sesi.saya();
    N.tutupDialog();

    if (!saya) {
      if (rute !== "masuk" && rute !== "daftar") { location.replace("#/masuk"); return; }
      document.title = (rute === "daftar" ? "Daftar" : "Masuk") + " — Niskala";
      (rute === "daftar" ? N.layarDaftar : N.layarMasuk)(app);
      if (!pertama) N.$("#utama").focus({ preventScroll: true });
      pertama = false;
      return;
    }
    if (rute === "masuk" || rute === "daftar" || !rute) { location.replace("#/beranda"); return; }
    var dikenal = rute === "beranda" || N.TAHAP[rute];
    if (!dikenal) { location.replace("#/beranda"); return; }

    var utama;
    if (N.cangkang.terpasang()) { utama = N.$("#utama"); N.cangkang.tutupLaci(); N.cangkang.tutupPop(); N.cangkang.tandai(rute); }
    else utama = N.cangkang.pasang(app, rute);

    document.title = N.$("#atas-judul").textContent + " — Niskala";
    if (rute === "beranda") N.layarBeranda(utama);
    else N.layarTahap(utama, rute);
    window.scrollTo(0, 0);
    if (!pertama) utama.focus({ preventScroll: true });
    pertama = false;
  }

  function muatUlangLayar() {
    N.cangkang.tandai(ruteKini());
    if (N.beranda.aktif()) N.beranda.muat();
  }

  var AKSI = {
    arah: function (el) { N.beranda.gantiArah(el.getAttribute("data-pilih")); },
    segarkan: function () { N.beranda.muat({ umpan: true }); },
    "buka-tugas": function (el) { N.bukaTugas(el.getAttribute("data-id"), el); },
    "tutup-dialog": function () { N.tutupDialog(); },
    "status-tugas": function (el) {
      if (el.getAttribute("aria-disabled") === "true") return;
      var id = el.getAttribute("data-id"), status = el.getAttribute("data-status");
      el.setAttribute("aria-disabled", "true");
      el.classList.add("memuat");
      N.api.ubahStatusTugas(id, status).then(function (h) {
        N.tutupDialog();
        N.cangkang.tandai(ruteKini());
        if (N.beranda.aktif()) N.beranda.muat({ senyap: true }).then(function () { var u = N.$("#utama"); if (u && !document.activeElement.closest("#utama")) u.focus({ preventScroll: true }); });
        N.toast(status === "done" ? "“" + h.tugas.judul + "” ditandai selesai." : "“" + h.tugas.judul + "” dibuka kembali.", {
          labelAksi: "Urungkan",
          aksi: function () {
            N.api.ubahStatusTugas(id, h.statusLama).then(function () {
              if (N.beranda.aktif()) N.beranda.muat({ senyap: true });
              N.toast("Perubahan diurungkan.");
            }).catch(function (err) { N.toast(err.pesan, { galat: true }); });
          }
        });
      }).catch(function (err) {
        el.removeAttribute("aria-disabled");
        el.classList.remove("memuat");
        N.toast(err.pesan, { galat: true });
      });
    },
    skenario: function (el) {
      N.simpan.taruh("skenario", el.getAttribute("data-id"));
      N.cangkang.tutupPop();
      muatUlangLayar();
      N.$("#tiruan-tombol").focus();
      N.toast("Keadaan data tiruan: " + N.SKENARIO.filter(function (s) { return s.id === N.skenario(); })[0].label + ".");
    },
    "atur-ulang": function () {
      N.muatData();
      N.simpan.taruh("skenario", "sukses");
      N.cangkang.tutupPop();
      muatUlangLayar();
      N.$("#tiruan-tombol").focus();
      N.toast("Data tiruan dikembalikan ke keadaan awal.");
    },
    keluar: function () {
      N.sesi.akhiri();
      app.innerHTML = "";
      location.hash = "#/masuk";
      N.toast("Anda telah keluar dari Niskala.");
    },
    laci: function () {
      if (N.$("#cangkang").classList.contains("laci-buka")) N.cangkang.tutupLaci(true); else N.cangkang.bukaLaci();
    },
    "tutup-laci": function () { N.cangkang.tutupLaci(true); },
    "cari-buka": function () {
      var c = N.$("#cangkang");
      c.classList.toggle("cari-buka");
      if (c.classList.contains("cari-buka")) N.$("#cari").focus();
    }
  };

  document.addEventListener("click", function (ev) {
    var pop = ev.target.closest("[data-pop]");
    if (pop) { N.cangkang.tukarPop(pop); return; }
    var el = ev.target.closest("[data-aksi]");
    if (el && AKSI[el.getAttribute("data-aksi")]) { AKSI[el.getAttribute("data-aksi")](el); return; }
    if (N.cangkang.terpasang()) {
      if (!ev.target.closest(".pop-wadah") || ev.target.closest(".pop a")) N.cangkang.tutupPop();
      if (ev.target.closest(".sisi a")) N.cangkang.tutupLaci();
      if (!ev.target.closest(".cari") && !ev.target.closest('[data-aksi="cari-buka"]')) N.$("#cangkang").classList.remove("cari-buka");
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (!N.cangkang.terpasang()) return;
    if (ev.key === "Escape") {
      var terbuka = N.$$(".pop").filter(function (p) { return !p.hidden && p.id !== "cari-hasil"; })[0];
      if (terbuka) { var t = N.$('[data-pop="' + terbuka.id + '"]'); N.cangkang.tutupPop(); if (t) t.focus(); return; }
      N.cangkang.tutupLaci(true);
    }
    var di = document.activeElement, mengetik = di && /^(INPUT|TEXTAREA|SELECT)$/.test(di.tagName);
    if (ev.key === "/" && !mengetik && !N.$("#dialog").open && !ev.ctrlKey && !ev.metaKey) {
      ev.preventDefault();
      if (!N.$("#cari").offsetParent) N.$("#cangkang").classList.add("cari-buka");
      N.$("#cari").focus();
    }
  });

  window.addEventListener("hashchange", arahkan);
  window.addEventListener("storage", function (ev) { if (ev.key === "niskala.sesi") arahkan(); });
  arahkan();
})();
