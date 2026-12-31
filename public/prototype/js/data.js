/* Niskala — seluruh data tiruan prototipe ada di berkas ini.
   Semua nama, alamat surel, dan proyek adalah fiktif.
   Tanggal ditulis sebagai selisih hari dari "hari ini" agar prototipe selalu terasa hidup. */
(function () {
  "use strict";

  // hari(-2, "09:30") → ISO untuk dua hari lalu pukul 09.30 waktu setempat.
  function hari(selisih, jam) {
    var d = new Date();
    var bagian = (jam || "17:00").split(":");
    d.setDate(d.getDate() + selisih);
    d.setHours(Number(bagian[0]), Number(bagian[1]), 0, 0);
    return d.toISOString();
  }
  // menitLalu(25) → ISO untuk 25 menit yang lalu.
  function menitLalu(n) {
    return new Date(Date.now() - n * 60000).toISOString();
  }

  window.NISKALA_DATA = {
    ruangKerja: { nama: "Studio Lentera", kota: "Bandung", sektor: "Studio produk digital" },

    // Kata sandi demo hanya ada di sini dan tidak pernah disimpan di peramban.
    sandiDemo: "lentera2026",

    peran: {
      admin: "Admin",
      pm: "Manajer Proyek",
      anggota: "Anggota Tim"
    },

    pengguna: [
      { id: "u1", nama: "Laras Wibisono", panggilan: "Laras", email: "laras@lentera.studio", peran: "admin", jabatan: "Kepala Operasional", warna: "#f2c4a8", status: "Daring", bio: "Menjaga agar studio berjalan rapi: kontrak, jadwal, dan orang-orangnya.", telepon: "0812-5550-101", lokasi: "Bandung", bergabung: hari(-1460, "09:00") },
      { id: "u2", nama: "Bima Prasetyo", panggilan: "Bima", email: "bima@lentera.studio", peran: "pm", jabatan: "Manajer Proyek", warna: "#bcd9c4", status: "Daring", bio: "Menjembatani klien dan tim. Suka papan tugas yang bersih dan rapat yang singkat.", telepon: "0812-5550-102", lokasi: "Bandung", bergabung: hari(-1100, "09:00") },
      { id: "u3", nama: "Sekar Ayuningtyas", panggilan: "Sekar", email: "sekar@lentera.studio", peran: "anggota", jabatan: "Desainer Produk", warna: "#d9c9f0", status: "Daring", bio: "Merancang alur dan antarmuka. Percaya bahwa detail kecil menentukan rasa sebuah produk.", telepon: "0812-5550-103", lokasi: "Bandung", bergabung: hari(-820, "09:00") },
      { id: "u4", nama: "Dimas Hutagalung", panggilan: "Dimas", email: "dimas@lentera.studio", peran: "anggota", jabatan: "Pengembang Frontend", warna: "#bcd6ee", status: "Sedang fokus", bio: "Membangun antarmuka yang cepat dan mudah diakses. Penggemar kopi tubruk.", telepon: "0812-5550-104", lokasi: "Cimahi", bergabung: hari(-640, "09:00") },
      { id: "u5", nama: "Nadia Rahmawati", panggilan: "Nadia", email: "nadia@lentera.studio", peran: "anggota", jabatan: "Penulis UX", warna: "#f3dc9a", status: "Daring", bio: "Menulis kata-kata kecil di antarmuka supaya terasa manusiawi.", telepon: "0812-5550-105", lokasi: "Yogyakarta", bergabung: hari(-510, "09:00") },
      { id: "u6", nama: "Yoga Saputra", panggilan: "Yoga", email: "yoga@lentera.studio", peran: "anggota", jabatan: "Pengembang Backend", warna: "#c7e3df", status: "Luring", bio: "Mengurus basis data, API, dan semua yang tidak terlihat pengguna.", telepon: "", lokasi: "Bandung", bergabung: hari(-400, "09:00") },
      { id: "u7", nama: "Citra Maharani", panggilan: "Citra", email: "citra@lentera.studio", peran: "pm", jabatan: "Manajer Proyek", warna: "#f0c2cf", status: "Cuti", bio: "Memimpin proyek kampanye dan portal. Sedang cuti sampai pekan depan.", telepon: "0812-5550-107", lokasi: "Jakarta", bergabung: hari(-930, "09:00") },
      { id: "u8", nama: "Fajar Nugroho", panggilan: "Fajar", email: "fajar@lentera.studio", peran: "anggota", jabatan: "Penguji Kualitas", warna: "#d8dcc0", status: "Daring", bio: "", telepon: "", lokasi: "Bandung", bergabung: hari(-5, "09:00") }
    ],

    // Akun yang ditawarkan di layar Masuk.
    akunDemo: ["u3", "u2", "u1"],

    statusTugas: [
      { id: "todo", label: "Akan Dikerjakan" },
      { id: "doing", label: "Sedang Dikerjakan" },
      { id: "done", label: "Selesai" }
    ],

    prioritas: [
      { id: "rendah", label: "Rendah" },
      { id: "sedang", label: "Sedang" },
      { id: "tinggi", label: "Tinggi" }
    ],

    proyek: [
      { id: "p1", nama: "Aplikasi Kasir Kopi Senja", klien: "Kopi Senja", deskripsi: "Aplikasi kasir tablet untuk 12 gerai kopi, lengkap dengan pembayaran QRIS dan laporan harian.", status: "aktif", pemilik: "u2", anggota: ["u2", "u3", "u4", "u6", "u8"], tenggat: hari(18), diperbarui: menitLalu(42) },
      { id: "p2", nama: "Situs Batik Sekar Jagad", klien: "Batik Sekar Jagad", deskripsi: "Toko daring dan katalog cerita motif untuk pengrajin batik tulis di Pekalongan.", status: "aktif", pemilik: "u2", anggota: ["u2", "u3", "u5", "u4"], tenggat: hari(6), diperbarui: menitLalu(190) },
      { id: "p3", nama: "Portal Koperasi Tani Makmur", klien: "Koperasi Tani Makmur", deskripsi: "Portal anggota untuk simpan pinjam, jadwal panen, dan pengumuman koperasi.", status: "aktif", pemilik: "u7", anggota: ["u7", "u6", "u5", "u8", "u3"], tenggat: hari(34), diperbarui: hari(-1, "16:20") },
      { id: "p4", nama: "Kampanye Ramadan Rempah Nusantara", klien: "Toko Rempah Nusantara", deskripsi: "Halaman kampanye, paket hampers, dan materi media sosial untuk musim Ramadan.", status: "aktif", pemilik: "u7", anggota: ["u7", "u5", "u3"], tenggat: hari(11), diperbarui: hari(-2, "11:05") },
      { id: "p5", nama: "Dasbor Logistik Angkut Cepat", klien: "Angkut Cepat", deskripsi: "Dasbor pelacakan armada dan pengiriman antarkota. Sudah diserahterimakan.", status: "arsip", pemilik: "u2", anggota: ["u2", "u4", "u6"], tenggat: hari(-21), diperbarui: hari(-20, "15:00") }
    ],

    tugas: [
      { id: "t1", judul: "Rancang alur pembayaran QRIS", deskripsi: "Petakan langkah dari keranjang sampai struk, termasuk keadaan gagal bayar dan pembayaran sebagian.", status: "doing", penerima: "u3", prioritas: "tinggi", tenggat: hari(0, "17:00"), proyek: "p1" },
      { id: "t2", judul: "Uji cetak struk pada printer termal 58 mm", deskripsi: "Pastikan logo, daftar pesanan, dan kode QR tercetak rapi pada dua merek printer gerai.", status: "todo", penerima: "u8", prioritas: "sedang", tenggat: hari(3), proyek: "p1" },
      { id: "t3", judul: "Bangun komponen keranjang pesanan", deskripsi: "Komponen keranjang dengan ubah jumlah, catatan barista, dan diskon anggota.", status: "doing", penerima: "u4", prioritas: "tinggi", tenggat: hari(-1), proyek: "p1" },
      { id: "t4", judul: "Siapkan titik akhir laporan penjualan harian", deskripsi: "Rekap penjualan per gerai, per kasir, dan per metode bayar.", status: "todo", penerima: "u6", prioritas: "sedang", tenggat: hari(5), proyek: "p1" },
      { id: "t5", judul: "Wawancara tiga barista Kopi Senja", deskripsi: "Gali kebiasaan saat jam sibuk dan kendala mesin kasir lama.", status: "done", penerima: "u3", prioritas: "sedang", tenggat: hari(-6), proyek: "p1" },
      { id: "t6", judul: "Sketsa layar ringkasan sif kasir", deskripsi: "", status: "todo", penerima: "u3", prioritas: "rendah", tenggat: null, proyek: "p1" },

      { id: "t7", judul: "Perbaiki galeri motif di layar ponsel", deskripsi: "Gambar terpotong pada lebar 360 px dan tombol perbesar tertutup keterangan.", status: "todo", penerima: "u3", prioritas: "tinggi", tenggat: hari(-2), proyek: "p2" },
      { id: "t8", judul: "Tulis cerita motif Sekar Jagad dan Mega Mendung", deskripsi: "Dua cerita pendek, masing-masing sekitar 150 kata, dengan nada hangat dan tidak menggurui.", status: "doing", penerima: "u5", prioritas: "sedang", tenggat: hari(1), proyek: "p2" },
      { id: "t9", judul: "Integrasi ongkos kirim JNE dan SiCepat", deskripsi: "Tampilkan pilihan layanan dan perkiraan tiba di halaman pembayaran.", status: "todo", penerima: "u4", prioritas: "sedang", tenggat: hari(4), proyek: "p2" },
      { id: "t10", judul: "Tinjau foto produk dari pengrajin", deskripsi: "Pilih 40 foto terbaik dan tandai yang perlu difoto ulang.", status: "doing", penerima: "u3", prioritas: "sedang", tenggat: hari(2), proyek: "p2" },
      { id: "t11", judul: "Susun peta situs dan navigasi utama", deskripsi: "", status: "done", penerima: "u5", prioritas: "rendah", tenggat: hari(-9), proyek: "p2" },
      { id: "t12", judul: "Rapat serah terima desain dengan klien", deskripsi: "Presentasi daring 45 menit bersama Ibu Ratna dari Batik Sekar Jagad.", status: "todo", penerima: "u2", prioritas: "tinggi", tenggat: hari(1, "10:00"), proyek: "p2" },

      { id: "t13", judul: "Rancang formulir pengajuan pinjaman", deskripsi: "Formulir bertahap yang mudah diisi anggota berusia lanjut, dengan huruf besar dan bantuan per kolom.", status: "todo", penerima: "u3", prioritas: "sedang", tenggat: hari(7), proyek: "p3" },
      { id: "t14", judul: "Skema basis data simpanan anggota", deskripsi: "Simpanan pokok, wajib, dan sukarela beserta riwayat mutasinya.", status: "doing", penerima: "u6", prioritas: "tinggi", tenggat: hari(2), proyek: "p3" },
      { id: "t15", judul: "Uji keterbacaan teks pengumuman", deskripsi: "Uji dengan lima anggota koperasi di Desa Cibodas.", status: "todo", penerima: "u8", prioritas: "rendah", tenggat: hari(12), proyek: "p3" },
      { id: "t16", judul: "Glosarium istilah koperasi untuk antarmuka", deskripsi: "", status: "done", penerima: "u5", prioritas: "rendah", tenggat: hari(-4), proyek: "p3" },

      { id: "t17", judul: "Naskah halaman kampanye hampers Lebaran", deskripsi: "Judul, tiga paragraf manfaat, dan ajakan pesan sebelum H-10.", status: "doing", penerima: "u5", prioritas: "tinggi", tenggat: hari(0, "15:00"), proyek: "p4" },
      { id: "t18", judul: "Ilustrasi rempah untuk kepala halaman", deskripsi: "Kayu manis, cengkih, pala, dan kapulaga dengan gaya cukil kayu.", status: "todo", penerima: "u3", prioritas: "sedang", tenggat: hari(5), proyek: "p4" },
      { id: "t19", judul: "Kalender unggahan media sosial empat pekan", deskripsi: "", status: "todo", penerima: "u7", prioritas: "sedang", tenggat: hari(9), proyek: "p4" },
      { id: "t20", judul: "Riset kata kunci hampers dan parsel", deskripsi: "", status: "done", penerima: "u5", prioritas: "rendah", tenggat: hari(-7), proyek: "p4" },

      { id: "t21", judul: "Serah terima dokumentasi armada", deskripsi: "", status: "done", penerima: "u4", prioritas: "sedang", tenggat: hari(-22), proyek: "p5" },
      { id: "t22", judul: "Tutup akses lingkungan uji", deskripsi: "", status: "done", penerima: "u6", prioritas: "rendah", tenggat: hari(-21), proyek: "p5" }
    ],

    aktivitas: [
      { id: "a1", aktor: "u4", kata: "memindahkan", objek: "Bangun komponen keranjang pesanan", keterangan: "ke Sedang Dikerjakan", jenis: "tugas", proyek: "p1", waktu: menitLalu(18), tujuan: "#/tugas" },
      { id: "a2", aktor: "u5", kata: "mengomentari", objek: "Tulis cerita motif Sekar Jagad dan Mega Mendung", keterangan: "“Draf pertama sudah di Pustaka, mohon dicek nadanya.”", jenis: "komentar", proyek: "p2", waktu: menitLalu(47), tujuan: "#/tugas" },
      { id: "a3", aktor: "u2", kata: "menjadwalkan", objek: "Rapat serah terima desain dengan klien", keterangan: "untuk besok pukul 10.00", jenis: "tugas", proyek: "p2", waktu: menitLalu(95), tujuan: "#/tugas" },
      { id: "a4", aktor: "u3", kata: "mengunggah", objek: "alur-pembayaran-qris-v3.fig", keterangan: "ke Pustaka", jenis: "berkas", proyek: "p1", waktu: menitLalu(160), tujuan: "#/pustaka" },
      { id: "a5", aktor: "u6", kata: "menyelesaikan", objek: "Tutup akses lingkungan uji", keterangan: "", jenis: "selesai", proyek: "p5", waktu: hari(-1, "16:40"), tujuan: "#/tugas" },
      { id: "a6", aktor: "u7", kata: "menambahkan", objek: "Sekar Ayuningtyas", keterangan: "ke proyek Kampanye Ramadan Rempah Nusantara", jenis: "proyek", proyek: "p4", waktu: hari(-1, "13:10"), tujuan: "#/proyek/p4" },
      { id: "a7", aktor: "u8", kata: "melaporkan", objek: "Perbaiki galeri motif di layar ponsel", keterangan: "dengan prioritas Tinggi", jenis: "tugas", proyek: "p2", waktu: hari(-1, "09:25"), tujuan: "#/tugas" },
      { id: "a8", aktor: "u6", kata: "mengunggah", objek: "skema-simpanan-anggota.pdf", keterangan: "ke Pustaka", jenis: "berkas", proyek: "p3", waktu: hari(-2, "15:45"), tujuan: "#/pustaka" },
      { id: "a9", aktor: "u5", kata: "menyelesaikan", objek: "Glosarium istilah koperasi untuk antarmuka", keterangan: "", jenis: "selesai", proyek: "p3", waktu: hari(-3, "11:30"), tujuan: "#/tugas" },
      { id: "a10", aktor: "u1", kata: "mengundang", objek: "Fajar Nugroho", keterangan: "ke ruang kerja Studio Lentera", jenis: "proyek", proyek: null, waktu: hari(-5, "10:00"), tujuan: "#/tim/u8" }
    ],

    warta: [
      { id: "w1", judul: "Dimas menyebut Anda di obrolan Kasir Kopi Senja", pesan: "“@Sekar, apakah diskon anggota tampil sebelum atau sesudah pajak?”", jenis: "sebutan", dibaca: false, waktu: menitLalu(12), tujuan: "#/obrolan/c1", untuk: ["u3"] },
      { id: "w2", judul: "Tenggat hari ini: Rancang alur pembayaran QRIS", pesan: "Jatuh tempo pukul 17.00.", jenis: "tenggat", dibaca: false, waktu: hari(0, "08:00"), tujuan: "#/tugas", untuk: ["u3"] },
      { id: "w3", judul: "Tugas terlambat: Perbaiki galeri motif di layar ponsel", pesan: "Terlambat dua hari.", jenis: "tenggat", dibaca: false, waktu: hari(-1, "08:00"), tujuan: "#/tugas", untuk: ["u3", "u2"] },
      { id: "w4", judul: "Citra menambahkan Anda ke Kampanye Ramadan Rempah Nusantara", pesan: "", jenis: "proyek", dibaca: true, waktu: hari(-1, "13:10"), tujuan: "#/proyek/p4", untuk: ["u3"] },
      { id: "w5", judul: "Tugas terlambat: Bangun komponen keranjang pesanan", pesan: "Ditugaskan kepada Dimas Hutagalung.", jenis: "tenggat", dibaca: false, waktu: hari(0, "08:00"), tujuan: "#/tugas", untuk: ["u2", "u1"] },
      { id: "w6", judul: "Nadia meminta tinjauan naskah cerita motif", pesan: "Draf pertama sudah ada di Pustaka.", jenis: "tinjauan", dibaca: false, waktu: menitLalu(47), tujuan: "#/pustaka", untuk: ["u2"] },
      { id: "w7", judul: "Fajar Nugroho bergabung dengan Studio Lentera", pesan: "", jenis: "tim", dibaca: true, waktu: hari(-5, "10:05"), tujuan: "#/tim/u8", untuk: ["u1", "u2", "u3"] },
      { id: "w8", judul: "Dua anggota belum melengkapi profil", pesan: "Yoga Saputra dan Fajar Nugroho.", jenis: "tim", dibaca: false, waktu: hari(-1, "09:00"), tujuan: "#/tim", untuk: ["u1"] }
    ],

    // belumDibaca: jumlah pesan belum dibaca per pengguna. Judul obrolan pribadi diambil dari lawan bicara.
    percakapan: [
      { id: "c1", jenis: "grup", judul: "Kasir Kopi Senja", anggota: ["u2", "u3", "u4", "u6", "u8"], belumDibaca: { u3: 3, u2: 3 } },
      { id: "c2", jenis: "pribadi", judul: "", anggota: ["u3", "u5"], belumDibaca: { u3: 1 } },
      { id: "c3", jenis: "grup", judul: "Seluruh Studio", anggota: ["u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8"], belumDibaca: { u1: 0 } },
      { id: "c4", jenis: "pribadi", judul: "", anggota: ["u3", "u2"], belumDibaca: {} },
      { id: "c5", jenis: "grup", judul: "Batik Sekar Jagad", anggota: ["u2", "u3", "u4", "u5"], belumDibaca: { u2: 2 } },
      { id: "c6", jenis: "pribadi", judul: "", anggota: ["u1", "u2"], belumDibaca: { u1: 1 } },
      { id: "c7", jenis: "pribadi", judul: "", anggota: ["u1", "u7"], belumDibaca: {} }
    ],

    pesan: [
      { id: "m1", obrolan: "c1", dari: "u2", teks: "Pagi semua. Hari ini fokus kita alur QRIS dan keranjang, ya.", waktu: hari(0, "08:40") },
      { id: "m2", obrolan: "c1", dari: "u3", teks: "Siap. Alur QRIS versi 3 sudah kuunggah ke Pustaka, tinggal keadaan gagal bayar.", waktu: hari(0, "08:52") },
      { id: "m3", obrolan: "c1", dari: "u6", teks: "Titik akhir laporan harian baru bisa kumulai lusa, setelah skema simpanan beres.", waktu: hari(0, "09:05") },
      { id: "m4", obrolan: "c1", dari: "u8", teks: "Printer 58 mm dari gerai Dago sudah sampai di kantor. Besok kuuji cetak struknya.", waktu: menitLalu(64) },
      { id: "m5", obrolan: "c1", dari: "u4", teks: "@Sekar, diskon anggota tampil sebelum atau sesudah pajak?", waktu: menitLalu(12) },
      { id: "m6", obrolan: "c1", dari: "u4", teks: "Keranjang sudah bisa ubah jumlah, tinggal diskon.", waktu: menitLalu(9) },

      { id: "m7", obrolan: "c2", dari: "u3", teks: "Nad, cerita motif Mega Mendung sudah sampai mana?", waktu: menitLalu(75) },
      { id: "m8", obrolan: "c2", dari: "u5", teks: "Draf pertama sudah di Pustaka. Nadanya masih agak kaku di paragraf dua.", waktu: menitLalu(60) },
      { id: "m9", obrolan: "c2", dari: "u3", teks: "Oke, kubaca sambil pilih foto produknya.", waktu: menitLalu(55) },
      { id: "m10", obrolan: "c2", dari: "u5", teks: "Sip, nanti kukirim draf keduanya sebelum makan siang.", waktu: menitLalu(51) },

      { id: "m11", obrolan: "c3", dari: "u1", teks: "Selamat datang, Fajar! Semoga betah di Lentera.", waktu: hari(-5, "10:10") },
      { id: "m12", obrolan: "c3", dari: "u8", teks: "Terima kasih, Mbak Laras. Mohon bimbingannya, semua.", waktu: hari(-5, "10:14") },
      { id: "m13", obrolan: "c3", dari: "u7", teks: "Aku cuti sampai pekan depan. Urusan Rempah Nusantara sementara lewat Nadia.", waktu: hari(-2, "09:00") },
      { id: "m14", obrolan: "c3", dari: "u1", teks: "Jumat ini makan siang bersama di Dago, ya.", waktu: hari(-1, "14:30") },

      { id: "m15", obrolan: "c4", dari: "u2", teks: "Kar, galeri motif di ponsel masih terpotong. Bisa diprioritaskan?", waktu: hari(-1, "16:48") },
      { id: "m16", obrolan: "c4", dari: "u3", teks: "Bisa, kukerjakan setelah alur QRIS selesai sore ini.", waktu: hari(-1, "17:02") },
      { id: "m17", obrolan: "c4", dari: "u2", teks: "Besok ikut rapat klien pukul 10?", waktu: hari(-1, "17:12") },

      { id: "m18", obrolan: "c5", dari: "u5", teks: "Peta situs sudah final. Tiga menu utama: Katalog, Cerita Motif, Pengrajin.", waktu: hari(-2, "13:20") },
      { id: "m19", obrolan: "c5", dari: "u4", teks: "Ongkos kirim JNE sudah tersambung di lingkungan uji. SiCepat menyusul.", waktu: menitLalu(140) },
      { id: "m20", obrolan: "c5", dari: "u5", teks: "Mas Bima, mohon tinjau draf cerita motif sebelum rapat besok.", waktu: menitLalu(47) },

      { id: "m21", obrolan: "c6", dari: "u2", teks: "Mbak, kontrak tambahan Kopi Senja untuk dua gerai baru sudah bisa disiapkan?", waktu: hari(-1, "11:30") },
      { id: "m22", obrolan: "c6", dari: "u1", teks: "Sudah kukirim ke bagian hukum mereka kemarin.", waktu: hari(-1, "13:05") },
      { id: "m23", obrolan: "c6", dari: "u2", teks: "Terima kasih. Satu lagi: Dimas terlambat di keranjang, mungkin perlu bantuan.", waktu: menitLalu(33) },

      { id: "m24", obrolan: "c7", dari: "u7", teks: "Laras, aku cuti mulai lusa. Serah terima sudah kutulis di Pustaka.", waktu: hari(-3, "15:40") },
      { id: "m25", obrolan: "c7", dari: "u1", teks: "Baik, selamat beristirahat.", waktu: hari(-3, "15:52") }
    ],

    berkas: [
      { id: "f1", nama: "alur-pembayaran-qris-v3.fig", tipe: "Figma", ukuran: 4820000, pemilik: "u3", diunggah: menitLalu(160), proyek: "p1" },
      { id: "f2", nama: "cerita-motif-draf-1.docx", tipe: "Dokumen", ukuran: 86000, pemilik: "u5", diunggah: menitLalu(50), proyek: "p2" },
      { id: "f3", nama: "skema-simpanan-anggota.pdf", tipe: "PDF", ukuran: 1240000, pemilik: "u6", diunggah: hari(-2, "15:45"), proyek: "p3" },
      { id: "f4", nama: "foto-produk-pilihan.zip", tipe: "Arsip", ukuran: 182000000, pemilik: "u3", diunggah: hari(-3, "10:20"), proyek: "p2" },
      { id: "f5", nama: "notulen-rapat-kopi-senja.pdf", tipe: "PDF", ukuran: 312000, pemilik: "u2", diunggah: hari(-4, "16:00"), proyek: "p1" },
      { id: "f6", nama: "panduan-merek-studio-lentera.pdf", tipe: "PDF", ukuran: 9800000, pemilik: "u1", diunggah: hari(-30, "09:00"), proyek: null },
      { id: "f7", nama: "sketsa-keranjang-pesanan.png", tipe: "Gambar", ukuran: 2140000, pemilik: "u3", diunggah: hari(-1, "11:15"), proyek: "p1" },
      { id: "f8", nama: "naskah-hampers-lebaran.docx", tipe: "Dokumen", ukuran: 64000, pemilik: "u5", diunggah: hari(-1, "15:30"), proyek: "p4" },
      { id: "f9", nama: "ilustrasi-rempah-sketsa.png", tipe: "Gambar", ukuran: 3560000, pemilik: "u3", diunggah: hari(-2, "09:40"), proyek: "p4" },
      { id: "f10", nama: "glosarium-koperasi.docx", tipe: "Dokumen", ukuran: 41000, pemilik: "u5", diunggah: hari(-4, "11:30"), proyek: "p3" },
      { id: "f11", nama: "rekap-uji-printer-termal.xlsx", tipe: "Lembar kerja", ukuran: 118000, pemilik: "u8", diunggah: hari(-6, "14:05"), proyek: "p1" },
      { id: "f12", nama: "templat-notulen-rapat.docx", tipe: "Dokumen", ukuran: 28000, pemilik: "u1", diunggah: hari(-45, "10:00"), proyek: null }
    ],

    tipeBerkas: ["Dokumen", "PDF", "Gambar", "Figma", "Lembar kerja", "Arsip"],

    // Jenis warta dan nilai awal preferensi pemberitahuan.
    jenisWarta: [
      { id: "sebutan", label: "Sebutan", ket: "Saat seseorang menyebut nama Anda", ikon: "at-sign", aktif: true },
      { id: "tenggat", label: "Tenggat", ket: "Tugas yang jatuh tempo atau terlambat", ikon: "clock", aktif: true },
      { id: "tinjauan", label: "Tinjauan", ket: "Permintaan untuk meninjau pekerjaan", ikon: "eye", aktif: true },
      { id: "proyek", label: "Proyek", ket: "Anda ditambahkan ke proyek atau proyek berubah", ikon: "folder-kanban", aktif: true },
      { id: "tim", label: "Tim", ket: "Anggota baru dan kabar ruang kerja", ikon: "users", aktif: false }
    ],

    warnaAvatar: ["#f2c4a8", "#bcd9c4", "#d9c9f0", "#bcd6ee", "#f3dc9a", "#c7e3df", "#f0c2cf", "#d8dcc0"]
  };
})();
