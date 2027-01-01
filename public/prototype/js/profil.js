/* Niskala — Profil Saya. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  N.LAYAR.profil = function (akar) {
    var el = ui.bingkai(akar, "lprofil"), muatSendiri = N.layarAktif && N.layarAktif.muat;

    function formUbah() {
      var saya = N.sesi.saya();
      ui.dialogForm({
        pita: "Profil Saya", judul: "Ubah profil", label: "Simpan", ikon: "check",
        kolom: [
          { nama: "nama", label: "Nama lengkap", wajib: true, fokus: true },
          { nama: "panggilan", label: "Panggilan", wajib: true },
          { nama: "jabatan", label: "Jabatan", wajib: true },
          { nama: "telepon", label: "Telepon", jenis: "telepon" },
          { nama: "lokasi", label: "Lokasi" },
          { nama: "bio", label: "Bio", jenis: "area", baris: 3, maks: 240 }
        ],
        nilai: { nama: saya.nama, panggilan: saya.panggilan, jabatan: saya.jabatan, telepon: saya.telepon, lokasi: saya.lokasi, bio: saya.bio },
        simpan: N.api.profil.simpan,
        berhasil: function () {
          N.toast("Perubahan profil disimpan.");
          if (muatSendiri) muatSendiri({ senyap: true });
          N.cangkang.tandai("profil");
        }
      });
    }

    el.addEventListener("click", function (ev) {
      if (ev.target.closest('[data-aksi="profil-ubah"]')) formUbah();
    });

    ui.muat(el, {
      nama: "Profil Saya",
      api: function () { return N.panggil(function () { return N.sesi.saya(); }); },
      kerangka: ui.kerangka(5, 72),
      gambar: function (saya) {
        var proyek = N.db.proyek.filter(function (p) { return p.status === "aktif" && p.anggota.indexOf(saya.id) > -1; });
        var terbuka = N.db.tugas.filter(function (t) { return t.penerima === saya.id && t.status !== "done" && (N.proyek(t.proyek) || {}).status === "aktif"; });
        var selesai = N.db.tugas.filter(function (t) { return t.penerima === saya.id && t.status === "done"; }).length;
        el.innerHTML = ui.kepala({
          pita: ["Profil Saya", N.db.peran[saya.peran]],
          judul: saya.nama,
          kembali: ["#/beranda", "Beranda"],
          aksi: '<button type="button" class="btn btn--utama" data-aksi="profil-ubah">' + ik("pencil") + "Ubah profil</button>"
        }) +
        '<div class="layar__isi">' +
          '<div class="profil-kartu">' +
            '<div class="profil-kartu__avatar">' + N.avatar(saya, 80) + "</div>" +
            '<div class="profil-kartu__bio">' +
              '<p class="profil-kartu__jabatan">' + e(saya.jabatan) + "</p>" +
              (saya.bio ? "<p>" + e(saya.bio) + "</p>" : "<p><i>Belum ada bio.</i></p>") +
              '<div class="profil-kartu__status">' + ui.statusOrang(saya) + (saya.lokasi ? " · " + e(saya.lokasi) : "") + "</div>" +
            "</div>" +
          "</div>" +
          '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Info</h3></div><div class="da-kolom">' +
            '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("mail") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(saya.email) + "</strong></div></div>" +
            (saya.telepon ? '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("phone") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(saya.telepon) + "</strong></div></div>" : "") +
            '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("calendar") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">Bergabung ' + e(N.tgl.lalu(saya.bergabung)) + "</strong></div></div>" +
          "</div></div>" +
          '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Statistik</h3></div><div class="da-kolom"><div class="stat-grid">' +
            '<div class="stat-card"><span class="stat-card__nilai">' + proyek.length + '</span><span class="stat-card__label">Proyek aktif</span></div>' +
            '<div class="stat-card"><span class="stat-card__nilai">' + terbuka.length + '</span><span class="stat-card__label">Tugas terbuka</span></div>' +
            '<div class="stat-card"><span class="stat-card__nilai">' + selesai + '</span><span class="stat-card__label">Tugas selesai</span></div>' +
          "</div></div></div>" +
          (proyek.length ? '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Proyek</h3></div><div class="da-kolom">' +
            proyek.map(function (p) {
              return '<a href="#/proyek/' + p.id + '" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("folder-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(p.nama) + '</strong><small class="da-proyek__ket">' + e(p.klien) + "</small></div></a>";
            }).join("") + "</div></div>" : "") +
          (terbuka.length ? '<div class="kb kb-2"><div class="da-samping"><h3 class="mono">Tugas terbuka</h3></div><div class="da-kolom">' +
            terbuka.slice(0, 6).map(function (t) {
              return '<a href="#/tugas" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("square-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(t.judul) + '</strong><small class="da-proyek__ket">' + e(N.tgl.tenggat(t.tenggat).teks) + "</small></div>" + N.tandaPrioritas(t.prioritas) + "</a>";
            }).join("") + "</div></div>" : "") +
        "</div>";
      }
    });
  };
})();
