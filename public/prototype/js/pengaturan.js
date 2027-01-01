/* Niskala — Pengaturan: preferensi notifikasi, kata sandi, keluar. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  N.LAYAR.pengaturan = function (akar) {
    var el = ui.bingkai(akar, "lset"), prefs = null;

    function formSandi(pemicu) {
      ui.dialogForm({
        pita: "Pengaturan", judul: "Ubah kata sandi", label: "Simpan kata sandi", ikon: "lock", pemicu: pemicu,
        kolom: [
          { nama: "lama", label: "Kata sandi saat ini", jenis: "sandi", auto: "current-password", wajib: true, fokus: true },
          { nama: "baru", label: "Kata sandi baru", jenis: "sandi", wajib: true, periksa: function (v) { return v.length < 6 ? "Kata sandi minimal 6 karakter." : ""; }, bantuan: "Minimal 6 karakter." },
          { nama: "konfirmasi", label: "Konfirmasi kata sandi baru", jenis: "sandi", wajib: true }
        ],
        simpan: function (d) {
          if (d.baru !== d.konfirmasi) return Promise.reject({ status: 422, pesan: "Kata sandi baru tidak cocok.", kolom: { konfirmasi: "Ketik kembali kata sandi baru dengan sama." } });
          return N.api.pengaturan.ubahSandi(d);
        },
        berhasil: function () { N.toast("Kata sandi diperiksa. Prototipe tidak menyimpan kata sandi baru."); }
      });
    }

    function htmlSakelar(id, ikonNama, label, ket, aktif, dataAttr) {
      return '<div class="sakelar"><div><strong id="' + id + '-l">' + ik(ikonNama) + " " + e(label) + "</strong>" +
        (ket ? "<small>" + e(ket) + "</small>" : "") + "</div>" +
        '<button type="button" role="switch" id="' + id + '" class="sakelar__tombol' + (aktif ? " sakelar__tombol--aktif" : "") + '" aria-checked="' + !!aktif + '" aria-labelledby="' + id + '-l" ' + dataAttr + "><span></span></button></div>";
    }

    function gambarPreferensi() {
      if (!prefs) return;
      N.$("#lset-notif", el).innerHTML = N.db.jenisWarta.map(function (j) {
        return htmlSakelar("lset-" + j.id, j.ikon, j.label, j.ket, prefs.jenis[j.id], 'data-aksi="notif-toggle" data-jenis="' + j.id + '"');
      }).join("");
      N.$("#lset-pref", el).innerHTML =
        htmlSakelar("lset-surelHarian", "mail", "Ringkasan surel harian", "Kirim rangkuman tugas dan warta setiap pagi", prefs.surelHarian, 'data-aksi="pref-toggle" data-kunci="surelHarian"') +
        htmlSakelar("lset-suara", "volume-2", "Suara notifikasi", "Putar nada singkat saat warta baru masuk", prefs.suara, 'data-aksi="pref-toggle" data-kunci="suara"');
    }

    el.addEventListener("click", function (ev) {
      var bn = ev.target.closest('[data-aksi="notif-toggle"]');
      if (bn && prefs) {
        var j = bn.getAttribute("data-jenis");
        prefs.jenis[j] = !prefs.jenis[j];
        bn.classList.toggle("sakelar__tombol--aktif", prefs.jenis[j]);
        bn.setAttribute("aria-checked", String(prefs.jenis[j]));
        N.api.pengaturan.simpan(prefs).then(function () { N.toast("Preferensi notifikasi disimpan."); }).catch(ui.gagal);
        return;
      }
      var bp = ev.target.closest('[data-aksi="pref-toggle"]');
      if (bp && prefs) {
        var k = bp.getAttribute("data-kunci");
        prefs[k] = !prefs[k];
        bp.classList.toggle("sakelar__tombol--aktif", prefs[k]);
        bp.setAttribute("aria-checked", String(prefs[k]));
        N.api.pengaturan.simpan(prefs).then(function () { N.toast("Preferensi disimpan."); }).catch(ui.gagal);
        return;
      }
      var bs = ev.target.closest('[data-aksi="pengaturan-sandi"]');
      if (bs) formSandi(bs);
    });

    ui.muat(el, {
      nama: "Pengaturan",
      api: N.api.pengaturan.ambil,
      kerangka: ui.kerangka(5, 72),
      gambar: function (p) {
        prefs = p;
        var saya = N.sesi.saya();
        el.innerHTML = ui.kepala({
          pita: ["Pengaturan", N.db.ruangKerja.nama],
          judul: "Pengaturan",
          lede: "Atur jenis pemberitahuan, preferensi aplikasi, dan keamanan akun Anda.",
          kembali: ["#/beranda", "Beranda"]
        }) +
        '<div class="layar__isi">' +
          '<section class="set-baris" aria-labelledby="lset-h1">' +
            '<div class="set-baris__kepala"><h2 id="lset-h1">Notifikasi</h2><p>Pilih jenis kabar yang ingin Anda terima di Warta.</p></div>' +
            '<div class="set-baris__isi" id="lset-notif"></div>' +
          "</section>" +
          '<section class="set-baris" aria-labelledby="lset-h2">' +
            '<div class="set-baris__kepala"><h2 id="lset-h2">Preferensi</h2><p>Pengaturan tambahan untuk kenyamanan kerja sehari-hari.</p></div>' +
            '<div class="set-baris__isi" id="lset-pref"></div>' +
          "</section>" +
          '<section class="set-baris" aria-labelledby="lset-h3">' +
            '<div class="set-baris__kepala"><h2 id="lset-h3">Akun</h2><p>Masuk sebagai ' + e(saya.email) + ".</p></div>" +
            '<div class="set-baris__isi">' +
              '<a href="#/profil" class="set-aksi"><div class="da-proyek__tipe">' + ik("user") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">Profil Saya</strong><small class="da-proyek__ket">Ubah nama, jabatan, status hadir, dan bio</small></div>' + ik("chevron-right") + "</a>" +
              '<button type="button" class="set-aksi" data-aksi="pengaturan-sandi"><div class="da-proyek__tipe">' + ik("lock") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">Ubah kata sandi</strong><small class="da-proyek__ket">Perbarui kata sandi masuk akun Anda</small></div>' + ik("chevron-right") + "</button>" +
              '<button type="button" class="set-aksi set-aksi--bahaya" data-aksi="keluar"><div class="da-proyek__tipe">' + ik("log-out") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">Keluar</strong><small class="da-proyek__ket">Akhiri sesi di perangkat ini</small></div>' + ik("chevron-right") + "</button>" +
            "</div>" +
          "</section>" +
          '<section class="set-baris" aria-labelledby="lset-h4">' +
            '<div class="set-baris__kepala"><h2 id="lset-h4">Tentang</h2><p>Informasi versi dan ruang kerja aktif.</p></div>' +
            '<div class="set-baris__isi"><div class="set-tentang"><span><strong>Niskala</strong> · ' + e(N.db.ruangKerja.nama) + '</span><span class="tanda tanda--rendah">v0.1.0 · Prototipe</span></div></div>' +
          "</section>" +
        "</div>";
        gambarPreferensi();
      }
    });
  };
})();
