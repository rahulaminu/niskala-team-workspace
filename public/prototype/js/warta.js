/* Niskala — Warta: pemberitahuan dan tandai dibaca. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  function ikonWarta(jenis) {
    var j = N.db.jenisWarta.filter(function (x) { return x.id === jenis; })[0];
    return ik(j ? j.ikon : "bell");
  }

  N.LAYAR.warta = function (akar) {
    var el = ui.bingkai(akar, "lw");
    var st = { jenis: "", belum: false }, daftar = [];

  function tersaring() {
    return daftar.filter(function (w) {
      if (st.jenis && w.jenis !== st.jenis) return false;
      if (st.belum && w.dibaca) return false;
      return true;
    });
  }

  function baris(w) {
    var aman = /^#\//.test(w.tujuan || "") ? w.tujuan : "#/warta";
    return '<a href="' + e(aman) + '" class="da-proyek__item' + (w.dibaca ? "" : " da-proyek__item--belum") + '" data-aksi="warta-baca" data-id="' + w.id + '">' +
      '<div class="da-proyek__tipe">' + ikonWarta(w.jenis) + "</div>" +
      '<div class="da-proyek__isi">' +
        '<strong class="da-proyek__judul">' + e(w.judul) + "</strong>" +
        (w.pesan ? '<small class="da-proyek__ket">' + e(w.pesan) + "</small>" : "") +
        '<small class="da-proyek__ket">' + e(w.jenis) + " · " + e(N.tgl.lalu(w.waktu)) + "</small>" +
      "</div>" +
      (w.dibaca ? "" : '<span class="da-proyek__badge" aria-label="Belum dibaca"></span>') +
    "</a>";
  }

  function gambarDaftar() {
    var arr = tersaring(), belum = daftar.filter(function (w) { return !w.dibaca; }).length;
    N.$("#lw-jumlah", el).textContent = arr.length + " warta ditampilkan" + (belum ? " · " + belum + " belum dibaca" : "");
    N.$("#lw-baca-semua", el).hidden = !belum;
    var ulang = N.$("#lw-ulang", el);
    if (ulang) ulang.hidden = !(st.jenis || st.belum);
    N.$("#lw-daftar", el).innerHTML = arr.length ? arr.map(baris).join("")
      : '<p class="da-kosong">' + ik("bell-off") + " Tidak ada warta yang cocok.</p>";
  }

  el.addEventListener("click", function (ev) {
    var seg = ev.target.closest("[data-seg]");
    if (seg) {
      var nama = seg.getAttribute("data-seg"), nilai = seg.getAttribute("data-nilai");
      st[nama] = nama === "belum" ? nilai === "1" : nilai;
      N.$$('[data-seg="' + nama + '"]', el).forEach(function (b) { b.setAttribute("aria-pressed", b === seg); });
      gambarDaftar();
      return;
    }
    var baca = ev.target.closest('[data-aksi="warta-baca"]');
    if (baca) {
      var w = daftar.filter(function (x) { return x.id === baca.getAttribute("data-id"); })[0];
      if (w && !w.dibaca) {
        N.api.warta.baca(w.id, true).then(function () {
          w.dibaca = true; gambarDaftar(); N.cangkang.tandai("warta");
        }).catch(ui.gagal);
      }
      return;
    }
    if (ev.target.closest('[data-aksi="warta-baca-semua"]')) {
      N.api.warta.bacaSemua().then(function () {
        daftar.forEach(function (x) { x.dibaca = true; });
        gambarDaftar(); N.cangkang.tandai("warta");
        N.toast("Semua warta ditandai dibaca.");
      }).catch(ui.gagal);
      return;
    }
    if (ev.target.closest('[data-lokal="ulang"]')) {
      st.jenis = ""; st.belum = false;
      N.$$('[data-seg="jenis"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-nilai") === "")); });
      N.$$('[data-seg="belum"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-nilai") === "0")); });
      gambarDaftar();
    }
  });

  ui.muat(el, {
    nama: "Warta",
    api: N.api.warta.daftar,
    kerangka: ui.kerangka(5, 72),
    gambar: function (d) {
      daftar = d;
      var jmlJenis = function (j) { return j ? d.filter(function (w) { return w.jenis === j; }).length : d.length; };
      var jmlBelum = d.filter(function (w) { return !w.dibaca; }).length;
      var pilihan = [["", "Semua", jmlJenis("")]].concat(N.db.jenisWarta.map(function (j) { return [j.id, j.label, jmlJenis(j.id)]; }));
      el.innerHTML = ui.kepala({
        pita: ["Warta", jmlBelum + " belum dibaca"],
        judul: "Warta",
        lede: "Pemberitahuan tentang sebutan, tenggat, tinjauan, dan perubahan di ruang kerja."
      }) +
      '<div class="bilah-saring" role="search" aria-label="Saring warta">' +
        '<div class="saring"><span class="mono">Jenis</span>' + ui.segmen("jenis", "Jenis warta", pilihan, st.jenis) + "</div>" +
        '<div class="saring"><span class="mono">Status</span>' + ui.segmen("belum", "Status baca", [["0", "Semua", d.length], ["1", "Belum dibaca", jmlBelum]], st.belum ? "1" : "0") + "</div>" +
        '<button type="button" class="btn btn--tenang btn--kecil" id="lw-ulang" data-lokal="ulang" hidden>' + ik("rotate-ccw") + "Hapus saringan</button>" +
      "</div>" +
      '<div class="lp-baris-ringkas">' +
        '<p class="mono lt-ringkas" id="lw-jumlah"></p>' +
        '<button type="button" id="lw-baca-semua" class="btn btn--tenang btn--kecil" data-aksi="warta-baca-semua">' + ik("check-check") + "Tandai semua dibaca</button>" +
      "</div>" +
      '<div id="lw-daftar" class="kb-kol"></div>';
      gambarDaftar();
    }
  });
  };
})();
