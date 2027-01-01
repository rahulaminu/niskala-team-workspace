/* Niskala — Tugas: papan Kanban (seret-lepas, papan ketik, menu), rincian, dan formulir tugas. */
(function () {
  "use strict";
  var N = window.N, e = N.esc, ik = N.ikon, ui = N.ui;
  var URUT = ["todo", "doing", "done"];

  function segar() { if (N.beranda && N.beranda.aktif()) N.beranda.muat({ senyap: true }); else if (N.layarAktif) N.layarAktif.muat({ senyap: true }); N.cangkang.tandai(N.rute().nama); }

  /* ---------- Formulir buat/ubah tugas ---------- */
  N.formTugas = function (o) {
    o = o || {};
    var t = o.id ? N.tugas(o.id) : null;
    var nilai = t ? { judul: t.judul, deskripsi: t.deskripsi, proyek: t.proyek, penerima: t.penerima || "", status: t.status, prioritas: t.prioritas, tenggat: t.tenggat ? N.tgl.isoHari(t.tenggat) : "" }
      : { proyek: o.proyek || "", status: o.status || "todo", prioritas: "sedang", penerima: N.sesi.saya().id };
    var opsiProyek = ui.opsiProyek("Pilih proyek…");
    if (t && !opsiProyek.some(function (x) { return x[0] === t.proyek; })) opsiProyek.push([t.proyek, N.proyek(t.proyek).nama + " (arsip)"]);
    ui.dialogForm({
      pita: t ? "Ubah tugas" : "Tugas baru", judul: t ? t.judul : "Buat tugas", label: t ? "Simpan perubahan" : "Buat tugas", ikon: t ? "check" : "plus", pemicu: o.pemicu, lebar: true, nilai: nilai,
      kolom: [
        { nama: "judul", label: "Judul", wajib: true, maks: 90, fokus: true, placeholder: "Contoh: Rancang layar struk digital" },
        { nama: "deskripsi", label: "Deskripsi", jenis: "area", baris: 3, maks: 400, placeholder: "Apa yang perlu dikerjakan dan kapan dianggap selesai?" },
        { nama: "proyek", label: "Proyek", jenis: "pilih", opsi: opsiProyek, wajib: true, setengah: true, pesanWajib: "Pilih proyek untuk tugas ini." },
        { nama: "penerima", label: "Penerima tugas", jenis: "pilih", opsi: ui.opsiOrang("Belum ditugaskan"), setengah: true },
        { nama: "status", label: "Status", jenis: "pilih", opsi: N.db.statusTugas.map(function (s) { return [s.id, s.label]; }), wajib: true, setengah: true },
        { nama: "prioritas", label: "Prioritas", jenis: "pilih", opsi: N.db.prioritas.map(function (s) { return [s.id, s.label]; }), wajib: true, setengah: true },
        { nama: "tenggat", label: "Tenggat", jenis: "tanggal", setengah: true }
      ],
      simpan: function (d) { d.id = t ? t.id : null; return N.api.tugas.simpan(d); },
      berhasil: function (h) {
        N.toast(h.baru ? "Tugas “" + h.tugas.judul + "” dibuat." : "Perubahan pada “" + h.tugas.judul + "” disimpan.");
        segar();
        if (o.selesai) o.selesai(h.tugas);
      }
    });
  };

  /* ---------- Rincian tugas ---------- */
  N.bukaTugas = function (id, pemicu) {
    var t = N.tugas(id);
    if (!t) { N.toast("Tugas ini sudah tidak ada.", { galat: true }); return; }
    var u = N.pengguna(t.penerima), p = N.proyek(t.proyek), tg = N.tgl.tenggat(t.tenggat);
    var dlg = N.dialog.buka(
      '<div class="dialog__isi">' +
        '<div class="dialog__kepala"><div><p class="mono dialog__pita">Tugas · ' + e(p ? p.nama : "Tanpa proyek") + "</p>" +
        '<h2 class="dialog__judul" id="dialog-judul">' + e(t.judul) + "</h2></div>" +
        '<button type="button" class="btn btn--tenang btn--ikon" data-aksi="tutup-dialog" aria-label="Tutup rincian tugas">' + ik("x") + "</button></div>" +
        '<p class="dialog__sub"' + (t.deskripsi ? "" : ' style="color:var(--ink-3)"') + ">" + e(t.deskripsi || "Belum ada deskripsi untuk tugas ini.") + "</p>" +
        '<dl class="dialog__rincian">' +
          '<div><dt class="mono"><label for="rt-status">Status</label></dt><dd><select class="pilih" id="rt-status">' + N.db.statusTugas.map(function (s) { return '<option value="' + s.id + '"' + (s.id === t.status ? " selected" : "") + ">" + e(s.label) + "</option>"; }).join("") + "</select></dd></div>" +
          '<div><dt class="mono">Prioritas</dt><dd>' + N.tandaPrioritas(t.prioritas) + "</dd></div>" +
          '<div><dt class="mono">Penerima tugas</dt><dd>' + (u ? N.avatar(u, 26) + '<a href="#/tim/' + u.id + '">' + e(u.nama) + "</a>" : "Belum ditugaskan") + "</dd></div>" +
          '<div><dt class="mono">Tenggat</dt><dd>' + e(t.tenggat ? N.tgl.pendek(t.tenggat) + " · " + tg.teks : tg.teks) + "</dd></div>" +
          '<div class="dialog__rincian-penuh"><dt class="mono">Proyek</dt><dd>' + (p ? '<a href="#/proyek/' + p.id + '">' + e(p.nama) + "</a>" : "—") + "</dd></div>" +
        "</dl>" +
        '<div class="dialog__kaki">' +
          (N.bolehKelola(p) ? '<button type="button" class="btn btn--tenang dialog__kiri" data-aksi="tugas-hapus" data-id="' + t.id + '">' + ik("trash-2") + "Hapus</button>" : "") +
          '<button type="button" class="btn" data-aksi="tugas-ubah" data-id="' + t.id + '">' + ik("pencil") + "Ubah</button>" +
          (t.status === "done"
            ? '<button type="button" class="btn btn--utama" data-aksi="status-tugas" data-id="' + t.id + '" data-status="todo">' + ik("rotate-ccw") + "Buka kembali</button>"
            : '<button type="button" class="btn btn--utama" data-aksi="status-tugas" data-id="' + t.id + '" data-status="done">' + ik("check") + "Tandai selesai</button>") +
        "</div>" +
      "</div>", { pemicu: pemicu });
    var pilih = N.$("#rt-status", dlg);
    pilih.addEventListener("change", function () {
      var lama = t.status, baru = pilih.value;
      pilih.disabled = true;
      N.api.ubahStatusTugas(id, baru).then(function () {
        pilih.disabled = false;
        N.toast("Status diubah menjadi " + N.labelStatus(baru) + ".");
        segar();
      }).catch(function (err) { pilih.disabled = false; pilih.value = lama; ui.gagal(err); });
    });
  };

  N.AKSI["tugas-baru"] = function (el) { N.formTugas({ status: el.getAttribute("data-status"), proyek: el.getAttribute("data-proyek"), pemicu: el }); };
  N.AKSI["tugas-ubah"] = function (el) { N.formTugas({ id: el.getAttribute("data-id") }); };
  N.AKSI["tugas-hapus"] = function (el) {
    var t = N.tugas(el.getAttribute("data-id"));
    if (!t) return;
    ui.konfirmasi({ pita: "Hapus tugas", judul: "Hapus “" + t.judul + "”?", teks: "Tugas ini akan hilang dari papan dan dari proyeknya. Tindakan ini tidak dapat diurungkan.", label: "Hapus tugas", ikon: "trash-2", bahaya: true }).then(function (ya) {
      if (!ya) return;
      N.api.tugas.hapus(t.id).then(function () { N.toast("Tugas “" + t.judul + "” dihapus."); segar(); }).catch(ui.gagal);
    });
  };

  /* ---------- Kartu ---------- */
  function kartu(t, status) {
    var u = N.pengguna(t.penerima), i = URUT.indexOf(status);
    var pindah = URUT.filter(function (s) { return s !== status; }).map(function (s) {
      return '<button type="button" class="pop__item" data-lokal="pindah" data-id="' + t.id + '" data-status="' + s + '">' + ik(URUT.indexOf(s) > i ? "arrow-right" : "arrow-left") + "Pindahkan ke " + e(N.labelStatus(s)) + "</button>";
    }).join("");
    return '<li class="kartu' + (status === "done" ? " kartu--selesai" : "") + '" data-id="' + t.id + '" data-status="' + status + '">' +
      '<div class="kartu__atas"><span class="mono kartu__proyek">' + e(N.proyek(t.proyek).nama) + "</span>" +
        '<div class="pop-wadah"><button type="button" class="kartu__menu" data-pop="km-' + t.id + '" aria-expanded="false" aria-haspopup="true" aria-label="Menu tugas: ' + e(t.judul) + '">' + ik("ellipsis") + "</button>" +
        '<div class="pop" id="km-' + t.id + '" hidden>' + pindah + '<div class="pop__garis"></div>' +
          '<button type="button" class="pop__item" data-aksi="tugas-ubah" data-id="' + t.id + '">' + ik("pencil") + "Ubah tugas</button>" +
          (N.bolehKelola(N.proyek(t.proyek)) ? '<button type="button" class="pop__item pop__item--bahaya" data-aksi="tugas-hapus" data-id="' + t.id + '">' + ik("trash-2") + "Hapus tugas</button>" : "") +
        "</div></div></div>" +
      '<button type="button" class="kartu__judul" data-aksi="buka-tugas" data-id="' + t.id + '" aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight">' + e(t.judul) + "</button>" +
      '<div class="kartu__kaki">' + tenggat(t, status) + N.tandaPrioritas(t.prioritas) +
        (u ? '<span class="kartu__orang" title="' + e(u.nama) + '">' + N.avatar(u, 26) + '<span class="sr">Penerima: ' + e(u.nama) + "</span></span>" : '<span class="kartu__orang kartu__orang--kosong" title="Belum ditugaskan">' + ik("user") + '<span class="sr">Belum ditugaskan</span></span>') +
      "</div></li>";
  }
  function tenggat(t, status) {
    var tg = N.tgl.tenggat(t.tenggat);
    if (status === "done") tg = { teks: t.tenggat ? N.tgl.pendek(t.tenggat) : "Tanpa tenggat", nada: "biasa" };
    return '<span class="tenggat tenggat--' + tg.nada + '">' + ik(tg.nada === "terlambat" ? "triangle-alert" : "calendar") + e(tg.teks) + "</span>";
  }
  N.htmlTenggat = tenggat;

  /* ---------- Layar papan ---------- */
  var papanAktif = null; // { el, pindah }

  N.LAYAR.tugas = function (akar, param) { var idProyek = typeof param === "string" ? param : param && param.id || null;
    var el = ui.bingkai(akar, "lt");
    var saya = N.sesi.saya();
    var fokus = idProyek === "terlambat" || idProyek === "pekan-ini" ? idProyek : "";
    var tabAwal = idProyek === "doing" ? "doing" : "todo";
    var penerimaAwal = (fokus || idProyek === "doing") && saya.peran === "anggota" ? saya.id : "";
    var st = { d: null, tab: tabAwal, sementara: {}, saring: { q: "", proyek: idProyek && N.proyek(idProyek) ? idProyek : "", penerima: penerimaAwal, prioritas: "", fokus: fokus } };

    function statusKini(t) { return st.sementara[t.id] || t.status; }
    function tersaring() {
      var s = st.saring, q = s.q.trim().toLowerCase();
      return st.d.tugas.filter(function (t) {
        if (s.proyek && t.proyek !== s.proyek) return false;
        if (s.penerima && t.penerima !== s.penerima) return false;
        if (s.prioritas && t.prioritas !== s.prioritas) return false;
        if (s.fokus === "terlambat" && (statusKini(t) === "done" || !t.tenggat || N.tgl.selisihHari(t.tenggat) >= 0)) return false;
        if (s.fokus === "pekan-ini" && (statusKini(t) === "done" || !t.tenggat || N.tgl.selisihHari(t.tenggat) < 0 || N.tgl.selisihHari(t.tenggat) > 7)) return false;
        return !q || t.judul.toLowerCase().indexOf(q) > -1 || (t.deskripsi || "").toLowerCase().indexOf(q) > -1;
      });
    }
    function adaSaring() { var s = st.saring; return !!(s.q || s.proyek || s.penerima || s.prioritas || s.fokus); }
    function urut(a, b) {
      var p = { tinggi: 0, sedang: 1, rendah: 2 };
      return (a.tenggat ? new Date(a.tenggat) : 9e15) - (b.tenggat ? new Date(b.tenggat) : 9e15) || p[a.prioritas] - p[b.prioritas];
    }
    function gambarPapan() {
      var papan = N.$("#lt-papan", el), semua = tersaring();
      N.$("#lt-ulang", el).hidden = !adaSaring();
      if (!st.d.tugas.length) {
        papan.innerHTML = N.keadaan({ besar: true, ikon: "square-kanban", judul: "Papan masih kosong", teks: "Belum ada tugas di proyek aktif mana pun. Buat tugas pertama untuk mulai membagi pekerjaan.", aksi: '<button type="button" class="btn btn--utama" data-aksi="tugas-baru">' + ik("plus") + "Buat tugas pertama</button>" });
        return;
      }
      if (!semua.length) {
        papan.innerHTML = N.keadaan({ besar: true, ikon: "list-filter", judul: "Tidak ada tugas yang cocok", teks: "Tidak ada tugas yang sesuai dengan pencarian dan saringan saat ini.", aksi: '<button type="button" class="btn" data-lokal="ulang">' + ik("rotate-ccw") + "Hapus saringan</button>" });
        return;
      }
      var kelompok = {};
      URUT.forEach(function (s) { kelompok[s] = semua.filter(function (t) { return statusKini(t) === s; }).sort(urut); });
      papan.innerHTML =
        '<div class="lt-tab">' + ui.segmen("tab", "Kolom yang ditampilkan", URUT.map(function (s) { return [s, N.labelStatus(s), kelompok[s].length]; }), st.tab).replace(/data-seg="tab" data-nilai="(\w+)"/g, 'data-seg="tab" data-nilai="$1" data-lepas="$1"') + "</div>" +
        '<div class="papan">' + URUT.map(function (s, i) {
          return '<section class="kolom-papan' + (s === st.tab ? " aktif" : "") + '" data-lepas="' + s + '" aria-labelledby="kp-' + s + '">' +
            '<header class="kolom-papan__kepala"><h2 id="kp-' + s + '"><span class="mono">0' + (i + 1) + "</span>" + e(N.labelStatus(s)) + '</h2><span class="mono kolom-papan__n" aria-label="' + kelompok[s].length + ' tugas">' + kelompok[s].length + "</span>" +
            '<button type="button" class="kolom-papan__tambah" data-aksi="tugas-baru" data-status="' + s + '" data-proyek="' + e(st.saring.proyek) + '" aria-label="Buat tugas di kolom ' + e(N.labelStatus(s)) + '">' + ik("plus") + "</button></header>" +
            (kelompok[s].length ? '<ul class="kolom-papan__daftar">' + kelompok[s].map(function (t) { return kartu(t, s); }).join("") + "</ul>" : '<p class="kolom-papan__kosong">Tidak ada tugas di sini.<br>Lepas kartu untuk memindahkannya.</p>') +
            "</section>";
        }).join("") + "</div>";
    }
    function gambar(d) {
      var fokus = document.activeElement && document.activeElement.closest && document.activeElement.closest(".kartu");
      var idFokus = fokus ? fokus.getAttribute("data-id") : null;
      st.d = d;
      if (!N.$("#lt-papan", el)) {
        var buka = d.tugas.filter(function (t) { return t.status !== "done"; });
        el.innerHTML = ui.kepala({
          pita: ["Papan tugas", d.proyek.length + " proyek aktif", N.db.ruangKerja.nama],
          judul: "Tugas", lede: "Seret kartu ke kolom lain untuk mengubah statusnya. Dengan papan ketik: fokus pada judul kartu, lalu tekan Shift + ← atau Shift + →.",
          aksi: '<button type="button" class="btn btn--utama" data-aksi="tugas-baru" data-proyek="' + e(st.saring.proyek) + '">' + ik("plus") + "Buat tugas</button>"
        }) +
        '<div class="bilah-saring" role="search" aria-label="Saring tugas">' + ui.cari("Cari tugas", st.saring.q, "Cari judul atau deskripsi…") +
          ui.pilih("proyek", "Proyek", [["", "Semua proyek"]].concat(d.proyek.map(function (p) { return [p.id, p.nama]; })), st.saring.proyek) +
          ui.pilih("penerima", "Penerima", [["", "Semua orang"], [saya.id, "Saya (" + saya.panggilan + ")"]].concat(d.pengguna.filter(function (u) { return u.id !== saya.id; }).map(function (u) { return [u.id, u.nama]; })), st.saring.penerima) +
          ui.pilih("prioritas", "Prioritas", [["", "Semua prioritas"]].concat(N.db.prioritas.slice().reverse().map(function (p) { return [p.id, p.label]; })), st.saring.prioritas) +
          '<button type="button" class="btn btn--tenang btn--kecil" id="lt-ulang" data-lokal="ulang" hidden>' + ik("rotate-ccw") + "Hapus saringan</button></div>" +
        '<p class="mono lt-ringkas" id="lt-ringkas"></p><div id="lt-papan"></div>';
      }
      gambarPapan();
      ringkas();
      if (idFokus) { var k = N.$('.kartu[data-id="' + idFokus + '"] .kartu__judul', el); if (k) k.focus(); }
    }
    function ringkas() {
      var semua = tersaring(), buka = semua.filter(function (t) { return statusKini(t) !== "done"; });
      var telat = buka.filter(function (t) { return t.tenggat && N.tgl.selisihHari(t.tenggat) < 0; }).length;
      var labelFokus = st.saring.fokus === "terlambat" ? " · Saringan: Terlambat" : st.saring.fokus === "pekan-ini" ? " · Saringan: Tenggat pekan ini" : "";
      N.$("#lt-ringkas", el).textContent = semua.length + " tugas ditampilkan · " + buka.length + " terbuka" + (telat ? " · " + telat + " terlambat" : "") + labelFokus;
    }
    function pindah(id, status, fokus) {
      var t = N.tugas(id);
      if (!t || statusKini(t) === status) return;
      var lama = t.status;
      st.sementara[id] = status; // optimistis: kartu langsung pindah
      st.tab = status;
      gambarPapan(); ringkas();
      if (fokus) { var k = N.$('.kartu[data-id="' + id + '"] .kartu__judul', el); if (k) k.focus(); }
      N.api.ubahStatusTugas(id, status).then(function () {
        delete st.sementara[id];
        N.cangkang.tandai("tugas");
        N.toast("“" + t.judul + "” dipindahkan ke " + N.labelStatus(status) + ".", { labelAksi: "Urungkan", aksi: function () { pindah(id, lama); } });
      }).catch(function (err) {
        delete st.sementara[id];
        st.tab = lama;
        if (document.contains(el)) { gambarPapan(); ringkas(); }
        N.toast("Gagal memindahkan “" + t.judul + "”. Kartu dikembalikan ke " + N.labelStatus(lama) + ".", { galat: true });
        if (err instanceof Error) setTimeout(function () { throw err; });
      });
    }

    el.addEventListener("input", function (ev) {
      var k = ev.target.getAttribute("data-saring");
      if (!k) return;
      st.saring[k] = ev.target.value;
      gambarPapan(); ringkas();
    });
    el.addEventListener("click", function (ev) {
      if (baruSeret) { ev.stopPropagation(); ev.preventDefault(); return; }
      var seg = ev.target.closest('[data-seg="tab"]');
      if (seg) { st.tab = seg.getAttribute("data-nilai"); gambarPapan(); N.$('[data-seg="tab"][data-nilai="' + st.tab + '"]', el).focus(); return; }
      var b = ev.target.closest("[data-lokal]");
      if (!b) return;
      if (b.getAttribute("data-lokal") === "pindah") { N.cangkang.tutupPop(); pindah(b.getAttribute("data-id"), b.getAttribute("data-status"), true); }
      if (b.getAttribute("data-lokal") === "ulang") {
        st.saring = { q: "", proyek: "", penerima: "", prioritas: "", fokus: "" };
        N.$$("[data-saring]", el).forEach(function (x) { x.value = ""; });
        gambarPapan(); ringkas();
        N.$('[data-saring="q"]', el).focus();
      }
    }, true);
    el.addEventListener("keydown", function (ev) {
      var k = ev.target.closest(".kartu");
      if (!k || !ev.shiftKey || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight")) return;
      ev.preventDefault();
      var i = URUT.indexOf(k.getAttribute("data-status")) + (ev.key === "ArrowRight" ? 1 : -1);
      if (URUT[i]) pindah(k.getAttribute("data-id"), URUT[i], true);
    });

    papanAktif = { el: el, pindah: pindah };
    ui.muat(el, {
      nama: "papan tugas", api: N.api.tugas.daftar, gambar: gambar,
      kerangka: '<div class="kb"><div class="kerangka" style="height:14px;width:min(260px,60%)"></div><div class="kerangka" style="height:52px;width:min(260px,60%)"></div><div class="kerangka" style="height:48px"></div><div class="papan papan--kerangka">' +
        [3, 4, 2].map(function (n) { var s = ""; for (var i = 0; i < n; i++) s += '<div class="kerangka" style="height:118px"></div>'; return '<div class="kb-kol">' + s + "</div>"; }).join("") + "</div></div>"
    });
  };

  /* ---------- Seret dan lepas dengan penunjuk (tetikus, pena, sentuh) ---------- */
  var seret = null, baruSeret = false;
  function batal() {
    if (!seret) return;
    clearTimeout(seret.timer);
    if (seret.hantu) seret.hantu.remove();
    seret.kartu.classList.remove("kartu--terseret");
    document.body.classList.remove("menyeret");
    N.$$(".lepas-di-sini").forEach(function (x) { x.classList.remove("lepas-di-sini"); });
    seret = null;
  }
  function mulai() {
    var r = seret.kartu.getBoundingClientRect(), h = seret.kartu.cloneNode(true);
    seret.aktif = true;
    seret.dx = seret.x - r.left; seret.dy = seret.y - r.top;
    h.className = "kartu kartu--hantu";
    h.style.width = r.width + "px";
    N.$$("[id]", h).forEach(function (x) { x.removeAttribute("id"); });
    document.body.appendChild(h);
    seret.hantu = h;
    seret.kartu.classList.add("kartu--terseret");
    document.body.classList.add("menyeret");
    N.cangkang.tutupPop();
    gerak(seret.x, seret.y);
  }
  function gerak(x, y) {
    seret.hantu.style.transform = "translate(" + (x - seret.dx) + "px," + (y - seret.dy) + "px) rotate(1.5deg)";
    var di = document.elementFromPoint(x, y), sasaran = di && di.closest("[data-lepas]");
    N.$$(".lepas-di-sini").forEach(function (z) { if (z !== sasaran) z.classList.remove("lepas-di-sini"); });
    seret.sasaran = sasaran ? sasaran.getAttribute("data-lepas") : null;
    if (sasaran && seret.sasaran !== seret.asal) sasaran.classList.add("lepas-di-sini");
  }
  document.addEventListener("pointerdown", function (ev) {
    if (!papanAktif || !document.contains(papanAktif.el) || ev.button) return;
    var k = ev.target.closest(".kartu");
    if (!k || !papanAktif.el.contains(k) || ev.target.closest(".pop-wadah")) return;
    batal();
    seret = { kartu: k, id: k.getAttribute("data-id"), asal: k.getAttribute("data-status"), x: ev.clientX, y: ev.clientY, aktif: false, sentuh: ev.pointerType === "touch" };
    if (seret.sentuh) seret.timer = setTimeout(function () { if (seret && !seret.aktif) mulai(); }, 320); // tahan untuk menyeret, geser biasa tetap menggulir
  });
  document.addEventListener("pointermove", function (ev) {
    if (!seret) return;
    if (!seret.aktif) {
      var jauh = Math.abs(ev.clientX - seret.x) + Math.abs(ev.clientY - seret.y);
      if (seret.sentuh) { if (jauh > 12) batal(); return; }
      if (jauh < 7) return;
      mulai();
    }
    gerak(ev.clientX, ev.clientY);
  });
  document.addEventListener("pointerup", function () {
    if (!seret) return;
    var s = seret, aktif = s.aktif;
    batal();
    if (!aktif) return;
    baruSeret = true; setTimeout(function () { baruSeret = false; }, 0);
    if (s.sasaran && s.sasaran !== s.asal && papanAktif) papanAktif.pindah(s.id, s.sasaran);
  });
  document.addEventListener("pointercancel", batal);
  document.addEventListener("touchmove", function (ev) { if (seret && seret.aktif) ev.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", function (ev) { if (seret) ev.preventDefault(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && seret) batal(); });
})();
