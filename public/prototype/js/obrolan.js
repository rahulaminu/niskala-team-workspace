/* Niskala — Obrolan: daftar percakapan pribadi dan grup, pesan, kirim dan kirim ulang. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;
  var st = null; // keadaan layar tetap hidup saat berpindah antarpercakapan

  function lambang(o, uk) {
    if (o.jenis === "pribadi") return N.avatar(o.lawan, uk);
    return '<span class="avatar avatar--grup" style="--uk:' + uk + 'px" aria-hidden="true">' + ik("users") + "</span>";
  }
  function cuplikan(o) {
    if (!o.terakhir) return "Belum ada pesan";
    var u = N.pengguna(o.terakhir.dari), saya = N.sesi.saya().id;
    return (o.terakhir.dari === saya ? "Anda: " : o.jenis === "grup" && u ? u.panggilan + ": " : "") + o.terakhir.teks;
  }
  function waktuSingkat(d) {
    var s = -N.tgl.selisihHari(d);
    return s === 0 ? N.tgl.jam(d) : s === 1 ? "Kemarin" : N.tgl.pendek(d);
  }
  function labelHari(d) {
    var s = -N.tgl.selisihHari(d);
    return s === 0 ? "Hari ini" : s === 1 ? "Kemarin" : N.tgl.panjang(d);
  }

  function formBaru(pemicu) {
    var saya = N.sesi.saya(), lain = N.db.pengguna.filter(function (u) { return u.id !== saya.id; });
    var form = ui.dialogForm({
      pita: "Obrolan baru", judul: "Mulai obrolan", label: "Mulai obrolan", ikon: "message-circle", pemicu: pemicu, nilai: { jenis: "pribadi" },
      kolom: [
        { nama: "jenis", label: "Jenis obrolan", jenis: "pilih", opsi: [["pribadi", "Pribadi — dengan satu rekan"], ["grup", "Grup — dengan beberapa rekan"]], wajib: true, fokus: true },
        { nama: "dengan", label: "Rekan", jenis: "pilih", opsi: [["", "Pilih rekan…"]].concat(lain.map(function (u) { return [u.id, u.nama + " · " + u.jabatan]; })), wajib: true },
        { nama: "judul", label: "Nama grup", maks: 40, wajib: true, placeholder: "Contoh: Tim Koperasi Tani Makmur" },
        { nama: "anggota", label: "Anggota grup", jenis: "banyak", opsi: lain.map(function (u) { return [u.id, u.nama, N.avatar(u, 24)]; }), bantuan: "Pilih sedikitnya dua rekan." }
      ],
      saatUbah: function (d, nama) { if (nama === "jenis") atur(d.jenis); },
      simpan: function (d) { return N.api.obrolan.buat(d); },
      berhasil: function (c) { if (st) st.segarDaftar(); location.hash = "#/obrolan/" + c.id; }
    });
    function atur(jenis) {
      N.$("#df-dengan", form).closest(".kolom").hidden = jenis !== "pribadi";
      N.$("#df-judul", form).closest(".kolom").hidden = jenis !== "grup";
      N.$("#df-anggota", form).hidden = jenis !== "grup";
      // Kolom tersembunyi tidak ikut divalidasi wajib: isi sementara lalu dikosongkan server tiruan.
      N.$("#df-dengan", form).disabled = jenis !== "pribadi";
      N.$("#df-judul", form).disabled = jenis !== "grup";
    }
    atur("pribadi");
  }
  N.AKSI["obrolan-baru"] = function (el) { formBaru(el); };
  N.AKSI["obrolan-dengan"] = function (el) {
    N.api.obrolan.buat({ jenis: "pribadi", dengan: el.getAttribute("data-id") }).then(function (c) { location.hash = "#/obrolan/" + c.id; }).catch(ui.gagal);
  };

  N.LAYAR.obrolan = function (akar, param) { var id = typeof param === "string" ? param : param && param.id || null;
    if (st && document.contains(st.el)) { st.pilih(id); return; }
    var el = ui.bingkai(akar, "lo"), saya = N.sesi.saya();
    st = { el: el, d: null, id: id || null, q: "", jenis: "semua", tertunda: {}, pilih: pilih, segarDaftar: segarDaftar };

    function gambarDaftar() {
      var q = st.q.trim().toLowerCase(), wadah = N.$("#lo-daftar", el);
      var cocok = st.d.filter(function (o) { return (st.jenis === "semua" || o.jenis === st.jenis) && (!q || (o.judul + " " + cuplikan(o)).toLowerCase().indexOf(q) > -1); });
      if (!cocok.length) { wadah.innerHTML = '<p class="lo-daftar__kosong" role="status">' + (q ? "Tidak ada percakapan yang cocok dengan “" + e(st.q.trim()) + "”." : "Belum ada percakapan " + (st.jenis === "grup" ? "grup" : "pribadi") + ".") + "</p>"; return; }
      wadah.innerHTML = "<ul>" + cocok.map(function (o) {
        return '<li><a class="lo-butir' + (o.belum ? " lo-butir--baru" : "") + '" href="#/obrolan/' + o.id + '"' + (o.id === st.id ? ' aria-current="true"' : "") + ">" + lambang(o, 44) +
          '<span class="lo-butir__teks"><span class="lo-butir__atas"><strong>' + e(o.judul) + '</strong><span class="mono">' + e(o.terakhir ? waktuSingkat(o.waktu) : "") + "</span></span>" +
          '<span class="lo-butir__bawah"><span>' + e(cuplikan(o)) + "</span>" + (o.belum ? '<span class="lencana" aria-label="' + o.belum + ' pesan belum dibaca">' + o.belum + "</span>" : "") + "</span></span></a></li>";
      }).join("") + "</ul>";
    }
    function gambar(d) {
      st.d = d;
      if (!d.length) {
        el.className = "layar lo lo--kosong";
        el.innerHTML = ui.kepala({ pita: ["Obrolan", "Pribadi dan grup"], judul: "Obrolan", lede: "Tempat berbincang cepat dengan rekan satu tim, berdua atau beramai-ramai." }) +
          N.keadaan({ besar: true, ikon: "messages-square", judul: "Belum ada percakapan", teks: "Mulai obrolan pribadi dengan seorang rekan, atau buat grup untuk sebuah proyek.", aksi: '<button type="button" class="btn btn--utama" data-aksi="obrolan-baru">' + ik("plus") + "Mulai obrolan</button>" });
        return;
      }
      el.className = "layar lo" + (st.id ? " lo--buka" : "");
      el.innerHTML = '<h1 class="sr">Obrolan</h1><div class="lo-kisi">' +
        '<section class="lo-sisi" aria-label="Daftar percakapan"><div class="lo-sisi__kepala"><div><p class="mono">Obrolan · ' + d.length + ' percakapan</p><h2 class="display">Percakapan</h2></div>' +
          '<button type="button" class="btn btn--utama btn--ikon" data-aksi="obrolan-baru" aria-label="Mulai obrolan baru">' + ik("plus") + "</button></div>" +
          '<div class="lo-sisi__saring"><span class="saring__cari">' + ik("search") + '<input type="search" class="pilih" id="lo-cari" autocomplete="off" aria-label="Cari percakapan" placeholder="Cari percakapan…"></span>' +
          ui.segmen("jenis", "Jenis percakapan", [["semua", "Semua"], ["pribadi", "Pribadi"], ["grup", "Grup"]], st.jenis) + "</div>" +
          '<nav id="lo-daftar" class="lo-daftar" aria-label="Percakapan"></nav></section>' +
        '<section class="lo-utas" id="lo-utas" aria-label="Pesan"></section></div>';
      gambarDaftar();
      bukaUtas();
    }
    function segarDaftar() {
      return N.api.obrolan.daftar().then(function (d) { if (!document.contains(el)) return; st.d = d; if (N.$("#lo-daftar", el)) gambarDaftar(); else gambar(d); N.cangkang.tandai("obrolan"); }).catch(function () {});
    }
    function pilih(id) {
      st.id = id || null;
      if (!st.d || !N.$("#lo-utas", el)) return;
      el.classList.toggle("lo--buka", !!st.id);
      gambarDaftar();
      bukaUtas();
    }

    /* ----- Utas pesan ----- */
    function htmlPesan(m, sebelum, grup) {
      var milik = m.dari === saya.id, u = N.pengguna(m.dari), sambung = sebelum && sebelum.dari === m.dari && -N.tgl.selisihHari(sebelum.waktu) === -N.tgl.selisihHari(m.waktu);
      var hari = !sebelum || N.tgl.selisihHari(sebelum.waktu) !== N.tgl.selisihHari(m.waktu) ? '<li class="lo-hari" role="separator"><span class="mono">' + e(labelHari(m.waktu)) + "</span></li>" : "";
      var kaki = m.keadaan === "kirim" ? '<span class="lo-pesan__ket">' + ik("clock") + "Mengirim…</span>"
        : m.keadaan === "gagal" ? '<span class="lo-pesan__ket lo-pesan__ket--gagal" role="alert">' + ik("circle-alert") + 'Gagal terkirim · <button type="button" data-lokal="ulang" data-id="' + m.id + '">Kirim ulang</button> · <button type="button" data-lokal="buang" data-id="' + m.id + '">Hapus</button></span>'
        : '<span class="lo-pesan__ket"><time datetime="' + m.waktu + '">' + N.tgl.jam(m.waktu) + "</time>" + (milik ? ik("check") + '<span class="sr">Terkirim</span>' : "") + "</span>";
      return hari + '<li class="lo-pesan' + (milik ? " lo-pesan--saya" : "") + (sambung ? " lo-pesan--sambung" : "") + (m.keadaan === "gagal" ? " lo-pesan--gagal" : "") + '">' +
        (!milik && grup ? (sambung ? '<span class="lo-pesan__sela"></span>' : N.avatar(u, 32)) : "") +
        '<div class="lo-pesan__isi">' + (!milik && grup && !sambung ? '<span class="lo-pesan__nama">' + e(u ? u.nama : "Anggota") + "</span>" : "") + (milik ? '<span class="sr">Anda: </span>' : "") +
        '<p class="lo-pesan__balon">' + e(m.teks).replace(/\n/g, "<br>") + "</p>" + kaki + "</div></li>";
    }
    function gambarPesan(o, pesan) {
      var semua = pesan.concat(st.tertunda[o.id] || []), log = N.$("#lo-log", el);
      log.innerHTML = semua.length ? semua.map(function (m, i) { return htmlPesan(m, semua[i - 1], o.jenis === "grup"); }).join("")
        : '<li class="lo-log__kosong">' + N.keadaan({ ikon: "message-circle", judul: "Belum ada pesan", teks: "Tulis pesan pertama untuk memulai percakapan ini." }) + "</li>";
      log.parentNode.scrollTop = log.parentNode.scrollHeight;
    }
    function bukaUtas() {
      var utas = N.$("#lo-utas", el);
      if (!st.id) {
        utas.innerHTML = '<div class="lo-utas__pilih">' + N.keadaan({ besar: true, ikon: "messages-square", judul: "Pilih percakapan", teks: "Pilih salah satu percakapan di daftar untuk membaca dan membalas pesan." }) + "</div>";
        return;
      }
      var cid = st.id;
      ui.muat(utas, {
        anak: true, nama: "pesan", api: function () { return N.api.obrolan.pesan(cid); },
        kerangka: '<div class="kb lo-utas__kerangka"><div class="kerangka" style="height:48px"></div><div class="kerangka" style="height:44px;width:60%"></div><div class="kerangka" style="height:44px;width:45%;justify-self:end"></div><div class="kerangka" style="height:64px;width:70%"></div><div class="kerangka" style="height:44px;width:40%;justify-self:end"></div></div>',
        saatGalat: function () { utas.insertAdjacentHTML("afterbegin", '<a class="hal__kembali lo-kembali" href="#/obrolan">' + ik("arrow-left") + "Semua percakapan</a>"); },
        gambar: function (d) {
          var o = d.obrolan, pesan = d.pesan;
          var sub = o.jenis === "grup" ? o.anggota.length + " anggota · " + o.anggota.map(function (x) { var u = N.pengguna(x); return x === saya.id ? "Anda" : u ? u.panggilan : ""; }).join(", ") : o.lawan.jabatan + " · " + o.lawan.status;
          document.title = o.judul + " — Obrolan — Niskala";
          utas.innerHTML = '<header class="lo-utas__kepala"><a class="btn btn--tenang btn--ikon lo-kembali" href="#/obrolan" aria-label="Kembali ke daftar percakapan">' + ik("arrow-left") + "</a>" + lambang(o, 40) +
            '<div class="lo-utas__judul"><h2>' + e(o.judul) + "</h2><p>" + e(sub) + "</p></div>" +
            (o.jenis === "pribadi" ? '<a class="btn btn--kecil lo-utas__profil" href="#/tim/' + o.lawan.id + '">' + ik("user") + "<span>Profil</span></a>" : '<span class="tanda tanda--rendah">Grup</span>') + "</header>" +
            '<div class="lo-utas__gulir" tabindex="0" aria-label="Riwayat pesan"><ol class="lo-log" id="lo-log" role="log" aria-live="polite"></ol></div>' +
            '<form class="lo-tulis" novalidate><label class="sr" for="lo-teks">Tulis pesan untuk ' + e(o.judul) + '</label><textarea id="lo-teks" class="masukan" rows="1" maxlength="1000" placeholder="Tulis pesan…  (Enter untuk kirim, Shift + Enter untuk baris baru)"></textarea>' +
            '<button type="submit" class="btn btn--utama btn--ikon" aria-label="Kirim pesan">' + ik("send") + "</button></form>";
          gambarPesan(o, pesan);
          var bu = st.d.filter(function (x) { return x.id === cid; })[0];
          if (bu && bu.belum) { bu.belum = 0; gambarDaftar(); }
          N.cangkang.tandai("obrolan");

          var teks = N.$("#lo-teks", utas), form = N.$("form", utas);
          function sesuaikan() { teks.style.height = "auto"; teks.style.height = Math.min(teks.scrollHeight + 3, 160) + "px"; }
          function kirim(m) {
            m.keadaan = "kirim"; gambarPesan(o, pesan);
            N.api.obrolan.kirim(cid, m.teks).then(function (asli) {
              st.tertunda[cid] = (st.tertunda[cid] || []).filter(function (x) { return x !== m; });
              pesan.push(asli);
              if (st.id === cid && document.contains(utas)) gambarPesan(o, pesan);
              segarDaftar();
            }).catch(function (err) {
              m.keadaan = "gagal";
              if (st.id === cid && document.contains(utas)) gambarPesan(o, pesan);
              if (err instanceof Error) setTimeout(function () { throw err; });
            });
          }
          teks.addEventListener("input", sesuaikan);
          teks.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); form.requestSubmit(); } });
          form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var isi = teks.value.trim();
            if (!isi) { teks.focus(); return; }
            var m = { id: N.idBaru("x"), dari: saya.id, teks: isi, waktu: new Date().toISOString() };
            (st.tertunda[cid] = st.tertunda[cid] || []).push(m);
            teks.value = ""; sesuaikan(); teks.focus();
            kirim(m);
          });
          utas.onclick = function (ev) {
            var b = ev.target.closest("[data-lokal]");
            if (!b) return;
            var m = (st.tertunda[cid] || []).filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
            if (!m) return;
            if (b.getAttribute("data-lokal") === "ulang") kirim(m);
            else { st.tertunda[cid] = st.tertunda[cid].filter(function (x) { return x !== m; }); gambarPesan(o, pesan); teks.focus(); }
          };
          if (window.matchMedia("(min-width: 900px)").matches) teks.focus({ preventScroll: true });
        }
      });
    }

    el.addEventListener("input", function (ev) { if (ev.target.id === "lo-cari") { st.q = ev.target.value; gambarDaftar(); } });
    el.addEventListener("click", function (ev) {
      var seg = ev.target.closest('[data-seg="jenis"]');
      if (!seg) return;
      st.jenis = seg.getAttribute("data-nilai");
      N.$$('[data-seg="jenis"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b === seg)); });
      gambarDaftar();
    });
    ui.muat(el, { nama: "obrolan", api: N.api.obrolan.daftar, gambar: gambar, kerangka: '<div class="lo-kisi lo-kisi--kerangka"><div class="kb">' + new Array(6).join('<div class="kerangka" style="height:60px"></div>') + '</div><div class="kb"><div class="kerangka" style="height:48px"></div><div class="kerangka" style="height:260px"></div></div></div>' });
  };
})();
