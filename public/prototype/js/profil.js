/* Niskala — Profil Saya. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  N.LAYAR.profil = function (akar) {
    var el = ui.bingkai(akar, "lprofil"), muatSendiri = null;

    function formUbah(pemicu) {
      var saya = N.sesi.saya();
      ui.dialogForm({
        pita: "Profil Saya", judul: "Ubah profil", label: "Simpan perubahan", ikon: "check", pemicu: pemicu, lebar: true,
        kolom: [
          { nama: "nama", label: "Nama lengkap", wajib: true, fokus: true, setengah: true },
          { nama: "panggilan", label: "Panggilan", wajib: true, setengah: true },
          { nama: "jabatan", label: "Jabatan", wajib: true, setengah: true },
          { nama: "status", label: "Status hadir", jenis: "pilih", setengah: true, opsi: [["Daring", "Daring"], ["Sedang fokus", "Sedang fokus"], ["Sedang pergi", "Sedang pergi"]] },
          { nama: "telepon", label: "Telepon", jenis: "telepon", setengah: true, placeholder: "0812-xxxx-xxxx" },
          { nama: "lokasi", label: "Lokasi", setengah: true, placeholder: "Contoh: Bandung" },
          { nama: "bio", label: "Bio", jenis: "area", baris: 3, maks: 240, placeholder: "Ceritakan singkat peran Anda di tim." }
        ],
        nilai: { nama: saya.nama, panggilan: saya.panggilan, jabatan: saya.jabatan, status: saya.status, telepon: saya.telepon, lokasi: saya.lokasi, bio: saya.bio },
        simpan: N.api.profil.simpan,
        berhasil: function () {
          N.toast("Perubahan profil disimpan.");
          if (muatSendiri) muatSendiri({ senyap: true });
          N.cangkang.tandai("profil");
        }
      });
    }

    el.addEventListener("click", function (ev) {
      var b = ev.target.closest('[data-aksi="profil-ubah"]');
      if (b) formUbah(b);
    });

    muatSendiri = ui.muat(el, {
      nama: "Profil Saya",
      api: function () { return N.panggil(function () { return N.sesi.saya(); }); },
      kerangka: ui.kerangka(5, 72),
      gambar: function (saya) {
        var proyek = N.db.proyek.filter(function (p) { return p.status === "aktif" && p.anggota.indexOf(saya.id) > -1; });
        var terbuka = N.db.tugas.filter(function (t) { return t.penerima === saya.id && t.status !== "done" && (N.proyek(t.proyek) || {}).status === "aktif"; });
        var selesai = N.db.tugas.filter(function (t) { return t.penerima === saya.id && t.status === "done"; }).length;
        el.innerHTML = ui.kepala({
          pita: ["Profil Saya", N.db.peran[saya.peran], N.db.ruangKerja.nama],
          judul: saya.nama,
          kembali: ["#/pengaturan", "Pengaturan"],
          aksi: '<button type="button" class="btn btn--utama" data-aksi="profil-ubah">' + ik("pencil") + "Ubah profil</button>"
        }) +
        '<div class="layar__isi">' +
          '<div class="profil-kartu">' +
            '<div class="profil-kartu__avatar">' + N.avatar(saya, 84) + "</div>" +
            '<div class="profil-kartu__bio">' +
              '<p class="profil-kartu__jabatan">' + e(saya.jabatan) + "</p>" +
              (saya.bio ? "<p>" + e(saya.bio) + "</p>" : '<p style="color:var(--ink-2)">Belum ada bio. Tambahkan ringkasan singkat melalui Ubah profil.</p>') +
              '<div class="profil-kartu__status">' + ui.statusOrang(saya) + (saya.lokasi ? " · " + e(saya.lokasi) : "") + " · Bergabung " + e(N.tgl.lalu(saya.bergabung)) + "</div>" +
            "</div>" +
          "</div>" +
          '<section class="set-baris" aria-labelledby="lprof-h1">' +
            '<div class="set-baris__kepala"><h2 id="lprof-h1">Statistik</h2><p>Ringkasan keterlibatan Anda di ruang kerja ini.</p></div>' +
            '<div class="set-baris__isi"><div class="stat-grid">' +
              '<div class="stat-card"><span class="stat-card__nilai">' + proyek.length + '</span><span class="stat-card__label">Proyek aktif</span></div>' +
              '<div class="stat-card"><span class="stat-card__nilai">' + terbuka.length + '</span><span class="stat-card__label">Tugas terbuka</span></div>' +
              '<div class="stat-card"><span class="stat-card__nilai">' + selesai + '</span><span class="stat-card__label">Tugas selesai</span></div>' +
            "</div></div>" +
          "</section>" +
          '<section class="set-baris" aria-labelledby="lprof-h2">' +
            '<div class="set-baris__kepala"><h2 id="lprof-h2">Kontak</h2><p>Informasi kontak yang tampil untuk rekan satu tim.</p></div>' +
            '<div class="set-baris__isi set-grid-2">' +
              '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("mail") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Surel</small><strong class="da-proyek__judul">' + e(saya.email) + "</strong></div></div>" +
              (saya.telepon ? '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("phone") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Telepon</small><strong class="da-proyek__judul">' + e(saya.telepon) + "</strong></div></div>" : "") +
              (saya.lokasi ? '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("map-pin") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Lokasi</small><strong class="da-proyek__judul">' + e(saya.lokasi) + "</strong></div></div>" : "") +
              '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("calendar") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Bergabung</small><strong class="da-proyek__judul">' + e(N.tgl.panjang(saya.bergabung)) + "</strong></div></div>" +
            "</div>" +
          "</section>" +
          (proyek.length ? '<section class="set-baris" aria-labelledby="lprof-h3">' +
            '<div class="set-baris__kepala"><h2 id="lprof-h3">Proyek aktif</h2><p>' + proyek.length + " proyek yang Anda ikuti saat ini.</p></div>" +
            '<div class="set-baris__isi set-grid-2">' + proyek.map(function (p) {
              return '<a href="#/proyek/' + p.id + '" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("folder-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(p.nama) + '</strong><small class="da-proyek__ket">' + e(p.klien) + "</small></div></a>";
            }).join("") + "</div></section>" : "") +
          (terbuka.length ? '<section class="set-baris" aria-labelledby="lprof-h4">' +
            '<div class="set-baris__kepala"><h2 id="lprof-h4">Tugas terbuka</h2><p>' + terbuka.length + " tugas yang masih berjalan.</p></div>" +
            '<div class="set-baris__isi">' + terbuka.slice(0, 6).map(function (t) {
              return '<a href="#/tugas" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("square-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(t.judul) + '</strong><small class="da-proyek__ket">' + e((N.proyek(t.proyek) || {}).nama || "") + " · " + e(N.tgl.tenggat(t.tenggat).teks) + "</small></div>" + N.tandaPrioritas(t.prioritas) + "</a>";
            }).join("") + "</div></section>" : "") +
        "</div>";
      }
    });
  };
})();
