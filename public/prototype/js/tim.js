/* Niskala — Tim: direktori anggota, undangan admin, dan profil anggota. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;

  N.LAYAR.tim = function (akar) {
    var el = ui.bingkai(akar, "ltim");
    var st = { q: "", peran: "" }, daftar = [], muatSendiri = null;

  function tersaring() {
    var q = st.q.trim().toLowerCase();
    return daftar.filter(function (x) {
      var u = x.pengguna;
      if (st.peran && u.peran !== st.peran) return false;
      return !q || u.nama.toLowerCase().indexOf(q) > -1 || u.jabatan.toLowerCase().indexOf(q) > -1;
    });
  }

  function baris(x) {
    var u = x.pengguna;
    return '<a href="#/tim/' + u.id + '" class="da-proyek__item">' +
      '<div class="da-proyek__tipe">' + N.avatar(u, 40) + "</div>" +
      '<div class="da-proyek__isi">' +
        '<strong class="da-proyek__judul">' + e(u.nama) + "</strong>" +
        '<small class="da-proyek__ket">' + e(u.jabatan) + " · " + e(N.db.peran[u.peran]) + "</small>" +
        '<small class="da-proyek__ket">' + x.proyek + " proyek · " + x.terbuka + " tugas terbuka</small>" +
      "</div>" +
      ui.statusOrang(u) +
    "</a>";
  }

  function gambarDaftar() {
    var arr = tersaring();
    var hitung = N.$("#ltim-jumlah", el);
    if (hitung) hitung.textContent = arr.length + " anggota ditampilkan";
    var ulang = N.$("#ltim-ulang", el);
    if (ulang) ulang.hidden = !(st.q || st.peran);
    N.$("#ltim-daftar", el).innerHTML = arr.length ? arr.map(baris).join("")
      : '<p class="da-kosong">' + ik("users") + " Tidak ada anggota yang cocok.</p>";
  }

  function formUndang() {
    ui.dialogForm({
      pita: "Tim", judul: "Undang anggota", label: "Kirim undangan", ikon: "user-plus",
      kolom: [
        { nama: "nama", label: "Nama lengkap", wajib: true, fokus: true },
        { nama: "email", label: "Surel", jenis: "email", wajib: true },
        { nama: "jabatan", label: "Jabatan", wajib: true },
        { nama: "peran", label: "Peran", jenis: "pilih", opsi: Object.keys(N.db.peran).map(function (k) { return [k, N.db.peran[k]]; }) }
      ],
      simpan: N.api.tim.undang,
      berhasil: function (u) {
        N.toast("Undangan untuk " + u.nama + " dicatat.");
        if (muatSendiri) muatSendiri({ senyap: true });
      }
    });
  }

  el.addEventListener("input", function (ev) {
    if (ev.target.getAttribute("data-saring") !== "q") return;
    st.q = ev.target.value;
    gambarDaftar();
  });
  el.addEventListener("click", function (ev) {
    var seg = ev.target.closest("[data-seg]");
    if (seg) {
      st.peran = seg.getAttribute("data-nilai");
      N.$$('[data-seg="peran"]', el).forEach(function (b) { b.setAttribute("aria-pressed", b === seg); });
      gambarDaftar();
      return;
    }
    if (ev.target.closest('[data-aksi="tim-undang"]')) formUndang();
    if (ev.target.closest('[data-lokal="ulang"]')) {
      st.q = ""; st.peran = "";
      N.$('[data-saring="q"]', el).value = "";
      N.$$('[data-seg="peran"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-nilai") === "")); });
      gambarDaftar();
      N.$('[data-saring="q"]', el).focus();
    }
  });

  muatSendiri = ui.muat(el, {
    nama: "Tim",
    api: N.api.tim.daftar,
    kerangka: ui.kerangka(5, 72),
    gambar: function (d) {
      daftar = d;
      var jml = function (p) { return p ? d.filter(function (x) { return x.pengguna.peran === p; }).length : d.length; };
      var opsiPeran = [["", "Semua", jml("")]].concat(Object.keys(N.db.peran).map(function (k) { return [k, N.db.peran[k], jml(k)]; }));
      el.innerHTML = ui.kepala({
        pita: ["Tim", d.length + " anggota", N.db.ruangKerja.nama],
        judul: "Tim",
        lede: "Direktori anggota " + N.db.ruangKerja.nama + ". Pilih nama untuk melihat profilnya.",
        aksi: N.sesi.saya().peran === "admin" ? '<button type="button" class="btn btn--utama" data-aksi="tim-undang">' + ik("user-plus") + "Undang anggota</button>" : ""
      }) +
      '<div class="bilah-saring" role="search" aria-label="Saring anggota">' +
        ui.cari("Cari anggota", st.q, "Nama atau jabatan…") +
        '<div class="saring"><span class="mono">Peran</span>' + ui.segmen("peran", "Peran anggota", opsiPeran, st.peran) + "</div>" +
        '<button type="button" class="btn btn--tenang btn--kecil" id="ltim-ulang" data-lokal="ulang" hidden>' + ik("rotate-ccw") + "Hapus saringan</button>" +
      "</div>" +
      '<p class="mono lt-ringkas" id="ltim-jumlah"></p>' +
      '<div id="ltim-daftar" class="kb-kol"></div>';
      gambarDaftar();
    }
  });
  };

  /* Profil anggota */
  N.LAYAR["tim:id"] = function (akar, param) {
    var uid = param.id, el = ui.bingkai(akar, "lprofil");

    ui.muat(el, {
      nama: "Profil anggota",
      api: function () { return N.api.tim.rinci(uid); },
      kerangka: ui.kerangka(5, 72),
      gambar: function (d) {
        var u = d.pengguna;
        el.innerHTML = ui.kepala({
          pita: ["Tim", N.db.peran[u.peran]],
          judul: u.nama,
          kembali: ["#/tim", "Tim"],
          aksi: u.id !== N.sesi.saya().id ? '<button type="button" class="btn btn--tenang" data-aksi="obrolan-dengan" data-id="' + u.id + '">' + ik("message-circle") + "Obrolan</button>" +
            '<a class="btn btn--tenang btn--ikon" href="mailto:' + e(u.email) + '" title="Surel" aria-label="Kirim surel">' + ik("mail") + "</a>" : ""
        }) +
        '<div class="layar__isi">' +
          '<div class="profil-kartu">' +
            '<div class="profil-kartu__avatar">' + N.avatar(u, 80) + "</div>" +
            '<div class="profil-kartu__bio">' +
              '<p class="profil-kartu__jabatan">' + e(u.jabatan) + "</p>" +
              (u.bio ? "<p>" + e(u.bio) + "</p>" : "") +
              '<div class="profil-kartu__status">' + ui.statusOrang(u) + (u.lokasi ? " · " + e(u.lokasi) : "") + "</div>" +
            "</div>" +
          "</div>" +
          '<section class="set-baris" aria-labelledby="ltim-p1">' +
            '<div class="set-baris__kepala"><h2 id="ltim-p1">Statistik</h2><p>Ringkasan keterlibatan anggota di ruang kerja.</p></div>' +
            '<div class="set-baris__isi"><div class="stat-grid">' +
              '<div class="stat-card"><span class="stat-card__nilai">' + d.proyek.length + '</span><span class="stat-card__label">Proyek aktif</span></div>' +
              '<div class="stat-card"><span class="stat-card__nilai">' + d.tugas.length + '</span><span class="stat-card__label">Tugas terbuka</span></div>' +
              '<div class="stat-card"><span class="stat-card__nilai">' + d.selesai + '</span><span class="stat-card__label">Tugas selesai</span></div>' +
            "</div></div>" +
          "</section>" +
          '<section class="set-baris" aria-labelledby="ltim-p2">' +
            '<div class="set-baris__kepala"><h2 id="ltim-p2">Kontak</h2><p>Informasi kontak di direktori tim.</p></div>' +
            '<div class="set-baris__isi set-grid-2">' +
              '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("mail") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Surel</small><strong class="da-proyek__judul">' + e(u.email) + "</strong></div></div>" +
              (u.telepon ? '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("phone") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Telepon</small><strong class="da-proyek__judul">' + e(u.telepon) + "</strong></div></div>" : "") +
              '<div class="da-proyek__item"><div class="da-proyek__tipe">' + ik("calendar") + '</div><div class="da-proyek__isi"><small class="da-proyek__ket">Bergabung</small><strong class="da-proyek__judul">' + e(N.tgl.panjang(u.bergabung)) + "</strong></div></div>" +
            "</div>" +
          "</section>" +
          '<section class="set-baris" aria-labelledby="ltim-p3">' +
            '<div class="set-baris__kepala"><h2 id="ltim-p3">Proyek aktif</h2><p>' + d.proyek.length + " proyek yang diikuti.</p></div>" +
            '<div class="set-baris__isi set-grid-2">' +
              (d.proyek.length ? d.proyek.map(function (p) {
                return '<a href="#/proyek/' + p.id + '" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("folder-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(p.nama) + '</strong><small class="da-proyek__ket">' + e(p.klien) + " · " + p.kemajuan + "%</small></div></a>";
              }).join("") : '<p class="da-kosong">Tidak ada proyek aktif.</p>') +
            "</div>" +
          "</section>" +
          (d.tugas.length ? '<section class="set-baris" aria-labelledby="ltim-p4">' +
            '<div class="set-baris__kepala"><h2 id="ltim-p4">Tugas terbuka</h2><p>' + d.tugas.length + " tugas yang masih berjalan.</p></div>" +
            '<div class="set-baris__isi">' + d.tugas.slice(0, 6).map(function (t) {
              return '<a href="#/tugas" class="da-proyek__item"><div class="da-proyek__tipe">' + ik("square-kanban") + '</div><div class="da-proyek__isi"><strong class="da-proyek__judul">' + e(t.judul) + '</strong><small class="da-proyek__ket">' + e((N.proyek(t.proyek) || {}).nama || "") + " · " + e(N.tgl.tenggat(t.tenggat).teks) + "</small></div>" + N.tandaPrioritas(t.prioritas) + "</a>";
            }).join("") + "</div></section>" : "") +
        "</div>";
      }
    });
  };
})();
