/* Niskala — Pustaka: berkas proyek (cari, saring, unggah, unduh, hapus). */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  function unduh(f) {
    var isi = "Niskala — berkas contoh\n\nNama: " + f.nama + "\nTipe: " + f.tipe + "\nUkuran: " + N.ukuran(f.ukuran) + "\n";
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([isi], { type: "text/plain;charset=utf-8" }));
    a.download = f.nama + ".txt";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    N.toast("Berkas contoh “" + f.nama + "” diunduh.");
  }

  N.AKSI["berkas-unduh"] = function (el) {
    var f = N.berkas(el.getAttribute("data-id"));
    if (f) unduh(f);
  };
  N.AKSI["berkas-lihat"] = function (el) {
    var f = N.berkas(el.getAttribute("data-id"));
    if (!f) return;
    var pemilik = N.pengguna(f.pemilik), p = N.proyek(f.proyek);
    N.dialog.buka('<div class="dialog__isi"><div class="dialog__kepala"><div><p class="mono dialog__pita">' + e(f.tipe) + "</p>" +
      '<h2 class="dialog__judul" id="dialog-judul">' + e(f.nama) + "</h2></div>" +
      '<button type="button" class="btn btn--tenang btn--ikon" data-aksi="tutup-dialog" aria-label="Tutup">' + ik("x") + "</button></div>" +
      '<dl class="dialog__rincian"><div><dt>Ukuran</dt><dd>' + N.ukuran(f.ukuran) + "</dd></div><div><dt>Pemilik</dt><dd>" + e(pemilik ? pemilik.nama : "Pengguna") + "</dd></div>" +
      "<div><dt>Diunggah</dt><dd>" + e(N.tgl.lalu(f.diunggah)) + "</dd></div><div><dt>Proyek</dt><dd>" + e(p ? p.nama : "Ruang kerja") + "</dd></div></dl>" +
      '<div class="dialog__kaki"><button type="button" class="btn" data-aksi="tutup-dialog">Tutup</button>' +
      '<button type="button" class="btn btn--utama" data-aksi="berkas-unduh" data-id="' + f.id + '">' + ik("download") + "Unduh contoh</button></div></div>");
  };

  N.LAYAR.pustaka = function (akar) {
    var el = ui.bingkai(akar, "lp");
    var st = { q: "", tipe: "", proyek: "" }, daftar = [], muatSendiri = null;

  function tersaring() {
    var q = st.q.trim().toLowerCase();
    return daftar.filter(function (f) {
      if (st.tipe && f.tipe !== st.tipe) return false;
      if (st.proyek && f.proyek !== st.proyek) return false;
      return !q || f.nama.toLowerCase().indexOf(q) > -1 || f.tipe.toLowerCase().indexOf(q) > -1;
    });
  }

  function baris(f) {
    var u = N.pengguna(f.pemilik), p = N.proyek(f.proyek);
    return '<div class="da-proyek__item">' +
      '<div class="da-proyek__tipe">' + ik(N.ikonBerkas(f.tipe)) + "</div>" +
      '<div class="da-proyek__isi">' +
        '<strong class="da-proyek__judul">' + e(f.nama) + "</strong>" +
        '<small class="da-proyek__ket">' + e(f.tipe) + " · " + N.ukuran(f.ukuran) + " · " + e(N.tgl.lalu(f.diunggah)) + " · " + e(u ? u.nama : "Pengguna") + "</small>" +
        (p ? '<small class="da-proyek__proj"><a href="#/proyek/' + p.id + '">' + e(p.nama) + "</a></small>" : '<small class="da-proyek__proj">Berkas ruang kerja</small>') +
      "</div>" +
      '<div class="da-proyek__aksi">' +
        '<button type="button" class="btn btn--tenang btn--kecil btn--ikon" data-aksi="berkas-unduh" data-id="' + f.id + '" title="Unduh" aria-label="Unduh ' + e(f.nama) + '">' + ik("download") + "</button>" +
        '<button type="button" class="btn btn--tenang btn--kecil btn--ikon" data-aksi="berkas-hapus" data-id="' + f.id + '" title="Hapus" aria-label="Hapus ' + e(f.nama) + '">' + ik("trash-2") + "</button>" +
      "</div></div>";
  }

  function gambarDaftar() {
    var arr = tersaring();
    N.$("#lp-jumlah", el).textContent = arr.length + " berkas ditampilkan";
    var ulang = N.$("#lp-ulang", el);
    if (ulang) ulang.hidden = !(st.q || st.tipe || st.proyek);
    N.$("#lp-daftar", el).innerHTML = arr.length ? arr.map(baris).join("")
      : '<p class="da-kosong">' + ik("folder-open") + " Belum ada berkas yang cocok.</p>";
  }

  function formUnggah() {
    ui.dialogForm({
      pita: "Pustaka", judul: "Unggah berkas", label: "Unggah", ikon: "upload",
      kolom: [
        { nama: "nama", label: "Nama berkas", wajib: true, fokus: true, placeholder: "nama-berkas.pdf" },
        { nama: "tipe", label: "Tipe", jenis: "pilih", opsi: N.db.tipeBerkas.map(function (t) { return [t, t]; }), wajib: true },
        { nama: "proyek", label: "Proyek", jenis: "pilih", opsi: [["", "Berkas ruang kerja"]].concat(ui.opsiProyek()) }
      ],
      simpan: function (d) { return N.api.berkas.unggah({ nama: d.nama, tipe: d.tipe, proyek: d.proyek, ukuran: 128000 }); },
      berhasil: function (f) {
        N.toast("“" + f.nama + "” diunggah ke Pustaka.");
        if (muatSendiri) muatSendiri({ senyap: true });
        N.cangkang.tandai("pustaka");
      }
    });
  }

  el.addEventListener("input", function (ev) {
    var k = ev.target.getAttribute("data-saring");
    if (!k) return;
    st[k] = ev.target.value;
    gambarDaftar();
  });
  el.addEventListener("click", function (ev) {
    var seg = ev.target.closest('[data-seg]');
    if (seg) {
      st[seg.getAttribute("data-seg")] = seg.getAttribute("data-nilai");
      N.$$('[data-seg="' + seg.getAttribute("data-seg") + '"]', el).forEach(function (b) {
        b.setAttribute("aria-pressed", b === seg);
      });
      gambarDaftar();
      return;
    }
    if (ev.target.closest('[data-lokal="ulang"]')) {
      st.q = ""; st.tipe = ""; st.proyek = "";
      N.$$("[data-saring]", el).forEach(function (x) { x.value = ""; });
      N.$$('[data-seg="tipe"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-nilai") === "")); });
      gambarDaftar();
      N.$('[data-saring="q"]', el).focus();
      return;
    }
    var b = ev.target.closest("[data-aksi]");
    if (!b) return;
    var aksi = b.getAttribute("data-aksi"), f = N.berkas(b.getAttribute("data-id"));
    if (aksi === "berkas-unggah") formUnggah();
    else if (aksi === "berkas-hapus" && f) {
      ui.konfirmasi({ judul: "Hapus berkas?", teks: "“" + f.nama + "” akan dihapus dari Pustaka.", label: "Hapus", bahaya: true, ikon: "trash-2" }).then(function (ya) {
        if (!ya) return;
        N.api.berkas.hapus(f.id).then(function () {
          N.toast("“" + f.nama + "” dihapus.");
          if (muatSendiri) muatSendiri({ senyap: true });
        }).catch(ui.gagal);
      });
    }
  });

  muatSendiri = ui.muat(el, {
    nama: "Pustaka",
    api: N.api.berkas.daftar,
    kerangka: ui.kerangka(5, 72),
    gambar: function (d) {
      daftar = d;
      var jmlTipe = function (t) { return t ? d.filter(function (f) { return f.tipe === t; }).length : d.length; };
      var opsiTipe = [["", "Semua", jmlTipe("")]].concat(N.db.tipeBerkas.map(function (t) { return [t, t, jmlTipe(t)]; }));
      el.innerHTML = ui.kepala({
        pita: ["Pustaka", d.length + " berkas", N.db.ruangKerja.nama],
        judul: "Pustaka",
        lede: "Semua berkas proyek dalam satu tempat: cari, unduh, atau unggah yang baru.",
        aksi: '<button type="button" class="btn btn--utama" data-aksi="berkas-unggah">' + ik("upload") + "Unggah berkas</button>"
      }) +
      '<div class="bilah-saring" role="search" aria-label="Saring berkas">' +
        ui.cari("Cari berkas", st.q, "Nama atau tipe berkas…") +
        '<div class="saring"><span class="mono">Tipe</span>' + ui.segmen("tipe", "Tipe berkas", opsiTipe, st.tipe) + "</div>" +
        ui.pilih("proyek", "Proyek", [["", "Semua proyek"]].concat(N.db.proyek.map(function (p) { return [p.id, p.nama]; })), st.proyek) +
        '<button type="button" class="btn btn--tenang btn--kecil" id="lp-ulang" data-lokal="ulang" hidden>' + ik("rotate-ccw") + "Hapus saringan</button>" +
      "</div>" +
      '<p class="mono lt-ringkas" id="lp-jumlah"></p>' +
      '<div id="lp-daftar" class="kb-kol"></div>';
      gambarDaftar();
    }
  });
  };
})();
