/* Niskala — pembantu antarmuka bersama: kepala halaman, pemuat data, formulir, konfirmasi. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon;
  N.AKSI = {};
  N.LAYAR = {};
  N.JUDUL = { profil: "Profil Saya" };
  N.layarAktif = null;
  var ui = (N.ui = {});

  // Wadah baru tiap kali layar dipasang, supaya pendengar peristiwa lama ikut terbuang.
  ui.bingkai = function (akar, kelas) {
    akar.innerHTML = '<div class="layar ' + (kelas || "") + '"></div>';
    return akar.firstChild;
  };

  ui.kepala = function (o) {
    return '<header class="hal"><p class="mono hal__pita">' + o.pita.map(function (x) { return "<span>" + e(x) + "</span>"; }).join("") + "</p>" +
      '<div class="hal__baris"><div class="hal__teks">' + (o.kembali ? '<a class="hal__kembali" href="' + o.kembali[0] + '">' + ik("arrow-left") + e(o.kembali[1]) + "</a>" : "") +
      '<h1 class="display hal__judul">' + e(o.judul) + "</h1>" + (o.lede ? '<p class="hal__lede">' + e(o.lede) + "</p>" : "") + "</div>" +
      (o.aksi ? '<div class="hal__aksi">' + o.aksi + "</div>" : "") + "</div></header>";
  };
  ui.rubrik = function (no, judul, kanan, id) {
    return '<div class="da-rubrik"><h2' + (id ? ' id="' + id + '"' : "") + '><span class="mono">' + no + "</span>" + e(judul) + "</h2>" + (kanan || "") + "</div>";
  };
  ui.kerangka = function (baris, tinggi) {
    var s = '<div class="kb"><div class="kerangka" style="height:14px;width:min(260px,60%)"></div><div class="kerangka" style="height:52px;width:min(420px,80%)"></div><div class="kerangka" style="height:18px;width:min(480px,90%)"></div><div style="height:8px"></div>';
    for (var i = 0; i < (baris || 5); i++) s += '<div class="kerangka" style="height:' + (tinggi || 64) + 'px"></div>';
    return s + "</div>";
  };
  ui.galat = function (err, nama) {
    return N.keadaan({
      galat: true, besar: true, ikon: err.status === 0 ? "wifi-off" : err.status === 404 ? "search" : "triangle-alert",
      judul: err.status === 0 ? nama + " tidak dapat dijangkau" : err.status === 404 ? "Tidak ditemukan" : nama + " gagal dimuat",
      teks: err.pesan || "Terjadi kesalahan. Coba lagi.",
      aksi: err.status === 404 ? '<a class="btn btn--utama" href="#/beranda">Kembali ke Beranda</a>' : '<button type="button" class="btn btn--utama" data-aksi="muat-ulang">' + ik("refresh-cw") + "Coba lagi</button>"
    });
  };

  // Memuat data ke dalam el: kerangka → data | galat. Mengembalikan fungsi muat ulang.
  ui.muat = function (el, o) {
    var no = 0;
    function muat(opsi) {
      opsi = opsi || {};
      var n = ++no;
      if (!opsi.senyap) el.innerHTML = '<div aria-busy="true"><p class="sr" role="status">Memuat ' + e(o.nama) + "…</p>" + (o.kerangka || ui.kerangka()) + "</div>";
      return o.api().then(function (d) {
        if (n !== no || !document.contains(el)) return;
        o.gambar(d, opsi);
      }).catch(function (err) {
        if (n !== no || !document.contains(el)) return;
        var asli = err instanceof Error ? err : null;
        if (asli) err = { status: 500, pesan: "Terjadi kesalahan tak terduga saat menampilkan halaman." };
        el.innerHTML = ui.galat(err, o.nama);
        if (o.saatGalat) o.saatGalat(err);
        if (asli) setTimeout(function () { throw asli; });
      });
    }
    if (!o.anak) N.layarAktif = { muat: muat };
    el.__muat = muat;
    muat();
    return muat;
  };
  N.AKSI["muat-ulang"] = function (el) {
    var w = el.parentNode;
    while (w && !w.__muat) w = w.parentNode;
    if (w) w.__muat(); else if (N.layarAktif) N.layarAktif.muat();
  };

  /* ---------- Kontrol kecil ---------- */
  ui.pilih = function (nama, label, opsi, nilai) {
    return '<label class="saring"><span class="mono">' + e(label) + '</span><select class="pilih" data-saring="' + nama + '">' + opsi.map(function (o) {
      return '<option value="' + e(o[0]) + '"' + (o[0] === nilai ? " selected" : "") + ">" + e(o[1]) + "</option>";
    }).join("") + "</select></label>";
  };
  ui.cari = function (label, nilai, placeholder) {
    return '<label class="saring saring--cari"><span class="mono">Cari</span><span class="saring__cari">' + ik("search") + '<input type="search" class="pilih" data-saring="q" autocomplete="off" aria-label="' + e(label) + '" placeholder="' + e(placeholder || label) + '" value="' + e(nilai || "") + '"></span></label>';
  };
  ui.segmen = function (nama, label, opsi, nilai) {
    return '<div class="segmen" role="group" aria-label="' + e(label) + '">' + opsi.map(function (o) {
      return '<button type="button" class="segmen__item" data-seg="' + nama + '" data-nilai="' + e(o[0]) + '" aria-pressed="' + (o[0] === nilai) + '">' + e(o[1]) + (o[2] != null ? ' <b class="segmen__n">' + o[2] + "</b>" : "") + "</button>";
    }).join("") + "</div>";
  };
  ui.sakelar = function (id, label, ket, aktif) {
    return '<div class="sakelar"><div><strong id="' + id + '-l">' + e(label) + "</strong>" + (ket ? "<small>" + e(ket) + "</small>" : "") + "</div>" +
      '<button type="button" role="switch" id="' + id + '" class="sakelar__tombol" aria-checked="' + !!aktif + '" aria-labelledby="' + id + '-l"><span></span></button></div>';
  };
  ui.statusOrang = function (u) {
    var nada = u.status === "Daring" ? "ok" : u.status === "Sedang fokus" ? "fokus" : "diam";
    return '<span class="hadir hadir--' + nada + '">' + e(u.status) + "</span>";
  };

  /* ---------- Formulir ---------- */
  function idKolom(o, k) { return (o.id || "f") + "-" + k.nama; }
  function htmlKolom(o, k) {
    var id = idKolom(o, k), v = (o.nilai || {})[k.nama], isi, uraian = (k.bantuan ? id + "-bantuan " : "") + id + "-galat";
    var umum = ' id="' + id + '" name="' + k.nama + '" aria-describedby="' + uraian + '"' + (k.wajib ? ' aria-required="true"' : "") + (k.fokus ? " data-fokus" : "");
    if (v == null) v = k.jenis === "banyak" ? [] : "";
    if (k.jenis === "area") isi = '<textarea class="masukan masukan--area" rows="' + (k.baris || 3) + '"' + umum + (k.maks ? ' maxlength="' + k.maks + '"' : "") + (k.placeholder ? ' placeholder="' + e(k.placeholder) + '"' : "") + ">" + e(v) + "</textarea>";
    else if (k.jenis === "pilih") isi = '<select class="masukan pilih--penuh"' + umum + ">" + k.opsi.map(function (x) { return '<option value="' + e(x[0]) + '"' + (x[0] === v ? " selected" : "") + ">" + e(x[1]) + "</option>"; }).join("") + "</select>";
    else if (k.jenis === "banyak") {
      return '<fieldset class="kolom kolom--penuh banyak" id="' + id + '" aria-describedby="' + uraian + '"><legend class="kolom__label">' + e(k.label) + "</legend>" +
        (k.bantuan ? '<p class="kolom__bantuan" id="' + id + '-bantuan">' + e(k.bantuan) + "</p>" : "") +
        '<div class="banyak__kisi">' + k.opsi.map(function (x) {
          return '<label class="centang banyak__item"><input type="checkbox" name="' + k.nama + '" value="' + e(x[0]) + '"' + (v.indexOf(x[0]) > -1 ? " checked" : "") + (x[3] ? " disabled" : "") + ">" + (x[2] || "") + "<span>" + e(x[1]) + "</span></label>";
        }).join("") + '</div><p class="kolom__galat" id="' + id + '-galat" hidden></p></fieldset>';
    } else if (k.jenis === "sandi") isi = '<div class="masukan-grup"><input class="masukan" type="password"' + umum + ' autocomplete="' + (k.auto || "new-password") + '"><button type="button" class="masukan-grup__aksi" data-lihat="' + id + '" aria-pressed="false" aria-label="Tampilkan ' + e(k.label.toLowerCase()) + '">' + ik("eye") + "</button></div>";
    else isi = '<input class="masukan" type="' + ({ tanggal: "date", email: "email", telepon: "tel" }[k.jenis] || "text") + '"' + umum + ' value="' + e(v) + '"' + (k.auto ? ' autocomplete="' + k.auto + '"' : ' autocomplete="off"') + (k.maks ? ' maxlength="' + k.maks + '"' : "") + (k.placeholder ? ' placeholder="' + e(k.placeholder) + '"' : "") + ">";
    return '<div class="kolom' + (k.setengah ? "" : " kolom--penuh") + '"><label class="kolom__label" for="' + id + '">' + e(k.label) + (k.wajib ? "" : ' <span class="kolom__opsi">opsional</span>') + "</label>" + isi +
      (k.sisipan || "") + (k.bantuan ? '<p class="kolom__bantuan" id="' + id + '-bantuan">' + e(k.bantuan) + "</p>" : "") + '<p class="kolom__galat" id="' + id + '-galat" hidden></p></div>';
  }
  ui.form = {
    html: function (o) { return '<div class="form__galat" role="alert" hidden></div><div class="form__kisi">' + o.kolom.map(function (k) { return htmlKolom(o, k); }).join("") + "</div>"; },
    ambil: function (form, o) {
      var d = {};
      o.kolom.forEach(function (k) {
        if (k.jenis === "banyak") d[k.nama] = N.$$('input[name="' + k.nama + '"]:checked', form).map(function (x) { return x.value; });
        else d[k.nama] = form.elements[k.nama].value;
      });
      return d;
    },
    galat: function (form, o, k, pesan) {
      var el = N.$("#" + idKolom(o, k), form), p = N.$("#" + idKolom(o, k) + "-galat", form);
      if (k.jenis !== "banyak") el.setAttribute("aria-invalid", pesan ? "true" : "false");
      p.hidden = !pesan;
      p.innerHTML = pesan ? ik("circle-alert") + "<span>" + e(pesan) + "</span>" : "";
      return el;
    },
    // o.simpan(data) → Promise; o.berhasil(hasil, data). Galat server per kolom ada di err.kolom.
    pasang: function (form, o) {
      var kirim = N.$('[type="submit"]', form), asli = kirim.innerHTML, panji = N.$(".form__galat", form), sibuk = false;
      function periksa(k, d) {
        var v = d[k.nama], kosong = k.jenis === "banyak" ? !v.length : !String(v).trim();
        if (k.wajib && kosong) return k.pesanWajib || k.label + " wajib diisi.";
        return !kosong && k.periksa ? k.periksa(v, d) || "" : "";
      }
      form.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-lihat]");
        if (!b) return;
        var m = N.$("#" + b.getAttribute("data-lihat"), form), tampil = m.type === "password";
        m.type = tampil ? "text" : "password";
        b.setAttribute("aria-pressed", String(tampil));
        b.setAttribute("aria-label", (tampil ? "Sembunyikan " : "Tampilkan ") + b.getAttribute("aria-label").replace(/^\S+ /, ""));
        b.innerHTML = ik(tampil ? "eye-off" : "eye");
      });
      form.addEventListener("input", function (ev) {
        var k = o.kolom.filter(function (x) { return x.nama === ev.target.name; })[0];
        if (k && (ev.target.getAttribute("aria-invalid") === "true" || k.jenis === "banyak")) ui.form.galat(form, o, k, periksa(k, ui.form.ambil(form, o)));
        if (o.saatUbah) o.saatUbah(ui.form.ambil(form, o), ev.target.name);
      });
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (sibuk) return;
        var d = ui.form.ambil(form, o), pertama = null;
        panji.hidden = true;
        o.kolom.forEach(function (k) {
          var el = ui.form.galat(form, o, k, periksa(k, d));
          if (!N.$("#" + idKolom(o, k) + "-galat", form).hidden && !pertama) pertama = k.jenis === "banyak" ? N.$("input", el) : el;
        });
        if (pertama) { pertama.focus(); return; }
        sibuk = true;
        kirim.classList.add("memuat"); kirim.setAttribute("aria-disabled", "true");
        kirim.innerHTML = ik("refresh-cw") + (o.labelSibuk || "Menyimpan…");
        o.simpan(d).then(function (h) {
          sibuk = false;
          kirim.classList.remove("memuat"); kirim.removeAttribute("aria-disabled"); kirim.innerHTML = asli;
          o.berhasil(h, d);
        }).catch(function (err) {
          sibuk = false;
          kirim.classList.remove("memuat"); kirim.removeAttribute("aria-disabled"); kirim.innerHTML = asli;
          if (err instanceof Error) { setTimeout(function () { throw err; }); err = { pesan: "Terjadi kesalahan tak terduga." }; }
          var fokus = null;
          if (err.kolom) o.kolom.forEach(function (k) {
            if (!err.kolom[k.nama]) return;
            var el = ui.form.galat(form, o, k, err.kolom[k.nama]);
            if (!fokus) fokus = k.jenis === "banyak" ? N.$("input", el) : el;
          });
          panji.hidden = false;
          panji.innerHTML = ik(err.status === 0 ? "wifi-off" : "circle-alert") + "<span>" + e(err.pesan || "Gagal menyimpan.") + "</span>";
          (fokus || kirim).focus();
        });
      });
    }
  };

  // Formulir dalam dialog. o: pita, judul, kolom, nilai, label, simpan, berhasil, pemicu
  ui.dialogForm = function (o) {
    o.id = "df";
    var dlg = N.dialog.buka('<form class="dialog__isi" novalidate>' +
      '<div class="dialog__kepala"><div><p class="mono dialog__pita">' + e(o.pita || "") + '</p><h2 class="dialog__judul" id="dialog-judul">' + e(o.judul) + "</h2></div>" +
      '<button type="button" class="btn btn--tenang btn--ikon" data-aksi="tutup-dialog" aria-label="Tutup">' + ik("x") + "</button></div>" +
      (o.sub ? '<p class="dialog__sub">' + e(o.sub) + "</p>" : "") + ui.form.html(o) +
      '<div class="dialog__kaki"><button type="button" class="btn" data-aksi="tutup-dialog">Batal</button><button type="submit" class="btn btn--utama">' + (o.ikon ? ik(o.ikon) : "") + e(o.label || "Simpan") + "</button></div></form>", { pemicu: o.pemicu, kelas: o.lebar ? "dialog--lebar" : "" });
    var form = N.$("form", dlg), berhasil = o.berhasil;
    ui.form.pasang(form, Object.assign({}, o, { berhasil: function (h, d) { N.dialog.tutup(); berhasil(h, d); } }));
    return form;
  };

  ui.konfirmasi = function (o) {
    return new Promise(function (selesai) {
      var jawab = false;
      var dlg = N.dialog.buka('<div class="dialog__isi" role="alertdialog" aria-describedby="dialog-teks">' +
        '<div class="dialog__kepala"><div><p class="mono dialog__pita">' + e(o.pita || "Konfirmasi") + '</p><h2 class="dialog__judul" id="dialog-judul">' + e(o.judul) + "</h2></div></div>" +
        '<p id="dialog-teks" class="dialog__sub">' + e(o.teks) + "</p>" +
        '<div class="dialog__kaki"><button type="button" class="btn" data-jawab="tidak" data-fokus>Batal</button><button type="button" class="btn ' + (o.bahaya ? "btn--bahaya" : "btn--utama") + '" data-jawab="ya">' + (o.ikon ? ik(o.ikon) : "") + e(o.label) + "</button></div></div>",
        { pemicu: o.pemicu, kelas: "dialog--sempit", tutup: function () { selesai(jawab); } });
      N.$$("[data-jawab]", dlg).forEach(function (b) {
        b.addEventListener("click", function () { jawab = b.getAttribute("data-jawab") === "ya"; N.dialog.tutup(); });
      });
    });
  };

  ui.opsiOrang = function (kosong) {
    return (kosong ? [["", kosong]] : []).concat(N.db.pengguna.map(function (u) { return [u.id, u.nama]; }));
  };
  ui.opsiProyek = function (kosong) {
    return (kosong ? [["", kosong]] : []).concat(N.db.proyek.filter(function (p) { return p.status === "aktif"; }).map(function (p) { return [p.id, p.nama]; }));
  };
  ui.gagal = function (err) {
    if (err instanceof Error) { setTimeout(function () { throw err; }); return; }
    N.toast(err.pesan || "Terjadi kesalahan.", { galat: true });
  };
})();
