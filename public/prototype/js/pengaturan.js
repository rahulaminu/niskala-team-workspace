/* Niskala — Pengaturan: preferensi notifikasi, kata sandi, keluar. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  N.LAYAR.pengaturan = function (akar) {
    var el = ui.bingkai(akar, "lset"), prefs = null;

    function formSandi() {
      ui.dialogForm({
        pita: "Pengaturan", judul: "Ubah kata sandi", label: "Simpan", ikon: "lock",
        kolom: [
          { nama: "lama", label: "Kata sandi saat ini", jenis: "sandi", auto: "current-password", wajib: true },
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

    function gambarPreferensi() {
      if (!prefs) return;
      N.$("#lset-notif", el).innerHTML = N.db.jenisWarta.map(function (j) {
        return '<div class="sakelar"><div><strong id="lset-' + j.id + '-l">' + ik(j.ikon) + " " + e(j.label) + "</strong>" +
          (j.ket ? "<small>" + e(j.ket) + "</small>" : "") + "</div>" +
          '<button type="button" role="switch" id="lset-' + j.id + '" class="sakelar__tombol' + (prefs.jenis[j.id] ? " sakelar__tombol--aktif" : "") + '" aria-checked="' + !!prefs.jenis[j.id] + '" aria-labelledby="lset-' + j.id + '-l" data-aksi="notif-toggle" data-jenis="' + j.id + '"><span></span></button></div>';
      }).join("");
    }

    el.addEventListener("click", function (ev) {
      var b = ev.target.closest('[data-aksi="notif-toggle"]');
      if (!b || !prefs) return;
      var j = b.getAttribute("data-jenis");
      prefs.jenis[j] = !prefs.jenis[j];
      b.classList.toggle("sakelar__tombol--aktif", prefs.jenis[j]);
      b.setAttribute("aria-checked", prefs.jenis[j]);
      N.api.pengaturan.simpan(prefs).catch(ui.gagal);
    });

    ui.muat(el, {
      nama: "Pengaturan",
      api: N.api.pengaturan.ambil,
      kerangka: ui.kerangka(5, 72),
      gambar: function (p) {
        prefs = p;
        el.innerHTML = ui.kepala({
          pita: ["Pengaturan", N.db.ruangKerja.nama],
          judul: "Pengaturan",
          kembali: ["#/beranda", "Beranda"]
        }) +
        '<div class="layar__isi">' +
          '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Notifikasi</h3></div><div class="da-kolom" id="lset-notif"></div></div>' +
          '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Akun</h3></div><div class="da-kolom">' +
            '<a href="#/profil" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("user") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">Profil Saya</strong><small class="da-proyek__ket">Ubah nama, jabatan, dan bio</small></div></a>' +
            '<button type="button" class="btn btn--tenang btn--full" data-aksi="pengaturan-sandi">' + ik("lock") + "Ubah kata sandi</button>" +
            '<button type="button" class="btn btn--tenang btn--full" data-aksi="keluar">' + ik("log-out") + "Keluar</button>" +
          "</div></div>" +
          '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Tentang</h3></div><div class="da-kolom">' +
            '<p class="da-kosong"><small>Niskala v0.1.0 · Prototipe · ' + e(N.db.ruangKerja.nama) + "</small></p>" +
          "</div></div>" +
        "</div>";
        gambarPreferensi();
        N.$('[data-aksi="pengaturan-sandi"]', el).addEventListener("click", formSandi);
      }
    });
  };
})();
