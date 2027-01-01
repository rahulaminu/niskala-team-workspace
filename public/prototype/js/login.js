/* Niskala — layar Masuk dan Daftar. */
(function () {
  "use strict";
  var N = window.N;

  function sampul() {
    var d = N.db;
    return '<aside class="sampul" style="--merek-aksen:var(--cover-accent)">' +
      '<div class="sampul__kepala"><span class="merek">' + N.tandaMerek() + '<span class="merek__nama">Niskala</span></span>' +
      '<p class="mono sampul__edisi">' + N.esc(N.tgl.panjang()) + "<br>Edisi No. " + N.tgl.hariKe() + "</p></div>" +
      '<div><h1 class="display sampul__judul">Kerja tim, <em>terbit</em> setiap pagi.</h1>' +
      '<p class="sampul__lede">Proyek, tugas, obrolan, dan berkas ' + N.esc(d.ruangKerja.nama) + " dirangkum dalam satu halaman yang enak dibaca.</p></div>" +
      '<div class="sampul__fakta">' +
        "<div><strong>" + d.proyek.filter(function (p) { return p.status === "aktif"; }).length + "</strong><span>proyek berjalan</span></div>" +
        "<div><strong>" + d.tugas.filter(function (t) { return t.status !== "done"; }).length + "</strong><span>tugas terbuka</span></div>" +
        "<div><strong>" + d.pengguna.length + "</strong><span>anggota tim</span></div>" +
      "</div></aside>";
  }

  N.layarMasuk = function (akar) {
    var demo = N.db.akunDemo.map(function (id) {
      var u = N.pengguna(id);
      return '<li><button type="button" class="demo" data-demo="' + u.id + '">' + N.avatar(u, 36) +
        "<div><strong>" + N.esc(u.nama) + "</strong><small>" + N.esc(N.db.peran[u.peran]) + " · " + N.esc(u.email) + "</small></div>" +
        N.ikon("arrow-right") + "</button></li>";
    }).join("");

    akar.innerHTML = '<div class="masuk">' + sampul() +
      '<main class="masuk__panel" id="utama" tabindex="-1"><form class="masuk__form" novalidate>' +
        '<div><h2 class="display masuk__judul">Masuk ke ruang kerja</h2><p class="masuk__sub">Lanjutkan pekerjaan Anda di ' + N.esc(N.db.ruangKerja.nama) + ".</p></div>" +
        '<div class="masuk__galat" role="alert" hidden></div>' +
        '<div class="masuk__kolom">' +
          '<div class="kolom"><label class="kolom__label" for="email">Email</label>' +
            '<input class="masukan" id="email" name="email" type="email" autocomplete="username" inputmode="email" placeholder="nama@lentera.studio" aria-describedby="email-galat">' +
            '<p class="kolom__galat" id="email-galat" hidden></p></div>' +
          '<div class="kolom"><label class="kolom__label" for="sandi">Kata sandi</label>' +
            '<div class="masukan-grup"><input class="masukan" id="sandi" name="sandi" type="password" autocomplete="current-password" aria-describedby="sandi-galat">' +
            '<button type="button" class="masukan-grup__aksi" id="lihat-sandi" aria-pressed="false" aria-label="Tampilkan kata sandi">' + N.ikon("eye") + "</button></div>" +
            '<p class="kolom__galat" id="sandi-galat" hidden></p></div>' +
          '<label class="centang"><input type="checkbox" id="ingat" checked> Ingat saya di perangkat ini</label>' +
        "</div>" +
        '<button type="submit" class="btn btn--utama btn--penuh" id="kirim">Masuk' + N.ikon("arrow-right") + "</button>" +
        '<div class="masuk__demo"><p class="mono">Akun demo — pilih untuk mengisi formulir</p><ul style="display:grid;gap:8px">' + demo + "</ul></div>" +
        '<p class="masuk__kaki">Belum punya akun? <a href="#/daftar">Daftar</a></p>' +
      "</form></main></div>";

    var form = N.$("form", akar), email = N.$("#email", akar), sandi = N.$("#sandi", akar);
    var kirim = N.$("#kirim", akar), galat = N.$(".masuk__galat", akar), lihat = N.$("#lihat-sandi", akar);

    function setGalat(masukan, pesan) {
      var p = N.$("#" + masukan.id + "-galat", akar);
      masukan.setAttribute("aria-invalid", pesan ? "true" : "false");
      p.hidden = !pesan;
      p.innerHTML = pesan ? N.ikon("circle-alert") + N.esc(pesan) : "";
      return !pesan;
    }
    function periksaEmail() {
      var v = email.value.trim();
      if (!v) return setGalat(email, "Email wajib diisi.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setGalat(email, "Format email belum benar, contoh: nama@lentera.studio.");
      return setGalat(email, "");
    }
    function periksaSandi() {
      if (!sandi.value) return setGalat(sandi, "Kata sandi wajib diisi.");
      return setGalat(sandi, "");
    }
    email.addEventListener("blur", function () { if (email.value) periksaEmail(); });
    email.addEventListener("input", function () { if (email.getAttribute("aria-invalid") === "true") periksaEmail(); });
    sandi.addEventListener("input", function () { if (sandi.getAttribute("aria-invalid") === "true") periksaSandi(); });

    lihat.addEventListener("click", function () {
      var tampil = sandi.type === "password";
      sandi.type = tampil ? "text" : "password";
      lihat.setAttribute("aria-pressed", String(tampil));
      lihat.setAttribute("aria-label", tampil ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
      lihat.innerHTML = N.ikon(tampil ? "eye-off" : "eye");
    });

    N.$$(".demo", akar).forEach(function (b) {
      b.addEventListener("click", function () {
        var u = N.pengguna(b.getAttribute("data-demo"));
        email.value = u.email;
        sandi.value = N.db.sandiDemo;
        setGalat(email, ""); setGalat(sandi, ""); galat.hidden = true;
        kirim.focus();
      });
    });

    var sibuk = false;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sibuk) return;
      galat.hidden = true;
      var okE = periksaEmail(), okS = periksaSandi();
      if (!okE) { email.focus(); return; }
      if (!okS) { sandi.focus(); return; }
      sibuk = true;
      kirim.classList.add("memuat");
      kirim.setAttribute("aria-disabled", "true");
      kirim.innerHTML = N.ikon("refresh-cw") + "Memeriksa…";
      N.api.masuk(email.value, sandi.value).then(function (u) {
        N.sesi.mulai(u.id, N.$("#ingat", akar).checked);
        location.hash = "#/beranda";
        N.toast(N.tgl.salam() + ", " + u.panggilan + ". Anda masuk sebagai " + N.db.peran[u.peran] + ".");
      }).catch(function (err) {
        sibuk = false;
        kirim.classList.remove("memuat");
        kirim.removeAttribute("aria-disabled");
        kirim.innerHTML = "Masuk" + N.ikon("arrow-right");
        galat.hidden = false;
        galat.innerHTML = N.ikon(err.status === 0 ? "wifi-off" : "circle-alert") + "<span>" + N.esc(err.pesan) + "</span>";
        (err.status === 401 ? sandi : kirim).focus();
      });
    });
  };

  N.layarDaftar = function (akar) {
    var ui = N.ui;
    var o = { id: "daftar", kolom: [
      { nama: "nama", label: "Nama lengkap", wajib: true, fokus: true, placeholder: "Nama lengkap" },
      { nama: "jabatan", label: "Jabatan", placeholder: "Misalnya Desainer Produk" },
      { nama: "email", label: "Surel", jenis: "email", wajib: true, placeholder: "nama@lentera.studio" },
      { nama: "sandi", label: "Kata sandi", jenis: "sandi", wajib: true, periksa: function (v) { return v.length < 6 ? "Kata sandi minimal 6 karakter." : ""; }, bantuan: "Minimal 6 karakter." },
      { nama: "konfirmasi", label: "Konfirmasi kata sandi", jenis: "sandi", wajib: true }
    ] };

    akar.innerHTML = '<div class="masuk">' + sampul() +
      '<main class="masuk__panel" id="utama" tabindex="-1"><form class="masuk__form" novalidate>' +
        '<div><h2 class="display masuk__judul">Buat akun baru</h2><p class="masuk__sub">Bergabung dengan ' + N.esc(N.db.ruangKerja.nama) + ".</p></div>" +
        ui.form.html(o) +
        '<label class="centang"><input type="checkbox" id="daftar-setuju"> Saya menyetujui ketentuan ruang kerja</label>' +
        '<button type="submit" class="btn btn--utama btn--penuh" id="daftar-kirim">Daftar' + N.ikon("arrow-right") + "</button>" +
        '<p class="masuk__kaki">Sudah punya akun? <a href="#/masuk">Masuk</a></p>' +
      "</form></main></div>";

    var form = N.$("form", akar);
    ui.form.pasang(form, Object.assign({}, o, {
      simpan: function (d) {
        if (!N.$("#daftar-setuju", form).checked) return Promise.reject({ status: 422, pesan: "Setujui ketentuan ruang kerja untuk melanjutkan." });
        if (d.sandi !== d.konfirmasi) return Promise.reject({ status: 422, pesan: "Kata sandi tidak cocok.", kolom: { konfirmasi: "Ketik kembali kata sandi dengan sama." } });
        return N.api.daftar(d);
      },
      berhasil: function (u) {
        N.sesi.mulai(u.id, true);
        location.hash = "#/beranda";
        N.toast("Selamat datang, " + u.panggilan + ". Akun Anda sudah dibuat.");
      }
    }));
  };
})();
