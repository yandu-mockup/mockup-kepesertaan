/* ===========================================================================
   data.js — SEMUA DATA CONTOH PROTOTIPE
   ---------------------------------------------------------------------------
   File ini sengaja dipisah supaya mudah diubah tanpa menyentuh logika aplikasi.
   Aman untuk diedit sendiri. Aturan singkat:
     - Teks selalu diapit tanda kutip "..."
     - Angka TANPA titik/koma  →  benar: 1250000000   salah: 1.250.000.000
     - Tiap baris data dipisah koma, baris terakhir boleh tanpa koma
     - Jangan hapus tanda kurung [ ] { } yang membungkusnya
   Setelah diedit: simpan file, lalu refresh browser (Ctrl+R / Cmd+R).
   =========================================================================== */


/* ---------------------------------------------------------------------------
   1. DAFTAR KOLOM DATA PESERTA
   Dipakai bersama oleh alur Kolektif: tabel List Kotor, form Revisi,
   tabel Preview & Simpan, dan tabel batch di Verifikasi Kolektif.
   (Pendaftaran Perorangan punya daftar kolomnya sendiri di app.js.)
   Format: ["kunci_data", "JUDUL KOLOM YANG TAMPIL"]
   Menambah kolom di sini otomatis menambahkannya di semua tampilan tersebut.
   --------------------------------------------------------------------------- */
const FIELDS = [
  ["nrp",        "NRP/NIP"],
  ["nama",       "NAMA"],
  ["sts",        "STS PERSONIL"],
  ["unor",       "UNOR"],
  ["angkatan",   "ANGKATAN"],
  ["pangkat",    "PANGKAT"],
  ["kdPangkat",  "KODE PANGKAT"],
  ["noSkep",     "NO SKEP"],
  ["tglSkep",    "TGL SKEP"],
  ["tmtSkep",    "TMT SKEP"],
  ["kesatuan",   "KESATUAN"],
  ["kdKesatuan", "KODE KESATUAN"],
  ["kdKancab",   "KODE KANCAB"],
  ["jnsKel",     "JNS KEL"],
  ["tmpLahir",   "TEMPAT LAHIR"],
  ["tglLahir",   "TGL LAHIR"],
  ["alamat",     "ALAMAT"],
  ["kelurahan",  "KELURAHAN"],
  ["kecamatan",  "KECAMATAN"],
  ["kota",       "KOTA"],
  ["propinsi",   "PROPINSI"],
  ["noHp",       "NO HP"],
  ["email",      "EMAIL"],
  ["nik",        "NIK"],
  ["npwp",       "NPWP"]
];

/* Field yang wajib diisi (ditandai bintang merah + divalidasi saat simpan) */
const FIELD_WAJIB = ["nrp", "nama", "nik"];

/* Field yang ditampilkan lebih lebar (2 kolom) di form */
const FIELD_LEBAR = ["alamat", "kesatuan", "email"];


/* ---------------------------------------------------------------------------
   2. DATA LIST KOTOR — baris yang gagal validasi saat upload batch
   Kunci "_err" menandai field bermasalah beserta pesan errornya — pesan ini
   yang dipakai untuk mengelompokkan baris di tabel "Rekap List Kotor".
   Contoh menambah error lain:  _err: { nik: "NIK harus 16 digit" }
   Kalau baris tidak punya error, hapus saja seluruh baris "_err".

   Untuk memudahkan bikin banyak baris contoh sekaligus, dipakai fungsi
   bantu buatBarisKotor() di bawah — silakan ubah angka "jumlah" atau
   "errMsg" kalau mau ganti skenario contohnya.
   --------------------------------------------------------------------------- */
function buatBarisKotor(jumlah, opsi) {
  const { prefixNama, mulai, errKey, errMsg, tglLahir, nik } = opsi;
  const baris = [];
  for (let i = 0; i < jumlah; i++) {
    const n = mulai + i;
    baris.push({
      nrp:`19930425202321${2000 + n}`, nama:`${prefixNama} ${i + 1}`,
      sts:"1", unor:"3", angkatan:"3", pangkat:"PRADA", kdPangkat:"1001",
      noSkep:`KEP/${1400 + n}/X/2023`, tglSkep:"10/26/2023", tmtSkep:"11/1/2023",
      kesatuan:"KEMENTERIAN PERTAHANAN", kdKesatuan:"638012", kdKancab:"2000",
      jnsKel: n % 2 === 0 ? "1" : "2", tmpLahir:"Tulungagung",
      tglLahir: tglLahir || "15/08/1996",
      alamat:`Perumahan Purimas Blok ${n}`, kelurahan:"Botoran", kecamatan:"Botoran",
      kota:"Kabupaten Tulungagung", propinsi:"Jawa Timur",
      noHp:`0868390${40000 + n}`, email:`peserta${n}@gmail.com`,
      nik: nik || `321794285232${1000 + n}`, npwp:`432427341${8000 + n}`,
      _err:{ [errKey]: errMsg }
    });
  }
  return baris;
}

const DATA_LIST_KOTOR = [
  ...buatBarisKotor(5, {
    prefixNama:"Peserta Muda", mulai:100, errKey:"tglLahir",
    errMsg:"Peserta dibawah umur 17 Tahun", tglLahir:"12/05/2015"
  }),
  ...buatBarisKotor(2, {
    prefixNama:"Peserta Format", mulai:200, errKey:"nik",
    errMsg:"NIK Tidak Sesuai Format", nik:"12345"
  }),
  ...buatBarisKotor(15, {
    prefixNama:"Peserta Invalid", mulai:300, errKey:"tglLahir",
    errMsg:"Tanggal Lahir Tidak Valid", tglLahir:"31/02/1995"
  })
];

/* ---------------------------------------------------------------------------
   3. KESATUAN PENGAJU — pilihan dropdown "Kesatuan Pengaju" pada form
   Pendaftaran Peserta Baru » Kolektif.
   --------------------------------------------------------------------------- */
const DATA_KESATUAN_PENGAJU = [
  "Mabes TNI", "Mabes TNI AD", "Mabes TNI AL", "Mabes TNI AU", "Mabes Polri", "Kementerian Pertahanan", "PUSKERSIN",
  "Kodam III/Siliwangi", "Kodam V/Brawijaya", "Kodam IX/Udayana",
  "Lantamal V Surabaya", "Lanud Halim Perdanakusuma",
  "Polda Metro Jaya", "Polda Jawa Tengah", "Polres Metro Bekasi Kota"
];

/* ---------------------------------------------------------------------------
   4. MASTER DATA PESERTA (mensimulasikan data yang ditarik dari ASABRI —
      dipakai validasi "NRP/NIP sudah terdaftar" di Pendaftaran Peserta Baru)
   --------------------------------------------------------------------------- */
const DATA_MASTER_PESERTA = [
  { kpa:"CD317049", nrp:"119596",             npwp:"73.104.502.7-009.000", nik:"3171015001850101", nama:"Intan M. Sari",
    angkatan:"TNI-AL", uker:"Polres Jakarta Barat" },
  { kpa:"CY104869", nrp:"197804081998032003", npwp:"89.231.218.2-603.000", nik:"3174014208780102", nama:"Made Wardani",
    angkatan:"TNI-AL", uker:"Polres Jakarta Selatan" },
  { kpa:"CE360625", nrp:"132170",             npwp:"85.465.740.0-514.000", nik:"3173012701820103", nama:"Kenedi",
    angkatan:"TNI-AL", uker:"Kodim 0501 Jakarta Pusat" },
  { kpa:"CE358403", nrp:"127485",             npwp:"95.023.091.2-643.000", nik:"3216011505790104", nama:"Firman Dewantoro",
    angkatan:"TNI-AL", uker:"Polres Bekasi" },
  { kpa:"CD319552", nrp:"126284",             npwp:"92.704.589.8-126.000", nik:"3671012403810105", nama:"Aprildo Anang Riyadi",
    angkatan:"TNI-AL", uker:"Polres Tangerang" },
  { kpa:"CC306323", nrp:"14621/P",            npwp:"08.544.963.5-603.000", nik:"3271010208750106", nama:"Heriyanto, S.KM",
    angkatan:"TNI-AL", uker:"Polres Bogor" },
  { kpa:"CD400871", nrp:"148820",             npwp:"77.310.229.4-882.000", nik:"3374011712880107", nama:"Yusuf Pratama",
    angkatan:"TNI-AD", uker:"Kodim 0733 Semarang" },
  { kpa:"BP000111", nrp:"84071073",           npwp:"12.345.678.9-001.000", nik:"3273012909830108", nama:"Andi Saputra",
    angkatan:"Polri",  uker:"Polres Bandung" },
  { kpa:"EP000112", nrp:"199801152020121003", npwp:"23.456.789.0-002.000", nik:"3404010604860109", nama:"Eko Prasetyo",
    angkatan:"TNI-AU", uker:"Lanud Adisutjipto" },

  { kpa:"AD500221", nrp:"142376",             npwp:"14.257.836.9-114.000", nik:"3305011106790110", nama:"Bambang Setiawan",
    angkatan:"TNI-AD", uker:"Kodim 0709 Kebumen" },
  { kpa:"AL600334", nrp:"198502102010121004", npwp:"25.368.947.0-225.000", nik:"3578012407880211", nama:"Dewi Anggraini",
    angkatan:"TNI-AL", uker:"Lanal Surabaya" },
  { kpa:"AU700445", nrp:"156234",             npwp:"36.479.058.1-336.000", nik:"3172011302810112", nama:"Rudi Hartono",
    angkatan:"TNI-AU", uker:"Lanud Halim Perdanakusuma" },
  { kpa:"PL800556", nrp:"87023456",           npwp:"47.580.169.2-447.000", nik:"3578012009840113", nama:"Siti Nurhaliza",
    angkatan:"Polri",  uker:"Polres Surabaya" },
  { kpa:"AD500667", nrp:"199003152015031002", npwp:"58.691.270.3-558.000", nik:"3211012803900114", nama:"Joko Widiyanto",
    angkatan:"TNI-AD", uker:"Kodim 0610 Sumedang" },
  { kpa:"AL600778", nrp:"163890",             npwp:"69.702.381.4-669.000", nik:"3510011411870115", nama:"Maria Christina",
    angkatan:"TNI-AL", uker:"Lanal Banyuwangi" },
  { kpa:"PL800889", nrp:"91045678",           npwp:"70.813.492.5-770.000", nik:"3276012706930116", nama:"Agus Salim",
    angkatan:"Polri",  uker:"Polres Depok" },

  { kpa:"TA910123", nrp:"178432",             npwp:"81.924.605.6-881.000", nik:"3271051205870001", nama:"Slamet Riyadi",
    angkatan:"TNI-AD", uker:"Kodim 0610 Cimahi" },
  { kpa:"TB920234", nrp:"199105202018081005", npwp:"92.035.716.7-992.000", nik:"5171200812900002", nama:"Nur Aisyah",
    angkatan:"TNI-AD", uker:"Kodim 0714 Salatiga" },
  { kpa:"LA930345", nrp:"185673",             npwp:"03.146.827.8-103.000", nik:"3578301103950003", nama:"Hendra Gunawan",
    angkatan:"TNI-AL", uker:"Lanal Batam" },
  { kpa:"LB940456", nrp:"199206182019022003", npwp:"14.257.938.9-214.000", nik:"1271030508880004", nama:"Putri Ramadhani",
    angkatan:"TNI-AL", uker:"Lanal Ambon" },
  { kpa:"UA950567", nrp:"192784",             npwp:"25.368.049.0-325.000", nik:"7371151212920005", nama:"Yayan Kusuma",
    angkatan:"TNI-AU", uker:"Lanud Iswahjudi" },
  { kpa:"UB960678", nrp:"199308142020051004", npwp:"36.479.150.1-436.000", nik:"3573011007960122", nama:"Lestari Handayani",
    angkatan:"TNI-AU", uker:"Lanud Sulaiman" },
  { kpa:"PA970789", nrp:"88056789",           npwp:"47.580.261.2-547.000", nik:"3573012112890123", nama:"Fajar Nugroho",
    angkatan:"Polri",  uker:"Polres Malang" },
  { kpa:"PB980890", nrp:"90067890",           npwp:"58.691.372.3-658.000", nik:"3374011809910124", nama:"Ratna Sari",
    angkatan:"Polri",  uker:"Polres Semarang" },
  { kpa:"PC990901", nrp:"92078901",           npwp:"69.702.483.4-769.000", nik:"3404012504930125", nama:"Wahyu Saputro",
    angkatan:"Polri",  uker:"Polres Yogyakarta" },
  { kpa:"TC911012", nrp:"165789",             npwp:"70.813.594.5-770.000", nik:"3372010306820126", nama:"Indra Permana",
    angkatan:"TNI-AD", uker:"Kodim 0733 Solo" },

  /* Prajurit dengan Masa Kerja Dinas < 2 Tahun (TMT baru, lihat
     DATA_RIWAYAT_KEPANGKATAN di bawah) — dipakai untuk simulasi jalur
     dokumen "Surat Pernyataan Kesanggupan" bagi peserta Polri baru, dan
     kasus umum peserta TNI dengan masa kerja dinas masih pendek. */
  { kpa:"AD500992", nrp:"175002",             npwp:"31.560.772.4-992.000", nik:"3372011203010127", nama:"Dimas Aditya",
    angkatan:"TNI-AD", uker:"Kodim 0735 Surakarta" },
  { kpa:"AL600992", nrp:"175003",             npwp:"42.671.883.5-992.000", nik:"8103011805020128", nama:"Reza Firmansyah",
    angkatan:"TNI-AL", uker:"Lanal Tual" },
  { kpa:"AU700992", nrp:"175004",             npwp:"53.782.994.6-992.000", nik:"1471010207030129", nama:"Bagas Wicaksono",
    angkatan:"TNI-AU", uker:"Lanud Roesmin Nurjadin" },
  { kpa:"AD900123", nrp:"199105102016121003",  npwp:"64.183.275.9-123.000", nik:"3374012004890130", nama:"Yusuf Maulana",
    angkatan:"TNI-AD", uker:"Kodim 0731 Kudus" }
];

/* NRP/NIP dummy yang sengaja dibuat gampang diingat untuk menguji validasi
   "NRP/NIP sudah terdaftar" di form Pendaftaran Peserta Baru — ketik salah
   satu nomor di bawah pada field NRP/NIP, pesan error langsung muncul.
   Formatnya mewakili tiap pola nomor yang dipakai di prototipe: NRP prajurit
   6 digit, NRP Polri 8 digit, dan NIP PNS/PPPK 18 digit. Ikut didorong ke
   DATA_MASTER_PESERTA supaya sumber validasinya sama dengan peserta lain.
   Daftar nomornya juga ditampilkan sebagai catatan di bawah field NRP/NIP. */
const DATA_NRP_TERDAFTAR_DEMO = [
  { kpa:"DM000001", nrp:"111111",             npwp:"11.111.111.1-111.000", nama:"Dedi Kurniawan",
    angkatan:"TNI-AD", uker:"KODIM 0602/SERANG" },
  { kpa:"DM000002", nrp:"222222",             npwp:"22.222.222.2-222.000", nama:"Sri Wahyuni",
    angkatan:"TNI-AL", uker:"LANTAMAL III JAKARTA" },
  { kpa:"DM000003", nrp:"333333",             npwp:"33.333.333.3-333.000", nama:"Bayu Anggara",
    angkatan:"TNI-AU", uker:"LANUD HALIM PERDANAKUSUMA" },
  { kpa:"DM000004", nrp:"88001122",           npwp:"44.444.444.4-444.000", nama:"Rina Puspita",
    angkatan:"Polri",  uker:"POLRES JAKARTA SELATAN" },
  { kpa:"DM000005", nrp:"199001012015011001", npwp:"55.555.555.5-555.000", nama:"Hendra Saputra",
    angkatan:"KEMHAN", uker:"BIRO SUMBER DAYA MANUSIA KEMHAN" }
];
DATA_MASTER_PESERTA.push(...DATA_NRP_TERDAFTAR_DEMO);

/* Pilihan "Nama Instansi / Kesatuan Pengirim" pada form Pendaftaran Peserta Baru */
const DATA_INSTANSI_PENGIRIM = [
  "PUSKERSIN", "Mabes TNI AD", "Mabes TNI AL", "Mabes TNI AU", "Mabes Polri", "Kementerian Pertahanan"
];

/* Pilihan dropdown "Unit Kerja (UKER)" pada form Data Peserta — Pendaftaran
   Peserta Baru. Sebagian entri sudah punya kode (format "KODE - NAMA"),
   sebagian belum (format "- NAMA"), sesuai referensi data ASABRI. */
const DATA_UKER = [
  "344281 - KOREM-084/W DAM V/BRW",
  "639869 - GABRAH 84",
  "- KOREM 084",
  "- KOREM 084/BJ",
  "- KODIM 0827 REM 084/BJ",
  "- SECABA MILSUK ZI TA 1984/1985",
  "- KODIM 0830 REM 084/BJ",
  "- KODIM 0828 REM 084/BJ",
  "- KODIM 0829 REM 084/BJ",
  "- KODIM 0826 REM 084/BJ",
  "- KODIM 0817 REM 084/BJ",
  "- KODIM 0831 REM 084/BJ",
  "- MILSUK PAL TA1984/1985",
  "- MILSUK ARHANUD TA 1984/1985",
  "- SECABA MILSUK KODIKLATDAM VI/SLW TA 1983/1984",
  "- KOMANDO RESORT KEPOLISIAN 1084 JOMBANG"
];

/* Pilihan "Kantor Cabang" pada form Data Peserta */
const DATA_KANTOR_CABANG = [
  "Kanca Jakarta Pusat", "Kanca Jakarta Selatan", "Kanca Jakarta Barat", "Kanca Jakarta Timur",
  "Kanca Bandung", "Kanca Yogyakarta", "Kanca Surabaya", "Kanca Bekasi", "Kanca Tangerang",
  "Kanca Semarang", "Kanca Medan", "Kanca Makassar", "Kanca Denpasar"
];

/* Saran otomatis Kantor Cabang berdasarkan kabupaten/kota hasil pilihan
   Desa/Kelurahan — dipakai untuk auto-isi field "Kantor Cabang". */
const DATA_KANTOR_CABANG_MAP = {
  "Jakarta Barat":    "Kanca Jakarta Barat",
  "Jakarta Selatan":  "Kanca Jakarta Selatan",
  "Jakarta Timur":    "Kanca Jakarta Timur",
  "Kota Bandung":     "Kanca Bandung",
  "Sleman":           "Kanca Yogyakarta",
  "Kota Surabaya":    "Kanca Surabaya",
  "Kota Bekasi":      "Kanca Bekasi",
  "Kota Tangerang":   "Kanca Tangerang"
};

/* Alamat Kantor Cabang & UKER — dipakai field "Alamat" (nonaktif, terisi
   otomatis) pada modal Cetak Surat Pengantar di layar Daftar Nominatif.
   Kuncinya harus persis sama dengan isi DATA_KANTOR_CABANG / DATA_UKER. */
const DATA_ALAMAT_KANTOR_CABANG = {
  "Kanca Jakarta Pusat":   "Jl. Mayjen Sutoyo No. 11, Cililitan, Jakarta Timur, DKI Jakarta",
  "Kanca Jakarta Selatan": "Jl. RS Fatmawati Raya No. 39, Cilandak, Jakarta Selatan, DKI Jakarta",
  "Kanca Jakarta Barat":   "Jl. Daan Mogot No. 108, Grogol, Jakarta Barat, DKI Jakarta",
  "Kanca Jakarta Timur":   "Jl. Raya Bogor No. 24, Kramat Jati, Jakarta Timur, DKI Jakarta",
  "Kanca Bandung":         "Jl. Ir. H. Juanda No. 78, Lebakgede, Bandung, Jawa Barat",
  "Kanca Yogyakarta":      "Jl. Ipda Tut Harsono No. 40, Muja Muju, Yogyakarta, DI Yogyakarta",
  "Kanca Surabaya":        "Jl. Raya Darmo No. 155, Wonokromo, Surabaya, Jawa Timur",
  "Kanca Bekasi":          "Jl. Ahmad Yani No. 12, Marga Jaya, Bekasi, Jawa Barat",
  "Kanca Tangerang":       "Jl. Perintis Kemerdekaan No. 5, Babakan, Tangerang, Banten",
  "Kanca Semarang":        "Jl. Pemuda No. 118, Sekayu, Semarang, Jawa Tengah",
  "Kanca Medan":           "Jl. Gatot Subroto No. 88, Sei Sikambing, Medan, Sumatera Utara",
  "Kanca Makassar":        "Jl. Urip Sumoharjo No. 61, Panaikang, Makassar, Sulawesi Selatan",
  "Kanca Denpasar":        "Jl. Cok Agung Tresna No. 9, Renon, Denpasar, Bali"
};

const DATA_ALAMAT_UKER = {
  "344281 - KOREM-084/W DAM V/BRW":                  "Jl. Ahmad Yani No. 190, Gayungan, Surabaya, Jawa Timur",
  "639869 - GABRAH 84":                              "Jl. Kesatrian No. 21, Sawahan, Surabaya, Jawa Timur",
  "- KOREM 084":                                     "Jl. Ahmad Yani No. 190, Gayungan, Surabaya, Jawa Timur",
  "- KOREM 084/BJ":                                  "Jl. Ahmad Yani No. 190, Gayungan, Surabaya, Jawa Timur",
  "- KODIM 0827 REM 084/BJ":                         "Jl. Trunojoyo No. 8, Kolor, Sumenep, Jawa Timur",
  "- SECABA MILSUK ZI TA 1984/1985":                 "Jl. Raya Malang-Surabaya Km. 9, Singosari, Malang, Jawa Timur",
  "- KODIM 0830 REM 084/BJ":                         "Jl. Kedung Cowek No. 74, Bulak, Surabaya, Jawa Timur",
  "- KODIM 0828 REM 084/BJ":                         "Jl. Raya Sampang No. 15, Sampang, Jawa Timur",
  "- KODIM 0829 REM 084/BJ":                         "Jl. Panglima Sudirman No. 3, Bangkalan, Jawa Timur",
  "- KODIM 0826 REM 084/BJ":                         "Jl. Panglima Sudirman No. 76, Pamekasan, Jawa Timur",
  "- KODIM 0817 REM 084/BJ":                         "Jl. Sunan Giri No. 12, Gresik, Jawa Timur",
  "- KODIM 0831 REM 084/BJ":                         "Jl. Kedung Cowek No. 74, Bulak, Surabaya, Jawa Timur",
  "- MILSUK PAL TA1984/1985":                        "Jl. Ujung Surabaya, Semampir, Surabaya, Jawa Timur",
  "- MILSUK ARHANUD TA 1984/1985":                   "Jl. Raya Karangploso No. 4, Malang, Jawa Timur",
  "- SECABA MILSUK KODIKLATDAM VI/SLW TA 1983/1984": "Jl. Terusan Buah Batu No. 2, Bandung, Jawa Barat",
  "- KOMANDO RESORT KEPOLISIAN 1084 JOMBANG":        "Jl. KH. Wahid Hasyim No. 40, Jombang, Jawa Timur"
};

/* Saran dokumen yang bisa ditambahkan secara dinamis di step "Berkas
   Persyaratan" — Pendaftaran Peserta Baru. "KTP" dan "Surat Pengangkatan
   Pertama" sengaja tidak dimasukkan karena sudah jadi baris tetap/wajib. */
const DATA_BERKAS_SARAN = [
  "KTP", "Surat Pengangkatan Pertama", "Berkas Lainnya",
  "Kartu Tanda Peserta Asabri", "Kartu Tanda Anggota", "Surat Ijin Mengemudi", "Pasport",
  "Kartu Keluarga", "Surat Nikah / KPI", "Daftar Riwayat Hidup Singkat", "Buku Tabungan",
  "Akte Kelahiran / Surat Kenal Lahir", "Ijazah Sekolah Umum / Pendidikan Militer",
  "Struk Gaji/Carik Gaji Terakhir", "Surat Pengantar dari Kesatuan", "SKEP Pensiun",
  "SKEP Berhenti Karena Meninggal Dunia", "SKEP Pemberhentian", "SKEP Gugur / Tewas",
  "SKEP Cacat", "Surat Keterangan Pemberhentian Pembayaran",
  "Surat Keterangan Ahli Waris / Kuasa Ahli Waris", "Surat Keterangan Kematian",
  "Surat Keterangan Kehilangan dari Kepolisian", "PasPhoto", "Surat Keterangan Kuliah",
  "Kartu Penunjukan Istri dari Kesatuan", "Surat Keterangan Perwalian dari Pengadilan",
  "Surat Tanggungan Keluarga", "Surat Keterangan Janda / Duda",
  "Surat Keterangan Belum Menikah dan Belum Bekerja", "Daftar Keluarga",
  "Nomor Pokok Wajib Pajak", "KU-107", "Surat Permohonan Pembayaran", "Carik Dapem",
  "Surat Pembatalan BUM KPR", "Surat Pernyataan Kantor Bayar", "Request Umum",
  "Pinjaman Mitra", "Take Over :: Bukti Pelunasan", "Surat Kontrak",
  "Bukti Pelunasan dari Mitra", "Dokumen Cerai", "Surat Persetujuan Penunjukan Istri",
  "Bukti Setor", "Rincian Hutang"
];

/* Wilayah untuk autocomplete field "Kelurahan" — memilih satu baris otomatis
   mengisi Kecamatan, Kabupaten/Kota, Provinsi, dan Kode Pos */
const DATA_WILAYAH = [
  { kelurahan:"Kebon Jeruk",  kecamatan:"Kebon Jeruk",         kabupaten:"Jakarta Barat",    provinsi:"DKI Jakarta",     kodepos:"11530" },
  { kelurahan:"Kemanggisan",  kecamatan:"Palmerah",            kabupaten:"Jakarta Barat",    provinsi:"DKI Jakarta",     kodepos:"11480" },
  { kelurahan:"Kemang",       kecamatan:"Mampang Prapatan",    kabupaten:"Jakarta Selatan",  provinsi:"DKI Jakarta",     kodepos:"12730" },
  { kelurahan:"Cibubur",      kecamatan:"Ciracas",             kabupaten:"Jakarta Timur",    provinsi:"DKI Jakarta",     kodepos:"13720" },
  { kelurahan:"Sukajadi",     kecamatan:"Sukajadi",            kabupaten:"Kota Bandung",     provinsi:"Jawa Barat",      kodepos:"40162" },
  { kelurahan:"Sukaluyu",     kecamatan:"Cibeunying Kaler",    kabupaten:"Kota Bandung",     provinsi:"Jawa Barat",      kodepos:"40123" },
  { kelurahan:"Ngaglik",      kecamatan:"Ngaglik",             kabupaten:"Sleman",           provinsi:"D.I. Yogyakarta", kodepos:"55581" },
  { kelurahan:"Rungkut",      kecamatan:"Rungkut",             kabupaten:"Kota Surabaya",    provinsi:"Jawa Timur",      kodepos:"60293" },
  { kelurahan:"Jatiasih",     kecamatan:"Jatiasih",            kabupaten:"Kota Bekasi",      provinsi:"Jawa Barat",      kodepos:"17423" },
  { kelurahan:"Cikokol",      kecamatan:"Tangerang",           kabupaten:"Kota Tangerang",   provinsi:"Banten",          kodepos:"15117" }
];

/* 13 mitra bayar terdaftar untuk penyaluran KPR (PUM) */
const DATA_MITRA_BAYAR = [
  "Bank BRI", "Bank BNI", "Bank Mandiri", "Bank BTN", "Bank BCA",
  "Bank Syariah Indonesia (BSI)", "Bank DKI", "Bank Jabar Banten (BJB)",
  "Bank Jatim", "Bank Sumut", "Bank Nagari", "Bank Riau Kepri", "Bank Kalbar"
];


/* ---------------------------------------------------------------------------
   7. PENGELOLAAN KLAIM KPR (BUM)
   Satu baris = satu klaim KPR (BUM) peserta.
   tmt           : TMT Pengangkatan Awal peserta.
   tmtAkad       : TMT Akad Kredit BUM.
   nomorPinjaman : Nomor Piutang BUM.
   jumlah        : Jumlah Nominal BUM yang pernah dicairkan.
   jenisPinjaman : "BUM KPR YKPP PROGSUS" | "BUM KPR TWPAD" |
                   "BUM KPR YKPP PROGREG"
   cabang, sisaHutang, dan outstanding ikut data peserta yang tercatat sistem —
   tidak diinput petugas dan hanya tampil di modal detail.
   --------------------------------------------------------------------------- */
const DATA_BUM = [
  { kpa:"TA910123", nrp:"19870512001", nik:"3271051205870001", nama:"Intan M. Sari",     tglLahir:"1987-05-12", tmt:"2009-08-01", tmtAkad:"2021-03-01",
    cabang:"KC Jakarta Utama", nomorPinjaman:"BUM-2021-00114", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:120000000, sisaHutang:64500000,  outstanding:3500000,
    keterangan:"Pendaftaran ulang data akad dari arsip YPPSDP." },
  { kpa:"TB920234", nrp:"19900820002", nik:"5171200812900002", nama:"Made Wardani",      tglLahir:"1990-08-20", tmt:"2012-04-01", tmtAkad:"2020-07-15",
    cabang:"KC Denpasar",      nomorPinjaman:"BUM-2020-00087", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:95000000,  sisaHutang:21000000,  outstanding:1500000,
    keterangan:"Hutang tidak terpotong hak asuransi, dibayar angsur." },
  { kpa:"LA930345", nrp:"19951130003", nik:"3578301103950003", nama:"Kenedi",            tglLahir:"1995-11-30", tmt:"2017-03-01", tmtAkad:"2022-01-10",
    cabang:"KC Surabaya",      nomorPinjaman:"BUM-2022-00203", jenisPinjaman:"BUM KPR TWPAD",        jumlah:150000000, sisaHutang:112000000, outstanding:6000000,
    keterangan:"Perbaikan nomor piutang hasil rekonsiliasi semester I." },
  { kpa:"LB940456", nrp:"19880305004", nik:"1271030508880004", nama:"Firman Dewantoro",  tglLahir:"1988-03-05", tmt:"2010-02-15", tmtAkad:"2019-11-05",
    cabang:"KC Medan",         nomorPinjaman:"BUM-2019-00042", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:80000000,  sisaHutang:9500000,   outstanding:500000,
    keterangan:"Sisa hutang mendekati lunas, menunggu setoran terakhir." },
  { kpa:"UA950567", nrp:"19921215005", nik:"7371151212920005", nama:"Aprildo A. R.",     tglLahir:"1992-12-15", tmt:"2014-09-01", tmtAkad:"2023-04-20",
    cabang:"KC Makassar",      nomorPinjaman:"BUM-2023-00311", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:135000000, sisaHutang:121000000, outstanding:7500000,
    keterangan:"Akad terbaru, potongan mulai periode berjalan." },
  { kpa:"UB960678", nrp:"19870910006", nik:"3374100909870006", nama:"Wati Handayani",    tglLahir:"1987-09-10", tmt:"2009-11-01", tmtAkad:"2021-09-12",
    cabang:"KC Semarang",      nomorPinjaman:"BUM-2021-00176", jenisPinjaman:"BUM KPR TWPAD",        jumlah:110000000, sisaHutang:58000000,  outstanding:3200000,
    keterangan:"Pendaftaran ulang karena nomor piutang lama ganda." },
  { kpa:"PA970789", nrp:"19930422007", nik:"1671220404930007", nama:"Yuni Kartika",      tglLahir:"1993-04-22", tmt:"2015-05-01", tmtAkad:"2020-02-28",
    cabang:"KC Palembang",     nomorPinjaman:"BUM-2020-00033", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:90000000,  sisaHutang:14000000,  outstanding:800000,
    keterangan:"Angsuran berjalan lewat Kantor Cabang." },
  { kpa:"PB980890", nrp:"19850617008", nik:"5171170606850008", nama:"Sri Wahyuni",       tglLahir:"1985-06-17", tmt:"2007-08-01", tmtAkad:"2022-08-01",
    cabang:"KC Denpasar",      nomorPinjaman:"BUM-2022-00265", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:125000000, sisaHutang:98000000,  outstanding:5500000,
    keterangan:"Imbal jasa Program Reguler dihitung sampai BUP." },
  { kpa:"PC990901", nrp:"19910304009", nik:"6471030409910009", nama:"Ratna Dewi",        tglLahir:"1991-03-04", tmt:"2013-06-01", tmtAkad:"2019-05-17",
    cabang:"KC Balikpapan",    nomorPinjaman:"BUM-2019-00019", jenisPinjaman:"BUM KPR TWPAD",        jumlah:70000000,  sisaHutang:6200000,   outstanding:400000,
    keterangan:"Tinggal sisa outstanding kecil, siap dilunasi." },
  { kpa:"TA911012", nrp:"19890128010", nik:"7171280101890010", nama:"Hendra Gunawan",    tglLahir:"1989-01-28", tmt:"2011-02-01", tmtAkad:"2023-01-09",
    cabang:"KC Manado",        nomorPinjaman:"BUM-2023-00298", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:140000000, sisaHutang:133000000, outstanding:8000000,
    keterangan:"Akad 2023, belum ada pemotongan hak asuransi." },
  { kpa:"TB921123", nrp:"19940512011", nik:"1371120505940011", nama:"Fitri Ramadhani",   tglLahir:"1994-05-12", tmt:"2016-07-01", tmtAkad:"2021-06-23",
    cabang:"KC Padang",        nomorPinjaman:"BUM-2021-00152", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:85000000,  sisaHutang:19500000,  outstanding:1200000,
    keterangan:"Dibayar angsur, bukti setor diunggah Kantor Cabang." },
  { kpa:"LA931234", nrp:"19860303012", nik:"3172030303860012", nama:"Andi Saputra",      tglLahir:"1986-03-03", tmt:"2008-04-01", tmtAkad:"2020-10-30",
    cabang:"KC Jakarta Utama", nomorPinjaman:"BUM-2020-00121", jenisPinjaman:"BUM KPR TWPAD",        jumlah:118000000, sisaHutang:71000000,  outstanding:4000000,
    keterangan:"Pendaftaran ulang setelah pemutakhiran data kesatuan." },
  { kpa:"LB941345", nrp:"19920815013", nik:"3273150808920013", nama:"Lina Marlina",      tglLahir:"1992-08-15", tmt:"2014-10-01", tmtAkad:"2022-12-04",
    cabang:"KC Bandung",       nomorPinjaman:"BUM-2022-00340", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:145000000, sisaHutang:139000000, outstanding:8500000,
    keterangan:"Akad terbaru pada Kantor Cabang Bandung." },
  { kpa:"UA951456", nrp:"19830706014", nik:"3578060707830014", nama:"Joko Purnomo",      tglLahir:"1983-07-06", tmt:"2005-09-01", tmtAkad:"2019-08-14",
    cabang:"KC Surabaya",      nomorPinjaman:"BUM-2019-00027", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:75000000,  sisaHutang:5000000,   outstanding:300000,
    keterangan:"Mendekati BUP, sisa hutang dipotong saat klaim." },
  { kpa:"AD900123", nrp:"199105102016121003", nik:"3374012004890130", nama:"Yusuf Maulana",    tglLahir:"1989-04-20", tmt:"2016-12-01", tmtAkad:"2022-06-15",
    cabang:"KC Semarang",      nomorPinjaman:"BUM-2022-00456", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:110000000, sisaHutang:85000000,  outstanding:4500000,
    keterangan:"Peserta baru terverifikasi memiliki Pinjaman KPR (BUM) aktif." }
];

/* Lookup KPA → data peserta, dipakai untuk autofill form "Pendaftaran Ulang
   Klaim KPR (BUM)" begitu KPA diinput. jk: "L" | "P".
   nominalPinjaman  : plafon pinjaman BUM yang pernah dicairkan.
   sisaHutang       : pokok pinjaman yang belum terbayar.
   saldoOutstanding : tagihan berjalan yang jatuh tempo saat ini.
   Ketiganya 0 berarti peserta tidak punya pinjaman BUM berjalan. */
const BUM_KPA_LOOKUP = {
  "TA910123": { nrp:"19870512001", nik:"3271051205870001", nama:"Intan M. Sari",    tglLahir:"1987-05-12", tmtMasuk:"2009-08-01", jk:"P", cabang:"KC Jakarta Utama",     nominalPinjaman:120000000, sisaHutang:64500000, saldoOutstanding:3500000 },
  "LB940456": { nrp:"19880305004", nik:"1271030508880004", nama:"Firman Dewantoro", tglLahir:"1988-03-05", tmtMasuk:"2010-02-15", jk:"L", cabang:"KC Medan",             nominalPinjaman:80000000,  sisaHutang:9500000,  saldoOutstanding:500000  },
  "PC990901": { nrp:"19910304009", nik:"6471030409910009", nama:"Ratna Dewi",       tglLahir:"1991-03-04", tmtMasuk:"2013-06-01", jk:"P", cabang:"KC Balikpapan",        nominalPinjaman:70000000,  sisaHutang:6200000,  saldoOutstanding:400000  },
  "UB961567": { nrp:"19960718031", nik:"3175071896960031", nama:"Sandi Pratama",    tglLahir:"1996-07-18", tmtMasuk:"2018-09-01", jk:"L", cabang:"KC Jakarta Selatan",   nominalPinjaman:65000000,  sisaHutang:0,        saldoOutstanding:0       },
  "PA971678": { nrp:"19940122032", nik:"3204012294940032", nama:"Melati Anggun",    tglLahir:"1994-01-22", tmtMasuk:"2016-03-10", jk:"P", cabang:"KC Bandung",           nominalPinjaman:55000000,  sisaHutang:0,        saldoOutstanding:0       }
};


/* ---------------------------------------------------------------------------
   8. DISTRIBUSI BDN (multi-channel)
   Status tiap kanal: "ok" (terkirim) | "wait" (pending) | "bad" (gagal)
   --------------------------------------------------------------------------- */
const KANAL = [
  ["cetak",  "Cetak"],
  ["wa",     "WhatsApp"],
  ["email",  "Email"],
  ["push",   "Push mobile"],
  ["lojita", "Sync Lojita"]
];

const DATA_DISTRIBUSI = [
  { kpa:"B/000118/VII/2026", nama:"Intan M. Sari",    cetak:"ok",   wa:"ok",   email:"ok",  push:"ok",   lojita:"ok" },
  { kpa:"B/000119/VII/2026", nama:"Made Wardani",     cetak:"ok",   wa:"wait", email:"bad", push:"wait", lojita:"ok" },
  { kpa:"B/000120/VII/2026", nama:"Kenedi",           cetak:"ok",   wa:"ok",   email:"bad", push:"ok",   lojita:"ok" },
  { kpa:"B/000121/VII/2026", nama:"Firman Dewantoro", cetak:"wait", wa:"ok",   email:"ok",  push:"ok",   lojita:"ok" }
];


/* ---------------------------------------------------------------------------
   9. DASHBOARD — kartu ringkasan di halaman depan
   warna: "" (normal) | "ok" (hijau) | "warn" (kuning) | "bad" (merah)
   --------------------------------------------------------------------------- */
const DATA_DASHBOARD = [
  { label:"KPA terbit hari ini",        nilai:"128",        sub:"seluruhnya tersinkron ke Lojita", warna:"ok"   },
  { label:"Batch menunggu approval",    nilai:"3 batch",    sub:"1 batch lewat SLA 2 hari",        warna:"warn" },
  { label:"Pelunasan menunggu approval",nilai:"42 peserta", sub:"Rp 1.260.000.000",                warna:""     }
];


/* ---------------------------------------------------------------------------
   13. PEREMAJAAN DATA — PEMUTAKHIRAN DATA
   Kolom tabel & baris contoh hasil validasi, dibedakan menurut Jenis
   Pemutakhiran yang dipilih di step "Unggah Berkas".
   --------------------------------------------------------------------------- */
const DATA_PEREMAJAAN = {
  pokok: {
    label:        "Data Pokok Peserta",
    templateNama: "Pemutakhiran Data Peserta",
    templateFile: "Pemutakhiran Data Peserta.xlsx",
    kolom:      ["NRP/NIP", "Nama", "Alamat", "No. HP", "Email"],
    kolomError: ["NRP/NIP", "Nama"],
    rows: [
      { nilai:["148820",             "Yusuf Pratama",     "Jl. Melati No. 12, Jakarta Timur", "0812-3456-7890", "yusuf.pratama@mail.com"], status:"valid" },
      { nilai:["84071073",           "Andi Saputra",      "Jl. Anggrek No. 5, Bandung",        "0813-2233-4455", "andi.saputra@mail.com"],  status:"valid" },
      { nilai:["199801152020121003", "Eko Prasetyo",      "Jl. Kenanga No. 8, Yogyakarta",     "0857-1122-3344", "eko.prasetyo@mail.com"],  status:"tanpa-perubahan" },
      { nilai:["XD222424",           "Nama Tidak Dikenal","-",                                 "-",              "-"],
        status:"ditolak", alasan:["NRP_NIP tidak ditemukan di data peserta"] }
    ]
  },
  pangkat: {
    label:        "Data Riwayat Pangkat",
    templateNama: "Pemutakhiran Data Riwayat Pangkat Peserta",
    templateFile: "Pemutakhiran Data Riwayat Pangkat Peserta.xlsx",
    kolom:      ["NRP/NIP", "Nama", "Pangkat Baru", "TMT Pangkat"],
    kolomError: ["NRP/NIP", "Nama"],
    rows: [
      { nilai:["148820", "Yusuf Pratama",      "Kolonel",                "01 Januari 2026"], status:"valid" },
      { nilai:["132170", "Kenedi",             "Komisaris Besar Polisi", "01 April 2026"],   status:"valid" },
      { nilai:["127485", "Firman Dewantoro",   "Letnan Kolonel",         "01 Juli 2026"],    status:"tanpa-perubahan" },
      { nilai:["XD222424", "Nama Tidak Dikenal","Mayor",                 "1 Agustus 2026"],
        status:"ditolak", alasan:["NRP_NIP tidak ditemukan di data peserta"] }
    ]
  },
  keluarga: {
    label:        "Data Keluarga Peserta",
    templateNama: "Pemutakhiran Data Keluarga Peserta",
    templateFile: "Pemutakhiran Data Keluarga Peserta.xlsx",
    kolom:      ["NRP/NIP", "NIK Anggota", "Nama Anggota", "Hubungan Keluarga", "Tanggal Lahir"],
    kolomError: ["NRP/NIP", "NIK"],
    rows: [
      { nilai:["148820",   "3271011203800001", "Siti Aminah",       "ISTRI", "12 Maret 1988"],  status:"valid" },
      { nilai:["148820",   "3271011203150002", "Raka Pratama",      "ANAK",  "05 Mei 2015"],     status:"valid" },
      { nilai:["84071073", "3273011501920001", "Rina Saputri",      "ISTRI", "15 Januari 1992"], status:"tanpa-perubahan" },
      { nilai:["XD222424", "5363563545422190", "Nama Tidak Dikenal","ANAK",  "-"],
        status:"ditolak", alasan:["NRP_NIP tidak ditemukan di data peserta"] }
    ]
  }
};

/* ---------------------------------------------------------------------------
   14. PEREMAJAAN DATA — APPROVAL PEMUTAKHIRAN DATA
   Daftar batch yang sudah diunggah & disubmit dari "Pemutakhiran Data",
   menunggu (atau sudah mendapat) persetujuan. Baris baru ditambahkan ke sini
   otomatis begitu "Submit Data Batch" ditekan di modul Pemutakhiran Data.
   --------------------------------------------------------------------------- */
const DATA_PEMUTAKHIRAN_BATCH = [
  { noBatch:"TNI-AD/07/2026/0001", jenis:"keluarga", waktu:"26 Jul 2026, 05:51", userUpload:"Adm. Wirata Atmaja", unor:"TNI-AD", jumlahBaris:1, status:"Pending",
    kolom: ["NRP/NIP", "NIK Anggota", "Nama Anggota", "Hubungan Keluarga", "Tanggal Lahir"],
    rows: [ { nilai:["148820", "3271011203800001", "Siti Aminah", "ISTRI", "12 Maret 1988"], status:"valid" } ] },
  { noBatch:"POLRI/07/2026/0001", jenis:"keluarga", waktu:"26 Jul 2026, 05:50", userUpload:"Adm. Rika Pratiwi", unor:"POLRI", jumlahBaris:1, status:"Pending",
    kolom: ["NRP/NIP", "NIK Anggota", "Nama Anggota", "Hubungan Keluarga", "Tanggal Lahir"],
    rows: [ { nilai:["84071073", "3273011501920001", "Rina Saputri", "ANAK", "15 Januari 1992"], status:"valid" } ] }
];

/* ---------------------------------------------------------------------------
   15. PENDAFTARAN PESERTA BARU — data bersama antar sub modul Perorangan,
   Upload (Kolektif), Verifikasi Upload, dan Approval Pendaftaran Peserta Baru.

   DATA_PENDAFTARAN_PERORANGAN → disubmit dari sub modul Perorangan (Step 4),
   langsung masuk antrean Approval (approvalStatus "Tertunda").

   DATA_UPLOAD_BATCH → disubmit dari sub modul Upload (Kolektif, Step 3
   Pratinjau dan Simpan). Satu field "status" dipakai bersama di 3 halaman:
   "Belum Terverifikasi" (awal) → "Tertunda" (begitu "Setujui Verifikasi"
   ditekan di Verifikasi Upload — otomatis masuk antrean Approval) →
   "Diterima"/"Ditolak" (setelah diproses di Approval). Halaman Verifikasi
   Upload menampilkannya sebagai "Lolos Verifikasi" untuk status apa pun
   selain "Belum Terverifikasi" (karena dari sudut pandang verifikasi,
   yang penting sudah lolos atau belum — proses approval selanjutnya
   bukan urusan halaman ini).
   --------------------------------------------------------------------------- */
const DATA_PENDAFTARAN_PERORANGAN = [
  {
    id: 1,
    tglPengajuan: "5 Agustus 2026",
    kesatuanPengaju: "PUSKERSIN",
    nomorBatch: "-",
    nomorAgenda: "0001/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/210/VIII/2026",
      instansi:"PUSKERSIN", tglSurat:"04 Agustus 2026"
    },
    dataPeserta: {
      nama:"Rahmat Hidayat", nrp:"199005152012011003", nik:"3271051505900003",
      npwp:"567890123004000",
      jk:"Laki-laki", tglLahir:"15 Mei 1990", tmpLahir:"Bandung",
      status:"Prajurit", angkatan:"TNI AD", unor:"Mabes TNI AD", uker:"- KOREM 084/BJ", pangkat:"Kapten",
      tmt:"01 Januari 2021", nomorSkep:"SKEP/210/I/2021", tglSkep:"01 Januari 2021",
      alamat:"Jl. Merdeka No. 10", rt:"03", rw:"02",
      kelurahan:"Kemanggisan, Palmerah, Jakarta Barat, DKI Jakarta",
      kodepos:"11480", telp:"081234567810", email:"rahmat.hidayat@mail.com", kancab:"Kancab Jakarta Barat"
    },
    berkas: [
      { label:"KTP", file:"ktp-rahmat.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-rahmat.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 2,
    tglPengajuan: "1 Agustus 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "-",
    nomorAgenda: "0002/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Ditolak",
    catatanApproval: "Berkas SKEP Pengangkatan Pertama tidak terbaca jelas, harap unggah ulang.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/188/VIII/2026",
      instansi:"Mabes Polri", tglSurat:"31 Juli 2026"
    },
    dataPeserta: {
      nama:"Siti Rahayu", nrp:"88034521", nik:"3273016006920004", npwp:"",
      jk:"Perempuan", tglLahir:"20 Juni 1992", tmpLahir:"Surabaya",
      status:"Prajurit", angkatan:"Polri", unor:"Mabes Polri", uker:"- KODIM 0827 REM 084/BJ", pangkat:"Ajun Komisaris Polisi",
      tmt:"01 Maret 2019", nomorSkep:"SKEP/95/III/2019", tglSkep:"01 Maret 2019",
      alamat:"Jl. Anggrek No. 5", rt:"01", rw:"04",
      kelurahan:"Rungkut, Rungkut, Kota Surabaya, Jawa Timur",
      kodepos:"60293", telp:"081298765432", email:"siti.rahayu@mail.com", kancab:"Kancab Surabaya"
    },
    berkas: [
      { label:"KTP", file:"ktp-siti.jpg" },
      { label:"Surat Pengangkatan Pertama", file:null },
      { label:"Surat Pengantar", file:"surat-pengantar-siti.pdf" }
    ]
  },

  /* 20 pengajuan contoh berikutnya — dipakai untuk mencoba filter, paginasi,
     dan ketiga status di riwayat Perorangan maupun antrean Approval
     (8 Tertunda, 8 Diterima, 4 Ditolak). Semua nilai diambil dari pilihan yang
     memang ada di form: Status Personil, Angkatan/UNOR, Pangkat per matra,
     UKER (DATA_UKER), wilayah + kode pos (DATA_WILAYAH), dan Kantor Cabang
     yang cocok dengan kota alamatnya (DATA_KANTOR_CABANG_MAP). */
  {
    id: 3,
    tglPengajuan: "28 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AD",
    nomorBatch: "-",
    nomorAgenda: "0006/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Berkas lengkap dan data sesuai SKEP pengangkatan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/231/VIII/2026",
      instansi:"Mabes TNI AD", tglSurat:"27 Agustus 2026"
    },
    dataPeserta: {
      nama:"Bambang Wicaksono", nrp:"271048", nik:"3273052108940005",
      npwp:"918273645100000",
      jk:"Laki-laki", tglLahir:"21 Agustus 1994", tmpLahir:"Bandung",
      status:"Prajurit", angkatan:"TNI AD", unor:"TNI AD", uker:"- KOREM 084/BJ", pangkat:"SERKA",
      tmt:"1 Maret 2016", nomorSkep:"SKEP/118/III/2016", tglSkep:"20 Februari 2016",
      alamat:"Jl. Sukajadi No. 45", rt:"04", rw:"07",
      kelurahan:"Sukajadi, Sukajadi, Kota Bandung, Jawa Barat",
      kodepos:"40162", telp:"081321457890", email:"bambang.wicaksono@mail.com", kancab:"Kanca Bandung"
    },
    berkas: [
      { label:"KTP", file:"ktp-bambang.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bambang.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-bambang.pdf" }
    ]
  },
  {
    id: 4,
    tglPengajuan: "27 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AL",
    nomorBatch: "-",
    nomorAgenda: "0007/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/228/VIII/2026",
      instansi:"Mabes TNI AL", tglSurat:"26 Agustus 2026"
    },
    dataPeserta: {
      nama:"Nur Aisyah Rahmadani", nrp:"283615", nik:"3578056509960012",
      npwp:"8273645910000012",
      jk:"Perempuan", tglLahir:"25 September 1996", tmpLahir:"Surabaya",
      status:"Prajurit", angkatan:"TNI AL", unor:"TNI AL", uker:"- KODIM 0827 REM 084/BJ", pangkat:"SERTU",
      tmt:"1 April 2018", nomorSkep:"SKEP/142/IV/2018", tglSkep:"19 Maret 2018",
      alamat:"Jl. Rungkut Asri No. 12", rt:"02", rw:"05",
      kelurahan:"Rungkut, Rungkut, Kota Surabaya, Jawa Timur",
      kodepos:"60293", telp:"081357924680", email:"nur.aisyah@mail.com", kancab:"Kanca Surabaya"
    },
    berkas: [
      { label:"KTP", file:"ktp-nur-aisyah.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-nur-aisyah.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 5,
    tglPengajuan: "26 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AU",
    nomorBatch: "-",
    nomorAgenda: "0008/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Data kepesertaan telah dicocokkan dengan data UKER pengaju.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/225/VIII/2026",
      instansi:"Mabes TNI AU", tglSurat:"25 Agustus 2026"
    },
    dataPeserta: {
      nama:"Gilang Ramadhan", nrp:"175482", nik:"3175051407930021",
      npwp:"736451928200000",
      jk:"Laki-laki", tglLahir:"14 Juli 1993", tmpLahir:"Jakarta",
      status:"Prajurit", angkatan:"TNI AU", unor:"TNI AU", uker:"- KODIM 0830 REM 084/BJ", pangkat:"LETDA",
      tmt:"1 Februari 2020", nomorSkep:"SKEP/065/II/2020", tglSkep:"21 Januari 2020",
      alamat:"Jl. Lapangan Tembak No. 8", rt:"06", rw:"03",
      kelurahan:"Cibubur, Ciracas, Jakarta Timur, DKI Jakarta",
      kodepos:"13720", telp:"081290873456", email:"gilang.ramadhan@mail.com", kancab:"Kanca Jakarta Timur"
    },
    berkas: [
      { label:"KTP", file:"ktp-gilang.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-gilang.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-gilang.pdf" }
    ]
  },
  {
    id: 6,
    tglPengajuan: "25 Agustus 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "-",
    nomorAgenda: "0009/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/219/VIII/2026",
      instansi:"Mabes Polri", tglSurat:"24 Agustus 2026"
    },
    dataPeserta: {
      nama:"Ratna Dewi Anggraini", nrp:"92034567", nik:"3671014612970034",
      npwp:"645192837300000",
      jk:"Perempuan", tglLahir:"6 Desember 1997", tmpLahir:"Tangerang",
      status:"Prajurit", angkatan:"POLRI", unor:"POLRI", uker:"- KOMANDO RESORT KEPOLISIAN 1084 JOMBANG", pangkat:"BRIPDA",
      tmt:"1 Juni 2019", nomorSkep:"SKEP/198/VI/2019", tglSkep:"22 Mei 2019",
      alamat:"Jl. Cikokol Raya No. 27", rt:"03", rw:"08",
      kelurahan:"Cikokol, Tangerang, Kota Tangerang, Banten",
      kodepos:"15117", telp:"081198765432", email:"ratna.anggraini@mail.com", kancab:"Kanca Tangerang"
    },
    berkas: [
      { label:"KTP", file:"ktp-ratna.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-ratna.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 7,
    tglPengajuan: "24 Agustus 2026",
    kesatuanPengaju: "Kementerian Pertahanan",
    nomorBatch: "-",
    nomorAgenda: "0010/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Ditolak",
    catatanApproval: "Surat Pengangkatan Pertama belum diunggah — pengajuan tidak dapat diproses.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/214/VIII/2026",
      instansi:"Kementerian Pertahanan", tglSurat:"23 Agustus 2026"
    },
    dataPeserta: {
      nama:"Hendra Gunawan", nrp:"198802142014031007", nik:"3174011402880045",
      npwp:"519283746400000",
      jk:"Laki-laki", tglLahir:"14 Februari 1988", tmpLahir:"Jakarta",
      status:"PNS", angkatan:"KEMHAN", unor:"KEMHAN", uker:"- MILSUK PAL TA1984/1985", pangkat:"GOL.III/A",
      tmt:"1 Maret 2014", nomorSkep:"SKEP/077/III/2014", tglSkep:"18 Februari 2014",
      alamat:"Jl. Kemang Raya No. 63", rt:"05", rw:"02",
      kelurahan:"Kemang, Mampang Prapatan, Jakarta Selatan, DKI Jakarta",
      kodepos:"12730", telp:"081211334455", email:"hendra.gunawan@mail.com", kancab:"Kanca Jakarta Selatan"
    },
    berkas: [
      { label:"KTP", file:"ktp-hendra.jpg" },
      { label:"Surat Pengangkatan Pertama", file:null },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 8,
    tglPengajuan: "21 Agustus 2026",
    kesatuanPengaju: "Kementerian Pertahanan",
    nomorBatch: "-",
    nomorAgenda: "0011/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "NIP dan SKEP pengangkatan sesuai data Biro SDM Kemhan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/207/VIII/2026",
      instansi:"Kementerian Pertahanan", tglSurat:"20 Agustus 2026"
    },
    dataPeserta: {
      nama:"Sri Mulyani Kusuma", nrp:"199107182015032005", nik:"3275055807910056",
      npwp:"4028371650000056",
      jk:"Perempuan", tglLahir:"18 Juli 1991", tmpLahir:"Bekasi",
      status:"PNS", angkatan:"KEMHAN", unor:"KEMHAN", uker:"- MILSUK ARHANUD TA 1984/1985", pangkat:"GOL.II/C",
      tmt:"1 Maret 2015", nomorSkep:"SKEP/090/III/2015", tglSkep:"17 Februari 2015",
      alamat:"Jl. Jatiasih Permai Blok C No. 9", rt:"07", rw:"04",
      kelurahan:"Jatiasih, Jatiasih, Kota Bekasi, Jawa Barat",
      kodepos:"17423", telp:"081376543210", email:"sri.mulyani@mail.com", kancab:"Kanca Bekasi"
    },
    berkas: [
      { label:"KTP", file:"ktp-sri-mulyani.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-sri-mulyani.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-sri-mulyani.pdf" }
    ]
  },
  {
    id: 9,
    tglPengajuan: "20 Agustus 2026",
    kesatuanPengaju: "PUSKERSIN",
    nomorBatch: "-",
    nomorAgenda: "0012/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/203/VIII/2026",
      instansi:"PUSKERSIN", tglSurat:"19 Agustus 2026"
    },
    dataPeserta: {
      nama:"Agus Setiawan", nrp:"128745", nik:"3173010309890067",
      npwp:"302938475600000",
      jk:"Laki-laki", tglLahir:"3 September 1989", tmpLahir:"Semarang",
      status:"Prajurit", angkatan:"MABES TNI", unor:"MABES TNI", uker:"344281 - KOREM-084/W DAM V/BRW", pangkat:"KAPTEN",
      tmt:"1 September 2017", nomorSkep:"SKEP/255/IX/2017", tglSkep:"23 Agustus 2017",
      alamat:"Jl. Kebon Jeruk Raya No. 19", rt:"01", rw:"06",
      kelurahan:"Kebon Jeruk, Kebon Jeruk, Jakarta Barat, DKI Jakarta",
      kodepos:"11530", telp:"081234998877", email:"agus.setiawan@mail.com", kancab:"Kanca Jakarta Barat"
    },
    berkas: [
      { label:"KTP", file:"ktp-agus.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-agus.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-agus.pdf" }
    ]
  },
  {
    id: 10,
    tglPengajuan: "19 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AD",
    nomorBatch: "-",
    nomorAgenda: "0013/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Ditolak",
    catatanApproval: "NIK pada KTP berbeda dengan NIK yang diisikan di form.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/199/VIII/2026",
      instansi:"Mabes TNI AD", tglSurat:"18 Agustus 2026"
    },
    dataPeserta: {
      nama:"Fitriani Nurhaliza", nrp:"157023", nik:"3404026211950078",
      npwp:"213456789000000",
      jk:"Perempuan", tglLahir:"22 November 1995", tmpLahir:"Sleman",
      status:"Prajurit", angkatan:"TNI AD", unor:"TNI AD", uker:"- KODIM 0828 REM 084/BJ", pangkat:"SERDA",
      tmt:"1 Mei 2019", nomorSkep:"SKEP/160/V/2019", tglSkep:"18 April 2019",
      alamat:"Jl. Kaliurang Km 10 No. 3", rt:"08", rw:"01",
      kelurahan:"Ngaglik, Ngaglik, Sleman, D.I. Yogyakarta",
      kodepos:"55581", telp:"081328765431", email:"fitriani.nurhaliza@mail.com", kancab:"Kanca Yogyakarta"
    },
    berkas: [
      { label:"KTP", file:"ktp-fitriani.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fitriani.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 11,
    tglPengajuan: "18 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AL",
    nomorBatch: "-",
    nomorAgenda: "0014/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Pengajuan disetujui, KPA diterbitkan pada batch berikutnya.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/195/VIII/2026",
      instansi:"Mabes TNI AL", tglSurat:"17 Agustus 2026"
    },
    dataPeserta: {
      nama:"Dimas Prakoso", nrp:"149238", nik:"3578051612910089",
      npwp:"1029384756000089",
      jk:"Laki-laki", tglLahir:"16 Desember 1991", tmpLahir:"Surabaya",
      status:"Prajurit", angkatan:"TNI AL", unor:"TNI AL", uker:"- KODIM 0829 REM 084/BJ", pangkat:"KOPKA",
      tmt:"1 Oktober 2015", nomorSkep:"SKEP/301/X/2015", tglSkep:"21 September 2015",
      alamat:"Jl. Rungkut Menanggal No. 74", rt:"05", rw:"09",
      kelurahan:"Rungkut, Rungkut, Kota Surabaya, Jawa Timur",
      kodepos:"60293", telp:"081332211445", email:"dimas.prakoso@mail.com", kancab:"Kanca Surabaya"
    },
    berkas: [
      { label:"KTP", file:"ktp-dimas.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dimas.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-dimas.pdf" }
    ]
  },
  {
    id: 12,
    tglPengajuan: "17 Agustus 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "-",
    nomorAgenda: "0015/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/191/VIII/2026",
      instansi:"Mabes Polri", tglSurat:"16 Agustus 2026"
    },
    dataPeserta: {
      nama:"Wahyu Hidayatullah", nrp:"90112233", nik:"3273052505920090",
      npwp:"987654321000000",
      jk:"Laki-laki", tglLahir:"25 Mei 1992", tmpLahir:"Bandung",
      status:"Prajurit", angkatan:"POLRI", unor:"POLRI", uker:"- KODIM 0826 REM 084/BJ", pangkat:"BRIPTU",
      tmt:"1 Juli 2016", nomorSkep:"SKEP/223/VII/2016", tglSkep:"20 Juni 2016",
      alamat:"Jl. Sukaluyu Indah No. 21", rt:"02", rw:"03",
      kelurahan:"Sukaluyu, Cibeunying Kaler, Kota Bandung, Jawa Barat",
      kodepos:"40123", telp:"081223344556", email:"wahyu.hidayatullah@mail.com", kancab:"Kanca Bandung"
    },
    berkas: [
      { label:"KTP", file:"ktp-wahyu.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-wahyu.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 13,
    tglPengajuan: "14 Agustus 2026",
    kesatuanPengaju: "PUSKERSIN",
    nomorBatch: "-",
    nomorAgenda: "0016/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Dokumen pengangkatan sesuai, data peserta siap disinkronkan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/186/VIII/2026",
      instansi:"PUSKERSIN", tglSurat:"13 Agustus 2026"
    },
    dataPeserta: {
      nama:"Larasati Puspitasari", nrp:"198909302016042011", nik:"3174017009890101",
      npwp:"564738291000101",
      jk:"Perempuan", tglLahir:"30 September 1989", tmpLahir:"Jakarta",
      status:"PNS", angkatan:"MABES TNI", unor:"MABES TNI", uker:"639869 - GABRAH 84", pangkat:"GOL.III/B",
      tmt:"1 April 2016", nomorSkep:"SKEP/131/IV/2016", tglSkep:"21 Maret 2016",
      alamat:"Jl. Kemang Selatan VIII No. 4", rt:"04", rw:"05",
      kelurahan:"Kemang, Mampang Prapatan, Jakarta Selatan, DKI Jakarta",
      kodepos:"12730", telp:"081277889900", email:"larasati.puspitasari@mail.com", kancab:"Kanca Jakarta Selatan"
    },
    berkas: [
      { label:"KTP", file:"ktp-larasati.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-larasati.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-larasati.pdf" }
    ]
  },
  {
    id: 14,
    tglPengajuan: "13 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AU",
    nomorBatch: "-",
    nomorAgenda: "0017/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/182/VIII/2026",
      instansi:"Mabes TNI AU", tglSurat:"12 Agustus 2026"
    },
    dataPeserta: {
      nama:"Rizky Ardiansyah", nrp:"134902", nik:"3175050208900112",
      npwp:"6758493021000112",
      jk:"Laki-laki", tglLahir:"2 Agustus 1990", tmpLahir:"Jakarta",
      status:"Prajurit", angkatan:"TNI AU", unor:"TNI AU", uker:"- KODIM 0817 REM 084/BJ", pangkat:"SERMA",
      tmt:"1 November 2014", nomorSkep:"SKEP/340/XI/2014", tglSkep:"20 Oktober 2014",
      alamat:"Jl. Raya Cibubur No. 55", rt:"09", rw:"02",
      kelurahan:"Cibubur, Ciracas, Jakarta Timur, DKI Jakarta",
      kodepos:"13720", telp:"081266778899", email:"rizky.ardiansyah@mail.com", kancab:"Kanca Jakarta Timur"
    },
    berkas: [
      { label:"KTP", file:"ktp-rizky.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-rizky.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-rizky.pdf" }
    ]
  },
  {
    id: 15,
    tglPengajuan: "12 Agustus 2026",
    kesatuanPengaju: "Kementerian Pertahanan",
    nomorBatch: "-",
    nomorAgenda: "0018/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Ditolak",
    catatanApproval: "Nomor SKEP tidak ditemukan pada arsip referensi Kemhan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/178/VIII/2026",
      instansi:"Kementerian Pertahanan", tglSurat:"11 Agustus 2026"
    },
    dataPeserta: {
      nama:"Maya Sari Utami", nrp:"199304122022212004", nik:"3671015204930123",
      npwp:"445566778800000",
      jk:"Perempuan", tglLahir:"12 April 1993", tmpLahir:"Tangerang",
      status:"PPPK", angkatan:"KEMHAN", unor:"KEMHAN", uker:"- SECABA MILSUK ZI TA 1984/1985", pangkat:"GOL.III/A",
      tmt:"1 Maret 2022", nomorSkep:"SKEP/412/III/2022", tglSkep:"18 Februari 2022",
      alamat:"Jl. Cikokol Indah No. 7", rt:"06", rw:"07",
      kelurahan:"Cikokol, Tangerang, Kota Tangerang, Banten",
      kodepos:"15117", telp:"081355667788", email:"maya.sari@mail.com", kancab:"Kanca Tangerang"
    },
    berkas: [
      { label:"KTP", file:"ktp-maya.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-maya.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 16,
    tglPengajuan: "11 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AD",
    nomorBatch: "-",
    nomorAgenda: "0019/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Seluruh berkas terbaca jelas dan sesuai data kesatuan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/174/VIII/2026",
      instansi:"Mabes TNI AD", tglSurat:"10 Agustus 2026"
    },
    dataPeserta: {
      nama:"Yudi Firmansyah", nrp:"118654", nik:"3275052309870134",
      npwp:"334455667700000",
      jk:"Laki-laki", tglLahir:"23 September 1987", tmpLahir:"Bekasi",
      status:"Prajurit", angkatan:"TNI AD", unor:"TNI AD", uker:"- KODIM 0831 REM 084/BJ", pangkat:"PELTU",
      tmt:"1 Juni 2012", nomorSkep:"SKEP/187/VI/2012", tglSkep:"21 Mei 2012",
      alamat:"Jl. Jatiasih Raya No. 118", rt:"03", rw:"06",
      kelurahan:"Jatiasih, Jatiasih, Kota Bekasi, Jawa Barat",
      kodepos:"17423", telp:"081344556677", email:"yudi.firmansyah@mail.com", kancab:"Kanca Bekasi"
    },
    berkas: [
      { label:"KTP", file:"ktp-yudi.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-yudi.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-yudi.pdf" }
    ]
  },
  {
    id: 17,
    tglPengajuan: "10 Agustus 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "-",
    nomorAgenda: "0020/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/170/VIII/2026",
      instansi:"Mabes Polri", tglSurat:"9 Agustus 2026"
    },
    dataPeserta: {
      nama:"Indah Permatasari", nrp:"89045612", nik:"3173015103900145",
      npwp:"5566778899000145",
      jk:"Perempuan", tglLahir:"11 Maret 1990", tmpLahir:"Jakarta",
      status:"Prajurit", angkatan:"POLRI", unor:"POLRI", uker:"- KOREM 084", pangkat:"AIPDA",
      tmt:"1 Agustus 2013", nomorSkep:"SKEP/248/VIII/2013", tglSkep:"22 Juli 2013",
      alamat:"Jl. Kemanggisan Ilir No. 30", rt:"07", rw:"02",
      kelurahan:"Kemanggisan, Palmerah, Jakarta Barat, DKI Jakarta",
      kodepos:"11480", telp:"081299887766", email:"indah.permatasari@mail.com", kancab:"Kanca Jakarta Barat"
    },
    berkas: [
      { label:"KTP", file:"ktp-indah.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-indah.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 18,
    tglPengajuan: "7 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AL",
    nomorBatch: "-",
    nomorAgenda: "0021/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Pengajuan disetujui tanpa catatan perbaikan.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/166/VIII/2026",
      instansi:"Mabes TNI AL", tglSurat:"6 Agustus 2026"
    },
    dataPeserta: {
      nama:"Bagus Setyo Nugroho", nrp:"126781", nik:"3404021905880156",
      npwp:"667788990000000",
      jk:"Laki-laki", tglLahir:"19 Mei 1988", tmpLahir:"Yogyakarta",
      status:"Prajurit", angkatan:"TNI AL", unor:"TNI AL", uker:"- SECABA MILSUK KODIKLATDAM VI/SLW TA 1983/1984", pangkat:"LETTU",
      tmt:"1 Desember 2013", nomorSkep:"SKEP/372/XII/2013", tglSkep:"20 November 2013",
      alamat:"Jl. Palagan Tentara Pelajar No. 62", rt:"01", rw:"08",
      kelurahan:"Ngaglik, Ngaglik, Sleman, D.I. Yogyakarta",
      kodepos:"55581", telp:"081311223344", email:"bagus.nugroho@mail.com", kancab:"Kanca Yogyakarta"
    },
    berkas: [
      { label:"KTP", file:"ktp-bagus.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bagus.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-bagus.pdf" }
    ]
  },
  {
    id: 19,
    tglPengajuan: "6 Agustus 2026",
    kesatuanPengaju: "PUSKERSIN",
    nomorBatch: "-",
    nomorAgenda: "0022/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/162/VIII/2026",
      instansi:"PUSKERSIN", tglSurat:"5 Agustus 2026"
    },
    dataPeserta: {
      nama:"Dewi Anjani", nrp:"199506252023212008", nik:"3174016506950167",
      npwp:"778899001100000",
      jk:"Perempuan", tglLahir:"25 Juni 1995", tmpLahir:"Jakarta",
      status:"PPPK", angkatan:"MABES TNI", unor:"MABES TNI", uker:"- MILSUK PAL TA1984/1985", pangkat:"GOL.II/D",
      tmt:"1 Februari 2023", nomorSkep:"SKEP/058/II/2023", tglSkep:"19 Januari 2023",
      alamat:"Jl. Kemang Timur No. 15", rt:"02", rw:"04",
      kelurahan:"Kemang, Mampang Prapatan, Jakarta Selatan, DKI Jakarta",
      kodepos:"12730", telp:"081255443322", email:"dewi.anjani@mail.com", kancab:"Kanca Jakarta Selatan"
    },
    berkas: [
      { label:"KTP", file:"ktp-dewi.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dewi.pdf" },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 20,
    tglPengajuan: "5 Agustus 2026",
    kesatuanPengaju: "Mabes TNI AU",
    nomorBatch: "-",
    nomorAgenda: "0023/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Ditolak",
    catatanApproval: "Kantor Cabang tidak sesuai dengan alamat domisili peserta.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/158/VIII/2026",
      instansi:"Mabes TNI AU", tglSurat:"4 Agustus 2026"
    },
    dataPeserta: {
      nama:"Fajar Nugroho", nrp:"165430", nik:"3273051108910178",
      npwp:"889900112200000",
      jk:"Laki-laki", tglLahir:"11 Agustus 1991", tmpLahir:"Bandung",
      status:"Prajurit", angkatan:"TNI AU", unor:"TNI AU", uker:"- KODIM 0827 REM 084/BJ", pangkat:"KOPTU",
      tmt:"1 Mei 2015", nomorSkep:"SKEP/152/V/2015", tglSkep:"20 April 2015",
      alamat:"Jl. Sukajadi Atas No. 88", rt:"05", rw:"01",
      kelurahan:"Sukajadi, Sukajadi, Kota Bandung, Jawa Barat",
      kodepos:"40162", telp:"081366554433", email:"fajar.nugroho@mail.com", kancab:"Kanca Bandung"
    },
    berkas: [
      { label:"KTP", file:"ktp-fajar.jpg" },
      { label:"Surat Pengangkatan Pertama", file:null },
      { label:"Surat Pengantar", file:null }
    ]
  },
  {
    id: 21,
    tglPengajuan: "4 Agustus 2026",
    kesatuanPengaju: "Kementerian Pertahanan",
    nomorBatch: "-",
    nomorAgenda: "0024/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Diterima",
    catatanApproval: "Data golongan dan TMT sesuai SK kepegawaian.",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/154/VIII/2026",
      instansi:"Kementerian Pertahanan", tglSurat:"3 Agustus 2026"
    },
    dataPeserta: {
      nama:"Siti Alifah Zahra", nrp:"198512052010122003", nik:"3175054512850189",
      npwp:"9900112233000189",
      jk:"Perempuan", tglLahir:"5 Desember 1985", tmpLahir:"Jakarta",
      status:"PNS", angkatan:"KEMHAN", unor:"KEMHAN", uker:"- MILSUK ARHANUD TA 1984/1985", pangkat:"GOL.IV/A",
      tmt:"1 Desember 2010", nomorSkep:"SKEP/365/XII/2010", tglSkep:"22 November 2010",
      alamat:"Jl. Ciracas Baru No. 26", rt:"08", rw:"05",
      kelurahan:"Cibubur, Ciracas, Jakarta Timur, DKI Jakarta",
      kodepos:"13720", telp:"081288997755", email:"siti.alifah@mail.com", kancab:"Kanca Jakarta Timur"
    },
    berkas: [
      { label:"KTP", file:"ktp-siti-alifah.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-siti-alifah.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-siti-alifah.pdf" }
    ]
  },
  {
    id: 22,
    tglPengajuan: "3 Agustus 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "-",
    nomorAgenda: "0025/wirata.atmaja",
    jenis: "Perorangan",
    approvalStatus: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Perorangan", nomorSurat:"B/150/VIII/2026",
      instansi:"Mabes Polri", tglSurat:"2 Agustus 2026"
    },
    dataPeserta: {
      nama:"Reza Maulana", nrp:"91078345", nik:"3578050707930190",
      npwp:"112233445500000",
      jk:"Laki-laki", tglLahir:"7 Juli 1993", tmpLahir:"Surabaya",
      status:"Prajurit", angkatan:"POLRI", unor:"POLRI", uker:"- KOMANDO RESORT KEPOLISIAN 1084 JOMBANG", pangkat:"IPDA",
      tmt:"1 September 2018", nomorSkep:"SKEP/276/IX/2018", tglSkep:"21 Agustus 2018",
      alamat:"Jl. Rungkut Industri No. 40", rt:"04", rw:"03",
      kelurahan:"Rungkut, Rungkut, Kota Surabaya, Jawa Timur",
      kodepos:"60293", telp:"081377665544", email:"reza.maulana@mail.com", kancab:"Kanca Surabaya"
    },
    berkas: [
      { label:"KTP", file:"ktp-reza.jpg" },
      { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-reza.pdf" },
      { label:"Surat Pengantar", file:"surat-pengantar-reza.pdf" }
    ]
  }
];

const DATA_UPLOAD_BATCH = [
  /* 12 batch contoh berikutnya (id 4-15), masing-masing dari Kesatuan Pengaju
     yang berbeda. Urutan terbaru di atas, sama seperti hasil submit baru.
     Statusnya disebar supaya setiap layar punya data untuk dicoba:
       Belum Terverifikasi (3) → antrean Verifikasi Kolektif
       Tertunda (3)            → antrean Approval Pendaftaran Peserta Baru
       Diterima (4)            → muncul di Daftar Nominatif
       Ditolak (1) dan Ditolak Verifikasi (1) → memuat catatan penolakan
     Satu batch memuat satu SKEP (nomor, tanggal, dan TMT sama untuk semua
     peserta) dan satu kesatuan. Kode angkatan/UNOR 1-6 mengikuti urutan
     dropdown, kode pangkat = digit angkatan + kode SPP_PANGKAT, sedangkan kode
     kesatuan dan kode kancab di luar contoh template adalah kode dummy. */
  {
    id: 15,
    tglPengajuan: "12 Oktober 2026",
    kesatuanPengaju: "Polres Metro Bekasi Kota",
    nomorBatch: "B-KOLEKTIF/2026/10120015",
    nomorAgenda: "B/288/X/2026/0037/wirata.atmaja",
    status: "Belum Terverifikasi",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/288/X/2026",
      instansi:"Polres Metro Bekasi Kota", tglSurat:"9 Oktober 2026"
    },
    peserta: [
      { nrp:"26062802", nama:"Hendra Gunawan", suamiIstri:"Ny. Ika Lestari", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPDA", kdPangkat:"4771", noSkep:"KEP/2359/X/2026", tglSkep:"09/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLRES METRO BEKASI KOTA", kdKesatuan:"210101", kdKancab:"8000",
        jnsKel:"1", tmpLahir:"Jakarta", tglLahir:"29/06/2003",
        alamat:"Jl. Melati No. 26", kelurahan:"Harapan Jaya", kecamatan:"Bekasi Utara",
        kota:"Kota Bekasi", propinsi:"Jawa Barat",
        noHp:"089807972336", email:"hendra.gunawan03@gmail.com", nik:"3275062906036080", npwp:"90.915.783.6-358.000",
        berkas:[
          { label:"KTP", file:"ktp-hendra.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-hendra.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-hendra.pdf" }
        ] },
      { nrp:"26028028", nama:"Bryan Budi Lubis", suamiIstri:"Ny. Zahra Saraswati", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPDA", kdPangkat:"4771", noSkep:"KEP/2359/X/2026", tglSkep:"09/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLRES METRO BEKASI KOTA", kdKesatuan:"210101", kdKancab:"8000",
        jnsKel:"1", tmpLahir:"Pontianak", tglLahir:"28/02/1999",
        alamat:"Jl. Veteran No. 118", kelurahan:"Harapan Jaya", kecamatan:"Bekasi Utara",
        kota:"Kota Bekasi", propinsi:"Jawa Barat",
        noHp:"081846867672", email:"bryan.lubis99@gmail.com", nik:"3275062802992305", npwp:"88.663.159.1-868.000",
        berkas:[
          { label:"KTP", file:"ktp-bryan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bryan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-bryan.pdf" }
        ] },
      { nrp:"26037410", nama:"Joko Santoso", suamiIstri:"Ny. Vira Maryani", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPTU", kdPangkat:"4772", noSkep:"KEP/2359/X/2026", tglSkep:"09/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLRES METRO BEKASI KOTA", kdKesatuan:"210101", kdKancab:"8000",
        jnsKel:"1", tmpLahir:"Banjarmasin", tglLahir:"12/03/2002",
        alamat:"Jl. Diponegoro No. 96", kelurahan:"Jatiasih", kecamatan:"Jatiasih",
        kota:"Kota Bekasi", propinsi:"Jawa Barat",
        noHp:"081892975664", email:"joko.santoso02@gmail.com", nik:"3275011203024773", npwp:"78.781.415.4-604.000",
        berkas:[
          { label:"KTP", file:"ktp-joko.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-joko.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-joko.pdf" }
        ] },
      { nrp:"26116044", nama:"Endah Setyowati", suamiIstri:"Tn. Satria Purwanto", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPDA", kdPangkat:"4771", noSkep:"KEP/2359/X/2026", tglSkep:"09/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLRES METRO BEKASI KOTA", kdKesatuan:"210101", kdKancab:"8000",
        jnsKel:"2", tmpLahir:"Surabaya", tglLahir:"03/11/1999",
        alamat:"Jl. Pattimura No. 87", kelurahan:"Kranji", kecamatan:"Bekasi Barat",
        kota:"Kota Bekasi", propinsi:"Jawa Barat",
        noHp:"081846999434", email:"endah.setyowati99@mail.com", nik:"3275054311998836", npwp:"39.767.847.1-107.000",
        berkas:[
          { label:"KTP", file:"ktp-endah.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-endah.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-endah.pdf" }
        ] }
    ]
  },
  {
    id: 14,
    tglPengajuan: "9 Oktober 2026",
    kesatuanPengaju: "Lantamal V Surabaya",
    nomorBatch: "B-KOLEKTIF/2026/10090014",
    nomorAgenda: "B/283/X/2026/0036/wirata.atmaja",
    status: "Belum Terverifikasi",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/283/X/2026",
      instansi:"Lantamal V Surabaya", tglSurat:"8 Oktober 2026"
    },
    peserta: [
      { nrp:"26014294", nama:"Aldi Putra Widodo", suamiIstri:"Ny. Kirana Rahayu", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/1675/X/2026", tglSkep:"08/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"LANTAMAL V SURABAYA", kdKesatuan:"121005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Jakarta", tglLahir:"21/01/1995",
        alamat:"Jl. Pahlawan No. 57", kelurahan:"Keputran", kecamatan:"Tegalsari",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"082284447919", email:"aldi.widodo95@gmail.com", nik:"3578052101953553", npwp:"44.724.963.8-794.000",
        berkas:[
          { label:"KTP", file:"ktp-aldi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-aldi.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26104874", nama:"Agus Hermawan", suamiIstri:"Ny. Yasmin Puspitasari", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETDA", kdPangkat:"2771", noSkep:"KEP/1675/X/2026", tglSkep:"08/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"LANTAMAL V SURABAYA", kdKesatuan:"121005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Magelang", tglLahir:"12/10/2001",
        alamat:"Jl. Veteran No. 35", kelurahan:"Keputran", kecamatan:"Tegalsari",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"089827794048", email:"agus.hermawan01@gmail.com", nik:"3578051210010587", npwp:"20.072.791.9-745.000",
        berkas:[
          { label:"KTP", file:"ktp-agus.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-agus.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26057725", nama:"Wahyu Maulana", suamiIstri:"Ny. Oktavia Sitorus", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/1675/X/2026", tglSkep:"08/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"LANTAMAL V SURABAYA", kdKesatuan:"121005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Manado", tglLahir:"19/05/1996",
        alamat:"Jl. Gajah Mada No. 1", kelurahan:"Wonokromo", kecamatan:"Wonokromo",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"087766545428", email:"wahyu.maulana96@mail.com", nik:"3578031905961867", npwp:"71.655.080.4-931.000",
        berkas:[
          { label:"KTP", file:"ktp-wahyu.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-wahyu.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-wahyu.pdf" }
        ] },
      { nrp:"26039119", nama:"Maya Siagian", suamiIstri:"Tn. Bambang Susanto", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/1675/X/2026", tglSkep:"08/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"LANTAMAL V SURABAYA", kdKesatuan:"121005", kdKancab:"7000",
        jnsKel:"2", tmpLahir:"Bekasi", tglLahir:"15/03/1997",
        alamat:"Jl. Sam Ratulangi No. 102", kelurahan:"Gayungan", kecamatan:"Gayungan",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"085729348420", email:"maya.siagian97@mail.com", nik:"3578065503975618", npwp:"3578065503975618",
        berkas:[
          { label:"KTP", file:"ktp-maya.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-maya.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26046290", nama:"Farhan Nasution", suamiIstri:"Ny. Hesti Damayanti", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/1675/X/2026", tglSkep:"08/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"LANTAMAL V SURABAYA", kdKesatuan:"121005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Bogor", tglLahir:"12/04/2000",
        alamat:"Jl. Melati No. 77", kelurahan:"Rungkut Kidul", kecamatan:"Rungkut",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"081485640884", email:"farhan.nasution00@gmail.com", nik:"3578011204002928", npwp:"34.308.910.1-922.000",
        berkas:[
          { label:"KTP", file:"ktp-farhan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-farhan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-farhan.pdf" }
        ] }
    ]
  },
  {
    id: 13,
    tglPengajuan: "7 Oktober 2026",
    kesatuanPengaju: "PUSKERSIN",
    nomorBatch: "B-KOLEKTIF/2026/10070013",
    nomorAgenda: "B/279/X/2026/0035/wirata.atmaja",
    status: "Belum Terverifikasi",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/279/X/2026",
      instansi:"PUSKERSIN", tglSurat:"6 Oktober 2026"
    },
    peserta: [
      { nrp:"199612172026111153", nama:"Haris Wahyu Hermawan", suamiIstri:"Ny. Utami Panjaitan", sts:"3", unor:"5", angkatan:"5",
        pangkat:"GOL.III/A", kdPangkat:"7321", noSkep:"KEP/2035/X/2026", tglSkep:"06/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"PUSKERSIN", kdKesatuan:"100002", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Jember", tglLahir:"17/12/1996",
        alamat:"Jl. Veteran No. 14", kelurahan:"Cibubur", kecamatan:"Ciracas",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"089778732113", email:"haris.hermawan96@outlook.com", nik:"3175011712963725", npwp:"67.481.230.9-642.000",
        berkas:[
          { label:"KTP", file:"ktp-haris.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-haris.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-haris.pdf" }
        ] },
      { nrp:"199506172026112832", nama:"Putri Siregar", suamiIstri:"Tn. Farhan Siregar", sts:"3", unor:"5", angkatan:"5",
        pangkat:"GOL.III/A", kdPangkat:"7321", noSkep:"KEP/2035/X/2026", tglSkep:"06/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"PUSKERSIN", kdKesatuan:"100002", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Bogor", tglLahir:"17/06/1995",
        alamat:"Jl. Gatot Subroto No. 93", kelurahan:"Cibubur", kecamatan:"Ciracas",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"087820419503", email:"putri.siregar95@gmail.com", nik:"3175015706950254", npwp:"47.226.320.1-128.000",
        berkas:[
          { label:"KTP", file:"ktp-putri.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-putri.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-putri.pdf" }
        ] },
      { nrp:"200311042026112007", nama:"Utami Wulandari", suamiIstri:"Tn. Febri Saputra", sts:"3", unor:"5", angkatan:"5",
        pangkat:"GOL.III/A", kdPangkat:"7321", noSkep:"KEP/2035/X/2026", tglSkep:"06/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"PUSKERSIN", kdKesatuan:"100002", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Manado", tglLahir:"04/11/2003",
        alamat:"Jl. Imam Bonjol No. 57", kelurahan:"Pulo Gadung", kecamatan:"Pulo Gadung",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081902144669", email:"utami.wulandari03@gmail.com", nik:"3175064411039005", npwp:"62.317.303.1-955.000",
        berkas:[
          { label:"KTP", file:"ktp-utami.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-utami.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-utami.pdf" }
        ] },
      { nrp:"199111182026112131", nama:"Larasati Saraswati", suamiIstri:"Tn. Imam Prabowo", sts:"3", unor:"5", angkatan:"5",
        pangkat:"GOL.III/C", kdPangkat:"7323", noSkep:"KEP/2035/X/2026", tglSkep:"06/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"PUSKERSIN", kdKesatuan:"100002", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Malang", tglLahir:"18/11/1991",
        alamat:"Jl. Anggrek No. 85", kelurahan:"Jatinegara", kecamatan:"Jatinegara",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"082238360917", email:"larasati.saraswati91@gmail.com", nik:"3175055811915676", npwp:"3175055811915676",
        berkas:[
          { label:"KTP", file:"ktp-larasati.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-larasati.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-larasati.pdf" }
        ] }
    ]
  },
  {
    id: 12,
    tglPengajuan: "5 Oktober 2026",
    kesatuanPengaju: "Polda Metro Jaya",
    nomorBatch: "B-KOLEKTIF/2026/10050012",
    nomorAgenda: "B/274/X/2026/0034/wirata.atmaja",
    status: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/274/X/2026",
      instansi:"Polda Metro Jaya", tglSurat:"2 Oktober 2026"
    },
    peserta: [
      { nrp:"26066697", nama:"Joko Purnomo", suamiIstri:"Ny. Maya Saraswati", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPDA", kdPangkat:"4771", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Madiun", tglLahir:"16/06/2003",
        alamat:"Jl. Merdeka No. 6", kelurahan:"Kemang", kecamatan:"Mampang Prapatan",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"081412209588", email:"joko.purnomo03@gmail.com", nik:"3174011606032956", npwp:"18.398.146.3-641.000",
        berkas:[
          { label:"KTP", file:"ktp-joko.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-joko.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-joko.pdf" }
        ] },
      { nrp:"26088136", nama:"Budi Nugroho", suamiIstri:"Ny. Hani Simanjuntak", sts:"1", unor:"4", angkatan:"4",
        pangkat:"AKP", kdPangkat:"4773", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Bekasi", tglLahir:"15/08/1998",
        alamat:"Jl. Kaliurang No. 68", kelurahan:"Pasar Minggu", kecamatan:"Pasar Minggu",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"085290189523", email:"budi.nugroho98@mail.com", nik:"3174051508982678", npwp:"07.442.778.6-932.000",
        berkas:[
          { label:"KTP", file:"ktp-budi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-budi.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-budi.pdf" }
        ] },
      { nrp:"26056836", nama:"Joko Setiawan", suamiIstri:"Ny. Hesti Agustina", sts:"1", unor:"4", angkatan:"4",
        pangkat:"AKP", kdPangkat:"4773", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Palembang", tglLahir:"15/05/1993",
        alamat:"Jl. Cendrawasih No. 138", kelurahan:"Pasar Minggu", kecamatan:"Pasar Minggu",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"081326463237", email:"joko.setiawan93@mail.com", nik:"3174051505936364", npwp:"32.140.829.9-952.000",
        berkas:[
          { label:"KTP", file:"ktp-joko.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-joko.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-joko.pdf" }
        ] },
      { nrp:"26047488", nama:"Tari Eka", suamiIstri:"Tn. Komang Siregar", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPDA", kdPangkat:"4771", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"2", tmpLahir:"Madiun", tglLahir:"11/04/2000",
        alamat:"Jl. Sudirman No. 22", kelurahan:"Tebet Barat", kecamatan:"Tebet",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"085227185038", email:"tari.eka00@yahoo.co.id", nik:"3174065104004982", npwp:"3174065104004982",
        berkas:[
          { label:"KTP", file:"ktp-tari.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-tari.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-tari.pdf" }
        ] },
      { nrp:"26057404", nama:"Dani Hartono", suamiIstri:"Ny. Bella Sihombing", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPTU", kdPangkat:"4772", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Pontianak", tglLahir:"10/05/1995",
        alamat:"Jl. Pemuda No. 36", kelurahan:"Cilandak Barat", kecamatan:"Cilandak",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"081519906777", email:"dani.hartono95@gmail.com", nik:"3174041005951975", npwp:"04.467.514.8-822.000",
        berkas:[
          { label:"KTP", file:"ktp-dani.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dani.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-dani.pdf" }
        ] },
      { nrp:"26126177", nama:"Hendra Supriyadi", suamiIstri:"Ny. Laila Maryani", sts:"1", unor:"4", angkatan:"4",
        pangkat:"IPTU", kdPangkat:"4772", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Medan", tglLahir:"03/12/2001",
        alamat:"Jl. Ahmad Yani No. 114", kelurahan:"Senayan", kecamatan:"Kebayoran Baru",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"081756071682", email:"hendra.supriyadi01@mail.com", nik:"3174020312015041", npwp:"75.204.390.0-390.000",
        berkas:[
          { label:"KTP", file:"ktp-hendra.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-hendra.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26058532", nama:"Iqbal Putra Purwanto", suamiIstri:"Ny. Shinta Wulandari", sts:"1", unor:"4", angkatan:"4",
        pangkat:"AKP", kdPangkat:"4773", noSkep:"KEP/1696/X/2026", tglSkep:"02/10/2026", tmtSkep:"1/11/2026",
        kesatuan:"POLDA METRO JAYA", kdKesatuan:"210001", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Malang", tglLahir:"06/05/1993",
        alamat:"Jl. Dahlia No. 57", kelurahan:"Pondok Pinang", kecamatan:"Kebayoran Lama",
        kota:"Jakarta Selatan", propinsi:"DKI Jakarta",
        noHp:"081983368016", email:"iqbal.purwanto93@yahoo.co.id", nik:"3174070605932443", npwp:"14.346.482.6-228.000",
        berkas:[
          { label:"KTP", file:"ktp-iqbal.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-iqbal.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-iqbal.pdf" }
        ] }
    ]
  },
  {
    id: 11,
    tglPengajuan: "28 September 2026",
    kesatuanPengaju: "Kodam V/Brawijaya",
    nomorBatch: "B-KOLEKTIF/2026/09280011",
    nomorAgenda: "B/266/IX/2026/0033/wirata.atmaja",
    status: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/266/IX/2026",
      instansi:"Kodam V/Brawijaya", tglSurat:"25 September 2026"
    },
    peserta: [
      { nrp:"26129738", nama:"Deni Firmansyah", suamiIstri:"Ny. Bella Hutagalung", sts:"1", unor:"1", angkatan:"1",
        pangkat:"KAPTEN", kdPangkat:"1773", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Kediri", tglLahir:"23/12/1997",
        alamat:"Jl. Mawar No. 84", kelurahan:"Gubeng", kecamatan:"Gubeng",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"081705794359", email:"deni.firmansyah97@gmail.com", nik:"3578022312973285", npwp:"13.024.850.5-150.000",
        berkas:[
          { label:"KTP", file:"ktp-deni.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-deni.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26102921", nama:"Citra Panjaitan", suamiIstri:"Tn. Iqbal Sutrisno", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETDA", kdPangkat:"1771", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"2", tmpLahir:"Medan", tglLahir:"13/10/1997",
        alamat:"Jl. Kartini No. 112", kelurahan:"Gayungan", kecamatan:"Gayungan",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"081514633846", email:"citra.panjaitan97@mail.com", nik:"3578065310975952", npwp:"94.087.700.1-544.000",
        berkas:[
          { label:"KTP", file:"ktp-citra.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-citra.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-citra.pdf" }
        ] },
      { nrp:"26055287", nama:"Putri Ratna Wulandari", suamiIstri:"Tn. Surya Kurniawan", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETTU", kdPangkat:"1772", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"2", tmpLahir:"Malang", tglLahir:"02/05/1995",
        alamat:"Jl. Flamboyan No. 92", kelurahan:"Keputran", kecamatan:"Tegalsari",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"089762390138", email:"putri.wulandari95@gmail.com", nik:"3578054205959806", npwp:"20.458.024.7-751.000",
        berkas:[
          { label:"KTP", file:"ktp-putri.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-putri.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-putri.pdf" }
        ] },
      { nrp:"26013760", nama:"Yoga Putra Alamsyah", suamiIstri:"Ny. Wulan Panjaitan", sts:"1", unor:"1", angkatan:"1",
        pangkat:"KAPTEN", kdPangkat:"1773", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Surabaya", tglLahir:"10/01/1998",
        alamat:"Jl. Cendrawasih No. 73", kelurahan:"Keputran", kecamatan:"Tegalsari",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"08181663246", email:"yoga.alamsyah98@mail.com", nik:"3578051001980367", npwp:"54.131.229.4-867.000",
        berkas:[
          { label:"KTP", file:"ktp-yoga.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-yoga.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-yoga.pdf" }
        ] },
      { nrp:"26023560", nama:"Fikri Aji Ramadhan", suamiIstri:"Ny. Eka Fitriani", sts:"1", unor:"1", angkatan:"1",
        pangkat:"MAYOR", kdPangkat:"1881", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Bekasi", tglLahir:"20/02/1989",
        alamat:"Jl. Kamboja No. 73", kelurahan:"Tenggilis Mejoyo", kecamatan:"Tenggilis Mejoyo",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"08211311947", email:"fikri.ramadhan89@gmail.com", nik:"3578072002893498", npwp:"3578072002893498",
        berkas:[
          { label:"KTP", file:"ktp-fikri.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fikri.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-fikri.pdf" }
        ] },
      { nrp:"26032795", nama:"Kadek Budi Permana", suamiIstri:"Ny. Larasati Siregar", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETDA", kdPangkat:"1771", noSkep:"KEP/2323/IX/2026", tglSkep:"25/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM V/BRAWIJAYA", kdKesatuan:"111005", kdKancab:"7000",
        jnsKel:"1", tmpLahir:"Bandung", tglLahir:"17/03/2004",
        alamat:"Jl. Mawar No. 158", kelurahan:"Wonokromo", kecamatan:"Wonokromo",
        kota:"Kota Surabaya", propinsi:"Jawa Timur",
        noHp:"081330816410", email:"kadek.permana04@gmail.com", nik:"3578031703048857", npwp:"86.346.906.4-299.000",
        berkas:[
          { label:"KTP", file:"ktp-kadek.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-kadek.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-kadek.pdf" }
        ] }
    ]
  },
  {
    id: 10,
    tglPengajuan: "21 September 2026",
    kesatuanPengaju: "Mabes TNI AU",
    nomorBatch: "B-KOLEKTIF/2026/09210010",
    nomorAgenda: "B/258/IX/2026/0032/wirata.atmaja",
    status: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/258/IX/2026",
      instansi:"Mabes TNI AU", tglSurat:"18 September 2026"
    },
    peserta: [
      { nrp:"200111142026101869", nama:"Satria Nur Susanto", suamiIstri:"Ny. Sri Handayani", sts:"2", unor:"3", angkatan:"3",
        pangkat:"GOL.II/B", kdPangkat:"7312", noSkep:"KEP/1656/IX/2026", tglSkep:"18/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AU", kdKesatuan:"130001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Garut", tglLahir:"14/11/2001",
        alamat:"Jl. Imam Bonjol No. 63", kelurahan:"Pulo Gadung", kecamatan:"Pulo Gadung",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"082314332966", email:"satria.susanto01@gmail.com", nik:"3175061411014108", npwp:"30.221.763.1-062.000",
        berkas:[
          { label:"KTP", file:"ktp-satria.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-satria.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-satria.pdf" }
        ] },
      { nrp:"199604212026102950", nama:"Elsa Utami", suamiIstri:"Tn. Wawan Sitorus", sts:"2", unor:"3", angkatan:"3",
        pangkat:"GOL.III/A", kdPangkat:"7321", noSkep:"KEP/1656/IX/2026", tglSkep:"18/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AU", kdKesatuan:"130001", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Denpasar", tglLahir:"21/04/1996",
        alamat:"Jl. Sam Ratulangi No. 119", kelurahan:"Cawang", kecamatan:"Kramat Jati",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081983830109", email:"elsa.utami96@mail.com", nik:"3175026104966457", npwp:"30.221.699.4-955.000",
        berkas:[
          { label:"KTP", file:"ktp-elsa.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-elsa.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-elsa.pdf" }
        ] },
      { nrp:"200201302026101470", nama:"Surya Maulana", suamiIstri:"Ny. Fitri Utami", sts:"2", unor:"3", angkatan:"3",
        pangkat:"GOL.II/B", kdPangkat:"7312", noSkep:"KEP/1656/IX/2026", tglSkep:"18/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AU", kdKesatuan:"130001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Madiun", tglLahir:"30/01/2002",
        alamat:"Jl. Kamboja No. 84", kelurahan:"Jatinegara", kecamatan:"Jatinegara",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"085245938180", email:"surya.maulana02@gmail.com", nik:"3175053001023983", npwp:"40.844.209.2-970.000",
        berkas:[
          { label:"KTP", file:"ktp-surya.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-surya.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"199709212026101707", nama:"Fauzi Siregar", suamiIstri:"Ny. Salsabila Oktaviani", sts:"2", unor:"3", angkatan:"3",
        pangkat:"GOL.III/A", kdPangkat:"7321", noSkep:"KEP/1656/IX/2026", tglSkep:"18/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AU", kdKesatuan:"130001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Pontianak", tglLahir:"21/09/1997",
        alamat:"Jl. Gatot Subroto No. 51", kelurahan:"Pondok Bambu", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"085722957398", email:"fauzi.siregar97@mail.com", nik:"3175042109971253", npwp:"3175042109971253",
        berkas:[
          { label:"KTP", file:"ktp-fauzi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fauzi.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-fauzi.pdf" }
        ] },
      { nrp:"199110272026101510", nama:"Imam Wibowo", suamiIstri:"Ny. Kartika Siagian", sts:"2", unor:"3", angkatan:"3",
        pangkat:"GOL.III/B", kdPangkat:"7322", noSkep:"KEP/1656/IX/2026", tglSkep:"18/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AU", kdKesatuan:"130001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Magelang", tglLahir:"27/10/1991",
        alamat:"Jl. Sam Ratulangi No. 119", kelurahan:"Kalisari", kecamatan:"Pasar Rebo",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"089531569501", email:"imam.wibowo91@mail.com", nik:"3175072710916523", npwp:"00.317.455.7-922.000",
        berkas:[
          { label:"KTP", file:"ktp-imam.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-imam.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-imam.pdf" }
        ] }
    ]
  },
  {
    id: 9,
    tglPengajuan: "17 September 2026",
    kesatuanPengaju: "Polda Jawa Tengah",
    nomorBatch: "B-KOLEKTIF/2026/09170009",
    nomorAgenda: "B/255/IX/2026/0031/wirata.atmaja",
    status: "Ditolak Verifikasi",
    catatanApproval: "",
    catatanVerifikasi: "Surat Pengangkatan Pertama sebagian peserta belum lengkap, mohon dilengkapi lalu ajukan ulang.",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/255/IX/2026",
      instansi:"Polda Jawa Tengah", tglSurat:"16 September 2026"
    },
    peserta: [
      { nrp:"26081473", nama:"Desi Ratna", suamiIstri:"Tn. Eko Alamsyah", sts:"1", unor:"4", angkatan:"4",
        pangkat:"ABRIP", kdPangkat:"4556", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"2", tmpLahir:"Garut", tglLahir:"17/08/2002",
        alamat:"Jl. Hayam Wuruk No. 139", kelurahan:"Tembalang", kecamatan:"Tembalang",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"081825718567", email:"desi.ratna02@mail.com", nik:"3374015708024648", npwp:"92.385.758.9-414.000",
        berkas:[
          { label:"KTP", file:"ktp-desi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:null },
          { label:"Surat Pengantar", file:"surat-pengantar-desi.pdf" }
        ] },
      { nrp:"26111427", nama:"Larasati Indah Utami", suamiIstri:"Tn. Febri Purnomo", sts:"1", unor:"4", angkatan:"4",
        pangkat:"ABRIPDA", kdPangkat:"4554", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"2", tmpLahir:"Yogyakarta", tglLahir:"06/11/1999",
        alamat:"Jl. Imam Bonjol No. 54", kelurahan:"Candisari", kecamatan:"Candisari",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"081890907098", email:"larasati.utami99@gmail.com", nik:"3374034611997015", npwp:"3374034611997015",
        berkas:[
          { label:"KTP", file:"ktp-larasati.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-larasati.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26125915", nama:"Ahmad Simanjuntak", suamiIstri:"Ny. Ayu Panjaitan", sts:"1", unor:"4", angkatan:"4",
        pangkat:"BHARADA", kdPangkat:"4551", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"1", tmpLahir:"Yogyakarta", tglLahir:"12/12/2002",
        alamat:"Jl. Slamet Riyadi No. 159", kelurahan:"Tembalang", kecamatan:"Tembalang",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"089826055668", email:"ahmad.simanjuntak02@gmail.com", nik:"3374011212025087", npwp:"75.939.844.5-119.000",
        berkas:[
          { label:"KTP", file:"ktp-ahmad.jpg" },
          { label:"Surat Pengangkatan Pertama", file:null },
          { label:"Surat Pengantar", file:"surat-pengantar-ahmad.pdf" }
        ] },
      { nrp:"26041566", nama:"Dani Ardiansyah", suamiIstri:"Ny. Mega Lestari", sts:"1", unor:"4", angkatan:"4",
        pangkat:"BHARAKA", kdPangkat:"4553", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"1", tmpLahir:"Banyuwangi", tglLahir:"05/04/2000",
        alamat:"Jl. Kamboja No. 58", kelurahan:"Banyumanik", kecamatan:"Banyumanik",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"081694456286", email:"dani.ardiansyah00@gmail.com", nik:"3374020504005609", npwp:"3374020504005609",
        berkas:[
          { label:"KTP", file:"ktp-dani.jpg" },
          { label:"Surat Pengangkatan Pertama", file:null },
          { label:"Surat Pengantar", file:"surat-pengantar-dani.pdf" }
        ] },
      { nrp:"26057979", nama:"Fauzi Setiawan", suamiIstri:"Ny. Wulan Fitriani", sts:"1", unor:"4", angkatan:"4",
        pangkat:"BHARAKA", kdPangkat:"4553", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"1", tmpLahir:"Pontianak", tglLahir:"02/05/2004",
        alamat:"Jl. Cut Nyak Dien No. 23", kelurahan:"Sampangan", kecamatan:"Gajahmungkur",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"082246586061", email:"fauzi.setiawan04@gmail.com", nik:"3374050205047242", npwp:"3374050205047242",
        berkas:[
          { label:"KTP", file:"ktp-fauzi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fauzi.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26116590", nama:"Bagus Heri Hasibuan", suamiIstri:"Ny. Novita Fitriani", sts:"1", unor:"4", angkatan:"4",
        pangkat:"BHARATU", kdPangkat:"4552", noSkep:"KEP/2530/IX/2026", tglSkep:"16/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"POLDA JAWA TENGAH", kdKesatuan:"210004", kdKancab:"1100",
        jnsKel:"1", tmpLahir:"Manado", tglLahir:"02/11/2004",
        alamat:"Jl. Melati No. 111", kelurahan:"Candisari", kecamatan:"Candisari",
        kota:"Kota Semarang", propinsi:"Jawa Tengah",
        noHp:"085673640746", email:"bagus.hasibuan04@gmail.com", nik:"3374030211047973", npwp:"93.316.408.4-095.000",
        berkas:[
          { label:"KTP", file:"ktp-bagus.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bagus.pdf" },
          { label:"Surat Pengantar", file:null }
        ] }
    ]
  },
  {
    id: 8,
    tglPengajuan: "14 September 2026",
    kesatuanPengaju: "Kodam IX/Udayana",
    nomorBatch: "B-KOLEKTIF/2026/09140008",
    nomorAgenda: "B/250/IX/2026/0030/wirata.atmaja",
    status: "Ditolak",
    catatanApproval: "Nomor SKEP pada sebagian peserta tidak sesuai dengan surat pengantar, mohon diajukan ulang.",
    tglApproval: "18 September 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/250/IX/2026",
      instansi:"Kodam IX/Udayana", tglSurat:"11 September 2026"
    },
    peserta: [
      { nrp:"26087117", nama:"Wayan Adi Widodo", suamiIstri:"Ny. Anggun Utami", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERDA", kdPangkat:"1551", noSkep:"KEP/2146/IX/2026", tglSkep:"11/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM IX/UDAYANA", kdKesatuan:"111009", kdKancab:"1400",
        jnsKel:"1", tmpLahir:"Bandung", tglLahir:"10/08/1999",
        alamat:"Jl. Mawar No. 164", kelurahan:"Renon", kecamatan:"Denpasar Selatan",
        kota:"Kota Denpasar", propinsi:"Bali",
        noHp:"082359743429", email:"wayan.widodo99@gmail.com", nik:"5171021008993886", npwp:"01.331.565.6-161.000",
        berkas:[
          { label:"KTP", file:"ktp-wayan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-wayan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-wayan.pdf" }
        ] },
      { nrp:"26093654", nama:"Putu Adi Sitorus", suamiIstri:"Ny. Melati Kusumawardani", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERTU", kdPangkat:"1552", noSkep:"KEP/2146/IX/2026", tglSkep:"11/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM IX/UDAYANA", kdKesatuan:"111009", kdKancab:"1400",
        jnsKel:"1", tmpLahir:"Jakarta", tglLahir:"05/09/2000",
        alamat:"Jl. Cendrawasih No. 108", kelurahan:"Sumerta Kelod", kecamatan:"Denpasar Timur",
        kota:"Kota Denpasar", propinsi:"Bali",
        noHp:"087881167784", email:"putu.sitorus00@mail.com", nik:"5171060509001065", npwp:"55.243.896.5-942.000",
        berkas:[
          { label:"KTP", file:"ktp-putu.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-putu.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-putu.pdf" }
        ] },
      { nrp:"26025306", nama:"Laila Ayu Rahayu", suamiIstri:"Tn. Farhan Napitupulu", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERTU", kdPangkat:"1552", noSkep:"KEP/2146/IX/2026", tglSkep:"11/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM IX/UDAYANA", kdKesatuan:"111009", kdKancab:"1400",
        jnsKel:"2", tmpLahir:"Makassar", tglLahir:"26/02/1998",
        alamat:"Jl. Pemuda No. 49", kelurahan:"Renon", kecamatan:"Denpasar Selatan",
        kota:"Kota Denpasar", propinsi:"Bali",
        noHp:"081121330634", email:"laila.rahayu98@gmail.com", nik:"5171026602985626", npwp:"87.030.740.1-351.000",
        berkas:[
          { label:"KTP", file:"ktp-laila.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-laila.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26116924", nama:"Bagas Simanjuntak", suamiIstri:"Ny. Wulan Setyowati", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERTU", kdPangkat:"1552", noSkep:"KEP/2146/IX/2026", tglSkep:"11/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM IX/UDAYANA", kdKesatuan:"111009", kdKancab:"1400",
        jnsKel:"1", tmpLahir:"Tangerang", tglLahir:"06/11/2002",
        alamat:"Jl. Hayam Wuruk No. 65", kelurahan:"Renon", kecamatan:"Denpasar Selatan",
        kota:"Kota Denpasar", propinsi:"Bali",
        noHp:"081646141076", email:"bagas.simanjuntak02@yahoo.co.id", nik:"5171020611028857", npwp:"26.142.014.6-823.000",
        berkas:[
          { label:"KTP", file:"ktp-bagas.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bagas.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-bagas.pdf" }
        ] }
    ]
  },
  {
    id: 7,
    tglPengajuan: "10 September 2026",
    kesatuanPengaju: "Lanud Halim Perdanakusuma",
    nomorBatch: "B-KOLEKTIF/2026/09100007",
    nomorAgenda: "B/245/IX/2026/0029/wirata.atmaja",
    status: "Diterima",
    catatanApproval: "Nomor SKEP dan tanggal lahir peserta sudah sesuai, disetujui.",
    tglApproval: "15 September 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/245/IX/2026",
      instansi:"Lanud Halim Perdanakusuma", tglSurat:"9 September 2026"
    },
    peserta: [
      { nrp:"26057413", nama:"Salsabila Suardana", suamiIstri:"Tn. Joko Simanjuntak", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETTU", kdPangkat:"3772", noSkep:"KEP/2091/IX/2026", tglSkep:"09/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"LANUD HALIM PERDANAKUSUMA", kdKesatuan:"131001", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Malang", tglLahir:"20/05/1997",
        alamat:"Jl. Pemuda No. 42", kelurahan:"Pondok Bambu", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"089849349557", email:"salsabila.suardana97@mail.com", nik:"3175046005973204", npwp:"3175046005973204",
        berkas:[
          { label:"KTP", file:"ktp-salsabila.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-salsabila.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-salsabila.pdf" }
        ] },
      { nrp:"26019880", nama:"Dedi Nur Kurniawan", suamiIstri:"Ny. Yulia Rahayu", sts:"1", unor:"3", angkatan:"3",
        pangkat:"MAYOR", kdPangkat:"3881", noSkep:"KEP/2091/IX/2026", tglSkep:"09/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"LANUD HALIM PERDANAKUSUMA", kdKesatuan:"131001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Cirebon", tglLahir:"13/01/1994",
        alamat:"Jl. Sudirman No. 122", kelurahan:"Jatinegara", kecamatan:"Jatinegara",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"085296216002", email:"dedi.kurniawan94@gmail.com", nik:"3175051301940607", npwp:"81.402.851.1-314.000",
        berkas:[
          { label:"KTP", file:"ktp-dedi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dedi.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-dedi.pdf" }
        ] },
      { nrp:"26057484", nama:"Irfan Gunawan", suamiIstri:"Ny. Endah Purnamasari", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETDA", kdPangkat:"3771", noSkep:"KEP/2091/IX/2026", tglSkep:"09/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"LANUD HALIM PERDANAKUSUMA", kdKesatuan:"131001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Surabaya", tglLahir:"04/05/2002",
        alamat:"Jl. Kaliurang No. 93", kelurahan:"Duren Sawit", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"082351491650", email:"irfan.gunawan02@gmail.com", nik:"3175030405020340", npwp:"68.265.745.5-757.000",
        berkas:[
          { label:"KTP", file:"ktp-irfan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-irfan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-irfan.pdf" }
        ] },
      { nrp:"26079484", nama:"Melati Safitri", suamiIstri:"Tn. Andi Suherman", sts:"1", unor:"3", angkatan:"3",
        pangkat:"KAPTEN", kdPangkat:"3773", noSkep:"KEP/2091/IX/2026", tglSkep:"09/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"LANUD HALIM PERDANAKUSUMA", kdKesatuan:"131001", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Denpasar", tglLahir:"10/07/1998",
        alamat:"Jl. Kartini No. 89", kelurahan:"Cibubur", kecamatan:"Ciracas",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"082372816691", email:"melati.safitri98@mail.com", nik:"3175015007984460", npwp:"61.161.500.3-065.000",
        berkas:[
          { label:"KTP", file:"ktp-melati.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-melati.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26069783", nama:"Kevin Gunawan", suamiIstri:"Ny. Ratna Siagian", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETKOL", kdPangkat:"3882", noSkep:"KEP/2091/IX/2026", tglSkep:"09/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"LANUD HALIM PERDANAKUSUMA", kdKesatuan:"131001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Jakarta", tglLahir:"23/06/1982",
        alamat:"Jl. Imam Bonjol No. 104", kelurahan:"Cibubur", kecamatan:"Ciracas",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081113073261", email:"kevin.gunawan82@gmail.com", nik:"3175012306826406", npwp:"3175012306826406",
        berkas:[
          { label:"KTP", file:"ktp-kevin.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-kevin.pdf" },
          { label:"Surat Pengantar", file:null }
        ] }
    ]
  },
  {
    id: 6,
    tglPengajuan: "8 September 2026",
    kesatuanPengaju: "Kodam III/Siliwangi",
    nomorBatch: "B-KOLEKTIF/2026/09080006",
    nomorAgenda: "B/241/IX/2026/0028/wirata.atmaja",
    status: "Diterima",
    catatanApproval: "Nomor SKEP dan tanggal lahir peserta sudah sesuai, disetujui.",
    tglApproval: "11 September 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/241/IX/2026",
      instansi:"Kodam III/Siliwangi", tglSurat:"7 September 2026"
    },
    peserta: [
      { nrp:"26102365", nama:"Iqbal Tri Nugroho", suamiIstri:"Ny. Sri Damayanti", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERKA", kdPangkat:"1553", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Padang", tglLahir:"04/10/1998",
        alamat:"Jl. Ahmad Yani No. 121", kelurahan:"Sukaluyu", kecamatan:"Cibeunying Kaler",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081440016574", email:"iqbal.nugroho98@mail.com", nik:"3273020410982311", npwp:"79.093.589.5-502.000",
        berkas:[
          { label:"KTP", file:"ktp-iqbal.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-iqbal.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-iqbal.pdf" }
        ] },
      { nrp:"26018273", nama:"Ningsih Maryani", suamiIstri:"Tn. Yudi Kusuma", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERTU", kdPangkat:"1552", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"2", tmpLahir:"Tangerang", tglLahir:"23/01/1996",
        alamat:"Jl. Pahlawan No. 135", kelurahan:"Antapani Kidul", kecamatan:"Antapani",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081516986964", email:"ningsih.maryani96@outlook.com", nik:"3273056301969698", npwp:"88.208.742.8-705.000",
        berkas:[
          { label:"KTP", file:"ktp-ningsih.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-ningsih.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-ningsih.pdf" }
        ] },
      { nrp:"26052382", nama:"Lukman Heri Napitupulu", suamiIstri:"Ny. Larasati Suardana", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERDA", kdPangkat:"1551", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Malang", tglLahir:"22/05/2003",
        alamat:"Jl. Hayam Wuruk No. 153", kelurahan:"Dago", kecamatan:"Coblong",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081175779089", email:"lukman.napitupulu03@mail.com", nik:"3273032205036706", npwp:"67.550.178.1-299.000",
        berkas:[
          { label:"KTP", file:"ktp-lukman.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-lukman.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26116302", nama:"Bambang Tri Utama", suamiIstri:"Ny. Sinta Puspitasari", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERDA", kdPangkat:"1551", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Yogyakarta", tglLahir:"19/11/2005",
        alamat:"Jl. Kartini No. 23", kelurahan:"Lebak Gede", kecamatan:"Coblong",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"085724640637", email:"bambang.utama05@mail.com", nik:"3273041911057511", npwp:"02.563.149.7-743.000",
        berkas:[
          { label:"KTP", file:"ktp-bambang.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bambang.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-bambang.pdf" }
        ] },
      { nrp:"26034934", nama:"Dani Artana", suamiIstri:"Ny. Vira Safitri", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERDA", kdPangkat:"1551", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Surakarta", tglLahir:"19/03/2004",
        alamat:"Jl. Gatot Subroto No. 109", kelurahan:"Lebak Gede", kecamatan:"Coblong",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081996171218", email:"dani.artana04@gmail.com", nik:"3273041903042854", npwp:"95.077.665.7-900.000",
        berkas:[
          { label:"KTP", file:"ktp-dani.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dani.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-dani.pdf" }
        ] },
      { nrp:"26092188", nama:"Gilang Sitorus", suamiIstri:"Ny. Anisa Siregar", sts:"1", unor:"1", angkatan:"1",
        pangkat:"SERTU", kdPangkat:"1552", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Palembang", tglLahir:"07/09/1997",
        alamat:"Jl. Sudirman No. 173", kelurahan:"Sukaluyu", kecamatan:"Cibeunying Kaler",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081757783773", email:"gilang.sitorus97@gmail.com", nik:"3273020709976879", npwp:"24.556.728.6-467.000",
        berkas:[
          { label:"KTP", file:"ktp-gilang.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-gilang.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-gilang.pdf" }
        ] },
      { nrp:"26079879", nama:"Bryan Maulana", suamiIstri:"Ny. Indah Nurhaliza", sts:"1", unor:"1", angkatan:"1",
        pangkat:"PELDA", kdPangkat:"1555", noSkep:"KEP/2221/IX/2026", tglSkep:"07/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"KODAM III/SILIWANGI", kdKesatuan:"111003", kdKancab:"5000",
        jnsKel:"1", tmpLahir:"Bandung", tglLahir:"18/07/1989",
        alamat:"Jl. Teuku Umar No. 104", kelurahan:"Sukaluyu", kecamatan:"Cibeunying Kaler",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"085760992426", email:"bryan.maulana89@yahoo.co.id", nik:"3273021807893638", npwp:"60.635.912.6-773.000",
        berkas:[
          { label:"KTP", file:"ktp-bryan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bryan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-bryan.pdf" }
        ] }
    ]
  },
  {
    id: 5,
    tglPengajuan: "3 September 2026",
    kesatuanPengaju: "Mabes TNI AL",
    nomorBatch: "B-KOLEKTIF/2026/09030005",
    nomorAgenda: "B/236/IX/2026/0027/wirata.atmaja",
    status: "Diterima",
    catatanApproval: "Berkas persyaratan lengkap, data peserta sesuai SKEP.",
    tglApproval: "8 September 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/236/IX/2026",
      instansi:"Mabes TNI AL", tglSurat:"2 September 2026"
    },
    peserta: [
      { nrp:"26014012", nama:"Bryan Susanto", suamiIstri:"Ny. Putri Saraswati", sts:"1", unor:"2", angkatan:"2",
        pangkat:"KELASI DUA", kdPangkat:"2661", noSkep:"KEP/2306/IX/2026", tglSkep:"02/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AL", kdKesatuan:"120001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Yogyakarta", tglLahir:"12/01/2008",
        alamat:"Jl. Hasanuddin No. 133", kelurahan:"Pondok Bambu", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"089836217490", email:"bryan.susanto08@mail.com", nik:"3175041201088640", npwp:"77.787.828.4-049.000",
        berkas:[
          { label:"KTP", file:"ktp-bryan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-bryan.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26047238", nama:"Fikri Pratama", suamiIstri:"Ny. Citra Safitri", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/2306/IX/2026", tglSkep:"02/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AL", kdKesatuan:"120001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Malang", tglLahir:"04/04/2000",
        alamat:"Jl. Cempaka No. 17", kelurahan:"Duren Sawit", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081423185447", email:"fikri.pratama00@yahoo.co.id", nik:"3175030404003826", npwp:"48.520.965.8-656.000",
        berkas:[
          { label:"KTP", file:"ktp-fikri.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fikri.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-fikri.pdf" }
        ] },
      { nrp:"26095120", nama:"Irfan Dwi Siregar", suamiIstri:"Ny. Sari Kusumawardani", sts:"1", unor:"2", angkatan:"2",
        pangkat:"SERDA", kdPangkat:"2551", noSkep:"KEP/2306/IX/2026", tglSkep:"02/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AL", kdKesatuan:"120001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Malang", tglLahir:"10/09/2001",
        alamat:"Jl. Sudirman No. 106", kelurahan:"Duren Sawit", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081945725669", email:"irfan.siregar01@gmail.com", nik:"3175031009014286", npwp:"08.552.735.1-598.000",
        berkas:[
          { label:"KTP", file:"ktp-irfan.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-irfan.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-irfan.pdf" }
        ] },
      { nrp:"26083261", nama:"Doni Sutrisno", suamiIstri:"Ny. Maya Hasibuan", sts:"1", unor:"2", angkatan:"2",
        pangkat:"LETTU", kdPangkat:"2772", noSkep:"KEP/2306/IX/2026", tglSkep:"02/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AL", kdKesatuan:"120001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Padang", tglLahir:"23/08/2001",
        alamat:"Jl. Merdeka No. 98", kelurahan:"Pondok Bambu", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"082358667403", email:"doni.sutrisno01@gmail.com", nik:"3175042308013325", npwp:"22.614.251.3-999.000",
        berkas:[
          { label:"KTP", file:"ktp-doni.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-doni.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26083767", nama:"Gita Putri Nasution", suamiIstri:"Tn. Haris Sitorus", sts:"1", unor:"2", angkatan:"2",
        pangkat:"SERKA", kdPangkat:"2553", noSkep:"KEP/2306/IX/2026", tglSkep:"02/09/2026", tmtSkep:"1/10/2026",
        kesatuan:"MABES TNI AL", kdKesatuan:"120001", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Bogor", tglLahir:"29/08/1999",
        alamat:"Jl. Sam Ratulangi No. 37", kelurahan:"Duren Sawit", kecamatan:"Duren Sawit",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"089652091112", email:"gita.nasution99@mail.com", nik:"3175036908993314", npwp:"80.428.501.8-170.000",
        berkas:[
          { label:"KTP", file:"ktp-gita.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-gita.pdf" },
          { label:"Surat Pengantar", file:null }
        ] }
    ]
  },
  {
    id: 4,
    tglPengajuan: "1 September 2026",
    kesatuanPengaju: "Mabes TNI AD",
    nomorBatch: "B-KOLEKTIF/2026/09010004",
    nomorAgenda: "B/232/VIII/2026/0026/wirata.atmaja",
    status: "Diterima",
    catatanApproval: "Data lengkap dan sesuai, disetujui.",
    tglApproval: "4 September 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/232/VIII/2026",
      instansi:"Mabes TNI AD", tglSurat:"31 Agustus 2026"
    },
    peserta: [
      { nrp:"26038494", nama:"Dedi Nasution", suamiIstri:"Ny. Utami Panjaitan", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETDA", kdPangkat:"1771", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Makassar", tglLahir:"30/03/1999",
        alamat:"Jl. Gatot Subroto No. 138", kelurahan:"Kramat", kecamatan:"Senen",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"089623354940", email:"dedi.nasution99@mail.com", nik:"3171073003997531", npwp:"80.186.187.8-506.000",
        berkas:[
          { label:"KTP", file:"ktp-dedi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-dedi.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-dedi.pdf" }
        ] },
      { nrp:"26088256", nama:"Muh. Taufik", suamiIstri:"Ny. Hani Sihombing", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETTU", kdPangkat:"1772", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Denpasar", tglLahir:"03/08/1997",
        alamat:"Jl. Cendrawasih No. 122", kelurahan:"Gondangdia", kecamatan:"Menteng",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"085737203058", email:"taufik97@gmail.com", nik:"3171040308974305", npwp:"3171040308974305",
        berkas:[
          { label:"KTP", file:"ktp-taufik.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-taufik.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-taufik.pdf" }
        ] },
      { nrp:"26047255", nama:"Surya Permana", suamiIstri:"Ny. Sri Utami", sts:"1", unor:"1", angkatan:"1",
        pangkat:"KAPTEN", kdPangkat:"1773", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Madiun", tglLahir:"26/04/1995",
        alamat:"Jl. Slamet Riyadi No. 153", kelurahan:"Cideng", kecamatan:"Gambir",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"082235399898", email:"surya.permana95@outlook.com", nik:"3171022604950689", npwp:"91.873.300.2-722.000",
        berkas:[
          { label:"KTP", file:"ktp-surya.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-surya.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-surya.pdf" }
        ] },
      { nrp:"26021662", nama:"Doni Adi Hartono", suamiIstri:"Ny. Shinta Artana", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETDA", kdPangkat:"1771", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Palembang", tglLahir:"16/02/2001",
        alamat:"Jl. Ahmad Yani No. 28", kelurahan:"Cempaka Putih Barat", kecamatan:"Cempaka Putih",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"085371203899", email:"doni.hartono01@mail.com", nik:"3171061602016368", npwp:"3171061602016368",
        berkas:[
          { label:"KTP", file:"ktp-doni.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-doni.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"26096806", nama:"Umar Alamsyah", suamiIstri:"Ny. Larasati Puspitasari", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETTU", kdPangkat:"1772", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Palembang", tglLahir:"13/09/2001",
        alamat:"Jl. Veteran No. 180", kelurahan:"Kramat", kecamatan:"Senen",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"08138500227", email:"umar.alamsyah01@outlook.com", nik:"3171071309019140", npwp:"38.875.282.3-940.000",
        berkas:[
          { label:"KTP", file:"ktp-umar.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-umar.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-umar.pdf" }
        ] },
      { nrp:"26108146", nama:"Andi Sutrisno", suamiIstri:"Ny. Nurul Panjaitan", sts:"1", unor:"1", angkatan:"1",
        pangkat:"LETDA", kdPangkat:"1771", noSkep:"KEP/1931/VIII/2026", tglSkep:"31/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI AD", kdKesatuan:"110001", kdKancab:"3000",
        jnsKel:"1", tmpLahir:"Surakarta", tglLahir:"06/10/2003",
        alamat:"Jl. Kartini No. 78", kelurahan:"Gondangdia", kecamatan:"Menteng",
        kota:"Jakarta Pusat", propinsi:"DKI Jakarta",
        noHp:"082172282736", email:"andi.sutrisno03@outlook.com", nik:"3171040610039069", npwp:"3171040610039069",
        berkas:[
          { label:"KTP", file:"ktp-andi.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-andi.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-andi.pdf" }
        ] }
    ]
  },
  {
    id: 1,
    tglPengajuan: "6 Agustus 2026",
    kesatuanPengaju: "Mabes TNI",
    nomorBatch: "B-KOLEKTIF/2026/08060001",
    nomorAgenda: "B/220/VIII/2026/0003/wirata.atmaja",
    status: "Belum Terverifikasi",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/220/VIII/2026",
      instansi:"Mabes TNI", tglSurat:"5 Agustus 2026"
    },
    peserta: [
      { nrp:"199203102015031001", nama:"Andika Pratama", suamiIstri:"Ny. Larasati Dewi", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETDA", kdPangkat:"3760", noSkep:"KEP/2001/VIII/2026", tglSkep:"05/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI", kdKesatuan:"100001", kdKancab:"1000",
        jnsKel:"1", tmpLahir:"Semarang", tglLahir:"10/03/1992",
        alamat:"Jl. Diponegoro No. 20", kelurahan:"Botoran", kecamatan:"Botoran",
        kota:"Kabupaten Tulungagung", propinsi:"Jawa Timur",
        noHp:"081211122233", email:"andika.pratama@mail.com", nik:"3221031003920001", npwp:"12.987.654.3-100.000",
        berkas:[
          { label:"KTP", file:"ktp-andika.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-andika.pdf" },
          { label:"Surat Pengantar", file:null }
        ] },
      { nrp:"199407222016022002", nama:"Yulia Wardhani", suamiIstri:"Tn. Bagas Nugroho", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETDA", kdPangkat:"3760", noSkep:"KEP/2002/VIII/2026", tglSkep:"05/08/2026", tmtSkep:"1/9/2026",
        kesatuan:"MABES TNI", kdKesatuan:"100001", kdKancab:"1000",
        jnsKel:"2", tmpLahir:"Yogyakarta", tglLahir:"22/07/1994",
        alamat:"Jl. Kaliurang No. 8", kelurahan:"Ngaglik", kecamatan:"Ngaglik",
        kota:"Sleman", propinsi:"D.I. Yogyakarta",
        noHp:"081233344455", email:"yulia.wardhani@mail.com", nik:"3404026207940002", npwp:"23.876.543.2-200.000",
        berkas:[
          { label:"KTP", file:"ktp-yulia.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-yulia.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-yulia.pdf" }
        ] }
    ]
  },
  {
    id: 2,
    tglPengajuan: "30 Juli 2026",
    kesatuanPengaju: "Mabes Polri",
    nomorBatch: "B-KOLEKTIF/2026/07300002",
    nomorAgenda: "B/198/VII/2026/0004/wirata.atmaja",
    status: "Tertunda",
    catatanApproval: "",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/198/VII/2026",
      instansi:"Mabes Polri", tglSurat:"29 Juli 2026"
    },
    peserta: [
      { nrp:"87056781", nama:"Deni Kurniawan", suamiIstri:"Ny. Sari Utami", sts:"1", unor:"3", angkatan:"3",
        pangkat:"IPDA", kdPangkat:"2870", noSkep:"KEP/1870/VII/2026", tglSkep:"28/07/2026", tmtSkep:"1/8/2026",
        kesatuan:"MABES POLRI", kdKesatuan:"200002", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Medan", tglLahir:"12/11/1987",
        alamat:"Jl. Sisingamangaraja No. 15", kelurahan:"Cikokol", kecamatan:"Tangerang",
        kota:"Kota Tangerang", propinsi:"Banten",
        noHp:"081344455566", email:"deni.kurniawan@mail.com", nik:"3671121211870003", npwp:"34.765.432.1-300.000",
        berkas:[
          { label:"KTP", file:"ktp-deni.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-deni.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-deni.pdf" }
        ] },
      { nrp:"90067892", nama:"Maya Puspita", suamiIstri:"Tn. Rizky Ananda", sts:"1", unor:"3", angkatan:"3",
        pangkat:"IPDA", kdPangkat:"2870", noSkep:"KEP/1871/VII/2026", tglSkep:"28/07/2026", tmtSkep:"1/8/2026",
        kesatuan:"MABES POLRI", kdKesatuan:"200002", kdKancab:"2000",
        jnsKel:"2", tmpLahir:"Palembang", tglLahir:"03/09/1990",
        alamat:"Jl. Sudirman No. 33", kelurahan:"Sukajadi", kecamatan:"Sukajadi",
        kota:"Kota Bandung", propinsi:"Jawa Barat",
        noHp:"081355566677", email:"maya.puspita@mail.com", nik:"3273030309900004", npwp:"45.654.321.0-400.000",
        berkas:[
          { label:"KTP", file:"ktp-maya.jpg" },
          { label:"Surat Pengangkatan Pertama", file:null },
          { label:"Surat Pengantar", file:"surat-pengantar-maya.pdf" }
        ] }
    ]
  },
  {
    id: 3,
    tglPengajuan: "20 Juli 2026",
    kesatuanPengaju: "Kementerian Pertahanan",
    nomorBatch: "B-KOLEKTIF/2026/07200003",
    nomorAgenda: "B/172/VII/2026/0005/wirata.atmaja",
    status: "Diterima",
    catatanApproval: "Data lengkap dan sesuai, disetujui.",
    tglApproval: "21 Juli 2026",
    dataPengajuan: {
      jenis:"Kolektif", nomorSurat:"B/172/VII/2026",
      instansi:"Kementerian Pertahanan", tglSurat:"18 Juli 2026"
    },
    peserta: [
      { nrp:"199501012018121001", nama:"Fajar Ramadhan", suamiIstri:"Ny. Anisa Rahmawati", sts:"1", unor:"3", angkatan:"3",
        pangkat:"LETDA", kdPangkat:"3760", noSkep:"KEP/1500/VII/2026", tglSkep:"18/07/2026", tmtSkep:"1/8/2026",
        kesatuan:"KEMENTERIAN PERTAHANAN", kdKesatuan:"638012", kdKancab:"2000",
        jnsKel:"1", tmpLahir:"Makassar", tglLahir:"01/01/1995",
        alamat:"Jl. Sam Ratulangi No. 7", kelurahan:"Cibubur", kecamatan:"Ciracas",
        kota:"Jakarta Timur", propinsi:"DKI Jakarta",
        noHp:"081366677788", email:"fajar.ramadhan@mail.com", nik:"3175010101950005", npwp:"56.543.210.9-500.000",
        berkas:[
          { label:"KTP", file:"ktp-fajar.jpg" },
          { label:"Surat Pengangkatan Pertama", file:"sk-pengangkatan-fajar.pdf" },
          { label:"Surat Pengantar", file:"surat-pengantar-fajar.pdf" }
        ] }
    ]
  }
];

/* ---------------------------------------------------------------------------
   15B. APPROVAL CETAK SURAT PENGANTAR
   Pengajuan cetak Surat Pengantar dari layar Daftar Nominatif menunggu
   persetujuan di sini. Status: "Tertunda" | "Diterima" | "Ditolak".
   --------------------------------------------------------------------------- */
const DATA_APPROVAL_SURAT = [
  {
    id: 1,
    tglPengajuan: "3 September 2026",
    nomorSurat:   "412/PA.01.01/G/IX/2026",
    nomorBatch:   "B-KOLEKTIF/2026/08060001",
    tujuanKirim:  "Kantor Cabang",
    namaTujuan:   "Kanca Surabaya",
    alamatTujuan: "Jl. Raya Darmo No. 155, Wonokromo, Surabaya, Jawa Timur",
    atasNama:     "Kepala Divisi Kepesertaan dan Pengembangan",
    pejabat:      "Sonny Widjaja",
    jabatan:      "Kepala Divisi Kepesertaan dan Pengembangan",
    ttdFile:      "ttd-sonny-widjaja.png",
    jumlahPeserta: 2,
    status:       "Tertunda",
    catatanApproval: ""
  },
  {
    id: 2,
    tglPengajuan: "1 September 2026",
    nomorSurat:   "398/PA.01.01/G/IX/2026",
    nomorBatch:   "B-KOLEKTIF/2026/07200003",
    tujuanKirim:  "UKER",
    namaTujuan:   "- KOREM 084/BJ",
    alamatTujuan: "Jl. Ahmad Yani No. 190, Gayungan, Surabaya, Jawa Timur",
    atasNama:     "Kepala Divisi Kepesertaan dan Pengembangan",
    pejabat:      "Rachmat Hidayat",
    jabatan:      "Kepala Bidang Pendaftaran Peserta",
    ttdFile:      "ttd-rachmat-hidayat.png",
    jumlahPeserta: 1,
    status:       "Diterima",
    catatanApproval: "Nomor surat dan tujuan kirim sudah sesuai."
  },
  {
    id: 3,
    tglPengajuan: "28 Agustus 2026",
    nomorSurat:   "365/PA.01.01/G/VIII/2026",
    nomorBatch:   "B-KOLEKTIF/2026/08200002",
    tujuanKirim:  "Pengirim",
    namaTujuan:   "Letkol Adm. Bagus Prasetyo",
    alamatTujuan: "",
    atasNama:     "Kepala Divisi Kepesertaan dan Pengembangan",
    pejabat:      "Sonny Widjaja",
    jabatan:      "Kepala Divisi Kepesertaan dan Pengembangan",
    ttdFile:      "ttd-sonny-widjaja.png",
    jumlahPeserta: 2,
    status:       "Ditolak",
    catatanApproval: "Nama pengirim belum lengkap dengan kesatuannya."
  }
];

/* ---------------------------------------------------------------------------
   10. PENGATURAN UMUM
   --------------------------------------------------------------------------- */
const PENGATURAN = {
  namaUser:      "Adm. Wirata Atmaja",
  inisialUser:   "AW",
  /* Dipakai sebagai potongan terakhir Nomor Agenda */
  username:      "wirata.atmaja",
  role:          "User Pemerintahan / TNI / POLRI",
  /* Jeda simulasi status "pending" berubah jadi "terkirim" (milidetik) */
  jedaSimulasi:  6000
};

/* ---------------------------------------------------------------------------
   16. PENGELOLAAN IURAN PREMI THT, JKK, DAN JKm — daftar peserta aktif untuk
   simulasi perhitungan premi (SIMPRE). Baris dengan ktpa/pangkat/kesatuan
   kosong merepresentasikan data peserta yang belum lengkap tersinkron dari
   List Peserta — tombol "Hitung Premi"-nya nonaktif.
   --------------------------------------------------------------------------- */
const DATA_IURAN_PREMI_PESERTA = [
  { ktpa:"ED424185", nrp:"74020098",   nik:"3174012702740003", nama:"Mulyadi",
    pangkat:"AIPTU",    kesatuan:"POLRES METRO JAKSEL",   unor:"POLRI",
    tglLahir:"1974-02-07", tmtMasuk:"1993-11-27", tglPensiun:"2032-03-01", gaji:4965156 },
  { ktpa:"EY116960", nrp:"K10004501", nik:"3271025605850002", nama:"Betty Mewahani Nst",
    pangkat:"GOL.II/A", kesatuan:"POLRI",                 unor:"POLRI",
    tglLahir:"1985-05-16", tmtMasuk:"2008-03-01", tglPensiun:"2043-05-16", gaji:5210000 },
  { ktpa:"CE338860", nrp:"99916",     nik:"3671011203800004", nama:"Muhamad Arifin",
    pangkat:"KOPKA",    kesatuan:"KODIKMAR KOBANGDIKAL",  unor:"TNI AL",
    tglLahir:"1980-03-12", tmtMasuk:"2002-07-15", tglPensiun:"2038-03-12", gaji:4550000 },
  { ktpa:"",         nrp:"5354",      nik:"",                 nama:"Slamet Riyanto",
    pangkat:"",         kesatuan:"",                       unor:"",
    tglLahir:"", tmtMasuk:"", tglPensiun:"", gaji:0 },
  { ktpa:"",         nrp:"1234",      nik:"",                 nama:"Joni Hermawan",
    pangkat:"",         kesatuan:"",                       unor:"",
    tglLahir:"", tmtMasuk:"", tglPensiun:"", gaji:0 },
  { ktpa:"AD500221", nrp:"142376",    nik:"3273010512650005", nama:"Bambang Setiawan",
    pangkat:"SERKA",    kesatuan:"MABES TNI AD",           unor:"TNI AD",
    tglLahir:"1978-12-05", tmtMasuk:"1999-04-01", tglPensiun:"2036-12-05", gaji:4380000 },
  { ktpa:"AL600334", nrp:"156234",    nik:"3273025010830006", nama:"Dewi Anggraini",
    pangkat:"PENDA TK.I / III-B", kesatuan:"KEMENTERIAN PERTAHANAN", unor:"KEMHAN",
    tglLahir:"1983-02-10", tmtMasuk:"2010-12-01", tglPensiun:"2041-02-10", gaji:5620000 },
  { ktpa:"PL800556", nrp:"87023456",  nik:"3671022307820007", nama:"Rudi Hartono",
    pangkat:"SERTU",    kesatuan:"MABES TNI AU",           unor:"TNI AU",
    tglLahir:"1982-07-23", tmtMasuk:"2003-09-01", tglPensiun:"2040-07-23", gaji:4790000 }
];

/* ---------------------------------------------------------------------------
   17. HOME — Notifikasi & Pengumuman di halaman portal (Dashboard)
   Notifikasi.tingkat: "Kritis" | "High" | "Sedang"
   Notifikasi.untuk  : role yang boleh melihat entri ini. Kalau tidak diisi,
                       entri tampil untuk semua role kecuali Divisi Layanan
                       (role itu hanya menerima yang ditujukan kepadanya).
   Pengumuman.tag: [{label, jenis:"kebijakan"|"baru"|"info"}]
   --------------------------------------------------------------------------- */
const DATA_HOME_NOTIFIKASI = [
  /* Satu pengajuan yang sama, dibaca dua divisi dengan konteks berbeda. */
  { judul:"Pengajuan Request Umum Kantor Cabang Jakarta", untuk:"Officer Bidang Pulminpes",
    detail:"Pengajuan Request Umum terkait dengan Peremajaan Data dengan KPA Peserta KPA-10023 a.n. Budi Santoso dari Kantor Cabang Asabri Jakarta, tenggat waktu Pengajuan tersisa 3 hari kerja tenggat waktu penyelesaian 02-09-2026.",
    tanggal:"29/08/2026", tingkat:"Kritis", go:"request-umum", ruKpa:"KPA-10023" },
  { judul:"Pengajuan Request Umum Kantor Cabang Jakarta", untuk:"Divisi Layanan",
    detail:"Pengajuan Request Umum terkait dengan Klaim Online dengan KPA Peserta KPA-10023 a.n. Budi Santoso dari Kantor Cabang Asabri Jakarta, tenggat waktu Pengajuan tersisa 3 hari kerja tenggat waktu penyelesaian 02-09-2026.",
    tanggal:"29/08/2026", tingkat:"Kritis", go:"request-umum", ruKpa:"KPA-10023" },
  /* Contoh notifikasi untuk Kantor Cabang: balasan dan penyelesaian request
     umum dari kedua divisi. Notifikasi sejenis juga dibuat otomatis setiap
     kali divisi membalas atau menekan Selesai di panel Detail Request Umum. */
  { judul:"Reply Request Umum dari Divisi Layanan", untuk:"Kantor Cabang",
    detail:"Terdapat Reply baru dari Divisi Layanan terkait Request Umum KPA-10030 a.n. Sri Wahyuni.",
    tanggal:"18/07/2026", tingkat:"High", go:"request-umum", ruKpa:"KPA-10030" },
  { judul:"Request Umum Terselesaikan dari Divisi Layanan", untuk:"Kantor Cabang",
    detail:"Request Umum KPA-10028 a.n. Wati Handayani sudah diselesaikan oleh Divisi Layanan.",
    tanggal:"16/07/2026", tingkat:"Sedang", go:"request-umum", ruKpa:"KPA-10028" },
  { judul:"Request Umum Terselesaikan dari Divisi Kepesertaan", untuk:"Kantor Cabang",
    detail:"Request Umum KPA-10026 a.n. Dewi Lestari sudah diselesaikan oleh Divisi Kepesertaan.",
    tanggal:"14/07/2026", tingkat:"Sedang", go:"request-umum", ruKpa:"KPA-10026" },
  { judul:"Reply Request Umum dari Divisi Kepesertaan", untuk:"Kantor Cabang",
    detail:"Terdapat Reply baru dari Divisi Kepesertaan terkait Request Umum KPA-10023 a.n. Budi Santoso.",
    tanggal:"10/07/2026", tingkat:"High", go:"request-umum", ruKpa:"KPA-10023" },
  { judul:"Persetujuan Klaim JKK",           id:"FLKK-2025-00871",  lokasi:"KC Bandung",       modul:"Modul Klaim JKK",                    tanggal:"23/06/2026", tingkat:"Kritis" },
  { judul:"Verifikasi e-SPTB Peserta",       id:"SPTB-2025-04412",  lokasi:"KC Jakarta Pusat", modul:"Modul e-SPTB",                       tanggal:"22/06/2026", tingkat:"Kritis" },
  { judul:"Input LKPP Cabang",               id:"LKPP-2025-KC03",   lokasi:"KC Surabaya",      modul:"Modul LKPP Cabang",                  tanggal:"21/06/2026", tingkat:"High" },
  { judul:"Validasi Data Mitra Bayar",       id:"MITRA-2025-0071",  lokasi:"KC Medan",         modul:"Modul Mitra Bayar",                  tanggal:"20/06/2026", tingkat:"High" },
  { judul:"Review KKA Audit Internal",       id:"AUDIT-2025-0093",  lokasi:"KC Bandung",       modul:"Modul Audit Internal",               tanggal:"19/06/2026", tingkat:"High" },
  { judul:"Verifikasi Upload Pendaftaran Peserta Baru", id:"BATCH-2026-0087", lokasi:"KC Yogyakarta", modul:"Modul Pendaftaran Peserta Baru", tanggal:"17/06/2026", tingkat:"Sedang" }
];

const DATA_HOME_PENGUMUMAN = [
  { tag:[{label:"KEBIJAKAN BARU", jenis:"kebijakan"}, {label:"BARU", jenis:"baru"}], dot:"kebijakan",
    judul:"Pembaruan Ketentuan Batas Plafon Kredit Pensiun 2026",
    body:"Menunjuk Surat Edaran Direksi SE-24/DIR/2026 mengenai penyesuaian plafon kredit pensiun bulanan sesuai indeks kelayakan…",
    divisi:"Divisi Regulasi", tanggal:"23 Juni 2026" },
  { tag:[{label:"KEBIJAKAN BARU", jenis:"kebijakan"}], dot:"kebijakan",
    judul:"Revisi Prosedur Klaim JKm – Berlaku Agustus 2026",
    body:"Revisi alur proses pengajuan berkas klaim Jaminan Kematian untuk mempercepat Service Level Agreement (SLA)…",
    divisi:"Divisi Pelayanan", tanggal:"20 Juni 2026" },
  { tag:[{label:"INFO PENTING SISTEM", jenis:"info"}, {label:"BARU", jenis:"baru"}], dot:"info",
    judul:"Scheduled Maintenance – 27 Juni 2026 Pukul 23.00–03.00 WIB",
    body:"Pemeliharaan terjadwal server database kepesertaan YANDU NG guna pembersihan log transaksional…",
    divisi:"Divisi IT", tanggal:"24 Juni 2026" }
];

/* ---------------------------------------------------------------------------
   18. E-DOSIR — KPA Kantor Cabang
   unik  : jumlah folder KPA unik per kantor cabang
   ganda : baris kelebihan karena KPA yang sama (Total Baris = unik + ganda)
   Rincian per tahun upload dihitung di app.js dari porsi EDOSIR_PORSI_TAHUN.
   --------------------------------------------------------------------------- */
const EDOSIR_PORSI_TAHUN = { 2026:8, 2025:22, 2024:18, 2023:16, 2022:14, 2021:12, 2020:10 };  /* persen */
const DATA_EDOSIR_FOLDER = [
  { nama:"BANDUNG",      unik:84119, ganda:1172 },
  { nama:"JAKARTA",      unik:83396, ganda:323 },
  { nama:"SURABAYA",     unik:55480, ganda:11 },
  { nama:"SEMARANG",     unik:47716, ganda:89 },
  { nama:"MALANG",       unik:29283, ganda:98 },
  { nama:"MAKASSAR",     unik:25312, ganda:424 },
  { nama:"MEDAN",        unik:23885, ganda:400 },
  { nama:"MADIUN",       unik:23001, ganda:385 },
  { nama:"BALIKPAPAN",   unik:21500, ganda:360 },
  { nama:"PALEMBANG",    unik:21212, ganda:355 },
  { nama:"YOGYAKARTA",   unik:20736, ganda:347 },
  { nama:"DENPASAR",     unik:13448, ganda:225 },
  { nama:"PONTIANAK",    unik:8883,  ganda:149 },
  { nama:"PADANG",       unik:8327,  ganda:140 },
  { nama:"PEKANBARU",    unik:7532,  ganda:126 },
  { nama:"BANJARMASIN",  unik:7429,  ganda:125 },
  { nama:"CIREBON",      unik:6913,  ganda:116 },
  { nama:"JAYAPURA",     unik:6774,  ganda:114 },
  { nama:"BANDA ACEH",   unik:6762,  ganda:113 },
  { nama:"LAMPUNG",      unik:6312,  ganda:105 },
  { nama:"SERANG",       unik:5206,  ganda:87 },
  { nama:"MANADO",       unik:5064,  ganda:84 },
  { nama:"PALU",         unik:4376,  ganda:73 },
  { nama:"AMBON",        unik:4134,  ganda:69 },
  { nama:"LHOKSEUMAWE",  unik:3771,  ganda:63 },
  { nama:"KUPANG",       unik:3658,  ganda:61 },
  { nama:"KENDARI",      unik:3524,  ganda:58 },
  { nama:"PALANGKARAYA", unik:2729,  ganda:45 },
  { nama:"BATAM",        unik:2560,  ganda:42 },
  { nama:"MATARAM",      unik:2473,  ganda:41 },
  { nama:"TERNATE",      unik:2151,  ganda:35 },
  { nama:"BENGKULU",     unik:1925,  ganda:32 },
  { nama:"SORONG",       unik:1510,  ganda:25 }
];

/* ---------------------------------------------------------------------------
   18b. E-DOSIR — Dashboard & Detail Klaim
   DATA_EDOSIR_KLAIM_CABANG: jumlah klaim unik per kantor cabang yang sudah /
   belum di-E-Dosirkan; semua angka di Dashboard dihitung dari sini.
   DATA_EDOSIR_KLAIM: contoh klaim untuk layar Detail Klaim (2 per cabang,
   dibangkitkan deterministik — bukan seluruh klaim di Dashboard).
   tahunFolder: tahun folder E-Dosir untuk KPA + Kancab tsb dibuat/diperbarui,
   null bila foldernya belum ada. Status & Keterangan tidak disimpan, melainkan
   dihitung di app.js (edkStatus) dari tahunFolder terhadap tahun klaim.
   --------------------------------------------------------------------------- */
const DATA_EDOSIR_KLAIM_CABANG = [
  { nama:"JAKARTA",      sudah:12000, belum:87 },
  { nama:"SERANG",       sudah:632,   belum:6 },
  { nama:"MALANG",       sudah:2896,  belum:62 },
  { nama:"DENPASAR",     sudah:1761,  belum:41 },
  { nama:"BANDUNG",      sudah:6614,  belum:181 },
  { nama:"KENDARI",      sudah:462,   belum:14 },
  { nama:"SEMARANG",     sudah:5014,  belum:291 },
  { nama:"SURABAYA",     sudah:6043,  belum:396 },
  { nama:"YOGYAKARTA",   sudah:2767,  belum:203 },
  { nama:"MADIUN",       sudah:2373,  belum:192 },
  { nama:"MAKASSAR",     sudah:2242,  belum:235 },
  { nama:"MEDAN",        sudah:2125,  belum:257 },
  { nama:"PALEMBANG",    sudah:1737,  belum:239 },
  { nama:"BALIKPAPAN",   sudah:1537,  belum:238 },
  { nama:"CIREBON",      sudah:995,   belum:154 },
  { nama:"PADANG",       sudah:894,   belum:154 },
  { nama:"LAMPUNG",      sudah:840,   belum:160 },
  { nama:"PONTIANAK",    sudah:787,   belum:164 },
  { nama:"PEKANBARU",    sudah:735,   belum:166 },
  { nama:"BANJARMASIN",  sudah:683,   belum:167 },
  { nama:"MANADO",       sudah:590,   belum:156 },
  { nama:"JAYAPURA",     sudah:625,   belum:177 },
  { nama:"BANDA ACEH",   sudah:576,   belum:175 },
  { nama:"AMBON",        sudah:488,   belum:159 },
  { nama:"MATARAM",      sudah:441,   belum:153 },
  { nama:"KUPANG",       sudah:436,   belum:161 },
  { nama:"PALU",         sudah:391,   belum:153 },
  { nama:"PALANGKARAYA", sudah:324,   belum:134 },
  { nama:"BATAM",        sudah:343,   belum:150 },
  { nama:"LHOKSEUMAWE",  sudah:297,   belum:145 },
  { nama:"BENGKULU",     sudah:241,   belum:124 },
  { nama:"TERNATE",      sudah:213,   belum:121 },
  { nama:"SORONG",       sudah:196,   belum:117 }
];
const EDOSIR_JENIS_KLAIM = [
  "TA", "Pensiun Pertama", "NTTA", "NTIP", "BPA", "BPI/S",
  "Santunan Risiko Kematian", "Santunan Kematian Sekaligus (SKS)", "Beasiswa JKM", "Biaya Pemakaman",
  "UDW", "Santunan Tewas", "Beasiswa JKK", "Santunan Gugur",
  "Santunan Cacat Dinas Biasa", "Santunan Cacat Dinas Khusus",
  "BPPP", "Jaminan Perawatan", "Klaim Perawatan", "Reimburse Perawatan"
];
const DATA_EDOSIR_KLAIM = (() => {
  const depan    = ["Agus","Budi","Dewi","Eko","Fitri","Hendra","Indra","Joko","Lestari","Made","Nur","Rina","Slamet","Wahyu","Yusuf"];
  const belakang = ["Santoso","Prasetyo","Wibowo","Saputra","Hidayat","Siregar","Kusuma","Lubis","Anggraini","Setiawan","Nugroho"];
  return Array.from({ length: DATA_EDOSIR_KLAIM_CABANG.length * 2 }, (_, i) => {
    const bulan = 1 + (i * 5) % 11, tgl = 1 + (i * 7) % 28;
    const tahun = 2026 - (i % 7 === 3 ? 2 : i % 5 === 2 ? 1 : 0);
    /* pola: sebagian besar mutakhir, sebagian tanpa folder / folder lama */
    const tahunFolder = i % 6 === 4 ? null
                      : i % 6 === 1 ? tahun - 1 - (i % 2 === 1 && i % 4 === 3 ? 1 : 0)
                      : Math.min(2026, tahun + (i % 8 === 0 ? 1 : 0));
    return {
      kpa:     ["CD","CE","CY","CC","AD","BP"][i % 6] + String(300125 + i * 1373),
      nama:    depan[(i * 4) % depan.length] + " " + belakang[(i * 3) % belakang.length],
      jenis:   EDOSIR_JENIS_KLAIM[i % EDOSIR_JENIS_KLAIM.length],
      cabang:  DATA_EDOSIR_KLAIM_CABANG[i % DATA_EDOSIR_KLAIM_CABANG.length].nama,
      tanggal: `${tahun}-${String(bulan).padStart(2, "0")}-${String(tgl).padStart(2, "0")}`,
      tahunFolder
    };
  });
})();

/* ---------------------------------------------------------------------------
   18c. E-DOSIR — Format penamaan berkas (validasi Upload & Proses)
   [Jenis Dokumen, Kode Dokumen]. Satu kode boleh dipakai beberapa jenis.
   "Dokumen Lainnya" sengaja tidak dimasukkan.
   --------------------------------------------------------------------------- */
const EDOSIR_FORMAT_BERKAS = [
  ["Surat Permohonan Pembayaran", "PENGAJUAN.PDF"],
  ["Skep Pengangkatan Pertama/Capeg Negeri Sipil", "SK_ANGKAT.PDF"],
  ["Kartu Peserta ASABRI", "KPA.PDF"],
  ["Kartu Tanda Anggota", "KTA.PDF"],
  ["Skep Pensiun", "SK_BERHENTI.PDF"],
  ["Skep Berhenti Karena Meninggal Dunia", "SK_BERHENTI.PDF"],
  ["Skep Berhenti Karena Pemberhentian", "SK_BERHENTI.PDF"],
  ["Bintang Jasa Nararya", "BINTANG_JASA.PDF"],
  ["Kartu Tanda Penduduk/Surat Izin Mengemudi/Passport", "IDENTITAS_DIRI.PDF"],
  ["Kartu Keluarga", "KARTU_KELUARGA.PDF"],
  ["Surat Tanggungan Keluarga", "KARTU_KELUARGA.PDF"],
  ["Daftar Keluarga", "KARTU_KELUARGA.PDF"],
  ["Surat Nikah", "SURAT_NIKAH.PDF"],
  ["Kartu Penunjukan Istri dari Kesatuan", "KPI.PDF"],
  ["Surat Persetujuan Penunjukan Istri", "SPPI.PDF"],
  ["Daftar Riwayat Hidup Singkat", "RHS.PDF"],
  ["Buku Tabungan", "BUKU_TABUNGAN.PDF"],
  ["Akte Kelahiran/Surat Kenal Lahir", "AKTE_LAHIR.PDF"],
  ["Ijazah Sekolah Umum/Pendidikan Militer", "IJAZAH.PDF"],
  ["Struk Gaji/Carik Gaji Terakhir", "STRUK_GAJI.PDF"],
  ["Surat Pengantar dari Kesatuan", "PENGANTAR.PDF"],
  ["Skep Gugur/Tewas", "SK_GUGUR_TEWAS.PDF"],
  ["Skep Cacat", "SK_CACAT.PDF"],
  ["Surat Keterangan Pemberhentian Pembayaran", "SKPP.PDF"],
  ["Surat Keterangan Ahli Waris/Kuasa Ahli Waris", "AHLI_WARIS.PDF"],
  ["Surat Keterangan Kematian/Akta Kematian", "SKET_KEMATIAN.PDF"],
  ["Surat Keterangan Kehilangan dari Kepolisian", "SKET_HILANG.PDF"],
  ["Pas Photo", "PHOTO.PDF"],
  ["Surat Keterangan Kuliah", "SKET_SEKOLAH.PDF"],
  ["Surat Keterangan Perwalian dari Pengadilan", "SKET_WALI.PDF"],
  ["Surat Keterangan Janda/Duda", "SKET_JANDA_DUDA.PDF"],
  ["Akta Cerai", "AKTA_CERAI.PDF"],
  ["Surat Keterangan Belum Menikah & Belum Bekerja", "SKET_NIKAH_KERJA.PDF"],
  ["Nomor Pokok Wajib Pajak", "NPWP.PDF"],
  ["KU-107", "KU_107.PDF"],
  ["Surat Pembatalan BUM KPR", "BATAL_BUM.PDF"],
  ["Surat Pemberitahuan", "SP.PDF"],
  ["Surat Pernyataan Pembayaran Pensiun melalui Rekening (SP3R) dan Kuasa Pengelolaan Rekening Pembayaran Pensiun", "SP3R.PDF"]
];

/* ---------------------------------------------------------------------------
   19. MONITORING SPTB — Pengelolaan Surat Pernyataan Tanda Bukti Diri
   status         (Status SPTB)     : "Sudah SPTB" | "Belum SPTB"
   statusApproval (Status Approval) : "Disetujui" | "Ditolak" | "Pengajuan"
                                      null jika peserta belum mengajukan
   sptbTerakhir / tglPengajuan / tglApproval: null jika belum ada
   (semua kolom tanggal tampil "—" saat kosong)

   Kolom "Status Berhak SPTB" tidak disimpan, melainkan dihitung di app.js
   (sptbStatusBerhak) terhadap tanggal hari ini:
     tglKlaimMeninggal + tglMeninggal terisi     → "Dianggap Lapor"
     tglMeninggal kosong, sptbTerakhir tahun ini → "Sudah Lapor"
     tglMeninggal kosong, belum lapor tahun ini  → "Wajib Lapor SPTB"
   tglMeninggal / tglKlaimMeninggal cukup ditulis pada peserta yang punya
   kejadian meninggal.
   --------------------------------------------------------------------------- */
const SPTB_CABANG = ["KC Jakarta Pusat","KC Jakarta Selatan","KC Bandung","KC Surabaya","KC Medan",
  "KC Makassar","KC Yogyakarta","KC Denpasar","KC Semarang","KC Palembang","KC Balikpapan","KC Manado","KC Padang","KC Pekanbaru"];
const SPTB_MITRA = ["BRI","BNI","Mandiri","BTN"];
const SPTB_JENIS_PENSIUN = ["Pensiun Sendiri","Pensiun Waris","Tunjangan Orang Tua","Tunjangan Yatim Piatu"];

const DATA_SPTB = [
  { cabang:"KC Jakarta Pusat",   nopens:"0501234567", nrpNip:"NRP-19830011", nama:"Budi Santoso",       tglLahir:"1958-03-12", mitra:"BRI",     jenisPensiun:"Pensiun Sendiri",       unor:"KODAM JAYA",         sptbTerakhir:"2024-01-01", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2023-12-27", tglApproval:"2024-01-01", statusApproval:"Disetujui" },
  { cabang:"KC Jakarta Pusat",   nopens:"0501234568", nrpNip:"NRP-19840022", nama:"Siti Rahayu",        tglLahir:"1960-07-05", mitra:"BNI",     jenisPensiun:"Pensiun Waris",         unor:"POLDA METRO",        sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:"2026-05-12", tglApproval:null,         statusApproval:"Pengajuan" },
  { cabang:"KC Bandung",         nopens:"0501234569", nrpNip:"NIP-19620811", nama:"Ahmad Hidayat",      tglLahir:"1962-08-18", mitra:"Mandiri", jenisPensiun:"Pensiun Sendiri",       unor:"KODIKLAT AD",        sptbTerakhir:"2024-01-01", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2023-12-27", tglApproval:"2024-01-01", statusApproval:"Disetujui", tglMeninggal:"2025-08-14", tglKlaimMeninggal:"2025-09-02" },
  { cabang:"KC Surabaya",        nopens:"0501234570", nrpNip:"NRP-19810033", nama:"Suprianto",          tglLahir:"1957-11-22", mitra:"BRI",     jenisPensiun:"Pensiun Sendiri",       unor:"LANTAMAL V",         sptbTerakhir:"2026-02-16", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2026-02-10", tglApproval:"2026-02-16", statusApproval:"Disetujui" },
  { cabang:"KC Medan",           nopens:"0501234571", nrpNip:"NRP-19800044", nama:"Hotman Sihombing",   tglLahir:"1959-10-03", mitra:"BTN",     jenisPensiun:"Tunjangan Orang Tua",   unor:"KODAM I/BB",         sptbTerakhir:"2024-02-10", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2024-02-05", tglApproval:"2024-02-10", statusApproval:"Disetujui" },
  { cabang:"KC Makassar",        nopens:"0501234572", nrpNip:"NRP-19650422", nama:"Andi Mappanyukki",   tglLahir:"1965-04-14", mitra:"BRI",     jenisPensiun:"Pensiun Waris",         unor:"POLDA SULSEL",       sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:"2026-04-22", tglApproval:"2026-04-28", statusApproval:"Ditolak"   },
  { cabang:"KC Yogyakarta",      nopens:"0501234573", nrpNip:"NRP-19820055", nama:"Sri Wahyuni",        tglLahir:"1961-12-29", mitra:"BNI",     jenisPensiun:"Tunjangan Yatim Piatu", unor:"LANUD ADISUTJIPTO",  sptbTerakhir:"2024-03-05", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2024-02-28", tglApproval:"2024-03-05", statusApproval:"Disetujui" },
  { cabang:"KC Jakarta Selatan", nopens:"0501234574", nrpNip:"NRP-19781234", nama:"Wahyu Setiawan",     tglLahir:"1963-05-09", mitra:"Mandiri", jenisPensiun:"Pensiun Sendiri",       unor:"MABES TNI",          sptbTerakhir:"2024-04-11", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2024-04-03", tglApproval:"2024-04-11", statusApproval:"Disetujui" },
  { cabang:"KC Denpasar",        nopens:"0501234575", nrpNip:"NRP-19701122", nama:"Made Wirawan",       tglLahir:"1966-02-17", mitra:"BTN",     jenisPensiun:"Pensiun Sendiri",       unor:"POLDA BALI",         sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:null,         tglApproval:null,         statusApproval:null        },
  { cabang:"KC Semarang",        nopens:"0501234576", nrpNip:"NIP-19590733", nama:"Endang Kartini",     tglLahir:"1964-09-25", mitra:"BRI",     jenisPensiun:"Pensiun Waris",         unor:"KODIM 0733",         sptbTerakhir:"2024-01-30", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2024-01-24", tglApproval:"2024-01-30", statusApproval:"Disetujui" },
  { cabang:"KC Palembang",       nopens:"0501234577", nrpNip:"NRP-19881245", nama:"Rudi Alamsyah",      tglLahir:"1968-06-01", mitra:"BNI",     jenisPensiun:"Pensiun Sendiri",       unor:"POLDA SUMSEL",       sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:"2026-06-03", tglApproval:null,         statusApproval:"Pengajuan" },
  { cabang:"KC Balikpapan",      nopens:"0501234578", nrpNip:"NRP-19770812", nama:"Muhammad Yusuf",     tglLahir:"1969-03-19", mitra:"Mandiri", jenisPensiun:"Tunjangan Orang Tua",   unor:"LANUD BALIKPAPAN",   sptbTerakhir:"2024-05-08", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2024-05-02", tglApproval:"2024-05-08", statusApproval:"Disetujui" },
  { cabang:"KC Manado",          nopens:"0501234579", nrpNip:"NRP-19631204", nama:"Christine Rumondor", tglLahir:"1970-08-14", mitra:"BTN",     jenisPensiun:"Pensiun Waris",         unor:"KODAM XIII/MDK",     sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:"2026-03-18", tglApproval:"2026-03-25", statusApproval:"Ditolak"   },
  { cabang:"KC Padang",          nopens:"0501234580", nrpNip:"NIP-19551109", nama:"Zainal Abidin",      tglLahir:"1955-11-09", mitra:"BRI",     jenisPensiun:"Pensiun Sendiri",       unor:"KODIM 0312",         sptbTerakhir:"2023-11-19", payTerakhir:"2026-06-01", status:"Sudah SPTB", tglPengajuan:"2023-11-12", tglApproval:"2023-11-19", statusApproval:"Disetujui" },
  { cabang:"KC Pekanbaru",       nopens:"0501234581", nrpNip:"NRP-19850317", nama:"Rina Marlina",       tglLahir:"1972-01-28", mitra:"BNI",     jenisPensiun:"Tunjangan Yatim Piatu", unor:"POLDA RIAU",         sptbTerakhir:null,         payTerakhir:"2026-06-01", status:"Belum SPTB", tglPengajuan:null,         tglApproval:null,         statusApproval:null        }
];

/* ---------------------------------------------------------------------------
   25. PENGELOLAAN REQUEST UMUM
   Permintaan pemutakhiran/informasi data peserta yang dikirim Kantor Cabang
   kepada Divisi Kepesertaan dan Pengembangan Manfaat. `riwayat` adalah utas
   percakapan per request — entri pertama selalu dari Kantor Cabang (pengirim
   request), entri berikutnya balasan dari Div. Kepersertaan (atau sebaliknya).
   "User Request", "User Terakhir Reply", "Diperbarui", dan Status pada tabel
   daftar tidak disimpan terpisah — semua diturunkan dari `riwayat` supaya
   selalu konsisten begitu ada balasan baru ditambahkan.
   Status (lihat ruStatus() di app.js): baru dibuat Kantor Cabang tanpa balasan
   = "Belum Selesai", begitu ada balasan = "Dalam Proses", dan `selesai:true`
   (ditandai Divisi Kepesertaan atau Divisi Layanan lewat tombol Selesai) =
   "Selesai". tglLahir: ISO (YYYY-MM-DD), sama dengan 8 digit awal NRP/NIP.
   noRequest: Nomor Request Umum — angka urut dari sistem; boleh ada nomor
   yang terlewat (tidak harus bersambung).
   --------------------------------------------------------------------------- */
/* Data dummy peserta untuk form Tambah Request Umum: KPA yang diketik
   dicocokkan ke sini untuk mengisi nama, NRP/NIP, Tanggal Lahir, dan cabang.
   Semua KPA di sini juga muncul sebagai pilihan di field KPA. */
const RU_KPA_LOOKUP = {
  "KPA-10023": { nama:"Budi Santoso",      nrp:"19870512001", tglLahir:"1987-05-12", cabang:"KC Jakarta Utama" },
  "KPA-10031": { nama:"Ratna Dewi",        nrp:"19910304009", tglLahir:"1991-03-04", cabang:"KC Balikpapan" },
  "KPA-10044": { nama:"Agus Setiawan",     nrp:"19880214022", tglLahir:"1988-02-14", cabang:"KC Cimahi" },
  "KPA-10045": { nama:"Yusuf Hidayat",     nrp:"19860721007", tglLahir:"1986-07-21", cabang:"KC Palembang" },
  "KPA-10046": { nama:"Siti Aminah",       nrp:"19930918023", tglLahir:"1993-09-18", cabang:"KC Jakarta Pusat" },
  "KPA-10047": { nama:"Hendro Wibowo",     nrp:"19790603024", tglLahir:"1979-06-03", cabang:"KC Yogyakarta" },
  "KPA-10048": { nama:"Dian Puspitasari",  nrp:"19920427025", tglLahir:"1992-04-27", cabang:"KC Bandung" },
  "KPA-10049": { nama:"Rahmat Hidayat",    nrp:"19841111026", tglLahir:"1984-11-11", cabang:"KC Surabaya" },
  "KPA-10050": { nama:"Kartika Sari",      nrp:"19960705027", tglLahir:"1996-07-05", cabang:"KC Medan" },
  "KPA-10051": { nama:"Imam Syafii",       nrp:"19810129028", tglLahir:"1981-01-29", cabang:"KC Makassar" },
  "KPA-10052": { nama:"Novita Anggraeni",  nrp:"19890822029", tglLahir:"1989-08-22", cabang:"KC Semarang" },
  "KPA-10053": { nama:"Bayu Pratama",      nrp:"19950316030", tglLahir:"1995-03-16", cabang:"KC Denpasar" },
  "KPA-10054": { nama:"Suryani Lubis",     nrp:"19771208031", tglLahir:"1977-12-08", cabang:"KC Pekanbaru" },
  "KPA-10055": { nama:"Fajar Nugroho",     nrp:"19900610032", tglLahir:"1990-06-10", cabang:"KC Malang" },
  "KPA-10056": { nama:"Ayu Lestari",       nrp:"19850930033", tglLahir:"1985-09-30", cabang:"KC Cimahi" }
};

/* Parameter Kategori Request Umum — daftar kategori per divisi penanggung
   jawab (Subjek). Isinya menjadi pilihan Kategori di form Tambah Request
   Umum. Nama kategori boleh sama di dua divisi (mis. "Lainnya"), tapi tidak
   boleh kembar di dalam satu divisi.
   subjek: "Divisi Kepesertaan" | "Divisi Layanan" */
const DATA_RU_KATEGORI = [
  { subjek:"Divisi Kepesertaan", kategori:"Peremajaan Data" },
  { subjek:"Divisi Kepesertaan", kategori:"Lainnya" },
  { subjek:"Divisi Layanan",     kategori:"Klaim Online" },
  { subjek:"Divisi Layanan",     kategori:"Lainnya" }
];

const DATA_REQUEST_UMUM = [
  { noRequest:35992, kpa:"KPA-10023", nama:"Budi Santoso",      nrp:"19870512001", tglLahir:"1987-05-12", cabang:"KC Jakarta Utama", tujuan:"Kepesertaan", subjek:"Update Data NIK",
    tglRequest:"10 Jul 2026", selesai:false,
    riwayat:[
      { jam:"10 Jul 2026 09:14", user:"Rina / KC Jakarta",    isi:"Perubahan NIK peserta dari 3271... menjadi 3271... sesuai dokumen terlampir.", file:"bukti-nik.pdf" },
      { jam:"10 Jul 2026 14:32", user:"Fauzi / Div. Kepers.", isi:"Data sedang dalam proses verifikasi dengan tabel referensi ASABRI.", file:null }
    ] },
  { noRequest:35993, kpa:"KPA-10024", nama:"Siti Rahayu",       nrp:"19900820002", tglLahir:"1990-08-20", cabang:"KC Bandung", tujuan:"Pelayanan", subjek:"Pemutakhiran Alamat",
    tglRequest:"11 Jul 2026", selesai:false,
    riwayat:[
      { jam:"11 Jul 2026 08:40", user:"Agus / KC Bandung", isi:"Alamat peserta berubah ke Jl. Cihampelas No. 45, Bandung sesuai KTP baru.", file:"ktp-baru-siti.jpg" }
    ] },
  { noRequest:35994, kpa:"KPA-10025", nama:"Ahmad Fauzi",       nrp:"19951130003", tglLahir:"1995-11-30", cabang:"KC Surabaya", tujuan:"Kepesertaan", subjek:"Koreksi Pangkat",
    tglRequest:"13 Jul 2026", selesai:false,
    riwayat:[
      { jam:"13 Jul 2026 10:05", user:"Dewi / KC Surabaya", isi:"Pangkat awal peserta salah input, seharusnya Sersan Dua bukan Sersan Satu.", file:"sk-pangkat.pdf" }
    ] },
  { noRequest:35995, kpa:"KPA-10026", nama:"Dewi Lestari",      nrp:"19880305004", tglLahir:"1988-03-05", cabang:"KC Medan", tujuan:"Pelayanan", subjek:"Update No. Telepon",
    tglRequest:"14 Jul 2026", selesai:true,
    riwayat:[
      { jam:"14 Jul 2026 09:00", user:"Hendra / KC Medan",    isi:"Nomor HP peserta berubah menjadi 0812-7788-9900.", file:null },
      { jam:"14 Jul 2026 15:20", user:"Fauzi / Div. Kepers.", isi:"Data nomor telepon sudah diperbarui pada sistem YANDU.", file:null }
    ] },
  { noRequest:35996, kpa:"KPA-10027", nama:"Eko Prasetyo",      nrp:"19921215005", tglLahir:"1992-12-15", cabang:"KC Makassar", tujuan:"Kepesertaan", subjek:"Perubahan UNOR",
    tglRequest:"15 Jul 2026", selesai:false,
    riwayat:[
      { jam:"15 Jul 2026 11:12", user:"Sari / KC Makassar", isi:"Peserta pindah satuan dari KODAM VII/WRB ke KODAM XIV/HSN, mohon UNOR diperbarui.", file:"surat-mutasi.pdf" }
    ] },
  { noRequest:35997, kpa:"KPA-10028", nama:"Wati Handayani",    nrp:"19870910006", tglLahir:"1987-09-10", cabang:"KC Semarang", tujuan:"Pelayanan", subjek:"Update Email Peserta",
    tglRequest:"16 Jul 2026", selesai:true,
    riwayat:[
      { jam:"16 Jul 2026 08:15", user:"Joko / KC Semarang",   isi:"Email peserta berubah menjadi wati.handayani@mail.com.", file:null },
      { jam:"16 Jul 2026 13:47", user:"Rina / Div. Layanan",  isi:"Email peserta sudah diperbarui.", file:null }
    ] },
  { noRequest:35998, kpa:"KPA-10029", nama:"Yuni Kartika",      nrp:"19930422007", tglLahir:"1993-04-22", cabang:"KC Palembang", tujuan:"Kepesertaan", subjek:"Update Data NPWP",
    tglRequest:"17 Jul 2026", selesai:false,
    riwayat:[
      { jam:"17 Jul 2026 09:33", user:"Bambang / KC Palembang", isi:"NPWP peserta belum tercatat pada sistem, mohon ditambahkan sesuai lampiran.", file:"npwp-yuni.jpg" }
    ] },
  { noRequest:35999, kpa:"KPA-10030", nama:"Sri Wahyuni",       nrp:"19850617008", tglLahir:"1985-06-17", cabang:"KC Denpasar", tujuan:"Pelayanan", subjek:"Permintaan Salinan Kartu Peserta",
    tglRequest:"18 Jul 2026", selesai:false,
    riwayat:[
      { jam:"18 Jul 2026 10:50", user:"Made / KC Denpasar", isi:"Peserta kehilangan kartu peserta ASABRI, mohon dicetakkan salinan.", file:null },
      { jam:"18 Jul 2026 15:05", user:"Yoga / Div. Layanan", isi:"Permintaan salinan kartu sedang diproses, mohon lampirkan surat keterangan kehilangan dari kepolisian.", file:null }
    ] },
  { noRequest:36000, kpa:"KPA-10031", nama:"Ratna Dewi",        nrp:"19910304009", tglLahir:"1991-03-04", cabang:"KC Balikpapan", tujuan:"Kepesertaan", subjek:"Koreksi Nama Peserta",
    tglRequest:"19 Jul 2026", selesai:false,
    riwayat:[
      { jam:"19 Jul 2026 08:05", user:"Andi / KC Balikpapan", isi:"Ejaan nama peserta pada sistem salah, seharusnya Ratna Dewi bukan Ratna Dewy.", file:"ktp-ratna.jpg" }
    ] },
  { noRequest:36001, kpa:"KPA-10032", nama:"Hendra Gunawan",    nrp:"19890128010", tglLahir:"1989-01-28", cabang:"KC Manado", tujuan:"Pelayanan", subjek:"Perubahan Data Rekening",
    tglRequest:"20 Jul 2026", selesai:true,
    riwayat:[
      { jam:"20 Jul 2026 09:22", user:"Christine / KC Manado", isi:"Rekening pencairan manfaat berubah ke Bank BRI cabang Manado.", file:"buku-tabungan-hendra.jpg" },
      { jam:"20 Jul 2026 16:03", user:"Fauzi / Div. Kepers.",  isi:"Data rekening baru sudah tersimpan dan siap digunakan untuk pencairan berikutnya.", file:null }
    ] },
  { noRequest:36002, kpa:"KPA-10033", nama:"Fitri Ramadhani",   nrp:"19940512011", tglLahir:"1994-05-12", cabang:"KC Padang", tujuan:"Kepesertaan", subjek:"Update Data Angkatan",
    tglRequest:"21 Jul 2026", selesai:false,
    riwayat:[
      { jam:"21 Jul 2026 10:40", user:"Zainal / KC Padang", isi:"Data angkatan peserta belum sesuai, seharusnya TNI AU bukan TNI AD.", file:"sk-pengangkatan-fitri.pdf" }
    ] },
  { noRequest:36003, kpa:"KPA-10034", nama:"Andi Saputra",      nrp:"19860303012", tglLahir:"1986-03-03", cabang:"KC Jakarta Utama", tujuan:"Pelayanan", subjek:"Permintaan Info Saldo THT",
    tglRequest:"22 Jul 2026", selesai:true,
    riwayat:[
      { jam:"22 Jul 2026 08:00", user:"Rina / KC Jakarta",    isi:"Peserta menanyakan info saldo THT terakhir untuk keperluan pengajuan KPR.", file:null },
      { jam:"22 Jul 2026 11:30", user:"Fauzi / Div. Kepers.", isi:"Info saldo THT sudah dikirimkan langsung ke peserta melalui Kantor Cabang.", file:"info-saldo-andi.pdf" }
    ] },
  { noRequest:36004, kpa:"KPA-10035", nama:"Lina Marlina",      nrp:"19920815013", tglLahir:"1992-08-15", cabang:"KC Bandung", tujuan:"Kepesertaan", subjek:"Koreksi Nomor SKEP",
    tglRequest:"23 Jul 2026", selesai:false,
    riwayat:[
      { jam:"23 Jul 2026 09:18", user:"Agus / KC Bandung", isi:"Nomor SKEP pengangkatan salah ketik, seharusnya KEP/1123/VII/2026.", file:"skep-koreksi-lina.pdf" }
    ] },
  { noRequest:36005, kpa:"KPA-10036", nama:"Joko Purnomo",      nrp:"19830706014", tglLahir:"1983-07-06", cabang:"KC Surabaya", tujuan:"Pelayanan", subjek:"Pemutakhiran Alamat",
    tglRequest:"24 Jul 2026", selesai:false,
    riwayat:[
      { jam:"24 Jul 2026 07:55", user:"Dewi / KC Surabaya", isi:"Alamat domisili peserta pindah ke Jl. Kertajaya No. 88, Surabaya.", file:null }
    ] },
  { noRequest:36006, kpa:"KPA-10037", nama:"Bambang Wijaya",    nrp:"19870219015", tglLahir:"1987-02-19", cabang:"KC Medan", tujuan:"Kepesertaan", subjek:"Perubahan Status Personil",
    tglRequest:"25 Jul 2026", selesai:false,
    riwayat:[
      { jam:"25 Jul 2026 10:10", user:"Hendra / KC Medan", isi:"Status personil peserta berubah dari Aktif menjadi Purnawirawan.", file:"sk-purnawirawan.pdf" }
    ] },
  { noRequest:36007, kpa:"KPA-10038", nama:"Nur Aisyah",        nrp:"19950927016", tglLahir:"1995-09-27", cabang:"KC Makassar", tujuan:"Pelayanan", subjek:"Update No. Telepon",
    tglRequest:"26 Jul 2026", selesai:true,
    riwayat:[
      { jam:"26 Jul 2026 08:30", user:"Sari / KC Makassar",   isi:"Nomor HP peserta diperbarui menjadi 0813-4455-6677.", file:null },
      { jam:"26 Jul 2026 12:15", user:"Rina / Div. Kepers.",  isi:"Nomor telepon sudah diperbarui pada sistem.", file:null }
    ] },
  { noRequest:36008, kpa:"KPA-10039", nama:"Rudi Hartono",      nrp:"19840411017", tglLahir:"1984-04-11", cabang:"KC Semarang", tujuan:"Kepesertaan", subjek:"Update Data NIK",
    tglRequest:"27 Jul 2026", selesai:false,
    riwayat:[
      { jam:"27 Jul 2026 09:45", user:"Joko / KC Semarang", isi:"NIK peserta pada sistem tertukar dengan peserta lain, mohon dikoreksi.", file:"ktp-rudi.jpg" }
    ] },
  { noRequest:36009, kpa:"KPA-10040", nama:"Maya Anggraini",    nrp:"19960130018", tglLahir:"1996-01-30", cabang:"KC Palembang", tujuan:"Pelayanan", subjek:"Permintaan Salinan Kartu Peserta",
    tglRequest:"28 Jul 2026", selesai:false,
    riwayat:[
      { jam:"28 Jul 2026 08:20", user:"Bambang / KC Palembang", isi:"Kartu peserta ASABRI rusak, mohon dicetakkan ulang.", file:null }
    ] },
  { noRequest:36014, kpa:"KPA-10041", nama:"Doni Kusuma",       nrp:"19891005019", tglLahir:"1989-10-05", cabang:"KC Denpasar", tujuan:"Kepesertaan", subjek:"Koreksi Pangkat",
    tglRequest:"29 Jul 2026", selesai:false,
    riwayat:[
      { jam:"29 Jul 2026 10:00", user:"Made / KC Denpasar", isi:"Pangkat peserta belum diperbarui sejak kenaikan pangkat terakhir bulan lalu.", file:"sk-kenaikan-doni.pdf" }
    ] },
  { noRequest:36016, kpa:"KPA-10042", nama:"Wulandari",         nrp:"19970822020", tglLahir:"1997-08-22", cabang:"KC Balikpapan", tujuan:"Pelayanan", subjek:"Perubahan Data Rekening",
    tglRequest:"30 Jul 2026", selesai:true,
    riwayat:[
      { jam:"30 Jul 2026 09:12", user:"Andi / KC Balikpapan", isi:"Rekening peserta ditutup, mohon diperbarui ke rekening baru BNI.", file:"buku-tabungan-wulan.jpg" },
      { jam:"30 Jul 2026 14:50", user:"Fauzi / Div. Kepers.", isi:"Rekening baru sudah tercatat dan aktif untuk pencairan manfaat.", file:null }
    ] },
  { noRequest:36017, kpa:"KPA-10043", nama:"Teguh Prasetya",    nrp:"19820314021", tglLahir:"1982-03-14", cabang:"KC Manado", tujuan:"Kepesertaan", subjek:"Update Data Angkatan",
    tglRequest:"31 Jul 2026", selesai:false,
    riwayat:[
      { jam:"31 Jul 2026 08:00", user:"Christine / KC Manado", isi:"Data angkatan peserta kosong pada sistem, mohon dilengkapi sesuai SK terlampir.", file:"sk-teguh.pdf" }
    ] }
];

/* ===========================================================================
   20. PEMBENTUKAN DAPEM
   ---------------------------------------------------------------------------
   Parameter run — di proses manual, nilai-nilai ini di-hardcode dan diulang
   ratusan kali di file SQL (dengan catatan "ubah bulan bayar"). Di sini
   diisi SEKALI saat periode dibuka, lalu dipakai semua tahap & pemeriksaan.
   =========================================================================== */
const DAPEM_PARAM = {
  blnbyr:        "202607",       // bulan bayar dapem yang dibentuk
  blnbyrPrev:    "202606",       // bulan bayar sebelumnya (pembanding)
  jnsbyr:        "20",           // 20 = Induk, 23 = Susulan
  jenis:         "Induk",
  tglCutoff:     "15 Jun 2026",  // entri < 16 Jun 2026
  tglDapem:      "01 Jul 2026",
  otenDari:      "01 Jun 2026",
  otenSampai:    "16 Jun 2026",
  tahunPajakAwal:"202601"
};

/* Enam tahap. 26 langkah di dokumen proses dikelompokkan ke sini. */
const DAPEM_TAHAP = [
  { no:1, kode:"generate",    nama:"Generate & Cleansing",   aktor:"TI (Manajemen Data)",  status:"aktif" },
  { no:2, kode:"kepesertaan", nama:"Validasi Kepesertaan",   aktor:"Div. Kepesertaan",     status:"terkunci" },
  { no:3, kode:"tunsil",      nama:"Tunjuk Silang & NIK",    aktor:"TI + Kepesertaan",     status:"terkunci" },
  { no:4, kode:"pajak",       nama:"Validasi Pajak",         aktor:"Bagian Pajak",         status:"terkunci" },
  { no:5, kode:"sipp",        nama:"Validasi SIPP",          aktor:"SIPP",                 status:"terkunci" },
  { no:6, kode:"yar",         nama:"Upload YAR & Kode OTEN", aktor:"TI + Keuangan",        status:"terkunci" }
];

/* Angka kontrol per tahap. Menggantikan kebiasaan mencatat "Generate 1 -> 1.845"
   sebagai komentar di file SQL. */
const DAPEM_RINGKAS = {
  generate:    { nopens:245310, delta:128,  bruto:1024800000000, netto:983400000000 },
  kepesertaan: { nopens:245297, delta:-13,  bruto:1024310000000, netto:982950000000 },
  tunsil:      { nopens:245297, delta:0,    bruto:1024310000000, netto:982950000000 },
  pajak:       { nopens:245297, delta:0,    bruto:1026880000000, netto:982950000000 },
  sipp:        { nopens:245297, delta:0,    bruto:1026880000000, netto:982950000000 },
  yar:         { nopens:245297, delta:0,    bruto:1026880000000, netto:982950000000 }
};

/* Langkah tanpa keputusan — dijalankan sistem, tidak perlu tombol.
   Ditampilkan ringkas supaya tetap bisa diaudit. */
const DAPEM_OTOMATIS = {
  generate: [
    { nama:"Isi kode cabang dari mitra bayar",        param:"CAB IN ('0','1000') / NULL", baris:412 },
    { nama:"Bersihkan koma pada NRP_NIP & NOPENS",    param:"LIKE '%,%'",                 baris:3 },
    { nama:"Bersihkan spasi pada rekening BRI",       param:"BANK = 'AAA'",               baris:27 },
    { nama:"Hitung ulang bruto, potongan & netto",    param:"seluruh baris periode",      baris:245310 },
    { nama:"Pembulatan netto ke kelipatan 100",       param:"seluruh baris periode",      baris:245310 }
  ],
  kepesertaan: [
    { nama:"Terapkan pemutakhiran NIK dari Kepesertaan", param:"berkas balikan", baris:0 }
  ],
  tunsil: [
    { nama:"Tandai penanggung PPh per NIK",          param:"agregasi per NIK",     baris:238104 },
    { nama:"Susun ADK tunjuk silang",                param:"BLNBYR = 202607",      baris:245297 }
  ],
  pajak: [
    { nama:"Bentuk data bruto sebelum pajak",        param:"seluruh baris periode", baris:245297 },
    { nama:"Hitung PPh 21 dengan tarif TER",         param:"per NIK, status PTKP",  baris:238104 }
  ],
  sipp: [
    { nama:"Bentuk berkas master & bayar ADK",       param:"BLNBYR 202607 / JNSBYR 20", baris:245297 },
    { nama:"Deteksi mutasi terhadap bulan lalu",     param:"pembanding 202606",         baris:1842 }
  ],
  yar: [
    { nama:"Salin data dapem ke tabel pembayaran",   param:"BLNBYR 202607", baris:245297 }
  ]
};

/* Pemeriksaan (gate). Kolom `param` memperlihatkan parameter SQL yang dipakai,
   supaya operator tahu persis dasar pemeriksaannya. */
const DAPEM_GATE = [
  /* --- Tahap 1: Generate & Cleansing --- */
  { tahap:"generate", kode:"D-01", nama:"Nomor pensiun ganda",
    param:"COUNT(NOPENS) > 1", sev:"tinggi", temuan:0 },
  { tahap:"generate", kode:"D-02", nama:"Cabang / bank / MAK kosong",
    param:"CAB, BANK, BRANCH, MAK, F_BYR IS NULL", sev:"tinggi", temuan:0 },
  { tahap:"generate", kode:"D-03", nama:"Pensiun pertama sendiri tidak terbit",
    param:"JNSBYR 10 · entri 01–15 Jun 2026", sev:"tinggi", temuan:0 },
  { tahap:"generate", kode:"D-04", nama:"Pensiun wari & tunjangan tidak terbit",
    param:"JNSBYR 10 · tgl dapem end = tgl lahir/SM", sev:"tinggi", temuan:0 },
  { tahap:"generate", kode:"D-05", nama:"Kancab Aceh selain POS & BSI",
    param:"CAB IN ('2200','2201') AND BANK NOT IN ('AAG','ABE')", sev:"sedang", temuan:0 },
  { tahap:"generate", kode:"D-06", nama:"Bank Mandiri masih terpakai",
    param:"BANK = 'ABD'", sev:"sedang", temuan:0 },
  { tahap:"generate", kode:"D-07", nama:"Bank BNC sudah tidak berlaku PKS",
    param:"BANK = 'AAD'", sev:"sedang", temuan:0 },
  { tahap:"generate", kode:"D-08", nama:"Pembayaran tunai",
    param:"F_BYR = 'T'", sev:"sedang", temuan:0 },
  { tahap:"generate", kode:"D-09", nama:"Tunjangan anak di atas 21 tahun",
    param:"KODE_JIWA IN ('0001','0002') · umur > 20 per 01 Jul 2026", sev:"tinggi", temuan:13 },
  { tahap:"generate", kode:"D-10", nama:"Tunjangan cacat tidak sama dengan master",
    param:"TUNJ_CACAT <> master tunjangan cacat", sev:"tinggi", temuan:7 },
  { tahap:"generate", kode:"D-11", nama:"Tunjangan IRJA tanpa provinsi Papua",
    param:"prov_id IN (35,36,37,38,…) AND TUNJ_IRJA = 0", sev:"sedang", temuan:0 },
  { tahap:"generate", kode:"D-12", nama:"Pensiun bagi PNS — 1 KPA lebih dari 1 nopens",
    param:"KODE_JIWA IN ('0100','0101','0102','0001','0002') · status personil = 2", sev:"tinggi", temuan:2 },
  { tahap:"generate", kode:"D-13", nama:"Rekening flagging berbeda dengan set dapem",
    param:"status flagging = 3 AND norek dapem = norek flagging", sev:"tinggi", temuan:5 },
  /* --- Tahap 2: Validasi Kepesertaan --- */
  { tahap:"kepesertaan", kode:"K-01", nama:"Belum otentikasi 2 bulan terakhir",
    param:"tidak ada otentikasi sejak 202605", sev:"tinggi", temuan:34 },
  { tahap:"kepesertaan", kode:"K-02", nama:"Seharusnya terbit tapi tidak muncul",
    param:"balikan Kepesertaan", sev:"tinggi", temuan:6 },
  { tahap:"kepesertaan", kode:"K-03", nama:"Seharusnya tidak terbit",
    param:"balikan Kepesertaan", sev:"tinggi", temuan:9 },
  { tahap:"kepesertaan", kode:"K-04", nama:"Mitra calon dapem ≠ mitra flagging kredit",
    param:"mitra dapem <> mitra flagging", sev:"sedang", temuan:3 },
  /* --- Tahap 3: Tunjuk Silang & NIK --- */
  { tahap:"tunsil", kode:"T-01", nama:"NIK kosong",
    param:"NIK IS NULL OR NIK = ''", sev:"tinggi", temuan:0 },
  { tahap:"tunsil", kode:"T-02", nama:"NIK ganda lebih dari 2 nopens",
    param:"COUNT(*) > 2 GROUP BY NIK", sev:"sedang", temuan:11 },
  { tahap:"tunsil", kode:"T-03", nama:"Penanggung PPh ganda dalam satu NIK",
    param:"kode jiwa kembar dalam satu NIK", sev:"tinggi", temuan:2 },
  /* --- Tahap 4: Validasi Pajak --- */
  { tahap:"pajak", kode:"P-01", nama:"Selisih PPh terhadap balikan Bagian Pajak",
    param:"PPh sistem <> PPh balikan", sev:"tinggi", temuan:0 },
  { tahap:"pajak", kode:"P-02", nama:"Sudah masuk dapem terusan tahun berjalan",
    param:"BLNBYR 202601–202607 · sudah dilaporkan", sev:"sedang", temuan:0 },
  /* --- Tahap 5: Validasi SIPP --- */
  { tahap:"sipp", kode:"S-01", nama:"Pensiun pokok ≠ penetapan pokok ADK",
    param:"PENS_POKOK <> penspok per kode jiwa", sev:"tinggi", temuan:0 },
  { tahap:"sipp", kode:"S-02", nama:"Ada tunjangan cacat tapi gaji pokok kosong",
    param:"TUNJ_CACAT > 0 AND GAPOK IS NULL", sev:"tinggi", temuan:0 },
  { tahap:"sipp", kode:"S-03", nama:"Kode provinsi tidak terbaca SIPP",
    param:"prov_id di luar 33–38", sev:"sedang", temuan:0 },
  { tahap:"sipp", kode:"S-04", nama:"Potongan hutang padahal sudah lunas",
    param:"POT_HUTANG > 0 AND sisa hutang = 0", sev:"tinggi", temuan:0 },
  { tahap:"sipp", kode:"S-05", nama:"Selisih rekap SIPP dengan data internal",
    param:"per MAK · jumlah, bruto, netto", sev:"tinggi", temuan:0 },
  /* --- Tahap 6: Upload YAR & Kode OTEN --- */
  { tahap:"yar", kode:"Y-01", nama:"Kode otentikasi masih kosong",
    param:"OTEN IS NULL", sev:"tinggi", temuan:0 },
  { tahap:"yar", kode:"Y-02", nama:"Kode cabang kosong di tabel pembayaran",
    param:"CAB IS NULL · BLNBYR 202607", sev:"tinggi", temuan:0 },
  { tahap:"yar", kode:"Y-03", nama:"Tanggal entri tidak seragam",
    param:"TG_INP1 <> 01 Jul 2026", sev:"sedang", temuan:0 }
];

/* Rincian temuan. Sengaja hanya beberapa gate yang diisi — cukup untuk
   memperagakan alur tinjau → pilih → terapkan. */
const DAPEM_TEMUAN = {
  "D-09": {
    aturan:"Anak berumur lebih dari 21 tahun per 01 Jul 2026 dan tanggal dapem end-nya sudah terlewat, sehingga tunjangan seharusnya tidak terbit. Anak yang masih kuliah dikecualikan.",
    aksi:"Keluarkan dari dapem",
    kolom:["Nopens","Nama","Kode Jiwa","Umur","Tgl Dapem End","Catatan"],
    baris:[
      { pilih:true,  sel:["2013110847","ANANDA PRATAMA","0001","22","01 Mei 2026",""] },
      { pilih:true,  sel:["2011210299","BAGAS SETIAWAN","0001","23","01 Apr 2026",""] },
      { pilih:false, sel:["2014140204","CITRA DEWANTI","0002","21","01 Ags 2027","Masih kuliah — dikecualikan"] },
      { pilih:true,  sel:["2012110558","DIMAS ANGGARA","0001","22","01 Mar 2026",""] },
      { pilih:true,  sel:["2013110992","ERIKA PUTRI","0002","24","01 Feb 2026",""] },
      { pilih:false, sel:["2015110331","FARHAN MAULANA","0001","21","01 Des 2027","Masih kuliah — dikecualikan"] },
      { pilih:true,  sel:["2011210447","GITA RAHAYU","0001","23","01 Jan 2026",""] }
    ]
  },
  "D-10": {
    aturan:"Nilai tunjangan cacat pada calon dapem berbeda dengan master tunjangan cacat. Peserta yang sudah meninggal (dapem terusan) tidak berhak atas tunjangan cacat.",
    aksi:"Samakan dengan master",
    kolom:["Nopens","Nama","Tunj. Cacat Dapem","Tunj. Cacat Master","Selisih","Catatan"],
    baris:[
      { pilih:true,  sel:["1997110357","HADI SUSANTO","1.808.300","904.150","+904.150",""] },
      { pilih:true,  sel:["2000110100","INDRA GUNAWAN","1.731.600","1.298.700","+432.900",""] },
      { pilih:false, sel:["1990120012","JOKO WIDODO","1.448.400","0","+1.448.400","Sudah meninggal — nolkan lewat koreksi manual"] },
      { pilih:true,  sel:["2002110253","KARTIKA SARI","2.284.900","1.713.675","+571.225",""] },
      { pilih:true,  sel:["2002110562","LUKMAN HAKIM","1.731.600","1.298.700","+432.900",""] }
    ]
  },
  "D-12": {
    aturan:"Satu nomor KPA memiliki lebih dari satu nomor pensiun dengan status personil PNS. Pensiun pokoknya harus dibagi, bukan diberikan penuh ke masing-masing.",
    aksi:"Bagi pensiun pokok",
    kolom:["KPA","Nopens","Nama","Kode Jiwa","Pens. Pokok","Seharusnya"],
    baris:[
      { pilih:true, sel:["CZ103326","CZ10332612","SITI AMINAH","0100","1.591.200","795.600"] },
      { pilih:true, sel:["CZ103326","CZ10332613","RIZKY AMANDA","0001","1.591.200","795.600"] }
    ]
  },
  "D-13": {
    aturan:"Nomor rekening pada calon dapem mengikuti rekening flagging pinjaman milik peserta lain dalam satu KPA. Rekening yatim seharusnya mengikuti set rekening dapem, bukan rekening flagging.",
    aksi:"Kembalikan ke set dapem",
    kolom:["KPA","Nopens","Nama","Norek Dapem","Norek Set Dapem","Mitra"],
    baris:[
      { pilih:true, sel:["EZ109152","EZ10915213","NOVITA SARI","1448****0502","1448****0502","BRI KK ASABRI"] },
      { pilih:true, sel:["BE385294","BE38529413","OKTAVIAN HANIF","0002****4929","0187****1704","SMBC KCP Wonosari"] },
      { pilih:true, sel:["DE306629","DE30662913","PUTRI HAWI","2006****8890","2006****8890","Mantap KC Tasikmalaya"] },
      { pilih:true, sel:["ED366529","ED36652913","QORI ANANDA","0177****5502","0177****5502","BRI KC Trenggalek"] },
      { pilih:false,sel:["BZ115850","BZ11585013","RAHMA ELSA","0000****6756","0000****6756","KPRK Ujungberung"] }
    ]
  },
  "K-01": {
    aturan:"Peserta belum melakukan otentikasi dalam dua bulan terakhir. Sesuai ketentuan semester II, dapem tetap dibentuk tetapi diberi kode otentikasi blokir sampai peserta melakukan otentikasi.",
    aksi:"Beri kode blokir",
    kolom:["Nopens","Nama","Otentikasi Terakhir","Kanal","Kantor Bayar","Catatan"],
    baris:[
      { pilih:true, sel:["1996140026","SUPARMAN","12 Mar 2026","Digital","BRI KC Solo",""] },
      { pilih:true, sel:["1991140523","TUTI HERAWATI","28 Feb 2026","Manual","POS Yogyakarta",""] },
      { pilih:true, sel:["1999120053","UMAR BAKRI","05 Mar 2026","Digital","BSI KC Medan",""] }
    ]
  },
  "K-02": {
    aturan:"Menurut Kepesertaan nopens berikut seharusnya terbit pada dapem bulan ini, tetapi tidak muncul saat pembentukan.",
    aksi:"Terbitkan ke dapem",
    kolom:["Nopens","Nama","Kode Jiwa","Alasan Kepesertaan","Tgl Dapem End"],
    baris:[
      { pilih:true, sel:["2006140118","AGUS SALIM","1000","SK pensiun sudah terbit 12 Mei 2026","—"] },
      { pilih:true, sel:["2007140226","BUDIONO","0100","Perbaikan tanggal batas sudah dilakukan","—"] }
    ]
  },
  "K-03": {
    aturan:"Menurut Kepesertaan nopens berikut seharusnya tidak terbit pada dapem bulan ini karena haknya sudah berakhir.",
    aksi:"Keluarkan dari dapem",
    kolom:["Nopens","Nama","Kode Jiwa","Alasan Kepesertaan","Tgl Dapem End"],
    baris:[
      { pilih:true, sel:["1994110552","CAHYONO","1000","Meninggal 03 Jun 2026","01 Jul 2026"] },
      { pilih:true, sel:["2003120884","DEWI ANGGRAINI","0100","Menikah lagi, hak wari berakhir","01 Jun 2026"] },
      { pilih:true, sel:["2009140337","EKO PRASETYO","0001","Sudah bekerja tetap","01 Mei 2026"] }
    ]
  },
  "K-04": {
    aturan:"Mitra bayar pada calon dapem berbeda dengan mitra flagging kredit yang tercatat di Kepesertaan.",
    aksi:"Sesuaikan mitra bayar",
    kolom:["Nopens","Nama","Mitra Dapem","Mitra Flagging","Catatan"],
    baris:[
      { pilih:true, sel:["2002140771","FAJAR NUGROHO","BRI KC Solo","Mantap KC Solo","Flagging aktif sejak Mei 2026"] },
      { pilih:true, sel:["1998110443","GALIH SAPUTRA","SMBC KCP Wonosari","BWS KC Cirebon","Take over Juni 2026"] }
    ]
  },
  "T-02": {
    aturan:"Satu NIK dipakai oleh lebih dari dua nomor pensiun. Perlu dipastikan memang satu keluarga penerima, karena PPh 21 dihitung atas gabungan penghasilan per NIK.",
    aksi:"Tandai sudah diverifikasi",
    kolom:["NIK","Jumlah Nopens","Nopens","Hubungan","Total Bruto"],
    baris:[
      { pilih:true, sel:["3174****0117","3","2008140xxx, 2008140yyy, 2008140zzz","Janda + 2 anak","7.240.600"] },
      { pilih:true, sel:["3273****0442","3","2011210xxx, 2011210yyy, 2011210zzz","Janda + 2 anak","6.880.150"] },
      { pilih:true, sel:["3515****0908","4","2005110xxx dan 3 lainnya","Janda + 3 anak","9.120.400"] }
    ]
  },
  "T-03": {
    aturan:"Dalam satu NIK terdapat lebih dari satu baris dengan kode jiwa yang sama, sehingga penanggung PPh tidak dapat ditentukan secara tunggal. Jika dibiarkan, PPh atas bruto gabungan berpotensi dipotong dua kali.",
    aksi:"Tetapkan penanggung",
    kolom:["NIK","Nopens","Nama","Kode Jiwa","Bruto","Status"],
    baris:[
      { pilih:true, sel:["3174****0001","2010110447","VINA MARLINA","0100","4.820.400","Kandidat penanggung"] },
      { pilih:true, sel:["3174****0001","2010110448","VINA MARLINA","0100","4.820.400","Kandidat penanggung"] }
    ]
  }
};

/* Riwayat kirim–terima dengan pihak luar. Loop ini bisa terjadi berkali-kali
   dan di proses manual hanya terekam di rantai email. */
const DAPEM_PUTARAN = {
  pajak: [
    { putaran:1, kirim:"18 Jun 2026 16:20", oleh:"Menda", berkas:"dapem-202607-pajak.xlsx", balas:"20 Jun 2026 09:45", hasil:"Selisih pada 12 nopens", status:"Selesai" },
    { putaran:2, kirim:"20 Jun 2026 14:10", oleh:"Menda", berkas:"dapem-202607-pajak-rev1.xlsx", balas:"—", hasil:"Menunggu balasan", status:"Menunggu" }
  ],
  sipp: [
    { putaran:1, kirim:"22 Jun 2026 17:00", oleh:"Menda", berkas:"6 berkas (master, bayar, susulan, mutasi, stop, tunjuk silang)", balas:"23 Jun 2026 11:20", hasil:"Penspok tidak sama pada 8 nopens", status:"Selesai" },
    { putaran:2, kirim:"23 Jun 2026 15:40", oleh:"Menda", berkas:"2 berkas (master, bayar)", balas:"—", hasil:"Menunggu balasan", status:"Menunggu" }
  ]
};

/* Berkas ADK untuk SIPP. Penamaan dibentuk sistem — di proses manual diketik
   tangan dan penanggalannya mudah salah. */
const DAPEM_BERKAS_SIPP = [
  { urut:1, jenis:"Master",          nama:"Master 20260721100001_16-06-2026", baris:245297, status:"Siap" },
  { urut:2, jenis:"Bayar",           nama:"20260721100001_16-06-2026",        baris:245297, status:"Siap" },
  { urut:3, jenis:"Susulan",         nama:"20260722100001_16-06-2026",        baris:1845,   status:"Siap" },
  { urut:4, jenis:"Mutasi",          nama:"20260723100001_16-06-2026",        baris:1842,   status:"Siap" },
  { urut:5, jenis:"Stop",            nama:"20260724100001_16-06-2026",        baris:612,    status:"Siap" },
  { urut:6, jenis:"ADK Tunjuk Silang",nama:"ADK_TUNJUK_SILANG_202607",        baris:245297, status:"Siap" }
];

/* Daftar periode pada layar utama. */
const DAPEM_PERIODE = [
  { periode:"202607", jenis:"Induk",   tahap:"Generate & Cleansing", tahapNo:1, status:"Berjalan", menunggu:"TI (Manajemen Data)",
    nopens:245310, bruto:1024800000000, netto:983400000000, temuan:27, cutoff:"15 Jun 2026" },
  { periode:"202607", jenis:"Susulan", tahap:"Belum dimulai",        tahapNo:0, status:"Draft",    menunggu:"—",
    nopens:0, bruto:0, netto:0, temuan:0, cutoff:"30 Jun 2026" },
  { periode:"202606", jenis:"Induk",   tahap:"Selesai",              tahapNo:6, status:"Selesai",  menunggu:"—",
    nopens:245182, bruto:1021400000000, netto:980100000000, temuan:0, cutoff:"15 Mei 2026" },
  { periode:"202606", jenis:"Susulan", tahap:"Selesai",              tahapNo:6, status:"Selesai",  menunggu:"—",
    nopens:1793,   bruto:7480000000,    netto:7190000000,   temuan:0, cutoff:"31 Mei 2026" },
  { periode:"202605", jenis:"Induk",   tahap:"Selesai",              tahapNo:6, status:"Selesai",  menunggu:"—",
    nopens:245044, bruto:1019800000000, netto:978600000000, temuan:0, cutoff:"15 Apr 2026" }
];

/* ===========================================================================
   21. PEMBENTUKAN NON DAPEM
   Jenis bayar 10 (pensiun pertama), 11 (kekurangan pensiun), 12 (uang duka).
   =========================================================================== */
const NONDAPEM_PARAM = {
  blnbyr:      "202606",   // bulan bayar data non dapem yang ditarik
  blnbyrDapem: "202607",   // dibentuk berbarengan dapem induk bulan berikutnya
  jnsbyr:      "10, 11, 12"
};

const NONDAPEM_RINGKAS = { nopens:2627, jenis10:844, jenis11:1591, jenis12:192, bruto:41280000000, netto:39640000000 };

/* Tiga lajur aktor. Sama seperti dapem, yang membedakan perlakuan adalah jenis
   batasnya: Pajak tidak memakai YANDU sehingga penyerahannya di luar sistem. */
const NONDAPEM_LANE = [
  { kode:"ti",       nama:"TI (Menda)", jenis:"dalam sistem" },
  { kode:"pajak",    nama:"Pajak",      jenis:"luar sistem" },
  { kode:"keuangan", nama:"Keuangan",   jenis:"dalam sistem" }
];

/* F1.2.1 & F1.2.2 — rekonsiliasi ringkasan vs rincian.
   Di proses manual dua tabel ditarik lalu dicocokkan di Excel. */
const NONDAPEM_SELISIH = [
  { pilih:true, nopens:"1995210160", nama:"WAHYU SANTOSO",  jenis:"11", ringkasan:"1.250.000", rincian:"1.250.050", selisih:"50",      sebab:"Nilai bruto rincian berbeda" },
  { pilih:true, nopens:"1993110284", nama:"XAVERIUS DONI",  jenis:"11", ringkasan:"2.480.000", rincian:"0",         sebab:"Tanggal entri tidak cocok", rincianKosong:true },
  { pilih:true, nopens:"2001120039", nama:"YULIANA DEWI",   jenis:"11", ringkasan:"3.120.000", rincian:"3.120.000", selisih:"0",       sebab:"Nomor pengajuan berbeda" },
  { pilih:true, nopens:"1998110771", nama:"ZAINAL ABIDIN",  jenis:"11", ringkasan:"960.000",   rincian:"1.920.000", selisih:"-960.000",sebab:"Rincian terhitung dua kali" }
];

/* F1.2.3 — kelengkapan data. N-01 angkanya mengikuti sisa selisih di atas. */
const NONDAPEM_GATE = [
  { kode:"N-01", nama:"Ringkasan tidak sama dengan rincian",
    param:"JNSBYR 11 · bruto ringkasan vs rincian", sev:"tinggi", temuan:4 },
  { kode:"N-02", nama:"Kode cabang kosong atau tidak valid",
    param:"CAB IN ('0','1000') OR CAB IS NULL", sev:"tinggi", temuan:0 },
  { kode:"N-03", nama:"Kantor bayar POS tanpa kode juru bayar",
    param:"BANK = 'AAG' AND KD_JBY IS NULL", sev:"sedang", temuan:0 },
  { kode:"N-04", nama:"Uang duka wafat terkena potongan pajak",
    param:"JNSBYR 12 AND POT_PPH21 <> 0", sev:"tinggi", temuan:2 }
];

/* Rincian temuan yang bisa ditinjau. N-02 dan N-03 bersih pada periode ini,
   jadi tidak punya rincian — sengaja dibiarkan begitu. */
const NONDAPEM_TEMUAN = {
  "N-04": {
    aturan:"Uang duka wafat (jenis bayar 12) tidak dikenakan PPh 21. Baris berikut masih memiliki potongan PPh, sehingga netto yang dibayarkan kurang dari yang seharusnya.",
    aksi:"Nolkan potongan PPh",
    kolom:["Nopens","Nama Penerima","Jenis Bayar","Bruto","POT PPh21","Netto Seharusnya"],
    baris:[
      { pilih:true, sel:["1997120884","SUMIYATI","12","29.380.000","1.469.000","29.380.000"] },
      { pilih:true, sel:["2001120147","HERLINA WATI","12","24.120.000","1.206.000","24.120.000"] }
    ]
  }
};

/* F1.2.4 — backup ke DB Dev sebelum data diserahkan ke Pajak.
   Langkah ini tidak punya kotak keputusan, tetapi wajib dan mudah terlewat. */
const NONDAPEM_BACKUP = {
  sumber: "DB_PROD.asabri_peserta.dbo.AP3_TBL_YAR_ALL",
  tujuan: "x_AP3_TBL_YAR_ALL_NONDAPEM_BCK (DB Dev)",
  param:  "JNSBYR IN ('10','11','12') AND BLNBYR = '202606'",
  baris:  2627
};

/* F1.2.5 – F1.2.7 — satu putaran penyerahan ke Pajak.
   Berbeda dengan dapem: Pajak MENARIK sendiri datanya, bukan dikirimi berkas. */
const NONDAPEM_PUTARAN = {
  putaran: 1,
  info:    "02 Jul 2026 10:15",
  oleh:    "Menda",
  sumber:  "Aplikasi Pensiun (Dropping Dana) + Yandu (Report UKP)",
  balas:   "03 Jul 2026 14:30",
  berkas:  "NON DAPEM JUN KIRIM SISFO.xlsx",
  tabel:   "x_tbl_nondapem_ALL_202606",
  hasil:   "Selisih PPh pada 6 nopens",
  lama:    "1 hari 4 jam"
};

/* F1.2.8 — perhitungan ulang setelah balikan pajak masuk.
   Perhatikan jenis bayar: PPh & potongan hanya 10 dan 11, sedangkan bruto dan
   pembulatan mencakup 12 — karena uang duka wafat tidak dikenakan pajak. */
const NONDAPEM_HITUNG = [
  { urut:1, nama:"Perbarui PPh 21 dari balikan Pajak",
    rumus:"POT_PPH21 = [PPH 21] pada tabel balikan", param:"JNSBYR 10, 11",     baris:2435 },
  { urut:2, nama:"Hitung ulang jumlah potongan",
    rumus:"JML_POTONG = POT_ASKES + POT_HUTANG + POT_LAIN + POT_PPH21", param:"JNSBYR 10, 11", baris:2435 },
  { urut:3, nama:"Hitung ulang tunjangan lain",
    rumus:"TUNJ_LAIN = TUNJ_CACAT + POT_PPH21 + TUNJ_IRJA", param:"JNSBYR 10, 11", baris:2435 },
  { urut:4, nama:"Hitung ulang jumlah bruto",
    rumus:"JML_BRUTO = JML_NETTO + JML_POTONG", param:"JNSBYR 10, 11, 12", baris:2627 },
  { urut:5, nama:"Hitung ulang pembulatan",
    rumus:"PEMBULATAN = JML_BRUTO − (PENS_POKOK + TUNJ_ISTRI + TUNJ_ANAK + TUNJ_BERAS + TUNJ_LAIN)",
    param:"JNSBYR 10, 11, 12", baris:2627 }
];

/* F1.2.10 — Rekap III Non Dapem yang dicetak Div. Keuangan.
   Jumlah nopens tidak dijumlahkan antar mata anggaran: satu peserta dapat
   muncul pada beberapa mata anggaran sekaligus. */
const NONDAPEM_REKAP_MAK = [
  { mak:"51311", uraian:"Pensiun Pokok",          jumlah:2435, bruto:28640000000, netto:27980000000 },
  { mak:"51312", uraian:"Tunjangan Keluarga",     jumlah:1982, bruto: 3410000000, netto: 3310000000 },
  { mak:"51313", uraian:"Tunjangan Beras",        jumlah:2435, bruto: 2180000000, netto: 2120000000 },
  { mak:"51322", uraian:"Tunjangan Cacat",        jumlah:  41, bruto:  180000000, netto:  176000000 },
  { mak:"51324", uraian:"Tunjangan Lain & Pajak", jumlah:2435, bruto: 1230000000, netto:  894000000 },
  { mak:"51411", uraian:"Uang Duka Wafat",        jumlah: 192, bruto: 5640000000, netto: 5160000000 }
];

/* ---------------------------------------------------------------------------
   22. LINTAS UNIT — siapa yang sedang memegang proses
   Tiga jenis batas yang berbeda perlakuannya:
     dalam sistem    → serah terima tugas, status berpindah pemilik seketika
     luar sistem     → tukar berkas (unit ASABRI yang belum pakai YANDU)
     luar organisasi → putaran asinkron, tidak bisa dikejar lewat sistem
   --------------------------------------------------------------------------- */
const DAPEM_LANE = [
  { kode:"ti",          nama:"TI (Menda)",   jenis:"dalam sistem" },
  { kode:"kepesertaan", nama:"Kepesertaan",  jenis:"dalam sistem" },
  { kode:"pajak",       nama:"Pajak",        jenis:"luar sistem" },
  { kode:"sipp",        nama:"SIPP",         jenis:"luar organisasi" },
  { kode:"keuangan",    nama:"Keuangan",     jenis:"dalam sistem" }
];

/* tahap → lane pemiliknya */
const DAPEM_TAHAP_LANE = {
  generate:"ti", kepesertaan:"kepesertaan", tunsil:"ti",
  pajak:"pajak", sipp:"sipp", yar:"ti"
};

/* Keadaan menunggu per tahap. Lama menunggu sengaja nilai tetap supaya
   tampilan prototipe selalu sama tiap kali didemokan. */
const DAPEM_MENUNGGU = {
  kepesertaan:{ sejak:"18 Jun 2026 16:40", lama:"1 hari 3 jam",  oleh:"Menda",
                rincian:"10 temuan dikirim untuk diperiksa",
                aksi:"buka", aksiLabel:"Buka Layar Kepesertaan", tujuan:"dapem-validasi" },
  pajak:      { sejak:"20 Jun 2026 14:10", lama:"2 hari 4 jam",  oleh:"Menda",
                rincian:"putaran 2 · 12.350 baris dikirim",
                aksi:"unggah", aksiLabel:"⬆ Unggah Balikan Pajak" },
  sipp:       { sejak:"23 Jun 2026 15:40", lama:"3 hari 1 jam",  oleh:"Menda",
                rincian:"putaran 2 · 2 dari 6 berkas dikirim ulang",
                aksi:"unggah", aksiLabel:"⬆ Unggah Balikan SIPP" }
};

/* ---------------------------------------------------------------------------
   23. VALIDASI DAPEM — SISI DIV. KEPESERTAAN
   Layar terpisah dengan data yang sama tetapi kewenangan berbeda: hanya
   menyatakan sesuai / tidak sesuai, tanpa tombol perbaikan apa pun.
   --------------------------------------------------------------------------- */
const DAPEM_VALIDASI_KEP = {
  periode:"202607", jenis:"Induk",
  dikirim:"18 Jun 2026 16:40", oleh:"Menda (TI Manajemen Data)",
  batas:"20 Jun 2026",
  pengantar:"Mohon diperiksa daftar berikut sebelum dapem diproses ke tahap berikutnya. Tandai setiap baris Sesuai atau Tidak Sesuai; yang ditandai tidak sesuai akan dikembalikan ke TI untuk diperbaiki."
};

/* ---------------------------------------------------------------------------
   24. REKAP III — SISI KEUANGAN
   Ujung alur: F1.1.25 (TI menginformasikan) → F1.1.26 (Keuangan mencetak).
   Di YANDU lama ini menu YARPEN → KU 000 - REK III.
   --------------------------------------------------------------------------- */
const DAPEM_REKAP_MAK = [
  { mak:"51311", uraian:"Pensiun Pokok",            jumlah:245297, bruto:812450000000, netto:790120000000 },
  { mak:"51312", uraian:"Tunjangan Keluarga",       jumlah:198442, bruto: 96180000000, netto: 93640000000 },
  { mak:"51313", uraian:"Tunjangan Beras",          jumlah:245297, bruto: 74310000000, netto: 72880000000 },
  { mak:"51321", uraian:"Tunjangan IRJA",           jumlah:  1284, bruto:  1280000000, netto:  1240000000 },
  { mak:"51322", uraian:"Tunjangan Cacat",          jumlah:   612, bruto:  1090000000, netto:  1060000000 },
  { mak:"51324", uraian:"Tunjangan Lain & Pajak",   jumlah:238104, bruto: 41570000000, netto: 24010000000 }
];

/* Empat langkah di tahap akhir. Dua di antaranya (mode pemeliharaan dan kode
   otentikasi) tidak punya kotak sendiri di bagan proses, padahal menentukan
   peserta dibayar atau tidak. */
const DAPEM_LANGKAH_YAR = [
  { urut:1, nama:"Aktifkan mode pemeliharaan",             ket:"Mencegah transaksi lain masuk saat data dipindahkan ke tabel pembayaran" },
  { urut:2, nama:"Unggah data dapem ke tabel pembayaran",  ket:"Beserta proses potong hutang dapem" },
  { urut:3, nama:"Tetapkan kode otentikasi",               ket:"Dijamin / bayar langsung / blokir sampai peserta melakukan otentikasi" },
  { urut:4, nama:"Nonaktifkan mode pemeliharaan",          ket:"Dikembalikan setelah seluruh proses selesai" }
];

/* ===========================================================================
   26. DATA DAPEM — seluruh baris dapem yang sudah terbentuk
   Satu baris = satu nomor pensiun pada satu bulan bayar. Di proses manual
   daftar ini hanya bisa dilihat dengan menarik tabel langsung dari basis data.
   Jumlah bruto, pembulatan, dan netto TIDAK disimpan: dihitung ulang di app.js
   memakai rumus yang sama dengan dapem, supaya angkanya tidak mungkin
   bertentangan satu sama lain.
     JML_BRUTO  = pokok + istri + anak + beras + lain + PEMBULATAN
     JML_NETTO  = JML_BRUTO - JML_POTONG   (kelipatan 100)
   =========================================================================== */
const DAPEM_DATA = [
  { periode:"202607", jenis:"Induk", nopens:"198411000", nama:"SUPARMAN", jiwa:"1000", nik:"3174****0100", mak:"51311",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:1736400, istri:173640, anak:86820, beras:289680, lain:52092,
    pot:57163, bulat:31, oten:"00" },
  { periode:"202607", jenis:"Induk", nopens:"198511007", nama:"TUTI HERAWATI", jiwa:"1000", nik:"3175****0103", mak:"51311",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:1744600, istri:174460, anak:0, beras:289680, lain:52338,
    pot:55218, bulat:40, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"198601014", nama:"UMAR BAKRI", jiwa:"1000", nik:"3176****0106", mak:"51311",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:1752700, istri:175270, anak:0, beras:289680, lain:52581,
    pot:55441, bulat:10, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"198711021", nama:"ANANDA PRATAMA", jiwa:"0100", nik:"3177****0109", mak:"51312",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:1760800, istri:0, anak:0, beras:144840, lain:52824,
    pot:47641, bulat:77, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"198821028", nama:"KARTIKA SARI", jiwa:"0100", nik:"3178****0112", mak:"51313",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:1768900, istri:0, anak:0, beras:144840, lain:53067,
    pot:47843, bulat:36, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"198911035", nama:"HADI SUSANTO", jiwa:"0001", nik:"3179****0115", mak:"51322",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:620800, istri:0, anak:0, beras:144840, lain:922774,
    pot:19141, bulat:27, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199011042", nama:"AGUS SALIM", jiwa:"0002", nik:"3180****0118", mak:"51321",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:620900, istri:0, anak:0, beras:144840, lain:1298627,
    pot:19143, bulat:76, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199111049", nama:"RASYID HALIM", jiwa:"0102", nik:"3181****0121", mak:"51311",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:1793300, istri:0, anak:0, beras:289680, lain:53799,
    pot:52074, bulat:95, oten:"00" },
  { periode:"202607", jenis:"Induk", nopens:"199201056", nama:"SITI AMINAH", jiwa:"1000", nik:"3182****0124", mak:"51311",
    bank:"Mantap KCP Jakarta ASABRI", cab:"2000", norek:"2003****4135", pokok:1801400, istri:180140, anak:0, beras:289680, lain:54042,
    pot:56780, bulat:18, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199311063", nama:"BUDIONO", jiwa:"1000", nik:"3183****0127", mak:"51311",
    bank:"BRI KK ASABRI Jakarta", cab:"2000", norek:"1448****0502", pokok:1809500, istri:180950, anak:90475, beras:289680, lain:54285,
    pot:59265, bulat:75, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199421070", nama:"EKO PRASETYO", jiwa:"1000", nik:"3184****0130", mak:"51312",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:1817600, istri:181760, anak:0, beras:289680, lain:54528,
    pot:57226, bulat:58, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199511077", nama:"CAHYONO", jiwa:"0100", nik:"3185****0133", mak:"51313",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:1825700, istri:0, anak:0, beras:144840, lain:54771,
    pot:49263, bulat:52, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199611084", nama:"DEWI ANGGRAINI", jiwa:"0100", nik:"3186****0136", mak:"51322",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:1833800, istri:0, anak:0, beras:144840, lain:959164,
    pot:49466, bulat:62, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199711091", nama:"FAJAR NUGROHO", jiwa:"0001", nik:"3187****0139", mak:"51321",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:621900, istri:0, anak:0, beras:144840, lain:1298657,
    pot:19168, bulat:71, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"199801098", nama:"GALIH SAPUTRA", jiwa:"0002", nik:"3188****0142", mak:"51311",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:622000, istri:0, anak:0, beras:144840, lain:18660,
    pot:19171, bulat:71, oten:"00" },
  { periode:"202607", jenis:"Induk", nopens:"199911105", nama:"INDRA GUNAWAN", jiwa:"0102", nik:"3189****0145", mak:"51311",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:1858200, istri:0, anak:0, beras:289680, lain:55746,
    pot:53697, bulat:71, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200021112", nama:"JOKO PURNOMO", jiwa:"1000", nik:"3190****0148", mak:"51311",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:1866300, istri:186630, anak:0, beras:289680, lain:55989,
    pot:58565, bulat:66, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200111119", nama:"LUKMAN HAKIM", jiwa:"1000", nik:"3191****0151", mak:"51312",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:1874400, istri:187440, anak:0, beras:289680, lain:56232,
    pot:58788, bulat:36, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200211126", nama:"MARYAM SOLEHA", jiwa:"1000", nik:"3192****0154", mak:"51313",
    bank:"Mantap KCP Jakarta ASABRI", cab:"2000", norek:"2003****4135", pokok:1882500, istri:188250, anak:94125, beras:289680, lain:56475,
    pot:61363, bulat:33, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200311133", nama:"NOVITA SARI", jiwa:"0100", nik:"3193****0157", mak:"51322",
    bank:"BRI KK ASABRI Jakarta", cab:"2000", norek:"1448****0502", pokok:1890700, istri:0, anak:0, beras:144840, lain:960871,
    pot:50888, bulat:77, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200401140", nama:"OKTAVIAN HANIF", jiwa:"0100", nik:"3194****0160", mak:"51321",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:1898800, istri:0, anak:0, beras:144840, lain:1336964,
    pot:51091, bulat:87, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200511147", nama:"PUTRI HAWI", jiwa:"0001", nik:"3195****0163", mak:"51311",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:623000, istri:0, anak:0, beras:144840, lain:18690,
    pot:19196, bulat:66, oten:"00" },
  { periode:"202607", jenis:"Induk", nopens:"200621154", nama:"QORI ANANDA", jiwa:"0002", nik:"3196****0166", mak:"51311",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:623100, istri:0, anak:0, beras:144840, lain:18693,
    pot:19198, bulat:65, oten:"31" },
  { periode:"202607", jenis:"Induk", nopens:"200711161", nama:"RAHMA ELSA", jiwa:"0102", nik:"3197****0169", mak:"51311",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:1923100, istri:0, anak:0, beras:289680, lain:57693,
    pot:55319, bulat:46, oten:"31" },
  { periode:"202606", jenis:"Induk", nopens:"200811168", nama:"SLAMET RIYADI", jiwa:"1000", nik:"3198****0172", mak:"51312",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:1931200, istri:193120, anak:96560, beras:289680, lain:57936,
    pot:62764, bulat:68, oten:"31" },
  { periode:"202606", jenis:"Induk", nopens:"200911175", nama:"TRI WAHYUNI", jiwa:"1000", nik:"3199****0175", mak:"51313",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:1939400, istri:193940, anak:0, beras:289680, lain:58182,
    pot:60575, bulat:73, oten:"31" },
  { periode:"202606", jenis:"Induk", nopens:"198401182", nama:"USMAN EFENDI", jiwa:"1000", nik:"3200****0178", mak:"51322",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:1947500, istri:194750, anak:0, beras:289680, lain:962575,
    pot:60798, bulat:93, oten:"31" },
  { periode:"202606", jenis:"Induk", nopens:"198511189", nama:"VINA MARLINA", jiwa:"0100", nik:"3201****0181", mak:"51321",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:1955600, istri:0, anak:0, beras:144840, lain:1338668,
    pot:52511, bulat:3, oten:"31" },
  { periode:"202606", jenis:"Induk", nopens:"198621196", nama:"WAWAN SETIAWAN", jiwa:"0100", nik:"3202****0184", mak:"51311",
    bank:"Mantap KCP Jakarta ASABRI", cab:"2000", norek:"2003****4135", pokok:1963700, istri:0, anak:0, beras:144840, lain:58911,
    pot:52713, bulat:62, oten:"00" },
  { periode:"202606", jenis:"Induk", nopens:"198711203", nama:"YANTI KUSUMA", jiwa:"0001", nik:"3203****0187", mak:"51311",
    bank:"BRI KK ASABRI Jakarta", cab:"2000", norek:"1448****0502", pokok:624100, istri:0, anak:0, beras:144840, lain:18723,
    pot:19223, bulat:60, oten:"31" },
  { periode:"202606", jenis:"Susulan", nopens:"198811210", nama:"ZULKIFLI NUR", jiwa:"0002", nik:"3204****0190", mak:"51311",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:624200, istri:0, anak:0, beras:144840, lain:18726,
    pot:19226, bulat:60, oten:"31" },
  { periode:"202606", jenis:"Susulan", nopens:"198911217", nama:"ADI SUCIPTO", jiwa:"0102", nik:"3205****0193", mak:"51312",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:1988100, istri:0, anak:0, beras:289680, lain:59643,
    pot:56944, bulat:21, oten:"31" },
  { periode:"202606", jenis:"Susulan", nopens:"199001224", nama:"BAMBANG IRAWAN", jiwa:"1000", nik:"3206****0196", mak:"51313",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:1996200, istri:199620, anak:0, beras:289680, lain:59886,
    pot:62137, bulat:51, oten:"31" },
  { periode:"202606", jenis:"Susulan", nopens:"199111231", nama:"CHANDRA WIJAYA", jiwa:"1000", nik:"3207****0199", mak:"51322",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:2004300, istri:200430, anak:100215, beras:289680, lain:964279,
    pot:64865, bulat:61, oten:"31" },
  { periode:"202605", jenis:"Induk", nopens:"199221238", nama:"DIAN PERTIWI", jiwa:"1000", nik:"3208****0202", mak:"51321",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:2012400, istri:201240, anak:0, beras:289680, lain:1340372,
    pot:62583, bulat:91, oten:"31" },
  { periode:"202605", jenis:"Induk", nopens:"199311245", nama:"ENDANG SRI", jiwa:"0100", nik:"3209****0205", mak:"51311",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:2020500, istri:0, anak:0, beras:144840, lain:60615,
    pot:54133, bulat:78, oten:"00" },
  { periode:"202605", jenis:"Induk", nopens:"199411252", nama:"FIRMAN SYAH", jiwa:"0100", nik:"3210****0208", mak:"51311",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:2028700, istri:0, anak:0, beras:144840, lain:60861,
    pot:54338, bulat:37, oten:"31" },
  { periode:"202605", jenis:"Induk", nopens:"199511259", nama:"GUNAWAN HADI", jiwa:"0001", nik:"3211****0211", mak:"51311",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:625200, istri:0, anak:0, beras:144840, lain:18756,
    pot:19251, bulat:55, oten:"31" }
];

/* ---------------------------------------------------------------------------
   27. DOKUMEN BALIKAN DARI SIPP
   SIPP di luar organisasi: berkas ADK dikirim dan hasil validasinya diterima
   lewat SharePoint Validasi SIPP. Di proses manual berkas-berkas ini hanya
   tersimpan di folder pribadi, tidak terlacak per putaran.
   --------------------------------------------------------------------------- */
const DAPEM_SIPP_JENIS = [
  "Hasil Validasi Master",
  "Hasil Validasi Bayar",
  "Rekap Selisih per MAK",
  "Berita Acara Validasi",
  "Lain-lain"
];

const DAPEM_SIPP_DOK = [
  { putaran:1, jenis:"Hasil Validasi Master", nama:"Hasil_Validasi_Master_202607.xlsx",
    ukuran:"1,8 MB", oleh:"Menda", tgl:"23 Jun 2026 11:20",
    catatan:"Penspok tidak sama pada 8 nopens" },
  { putaran:1, jenis:"Hasil Validasi Bayar", nama:"Hasil_Validasi_Bayar_202607.xlsx",
    ukuran:"2,4 MB", oleh:"Menda", tgl:"23 Jun 2026 11:22",
    catatan:"Sesuai" }
];

/* ---------------------------------------------------------------------------
   28. DATA NON DAPEM — peserta yang masuk pembayaran di luar dapem
   Jenis bayar 10 (pensiun pertama), 11 (kekurangan pensiun), 12 (uang duka).
   Yang disimpan hanya komponennya; TUNJ_LAIN, bruto, potongan, dan netto
   dihitung ulang di app.js dengan rumus yang sama seperti SQL non dapem:
     TUNJ_LAIN  = TUNJ_CACAT + POT_PPH21 + TUNJ_IRJA
     JML_POTONG = potongan lain + POT_PPH21
     JML_BRUTO  = pokok + istri + anak + beras + TUNJ_LAIN + PEMBULATAN
     JML_NETTO  = JML_BRUTO - JML_POTONG   (kelipatan 100)
   Dua baris jenis 12 masih memiliki PPh — itulah temuan N-04 yang bisa
   ditinjau di layar Pembentukan NON DAPEM.
   --------------------------------------------------------------------------- */
const NONDAPEM_JENIS_LABEL = {
  "10": "Pensiun Pertama", "11": "Kekurangan Pensiun", "12": "Uang Duka Wafat"
};

const NONDAPEM_DATA = [
  { nopens:"2006140118", nama:"AGUS SALIM", jenis:"10", nik:"3174****0200", mak:"51312",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:2664300, istri:266430, anak:133215, beras:289680,
    cacat:0, irja:0, pph:79929, potLain:66607, bulat:82 },
  { nopens:"2007140226", nama:"BUDIONO", jenis:"10", nik:"3175****0205", mak:"51311",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:1892400, istri:0, anak:0, beras:144840,
    cacat:0, irja:0, pph:56772, potLain:47310, bulat:70 },
  { nopens:"2010110447", nama:"VINA MARLINA", jenis:"10", nik:"3176****0210", mak:"51311",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:2320800, istri:232080, anak:0, beras:289680,
    cacat:0, irja:0, pph:69624, potLain:58020, bulat:60 },
  { nopens:"2011210299", nama:"BAGAS SETIAWAN", jenis:"10", nik:"3177****0215", mak:"51311",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:1745600, istri:0, anak:0, beras:144840,
    cacat:0, irja:0, pph:52368, potLain:43640, bulat:0 },
  { nopens:"2012110558", nama:"DIMAS ANGGARA", jenis:"10", nik:"3178****0220", mak:"51312",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:2088900, istri:208890, anak:104445, beras:289680,
    cacat:0, irja:0, pph:62667, potLain:52222, bulat:7 },
  { nopens:"2013110992", nama:"ERIKA PUTRI", jenis:"10", nik:"3179****0225", mak:"51311",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:1960400, istri:0, anak:0, beras:144840,
    cacat:0, irja:0, pph:58812, potLain:49010, bulat:70 },
  { nopens:"2014140204", nama:"CITRA DEWANTI", jenis:"10", nik:"3180****0230", mak:"51311",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:2470100, istri:247010, anak:0, beras:289680,
    cacat:0, irja:0, pph:74103, potLain:61752, bulat:62 },
  { nopens:"1995210160", nama:"WAHYU SANTOSO", jenis:"11", nik:"3181****0235", mak:"51311",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:986400, istri:98640, anak:0, beras:144840,
    cacat:0, irja:0, pph:29592, potLain:24660, bulat:80 },
  { nopens:"1993110284", nama:"XAVERIUS DONI", jenis:"11", nik:"3182****0240", mak:"51311",
    bank:"Mantap KCP Jakarta ASABRI", cab:"2000", norek:"2003****4135", pokok:2480000, istri:248000, anak:0, beras:289680,
    cacat:0, irja:0, pph:74400, potLain:62000, bulat:20 },
  { nopens:"1998110771", nama:"ZAINAL ABIDIN", jenis:"11", nik:"3183****0245", mak:"51311",
    bank:"BRI KK ASABRI Jakarta", cab:"2000", norek:"1448****0502", pokok:960000, istri:96000, anak:0, beras:144840,
    cacat:0, irja:0, pph:28800, potLain:24000, bulat:60 },
  { nopens:"2001120039", nama:"YULIANA DEWI", jenis:"11", nik:"3184****0250", mak:"51312",
    bank:"BRI KC Solo", cab:"1201", norek:"0177****5502", pokok:3120000, istri:312000, anak:156000, beras:289680,
    cacat:0, irja:0, pph:93600, potLain:78000, bulat:20 },
  { nopens:"1997110357", nama:"HADI SUSANTO", jenis:"11", nik:"3185****0255", mak:"51311",
    bank:"POS Yogyakarta", cab:"1401", norek:"AAG****1704", pokok:2108600, istri:210860, anak:0, beras:289680,
    cacat:904150, irja:0, pph:63258, potLain:52715, bulat:25 },
  { nopens:"1984110044", nama:"RASYID HALIM", jenis:"11", nik:"3186****0260", mak:"51311",
    bank:"BSI KC Medan", cab:"2200", norek:"0002****4929", pokok:3120800, istri:312080, anak:0, beras:289680,
    cacat:0, irja:1280000, pph:93624, potLain:78020, bulat:60 },
  { nopens:"1991140523", nama:"TUTI HERAWATI", jenis:"11", nik:"3187****0265", mak:"51311",
    bank:"Mantap KC Tasikmalaya", cab:"1300", norek:"2006****8890", pokok:1736490, istri:0, anak:0, beras:144840,
    cacat:0, irja:0, pph:52094, potLain:43412, bulat:82 },
  { nopens:"1996140026", nama:"SUPARMAN", jenis:"11", nik:"3188****0270", mak:"51311",
    bank:"SMBC KCP Wonosari", cab:"1401", norek:"0187****1704", pokok:2480700, istri:248070, anak:0, beras:289680,
    cacat:0, irja:0, pph:74421, potLain:62017, bulat:67 },
  { nopens:"1997120884", nama:"SUMIYATI", jenis:"12", nik:"3189****0275", mak:"51411",
    bank:"BRI KC Trenggalek", cab:"1502", norek:"0177****9021", pokok:27911000, istri:0, anak:0, beras:0,
    cacat:0, irja:0, pph:1469000, potLain:0, bulat:0 },
  { nopens:"2001120147", nama:"HERLINA WATI", jenis:"12", nik:"3190****0280", mak:"51411",
    bank:"KPRK Ujungberung", cab:"1300", norek:"0000****6756", pokok:22914000, istri:0, anak:0, beras:0,
    cacat:0, irja:0, pph:1206000, potLain:0, bulat:0 },
  { nopens:"1994110552", nama:"MARYAM SOLEHA", jenis:"12", nik:"3191****0285", mak:"51411",
    bank:"BRI KC Banjar", cab:"1300", norek:"0162****9503", pokok:19240000, istri:0, anak:0, beras:0,
    cacat:0, irja:0, pph:0, potLain:0, bulat:0 },
  { nopens:"1990120012", nama:"SRI WAHYUNI", jenis:"12", nik:"3192****0290", mak:"51411",
    bank:"Mantap KCP Jakarta ASABRI", cab:"2000", norek:"2003****4135", pokok:24680000, istri:0, anak:0, beras:0,
    cacat:0, irja:0, pph:0, potLain:0, bulat:0 },
  { nopens:"2003120884", nama:"DEWI ANGGRAINI", jenis:"12", nik:"3193****0295", mak:"51411",
    bank:"BRI KK ASABRI Jakarta", cab:"2000", norek:"1448****0502", pokok:21450000, istri:0, anak:0, beras:0,
    cacat:0, irja:0, pph:0, potLain:0, bulat:0 }
];

/* ---------------------------------------------------------------------------
   20. PENGELOLAAN ALIH STATUS PESERTA — Data Alih Status per Pengajuan
   Data dikelompokkan per PENGAJUAN supaya sesuai kenyataannya: mekanisme
   Perorangan selalu berisi tepat satu peserta, mekanisme Kolektif berisi
   sebanyak baris yang diunggah lewat template Excel. Tabel di layar menampilkan
   satu baris per PESERTA — app.js meratakan kelompok ini saat halaman dimuat,
   dan tiap baris ikut membawa tanggal pengajuan & tipe pengajuannya.

   Struktur satu pengajuan:
     { tglPengajuan, mekanisme, tipe, peserta:[ …data peserta… ] }
     mekanisme : "Perorangan" | "Kolektif"
     tipe      : "Batal" | "Kembali"

   Data peserta memakai 19 kolom yang sama dengan Template Alih Status
   Kolektif, ditambah:
     kta        — nomor Kartu Tanda Anggota, dipakai pencarian filter "Peserta"
     tglDps     — tanggal DPS; terbit otomatis saat data pertama kali disimpan
     buktiBayar — nama berkas, hanya terisi lewat form Perorangan
   `nrpLama` / `kta` boleh null — di tabel nilainya ditampilkan sebagai "—".
   Semua tanggal disimpan format ISO (yyyy-mm-dd) dan diformat ke dd-mm-yyyy
   oleh asFmtTgl() di app.js.

   Tiga pengajuan pertama (lima peserta, No DPS 000133–000129) adalah contoh
   nyata dari FSD; sisanya dibuat massal lewat buatPengajuanAlihStatus()
   dengan No DPS berlanjut turun sampai 000001 — ubah angka jumlah pesertanya
   kalau mau daftar lebih pendek.
   --------------------------------------------------------------------------- */
const ALIH_STATUS_GOL = [
  "GOL.I/A","GOL.I/B","GOL.I/C","GOL.I/D",
  "GOL.II/A","GOL.II/B","GOL.II/C","GOL.II/D",
  "GOL.III/A","GOL.III/B","GOL.III/C","GOL.III/D",
  "GOL.IV/A","GOL.IV/B","GOL.IV/C","GOL.IV/D","GOL.IV/E"
];

/* Pilihan-pilihan dropdown pada Form Alih Status Peserta. Daftar yang sama
   dipakai generator di bawah supaya data contoh selalu cocok dengan opsinya. */
const ALIH_STATUS_MEKANISME    = ["Perorangan", "Kolektif"];
const ALIH_STATUS_TIPE         = ["Batal", "Kembali"];
const ALIH_STATUS_ANGKATAN     = ["TNI AD", "TNI AL", "TNI AU", "Polri", "PNS Kemhan"];
const ALIH_STATUS_UNOR         = ["Mabes TNI", "Mabes TNI AD", "Mabes TNI AL", "Mabes TNI AU",
                                  "Mabes Polri", "Kementerian Pertahanan"];
const ALIH_STATUS_PERSONIL     = ["Prajurit", "PNS", "Purnawirawan", "Pensiunan"];
const ALIH_STATUS_MENIKAH      = ["Belum Menikah", "Menikah", "Duda", "Janda"];
const ALIH_STATUS_SATKER       = ["KOREM 084/BJ", "KODIM 0827", "KODIM 0830", "LANTAMAL V",
                                  "LANUD ISWAHJUDI", "POLDA JATIM", "SETJEN KEMHAN", "RSPAD GATOT SOEBROTO"];

/* Lookup KPA → data kepesertaan untuk autofill Form Alih Status Peserta
   mekanisme Perorangan (pola yang sama dengan BUM_KPA_LOOKUP). Pesertanya
   diambil dari data induk DATA_PESERTA_KELOLA (KPA = `ktpa`, NRP/NIP, nama,
   tanggal lahir, TMT, pangkat akhir) supaya konsisten dengan layar Data
   Peserta; nilainya sudah diselaraskan dengan pilihan dropdown di form, dan
   UNOR / Status Personil / Status Menikah dilengkapi karena tidak ada di data
   induk. Semua tanggal format ISO (yyyy-mm-dd). */
const ALIH_STATUS_KPA_LOOKUP = {
  "BZ111369": { nrpBaru:"196105061981011001", nama:"SURIPTO",         tglLahir:"1961-05-06", angkatan:"TNI AD",     unor:"Mabes TNI AD",          statusPersonil:"PNS",          gol:"GOL.II/D",  tmtPangkat:"1981-01-01", statusMenikah:"Duda" },
  "AY105460": { nrpBaru:"196807191990031001", nama:"JUWANDI",         tglLahir:"1968-07-19", angkatan:"PNS Kemhan", unor:"Kementerian Pertahanan", statusPersonil:"PNS",          gol:"GOL.III/B", tmtPangkat:"1990-03-01", statusMenikah:"Menikah" },
  "EY101086": { nrpBaru:"196807291992031002", nama:"WARDI",           tglLahir:"1968-07-29", angkatan:"Polri",      unor:"Mabes Polri",           statusPersonil:"PNS",          gol:"GOL.III/A", tmtPangkat:"1992-03-01", statusMenikah:"Menikah" },
  "CB163890": { nrpBaru:"163890",             nama:"MARIA CHRISTINA", tglLahir:"1963-12-05", angkatan:"TNI AL",     unor:"Mabes TNI AL",          statusPersonil:"Purnawirawan", gol:"GOL.III/A", tmtPangkat:"1988-02-01", statusMenikah:"Janda" },
  "AD500667": { nrpBaru:"199003152015031002", nama:"JOKO WIDIYANTO",  tglLahir:"1990-03-15", angkatan:"TNI AD",     unor:"Mabes TNI AD",          statusPersonil:"PNS",          gol:"GOL.III/B", tmtPangkat:"2015-03-01", statusMenikah:"Belum Menikah" },
  "AL600334": { nrpBaru:"198502102010121004", nama:"DEWI ANGGRAINI",  tglLahir:"1985-02-10", angkatan:"TNI AL",     unor:"Mabes TNI AL",          statusPersonil:"PNS",          gol:"GOL.III/A", tmtPangkat:"2010-12-01", statusMenikah:"Menikah" }
};

const ALIH_STATUS_NAMA_DEPAN = [
  "SUPRIYADI","ENDANG","HARTONO","SRI WAHYUNI","AGUS SALIM","NURHAYATI","JOKO SUSILO",
  "RETNO PALUPI","DIDIK PURNOMO","LILIS SURYANI","BAMBANG IRAWAN","TITIK HANDAYANI",
  "SUGENG RIYADI","MARYATI","HERI SETIAWAN","DWI ASTUTI","SLAMET RIYANTO","SITI AMINAH",
  "PURWANTO","YULI KRISTANTI","IMAM SYAFI'I","ERNAWATI","MUJIONO","RATNA JUWITA",
  "DARMAWAN","SUPARMI","WAHYU HIDAYAT","INDRAWATI","SUTRISNO","KARTINI"
];

const asPutar = (arr, n) => arr[n % arr.length];
const asTgl   = (thn, m, d) => `${thn}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/* `n` sekaligus jadi No DPS peserta, jadi harus unik — itu yang menjamin
   NRP, KTA, dan nomor-nomor lain hasil generator juga tidak pernah kembar. */
function buatPesertaAlihStatus(n) {
  const thnLahir  = 1962 + (n % 22);
  const thnCpns   = thnLahir + 22 + (n % 5);
  const thnPindah = 1999 + (n % 22);
  return {
    nrpBaru:  `${thnLahir}${String((n % 12) + 1).padStart(2, "0")}${String((n % 28) + 1).padStart(2, "0")}${thnCpns}${String((n % 12) + 1).padStart(2, "0")}${n % 2 === 0 ? "1" : "2"}${String((n % 900) + 1).padStart(3, "0")}`,
    nrpLama:  n % 3 === 0 ? `${8600000 + n * 7}` : null,
    kta:      `${asPutar(["CD","CE","CC","CY"], n)}${String(300000 + n * 37).padStart(6, "0")}`,
    nama:     asPutar(ALIH_STATUS_NAMA_DEPAN, n),
    tglLahir: asTgl(thnLahir, (n % 12) + 1, (n % 28) + 1),
    angkatan: asPutar(ALIH_STATUS_ANGKATAN, n),
    unor:     asPutar(ALIH_STATUS_UNOR, n),
    statusPersonil: asPutar(ALIH_STATUS_PERSONIL, n),
    gol:      asPutar(ALIH_STATUS_GOL, n),
    tmtPangkat: asTgl(thnCpns + (n % 12), (n % 12) + 1, 1),
    gajiPokok:  3200000 + (n % 40) * 125000,
    statusMenikah: asPutar(ALIH_STATUS_MENIKAH, n),
    satkerLama: asPutar(ALIH_STATUS_SATKER, n),
    satkerBaru: asPutar(ALIH_STATUS_SATKER, n + 3),
    tglPindah:  asTgl(thnPindah, (n % 11) + 1, (n % 26) + 2),
    noSkep:     `SKEP/${1200 + n}/${asPutar(["III","VI","IX","XII"], n)}/${thnPindah}`,
    tglSkep:    asTgl(thnPindah, (n % 11) + 1, (n % 25) + 1),
    jumlahDiizinkan: 1 + (n % 4),
    tglBayar:   asTgl(Math.min(thnPindah + 1 + (n % 6), 2025), (n % 12) + 1, (n % 26) + 2),
    noDps:      String(n).padStart(6, "0"),
    tglDps:     asTgl(Math.min(thnPindah + 1 + (n % 6), 2025), (n % 12) + 1, (n % 27) + 1),
    buktiBayar: null
  };
}

/* Membuat pengajuan sampai jatah `jumlahPeserta` habis. No DPS diambil dari
   jatah yang tersisa sehingga turun berurutan (…, 000002, 000001), dan tanggal
   pengajuan mundur dua hari per pengajuan dari tanggal terbaru. */
function buatPengajuanAlihStatus(jumlahPeserta) {
  const terbaru = new Date(2026, 7, 24);   /* 24 Agustus 2026 */
  const baris = [];
  let sisa = jumlahPeserta;
  for (let i = 0; sisa > 0; i++) {
    const n = i + 1;
    const kolektif = n % 3 === 0;
    const banyak = Math.min(sisa, kolektif ? 3 + (n % 9) : 1);
    const tgl = new Date(terbaru);
    tgl.setDate(terbaru.getDate() - i * 2);
    baris.push({
      tglPengajuan: asTgl(tgl.getFullYear(), tgl.getMonth() + 1, tgl.getDate()),
      mekanisme:    kolektif ? "Kolektif" : "Perorangan",
      tipe:         asPutar(ALIH_STATUS_TIPE, n),
      peserta:      Array.from({ length: banyak }, () => buatPesertaAlihStatus(sisa--))
    });
  }
  return baris;
}

const DATA_ALIH_STATUS_PENGAJUAN = [
  { tglPengajuan:"2026-08-27", mekanisme:"Perorangan", tipe:"Kembali",
    peserta:[
      { nrpBaru:"196805091987031001", nrpLama:null, kta:"CD317133", nama:"MULYONO", tglLahir:"1968-05-09",
        angkatan:"PNS Kemhan", unor:"Kementerian Pertahanan", statusPersonil:"PNS", gol:"GOL.III/C",
        tmtPangkat:"2011-04-01", gajiPokok:4350000, statusMenikah:"Menikah",
        satkerLama:"KODIM 0827", satkerBaru:"KOREM 084/BJ", tglPindah:"2000-05-31",
        noSkep:"SKEP/1187/V/2000", tglSkep:"2000-05-02", jumlahDiizinkan:1,
        tglBayar:"2013-02-11", noDps:"000133", tglDps:"2013-01-08", buktiBayar:"bukti-bayar-000133.pdf" }
    ] },

  { tglPengajuan:"2026-08-26", mekanisme:"Kolektif", tipe:"Kembali",
    peserta:[
      { nrpBaru:"196804081991032001", nrpLama:null, kta:"CE360132", nama:"ASIH SURANI", tglLahir:"1968-04-08",
        angkatan:"PNS Kemhan", unor:"Kementerian Pertahanan", statusPersonil:"PNS", gol:"GOL.IV/A",
        tmtPangkat:"2002-04-01", gajiPokok:4875000, statusMenikah:"Menikah",
        satkerLama:"LANTAMAL V", satkerBaru:"KOREM 084/BJ", tglPindah:"2000-05-31",
        noSkep:"SKEP/1188/V/2000", tglSkep:"2000-05-02", jumlahDiizinkan:2,
        tglBayar:"2002-10-14", noDps:"000132", tglDps:"2002-09-26", buktiBayar:null },
      { nrpBaru:"196804181994031004", nrpLama:null, kta:"CC306131", nama:"SAMIN", tglLahir:"1968-04-18",
        angkatan:"TNI AD", unor:"Mabes TNI AD", statusPersonil:"Prajurit", gol:"GOL.III/C",
        tmtPangkat:"2018-10-01", gajiPokok:4120000, statusMenikah:"Menikah",
        satkerLama:"KODIM 0830", satkerBaru:"KOREM 084/BJ", tglPindah:"2000-05-31",
        noSkep:"SKEP/1189/V/2000", tglSkep:"2000-05-02", jumlahDiizinkan:1,
        tglBayar:"2022-10-05", noDps:"000131", tglDps:"2022-09-13", buktiBayar:null },
      { nrpBaru:"196630519920132003", nrpLama:null, kta:"CY104130", nama:"DRG. RIA BRILLIANTARI", tglLahir:"1966-03-05",
        angkatan:"PNS Kemhan", unor:"Kementerian Pertahanan", statusPersonil:"PNS", gol:"GOL.IV/D",
        tmtPangkat:"2007-04-01", gajiPokok:5460000, statusMenikah:"Menikah",
        satkerLama:"RSPAD GATOT SOEBROTO", satkerBaru:"KOREM 084/BJ", tglPindah:"2006-06-30",
        noSkep:"SKEP/1190/VI/2006", tglSkep:"2006-06-05", jumlahDiizinkan:3,
        tglBayar:"2007-12-03", noDps:"000130", tglDps:"2007-11-08", buktiBayar:null }
    ] },

  { tglPengajuan:"2026-08-25", mekanisme:"Perorangan", tipe:"Kembali",
    peserta:[
      { nrpBaru:"197001121990031002", nrpLama:"8801120", kta:"CD319129", nama:"BAMBANG SUTRISNO", tglLahir:"1970-01-12",
        angkatan:"Polri", unor:"Mabes Polri", statusPersonil:"Prajurit", gol:"GOL.III/B",
        tmtPangkat:"2016-10-01", gajiPokok:3980000, statusMenikah:"Duda",
        satkerLama:"POLDA JATIM", satkerBaru:"KOREM 084/BJ", tglPindah:"2005-04-01",
        noSkep:"SKEP/1191/III/2005", tglSkep:"2005-03-14", jumlahDiizinkan:2,
        tglBayar:"2018-04-02", noDps:"000129", tglDps:"2018-03-15", buktiBayar:"bukti-bayar-000129.pdf" }
    ] },

  ...buatPengajuanAlihStatus(128)
];

/* ---------------------------------------------------------------------------
   21. ALIH STATUS PESERTA — UNGGAH BERKAS KOLEKTIF
   Isi berkas contoh yang "terbaca" ketika mekanisme Kolektif dipilih, dipakai
   untuk mensimulasikan langkah Validasi dan Submit. Bentuknya sengaja sama
   dengan DATA_PEREMAJAAN supaya tabel hasil validasi bisa memakai pola render
   yang sama.
   status: "valid" | "tanpa-perubahan" | "ditolak" (yang ditolak wajib `alasan`)
   --------------------------------------------------------------------------- */
const DATA_ALIH_STATUS_KOLEKTIF = {
  templateNama: "Template Alih Status Kolektif",
  templateFile: "Template Alih Status Kolektif.xlsx",
  namaBerkas:   "alih_status_kolektif_koreem084.xlsx",
  kolomError:   ["NRP/NIP Baru", "Nama Peserta", "Satker Baru", "Tanggal Pindah"],
  rows: [
    { nilai:["196805091987031001", "MULYONO",              "KOREM 084/BJ", "2000-05-31"], status:"valid" },
    { nilai:["196804081991032001", "ASIH SURANI",          "KOREM 084/BJ", "2000-05-31"], status:"valid" },
    { nilai:["197001121990031002", "BAMBANG SUTRISNO",     "KOREM 084/BJ", "2005-04-01"], status:"valid" },
    { nilai:["196804181994031004", "SAMIN",                "KODIM 0827",   "2000-05-31"], status:"valid" },
    { nilai:["196630519920132003", "DRG. RIA BRILLIANTARI","KOREM 084/BJ", "2006-06-30"], status:"tanpa-perubahan" },
    { nilai:["198711052010121004", "HERI SETIAWAN",        "LANUD ISWAHJUDI", "2026-13-02"],
      status:"ditolak", alasan:["Tanggal Pindah bukan tanggal yang sah"] },
    { nilai:["XD222424",           "NAMA TIDAK DIKENAL",   "-",            "2024-02-01"],
      status:"ditolak", alasan:["NRP/NIP Baru tidak ditemukan di data peserta", "Satker Baru wajib diisi"] }
  ]
};

/* ---------------------------------------------------------------------------
   22. PENGELOLAAN DATA PESERTA — daftar induk peserta untuk pencarian
   Dipakai layar "List Peserta". Semua kolom yang bisa dipilih di
   dropdown "Tipe Pencarian" tersimpan di setiap baris, walau tidak semuanya
   ditampilkan di tabel hasil (sebagian hanya muncul di modal Detail).
   Tanggal disimpan sebagai teks "dd-mm-yyyy" supaya bisa langsung ditampilkan;
   pembanding bertipe TANGGAL di app.js yang mengubahnya jadi urutan sortir.
   Kolom kosong ditulis "-" supaya tabel tidak pernah menampilkan sel hampa.
   --------------------------------------------------------------------------- */
const DATA_PESERTA_KELOLA = [
  { migrasiId:"MG-0000114069", nrp:"196105061981011001", nopens:"BZ131770111046", ktpa:"BZ111369", nama:"SURIPTO",
    tempatLahir:"MAGELANG", tglLahir:"06-05-1961", tmt:"01-01-1981",
    noSkep:"SKEP/613/II/V/1981", tglSkep:"01-01-1981", noSkepPensiun:"KEP/331/V/2019", tglSkepPensiun:"01-06-2019",
    pangkatAwal:"GOL.I/B", pangkatAkhir:"GOL.II/D", kesatuan:"ZIDAM IV/DIP", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000027118", nrp:"271807", nopens:"-", ktpa:"BC147967", nama:"SOETARTO",
    tempatLahir:"SEMARANG", tglLahir:"16-10-1927", tmt:"01-01-1969",
    noSkep:"-", tglSkep:"01-01-1969", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"LETDA", pangkatAkhir:"KAPTEN", kesatuan:"KOREM 074/WT", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Tidak Valid" },
  { migrasiId:"MG-0000105460", nrp:"196807191990031001", nopens:"AY105460111121", ktpa:"AY105460", nama:"JUWANDI",
    tempatLahir:"KEBUMEN", tglLahir:"19-07-1968", tmt:"01-03-1990",
    noSkep:"-", tglSkep:"01-03-1990", noSkepPensiun:"KEP/1180/VII/2026", tglSkepPensiun:"01-08-2026",
    pangkatAwal:"GOL.II/A", pangkatAkhir:"GOL.III/B", kesatuan:"DITJEN STRAHAN KEMHAN", angkatan:"KEMHAN",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"Asabri - Taspen (Keluar)", statusValid:"Valid" },
  { migrasiId:"MG-0000101086", nrp:"196807291992031002", nopens:"EY101086111002", ktpa:"EY101086", nama:"WARDI",
    tempatLahir:"PURWOKERTO", tglLahir:"29-07-1968", tmt:"01-03-1992",
    noSkep:"-", tglSkep:"01-03-1992", noSkepPensiun:"KEP/0904/VI/2026", tglSkepPensiun:"01-08-2026",
    pangkatAwal:"GOL.II/A", pangkatAkhir:"GOL.III/A", kesatuan:"RUMKIT BHAYANGKARA PUSAT PUSDOKKES POLRI", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000010741", nrp:"10741", nopens:"-", ktpa:"BB146468", nama:"SOERJO SOELARTO",
    tempatLahir:"SURAKARTA", tglLahir:"16-01-1924", tmt:"01-01-1967",
    noSkep:"-", tglSkep:"01-01-1967", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"LETDA", pangkatAkhir:"MAYOR", kesatuan:"SKODAM VII/DIP", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"MENINGGAL AKTIF", alihStatus:"-", statusValid:"Tidak Valid" },
  { migrasiId:"MG-0000001073", nrp:"198411012025212012", nopens:"-", ktpa:"EP001073", nama:"ASTUTI",
    tempatLahir:"PALANGKARAYA", tglLahir:"01-11-1984", tmt:"01-10-2025",
    noSkep:"KEP/1453/IX/2025", tglSkep:"25-09-2025", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.V", pangkatAkhir:"GOL.V", kesatuan:"POLRES PALANGKARAYA", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"Taspen - Asabri (Masuk)", statusValid:"Valid" },
  { migrasiId:"MG-0000000737", nrp:"197801042025211005", nopens:"-", ktpa:"EP000737", nama:"HERMAN",
    tempatLahir:"KUALA KAPUAS", tglLahir:"04-01-1978", tmt:"01-10-2025",
    noSkep:"KEP/1453/IX/2025", tglSkep:"25-09-2025", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.V", pangkatAkhir:"GOL.V", kesatuan:"POLRES KAPUAS", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"Taspen - Asabri (Masuk)", statusValid:"Valid" },
  { migrasiId:"MG-0000000614", nrp:"198510052025212013", nopens:"-", ktpa:"EP000614", nama:"HIPDAWATI",
    tempatLahir:"KUALA KAPUAS", tglLahir:"05-10-1985", tmt:"01-10-2025",
    noSkep:"KEP/1453/IX/2025", tglSkep:"25-09-2025", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.V", pangkatAkhir:"GOL.V", kesatuan:"POLRES KAPUAS", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"Taspen - Asabri (Masuk)", statusValid:"Valid" },
  { migrasiId:"MG-0000001300", nrp:"198409302025211006", nopens:"-", ktpa:"EP001300", nama:"SUJARTO",
    tempatLahir:"BANJARMASIN", tglLahir:"30-09-1984", tmt:"01-10-2025",
    noSkep:"KEP/1453/IX/2025", tglSkep:"25-09-2025", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.V", pangkatAkhir:"GOL.V", kesatuan:"POLRES KAPUAS", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"Taspen - Asabri (Masuk)", statusValid:"Valid" },
  { migrasiId:"MG-0000001247", nrp:"198010252025211003", nopens:"-", ktpa:"EP001247", nama:"YONO",
    tempatLahir:"KUALA KAPUAS", tglLahir:"25-10-1980", tmt:"01-10-2025",
    noSkep:"KEP/1453/IX/2025", tglSkep:"25-09-2025", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.V", pangkatAkhir:"GOL.V", kesatuan:"POLRES KAPUAS", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"Taspen - Asabri (Masuk)", statusValid:"Valid" },

  { migrasiId:"MG-0000131772", nrp:"196805091987031001", nopens:"BZ131772111048", ktpa:"BZ111371", nama:"MULYONO",
    tempatLahir:"MADIUN", tglLahir:"09-05-1968", tmt:"01-03-1987",
    noSkep:"SKEP/1191/III/2005", tglSkep:"14-03-2005", noSkepPensiun:"KEP/0771/IV/2026", tglSkepPensiun:"01-06-2026",
    pangkatAwal:"PRADA", pangkatAkhir:"SERKA", kesatuan:"KOREM 084/BJ", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000131804", nrp:"196804081991032001", nopens:"BZ131804111070", ktpa:"BZ111403", nama:"ASIH SURANI",
    tempatLahir:"SURABAYA", tglLahir:"08-04-1968", tmt:"01-03-1991",
    noSkep:"SKEP/0844/II/2004", tglSkep:"11-02-2004", noSkepPensiun:"KEP/0712/IV/2026", tglSkepPensiun:"01-05-2026",
    pangkatAwal:"GOL.II/A", pangkatAkhir:"GOL.III/C", kesatuan:"KOREM 084/BJ", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"Asabri - Taspen (Keluar)", statusValid:"Valid" },
  { migrasiId:"MG-0000142983", nrp:"197001121990031002", nopens:"CY142983111206", ktpa:"CY142983", nama:"BAMBANG SUTRISNO",
    tempatLahir:"MALANG", tglLahir:"12-01-1970", tmt:"01-03-1990",
    noSkep:"SKEP/0918/III/2006", tglSkep:"22-03-2006", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"PELTU", kesatuan:"KODIM 0827 SUMENEP", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000156234", nrp:"156234", nopens:"-", ktpa:"AU700445", nama:"RUDI HARTONO",
    tempatLahir:"JAKARTA", tglLahir:"17-08-1987", tmt:"01-04-2009",
    noSkep:"KEP/0442/III/2009", tglSkep:"18-03-2009", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"SERMA", kesatuan:"LANUD HALIM PERDANAKUSUMA", angkatan:"TNI-AU",
    vip:"YA", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000163890", nrp:"163890", nopens:"CB163890111318", ktpa:"CB163890", nama:"MARIA CHRISTINA",
    tempatLahir:"BANYUWANGI", tglLahir:"05-12-1963", tmt:"01-02-1988",
    noSkep:"SKEP/0233/I/2001", tglSkep:"29-01-2001", noSkepPensiun:"KEP/0155/I/2019", tglSkepPensiun:"01-03-2019",
    pangkatAwal:"GOL.II/A", pangkatAkhir:"GOL.III/A", kesatuan:"LANAL BANYUWANGI", angkatan:"TNI-AL",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000178432", nrp:"178432", nopens:"-", ktpa:"TA910123", nama:"SLAMET RIYADI",
    tempatLahir:"CIMAHI", tglLahir:"10-11-1986", tmt:"01-05-2014",
    noSkep:"KEP/0781/IV/2014", tglSkep:"20-04-2014", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"SERTU", kesatuan:"KODIM 0609 CIMAHI", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"DESERSI", alihStatus:"-", statusValid:"Tidak Valid" },
  { migrasiId:"MG-0000185673", nrp:"185673", nopens:"-", ktpa:"LA930345", nama:"HENDRA GUNAWAN",
    tempatLahir:"BATAM", tglLahir:"02-07-1988", tmt:"01-06-2017",
    noSkep:"KEP/1102/V/2017", tglSkep:"26-05-2017", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"KOPKA", kesatuan:"LANAL BATAM", angkatan:"TNI-AL",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000192784", nrp:"192784", nopens:"-", ktpa:"UA950567", nama:"YAYAN KUSUMA",
    tempatLahir:"MADIUN", tglLahir:"28-03-1989", tmt:"01-07-2019",
    noSkep:"KEP/1533/VI/2019", tglSkep:"14-06-2019", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"SERDA", kesatuan:"LANUD ISWAHJUDI", angkatan:"TNI-AU",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000114621", nrp:"14621/P", nopens:"AC114621110982", ktpa:"CC306323", nama:"HERIYANTO, S.KM",
    tempatLahir:"BOGOR", tglLahir:"25-05-1958", tmt:"01-01-1979",
    noSkep:"SKEP/0107/I/1998", tglSkep:"08-01-1998", noSkepPensiun:"KEP/0421/II/2014", tglSkepPensiun:"01-06-2014",
    pangkatAwal:"BRIPDA", pangkatAkhir:"AIPTU", kesatuan:"POLRES BOGOR", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000088056", nrp:"88056789", nopens:"CP088056111442", ktpa:"PA970789", nama:"FAJAR NUGROHO",
    tempatLahir:"MALANG", tglLahir:"01-09-1966", tmt:"01-04-1996",
    noSkep:"SKEP/0655/III/2003", tglSkep:"17-03-2003", noSkepPensiun:"KEP/0980/V/2022", tglSkepPensiun:"01-10-2022",
    pangkatAwal:"BRIPDA", pangkatAkhir:"BRIPKA", kesatuan:"POLDA JAWA TIMUR", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"Asabri - Taspen (Keluar)", statusValid:"Valid" },
  { migrasiId:"MG-0000092078", nrp:"92078901", nopens:"-", ktpa:"PC990901", nama:"WAHYU SAPUTRO",
    tempatLahir:"YOGYAKARTA", tglLahir:"12-03-1992", tmt:"01-08-2022",
    noSkep:"KEP/1877/VII/2022", tglSkep:"21-07-2022", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"BRIPDA", pangkatAkhir:"BRIPTU", kesatuan:"POLDA DI YOGYAKARTA", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000165789", nrp:"165789", nopens:"-", ktpa:"TC911012", nama:"INDRA PERMANA",
    tempatLahir:"SURAKARTA", tglLahir:"24-07-1994", tmt:"01-09-2023",
    noSkep:"KEP/2041/VIII/2023", tglSkep:"30-08-2023", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"PRADA", pangkatAkhir:"PRATU", kesatuan:"KODIM 0735 SURAKARTA", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000199003", nrp:"199003152015031002", nopens:"-", ktpa:"AD500667", nama:"JOKO WIDIYANTO",
    tempatLahir:"SUMEDANG", tglLahir:"15-03-1990", tmt:"01-03-2015",
    noSkep:"KEP/0512/II/2015", tglSkep:"27-02-2015", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.III/A", pangkatAkhir:"GOL.III/B", kesatuan:"KODIM 0610 SUMEDANG", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000198502", nrp:"198502102010121004", nopens:"-", ktpa:"AL600334", nama:"DEWI ANGGRAINI",
    tempatLahir:"SURABAYA", tglLahir:"10-02-1985", tmt:"01-12-2010",
    noSkep:"KEP/2233/XI/2010", tglSkep:"19-11-2010", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.II/C", pangkatAkhir:"GOL.III/A", kesatuan:"LANAL SURABAYA", angkatan:"TNI-AL",
    vip:"YA", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },

  /* Pasangan suami-istri yang dua-duanya peserta ASABRI — data uji untuk aksi
     "Pindahkan" di tab Keluarga. Keluarga keduanya ditulis manual di blok
     22d-1 (tepat di bawah pemanggilan buatKeluargaPeserta), bukan dibangkitkan. */
  { migrasiId:"MG-0000310577", nrp:"85061122", nopens:"-", ktpa:"PD310577", nama:"BAGUS HARYANTO",
    tempatLahir:"SURAKARTA", tglLahir:"11-06-1985", tmt:"01-12-2006",
    noSkep:"KEP/1874/XI/2006", tglSkep:"20-11-2006", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"BRIPDA", pangkatAkhir:"AIPDA", kesatuan:"POLRESTA SURAKARTA", angkatan:"POLRI",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },
  { migrasiId:"MG-0000420918", nrp:"198903142014032002", nopens:"-", ktpa:"KH420918", nama:"RATNA DEWI ANGGRAENI",
    tempatLahir:"KLATEN", tglLahir:"14-03-1989", tmt:"01-03-2014",
    noSkep:"KEP/0412/II/2014", tglSkep:"24-02-2014", noSkepPensiun:"-", tglSkepPensiun:"-",
    pangkatAwal:"GOL.II/C", pangkatAkhir:"GOL.III/A", kesatuan:"RUMKIT DR. SUYOTO PUSREHAB KEMHAN", angkatan:"KEMHAN",
    vip:"TIDAK", statusPeserta:"AKTIF", alihStatus:"-", statusValid:"Valid" },

  /* Pensiunan yang isi tab Hak/Produk-nya persis contoh dari user (Tabungan
     Asuransi yang dipotong pinjaman BUM, lalu PEMBATALAN BUM sebulan kemudian).
     Isi Hak/Produk-nya ditulis manual di blok 22f-0, bukan dibangkitkan. */
  { migrasiId:"MG-0000100303", nrp:"196612061988031002", nopens:"DX100303110042", ktpa:"DX100303", nama:"BENG SURYANA, SE.",
    tempatLahir:"MALANG", tglLahir:"06-12-1966", tmt:"01-03-1988",
    noSkep:"SKEP/0412/III/1988", tglSkep:"01-03-1988", noSkepPensiun:"KEP/0027/I/2025", tglSkepPensiun:"01-01-2025",
    pangkatAwal:"GOL.II/A", pangkatAkhir:"GOL.III/D", kesatuan:"KODIM 0833 KOTA MALANG", angkatan:"TNI-AD",
    vip:"TIDAK", statusPeserta:"PENSIUN", alihStatus:"-", statusValid:"Valid" }
];

/* Isi dropdown "Tipe Pencarian". `key` = nama field di DATA_PESERTA_KELOLA. */
const PESERTA_KELOLA_TIPE_CARI = [
  { key:"nama",           label:"NAMA" },
  { key:"migrasiId",      label:"MIGRASI ID" },
  { key:"nrp",            label:"NRP" },
  { key:"nopens",         label:"NOPENS" },
  { key:"ktpa",           label:"KPA" },
  { key:"angkatan",       label:"ANGKATAN" },
  { key:"tglSkep",        label:"TANGGAL SKEP PENGANGKATAN" },
  { key:"noSkep",         label:"NOMOR SKEP PENGANGKATAN" },
  { key:"tglSkepPensiun", label:"TANGGAL SKEP PENSIUN" },
  { key:"noSkepPensiun",  label:"NOMOR SKEP PENSIUN" },
  { key:"tempatLahir",    label:"TEMPAT LAHIR" },
  { key:"tglLahir",       label:"TANGGAL LAHIR" },
  { key:"pangkatAwal",    label:"PANGKAT AWAL" },
  { key:"pangkatAkhir",   label:"PANGKAT AKHIR" },
  { key:"kesatuan",       label:"KESATUAN" },
  { key:"tmt",            label:"TMT PENGANGKATAN" },
  { key:"vip",            label:"VIP" }
];

/* Isi dropdown "Tipe" — operator pembanding tiap baris kriteria.
   `op` menentukan cara membandingkan, `tanggal:true` berarti kedua sisi
   dibaca sebagai tanggal "dd-mm-yyyy" lebih dulu, bukan sebagai teks. */
const PESERTA_KELOLA_OPERATOR = [
  { op:"serupa", label:"SERUPA" },
  { op:"eq",     label:"SAMA DENGAN" },
  { op:"eq",     label:"SAMA DENGAN TANGGAL",             tanggal:true },
  { op:"gt",     label:"LEBIH BESAR DARI" },
  { op:"lt",     label:"LEBIH KECIL DARI" },
  { op:"gte",    label:"LEBIH BESAR SAMA DENGAN" },
  { op:"lte",    label:"LEBIH KECIL SAMA DENGAN" },
  { op:"gt",     label:"LEBIH BESAR DARI TANGGAL",        tanggal:true },
  { op:"lt",     label:"LEBIH KECIL DARI TANGGAL",        tanggal:true },
  { op:"gte",    label:"LEBIH BESAR SAMA DENGAN TANGGAL", tanggal:true },
  { op:"lte",    label:"LEBIH KECIL SAMA DENGAN TANGGAL", tanggal:true }
];

const PESERTA_KELOLA_ALIH_STATUS = ["Semua", "Asabri - Taspen (Keluar)", "Taspen - Asabri (Masuk)"];
const PESERTA_KELOLA_STATUS      = ["SEMUA DATA", "AKTIF", "PENSIUN", "DESERSI", "MENINGGAL AKTIF"];
const PESERTA_KELOLA_VALID       = ["semua", "Valid", "Tidak Valid"];

/* ---------------------------------------------------------------------------
   22b. PENGELOLAAN DATA PESERTA — rincian tab "Profil" di layar Detail Peserta
   Enam section di tab Profil butuh ~40 kolom tambahan per peserta. Daripada
   menuliskannya satu per satu di 24 baris DATA_PESERTA_KELOLA, rinciannya
   dibangkitkan berurutan dari indeks baris — pola yang sama dengan
   buatAlihStatus() di blok 20. Tidak memakai Math.random supaya isinya persis
   sama setiap prototipe dibuka, dan tetap konsisten dengan kolom yang sudah
   ada di baris induknya (tanggal lahir, TMT, skep, status peserta).
   Hasilnya menempel sebagai `p.profil` supaya kolom tabel hasil pencarian
   tidak tercampur dengan kolom yang hanya dipakai di layar detail.
   --------------------------------------------------------------------------- */

/* Dipakai hanya untuk menentukan Jenis Kelamin — didaftar eksplisit karena
   menebaknya dari nama tidak pernah bisa diandalkan. */
const PROFIL_PEREMPUAN = ["ASTUTI", "HIPDAWATI", "ASIH SURANI", "MARIA CHRISTINA", "DEWI ANGGRAINI"];

/* kode = 6 digit awal NIK (kode provinsi/kota/kecamatan). */
const PROFIL_WILAYAH = [
  { kode:"330871", desa:"POTRORONO",   kecamatan:"BANYUURIP",   kota:"MAGELANG",     provinsi:"JAWA TENGAH",     pos:"56115", telp:"0293" },
  { kode:"337411", desa:"SAMBIROTO",   kecamatan:"TEMBALANG",   kota:"SEMARANG",     provinsi:"JAWA TENGAH",     pos:"50276", telp:"024"  },
  { kode:"327312", desa:"CIPADUNG",    kecamatan:"CIBIRU",      kota:"BANDUNG",      provinsi:"JAWA BARAT",      pos:"40614", telp:"022"  },
  { kode:"357814", desa:"KETINTANG",   kecamatan:"GAYUNGAN",    kota:"SURABAYA",     provinsi:"JAWA TIMUR",      pos:"60231", telp:"031"  },
  { kode:"317109", desa:"CIPINANG",    kecamatan:"PULOGADUNG",  kota:"JAKARTA TIMUR",provinsi:"DKI JAKARTA",     pos:"13240", telp:"021"  },
  { kode:"620711", desa:"PANARUNG",    kecamatan:"PAHANDUT",    kota:"PALANGKARAYA", provinsi:"KALIMANTAN TENGAH", pos:"73111", telp:"0536" },
  { kode:"337201", desa:"JEBRES",      kecamatan:"JEBRES",      kota:"SURAKARTA",    provinsi:"JAWA TENGAH",     pos:"57126", telp:"0271" },
  { kode:"347101", desa:"CATURTUNGGAL",kecamatan:"DEPOK",       kota:"YOGYAKARTA",   provinsi:"DI YOGYAKARTA",   pos:"55281", telp:"0274" }
];

const PROFIL_JALAN = [
  "JL. DIPONEGORO", "JL. AHMAD YANI", "JL. GAJAH MADA", "JL. SUDIRMAN",
  "JL. VETERAN", "JL. KARTINI", "JL. MERDEKA", "JL. HASANUDDIN"
];

const PROFIL_IBU = [
  "SUKARTI", "MARIYEM", "SITI ROHMAH", "NGATINEM", "SUMIYATI", "ROHANI",
  "SUPARTI", "TUMINAH", "KHOIRIYAH", "SUYATMI", "PAINEM", "LASMINI"
];

const PROFIL_BINTANG_JASA = [
  "-", "Satyalancana Kesetiaan VIII Tahun", "Satyalancana Kesetiaan XVI Tahun",
  "Satyalancana Dharma Nusa", "Satyalancana Kesetiaan XXIV Tahun"
];

/* PDW = pendidikan dasar/umum terakhir yang tercatat di data dinas. */
const PROFIL_PDW = ["SMA/SEDERAJAT", "D-III", "S-1", "SMP/SEDERAJAT", "SMA/SEDERAJAT", "S-2"];

const PROFIL_UNOR = {
  "TNI-AD": "MABES TNI AD",
  "TNI-AL": "MABES TNI AL",
  "TNI-AU": "MABES TNI AU",
  "POLRI":  "MABES POLRI",
  "KEMHAN": "KEMENTERIAN PERTAHANAN"
};

const PROFIL_KANCAB = [
  "KANCAB MAGELANG", "KANCAB SEMARANG", "KANCAB BANDUNG", "KANCAB SURABAYA",
  "KANCAB JAKARTA TIMUR", "KANCAB PALANGKARAYA", "KANCAB SURAKARTA", "KANCAB YOGYAKARTA"
];

function lengkapiProfilPeserta(p, n) {
  const putar = (arr, i) => arr[i % arr.length];
  const pad   = (v, l) => String(v).padStart(l, "0");
  const tgl   = (d, m, y) => `${pad(d, 2)}-${pad(m, 2)}-${y}`;
  /* Ambil bagian tanggal "dd-mm-yyyy"; kolom kosong ("-") jadi null. */
  const bagian = t => /^(\d{2})-(\d{2})-(\d{4})$/.exec(t || "");

  const wil       = putar(PROFIL_WILAYAH, n);
  const perempuan = PROFIL_PEREMPUAN.includes(p.nama);
  const pensiun   = p.statusPeserta === "PENSIUN";
  const meninggal = p.statusPeserta === "MENINGGAL AKTIF";
  const desersi   = p.statusPeserta === "DESERSI";

  const lahir     = bagian(p.tglLahir);
  const thnMasuk  = +(bagian(p.tmt) || [])[3] || 1990;
  const skepPens  = bagian(p.tglSkepPensiun);
  const thnAkhir  = skepPens ? +skepPens[3] : 2026;
  const mkd       = Math.max(1, thnAkhir - thnMasuk);
  const gapok     = 2400000 + (n % 18) * 185000;

  /* NIK: kode wilayah (6) + tanggal lahir ddmmyy (6, tanggal +40 untuk
     perempuan sesuai kaidah NIK) + nomor urut (4). */
  const nik = lahir
    ? `${wil.kode}${pad(+lahir[1] + (perempuan ? 40 : 0), 2)}${lahir[2]}${lahir[3].slice(2)}${pad(1001 + n, 4)}`
    : "-";

  return {
    /* 1. Data Administrasi Pengajuan */
    nomorBatch:  `BTH/${thnAkhir}/${pad(1140 + n * 3, 6)}`,
    nomorAgenda: `AGD/${thnAkhir}/${pad(4512 + n * 7, 6)}`,
    unor:        PROFIL_UNOR[p.angkatan] || "MABES TNI",
    kancab:      putar(PROFIL_KANCAB, n),

    /* 2. Data Kepangkatan / Riwayat Dinas */
    bintangJasa:   putar(PROFIL_BINTANG_JASA, n),
    kesatuanAwal:  putar(PROFIL_KANCAB, n + 2).replace("KANCAB", "DODIKLAT"),
    kesatuanAkhir: p.kesatuan,
    unorAkhir:     PROFIL_UNOR[p.angkatan] || "MABES TNI",
    pdw:           putar(PROFIL_PDW, n),
    perkiraanMkd:  `${mkd} Tahun ${(n % 12)} Bulan`,
    masaKerjaGaji: `${Math.max(1, mkd - 2)} Tahun ${(n % 11)} Bulan`,

    /* 3. Data Identitas Peserta */
    jenisKelamin:   perempuan ? "PEREMPUAN" : "LAKI-LAKI",
    statusKawin:    putar(["KAWIN", "KAWIN", "BELUM KAWIN", perempuan ? "JANDA" : "DUDA"], n),
    nomorIdentitas: nik,
    npwp:           `${pad(20 + n, 2)}.${pad((123 + n * 7) % 1000, 3)}.${pad((456 + n * 11) % 1000, 3)}.${n % 10}-${pad(100 + n, 3)}.000`,
    namaIbu:        putar(PROFIL_IBU, n),
    alamat:         `${putar(PROFIL_JALAN, n)} NO. ${12 + (n % 88)}`,
    rt:             pad((n % 20) + 1, 3),
    rw:             pad((n % 9) + 1, 3),
    kodePos:        wil.pos,
    desa:           wil.desa,
    kecamatan:      wil.kecamatan,
    kota:           wil.kota,
    provinsi:       wil.provinsi,
    telepon:        `(${wil.telp}) ${pad(320471 + n * 13, 6)}`,
    handphone:      `08${pad(12 + (n % 8), 2)}${pad(3204710 + n * 137, 8)}`.slice(0, 13),

    /* 4. Data Status & Monitoring Kepesertaan */
    tglSptbTerakhir: pensiun ? tgl((n % 27) + 1, (n % 12) + 1, 2025) : "-",
    tglHilangTmt:    desersi ? tgl((n % 26) + 2, (n % 11) + 1, 2021)  : "-",
    tglDitemukan:    "-",
    tglMeninggal:    meninggal ? tgl((n % 25) + 3, (n % 12) + 1, 2019) : "-",

    /* 5. Data Pensiun */
    gajiPokokTerakhir: gapok,
    penspok:           pensiun ? Math.round(gapok * 0.75 / 1000) * 1000 : 0,
    batasHak:          pensiun ? tgl(1, (n % 12) + 1, thnAkhir + 20) : "-",
    tunjanganCacat:    n % 11 === 0 ? 450000 : 0,
    tmtSkpp:           pensiun ? tgl(1, (n % 12) + 1, thnAkhir) : "-",

    /* 6. Data DAPEM */
    tglDapemTerakhir:     pensiun ? tgl(1, 8, 2026) : "-",
    tglAmbilUangTerakhir: pensiun ? tgl(4 + (n % 12), 8, 2026) : "-",

    /* Dipakai form Ubah Data Peserta. Iuran premi terakhir: bulan lalu untuk
       peserta aktif, bulan terbitnya SKEP pensiun untuk pensiunan. */
    tglIuranTerakhir: p.statusPeserta === "AKTIF" ? tgl(1, 8, 2026)
                    : skepPens ? tgl(1, +skepPens[2], skepPens[3])
                    : tgl(1, (n % 12) + 1, 2021),
    flag: p.statusValid === "Valid" ? "Aktif" : "Tidak Aktif"
  };
}

DATA_PESERTA_KELOLA.forEach((p, i) => { p.profil = lengkapiProfilPeserta(p, i); });

/* ---------------------------------------------------------------------------
   22c. PENGELOLAAN DATA PESERTA — isi tab "SPTB" dan "Riwayat Perubahan Data"
   Keduanya bercerita tentang kejadian yang sama: satu SPTB yang diajukan
   peserta, lalu disetujui petugas dan mengubah satu kolom data. Karena itu
   dibangkitkan sekaligus oleh satu fungsi supaya baris di kedua tab selalu
   cocok — tanggal approval selalu sesudah tanggal SPTB, dan tipe perubahannya
   sama. Sama seperti blok 22b: berurutan dari indeks baris, tanpa Math.random.
   Baris paling atas = paling baru.
   --------------------------------------------------------------------------- */
/* Kategori Perubahan mengelompokkan perubahan jadi tiga golongan (dipakai
   badge di layar Detail Perubahan Data); Tipe Perubahan adalah kolom data
   yang benar-benar berubah, cth. "REKENING BANK" atau "NOMOR PENSIUN". */
const SPTB_KATEGORI_PERUBAHAN = ["Pangkat", "Keluarga", "Peserta"];
const SPTB_SUMBER             = ["Asabri Mobile", "Sistem YANDU"];

/* Unit kerja petugas yang menyetujui perubahan — dipakai kolom Unit Kerja di
   tab Riwayat Perubahan Data. */
const SPTB_UNIT_KERJA = ["Divisi Kepesertaan dan Pengembangan Manfaat", "Divisi Layanan"];

/* Alamat IP dan sistem operasi perangkat yang dipakai saat perubahan direkam.
   Perubahan lewat Asabri Mobile datang dari perangkat peserta (Android/iOS),
   sisanya dari komputer petugas di jaringan kantor. */
const SPTB_IP_ACTION = ["10.7.2.17", "10.7.2.20", "10.7.2.31", "10.7.3.14"];
const SPTB_OS_KANTOR = ["Windows 11", "Windows 10"];
const SPTB_OS_MOBILE = ["Android 14", "iOS 17"];

const SPTB_NAMA_PETUGAS = [
  "SUPRAPTO", "RINI ASTUTI", "HARYONO", "DEWI LESTARI", "AGUS PRIYONO",
  "NOVITA SARI", "BAMBANG WIJAYA", "LILIS HERAWATI"
];

/* Unit yang menyetujui SPTB dari Sistem YANDU. SPTB yang masuk
   lewat Asabri Mobile tidak memakai daftar ini — approval-nya selalu dari
   kantor cabang tempat peserta terdaftar. */
const SPTB_UNIT_PUSAT = ["DIVISI KEPESERTAAN", "DIVISI PELAYANAN"];

/* `ket` dipakai kolom Keterangan di tab SPTB, `tipe` dipakai kolom Tipe
   Perubahan di tab Riwayat Perubahan Data. Entri pangkat tanpa lama/baru
   mengambil pangkat awal & akhir peserta yang bersangkutan. */
const SPTB_UBAH_PANGKAT = [
  { ket:"Kenaikan pangkat reguler",                 tipe:"PANGKAT TERAKHIR" },
  { ket:"Penyesuaian pangkat mengikuti SKEP terbaru", tipe:"SKEP PANGKAT",
    lama:"SKEP/1123/IX/2018", baru:"SKEP/2287/IV/2021" },
  { ket:"Perbaikan pangkat yang salah rekam",       tipe:"PANGKAT TERAKHIR" }
];

const SPTB_UBAH_KELUARGA = [
  { ket:"Penambahan data anak",                tipe:"DATA ANAK",
    lama:"2 anak terdaftar",     baru:"3 anak terdaftar" },
  { ket:"Perubahan status kawin",              tipe:"STATUS KAWIN",
    lama:"BELUM KAWIN",          baru:"KAWIN" },
  { ket:"Perbaikan ejaan nama istri/suami",    tipe:"NAMA PASANGAN",
    lama:"SITI ROHMA",           baru:"SITI ROHMAH" },
  { ket:"Perubahan rekening anggota keluarga", tipe:"DATA REKENING KELUARGA",
    lama:"BNI 0155-08-771230",   baru:"BNI 0155-08-990817" }
];

const SPTB_UBAH_PESERTA = [
  { ket:"Perubahan alamat domisili",         tipe:"ALAMAT DOMISILI",
    lama:"JL. VETERAN NO. 12",   baru:"JL. MERDEKA NO. 45" },
  { ket:"Perubahan nomor handphone",         tipe:"NOMOR HANDPHONE",
    lama:"081234567890",         baru:"081298765432" },
  { ket:"Perubahan nomor rekening penerima", tipe:"REKENING BANK",
    lama:"BRI 0021-01-004512",   baru:"BRI 0021-01-118093" },
  { ket:"Perpindahan cabang Asabri pembayar", tipe:"CABANG ASABRI PENSIUN",
    lama:"KC BANDUNG",           baru:"KC JAKARTA PUSAT" },
  { ket:"Perpindahan mitra bayar",           tipe:"MITRA BAYAR",
    lama:"BRI",                  baru:"BNI" },
  { ket:"Perpindahan cabang mitra bayar",    tipe:"CABANG MITRA BAYAR",
    lama:"BRI KC BANDUNG",       baru:"BRI KC CIMAHI" },
  { ket:"Perbaikan nomor pensiun",           tipe:"NOMOR PENSIUN",
    lama:"0501234567",           baru:"0501234599" }
];

function buatRiwayatSptbPeserta(p, n) {
  const putar = (arr, i) => arr[i % arr.length];
  const pad   = (v, l) => String(v).padStart(l, "0");
  const tgl   = (d, m, y) => `${pad(d, 2)}-${pad(m, 2)}-${y}`;
  const jam   = k => `${pad(8 + (k % 9), 2)}:${pad((k * 7) % 60, 2)}:${pad((k * 13) % 60, 2)}`;

  const jumlah    = 2 + (n % 3);
  const sptb      = [];
  const perubahan = [];

  for (let i = 0; i < jumlah; i++) {
    const k        = n + i * 5;
    const kategori = putar(SPTB_KATEGORI_PERUBAHAN, k);
    const hari     = (k % 26) + 1;
    const blan     = (k % 12) + 1;
    const thn      = 2026 - i * 2;

    /* Entri pangkat tanpa lama/baru sendiri memakai pangkat peserta. */
    const ubah = kategori === "Pangkat"  ? putar(SPTB_UBAH_PANGKAT, k)
               : kategori === "Keluarga" ? putar(SPTB_UBAH_KELUARGA, k)
               :                           putar(SPTB_UBAH_PESERTA, k);
    const ket  = ubah.ket;
    const lama = ubah.lama ?? p.pangkatAwal;
    const baru = ubah.baru ?? p.pangkatAkhir;

    /* SPTB yang masuk lewat Asabri Mobile ditandai kanal aplikasinya, bukan
       nama unit; yang lewat Sistem YANDU disetujui unit di kantor
       pusat. */
    const sumber = putar(SPTB_SUMBER, k);
    const unit   = sumber === "Asabri Mobile" ? "ASABRI MOBILE" : putar(SPTB_UNIT_PUSAT, k);

    /* Petugas yang sama menutup kedua daftar: baris SPTB dan baris perubahan
       yang dihasilkannya selalu menyebut nama petugas yang sama. */
    const namaUser     = putar(SPTB_NAMA_PETUGAS, k);
    const userApproval = `${namaUser} / ${unit}`;

    sptb.push({ tglSptb: tgl(hari, blan, thn), userApproval, tipe: kategori, keterangan: ket });
    perubahan.push({
      tglApproval: tgl(Math.min(hari + 3, 28), blan, thn),
      jam:         jam(k),
      namaUser,
      unitKerja:   putar(SPTB_UNIT_KERJA, k),
      ipAction:    putar(SPTB_IP_ACTION, k),
      os:          sumber === "Asabri Mobile" ? putar(SPTB_OS_MOBILE, k) : putar(SPTB_OS_KANTOR, k),
      userApproval,
      sumber,
      kategori,
      tipe: ubah.tipe,
      lama, baru
    });
  }
  return { sptb, perubahan };
}

DATA_PESERTA_KELOLA.forEach((p, i) => {
  const r = buatRiwayatSptbPeserta(p, i);
  p.sptb      = r.sptb;
  p.perubahan = r.perubahan;
});

/* ---------------------------------------------------------------------------
   22d. PENGELOLAAN DATA PESERTA — isi tab "Keluarga"
   Anggota keluarga dibangkitkan mengikuti data peserta induknya supaya masuk
   akal: peserta berstatus BELUM KAWIN tidak punya baris sama sekali (sekalian
   memperlihatkan keadaan "Data Keluarga Kosong"), pasangan JANDA/DUDA punya
   tanggal meninggal, dan anak yang usianya sudah lewat batas tunjangan punya
   Tgl Berhenti di Tunjang. Sama seperti blok 22b dan 22c: berurutan dari
   indeks baris, tanpa Math.random.
   --------------------------------------------------------------------------- */
const KELUARGA_NAMA_ISTRI = [
  "SRI WAHYUNI", "ENDANG SUPRIATI", "TITIK HANDAYANI", "MARYATI",
  "NUR HAYATI", "LILIS SURYANI", "RETNO PALUPI", "DWI ASTUTI"
];
const KELUARGA_NAMA_SUAMI = [
  "SUGENG RIYADI", "DIDIK PURNOMO", "HERI SETIAWAN", "PURWANTO",
  "MUJIONO", "DARMAWAN", "IMAM SYAFI'I", "WAHYU HIDAYAT"
];
const KELUARGA_NAMA_ANAK = [
  "RIZKY PRATAMA", "DIAN PERMATA SARI", "BAGUS SETIAWAN", "AYU LESTARI",
  "FAJAR RAMADHAN", "INTAN NURAINI", "DIMAS ARYA PUTRA", "SALSABILA AZZAHRA",
  "RENDI SAPUTRA", "MEGA PUSPITA"
];
const KELUARGA_PEKERJAAN_ANAK = ["PELAJAR", "MAHASISWA", "KARYAWAN SWASTA", "WIRASWASTA", "PNS"];

/* Isi dropdown "Hubungan Keluarga" di form Edit Keluarga. Ditulis persis
   seperti pilihan yang berlaku di sistem, termasuk keterangan dalam kurung. */
const KELUARGA_HUBUNGAN = [
  "ISTRI",
  "ANAK",
  "AYAH",
  "IBU",
  "AHLI WARIS -(khusus hak/manfaat)",
  "SENDIRI -(khusus hak/manfaat)",
  "WALI",
  "YANG BERSANGKUTAN",
  "KAKAK/ADIK",
  "ANAK ANGKAT",
  "ANAK TIRI"
];

/* Isi dropdown di form Profil Anggota Keluarga. */
const KELUARGA_JENIS_KELAMIN   = ["PRIA", "WANITA"];
const KELUARGA_STATUS_KAWIN    = [
  "Belum menikah", "Menikah", "Janda/Duda Cerai", "Janda/Duda Meninggal"
];
const KELUARGA_PEKERJAAN       = [
  "ASN", "Pegawai swasta", "Pegawai BUMN", "Mahasiswa", "Pelajar",
  "Ibu Rumah Tangga", "Tidak Bekerja", "Lainnya", "TNI/POLRI"
];
const KELUARGA_TIPE_DOKUMEN    = ["Dokumen Baru", "Dokumen Yang Sudah Ada"];

/* Pilihan "File Identitas" ketika Tipe Dokumen Identitas = "Dokumen Yang
   Sudah Ada" — dokumen peserta yang sudah tersimpan di E-Dosir. */
const KELUARGA_DOKUMEN_TERSEDIA = [
  "KTP",
  "Kartu Keluarga",
  "Akta Nikah",
  "Akta Kelahiran",
  "Paspor"
];

/* Jenis kelamin yang otomatis terisi mengikuti Hubungan Keluarga yang
   dipilih; hubungan yang tidak ada di sini dibiarkan kosong. */
const KELUARGA_KELAMIN_BAWAAN = {
  "ISTRI": "WANITA",
  "IBU":   "WANITA",
  "AYAH":  "PRIA"
};

/* Field opsional yang tampil per Hubungan Keluarga di form Profil Anggota
   Keluarga. Field pokok (Nama, Tempat Lahir, Tanggal Lahir, Jenis Kelamin,
   Status Perkawinan, NIK, Pekerjaan, Tanggal Meninggal, Tanggal Berhenti Di
   Tunjang, Tanggal Di Tunjang Kembali) selalu tampil dan tidak didaftar di
   sini. Hubungan yang belum punya entri memakai KELUARGA_FIELD_BAWAAN. */
const KELUARGA_FIELD_TAMPIL = {
  "ISTRI":       ["mulaiKerja", "berhentiKerja"],
  "IBU":         ["akta"],
  "AYAH":        ["akta"],
  "AHLI WARIS -(khusus hak/manfaat)": ["akta"],
  "SENDIRI -(khusus hak/manfaat)":    ["akta"],
  "WALI":              ["akta"],
  "YANG BERSANGKUTAN": ["akta"],
  "KAKAK/ADIK":        ["akta"],
  /* Hanya ANAK yang punya field Orang Tua; anak angkat dan anak tiri tidak. */
  "ANAK":        ["orangTua", "akta", "mulaiKerja", "mulaiKuliah", "selesaiKuliah"],
  "ANAK ANGKAT": ["akta", "mulaiKerja", "mulaiKuliah", "selesaiKuliah"],
  "ANAK TIRI":   ["akta", "mulaiKerja", "mulaiKuliah", "selesaiKuliah"]
};
const KELUARGA_FIELD_BAWAAN = ["mulaiKerja", "berhentiKerja"];

/* Isi dropdown di form Ubah Data Peserta. */
const UBAH_PESERTA_STATUS = ["Aktif", "Pensiun", "Meninggal Dunia Aktif", "PTDH", "Alih Status", "Tidak Aktif"];
const UBAH_PESERTA_FLAG   = ["Aktif", "Tidak Aktif"];

/* Unit Organisasi yang terpilih lebih dulu saat form dibuka, dipetakan dari
   angkatan peserta ke kode di referensi UNOR (DATA_UNOR). */
const UBAH_PESERTA_UNOR_ANGKATAN = {
  "TNI-AD": "UNOR-AD-001",
  "TNI-AL": "UNOR-AL-014",
  "TNI-AU": "UNOR-AU-022",
  "POLRI":  "UNOR-PL-030",
  "KEMHAN": "UNOR-KH-039"
};
const KELUARGA_CABANG_MITRA = [
  "KCP SURABAYA DARMO", "KCP BANDUNG ASIA AFRIKA", "KCP SEMARANG PANDANARAN",
  "KCP JAKARTA CIPINANG", "KCP PALANGKARAYA AHMAD YANI", "KCP SURAKARTA SLAMET RIYADI",
  "KCP YOGYAKARTA MALIOBORO", "KCP MAGELANG PEMUDA"
];

function buatKeluargaPeserta(p, n) {
  const putar = (arr, i) => arr[i % arr.length];
  const pad   = (v, l) => String(v).padStart(l, "0");
  const tgl   = (d, m, y) => `${pad(d, 2)}-${pad(m, 2)}-${y}`;
  const kosong = {
    nopens:"-", penspok:0, tempatLahir:"-", tglLahir:"-", tglMenikah:"-", tglMeninggal:"-",
    tglMulaiKuliah:"-", tglSelesaiKuliah:"-", tglMulaiKerja:"-", tglSelesaiKerja:"-",
    pekerjaan:"-", tglBerhentiTunjang:"-", tglTunjangKembali:"-",
    namaRekening:"-", nomorRekening:"-", mitraBayar:"-", cabangMitraBayar:"-"
  };

  const pr = p.profil;
  if (pr.statusKawin === "BELUM KAWIN") return [];

  const perempuan  = pr.jenisKelamin === "PEREMPUAN";
  const wafat      = pr.statusKawin === "JANDA" || pr.statusKawin === "DUDA";
  const thnPeserta = +String(p.tglLahir).slice(-4);
  const thnNikah   = thnPeserta + 25 + (n % 4);
  const thnEntry   = Math.min(2026, thnNikah + 1);
  const nikPrefix  = String(pr.nomorIdentitas).slice(0, 6);
  const nik = (hari, blan, thn, urut, wanita) =>
    `${nikPrefix}${pad(hari + (wanita ? 40 : 0), 2)}${pad(blan, 2)}${String(thn).slice(2)}${pad(urut, 4)}`;

  const rows = [];

  /* ---- Pasangan ---- */
  const thnPasangan = thnPeserta + (perempuan ? -2 : 3);
  rows.push({
    ...kosong,
    tglEntry:     tgl((n % 26) + 1, (n % 12) + 1, thnEntry),
    nopens:       p.statusPeserta === "PENSIUN" && p.nopens !== "-" ? `${p.nopens}W` : "-",
    /* Penspok pasangan hanya terisi kalau ia sendiri jadi calon penerima
       dapem janda/duda (Nopens-nya terisi) — nilainya dibulatkan ratusan
       ribu, berkisar Rp 3.000.000–3.900.000. */
    penspok: p.statusPeserta === "PENSIUN" && p.nopens !== "-"
      ? 3000000 + Math.floor((n * 173300) % 900000 / 100000) * 100000 : 0,
    nama:         perempuan ? putar(KELUARGA_NAMA_SUAMI, n) : putar(KELUARGA_NAMA_ISTRI, n),
    hubungan:     perempuan ? "SUAMI" : "ISTRI",
    tempatLahir:  pr.kota,
    tglLahir:     tgl((n % 27) + 1, (n % 12) + 1, thnPasangan),
    tglMenikah:   tgl((n % 25) + 2, (n % 11) + 1, thnNikah),
    tglMeninggal: wafat ? tgl((n % 24) + 3, (n % 10) + 1, 2021 + (n % 4)) : "-",
    pekerjaan:    perempuan ? "KARYAWAN SWASTA" : "IBU RUMAH TANGGA",
    namaRekening: perempuan ? putar(KELUARGA_NAMA_SUAMI, n) : putar(KELUARGA_NAMA_ISTRI, n),
    nomorRekening: `${pad(21 + (n % 60), 4)}-01-${pad(100000 + n * 137, 6)}`,
    mitraBayar:      putar(DATA_MITRA_BAYAR, n),
    cabangMitraBayar: putar(KELUARGA_CABANG_MITRA, n),
    nomorIdentitas:  nik((n % 27) + 1, (n % 12) + 1, thnPasangan, 2001 + n, !perempuan),
    /* Riwayat rekening: rekening lama (kalau pernah ganti mitra) diikuti
       rekening yang berlaku sekarang. Kolom namaRekening/nomorRekening/…
       di atas selalu memuat entri terakhir dari daftar ini. */
    rekening: (n % 3 === 0 ? [{
      nama:   perempuan ? putar(KELUARGA_NAMA_SUAMI, n) : putar(KELUARGA_NAMA_ISTRI, n),
      nomor:  `${pad(51 + (n % 40), 4)}-01-${pad(700000 + n * 91, 6)}`,
      mitra:  putar(DATA_MITRA_BAYAR, n + 4),
      cabang: putar(KELUARGA_CABANG_MITRA, n + 3)
    }] : []).concat([{
      nama:   perempuan ? putar(KELUARGA_NAMA_SUAMI, n) : putar(KELUARGA_NAMA_ISTRI, n),
      nomor:  `${pad(21 + (n % 60), 4)}-01-${pad(100000 + n * 137, 6)}`,
      mitra:  putar(DATA_MITRA_BAYAR, n),
      cabang: putar(KELUARGA_CABANG_MITRA, n)
    }])
  });

  /* ---- Anak ---- */
  const jumlahAnak = (n % 4);
  for (let i = 0; i < jumlahAnak; i++) {
    const k        = n + i * 3;
    const thnAnak  = thnNikah + 2 + i * 3;
    const usia     = 2026 - thnAnak;
    const kuliah   = usia >= 18 && usia <= 25;
    const bekerja  = usia > 23;
    const lewatHak = usia > 25;                 /* batas usia anak ditunjang */
    const anakWanita = i % 2 === 1;
    rows.push({
      ...kosong,
      tglEntry:    tgl((k % 26) + 1, (k % 12) + 1, Math.min(2026, thnAnak + 1)),
      nama:        putar(KELUARGA_NAMA_ANAK, k),
      hubungan:    `ANAK KE-${i + 1}`,
      tempatLahir: pr.kota,
      tglLahir:    tgl((k % 27) + 1, (k % 12) + 1, thnAnak),
      tglMulaiKuliah:   kuliah || lewatHak ? tgl(1, 9, thnAnak + 18) : "-",
      tglSelesaiKuliah: lewatHak           ? tgl(30, 8, thnAnak + 22) : "-",
      tglMulaiKerja:    bekerja            ? tgl(1, 3, thnAnak + 23)  : "-",
      tglSelesaiKerja:  "-",
      pekerjaan:   usia < 18 ? "PELAJAR" : (kuliah ? "MAHASISWA" : putar(KELUARGA_PEKERJAAN_ANAK, k)),
      tglBerhentiTunjang: lewatHak ? tgl(1, (k % 12) + 1, thnAnak + 25) : "-",
      /* Sebagian anak yang tunjangannya sempat berhenti ditunjang kembali
         setelah bukti lanjut kuliah diterima — supaya kolomnya ada isinya. */
      tglTunjangKembali:  lewatHak && k % 3 === 0 ? tgl(1, (k % 10) + 2, thnAnak + 26) : "-",
      nomorIdentitas: nik((k % 27) + 1, (k % 12) + 1, thnAnak, 3001 + k, anakWanita),
      rekening: []   /* rekening penerima manfaat baru dibuka saat hak beralih */
    });
  }
  return rows;
}

DATA_PESERTA_KELOLA.forEach((p, i) => { p.keluarga = buatKeluargaPeserta(p, i); });

/* ---------------------------------------------------------------------------
   22d-1. DATA UJI — PINDAHKAN ANGGOTA KELUARGA
   Suami (BAGUS HARYANTO, KPA PD310577) dan istri (RATNA DEWI ANGGRAENI,
   KPA KH420918) sama-sama peserta. Kedua anaknya masih tercatat di KPA ayah;
   skenario uji: pindahkan RAFA ADITYA HARYANTO ke KPA ibunya.

   SEBELUM dipindah
     PD310577 BAGUS HARYANTO       : ISTRI     RATNA DEWI ANGGRAENI
                                     ANAK KE-1 NAYLA PUTRI HARYANTO
                                     ANAK KE-2 RAFA ADITYA HARYANTO
     KH420918 RATNA DEWI ANGGRAENI : SUAMI     BAGUS HARYANTO

   SESUDAH RAFA dipindah ke KH420918
     PD310577 BAGUS HARYANTO       : ISTRI     RATNA DEWI ANGGRAENI
                                     ANAK KE-1 NAYLA PUTRI HARYANTO
     KH420918 RATNA DEWI ANGGRAENI : SUAMI     BAGUS HARYANTO
                                     ANAK KE-1 RAFA ADITYA HARYANTO

   Keluarga keduanya ditulis manual (menimpa hasil buatKeluargaPeserta) supaya
   isinya selalu sama dengan skenario di atas. Blok ini sengaja jalan sebelum
   generator Piutang dan Hak/Produk, yang ikut membaca data keluarga.
   --------------------------------------------------------------------------- */
const DEMO_PINDAH_KELUARGA = { sumber:"PD310577", tujuan:"KH420918" };

/* Satu anggota keluarga lengkap; kolom yang tidak disebut diisi "-". */
function anggotaKeluargaDemo(isi) {
  return Object.assign({
    tglEntry:"-", nopens:"-", nama:"-", hubungan:"-", tempatLahir:"-", tglLahir:"-",
    tglMenikah:"-", tglMeninggal:"-", tglMulaiKuliah:"-", tglSelesaiKuliah:"-",
    tglMulaiKerja:"-", tglSelesaiKerja:"-", pekerjaan:"-",
    tglBerhentiTunjang:"-", tglTunjangKembali:"-",
    namaRekening:"-", nomorRekening:"-", mitraBayar:"-", cabangMitraBayar:"-",
    nomorIdentitas:"-", rekening:[]
  }, isi);
}

(function () {
  const ayah = DATA_PESERTA_KELOLA.find(p => p.ktpa === DEMO_PINDAH_KELUARGA.sumber);
  const ibu  = DATA_PESERTA_KELOLA.find(p => p.ktpa === DEMO_PINDAH_KELUARGA.tujuan);

  ayah.profil.jenisKelamin = "LAKI-LAKI";  ayah.profil.statusKawin = "KAWIN";
  ibu.profil.jenisKelamin  = "PEREMPUAN";  ibu.profil.statusKawin  = "KAWIN";

  const rekIstri = { nama:"RATNA DEWI ANGGRAENI", nomor:"0021-01-558301", mitra:"Bank BRI", cabang:"KCP SURAKARTA SLAMET RIYADI" };
  const rekSuami = { nama:"BAGUS HARYANTO",       nomor:"0021-01-447920", mitra:"Bank BRI", cabang:"KCP SURAKARTA SLAMET RIYADI" };

  ayah.keluarga = [
    anggotaKeluargaDemo({
      tglEntry:"05-02-2013", nama:"RATNA DEWI ANGGRAENI", hubungan:"ISTRI", tempatLahir:"KLATEN",
      tglLahir:"14-03-1989", tglMenikah:"12-01-2013", pekerjaan:"ASN",
      jenisKelamin:"WANITA", statusKawin:"Menikah", nomorIdentitas:"3310045403890002",
      namaRekening:rekIstri.nama, nomorRekening:rekIstri.nomor,
      mitraBayar:rekIstri.mitra, cabangMitraBayar:rekIstri.cabang, rekening:[{ ...rekIstri }]
    }),
    anggotaKeluargaDemo({
      tglEntry:"20-09-2014", nama:"NAYLA PUTRI HARYANTO", hubungan:"ANAK KE-1", tempatLahir:"SURAKARTA",
      tglLahir:"08-09-2014", pekerjaan:"Pelajar", jenisKelamin:"WANITA", statusKawin:"Belum menikah",
      orangTua:"BAGUS HARYANTO", nomorIdentitas:"3372014809140001"
    }),
    anggotaKeluargaDemo({
      tglEntry:"11-04-2017", nama:"RAFA ADITYA HARYANTO", hubungan:"ANAK KE-2", tempatLahir:"SURAKARTA",
      tglLahir:"27-03-2017", pekerjaan:"Pelajar", jenisKelamin:"PRIA", statusKawin:"Belum menikah",
      orangTua:"BAGUS HARYANTO", nomorIdentitas:"3372012703170003"
    })
  ];

  ibu.keluarga = [
    anggotaKeluargaDemo({
      tglEntry:"18-03-2014", nama:"BAGUS HARYANTO", hubungan:"SUAMI", tempatLahir:"SURAKARTA",
      tglLahir:"11-06-1985", tglMenikah:"12-01-2013", pekerjaan:"TNI/POLRI",
      jenisKelamin:"PRIA", statusKawin:"Menikah", nomorIdentitas:"3372011106850004",
      namaRekening:rekSuami.nama, nomorRekening:rekSuami.nomor,
      mitraBayar:rekSuami.mitra, cabangMitraBayar:rekSuami.cabang, rekening:[{ ...rekSuami }]
    })
  ];
})();

/* ---------------------------------------------------------------------------
   22e. PENGELOLAAN DATA PESERTA — isi tab "Hutang"
   Dua daftar terpisah: hutang peserta kepada ASABRI (`p.hutang`) dan hutang
   pada bank/mitra penyalur (`p.hutangMitra`). Sebagian peserta sengaja
   dibiarkan tanpa baris supaya keadaan kosong ikut terlihat saat didemokan.
   Sama seperti blok 22b–22d: berurutan dari indeks baris, tanpa Math.random.
   --------------------------------------------------------------------------- */
const HUTANG_JENIS = [
  "PUM KPR", "BUM KPR", "Piutang Premi", "Kelebihan Bayar Pensiun", "Piutang Santunan"
];
/* Nilai yang mungkin muncul di kolom Status hutang mitra. Isinya tidak
   diundi — ditentukan dari Akhir Kredit di baris yang sama, lihat
   buatHutangPeserta() di bawah. */
const HUTANG_MITRA_STATUS = ["Aktif", "Lunas", "Take Over"];

function buatHutangPeserta(p, n) {
  const putar = (arr, i) => arr[i % arr.length];
  const pad   = (v, l) => String(v).padStart(l, "0");
  const tgl   = (d, m, y) => `${pad(d, 2)}-${pad(m, 2)}-${y}`;

  /* ---- Hutang kepada ASABRI ---- */
  const hutang = [];
  const jmlHutang = n % 4 === 0 ? 0 : 1 + (n % 2);
  for (let i = 0; i < jmlHutang; i++) {
    const k       = n + i * 4;
    const thn     = 2014 + (k % 11);
    const jumlah  = 25000000 + (k % 20) * 7500000;
    /* Makin lama TMT-nya, makin besar porsi yang sudah dibayar. */
    const porsi   = Math.min(0.95, 0.15 + (2026 - thn) * 0.07);
    const dibayar = Math.round(jumlah * porsi / 100000) * 100000;
    hutang.push({
      tmt:        tgl(1, (k % 12) + 1, thn),
      noPiutang:  `PTG/${thn}/${pad(1180 + k * 7, 6)}`,
      jenis:      putar(HUTANG_JENIS, k),
      jumlah,
      sudahBayar: dibayar,
      sisa:       jumlah - dibayar
    });
  }

  /* ---- Hutang pada mitra bayar ---- */
  const hutangMitra = [];
  const jmlMitra = n % 3 === 0 ? 0 : 1 + (n % 2);
  for (let i = 0; i < jmlMitra; i++) {
    const k     = n + i * 6;
    const thn   = 2016 + (k % 9);
    const tenor = 5 + (k % 11);
    /* Status mengikuti Akhir Kredit di baris yang sama: kredit yang masa
       angsurannya sudah lewat berstatus Lunas, sisanya Aktif — kecuali
       sebagian kecil yang diambil alih mitra lain (Take Over). */
    const status = thn + tenor <= 2026 ? "Lunas"
                 : (n + i) % 7 === 0   ? "Take Over"
                 : "Aktif";
    hutangMitra.push({
      mitraBayar:    putar(DATA_MITRA_BAYAR, k),
      tglPengajuan:  tgl((k % 26) + 1, (k % 12) + 1, thn),
      awalKredit:    tgl(1, (k % 12) + 1, thn),
      akhirKredit:   tgl(1, (k % 12) + 1, thn + tenor),
      plafon:        50000000 + (k % 24) * 12500000,
      noRekTab:      `${pad(21 + (k % 60), 4)}-01-${pad(200000 + k * 173, 6)}`,
      noRekKredit:   `${pad(31 + (k % 60), 4)}-02-${pad(300000 + k * 211, 6)}`,
      noPinjaman:    `PK-${thn}-${pad(4400 + k * 13, 6)}`,
      status,
      tarif:         `${9 + (k % 6)},${k % 10}%`
    });
  }

  return { hutang, hutangMitra };
}

DATA_PESERTA_KELOLA.forEach((p, i) => {
  const h = buatHutangPeserta(p, i);
  p.hutang      = h.hutang;
  p.hutangMitra = h.hutangMitra;
});

/* Piutang BUM KPR YKPP PROGSUS (bagian dari blok 22e) — pinjaman uang muka KPR
   program khusus YKPP dari sistem lama. Contoh dari user:
     TMT 18-12-2007 · No Permohonan 10120071218DX100303 · Jumlah 14.000.000 ·
     sudah dibayar 14.000.000 · Angsuran & DPS 0 · Kategori kosong
   Nomor permohonannya berpola 101 + TMT (yyyymmdd) + KPA. Ditambahkan sebagai
   baris pertama (paling lama) untuk peserta bernomor urut ganjil yang sudah
   punya piutang, dan semuanya sudah lunas. Hanya jenis ini yang transaksinya
   punya Tanggal Rekonsiliasi di halaman Riwayat Transaksi; jenis lain "-".
   Riwayat transaksinya dibentuk di sini, jadi lengkapiSejarahHutang (blok
   22e-1) melewati baris ini. Peserta uji Pindahkan (blok 22e-0) ditimpa sesudah
   blok ini, jadi datanya tetap sesuai skenario di sana. */
const HUTANG_JENIS_YKPP = "BUM KPR YKPP PROGSUS";

DATA_PESERTA_KELOLA.forEach((p, n) => {
  if (!(p.hutang || []).length || n % 2 === 0) return;
  const pad    = v => String(v).padStart(2, "0");
  const tglStr = (d, m, y) => `${pad(d)}-${pad(m)}-${y}`;
  const geser  = (t, hari) => {
    const [d, m, y] = t.split("-").map(Number);
    const x = new Date(y, m - 1, d + hari);
    return tglStr(x.getDate(), x.getMonth() + 1, x.getFullYear());
  };
  const romawi = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

  const thn = 2005 + (n % 8), bln = (n % 12) + 1, hari = 10 + (n % 18);
  const tmt      = tglStr(hari, bln, thn);
  const jumlah   = 10000000 + (n % 5) * 1000000;
  const tglLunas = tglStr(hari, bln, Math.min(thn + 5 + (n % 4), 2025));

  const riwayat = [
    { tgl: tmt, tipe: "Pengambilan", keterangan: HUTANG_JENIS_YKPP, tglSurat: tmt,
      noSurat: `${1100 + n * 9}/03/KPR.81/${romawi[bln - 1]}/${String(thn).slice(2)}/PR.AU`,
      bunga: 0, pokok: jumlah, dokumen: "Surat Persetujuan Pinjaman.pdf" },
    { tgl: tglLunas, tipe: "Pembayaran", keterangan: "Pelunasan", tglSurat: "-", noSurat: "-",
      bunga: 0, pokok: -jumlah, dokumen: "Tidak ada dokumen terlampir" }
  ];
  let saldo = 0;
  riwayat.forEach((t, j) => {
    saldo += t.pokok;
    t.total = saldo;
    t.tglRekonsiliasi = geser(t.tgl, 3 + ((n + j * 5) % 10));
  });

  p.hutang.unshift({
    tmt, noPiutang: `101${thn}${pad(bln)}${pad(hari)}${p.ktpa}`, jenis: HUTANG_JENIS_YKPP,
    jumlah, sudahBayar: jumlah, sisa: 0,
    kategori: "-", angsuranPerbulan: 0, jumlahDps: 0, bungaPerbulan: "0",
    jatuhTempo: tglStr(hari, bln, thn + 10), tipeTransaksi: "Migrasi",
    objekPensiun: p.nopens && p.nopens !== "-" ? p.nopens : "-",
    transaksi: riwayat
  });
});

/* ---------------------------------------------------------------------------
   22e-0. DATA UJI — PINDAHKAN PIUTANG & PIUTANG MITRA
   Memakai pasangan peserta yang sama dengan uji Pindahkan Anggota Keluarga
   (blok 22d-1). Dua pinjaman milik istri (RATNA DEWI ANGGRAENI, KPA KH420918)
   salah tercatat di KPA suaminya (BAGUS HARYANTO, KPA PD310577); skenario uji:
   pindahkan keduanya ke KH420918.

   SEBELUM dipindah
     PD310577  Piutang       : PTG/2019/004211  BUM KPR        sisa Rp 18.000.000
                               PTG/2022/005318  PUM KPR        sisa Rp 48.000.000
               Piutang Mitra : PK-2020-005102   Bank BRI
                               PK-2021-006390   Bank BTN
     KH420918  Piutang       : PTG/2016/003087  Piutang Premi  sisa Rp 0
               Piutang Mitra : (kosong)

   SESUDAH PTG/2022/005318 dan PK-2021-006390 dipindah ke KH420918
     PD310577  Piutang       : PTG/2019/004211  BUM KPR
               Piutang Mitra : PK-2020-005102   Bank BRI
     KH420918  Piutang       : PTG/2016/003087  Piutang Premi
                               PTG/2022/005318  PUM KPR
               Piutang Mitra : PK-2021-006390   Bank BTN

   Ditulis manual (menimpa hasil buatHutangPeserta) dan sengaja berada sebelum
   lengkapiSejarahHutang di blok 22e-1, supaya pinjaman di sini ikut punya
   riwayat transaksi di halaman Sejarah Hutang.
   --------------------------------------------------------------------------- */
(function () {
  const ayah = DATA_PESERTA_KELOLA.find(p => p.ktpa === DEMO_PINDAH_KELUARGA.sumber);
  const ibu  = DATA_PESERTA_KELOLA.find(p => p.ktpa === DEMO_PINDAH_KELUARGA.tujuan);
  const piutang = (tmt, noPiutang, jenis, jumlah, sudahBayar) =>
    ({ tmt, noPiutang, jenis, jumlah, sudahBayar, sisa: jumlah - sudahBayar });

  ayah.hutang = [
    piutang("01-03-2019", "PTG/2019/004211", "BUM KPR", 45000000, 27000000),
    piutang("01-08-2022", "PTG/2022/005318", "PUM KPR", 60000000, 12000000)
  ];
  ayah.hutangMitra = [
    { mitraBayar:"Bank BRI", tglPengajuan:"14-02-2020", awalKredit:"01-03-2020", akhirKredit:"01-03-2030",
      plafon:150000000, noRekTab:"0021-01-447920", noRekKredit:"0021-02-610455",
      noPinjaman:"PK-2020-005102", status:"Aktif", tarif:"11,5%" },
    { mitraBayar:"Bank BTN", tglPengajuan:"20-07-2021", awalKredit:"01-08-2021", akhirKredit:"01-08-2036",
      plafon:250000000, noRekTab:"0021-01-558301", noRekKredit:"0041-02-778213",
      noPinjaman:"PK-2021-006390", status:"Aktif", tarif:"9,8%" }
  ];

  ibu.hutang      = [ piutang("01-11-2016", "PTG/2016/003087", "Piutang Premi", 8500000, 8500000) ];
  ibu.hutangMitra = [];
})();

/* ---------------------------------------------------------------------------
   22e-1. PENGELOLAAN DATA PESERTA — halaman "Sejarah Hutang Selama Ini"
   Rincian tambahan untuk tiap baris piutang kepada ASABRI (p.hutang), dibuka
   dari tautan TMT Awal Kredit / Nomor Piutang di tab Piutang. Nilai yang sudah
   tampil di tab Piutang (tmt, noPiutang, jenis, jumlah, sudahBayar, sisa) tidak
   diubah; blok ini hanya menambah kolom baru dan riwayat transaksinya.
   Riwayat transaksi selalu konsisten dengan barisnya: Pengambilan sebesar
   Jumlah, lalu Pembayaran yang totalnya sama dengan Jumlah Sudah Bayar
   (sebagian lewat Potongan DPS untuk pensiunan). Kolom Total = saldo berjalan,
   jadi saldo akhirnya selalu sama dengan Jumlah Sisa Piutang.
   --------------------------------------------------------------------------- */
const HUTANG_JENIS_PINJAMAN = ["Pinjaman Polis", "Alih Status", "Tabungan Dwiguna Taspen Life"];
const HUTANG_KATEGORI       = ["Reguler", "Khusus", "Take Over"];
const HUTANG_TIPE_TRANSAKSI = ["Migrasi", "Baru"];

/* Aman dipanggil berulang: baris yang sudah punya riwayat transaksi dilewati.
   Peserta hasil Pemulihan Data Peserta dibentuk belakangan, jadi layar Sejarah
   Hutang juga memanggil fungsi ini saat dibuka. */
function lengkapiSejarahHutang(p) {
  const pad     = (v, l) => String(v).padStart(l, "0");
  const tglStr  = (d, m, y) => `${pad(d, 2)}-${pad(m, 2)}-${y}`;
  const geser   = (t, hari) => {
    const [d, m, y] = t.split("-").map(Number);
    const x = new Date(y, m - 1, d + hari);
    return tglStr(x.getDate(), x.getMonth() + 1, x.getFullYear());
  };
  const romawi  = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
  const pensiun = p.statusPeserta === "PENSIUN";

  (p.hutang || []).forEach((h, i) => {
    if (h.transaksi) return;
    const [d, m, y] = h.tmt.split("-").map(Number);
    const k     = +h.noPiutang.replace(/\D/g, "").slice(-6) + i;
    const tenor = 5 + (k % 10);   /* tahun */

    h.kategori         = HUTANG_KATEGORI[k % HUTANG_KATEGORI.length];
    h.angsuranPerbulan = Math.round(h.jumlah / (tenor * 12) / 1000) * 1000;
    h.jumlahDps        = pensiun ? Math.round(h.sudahBayar * 0.4 / 100000) * 100000 : 0;
    h.bungaPerbulan    = k % 3 === 0 ? "0" : `0,${2 + (k % 6)}`;
    h.jatuhTempo       = tglStr(d, m, y + tenor);
    h.tipeTransaksi    = y < 2020 ? "Migrasi" : "Baru";
    h.objekPensiun     = p.nopens && p.nopens !== "-" ? p.nopens : "-";

    /* Pembayaran ke-j jatuh setahun sekali setelah TMT, tidak lewat Agustus 2026. */
    const tglBayar = j => {
      const thn = Math.min(y + j, 2026);
      return tglStr(Math.min(12 + j, 28), thn === 2026 ? Math.min(m, 8) : m, thn);
    };

    const riwayat = [{
      tgl: h.tmt, tipe: "Pengambilan", keterangan: h.jenis,
      tglSurat: geser(h.tmt, -10),
      noSurat: `${1100 + (k % 900)}/03/KPR.81/${romawi[m - 1]}/${String(y).slice(2)}/PR.AU`,
      bunga: 0, pokok: h.jumlah, dokumen: "Surat Persetujuan Pinjaman.pdf"
    }];
    const tunai  = h.sudahBayar - h.jumlahDps;
    const nCicil = tunai > 0 ? 1 + (k % 2) : 0;
    const bagian = nCicil ? Math.round(tunai / nCicil / 100000) * 100000 : 0;
    for (let c = 0; c < nCicil; c++) {
      riwayat.push({
        tgl: tglBayar(c + 1), tipe: "Pembayaran", keterangan: "Angsuran", tglSurat: "-", noSurat: "-",
        bunga: 0, pokok: -(c < nCicil - 1 ? bagian : tunai - bagian * (nCicil - 1)),
        dokumen: "Tidak ada dokumen terlampir"
      });
    }
    if (h.jumlahDps > 0) {
      riwayat.push({
        tgl: tglBayar(nCicil + 1), tipe: "Pembayaran", keterangan: "Potongan DPS", tglSurat: "-", noSurat: "-",
        bunga: 0, pokok: -h.jumlahDps, dokumen: "Tidak ada dokumen terlampir"
      });
    }
    let saldo = 0;
    riwayat.forEach(t => { saldo += t.pokok; t.total = saldo; });
    h.transaksi = riwayat;
  });
}

DATA_PESERTA_KELOLA.forEach(p => lengkapiSejarahHutang(p));

/* ---------------------------------------------------------------------------
   22f. PENGELOLAAN DATA PESERTA — isi tab "Hak/Produk"
   Transaksi pembayaran hak/produk peserta beserta jejak pembukuannya di
   Axapta, mengikuti format data di sistem yang berjalan (contoh dari user):
     - nominal ditulis tanpa "Rp"; nilai nol ditulis 0
     - Nomor SP   : B/013129-AS/THT/II/2025      (bulan romawi = bulan DPS)
     - Kode Bayar : <KPA>THT<urut>               contoh DX100303THT2
     - Nomor DPS  : <kode mitra>THT10<ddmmyyyy tanggal DPS>211AO0101<nn>-G
     - Tanggal Axapta = tanggal 1 bulan berikutnya setelah DPS, ditulis
       "Mar 1 2025 10:25:38:000AM"; ID Axapta = "ID - 2025-03-01"
     - Status Axapta 1 = sudah dibukukan, 0 = belum (kolom Axapta lain "-")
   Skenario per peserta: Tabungan Asuransi dibayar ke peserta sendiri. Kalau
   saat itu masih ada pinjaman BUM, pinjamannya dipotong dari Tabungan Asuransi
   lalu dibatalkan sebulan kemudian — pembatalan itu muncul sebagai baris
   PEMBATALAN BUM yang mengembalikan nominal potongan tadi. Sebagian peserta
   juga menerima Nilai Tunai Asuransi, satu-satunya produk yang kena pajak.
   Baris diurutkan dari DPS terbaru. Sama seperti blok 22b–22e: berurutan dari
   indeks baris, tanpa Math.random.
   --------------------------------------------------------------------------- */
const HAK_MITRA = [
  { kode:"BWS", mitra:"BANK WOORI SAUDARA",    cabang:"BWS KC MALANG" },
  { kode:"BRI", mitra:"BANK RAKYAT INDONESIA", cabang:"BRI KC SURAKARTA" },
  { kode:"BNI", mitra:"BANK NEGARA INDONESIA", cabang:"BNI KC SEMARANG" },
  { kode:"MDR", mitra:"BANK MANDIRI",          cabang:"MANDIRI KC BANDUNG" },
  { kode:"BTN", mitra:"BANK TABUNGAN NEGARA",  cabang:"BTN KC SURABAYA" },
  { kode:"POS", mitra:"PT POS INDONESIA",      cabang:"KPRK PALANGKARAYA" }
];
const HAK_USER_AXAPTA   = ["muhamma1", "sitinur2", "agussal1", "dewiang1", "rudihar3"];
const HAK_BULAN_ROMAWI  = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const HAK_BULAN_INGGRIS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function buatHakProdukPeserta(p, n) {
  const putar = (arr, i) => arr[i % arr.length];
  const pad   = (v, l) => String(v).padStart(l, "0");
  const rows  = [];

  const mitra = putar(HAK_MITRA, n);
  const thn   = 2019 + (n % 7);   /* 2019–2025 */
  const blan  = (n % 10) + 1;     /* Jan–Okt: pembatalan + bulan Axapta tetap di tahun yang sama */
  let urut    = 2 + (n % 18);     /* nomor urut di belakang Kode Bayar */

  /* Satu transaksi. DPS terbit beberapa hari setelah tanggal kejadian, lalu
     dibukukan ke Axapta tanggal 1 bulan berikutnya. */
  const baris = ({ produk, hari, bulan, bruto, potongan = 0, pajak = 0 }, i) => {
    const k     = n * 7 + i * 13;
    const hDps  = Math.min(hari + 6 + (k % 8), 28);
    const bAx   = bulan + 1;
    const sudah = k % 6 !== 0;
    return {
      namaPenerima:  p.nama,
      hubungan:      "Diri Sendiri",
      produk,
      tglKejadian:   `${pad(hari, 2)}-${pad(bulan, 2)}-${thn}`,
      bruto,
      potongan,
      potonganPajak: pajak,
      netto:         bruto - potongan - pajak,
      cabangMitra:   mitra.cabang,
      mitraBayar:    mitra.mitra,
      nomorSP:       `B/${pad((13129 + k * 877) % 100000, 6)}-AS/THT/${HAK_BULAN_ROMAWI[bulan - 1]}/${thn}`,
      kodeBayar:     `${p.ktpa}THT${urut++}`,
      nomorDPS:      `${mitra.kode}THT10${pad(hDps, 2)}${pad(bulan, 2)}${thn}211AO0101${pad(k % 100, 2)}-G`,
      tglDPS:        `${pad(hDps, 2)}-${pad(bulan, 2)}-${thn}`,
      statusAxapta:  sudah ? "1" : "0",
      tglAxapta:     sudah
        ? `${HAK_BULAN_INGGRIS[bAx - 1]} 1 ${thn} ${pad(8 + (k % 4), 2)}:${pad((k * 7) % 60, 2)}:${pad((k * 13) % 60, 2)}:000AM`
        : "-",
      idAxapta:      sudah ? `ID - ${thn}-${pad(bAx, 2)}-01` : "-",
      userAxapta:    sudah ? putar(HAK_USER_AXAPTA, k) : "-"
    };
  };

  const bruto  = 18000000 + ((n * 1337700) % 42000000);
  const potBum = n % 2 === 0 ? 5000000 + (n % 10) * 1000000 : 0;
  rows.push(baris({ produk:"Tabungan Asuransi", hari:1, bulan:blan, bruto, potongan:potBum }, 0));
  if (potBum) rows.push(baris({ produk:"PEMBATALAN BUM", hari:6, bulan:blan + 1, bruto:potBum }, 1));
  if (n % 3 === 0) {
    const nilai = 4000000 + ((n * 211300) % 9000000);
    rows.push(baris({ produk:"Nilai Tunai Asuransi", hari:15, bulan:blan, bruto:nilai,
                      pajak:Math.round(nilai * 0.05 / 100) * 100 }, 2));
  }

  const kunci = t => { const [d, m, y] = t.split("-"); return +(y + m + d); };
  return rows.sort((a, b) => kunci(b.tglDPS) - kunci(a.tglDPS));
}

DATA_PESERTA_KELOLA.forEach((p, i) => { p.hakProduk = buatHakProdukPeserta(p, i); });

/* ---------------------------------------------------------------------------
   22f-0. DATA UJI — ISI HAK/PRODUK PERSIS CONTOH DARI USER
   Peserta BENG SURYANA, SE. (KPA DX100303): Tabungan Asuransi Rp 59.658.700 yang
   dipotong pinjaman BUM Rp 14.000.000, lalu PEMBATALAN BUM sebulan kemudian yang
   mengembalikan Rp 14.000.000 tersebut. Semua kolom tabel, surat perintah, dan
   riwayat DPS-nya mengikuti capture; karena sudah lengkap, lengkapiDetailHak
   (blok 22f-1) melewati kedua baris ini.
   --------------------------------------------------------------------------- */
(function () {
  const p = DATA_PESERTA_KELOLA.find(x => x.ktpa === "DX100303");
  p.profil.nomorIdentitas = "3507184612660002";

  const umum = {
    namaPenerima: p.nama, hubungan: "Diri Sendiri", noIdentitas: "3507184612660002",
    cabangMitra: "BWS KC MALANG", mitraBayar: "BANK WOORI SAUDARA",
    statusAxapta: "1", userAxapta: "muhamma1", statusPengambilan: "Belum Di Proses"
  };
  const rekening = { noRekAsabri: "091827364", namaRekening: "BENG SURYANA", nomorRekening: "100360089249" };

  p.hakProduk = [
    { ...umum, dokumen: [],
      produk: "PEMBATALAN BUM", tglKejadian: "06-02-2025",
      bruto: 14000000, potongan: 0, potonganPajak: 0, netto: 14000000,
      nomorSP: "B/013129-AS/THT/II/2025", kodeBayar: "DX100303THT2",
      nomorDPS: "BWSTHT1007022025211AO010117-G", tglDPS: "07-02-2025",
      tglAxapta: "Mar 1 2025 10:25:38:000AM", idAxapta: "ID - 2025-03-01",
      besarProduk: 14000000, tglPengambilan: "06-02-2025",
      suratPerintah: [{
        noSP: "B/013129-AS/THT/II/2025", kodeBayar: "DX100303THT2", tglSP: "06-02-2025",
        mitraBayar: "BANK WOORI SAUDARA", cabangMitra: "BWS KC MALANG", ...rekening, jumlahBayar: 14000000,
        dps: [{ idDps: "2019412", nomorDps: "BWSTHT1007022025211AO010117-G", nomorReff: "21101180846512",
                nomorRetur: "-", tglRetur: "-", tglDps: "07-02-2025",
                namaPemilik: "BENG SURYANA", nomorRekening: "100360089249", jumlah: 14000000 }]
      }]
    },
    { ...umum, dokumen: [],
      produk: "Tabungan Asuransi", tglKejadian: "01-01-2025",
      bruto: 59658700, potongan: 14000000, potonganPajak: 0, netto: 45658700,
      nomorSP: "B/004634-AS/THT/I/2025", kodeBayar: "DX100303THT20",
      nomorDPS: "BWSTHT1014012025211AO010187-G", tglDPS: "14-01-2025",
      tglAxapta: "Feb 1 2025 08:30:24:000AM", idAxapta: "ID - 2025-02-01",
      besarProduk: 59658700, tglPengambilan: "13-01-2025",
      suratPerintah: [{
        noSP: "B/004634-AS/THT/I/2025", kodeBayar: "DX100303THT20", tglSP: "13-01-2025",
        mitraBayar: "BANK WOORI SAUDARA", cabangMitra: "BWS KC MALANG", ...rekening, jumlahBayar: 45658700,
        dps: [{ idDps: "2018997", nomorDps: "BWSTHT1014012025211AO010187-G", nomorReff: "21101140846345",
                nomorRetur: "-", tglRetur: "-", tglDps: "14-01-2025",
                namaPemilik: "BENG SURYANA", nomorRekening: "100360089249", jumlah: 45658700 }]
      }]
    }
  ];
})();

/* ---------------------------------------------------------------------------
   22f-1. PENGELOLAAN DATA PESERTA — halaman "Detail Hak/Produk"
   Rincian tiap transaksi Hak/Produk (p.hakProduk), dibuka dari tautan Nama
   Penerima / Produk di tab Hak/Produk. Nilai yang sudah tampil di tabel tab
   Hak/Produk tidak diubah; blok ini hanya menambah:
     - No Identitas penerima dan Besar Produk (= Bruto)
     - satu surat perintah bayar per transaksi: Nomor SP & Kode Bayar dari baris
       itu, terbit sehari sebelum Tanggal DPS, Jumlah Bayar = Netto
     - riwayat DPS surat perintah itu: satu DPS dengan Nomor & Tanggal DPS baris
     - dokumen terlampir untuk sebagian transaksi
   Contoh dari user: SP B/004634-AS/THT/I/2025 · Kode Bayar DX100303THT20 ·
   13 Jan 2025 · BANK WOORI SAUDARA · BWS KC MALANG · No Rekening Asabri
   091827364 · BENG SURYANA · 100360089249 · 45.658.700, dengan DPS 2018997 ·
   BWSTHT1014012025211AO010187-G · Reff 21101140846345 · 14 Jan 2025.
   Aman dipanggil berulang: transaksi yang sudah punya surat perintah dilewati,
   jadi peserta hasil Pemulihan Data Peserta juga bisa dilengkapi belakangan.
   --------------------------------------------------------------------------- */
/* Rekening penampung ASABRI di tiap mitra bayar (kolom No Rekening Asabri). */
const HAK_REKENING_ASABRI = {
  "BANK WOORI SAUDARA":    "091827364",
  "BANK RAKYAT INDONESIA": "020601000417307",
  "BANK NEGARA INDONESIA": "0115489302",
  "BANK MANDIRI":          "1220007766541",
  "BANK TABUNGAN NEGARA":  "0001301500123456",
  "PT POS INDONESIA":      "0900112233"
};

function lengkapiDetailHak(p) {
  const pad   = (v, l) => String(v).padStart(l, "0");
  const geser = (t, hari) => {
    const [d, m, y] = t.split("-").map(Number);
    const x = new Date(y, m - 1, d + hari);
    return `${pad(x.getDate(), 2)}-${pad(x.getMonth() + 1, 2)}-${x.getFullYear()}`;
  };
  const nik = p.profil && p.profil.nomorIdentitas ? p.profil.nomorIdentitas : "-";

  (p.hakProduk || []).forEach((r, i) => {
    if (r.suratPerintah) return;
    const k        = +r.nomorSP.replace(/\D/g, "").slice(0, 6) + i;
    const rekening = `1003${pad((k * 37) % 100000000, 8)}`;
    const tglSP    = geser(r.tglDPS, -1);

    r.noIdentitas    = r.hubungan === "Diri Sendiri" ? nik : "-";
    r.besarProduk    = r.bruto;
    r.tglPengambilan = tglSP;
    r.statusPengambilan = "Belum Di Proses";   /* aturan status belum ditetapkan — sementara mengikuti contoh user */
    r.dokumen = k % 2 === 0 ? [
      { tgl: r.tglKejadian, nama: "Surat Keterangan Pensiun.pdf" },
      { tgl: tglSP,         nama: "Surat Perintah Bayar.pdf" }
    ] : [];
    r.suratPerintah = [{
      noSP: r.nomorSP, kodeBayar: r.kodeBayar, tglSP,
      mitraBayar: r.mitraBayar, cabangMitra: r.cabangMitra,
      noRekAsabri: HAK_REKENING_ASABRI[r.mitraBayar] || "-",
      namaRekening: p.nama, nomorRekening: rekening, jumlahBayar: r.netto,
      dps: [{
        idDps: String(2000000 + (k % 999999)), nomorDps: r.nomorDPS,
        nomorReff: `2110${pad((k * 7919) % 10000000000, 10)}`,
        nomorRetur: "-", tglRetur: "-", tglDps: r.tglDPS,
        namaPemilik: p.nama, nomorRekening: rekening, jumlah: r.netto
      }]
    }];
  });
}

DATA_PESERTA_KELOLA.forEach(p => lengkapiDetailHak(p));

/* ---------------------------------------------------------------------------
   22g. PENGELOLAAN DATA PESERTA — isi tab "DAPEM"
   Daftar pembayaran pensiun (dapem) bulanan peserta, dua bagian:
     - info   : Tanggal Terakhir SPTB, Tanggal Terakhir Pembayaran, Jenis
                Pembayaran, Flag Mitra, Data Dapem (ringkasan, hanya dibaca)
     - rekening : satu baris per Nopens — bank pembayaran bulan depan, jenis
                pembayaran, dan Tanggal Dapem Berhenti yang bisa diubah
     - riwayat : satu baris per bulan dapem, dari terbaru
   Semua peserta diberi contoh dapem supaya tab ini selalu terisi saat demo.
   MENINGGAL AKTIF dibayar sebagai pensiun janda/duda ke istri/suami, peserta
   lain ke dirinya sendiri; mulai TMT pensiun kalau ada, selain itu 24 bulan.
   Rumus mengikuti contoh dari user (Penspok 3.935.800):
     - Dapem Induk   : Tunj. 1,84% dibulatkan puluhan (72.420), Pot. 2% (78.716)
     - Gaji ke-13 (Juni): Tunj. 2,9342% (115.484), Pot. 1,09416% (43.064)
     - Nilai Dapem = Penspok + Tunj. − Pot., dibulatkan ke atas ratusan
       (3.929.600 dan 4.008.300)
     - Penspok sebelum 2026 lebih rendah 5% (kenaikan pensiun Januari 2026)
   Dapem bulan berjalan (September 2026) belum diotentikasi: Tgl Flag "- -"
   dan Status kosong. Bulan sebelumnya OTENTIKASI, Kode Oten 31 (induk) atau
   30 (gaji ke-13), flag tanggal 1 (induk) atau 5 (gaji ke-13).
   Berurutan dari indeks baris, tanpa Math.random.
   --------------------------------------------------------------------------- */
const DAPEM_BULAN_BERJALAN = { bulan: 9, tahun: 2026 };
const DAPEM_BULAN_ID = ["Januari","Februari","Maret","April","Mei","Juni","Juli",
                        "Agustus","September","Oktober","November","Desember"];

function buatDapemPeserta(p, n, opsi = {}) {
  const janda = p.statusPeserta === "MENINGGAL AKTIF";

  const pad   = (v, l) => String(v).padStart(l, "0");
  const naik  = (v, per) => Math.ceil(v / per) * per;
  const bulat = (v, per) => Math.round(v / per) * per;
  const { bulan: bNow, tahun: tNow } = DAPEM_BULAN_BERJALAN;

  const mitra   = opsi.mitra || HAK_MITRA[n % HAK_MITRA.length];
  const nopens  = opsi.nopens || (p.nopens !== "-" ? p.nopens : `${p.ktpa}110${pad(n % 1000, 3)}`);
  const norek   = opsi.norek  || `1003${pad((n * 48271 + 6089) % 100000000, 8)}`;
  const penspok = opsi.penspok || bulat(2600000 + (n * 173300) % 2400000, 100);
  const pasangan = (p.keluarga || []).find(k => k.hubungan === "ISTRI" || k.hubungan === "SUAMI");
  const penerima = janda && pasangan ? pasangan.nama : p.nama.split(",")[0];

  /* Dapem mulai bulan TMT pensiun, paling jauh 24 bulan ke belakang. */
  const idxNow = tNow * 12 + (bNow - 1);
  let idxMulai = idxNow - 23;
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(p.tglSkepPensiun || "");
  if (m) idxMulai = Math.max(idxMulai, +m[3] * 12 + (+m[2] - 1));

  const baris = (thn, bln, ke13) => {
    const pokok = thn >= 2026 ? penspok : bulat(penspok / 1.05, 100);
    const tunj  = ke13 ? Math.round(pokok * 0.029342) : bulat(pokok * 0.0184, 10);
    const pot   = ke13 ? Math.round(pokok * 0.0109416) : Math.round(pokok * 0.02);
    const kini  = thn * 12 + (bln - 1) === idxNow;
    return {
      aksi:         "Tidak ada aksi",
      jenisPensiun: janda ? "PENSIUN JANDA/DUDA" : "PENSIUN SENDIRI",
      tglDapem:     `${thn}-${pad(bln, 2)}-01`,
      jenisDapem:   ke13 ? "Dapem Gaji ke-13" : "Dapem Induk",
      noPensiun:    nopens,
      namaPenerima: penerima,
      kodeJiwa:     janda ? "2000" : "1000",
      bank:         mitra.mitra,
      noRekening:   norek,
      penspok:      pokok,
      tunjTotal:    tunj,
      potTotal:     pot,
      nilaiDapem:   naik(pokok + tunj - pot, 100),
      kodeOten:     ke13 ? "30" : "31",
      tglFlag:      kini ? "- -" : `${ke13 ? "05" : "01"} - ${pad(bln, 2)} - ${thn}`,
      status:       kini ? "" : "OTENTIKASI"
    };
  };

  const riwayat = [];
  for (let i = idxNow; i >= idxMulai; i--) {
    const thn = Math.floor(i / 12), bln = i % 12 + 1;
    if (bln === 6) riwayat.push(baris(thn, bln, true));   /* gaji ke-13 tampil di atas dapem induk bulan yang sama */
    riwayat.push(baris(thn, bln, false));
  }

  /* Pembayaran terakhir yang sudah tuntas = dua bulan sebelum dapem berjalan. */
  const iBayar = idxNow - 2;
  const sptb   = (p.sptb || [])[0];
  const giral  = mitra.kode !== "POS";
  return {
    info: {
      tglSptb:       sptb ? sptb.tglSptb.replace(/^(\d{2})-(\d{2})-(\d{4})$/, (_, d, b, y) => `${d} ${DAPEM_BULAN_ID[+b - 1]} ${y}`) : "",
      tglBayar:      `01 ${DAPEM_BULAN_ID[iBayar % 12]} ${Math.floor(iBayar / 12)}`,
      jenisBayar:    giral ? "GIRAL" : "TUNAI",
      flagMitra:     mitra.mitra,
      dataDapem:     `Cut off bulan ${DAPEM_BULAN_ID[bNow - 1]} tanggal 15`
    },
    rekening: [{
      nopens, norek,   /* norek tidak tampil di tabel Data DAPEM sendiri, tapi dipakai tab Daftar Rekening untuk menandai baris "Dapem" */
      bank:        `${mitra.mitra}, Cabang : ${mitra.cabang}`,
      jenisBayar:  giral ? "GIRAL" : "TUNAI",
      tglBerhenti: "",
      alasan:      "",
      tglBatasHak: ""
    }],
    riwayat
  };
}

DATA_PESERTA_KELOLA.forEach((p, i) => { p.dapem = buatDapemPeserta(p, i); });

/* ---------------------------------------------------------------------------
   22g-0. DATA UJI — ISI DAPEM PERSIS CONTOH DARI USER
   BENG SURYANA, SE. (KPA DX100303, Nopens DX100303110042): dibayar lewat BANK
   WOORI SAUDARA cabang BWS KC MALANG ke rekening 100360089249, Penspok
   3.935.800. Ringkasannya ditulis persis capture — Tanggal Terakhir SPTB
   memang kosong, dan Jenis Pembayaran ringkasan (TUNAI) berbeda dengan
   Jenis Pembayaran di tabel rekening (GIRAL), sesuai contoh.
   --------------------------------------------------------------------------- */
(function () {
  const n = DATA_PESERTA_KELOLA.findIndex(x => x.ktpa === "DX100303");
  const p = DATA_PESERTA_KELOLA[n];
  p.dapem = buatDapemPeserta(p, n, {
    mitra: HAK_MITRA.find(x => x.kode === "BWS"), nopens: "DX100303110042",
    norek: "100360089249", penspok: 3935800
  });
  Object.assign(p.dapem.info, {
    tglSptb: "", tglBayar: "01 Juli 2026", jenisBayar: "TUNAI",
    flagMitra: "BANK WOORI SAUDARA", dataDapem: "Cut off bulan September tanggal 15"
  });
})();

/* ---------------------------------------------------------------------------
   22h. PENGELOLAAN DATA PESERTA — isi tab "Pangkat"
   Riwayat kepangkatan peserta (p.riwayatPangkat), satu baris per kenaikan:
     { pangkat, tmt, tglSkep, noSkep, tmtPegawai, tipeDokumen, file }
   Tanggal ditulis "dd-mm-yyyy"; kolom yang belum diketahui berisi "".
   Dibentuk dari Pangkat Awal sampai Pangkat Akhir mengikuti tangga pangkat
   angkatannya (BUP_GOLONGAN, golongan ruang untuk PNS/KEMHAN), paling banyak
   6 baris. Kenaikan pertama = TMT Pengangkatan, berikutnya tiap 4 tahun per
   1 April (dipersempit kalau masa dinasnya pendek); SKEP terbit sebulan
   sebelum TMT. TMT Pegawai = TMT Pengangkatan peserta.
   BUP_GOLONGAN baru didefinisikan di blok 23, jadi riwayat ini tidak dibentuk
   saat data.js dimuat — app.js memanggil lengkapiRiwayatPangkat(p) ketika tab
   Pangkat dibuka. Tombol "Generate Otomatis" memanggil buatRiwayatPangkat(p)
   untuk membentuk ulang.
   --------------------------------------------------------------------------- */
function tanggaPangkatPeserta(p) {
  if (/^GOL\./.test(p.pangkatAwal)) return ALIH_STATUS_GOL;
  const cocok = t => t.includes(p.pangkatAwal) && t.includes(p.pangkatAkhir);
  const utama = BUP_GOLONGAN[p.angkatan];
  return (utama && cocok(utama) ? utama : Object.values(BUP_GOLONGAN).find(cocok)) || utama || ALIH_STATUS_GOL;
}

function buatRiwayatPangkat(p) {
  const pad    = (v, l) => String(v).padStart(l, "0");
  const tangga = tanggaPangkatPeserta(p);
  const a = tangga.indexOf(p.pangkatAwal), z = tangga.indexOf(p.pangkatAkhir);

  let urut;
  if (a < 0 || z < a) {
    urut = [...new Set([p.pangkatAwal, p.pangkatAkhir])].filter(x => x && x !== "-");
  } else {
    const jalur = tangga.slice(a, z + 1);
    urut = jalur.length <= 6 ? jalur
      : Array.from({ length: 6 }, (_, i) => jalur[Math.round(i * (jalur.length - 1) / 5)]);
  }

  const n      = Math.max(0, DATA_PESERTA_KELOLA.indexOf(p));
  const tmt    = /^\d{2}-\d{2}-\d{4}$/.test(p.tmt) ? p.tmt : "01-01-2000";
  const [, m0, y0] = tmt.split("-").map(Number);
  const pensiun = /(\d{4})$/.exec(p.tglSkepPensiun || "");
  const yAkhir = Math.min(2026, pensiun ? +pensiun[1] - 1 : 2026);
  const jarak  = urut.length > 1 ? Math.max(1, Math.min(4, Math.floor((yAkhir - y0) / (urut.length - 1)))) : 0;

  return urut.map((pangkat, i) => {
    const thn   = y0 + i * jarak;
    const bln   = i === 0 ? m0 : 4;
    const bSkep = bln === 1 ? 12 : bln - 1;
    const tSkep = bln === 1 ? thn - 1 : thn;
    return {
      pangkat,
      tmt:         i === 0 ? tmt : `01-${pad(bln, 2)}-${thn}`,
      tglSkep:     `${pad(10 + (n + i) % 15, 2)}-${pad(bSkep, 2)}-${tSkep}`,
      noSkep:      `KEP/${pad((n * 131 + i * 457) % 2000 + 1, 4)}/${HAK_BULAN_ROMAWI[bSkep - 1]}/${tSkep}`,
      tmtPegawai:  tmt,
      tipeDokumen: "",
      file:        ""
    };
  });
}

function lengkapiRiwayatPangkat(p) {
  if (!p.riwayatPangkat) p.riwayatPangkat = buatRiwayatPangkat(p);
}

/* ---------------------------------------------------------------------------
   22h-0. DATA UJI — RIWAYAT PANGKAT PERSIS CONTOH DARI USER
   BENG SURYANA, SE.: GOL.III/A (01-03-1995) sampai GOL.IV/A (01-12-2024).
   Tanggal & Nomor SKEP memang kosong di contoh. Pangkat Akhir peserta ikut
   disesuaikan ke GOL.IV/A supaya sama dengan baris terakhir riwayatnya.
   --------------------------------------------------------------------------- */
(function () {
  const p = DATA_PESERTA_KELOLA.find(x => x.ktpa === "DX100303");
  p.pangkatAkhir = "GOL.IV/A";
  const baris = (pangkat, tmt) => ({ pangkat, tmt, tglSkep: "", noSkep: "", tmtPegawai: p.tmt, tipeDokumen: "", file: "" });
  p.riwayatPangkat = [
    baris("GOL.III/A", "01-03-1995"),
    baris("GOL.III/B", "01-04-1999"),
    baris("GOL.III/C", "01-04-2003"),
    baris("GOL.III/D", "01-04-2007"),
    baris("GOL.IV/A",  "01-12-2024")
  ];
})();

/* ---------------------------------------------------------------------------
   22i. PENGELOLAAN DATA PESERTA — isi tab "Data Cacat"
   Penetapan cacat peserta (p.dataCacat), satu baris per SKEP cacat:
     { golongan, kriteria, noSkep, tglSkep, tmtSkep, santunan, tunjangan }
   Santunan dibayar sekali, Tunjangan dibayar tiap bulan; "Nilai Tunjangan
   Cacat" di atas tabel = jumlah kolom Jumlah Tunjangan. Setiap peserta diberi
   satu contoh supaya tabelnya selalu terisi saat demo. SKEP cacat terbit 8–17
   tahun setelah TMT Pengangkatan, TMT-nya sebulan setelah SKEP.
   --------------------------------------------------------------------------- */
const CACAT_GOLONGAN = [
  { golongan:"Cacat Tingkat I",   kriteria:"Cacat karena dinas — tidak dapat bekerja lagi dalam jabatan apa pun",
    santunan:75000000, tunjangan:2500000 },
  { golongan:"Cacat Tingkat II",  kriteria:"Cacat karena dinas — tidak dapat bekerja lagi dalam jabatan militer/kepolisian",
    santunan:50000000, tunjangan:1750000 },
  { golongan:"Cacat Tingkat III", kriteria:"Cacat bukan karena dinas — masih dapat bekerja dengan pembatasan",
    santunan:25000000, tunjangan:1000000 }
];

function buatDataCacat(p, n) {
  const pad = (v, l) => String(v).padStart(l, "0");
  const g   = CACAT_GOLONGAN[n % CACAT_GOLONGAN.length];
  const m   = /^(\d{2})-(\d{2})-(\d{4})$/.exec(p.tmt || "");
  const thn = Math.min(2025, (m ? +m[3] : 2000) + 8 + (n % 10));
  const bln = (n % 11) + 1;
  return [{
    golongan:  g.golongan,
    kriteria:  g.kriteria,
    noSkep:    `SKEP/${pad((n * 211) % 900 + 100, 3)}/CACAT/${HAK_BULAN_ROMAWI[bln - 1]}/${thn}`,
    tglSkep:   `${pad(5 + (n % 20), 2)}-${pad(bln, 2)}-${thn}`,
    tmtSkep:   `01-${pad(bln + 1, 2)}-${thn}`,
    santunan:  g.santunan,
    tunjangan: g.tunjangan
  }];
}

DATA_PESERTA_KELOLA.forEach((p, i) => { p.dataCacat = buatDataCacat(p, i); });

/* ---------------------------------------------------------------------------
   22j. PENGELOLAAN DATA PESERTA — isi tab "Premi"
   Riwayat gaji per bulan & akumulasi iuran THT peserta, dari TMT Pengangkatan
   sampai sebulan sebelum pensiun (paling akhir Agustus 2026). Per bulan:
     - PKT        : pangkat yang berlaku (Riwayat Pangkat RHS)
     - MKG        : masa kerja golongan dalam tahun (+ MKG Sisipan)
     - Gaji Pokok : (1.200.000 + 160.000 × urutan pangkat + 42.000 × MKG)
                    × 1,04^(tahun − 2026), dibulatkan ratusan; 80% selama Capeg
     - Tunjangan Anak dan Istri : istri/suami 10% GP, anak 2% GP (maks. 2 anak,
                    usia < 21 atau masih kuliah sampai usia 25) (Riwayat Keluarga RHS)
     - Gaji Gross = GP + TI + TA; Kode Jiwa = 1 · jumlah pasangan · jumlah anak
     - TPP        : Tunjangan Perbaikan Penghasilan 5% GP (tidak masuk gross)
     - Iuran THT  : 3,25% × Gaji Gross
     - Akum Hasil : saldo bulan lalu × bunga nominal yang berlaku / 12
     - Saldo Akhir = Akum Iuran + Akum Hasil
   Kesimpulan:
     - M1 / M2  : masa kerja sebelum / sejak 1 Januari 2012 (tahun, 2 desimal)
     - P1 / P2  : floor(M1) × 2,5 dan floor(M2) × 2,5 (persen) — label di layar
                  memang mencatat bahwa MKG di-floor, bukan di-round
     - Formulasi Manfaat Pasti = (P1% × Gross Jan 2012 + P2% × Gross akhir) × 12
     - Iuran 2012 = iuran bulan Januari 2012; Iuran Akhir = iuran bulan terakhir
     - Jumlah Manfaat = nilai terbesar dari Formulasi Manfaat Pasti & Saldo Akhir
     - GS  = saldo akhir riwayat; PSP = saldo diproyeksikan sampai pensiun
     - Perkiraan Pensiun = TMT SKEP Pensiun, atau tanggal lahir + 58 tahun
   Tidak dihitung saat data.js dimuat (butuh Riwayat Pangkat, blok 22h) —
   app.js memanggil lengkapiPremi(p) ketika tab Premi dibuka. Riwayat Pangkat
   RHS & Keluarga RHS di modal Generate Premi awalnya kosong, sesuai contoh.
   --------------------------------------------------------------------------- */
/* Bunga nominal pengembangan iuran, dari TMT terbaru (tabel di Kesimpulan). */
const PREMI_BUNGA = [
  { tmt:"01-01-2027", bunga:3.75 },
  { tmt:"01-01-2026", bunga:3.5  },
  { tmt:"01-01-2025", bunga:3.75 },
  { tmt:"01-01-2024", bunga:3    },
  { tmt:"01-01-2023", bunga:2    },
  { tmt:"01-01-2022", bunga:1    },
  { tmt:"01-07-2021", bunga:0    },
  { tmt:"01-06-2018", bunga:6    },
  { tmt:"17-08-1945", bunga:8.25 }
];
const PREMI_TARIF_IURAN = 0.0325;
const PREMI_BULAN_AKHIR = 2026 * 12 + 7;   /* Agustus 2026, dalam hitungan bulan */

/* "dd-mm-yyyy" → nomor bulan (tahun × 12 + bulan − 1); null kalau kosong/"-". */
function premiBulan(t) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(t || "");
  return m ? +m[3] * 12 + (+m[2] - 1) : null;
}

function premiBungaBulan(idx) {
  const kunci = t => { const [d, m, y] = t.split("-").map(Number); return y * 10000 + m * 100 + d; };
  const k = Math.floor(idx / 12) * 10000 + (idx % 12 + 1) * 100 + 1;
  return (PREMI_BUNGA.find(b => kunci(b.tmt) <= k) || { bunga: 0 }).bunga;
}

function premiTglPensiun(p) {
  if (premiBulan(p.tglSkepPensiun) !== null) return p.tglSkepPensiun;
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(p.tglLahir || "");
  return m ? `${m[1]}-${m[2]}-${+m[3] + 58}` : "-";
}

function premiPangkatRhs(p) {
  return (p.riwayatPangkat || []).map(r => ({ pangkat: r.pangkat, tmt: r.tmt }));
}

function premiKeluargaRhs(p) {
  const isi = v => v && v !== "-" ? v : "-";
  return (p.keluarga || []).filter(k => k.hubungan !== "Diri Sendiri").map(k => ({
    hubungan: k.hubungan, nama: k.nama,
    tglLahir: isi(k.tglLahir), tglMeninggal: isi(k.tglMeninggal), tglMenikah: isi(k.tglMenikah),
    tglCerai: isi(k.tglCerai), tglKuliahMulai: isi(k.tglMulaiKuliah), tglKuliahSelesai: isi(k.tglSelesaiKuliah)
  }));
}

/* opsi = { rhsPangkat, rhsKeluarga, mkgSisipan, capeg } */
function hitungPremi(p, opsi) {
  const pad    = (v, l) => String(v).padStart(l, "0");
  const ratus  = v => Math.round(v / 100) * 100;
  const tangga = tanggaPangkatPeserta(p);
  const pangkat = opsi.rhsPangkat.slice().sort((a, b) => (premiBulan(a.tmt) || 0) - (premiBulan(b.tmt) || 0));
  const tglPensiun = premiTglPensiun(p);
  const iPensiun   = premiBulan(tglPensiun);
  const iMulai     = premiBulan(p.tmt) ?? 2000 * 12;
  const iAkhir     = Math.min(iPensiun === null ? PREMI_BULAN_AKHIR : iPensiun - 1, PREMI_BULAN_AKHIR);
  const sisipan    = +opsi.mkgSisipan || 0;
  const capeg      = +opsi.capeg || 0;
  const sebelum    = (t, i) => { const b = premiBulan(t); return b !== null && b <= i; };

  const riwayat = [];
  let akumIuran = 0, akumHasil = 0;
  if (pangkat.length) for (let i = iMulai; i <= iAkhir; i++) {
    const thn = Math.floor(i / 12), bln = i % 12 + 1;
    const pk  = pangkat.filter(r => sebelum(r.tmt, i)).pop() || pangkat[0];
    const mkg = Math.floor((i - iMulai) / 12) + sisipan;
    const urutan = Math.max(0, tangga.indexOf(pk.pangkat));
    let gp = ratus((1200000 + urutan * 160000 + mkg * 42000) * Math.pow(1.04, thn - 2026));
    if (i - iMulai < capeg) gp = ratus(gp * 0.8);

    const hidup = k => !sebelum(k.tglMeninggal, i);
    const pasangan = opsi.rhsKeluarga.some(k => (k.hubungan === "ISTRI" || k.hubungan === "SUAMI")
      && sebelum(k.tglMenikah, i) && hidup(k) && !sebelum(k.tglCerai, i)) ? 1 : 0;
    const anak = Math.min(2, opsi.rhsKeluarga.filter(k => {
      if (!/^ANAK/.test(k.hubungan) || !sebelum(k.tglLahir, i) || !hidup(k)) return false;
      const usia = (i - premiBulan(k.tglLahir)) / 12;
      const kuliah = sebelum(k.tglKuliahMulai, i) && !sebelum(k.tglKuliahSelesai, i);
      return usia < 21 || (kuliah && usia < 25);
    }).length);

    const tunj  = Math.round(gp * 0.10) * pasangan + Math.round(gp * 0.02) * anak;
    const gross = gp + tunj;
    const iuran = Math.round(gross * PREMI_TARIF_IURAN);
    akumHasil  += Math.round((akumIuran + akumHasil) * premiBungaBulan(i) / 100 / 12);
    akumIuran  += iuran;
    riwayat.push({
      tahun: thn, tanggal: `01-${pad(bln, 2)}-${thn}`, mkg, pkt: pk.pangkat,
      gajiPokok: gp, tunjAnakIstri: tunj, gross, kodeJiwa: `1${pasangan}${pad(anak, 2)}`,
      tpp: Math.round(gp * 0.05), iuran, akumIuran, akumHasil, saldo: akumIuran + akumHasil
    });
  }

  const dua   = v => Math.round(v * 100) / 100;
  const i2012 = 2012 * 12;
  const ujung = iPensiun === null ? iAkhir + 1 : iPensiun;
  const m1 = dua(Math.max(0, Math.min(ujung, i2012) - iMulai) / 12);
  const m2 = dua(Math.max(0, ujung - Math.max(iMulai, i2012)) / 12);
  const p1 = Math.floor(m1) * 2.5, p2 = Math.floor(m2) * 2.5;
  const baris2012 = riwayat.find(r => r.tanggal === "01-01-2012");
  const akhir     = riwayat[riwayat.length - 1];
  const iuran2012 = baris2012 ? baris2012.iuran : 0;
  const iuranAkhir = akhir ? akhir.iuran : 0;
  const saldo     = akhir ? akhir.saldo : 0;
  const fmp = Math.round((p1 / 100 * (baris2012 ? baris2012.gross : 0) + p2 / 100 * (akhir ? akhir.gross : 0)) * 12);

  let psp = saldo;
  for (let i = iAkhir + 1; akhir && iPensiun !== null && i < iPensiun; i++)
    psp += iuranAkhir + Math.round(psp * premiBungaBulan(i) / 100 / 12);

  return {
    riwayat: riwayat.reverse(),   /* terbaru di atas */
    kesimpulan: {
      m1, m2, p1, p2, fmp, iuran2012, iuranAkhir, selisih: iuranAkhir - iuran2012,
      jumlahManfaat: Math.max(fmp, saldo), gs: saldo, psp, perkiraanPensiun: tglPensiun
    }
  };
}

/* MKD (MKG Normal): masa kerja penuh dari TMT Pengangkatan sampai pensiun. */
function premiMkd(p) {
  const a = premiBulan(p.tmt), b = premiBulan(premiTglPensiun(p));
  return a === null || b === null ? 0 : Math.max(0, Math.floor((b - a) / 12));
}

function lengkapiPremi(p) {
  if (p.premi) return;
  lengkapiRiwayatPangkat(p);
  const opsi = { rhsPangkat: premiPangkatRhs(p), rhsKeluarga: premiKeluargaRhs(p), mkgSisipan: 0, capeg: "" };
  p.premi = { rhsPangkat: [], rhsKeluarga: [], mkgSisipan: "0", capeg: "", ...hitungPremi(p, opsi) };
}

/* ---------------------------------------------------------------------------
   22k. PENGELOLAAN DATA PESERTA — isi tab Riwayat Dokumen, Riwayat Kunjungan,
   E-DOSIR, Riwayat Alih Status, Daftar Rekening, SP3R, dan Call Center.
   Setiap peserta diberi contoh supaya tab-tab ini tidak pernah kosong saat
   demo (kecuali Riwayat Alih Status, yang memang hanya terisi untuk peserta
   yang field `alihStatus`-nya bukan "-"). Berurutan dari indeks baris, tanpa
   Math.random.
   --------------------------------------------------------------------------- */
const DOKUMEN_TIPE = [
  { tipe:"KTP",             file:"KTP" },
  { tipe:"KARTU KELUARGA",  file:"KK" },
  { tipe:"SKEP PENSIUN",    file:"SKEP_PENSIUN" },
  { tipe:"SPTB",            file:"SPTB" },
  { tipe:"BUKU TABUNGAN",   file:"BUKU_TABUNGAN" },
  { tipe:"SURAT NIKAH",     file:"SURAT_NIKAH" }
];
const DOKUMEN_CABANG = ["KC MALANG", "KC SURAKARTA", "KC SEMARANG", "KC BANDUNG", "KC SURABAYA", "KC PALANGKARAYA"];

function buatRiwayatDokumen(p, n) {
  const pad = (v, l) => String(v).padStart(l, "0");
  const m   = /^(\d{2})-(\d{2})-(\d{4})$/.exec(p.tmt || "01-01-2020");
  const jml = 2 + (n % 3);
  const pasangan = (p.keluarga || []).find(k => k.hubungan === "ISTRI" || k.hubungan === "SUAMI");
  return Array.from({ length: jml }, (_, i) => {
    const t = DOKUMEN_TIPE[(n + i) % DOKUMEN_TIPE.length];
    const thn = Math.min(2026, (m ? +m[3] : 2020) + i * 3);
    return {
      tglSimpan:  `${pad(5 + (n + i * 3) % 23, 2)}-${pad(1 + (i * 4) % 12, 2)}-${thn}`,
      cabang:     DOKUMEN_CABANG[(n + i) % DOKUMEN_CABANG.length],
      tipeDokumen: t.tipe,
      namaPeserta: p.nama,
      namaKeluarga: t.tipe === "SURAT NIKAH" && pasangan ? pasangan.nama : "-",
      file: `${t.file}_${p.nrp.slice(-6)}_${i + 1}.pdf`
    };
  });
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.riwayatDokumen = buatRiwayatDokumen(p, i); });

/* ------------------------------------------------------- Riwayat Kunjungan */
const KUNJUNGAN_ADMIN = ["SETYA MITREKA", "MUHAMMAD ILHAM RAMADHAN", "DEWI ANGGRAINI", "RUDI HARTONO", "SITI NURJANNAH"];
const KUNJUNGAN_STATUS = ["Dibuat", "Sudah di Setujui"];

/* "dd-mm-yyyy" → "yyyy-mm-dd", supaya bisa dibandingkan sebagai teks. */
function tglUrutkan(t) {
  const [d, m, y] = String(t).split("-");
  return `${y}-${m}-${d}`;
}

function buatRiwayatKunjungan(p, n) {
  const pad = (v, l) => String(v).padStart(l, "0");
  const jml = 1 + (n % 4);
  return Array.from({ length: jml }, (_, i) => {
    const thn = 2024 + ((n + i) % 3);
    const bln = 1 + ((n * 3 + i * 5) % 12);
    const hr  = 1 + ((n * 7 + i * 11) % 27);
    const tgl = `${pad(hr, 2)}-${pad(bln, 2)}-${thn}`;
    const status = KUNJUNGAN_STATUS[(n + i) % 2];
    const admin = KUNJUNGAN_ADMIN[(n + i * 3) % KUNJUNGAN_ADMIN.length];
    const jam = `${pad(8 + (n + i) % 9, 2)}:${pad((n * 13 + i * 7) % 60, 2)}`;
    const sejarah = [{ tanggal: `${tgl} ${jam}`, status: "Dibuat" }];
    if (status === "Sudah di Setujui")
      sejarah.push({ tanggal: `${tgl} ${pad(+jam.slice(0, 2) + 1, 2)}:${jam.slice(3)}`, status: "Sudah di Setujui" });
    return { tanggal: tgl, jenis: "", status, admin, sejarah };
  }).sort((a, b) => tglUrutkan(b.tanggal).localeCompare(tglUrutkan(a.tanggal)));
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.riwayatKunjungan = buatRiwayatKunjungan(p, i); });

/* ------------------------------------------------------------------ E-DOSIR */
const EDOSIR_TEMPLATE = [
  n => `LPK_${1000000 + (n * 48271) % 900000}.pdf`,
  n => `SP_PEMBATALAN_HUTANG_2025-02-06_11_40_${1000000 + (n * 6089) % 900000}.pdf`,
  n => `Surat_PP_2025-01-13_09_06_${n % 60}.pdf`,
  n => `${DATA_PESERTA_KELOLA[n] ? DATA_PESERTA_KELOLA[n].ktpa : "KPA"} (1).pdf`,
  n => `BATAL BUM.pdf`,
  n => `Data_Pembayaran_PP2025-01-13_09_05_${n % 60}.pdf`
];
function buatEdosirDokumen(p, n) {
  const jml = 3 + (n % 4);
  return Array.from({ length: jml }, (_, i) => EDOSIR_TEMPLATE[(n + i) % EDOSIR_TEMPLATE.length](n + i));
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.edosir = buatEdosirDokumen(p, i); });

/* ------------------------------------------------------- Riwayat Alih Status */
function buatRiwayatAlihStatus(p, n) {
  if (!p.alihStatus || p.alihStatus === "-") return [];
  const pad = (v, l) => String(v).padStart(l, "0");
  const m   = /^(\d{2})-(\d{2})-(\d{4})$/.exec(p.tglSkepPensiun || p.tmt);
  const thn = m ? +m[3] : 2020;
  const keluar = p.alihStatus.includes("Keluar");
  return [{
    tanggalAlih:      `01-${pad(1 + n % 12, 2)}-${thn}`,
    tipeAlih:         p.alihStatus,
    noSkepPindah:     `SKEP/${pad((n * 71) % 900 + 100, 3)}/ALIH/${HAK_BULAN_ROMAWI[n % 12]}/${thn}`,
    tglSkepPindah:    `${pad(3 + n % 20, 2)}-${pad(1 + n % 12, 2)}-${thn}`,
    tanggalPindah:    `01-${pad(2 + n % 11, 2)}-${thn}`,
    satuanKerjaBaru:  keluar ? "PT TASPEN (PERSERO)" : "ASABRI KANTOR PUSAT",
    nomorDps:         `${pad(2000000 + n, 7)}`
  }];
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.riwayatAlihStatus = buatRiwayatAlihStatus(p, i); });

/* --------------------------------------------------------- Daftar Rekening
   Digabung dari rekening pribadi (hak/produk) dan rekening tiap anggota
   keluarga yang sudah diisi. Rekening yang dipakai Dapem ditandai lewat
   nomorRekening yang sama dengan p.dapem.rekening[0].norek. */
function buatDaftarRekening(p) {
  const dapemNorek = p.dapem && p.dapem.rekening[0] ? p.dapem.rekening[0].norek : null;
  const baris = [];
  const sudahAda = new Set();
  const tambah = (hubungan, nama, norek, mitra, cabang) => {
    if (!norek || norek === "-" || sudahAda.has(norek)) return;
    sudahAda.add(norek);
    baris.push({ hubungan, nama, norek, mitra, cabang, dapem: norek === dapemNorek });
  };

  (p.hakProduk || []).forEach(h => {
    const sp = (h.suratPerintah || [])[0];
    if (sp) tambah("SENDIRI -(khusus hak/manfaat)", sp.namaRekening, sp.nomorRekening, sp.mitraBayar, sp.cabangMitra);
  });
  (p.keluarga || []).forEach(k => {
    if (k.hubungan !== "Diri Sendiri") tambah(k.hubungan, k.namaRekening, k.nomorRekening, k.mitraBayar, k.cabangMitraBayar);
  });
  if (dapemNorek && !sudahAda.has(dapemNorek)) {
    const d = p.dapem.rekening[0];
    tambah("SENDIRI -(khusus hak/manfaat)", p.nama, d.norek || dapemNorek, d.bank.split(", Cabang")[0], "");
  }
  return baris;
}

DATA_PESERTA_KELOLA.forEach(p => { p.daftarRekening = buatDaftarRekening(p); });

/* -------------------------------------------------------------------- SP3R */
function buatSp3r(p, n) {
  if (n % 4 === 0) return [];   /* sebagian peserta memang belum pernah SP3R */
  return [{ nama: `SP3R_${p.ktpa || p.nrp.slice(-6)}_${1000 + n}.pdf` }];
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.sp3r = buatSp3r(p, i); });

/* -------------------------------------------------------------- Call Center */
const CC_KANAL = ["Telepon", "WhatsApp", "Email", "Loket Kantor Cabang"];
const CC_PERTANYAAN = [
  "Menanyakan status pembayaran dapem bulan berjalan.",
  "Menanyakan cara mengubah rekening penerima Dapem.",
  "Menanyakan kelengkapan berkas untuk pengajuan SPTB.",
  "Menanyakan estimasi pencairan Tabungan Asuransi.",
  "Menanyakan prosedur alih status Asabri ke Taspen."
];
function buatCallCenter(p, n) {
  const pad = (v, l) => String(v).padStart(l, "0");
  const jml = n % 3;   /* sebagian peserta belum pernah menghubungi call center */
  return Array.from({ length: jml }, (_, i) => {
    const thn = 2025 + ((n + i) % 2);
    const bln = 1 + ((n * 5 + i * 7) % 12);
    const hr  = 1 + ((n * 3 + i * 9) % 27);
    return {
      tanggal: `${pad(hr, 2)}-${pad(bln, 2)}-${thn}`,
      kanal: CC_KANAL[(n + i) % CC_KANAL.length],
      nama: p.nama, nrp: p.nrp,
      pertanyaan: CC_PERTANYAAN[(n + i * 3) % CC_PERTANYAAN.length]
    };
  });
}
DATA_PESERTA_KELOLA.forEach((p, i) => { p.callCenter = buatCallCenter(p, i); });

/* Sub-tab di layar Detail Peserta. Baru "Profil" yang sudah berisi data;
   tab lain menampilkan keadaan kosong sampai rincian FSD-nya tersedia.
   `sub` dipakai sebagai kalimat penjelas di keadaan kosong tersebut. */
const PESERTA_KELOLA_TAB = [
  { key:"profil",     label:"Profil",                 sub:"Data pokok, kedinasan, dan status kepesertaan." },
  { key:"keluarga",   label:"Keluarga",               sub:"Daftar istri/suami dan anak yang terdaftar sebagai ahli waris." },
  { key:"hutang",     label:"Piutang",                sub:"Piutang peserta kepada ASABRI dan pada bank/mitra penyalur." },
  { key:"hak",        label:"Hak/Produk",             sub:"Hak manfaat dan produk yang melekat pada peserta." },
  { key:"dapem",      label:"Dapem",                  sub:"Riwayat daftar pembayaran pensiun peserta." },
  { key:"pangkat",    label:"Pangkat",                sub:"Riwayat kepangkatan dari pangkat awal sampai pangkat akhir." },
  { key:"cacat",      label:"Data Cacat",             sub:"Penetapan tingkat cacat dan manfaat yang menyertainya." },
  { key:"premi",      label:"Premi",                  sub:"Rekapitulasi iuran premi THT, JKK, dan JKm." },
  { key:"cetak-kpa",  label:"KPA",                    sub:"Pratinjau dan cetak Kartu Peserta ASABRI." },
  { key:"dokumen",    label:"Riwayat Dokumen",        sub:"Dokumen yang pernah diunggah atau diterbitkan." },
  { key:"kunjungan",  label:"Riwayat Kunjungan",      sub:"Catatan kunjungan peserta ke kantor cabang." },
  { key:"edosir",     label:"E-DOSIR",                sub:"Berkas peserta yang sudah didigitalisasi di E-Dosir." },
  { key:"sptb",       label:"SPTB",                   sub:"Surat Pernyataan Tanda Bukti Diri yang pernah diajukan." },
  { key:"alihstatus", label:"Riwayat Alih Status",    sub:"Perpindahan peserta antara ASABRI dan TASPEN." },
  { key:"rekening",   label:"Daftar Rekening",        sub:"Rekening bank untuk penyaluran manfaat." },
  { key:"callcenter", label:"Call Center",            sub:"Riwayat interaksi peserta dengan call center." },
  { key:"perubahan",  label:"Riwayat Perubahan Data", sub:"Jejak pemutakhiran data peserta beserta pengusulnya." },
  { key:"sp3r",       label:"SP3R",                   sub:"Surat Perintah Pembayaran Pengembalian Refund." }
];

/* ---------------------------------------------------------------------------
   23. KODE ACUAN REFERENSI KEPESERTAAN
   Kode acuan yang dipakai untuk pengisian, validasi, dan penyajian data
   kepesertaan (satker, UNOR, pangkat, KPPN, batas usia pensiun, gaji, wilayah,
   kode personil). `induk` = kode/nama tingkat di atasnya. Kombinasi jenis +
   kode harus unik.
   Layar "Daftar Kode Referensi" sudah tidak ada; daftar ini masih dibaca layar
   lain (mis. Pemulihan Data Peserta) untuk mengisi pilihan Pangkat dan Kesatuan.
   `DATA_REFERENSI_USULAN` dan `DATA_REFERENSI_BULK` disimpan sebagai bahan bila
   layar pemeliharaannya dihidupkan kembali.
   status: "Aktif" | "Nonaktif"
   --------------------------------------------------------------------------- */
const REFERENSI_JENIS = [
  "Satker/Kesatuan", "UNOR", "Pangkat", "KPPN",
  "Batas Usia Pensiun", "Gaji Pokok", "Wilayah/Alamat", "Kode Personil"
];

const DATA_REFERENSI = [
  { jenis:"Satker/Kesatuan", kode:"0401", uraian:"KOREM 084/BHASKARA JAYA", induk:"KODAM V/BRAWIJAYA",
    berlaku:"01/01/2020", status:"Aktif",    diperbarui:"12/06/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Satker/Kesatuan", kode:"0412", uraian:"KODIM 0827/SUMENEP", induk:"KOREM 084/BHASKARA JAYA",
    berlaku:"01/01/2020", status:"Aktif",    diperbarui:"12/06/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Satker/Kesatuan", kode:"0733", uraian:"KODIM 0733/SURAKARTA", induk:"KOREM 074/WARASTRATAMA",
    berlaku:"01/01/2020", status:"Aktif",    diperbarui:"04/03/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"Satker/Kesatuan", kode:"0918", uraian:"LANUD ISWAHJUDI", induk:"KOOPSUD II",
    berlaku:"01/07/2022", status:"Aktif",    diperbarui:"18/05/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Satker/Kesatuan", kode:"0655", uraian:"POLRES SIDOARJO", induk:"POLDA JAWA TIMUR",
    berlaku:"01/01/2020", status:"Aktif",    diperbarui:"22/04/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"Satker/Kesatuan", kode:"0409", uraian:"KODIM 0810/NGANJUK (LAMA)", induk:"KOREM 081/DHIROTSAHA JAYA",
    berlaku:"01/01/2015", status:"Nonaktif", diperbarui:"09/02/2026", oleh:"Lojita — R. Prasetyo" },

  { jenis:"UNOR", kode:"AD",  uraian:"TNI ANGKATAN DARAT",         induk:"TNI",    berlaku:"01/01/2015", status:"Aktif", diperbarui:"15/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"UNOR", kode:"AL",  uraian:"TNI ANGKATAN LAUT",          induk:"TNI",    berlaku:"01/01/2015", status:"Aktif", diperbarui:"15/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"UNOR", kode:"AU",  uraian:"TNI ANGKATAN UDARA",         induk:"TNI",    berlaku:"01/01/2015", status:"Aktif", diperbarui:"15/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"UNOR", kode:"POL", uraian:"KEPOLISIAN NEGARA RI",       induk:"POLRI",  berlaku:"01/01/2015", status:"Aktif", diperbarui:"15/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"UNOR", kode:"KMH", uraian:"ASN KEMENTERIAN PERTAHANAN", induk:"KEMHAN", berlaku:"01/01/2015", status:"Aktif", diperbarui:"15/01/2026", oleh:"Lojita — S. Wijayanti" },

  { jenis:"Pangkat", kode:"21",    uraian:"SERSAN MAYOR",           induk:"Bintara — TNI AD", berlaku:"01/01/2019", status:"Aktif", diperbarui:"11/03/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Pangkat", kode:"22",    uraian:"SERSAN KEPALA",          induk:"Bintara — TNI AD", berlaku:"01/01/2019", status:"Aktif", diperbarui:"11/03/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Pangkat", kode:"31",    uraian:"LETNAN DUA",             induk:"Perwira — TNI AD", berlaku:"01/01/2019", status:"Aktif", diperbarui:"11/03/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Pangkat", kode:"41",    uraian:"AJUN KOMISARIS POLISI",  induk:"Perwira — POLRI",  berlaku:"01/01/2019", status:"Aktif", diperbarui:"11/03/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Pangkat", kode:"III/A", uraian:"PENATA MUDA",            induk:"Golongan — ASN",   berlaku:"01/01/2019", status:"Aktif", diperbarui:"11/03/2026", oleh:"Lojita — R. Prasetyo" },

  { jenis:"KPPN", kode:"084", uraian:"KPPN SURABAYA II", induk:"Kanwil DJPb Jawa Timur",  berlaku:"01/01/2021", status:"Aktif", diperbarui:"07/05/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"KPPN", kode:"019", uraian:"KPPN JAKARTA I",   induk:"Kanwil DJPb DKI Jakarta", berlaku:"01/01/2021", status:"Aktif", diperbarui:"07/05/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"KPPN", kode:"137", uraian:"KPPN BANDUNG I",   induk:"Kanwil DJPb Jawa Barat",  berlaku:"01/01/2021", status:"Aktif", diperbarui:"07/05/2026", oleh:"Lojita — A. Nurcahyo" },

  { jenis:"Batas Usia Pensiun", kode:"BUP-TAM-AD", uraian:"BUP Tamtama & Bintara TNI — 53 tahun",  induk:"UU No. 34/2004", berlaku:"01/01/2024", status:"Aktif", diperbarui:"02/06/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"Batas Usia Pensiun", kode:"BUP-PA-AD",  uraian:"BUP Perwira TNI — 58 tahun",            induk:"UU No. 34/2004", berlaku:"01/01/2024", status:"Aktif", diperbarui:"02/06/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"Batas Usia Pensiun", kode:"BUP-POLRI",  uraian:"BUP Anggota POLRI — 58 tahun",          induk:"UU No. 2/2002",  berlaku:"01/01/2024", status:"Aktif", diperbarui:"02/06/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"Batas Usia Pensiun", kode:"BUP-ASN-JF", uraian:"BUP ASN Jabatan Fungsional — 60 tahun", induk:"UU No. 20/2023", berlaku:"01/01/2026", status:"Aktif", diperbarui:"14/06/2026", oleh:"Lojita — A. Nurcahyo" },

  { jenis:"Gaji Pokok", kode:"GP-2026-BA21", uraian:"Gaji Pokok Sersan Mayor MKG 12 — Rp 3.847.500", induk:"PP No. 5/2026",  berlaku:"01/01/2026", status:"Aktif",    diperbarui:"20/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"Gaji Pokok", kode:"GP-2026-PA31", uraian:"Gaji Pokok Letnan Dua MKG 0 — Rp 3.311.000",    induk:"PP No. 5/2026",  berlaku:"01/01/2026", status:"Aktif",    diperbarui:"20/01/2026", oleh:"Lojita — S. Wijayanti" },
  { jenis:"Gaji Pokok", kode:"GP-2025-BA21", uraian:"Gaji Pokok Sersan Mayor MKG 12 — Rp 3.665.200", induk:"PP No. 15/2024", berlaku:"01/01/2025", status:"Nonaktif", diperbarui:"20/01/2026", oleh:"Lojita — S. Wijayanti" },

  { jenis:"Wilayah/Alamat", kode:"35.78",    uraian:"KOTA SURABAYA",      induk:"PROVINSI JAWA TIMUR", berlaku:"01/01/2020", status:"Aktif", diperbarui:"28/05/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Wilayah/Alamat", kode:"35.78.09", uraian:"KEC. SUKOMANUNGGAL", induk:"KOTA SURABAYA",       berlaku:"01/01/2020", status:"Aktif", diperbarui:"28/05/2026", oleh:"Lojita — R. Prasetyo" },
  { jenis:"Wilayah/Alamat", kode:"32.73.27", uraian:"KEC. GEDEBAGE",      induk:"KOTA BANDUNG",        berlaku:"01/04/2026", status:"Aktif", diperbarui:"03/06/2026", oleh:"Lojita — R. Prasetyo" },

  { jenis:"Kode Personil", kode:"01", uraian:"MILITER SUKARELA",      induk:"Status Personel", berlaku:"01/01/2018", status:"Aktif", diperbarui:"16/02/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"Kode Personil", kode:"02", uraian:"PNS KEMHAN/TNI/POLRI",  induk:"Status Personel", berlaku:"01/01/2018", status:"Aktif", diperbarui:"16/02/2026", oleh:"Lojita — A. Nurcahyo" },
  { jenis:"Kode Personil", kode:"03", uraian:"PPPK KEMHAN/TNI/POLRI", induk:"Status Personel", berlaku:"01/01/2024", status:"Aktif", diperbarui:"16/02/2026", oleh:"Lojita — A. Nurcahyo" }
];

/* Usulan perubahan/penambahan kode referensi dari Kesatuan atau Kantor Cabang;
   officer Bidang Lojita memverifikasi lalu menyetujui (kode masuk ke
   DATA_REFERENSI) atau menolak dengan alasan.
   status: "Menunggu Verifikasi" | "Disetujui" | "Ditolak" */
const DATA_REFERENSI_USULAN = [
  { tgl:"18/06/2026", pengusul:"KOREM 084/BHASKARA JAYA", jenis:"Satker/Kesatuan", kode:"0415",
    uraian:"KODIM 0829/BANGKALAN", induk:"KOREM 084/BHASKARA JAYA",
    keterangan:"Pemekaran Kodim sesuai Perkasad Nomor 12/IV/2026.", status:"Menunggu Verifikasi" },
  { tgl:"17/06/2026", pengusul:"KANCAB BANDUNG", jenis:"Wilayah/Alamat", kode:"32.73.31",
    uraian:"KEC. CIBIRU HILIR", induk:"KOTA BANDUNG",
    keterangan:"Pemekaran kecamatan baru, dibutuhkan untuk alamat domisili peserta.", status:"Menunggu Verifikasi" },
  { tgl:"15/06/2026", pengusul:"POLDA JAWA TIMUR", jenis:"Pangkat", kode:"42",
    uraian:"KOMISARIS POLISI", induk:"Perwira — POLRI",
    keterangan:"Penyesuaian kode pangkat pada nominatif kenaikan pangkat periode Juni.", status:"Menunggu Verifikasi" },
  { tgl:"11/06/2026", pengusul:"LANUD ISWAHJUDI", jenis:"Kode Personil", kode:"04",
    uraian:"MILITER WAJIB (KOMPONEN CADANGAN)", induk:"Status Personel",
    keterangan:"Kebutuhan pencatatan personel komponen cadangan.", status:"Disetujui" },
  { tgl:"09/06/2026", pengusul:"KANCAB SEMARANG", jenis:"KPPN", kode:"084",
    uraian:"KPPN SURABAYA II", induk:"Kanwil DJPb Jawa Timur",
    keterangan:"Usulan penambahan kode KPPN untuk penyaluran pensiun.",
    status:"Ditolak", alasan:"Kode 084 sudah terdaftar pada referensi KPPN." },
  { tgl:"05/06/2026", pengusul:"KODAM IV/DIPONEGORO", jenis:"Satker/Kesatuan", kode:"0740",
    uraian:"KODIM 0740/SALATIGA", induk:"KOREM 073/MAKUTARAMA",
    keterangan:"Perubahan nama satker sesuai validasi Spersad.", status:"Disetujui" }
];

/* Berkas contoh yang "terbaca" saat penambahan referensi secara bulk (import
   Excel), dipakai untuk mensimulasikan validasi kode duplikat.
   status: "valid" | "duplikat" | "ditolak" */
const DATA_REFERENSI_BULK = {
  templateNama: "Template Referensi Data Kepesertaan",
  templateFile: "Template Referensi Data Kepesertaan.xlsx",
  namaBerkas:   "referensi_satker_pemekaran_2026.xlsx",
  kolom:        ["Jenis Referensi", "Kode", "Uraian", "Induk / Keterangan", "Berlaku Sejak"],
  rows: [
    { nilai:["Satker/Kesatuan", "0416", "KODIM 0830/SAMPANG",   "KOREM 084/BHASKARA JAYA", "01/07/2026"], status:"valid" },
    { nilai:["Satker/Kesatuan", "0417", "KODIM 0831/PAMEKASAN", "KOREM 084/BHASKARA JAYA", "01/07/2026"], status:"valid" },
    { nilai:["Wilayah/Alamat",  "35.78.11", "KEC. TANDES",      "KOTA SURABAYA",           "01/07/2026"], status:"valid" },
    { nilai:["Satker/Kesatuan", "0412", "KODIM 0827/SUMENEP",   "KOREM 084/BHASKARA JAYA", "01/07/2026"],
      status:"duplikat", alasan:["Kode 0412 sudah terdaftar pada jenis Satker/Kesatuan"] },
    { nilai:["Pangkat", "", "PEMBINA UTAMA MUDA", "Golongan — ASN", "01/07/2026"],
      status:"ditolak", alasan:["Kode wajib diisi"] },
    { nilai:["Satker Baru", "0418", "KODIM 0832/SUMENEP KOTA", "KOREM 084/BHASKARA JAYA", "31/06/2026"],
      status:"ditolak", alasan:["Jenis Referensi tidak dikenal", "Berlaku Sejak bukan tanggal yang sah"] }
  ]
};

/* ---------------------------------------------------------------------------
   23A. SUB MODUL UNOR — PEMELIHARAAN UNIT ORGANISASI
   Daftar Unit Organisasi (UNOR) sebagai acuan penempatan peserta. Satu baris =
   satu unit organisasi; `kode` unik dan memakai pola UNOR-<matra>-<urut>.
   `tgl` disimpan dd/mm/yyyy lalu ditampilkan panjang ("Sabtu, 4 Juli 2026").
   `singkatan` (wajib di form) diambil dari nama dalam kurung, `telepon`,
   `statusPersonil` (Prajurit/PNS/PPPK), dan `angkatan` (UNOR_ANGKATAN) boleh
   kosong — unit gabungan seperti Mabes TNI tidak terikat satu angkatan.
   --------------------------------------------------------------------------- */
const UNOR_ANGKATAN = ["TNI-AD", "TNI-AL", "TNI-AU", "POLRI", "KEMHAN"];

const DATA_UNOR = [
  { tgl:"04/07/2026", kode:"UNOR-AD-001", singkatan:"MABESAD", nama:"Markas Besar TNI Angkatan Darat (MABESAD)",                          deskripsi:"Markas Komando Utama pembinaan kekuatan dan kemampuan TNI Angkatan Darat.", telepon:"021-8459001", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"04/07/2026", kode:"UNOR-KH-002", singkatan:"ROPEG SETJEN KEMHAN", nama:"Biro Kepegawaian Sekretariat Jenderal Kemhan (ROPEG SETJEN KEMHAN)", deskripsi:"Biro pembinaan administrasi kepegawaian ASN di lingkungan Kementerian Pertahanan.", telepon:"021-3840002", statusPersonil:"PNS", angkatan:"KEMHAN" },
  { tgl:"04/07/2026", kode:"UNOR-AD-003", singkatan:"DITAJENAD", nama:"Direktorat Ajudan Jenderal Angkatan Darat (DITAJENAD)",              deskripsi:"Pembina administrasi personel dan pengurusan hak-hak prajurit TNI Angkatan Darat.", telepon:"021-8459003", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"04/07/2026", kode:"UNOR-AD-004", singkatan:"SPERSAD", nama:"Staf Personel Angkatan Darat (SPERSAD)",                             deskripsi:"Staf pembina fungsi personel TNI AD termasuk data kepesertaan ASABRI.", telepon:"021-8459004", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"06/07/2026", kode:"UNOR-AD-005", singkatan:"KODAM JAYA", nama:"Komando Daerah Militer Jayakarta (KODAM JAYA)",                      deskripsi:"Komando kewilayahan TNI AD untuk wilayah DKI Jakarta dan sekitarnya.", telepon:"021-8459005", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"06/07/2026", kode:"UNOR-AD-006", singkatan:"KODAM I/BB", nama:"Komando Daerah Militer I/Bukit Barisan (KODAM I/BB)",                deskripsi:"Komando kewilayahan TNI AD wilayah Sumatera bagian utara.", telepon:"021-8459006", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"06/07/2026", kode:"UNOR-AD-007", singkatan:"KODAM II/SWJ", nama:"Komando Daerah Militer II/Sriwijaya (KODAM II/SWJ)",                 deskripsi:"Komando kewilayahan TNI AD wilayah Sumatera bagian selatan.", telepon:"021-8459007", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"06/07/2026", kode:"UNOR-AD-008", singkatan:"KODAM III/SLW", nama:"Komando Daerah Militer III/Siliwangi (KODAM III/SLW)",               deskripsi:"Komando kewilayahan TNI AD wilayah Jawa Barat dan Banten.", telepon:"021-8459008", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"10/07/2026", kode:"UNOR-AD-009", singkatan:"KODAM IV/DIP", nama:"Komando Daerah Militer IV/Diponegoro (KODAM IV/DIP)",                deskripsi:"Komando kewilayahan TNI AD wilayah Jawa Tengah dan DI Yogyakarta.", telepon:"021-8459009", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"10/07/2026", kode:"UNOR-AD-010", singkatan:"KODAM V/BRW", nama:"Komando Daerah Militer V/Brawijaya (KODAM V/BRW)",                   deskripsi:"Komando kewilayahan TNI AD wilayah Jawa Timur.", telepon:"021-8459010", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"10/07/2026", kode:"UNOR-AD-011", singkatan:"KOSTRAD", nama:"Komando Cadangan Strategis Angkatan Darat (KOSTRAD)",                deskripsi:"Komando utama pembinaan dan operasional cadangan strategis TNI Angkatan Darat.", telepon:"021-8459011", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"10/07/2026", kode:"UNOR-AD-012", singkatan:"KOPASSUS", nama:"Komando Pasukan Khusus (KOPASSUS)",                                  deskripsi:"Komando utama pembinaan satuan pasukan khusus TNI Angkatan Darat.", telepon:"021-8459012", statusPersonil:"Prajurit", angkatan:"TNI-AD" },
  { tgl:"10/07/2026", kode:"UNOR-AD-013", singkatan:"AKMIL", nama:"Akademi Militer (AKMIL)",                                            deskripsi:"Lembaga pendidikan pembentukan perwira TNI Angkatan Darat di Magelang.", telepon:"021-8459013", statusPersonil:"Prajurit", angkatan:"TNI-AD" },

  { tgl:"15/07/2026", kode:"UNOR-AL-014", singkatan:"MABESAL", nama:"Markas Besar TNI Angkatan Laut (MABESAL)",                           deskripsi:"Markas Komando Utama pembinaan kekuatan dan kemampuan TNI Angkatan Laut.", telepon:"021-6471014", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"15/07/2026", kode:"UNOR-AL-015", singkatan:"DISMINPERSAL", nama:"Dinas Administrasi Personel Angkatan Laut (DISMINPERSAL)",           deskripsi:"Pembina administrasi personel dan hak kesejahteraan prajurit TNI Angkatan Laut.", telepon:"021-6471015", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"15/07/2026", kode:"UNOR-AL-016", singkatan:"KOARMADA I", nama:"Komando Armada I (KOARMADA I)",                                      deskripsi:"Komando operasional TNI AL wilayah barat berkedudukan di Jakarta.", telepon:"021-6471016", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"15/07/2026", kode:"UNOR-AL-017", singkatan:"KOARMADA II", nama:"Komando Armada II (KOARMADA II)",                                    deskripsi:"Komando operasional TNI AL wilayah tengah berkedudukan di Surabaya.", telepon:"021-6471017", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"15/07/2026", kode:"UNOR-AL-018", singkatan:"KOARMADA III", nama:"Komando Armada III (KOARMADA III)",                                  deskripsi:"Komando operasional TNI AL wilayah timur berkedudukan di Sorong.", telepon:"021-6471018", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"21/07/2026", kode:"UNOR-AL-019", singkatan:"KORMAR", nama:"Korps Marinir (KORMAR)",                                             deskripsi:"Komando utama pembinaan satuan pendarat amfibi TNI Angkatan Laut.", telepon:"021-6471019", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"21/07/2026", kode:"UNOR-AL-020", singkatan:"KODIKLATAL", nama:"Komando Pendidikan dan Latihan Angkatan Laut (KODIKLATAL)",          deskripsi:"Penyelenggara pendidikan dan latihan personel TNI Angkatan Laut.", telepon:"021-6471020", statusPersonil:"Prajurit", angkatan:"TNI-AL" },
  { tgl:"21/07/2026", kode:"UNOR-AL-021", singkatan:"AAL", nama:"Akademi Angkatan Laut (AAL)",                                        deskripsi:"Lembaga pendidikan pembentukan perwira TNI Angkatan Laut di Surabaya.", telepon:"021-6471021", statusPersonil:"Prajurit", angkatan:"TNI-AL" },

  { tgl:"21/07/2026", kode:"UNOR-AU-022", singkatan:"MABESAU", nama:"Markas Besar TNI Angkatan Udara (MABESAU)",                          deskripsi:"Markas Komando Utama pembinaan kekuatan dan kemampuan TNI Angkatan Udara.", telepon:"021-8093022", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"21/07/2026", kode:"UNOR-AU-023", singkatan:"DISMINPERSAU", nama:"Dinas Administrasi Personel Angkatan Udara (DISMINPERSAU)",          deskripsi:"Pembina administrasi personel dan hak kesejahteraan prajurit TNI Angkatan Udara.", telepon:"021-8093023", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"28/07/2026", kode:"UNOR-AU-024", singkatan:"KOOPSUD I", nama:"Komando Operasi Udara I (KOOPSUD I)",                                deskripsi:"Komando operasional TNI AU wilayah barat berkedudukan di Jakarta.", telepon:"021-8093024", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"28/07/2026", kode:"UNOR-AU-025", singkatan:"KOOPSUD II", nama:"Komando Operasi Udara II (KOOPSUD II)",                              deskripsi:"Komando operasional TNI AU wilayah tengah berkedudukan di Makassar.", telepon:"021-8093025", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"28/07/2026", kode:"UNOR-AU-026", singkatan:"KOOPSUD III", nama:"Komando Operasi Udara III (KOOPSUD III)",                            deskripsi:"Komando operasional TNI AU wilayah timur berkedudukan di Biak.", telepon:"021-8093026", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"28/07/2026", kode:"UNOR-AU-027", singkatan:"LANUD HLP", nama:"Pangkalan TNI AU Halim Perdanakusuma (LANUD HLP)",                   deskripsi:"Pangkalan udara tipe A pendukung operasi penerbangan TNI Angkatan Udara.", telepon:"021-8093027", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"28/07/2026", kode:"UNOR-AU-028", singkatan:"LANUD IWJ", nama:"Pangkalan TNI AU Iswahjudi (LANUD IWJ)",                             deskripsi:"Pangkalan udara tipe A home base skadron tempur TNI Angkatan Udara.", telepon:"021-8093028", statusPersonil:"Prajurit", angkatan:"TNI-AU" },
  { tgl:"03/08/2026", kode:"UNOR-AU-029", singkatan:"AAU", nama:"Akademi Angkatan Udara (AAU)",                                       deskripsi:"Lembaga pendidikan pembentukan perwira TNI Angkatan Udara di Yogyakarta.", telepon:"021-8093029", statusPersonil:"Prajurit", angkatan:"TNI-AU" },

  { tgl:"03/08/2026", kode:"UNOR-PL-030", singkatan:"MABES POLRI", nama:"Markas Besar Kepolisian Negara RI (MABES POLRI)",                    deskripsi:"Markas pembinaan dan pengendalian organisasi Kepolisian Negara Republik Indonesia.", telepon:"021-7218030", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"03/08/2026", kode:"UNOR-PL-031", singkatan:"SSDM POLRI", nama:"Staf Sumber Daya Manusia Polri (SSDM POLRI)",                        deskripsi:"Pembina fungsi sumber daya manusia dan administrasi personel Polri.", telepon:"021-7218031", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"03/08/2026", kode:"UNOR-PL-032", singkatan:"POLDA METRO JAYA", nama:"Kepolisian Daerah Metro Jaya (POLDA METRO JAYA)",                    deskripsi:"Satuan kewilayahan Polri untuk wilayah DKI Jakarta dan sekitarnya.", telepon:"021-7218032", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"07/08/2026", kode:"UNOR-PL-033", singkatan:"POLDA JABAR", nama:"Kepolisian Daerah Jawa Barat (POLDA JABAR)",                         deskripsi:"Satuan kewilayahan Polri untuk wilayah Provinsi Jawa Barat.", telepon:"021-7218033", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"07/08/2026", kode:"UNOR-PL-034", singkatan:"POLDA JATIM", nama:"Kepolisian Daerah Jawa Timur (POLDA JATIM)",                         deskripsi:"Satuan kewilayahan Polri untuk wilayah Provinsi Jawa Timur.", telepon:"021-7218034", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"07/08/2026", kode:"UNOR-PL-035", singkatan:"POLDA SUMUT", nama:"Kepolisian Daerah Sumatera Utara (POLDA SUMUT)",                     deskripsi:"Satuan kewilayahan Polri untuk wilayah Provinsi Sumatera Utara.", telepon:"021-7218035", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"07/08/2026", kode:"UNOR-PL-036", singkatan:"KORBRIMOB POLRI", nama:"Korps Brigade Mobil Polri (KORBRIMOB POLRI)",                        deskripsi:"Satuan pelaksana utama Polri untuk penanganan gangguan keamanan berkadar tinggi.", telepon:"021-7218036", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"12/08/2026", kode:"UNOR-PL-037", singkatan:"AKPOL", nama:"Akademi Kepolisian (AKPOL)",                                         deskripsi:"Lembaga pendidikan pembentukan perwira Kepolisian Negara Republik Indonesia.", telepon:"021-7218037", statusPersonil:"Prajurit", angkatan:"POLRI" },
  { tgl:"12/08/2026", kode:"UNOR-PL-038", singkatan:"LEMDIKLAT POLRI", nama:"Lembaga Pendidikan dan Pelatihan Polri (LEMDIKLAT POLRI)",           deskripsi:"Penyelenggara pendidikan dan pelatihan personel Kepolisian Negara Republik Indonesia.", telepon:"021-7218038", statusPersonil:"Prajurit", angkatan:"POLRI" },

  { tgl:"12/08/2026", kode:"UNOR-KH-039", singkatan:"SETJEN KEMHAN", nama:"Sekretariat Jenderal Kementerian Pertahanan (SETJEN KEMHAN)",        deskripsi:"Unsur pembantu pimpinan pengoordinasi pelaksanaan tugas Kementerian Pertahanan.", telepon:"021-3840039", statusPersonil:"PNS", angkatan:"KEMHAN" },
  { tgl:"12/08/2026", kode:"UNOR-KH-040", singkatan:"ITJEN KEMHAN", nama:"Inspektorat Jenderal Kementerian Pertahanan (ITJEN KEMHAN)",         deskripsi:"Unsur pengawasan internal atas pelaksanaan tugas Kementerian Pertahanan.", telepon:"021-3840040", statusPersonil:"PNS", angkatan:"KEMHAN" },
  { tgl:"12/08/2026", kode:"UNOR-KH-041", singkatan:"DITJEN KUATHAN", nama:"Direktorat Jenderal Kekuatan Pertahanan (DITJEN KUATHAN)",           deskripsi:"Perumus kebijakan pembinaan kekuatan pertahanan negara.", telepon:"021-3840041", statusPersonil:"PNS", angkatan:"KEMHAN" },
  { tgl:"18/08/2026", kode:"UNOR-KH-042", singkatan:"DITJEN POTHAN", nama:"Direktorat Jenderal Potensi Pertahanan (DITJEN POTHAN)",             deskripsi:"Perumus kebijakan pembinaan potensi dan sumber daya pertahanan negara.", telepon:"021-3840042", statusPersonil:"PNS", angkatan:"KEMHAN" },
  { tgl:"18/08/2026", kode:"UNOR-KH-043", singkatan:"BADIKLAT KEMHAN", nama:"Badan Pendidikan dan Pelatihan Kemhan (BADIKLAT KEMHAN)",            deskripsi:"Penyelenggara pendidikan dan pelatihan pegawai Kementerian Pertahanan.", telepon:"021-3840043", statusPersonil:"PNS", angkatan:"KEMHAN" },

  { tgl:"18/08/2026", kode:"UNOR-TN-044", singkatan:"MABES TNI", nama:"Markas Besar Tentara Nasional Indonesia (MABES TNI)",                deskripsi:"Markas Komando pembinaan dan penggunaan kekuatan TNI tiga matra.", telepon:"021-8470044", statusPersonil:"Prajurit", angkatan:"" },
  { tgl:"18/08/2026", kode:"UNOR-TN-045", singkatan:"PUSPOM TNI", nama:"Pusat Polisi Militer TNI (PUSPOM TNI)",                              deskripsi:"Badan pelaksana pusat fungsi kepolisian militer di lingkungan TNI.", telepon:"021-8470045", statusPersonil:"Prajurit", angkatan:"" }
];

/* ---------------------------------------------------------------------------
   23C. SUB MODUL STATUS PESERTA & BATAS USIA PENSIUN
   Dua daftar referensi sederhana di bawah Pengelolaan Referensi Data
   Kepesertaan. Bentuk keduanya sama: satu baris = satu nilai referensi, dengan
   `tgl` (dd/mm/yyyy, ditampilkan panjang seperti layar UNOR), `oleh` sebagai
   jejak pembuatnya, dan `keterangan` yang hanya muncul di modal Detail.
   --------------------------------------------------------------------------- */
const DATA_STATUS_PESERTA = [
  { tgl:"04/07/2026", status:"Aktif",                                    oleh:"Lojita — R. Prasetyo",
    keterangan:"Peserta masih berdinas aktif dan iuran preminya dipotong dari gaji setiap bulan." },
  { tgl:"04/07/2026", status:"Pensiun",                                  oleh:"Lojita — R. Prasetyo",
    keterangan:"Peserta sudah menerima Skep pensiun dan masuk pembayaran dapem." },
  { tgl:"04/07/2026", status:"Meninggal Aktif",                          oleh:"Lojita — R. Prasetyo",
    keterangan:"Peserta meninggal dunia saat masih berdinas aktif; hak ahli waris diproses lewat klaim." },
  { tgl:"12/07/2026", status:"Meninggal Pensiun",                        oleh:"Lojita — S. Wijayanti",
    keterangan:"Peserta meninggal dunia setelah berstatus pensiun; pembayaran dapem dihentikan." },
  { tgl:"12/07/2026", status:"Desersi",                                  oleh:"Lojita — S. Wijayanti",
    keterangan:"Peserta dinyatakan desersi berdasarkan keputusan satuan; kepesertaan ditangguhkan." },
  { tgl:"25/07/2026", status:"Pemberhentian Tidak Dengan Hormat (PTDH)", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Peserta diberhentikan tidak dengan hormat; hak manfaat mengikuti ketentuan yang berlaku." },
  { tgl:"08/08/2026", status:"Alih Status",                              oleh:"Lojita — A. Nurcahyo",
    keterangan:"Peserta pindah kepesertaan dari atau ke penyelenggara jaminan sosial lain." },
  { tgl:"08/08/2026", status:"Cuti di Luar Tanggungan Negara",           oleh:"Lojita — A. Nurcahyo",
    keterangan:"Peserta cuti di luar tanggungan negara; iuran premi dihentikan sementara." }
];

/* Pilihan Angkatan & Pangkat/Golongan pada form Tambah Batas Usia Pensiun.
   Pangkat/Golongan mengikuti Angkatan yang dipilih: pangkat militer/Polri
   untuk TNI dan POLRI, golongan ruang untuk PNS (daftar yang sama dengan
   ALIH_STATUS_GOL). Urutan dari yang terendah. */
const BUP_ANGKATAN = ["TNI-AD", "TNI-AL", "TNI-AU", "POLRI", "PNS"];
const BUP_GOLONGAN = {
  "TNI-AD": ["PRADA", "PRATU", "PRAKA", "KOPDA", "KOPTU", "KOPKA",
             "SERDA", "SERTU", "SERKA", "SERMA", "PELDA", "PELTU",
             "LETDA", "LETTU", "KAPTEN", "MAYOR", "LETKOL", "KOLONEL",
             "BRIGJEN", "MAYJEN", "LETJEN", "JENDERAL"],
  "TNI-AL": ["KLD", "KLS", "KLK", "KOPDA", "KOPTU", "KOPKA",
             "SERDA", "SERTU", "SERKA", "SERMA", "PELDA", "PELTU",
             "LETDA", "LETTU", "KAPTEN", "MAYOR", "LETKOL", "KOLONEL",
             "LAKSMA", "LAKSDA", "LAKSDYA", "LAKSAMANA"],
  "TNI-AU": ["PRADA", "PRATU", "PRAKA", "KOPDA", "KOPTU", "KOPKA",
             "SERDA", "SERTU", "SERKA", "SERMA", "PELDA", "PELTU",
             "LETDA", "LETTU", "KAPTEN", "MAYOR", "LETKOL", "KOLONEL",
             "MARSMA", "MARSDA", "MARSDYA", "MARSEKAL"],
  "POLRI":  ["BHARADA", "BHARATU", "BHARAKA", "ABRIPDA", "ABRIPTU", "ABRIP",
             "BRIPDA", "BRIPTU", "BRIGPOL", "BRIPKA", "AIPDA", "AIPTU",
             "IPDA", "IPTU", "AKP", "KOMPOL", "AKBP", "KOMBES POL",
             "BRIGJEN POL", "IRJEN POL", "KOMJEN POL", "JENDERAL POL"],
  "PNS":    ALIH_STATUS_GOL
};

/* Satu baris = batas usia pensiun untuk satu Pangkat/Golongan pada satu
   Angkatan; kombinasi `angkatan` + `golongan` unik. `bup` = "<n> Tahun". */
const DATA_BUP = [
  { tgl:"04/07/2026", angkatan:"TNI-AD", golongan:"SERMA",      bup:"53 Tahun", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Dasar: UU No. 34 Tahun 2004 tentang Tentara Nasional Indonesia." },
  { tgl:"04/07/2026", angkatan:"TNI-AD", golongan:"KOLONEL",    bup:"58 Tahun", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Dasar: UU No. 34 Tahun 2004 tentang Tentara Nasional Indonesia." },
  { tgl:"04/07/2026", angkatan:"POLRI",  golongan:"BRIPKA",     bup:"58 Tahun", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Dasar: UU No. 2 Tahun 2002 tentang Kepolisian Negara Republik Indonesia." },
  { tgl:"18/07/2026", angkatan:"POLRI",  golongan:"KOMBES POL", bup:"60 Tahun", oleh:"Lojita — R. Prasetyo",
    keterangan:"Dasar: UU No. 2 Tahun 2002; perwira berkeahlian khusus atas persetujuan Kapolri." },
  { tgl:"18/07/2026", angkatan:"PNS",    golongan:"GOL.III/A",  bup:"58 Tahun", oleh:"Lojita — R. Prasetyo",
    keterangan:"Dasar: UU No. 20 Tahun 2023 tentang Aparatur Sipil Negara (jabatan administrasi)." },
  { tgl:"21/07/2026", angkatan:"TNI-AL", golongan:"KOPKA",      bup:"53 Tahun", oleh:"Lojita — S. Wijayanti",
    keterangan:"Dasar: UU No. 34 Tahun 2004 tentang Tentara Nasional Indonesia." },
  { tgl:"21/07/2026", angkatan:"TNI-AU", golongan:"MAYOR",      bup:"58 Tahun", oleh:"Lojita — S. Wijayanti",
    keterangan:"Dasar: UU No. 34 Tahun 2004 tentang Tentara Nasional Indonesia." },
  { tgl:"03/08/2026", angkatan:"PNS",    golongan:"GOL.IV/A",   bup:"60 Tahun", oleh:"Lojita — S. Wijayanti",
    keterangan:"Dasar: UU No. 20 Tahun 2023 tentang Aparatur Sipil Negara (jabatan fungsional madya)." },
  { tgl:"03/08/2026", angkatan:"PNS",    golongan:"GOL.IV/E",   bup:"60 Tahun", oleh:"Lojita — S. Wijayanti",
    keterangan:"Dasar: UU No. 20 Tahun 2023 tentang Aparatur Sipil Negara (jabatan pimpinan tinggi)." }
];

/* ---------------------------------------------------------------------------
   23D. SUB MODUL SATUAN KERJA & DAERAH
   Dua daftar referensi yang bisa ditambah lewat dua mekanisme: Satuan (form)
   atau Kolektif (unggah template Excel). `mekanisme` mencatat jalur yang
   dipakai dan menjadi filter "Mekanisme Tambah Referensi" di layar.
   `tgl` = Tanggal Buat (dd/mm/yyyy), diisi sistem saat entri disimpan.
   --------------------------------------------------------------------------- */

/* Satuan Kerja: `tgl` = Tanggal Buat (dd/mm/yyyy, diisi sistem saat entri
   disimpan), `alamat` = alamat satuan. `unor` = nama pada DATA_UNOR dan
   `kppn` = kode KPPN pada DATA_REFERENSI (jenis "KPPN") hanya ada pada data
   lama — form Tambah Satuan Kerja tidak merekamnya, jadi entri baru kosong.
   `kode` unik. Form Tambah mekanisme Satuan juga merekam `kodeUker`,
   `telepon`, `kantorCabang` (SATKER_KANTOR_CABANG), `kelurahan`, dan
   `kodePos`; Deskripsi Kesatuan disimpan pada `keterangan`. */
/* Pilihan "Kantor Cabang" pada form Tambah Satuan Kerja — kode + nama
   kantor cabang ASABRI. */
const SATKER_KANTOR_CABANG = [
  "1000 - KANTOR PUSAT",      "1100 - KANCAB MEDAN",          "1200 - KANCAB PALEMBANG",
  "1300 - KANCAB BANDUNG",    "1400 - KANCAB SEMARANG",       "1500 - KANCAB SURABAYA",
  "1600 - KANCAB BALIKPAPAN", "1700 - KANCAB MAKASSAR",       "1800 - KANCAB JAYAPURA",
  "1900 - KANCAB DENPASAR",   "2000 - KANCAB UTAMA JAKARTA",  "2100 - KANCAB AMBON",
  "2200 - KANCAB BANDA ACEH", "2300 - KANCAB PONTIANAK",      "1101 - KANCAB PEKANBARU",
  "1102 - KANCAB BATAM",      "1103 - KANCAB PADANG",         "1201 - KANCAB LAMPUNG"
];

const DATA_SATUAN_KERJA = [
  { tgl:"04/07/2026", kodeUker:"UKER-0401", kode:"0401", nama:"KOREM 084/BHASKARA JAYA",         alamat:"Jl. Hayam Wuruk No. 2, Sawunggaling, Wonokromo, Kota Surabaya",
    unor:"Komando Daerah Militer V/Brawijaya (KODAM V/BRW)",            kppn:"084", telepon:"031-5678001", kantorCabang:"1500 - KANCAB SURABAYA", kelurahan:"", kodePos:"60242", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo",
    keterangan:"Komando resor militer wilayah Surabaya dan Madura." },
  { tgl:"04/07/2026", kodeUker:"UKER-0412", kode:"0412", nama:"KODIM 0827/SUMENEP",              alamat:"Jl. Trunojoyo No. 110, Kolor, Kabupaten Sumenep",
    unor:"Komando Daerah Militer V/Brawijaya (KODAM V/BRW)",            kppn:"084", telepon:"0328-662002", kantorCabang:"1500 - KANCAB SURABAYA", kelurahan:"", kodePos:"69417", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo",
    keterangan:"Komando distrik militer di bawah KOREM 084/BHASKARA JAYA." },
  { tgl:"12/07/2026", kodeUker:"UKER-0415", kode:"0415", nama:"KODIM 0829/BANGKALAN",            alamat:"Jl. Soekarno Hatta No. 1, Mlajah, Kabupaten Bangkalan",
    unor:"Komando Daerah Militer V/Brawijaya (KODAM V/BRW)",            kppn:"084", telepon:"031-3095003", kantorCabang:"1500 - KANCAB SURABAYA", kelurahan:"", kodePos:"69116", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti",
    keterangan:"Pemekaran Kodim sesuai Perkasad Nomor 12/IV/2026." },
  { tgl:"12/07/2026", kodeUker:"UKER-0655", kode:"0655", nama:"POLRES SIDOARJO",                 alamat:"Jl. Kombes Pol. M. Duryat No. 1, Kabupaten Sidoarjo",
    unor:"Kepolisian Daerah Jawa Timur (POLDA JATIM)",                  kppn:"084", telepon:"031-8921004", kantorCabang:"1500 - KANCAB SURABAYA", kelurahan:"", kodePos:"61212", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti",
    keterangan:"Kepolisian resor wilayah Kabupaten Sidoarjo." },
  { tgl:"21/07/2026", kodeUker:"UKER-0920", kode:"0920", nama:"SKADRON UDARA 3 LANUD ISWAHJUDI", alamat:"Lanud Iswahjudi, Maospati, Kabupaten Magetan",
    unor:"Pangkalan TNI AU Iswahjudi (LANUD IWJ)",                      kppn:"084", telepon:"0351-868005", kantorCabang:"1500 - KANCAB SURABAYA", kelurahan:"", kodePos:"63392", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo",
    keterangan:"Satuan skadron tempur yang berpangkalan di Lanud Iswahjudi." },
  { tgl:"21/07/2026", kodeUker:"UKER-0501", kode:"0501", nama:"KODIM 0501/JAKARTA PUSAT",        alamat:"Jl. Kramat Raya No. 150, Senen, Jakarta Pusat",
    unor:"Komando Daerah Militer Jayakarta (KODAM JAYA)",               kppn:"019", telepon:"021-3904006", kantorCabang:"2000 - KANCAB UTAMA JAKARTA", kelurahan:"", kodePos:"10450", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Komando distrik militer wilayah Jakarta Pusat." },
  { tgl:"28/07/2026", kodeUker:"UKER-0620", kode:"0620", nama:"POLRES METRO JAKARTA PUSAT",      alamat:"Jl. Kramat Raya No. 61, Senen, Jakarta Pusat",
    unor:"Kepolisian Daerah Metro Jaya (POLDA METRO JAYA)",             kppn:"019", telepon:"021-3904007", kantorCabang:"2000 - KANCAB UTAMA JAKARTA", kelurahan:"", kodePos:"10450", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Kepolisian resor metropolitan wilayah Jakarta Pusat." },
  { tgl:"28/07/2026", kodeUker:"UKER-0801", kode:"0801", nama:"BIRO KEUANGAN SETJEN KEMHAN",     alamat:"Jl. Medan Merdeka Barat No. 13-14, Gambir, Jakarta Pusat",
    unor:"Sekretariat Jenderal Kementerian Pertahanan (SETJEN KEMHAN)", kppn:"019", telepon:"021-3904008", kantorCabang:"2000 - KANCAB UTAMA JAKARTA", kelurahan:"", kodePos:"10450", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo",
    keterangan:"Biro pengelola keuangan di lingkungan Sekretariat Jenderal Kemhan." },
  { tgl:"18/08/2026", kodeUker:"UKER-0618", kode:"0618", nama:"KODIM 0618/KOTA BANDUNG",         alamat:"Jl. Manado No. 4, Cihapit, Bandung Wetan, Kota Bandung",
    unor:"Komando Daerah Militer III/Siliwangi (KODAM III/SLW)",        kppn:"137", telepon:"022-4231009", kantorCabang:"1300 - KANCAB BANDUNG", kelurahan:"", kodePos:"40115", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti",
    keterangan:"Komando distrik militer wilayah Kota Bandung." },
  { tgl:"18/08/2026", kodeUker:"UKER-0633", kode:"0633", nama:"POLRESTABES BANDUNG",             alamat:"Jl. Merdeka No. 18-20, Babakan Ciamis, Kota Bandung",
    unor:"Kepolisian Daerah Jawa Barat (POLDA JABAR)",                  kppn:"137", telepon:"022-4231010", kantorCabang:"1300 - KANCAB BANDUNG", kelurahan:"", kodePos:"40115", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti",
    keterangan:"Kepolisian resor kota besar wilayah Bandung." }
];

/* Isi berkas contoh yang "terbaca" saat Tambah Satuan Kerja mekanisme
   Kolektif. Kodenya belum terdaftar, jadi unggahan pertama masuk seluruhnya;
   unggahan ulang dilewati karena kodenya sudah ada. `templateFile` = berkas
   yang diunduh tombol "⤓ Download Template Satuan Kerja" (ada di folder ini). */
const SATUAN_KERJA_KOLEKTIF_CONTOH = {
  templateFile: "template-satuan-kerja.xlsx",
  namaBerkas:   "satuan_kerja_kolektif_2026.xlsx",
  rows: [
    { kode:"0421", nama:"KODIM 0833/KOTA MALANG", alamat:"Jl. Kahuripan No. 12, Klojen, Kota Malang" },
    { kode:"0422", nama:"KODIM 0818/MALANG-BATU", alamat:"Jl. Panglima Sudirman No. 1, Kota Batu" },
    { kode:"0634", nama:"POLRES CIMAHI",          alamat:"Jl. Jenderal Amir Machmud No. 333, Kota Cimahi" }
  ]
};

/* Daerah: kode bergaya BPS — provinsi "35", kota "35.78", kecamatan
   "35.78.09", kelurahan "35.78.09.1001". `induk` = kode daerah induknya
   (kosong untuk Provinsi). Rantainya Provinsi → Kota → Kecamatan →
   Kelurahan (lihat DAERAH_INDUK), dan kode semua tingkat wajib diisi. */
const DAERAH_TINGKAT = ["Provinsi", "Kota", "Kecamatan", "Kelurahan"];
const DAERAH_INDUK   = { "Kota":"Provinsi", "Kecamatan":"Kota", "Kelurahan":"Kecamatan" };

const DATA_DAERAH = [
  { kode:"31",            nama:"DKI JAKARTA",          tingkat:"Provinsi",  induk:"",      tgl:"04/07/2026", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo" },
  { kode:"32",            nama:"JAWA BARAT",           tingkat:"Provinsi",  induk:"",      tgl:"04/07/2026", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo" },
  { kode:"33",            nama:"JAWA TENGAH",          tingkat:"Provinsi",  induk:"",      tgl:"04/07/2026", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo" },
  { kode:"35",            nama:"JAWA TIMUR",           tingkat:"Provinsi",  induk:"",      tgl:"04/07/2026", mekanisme:"Satuan", oleh:"Lojita — R. Prasetyo" },

  { kode:"31.71",         nama:"KOTA JAKARTA PUSAT",   tingkat:"Kota",      induk:"31",    tgl:"12/07/2026", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti" },
  { kode:"32.73",         nama:"KOTA BANDUNG",         tingkat:"Kota",      induk:"32",    tgl:"12/07/2026", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti" },
  { kode:"33.74",         nama:"KOTA SEMARANG",        tingkat:"Kota",      induk:"33",    tgl:"12/07/2026", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti" },
  { kode:"35.15",         nama:"KABUPATEN SIDOARJO",   tingkat:"Kota",      induk:"35",    tgl:"12/07/2026", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti" },
  { kode:"35.78",         nama:"KOTA SURABAYA",        tingkat:"Kota",      induk:"35",    tgl:"12/07/2026", mekanisme:"Satuan", oleh:"Lojita — S. Wijayanti" },

  { kode:"31.71.01",      nama:"KEC. GAMBIR",          tingkat:"Kecamatan", induk:"31.71", tgl:"21/07/2026", mekanisme:"Satuan", oleh:"Lojita — A. Nurcahyo" },
  { kode:"32.73.27",      nama:"KEC. GEDEBAGE",        tingkat:"Kecamatan", induk:"32.73", tgl:"28/07/2026", mekanisme:"Satuan", oleh:"Lojita — A. Nurcahyo" },
  { kode:"33.74.01",      nama:"KEC. SEMARANG TENGAH", tingkat:"Kecamatan", induk:"33.74", tgl:"21/07/2026", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo" },
  { kode:"35.15.01",      nama:"KEC. SIDOARJO",        tingkat:"Kecamatan", induk:"35.15", tgl:"21/07/2026", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo" },
  { kode:"35.78.09",      nama:"KEC. SUKOMANUNGGAL",   tingkat:"Kecamatan", induk:"35.78", tgl:"21/07/2026", mekanisme:"Satuan", oleh:"Lojita — A. Nurcahyo" },

  { kode:"31.71.01.1001", nama:"KEL. GAMBIR",          tingkat:"Kelurahan", induk:"31.71.01", tgl:"18/08/2026", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo" },
  { kode:"35.15.01.1001", nama:"KEL. SIDOKARE",        tingkat:"Kelurahan", induk:"35.15.01", tgl:"18/08/2026", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo" },
  { kode:"35.78.09.1001", nama:"KEL. SUKOMANUNGGAL",   tingkat:"Kelurahan", induk:"35.78.09", tgl:"18/08/2026", mekanisme:"Kolektif", oleh:"Lojita — A. Nurcahyo" }
];

/* Tambah Daerah mekanisme Kolektif, per tingkat:
     templateFile — berkas yang diunduh tombol "⤓ Download Template Excel"
     kolom        — susunan kolom di template tersebut (ditampilkan di form)
     namaBerkas / rows — isi berkas contoh yang "terbaca" saat unggah.
   Semua induknya ada di DATA_DAERAH dan semua kodenya belum terdaftar, jadi
   unggahan pertama selalu masuk seluruhnya; unggahan ulang akan dilewati
   karena kodenya sudah ada. */
const DAERAH_KOLEKTIF_CONTOH = {
  Provinsi: { templateFile:"template-daerah-provinsi.xlsx", kolom:["Kode Provinsi", "Nama Provinsi"],
    namaBerkas:"daerah_kolektif_provinsi_2026.xlsx", rows:[
    { kode:"34", nama:"DI YOGYAKARTA", induk:"" },
    { kode:"36", nama:"BANTEN",        induk:"" }
  ] },
  Kota: { templateFile:"template-daerah-kota.xlsx", kolom:["Kode Kota", "Nama Provinsi", "Nama Kota"],
    namaBerkas:"daerah_kolektif_kota_2026.xlsx", rows:[
    { kode:"32.75", nama:"KOTA BEKASI",    induk:"32" },
    { kode:"33.72", nama:"KOTA SURAKARTA", induk:"33" },
    { kode:"35.73", nama:"KOTA MALANG",    induk:"35" }
  ] },
  Kecamatan: { templateFile:"template-daerah-kecamatan.xlsx", kolom:["Kode Kecamatan", "Nama Kota", "Nama Kecamatan"],
    namaBerkas:"daerah_kolektif_kecamatan_2026.xlsx", rows:[
    { kode:"31.71.02", nama:"KEC. SAWAH BESAR",    induk:"31.71" },
    { kode:"33.74.02", nama:"KEC. SEMARANG UTARA", induk:"33.74" },
    { kode:"35.78.13", nama:"KEC. BENOWO",         induk:"35.78" }
  ] },
  Kelurahan: { templateFile:"template-daerah-kelurahan.xlsx", kolom:["Kode Kelurahan", "Nama Kecamatan", "Nama Kelurahan"],
    namaBerkas:"daerah_kolektif_kelurahan_2026.xlsx", rows:[
    { kode:"32.73.27.1001", nama:"KEL. CISARANTEN KIDUL", induk:"32.73.27" },
    { kode:"35.15.01.1002", nama:"KEL. PUCANG",           induk:"35.15.01" },
    { kode:"35.78.09.1002", nama:"KEL. SONOKWIJENAN",     induk:"35.78.09" }
  ] }
};

/* ---------------------------------------------------------------------------
   24. PEMULIHAN DATA PESERTA
   Permohonan penambahan data peserta yang Nomor Kartu Peserta ASABRI (KPA)-nya
   sudah terbit namun data kepesertaannya belum tersedia di YANDU — sisa migrasi
   dari aplikasi Yandu lama. `rekomendasi` adalah data peserta mirip yang
   ditawarkan sistem sebagai bahan verifikasi sebelum data ditambahkan.
   sumber rekomendasi: "Belum Termigrasi" | "Data Terhapus" | "Arsip Yandu Lama"
   status:   "Tertunda" | "Disetujui" | "Ditolak" — pengajuan masuk sebagai
   "Tertunda" lalu diputuskan di layar Approval Pemulihan Data Peserta.
   tindakan: "" | "Restore Data" | "Input Data Baru" (peninggalan data contoh)
   tmt / noSkep / tglSkep / pangkatAwal : data pengangkatan yang tampil di
   kolom tabel daftar permohonan; `pangkat` sendiri berisi pangkat terakhir.
   --------------------------------------------------------------------------- */
const DATA_SPP = [
  /* --- Data uji tambahan: 17 pengajuan lintas status, angkatan, dan Kantor
     Cabang. `kesatuan` sengaja memakai nama pada DATA_SATUAN_KERJA dan
     `cabang` mengikuti SPP_KANCAB_LOKASI, supaya cocok dengan hasil pencarian
     UKER dan autofill Kancab ASABRI di form Tambah. --- */
  { no:"SPP-2026-00134", tgl:"18/09/2026", kpa:"LA940436", nama:"Wahyu Nugroho", nrp:"199404282015031002",
    nik:"3578142804940005", tglLahir:"28/04/1994", pangkat:"SERSAN DUA", kesatuan:"KOREM 084/BHASKARA JAYA",
    tmt:"01/03/2015", noSkep:"KEP/1180/III/2015", tglSkep:"12/02/2015", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"SURABAYA",
    jk:"Laki-laki", statusKawin:"BELUM MENIKAH", npwp:"", alamat:"Jl. Hayam Wuruk No. 18", rt:"03", rw:"05",
    kelurahan:"Sawunggaling, Wonokromo, Kota Surabaya", kodepos:"60242", telp:"", email:"wahyu.nugroho@mail.com", hp:"081234550134",
    cabang:"KC Surabaya", pengaju:"Officer KC — D. Ramadhan", noRequest:"REQ-2026-01024",
    dokumen:[], tanpaDokumen:true,
    status:"Tertunda", tindakan:"", catatan:"Peserta belum dapat melampirkan berkas; menunggu salinan dari kesatuan.",
    rekomendasi:[] },

  { no:"SPP-2026-00133", tgl:"15/09/2026", kpa:"AU710262", nama:"Bayu Anggara", nrp:"199007152011011006",
    nik:"3520151507900003", tglLahir:"15/07/1990", pangkat:"SERSAN SATU", kesatuan:"SKADRON UDARA 3 LANUD ISWAHJUDI",
    tmt:"01/01/2011", noSkep:"KEP/402/I/2011", tglSkep:"10/12/2010", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AU", statusPersonil:"Prajurit", unor:"TNI AU", tempatLahir:"MAGETAN",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"74.221.908.3-621.000", alamat:"Jl. Raya Maospati No. 41", rt:"02", rw:"04",
    kelurahan:"Maospati, Maospati, Kabupaten Magetan", kodepos:"63392", telp:"0351778120", email:"bayu.anggara@mail.com", hp:"081234550133",
    cabang:"KC Madiun", pengaju:"Officer KC — T. Wibisono", noRequest:"REQ-2026-01011",
    dokumen:["Surat Permohonan KC Madiun.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[] },

  { no:"SPP-2026-00132", tgl:"11/09/2026", kpa:"PB910544", nama:"Hesti Puspitasari", nrp:"198512032007012004",
    nik:"3515114312850006", tglLahir:"03/12/1985", pangkat:"BRIGADIR POLISI KEPALA", kesatuan:"POLRES SIDOARJO",
    tmt:"01/01/2007", noSkep:"KEP/233/I/2007", tglSkep:"18/12/2006", pangkatAwal:"BHARADA",
    angkatan:"POLRI", statusPersonil:"Prajurit", unor:"POLRI", tempatLahir:"SIDOARJO",
    jk:"Perempuan", statusKawin:"MENIKAH", npwp:"68.410.337.2-603.000", alamat:"Jl. Kombes Pol. M. Duryat No. 27", rt:"01", rw:"08",
    kelurahan:"Sidokumpul, Sidoarjo, Kabupaten Sidoarjo", kodepos:"61212", telp:"0318921345", email:"hesti.puspitasari@mail.com", hp:"081234550132",
    bintangJasa:"Satyalancana Kesetiaan VIII Tahun",
    cabang:"KC Surabaya", pengaju:"Officer KC — D. Ramadhan", noRequest:"REQ-2026-00998",
    dokumen:["Surat Permohonan KC Surabaya.pdf", "Fotokopi KPA.pdf", "KTP & KK.pdf", "Surat Nikah / KPI.pdf"],
    keluarga:[
      { hubungan:"Suami", nama:"RIYADI SUSANTO", nik:"3515110206830004", tempatLahir:"SIDOARJO", tglLahir:"1983-06-02", jk:"Laki-laki" },
      { hubungan:"Anak",  nama:"NAYLA PUTRI SUSANTO", nik:"3515114509120002", tempatLahir:"SIDOARJO", tglLahir:"2012-09-05", jk:"Perempuan" }
    ],
    riwayatPangkat:[
      { pangkat:"BHARADA", tmt:"01/01/2007", noSkep:"KEP/233/I/2007", tglSkep:"18/12/2006" },
      { pangkat:"BRIGADIR POLISI", tmt:"01/07/2014", noSkep:"KEP/1471/VII/2014", tglSkep:"20/06/2014" },
      { pangkat:"BRIGADIR POLISI KEPALA", tmt:"01/01/2022", noSkep:"KEP/188/I/2022", tglSkep:"15/12/2021" }
    ],
    status:"Disetujui", tindakan:"Restore Data",
    catatan:"Disetujui — data peserta aktif kembali dan cocok dengan arsip kepolisian.",
    rekomendasi:[
      { nama:"HESTI PUSPITASARI", nrp:"198512032007012004", kpa:"PB910544", tglLahir:"03/12/1985",
        satker:"POLRES SIDOARJO", sumber:"Data Terhapus", skor:98 }
    ] },

  { no:"SPP-2026-00131", tgl:"08/09/2026", kpa:"KH430591", nama:"Dwi Hartono", nrp:"197708222005011008",
    nik:"3171062208770007", tglLahir:"22/08/1977", pangkat:"PENATA MUDA TINGKAT I", kesatuan:"BIRO KEUANGAN SETJEN KEMHAN",
    tmt:"01/01/2005", noSkep:"KEP/119/I/2005", tglSkep:"20/12/2004", pangkatAwal:"GOL.II/A",
    angkatan:"KEMHAN", statusPersonil:"PNS", unor:"KEMHAN", tempatLahir:"JAKARTA",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"55.207.813.4-019.000", alamat:"Jl. Medan Merdeka Barat No. 9", rt:"04", rw:"02",
    kelurahan:"Gambir, Gambir, Jakarta Pusat", kodepos:"10110", telp:"0213840123", email:"dwi.hartono@mail.com", hp:"081234550131",
    cabang:"KC Jakarta Pusat", pengaju:"Officer KC — R. Handoko", noRequest:"REQ-2026-00985",
    dokumen:["Surat Permohonan KC Jakarta Pusat.pdf", "Fotokopi KPA.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"SK CPNS dan SK PNS tidak dilampirkan sehingga masa kerja tidak dapat diverifikasi.",
    rekomendasi:[] },

  { no:"SPP-2026-00130", tgl:"04/09/2026", kpa:"LA940327", nama:"Sutrisno Adi", nrp:"196911031991031004",
    nik:"3529120311690001", tglLahir:"03/11/1969", pangkat:"PEMBANTU LETNAN DUA", kesatuan:"KODIM 0827/SUMENEP",
    tmt:"01/03/1991", noSkep:"KEP/1330/III/1991", tglSkep:"14/02/1991", pangkatAwal:"PRAJURIT DUA",
    noSkepPensiun:"KEP/882/X/2025", tglSkepPensiun:"01/12/2025",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"SUMENEP",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"61.338.204.9-608.000", alamat:"Jl. Trunojoyo No. 88", rt:"02", rw:"03",
    kelurahan:"Kolor, Kota Sumenep, Kabupaten Sumenep", kodepos:"69417", telp:"0328662410", email:"sutrisno.adi@mail.com", hp:"081234550130",
    bintangJasa:"Satyalancana Kesetiaan XXIV Tahun",
    cabang:"KC Surabaya", pengaju:"Officer KC — L. Anggraeni", noRequest:"REQ-2026-00971",
    dokumen:["Surat Permohonan KC Surabaya.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf", "KTP & KK.pdf"],
    status:"Disetujui", tindakan:"Restore Data",
    catatan:"Disetujui — data pensiunan ditemukan pada arsip Yandu lama dan diaktifkan kembali.",
    rekomendasi:[
      { nama:"SUTRISNO ADI", nrp:"196911031991031004", kpa:"LA940327", tglLahir:"03/11/1969",
        satker:"KODIM 0827/SUMENEP", sumber:"Arsip Yandu Lama", skor:95 }
    ] },

  { no:"SPP-2026-00129", tgl:"01/09/2026", kpa:"UA121045", nama:"Rendi Saputra", nrp:"199506182017011003",
    nik:"3520151806950004", tglLahir:"18/06/1995", pangkat:"KOPRAL SATU", kesatuan:"SKADRON UDARA 3 LANUD ISWAHJUDI",
    tmt:"01/01/2017", noSkep:"KEP/287/I/2017", tglSkep:"09/12/2016", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AU", statusPersonil:"Prajurit", unor:"TNI AU", tempatLahir:"MADIUN",
    jk:"Laki-laki", statusKawin:"BELUM MENIKAH", npwp:"", alamat:"Jl. Raya Solo No. 12", rt:"05", rw:"01",
    kelurahan:"Maospati, Maospati, Kabupaten Magetan", kodepos:"63392", telp:"", email:"rendi.saputra@mail.com", hp:"081234550129",
    cabang:"KC Madiun", pengaju:"Officer KC — T. Wibisono", noRequest:"REQ-2026-00958",
    dokumen:["Surat Permohonan KC Madiun.pdf", "Fotokopi KPA.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"Nomor KPA tidak sesuai data Spersau — dikembalikan ke Kantor Cabang untuk diperbaiki.",
    rekomendasi:[
      { nama:"RENDI SAPUTRA", nrp:"199506182017011030", kpa:"UA121046", tglLahir:"18/06/1995",
        satker:"LANUD ABDULRACHMAN SALEH", sumber:"Arsip Yandu Lama", skor:58 }
    ] },

  { no:"SPP-2026-00128", tgl:"28/08/2026", kpa:"PL810234", nama:"Ahmad Fauzi", nrp:"198202142004121005",
    nik:"3171061402820003", tglLahir:"14/02/1982", pangkat:"AJUN INSPEKTUR POLISI SATU", kesatuan:"POLRES METRO JAKARTA PUSAT",
    tmt:"01/12/2004", noSkep:"KEP/2044/XII/2004", tglSkep:"19/11/2004", pangkatAwal:"BHARADA",
    angkatan:"POLRI", statusPersonil:"Prajurit", unor:"POLRI", tempatLahir:"JAKARTA",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"49.512.770.6-019.000", alamat:"Jl. Kramat Raya No. 70", rt:"06", rw:"02",
    kelurahan:"Kramat, Senen, Jakarta Pusat", kodepos:"10450", telp:"0213901288", email:"ahmad.fauzi@mail.com", hp:"081234550128",
    cabang:"KC Jakarta Pusat", pengaju:"Officer KC — R. Handoko", noRequest:"REQ-2026-00944",
    dokumen:["Surat Permohonan KC Jakarta Pusat.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"Data peserta dengan NRP yang sama sudah tersedia di YANDU NextGen — pengajuan ganda.",
    rekomendasi:[] },

  { no:"SPP-2026-00127", tgl:"25/08/2026", kpa:"LA940215", nama:"Gunawan Prasetyo", nrp:"197405092000031003",
    nik:"3273120905740002", tglLahir:"09/05/1974", pangkat:"KAPTEN", kesatuan:"KODIM 0618/KOTA BANDUNG",
    tmt:"01/03/2000", noSkep:"KEP/1712/III/2000", tglSkep:"17/02/2000", pangkatAwal:"LETNAN DUA",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"BANDUNG",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"52.884.160.7-137.000", alamat:"Jl. Manado No. 22", rt:"01", rw:"07",
    kelurahan:"Cihapit, Bandung Wetan, Kota Bandung", kodepos:"40114", telp:"0224201567", email:"gunawan.prasetyo@mail.com", hp:"081234550127",
    bintangJasa:"Satyalancana Kesetiaan XVI Tahun",
    cabang:"KC Bandung", pengaju:"Officer KC — F. Kurniawan", noRequest:"REQ-2026-00931",
    dokumen:["Surat Permohonan KC Bandung.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf", "KTP & KK.pdf"],
    keluarga:[
      { hubungan:"Istri", nama:"MELATI ANGGRAENI", nik:"3273126612770003", tempatLahir:"BANDUNG", tglLahir:"1977-12-26", jk:"Perempuan" },
      { hubungan:"Anak",  nama:"FAJAR PRASETYO",   nik:"3273121503050001", tempatLahir:"BANDUNG", tglLahir:"2005-03-15", jk:"Laki-laki" },
      { hubungan:"Anak",  nama:"CITRA PRASETYO",   nik:"3273125808090004", tempatLahir:"BANDUNG", tglLahir:"2009-08-18", jk:"Perempuan" }
    ],
    riwayatPangkat:[
      { pangkat:"LETNAN DUA",  tmt:"01/03/2000", noSkep:"KEP/1712/III/2000", tglSkep:"17/02/2000" },
      { pangkat:"LETNAN SATU", tmt:"01/04/2004", noSkep:"KEP/912/IV/2004",   tglSkep:"21/03/2004" },
      { pangkat:"KAPTEN",      tmt:"01/10/2010", noSkep:"KEP/2260/X/2010",   tglSkep:"18/09/2010" }
    ],
    status:"Disetujui", tindakan:"Input Data Baru",
    catatan:"Disetujui — data peserta diinput baru sesuai SKEP pengangkatan dan dokumen pendukung.",
    rekomendasi:[] },

  { no:"SPP-2026-00126", tgl:"21/08/2026", kpa:"CD050628", nama:"Fitri Handayani", nrp:"198809272014022005",
    nik:"3171066709880002", tglLahir:"27/09/1988", pangkat:"PENATA MUDA", kesatuan:"BIRO KEUANGAN SETJEN KEMHAN",
    tmt:"01/02/2014", noSkep:"KEP/377/II/2014", tglSkep:"16/01/2014", pangkatAwal:"GOL.III/A",
    angkatan:"KEMHAN", statusPersonil:"PNS", unor:"KEMHAN", tempatLahir:"BOGOR",
    jk:"Perempuan", statusKawin:"MENIKAH", npwp:"71.906.542.1-019.000", alamat:"Jl. Merdeka Barat No. 14", rt:"03", rw:"01",
    kelurahan:"Gambir, Gambir, Jakarta Pusat", kodepos:"10110", telp:"0213845690", email:"fitri.handayani@mail.com", hp:"081234550126",
    cabang:"KC Jakarta Pusat", pengaju:"Officer KC — R. Handoko", noRequest:"REQ-2026-00917",
    dokumen:["Surat Permohonan KC Jakarta Pusat.pdf", "Fotokopi KPA.pdf", "SK CPNS & PNS.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[
      { nama:"FITRI HANDAYANI", nrp:"198809272014022005", kpa:"CD050628", tglLahir:"27/09/1988",
        satker:"BIRO KEUANGAN SETJEN KEMHAN", sumber:"Belum Termigrasi", skor:94 },
      { nama:"FITRIA HANDAYANI", nrp:"198809272014022050", kpa:"CD050631", tglLahir:"27/09/1988",
        satker:"BIRO UMUM SETJEN KEMHAN",     sumber:"Arsip Yandu Lama", skor:67 }
    ] },

  { no:"SPP-2026-00125", tgl:"18/08/2026", kpa:"PB910433", nama:"Iwan Kurniawan", nrp:"198011052003121002",
    nik:"3273120511800005", tglLahir:"05/11/1980", pangkat:"AJUN KOMISARIS POLISI", kesatuan:"POLRESTABES BANDUNG",
    tmt:"01/12/2003", noSkep:"KEP/1988/XII/2003", tglSkep:"20/11/2003", pangkatAwal:"INSPEKTUR POLISI DUA",
    angkatan:"POLRI", statusPersonil:"Prajurit", unor:"POLRI", tempatLahir:"CIMAHI",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"58.113.674.2-137.000", alamat:"Jl. Merdeka No. 25", rt:"04", rw:"06",
    kelurahan:"Babakan Ciamis, Sumur Bandung, Kota Bandung", kodepos:"40117", telp:"0224230981", email:"iwan.kurniawan@mail.com", hp:"081234550125",
    cabang:"KC Bandung", pengaju:"Officer KC — F. Kurniawan", noRequest:"REQ-2026-00904",
    dokumen:["Surat Permohonan KC Bandung.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf", "Kartu Keluarga.pdf"],
    keluarga:[
      { hubungan:"Istri", nama:"RIA SEPTIANI", nik:"3273124109840006", tempatLahir:"BANDUNG", tglLahir:"1984-09-01", jk:"Perempuan" },
      { hubungan:"Anak",  nama:"ARKAN KURNIAWAN", nik:"3273121204110003", tempatLahir:"BANDUNG", tglLahir:"2011-04-12", jk:"Laki-laki" }
    ],
    riwayatPangkat:[
      { pangkat:"INSPEKTUR POLISI DUA",  tmt:"01/12/2003", noSkep:"KEP/1988/XII/2003", tglSkep:"20/11/2003" },
      { pangkat:"INSPEKTUR POLISI SATU", tmt:"01/06/2009", noSkep:"KEP/1043/VI/2009",  tglSkep:"19/05/2009" },
      { pangkat:"AJUN KOMISARIS POLISI", tmt:"01/01/2018", noSkep:"KEP/166/I/2018",    tglSkep:"14/12/2017" }
    ],
    status:"Disetujui", tindakan:"Input Data Baru",
    catatan:"Disetujui — tidak ada data serupa, peserta diinput baru sesuai dokumen persyaratan.",
    rekomendasi:[] },

  { no:"SPP-2026-00124", tgl:"14/08/2026", kpa:"AD980821", nama:"Heru Santoso", nrp:"197106181993031007",
    nik:"3526101806710004", tglLahir:"18/06/1971", pangkat:"SERSAN KEPALA", kesatuan:"KODIM 0829/BANGKALAN",
    tmt:"01/03/1993", noSkep:"KEP/1455/III/1993", tglSkep:"15/02/1993", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"BANGKALAN",
    jk:"Laki-laki", statusKawin:"CERAI MATI", npwp:"63.470.219.8-608.000", alamat:"Jl. Soekarno Hatta No. 5", rt:"02", rw:"02",
    kelurahan:"Mlajah, Bangkalan, Kabupaten Bangkalan", kodepos:"69116", telp:"0313095412", email:"heru.santoso@mail.com", hp:"081234550124",
    cabang:"KC Surabaya", pengaju:"Officer KC — L. Anggraeni", noRequest:"REQ-2026-00890",
    dokumen:["Surat Permohonan KC Surabaya.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"Fotokopi KPA dan SKEP tidak dilampirkan — dikembalikan ke Kantor Cabang.",
    rekomendasi:[] },

  { no:"SPP-2026-00123", tgl:"11/08/2026", kpa:"AU710156", nama:"Yusuf Ramadhan", nrp:"198707192009121002",
    nik:"3520151907870002", tglLahir:"19/07/1987", pangkat:"PEMBANTU LETNAN DUA", kesatuan:"SKADRON UDARA 3 LANUD ISWAHJUDI",
    tmt:"01/12/2009", noSkep:"KEP/2311/XII/2009", tglSkep:"18/11/2009", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AU", statusPersonil:"Prajurit", unor:"TNI AU", tempatLahir:"MAGETAN",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"66.728.451.3-621.000", alamat:"Lanud Iswahjudi Blok C No. 7", rt:"01", rw:"05",
    kelurahan:"Maospati, Maospati, Kabupaten Magetan", kodepos:"63392", telp:"0351779004", email:"yusuf.ramadhan@mail.com", hp:"081234550123",
    cabang:"KC Madiun", pengaju:"Officer KC — T. Wibisono", noRequest:"REQ-2026-00876",
    dokumen:["Surat Permohonan KC Madiun.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf", "KTP & KK.pdf"],
    keluarga:[
      { hubungan:"Istri", nama:"ANITA RAHMAWATI", nik:"3520155203900005", tempatLahir:"MADIUN", tglLahir:"1990-03-12", jk:"Perempuan" },
      { hubungan:"Anak",  nama:"ALIF RAMADHAN",   nik:"3520150207160001", tempatLahir:"MAGETAN", tglLahir:"2016-07-02", jk:"Laki-laki" }
    ],
    riwayatPangkat:[
      { pangkat:"PRAJURIT DUA",         tmt:"01/12/2009", noSkep:"KEP/2311/XII/2009", tglSkep:"18/11/2009" },
      { pangkat:"SERSAN DUA",           tmt:"01/04/2013", noSkep:"KEP/744/IV/2013",   tglSkep:"20/03/2013" },
      { pangkat:"PEMBANTU LETNAN DUA",  tmt:"01/10/2023", noSkep:"KEP/2015/X/2023",   tglSkep:"12/09/2023" }
    ],
    status:"Disetujui", tindakan:"Restore Data",
    catatan:"Disetujui — data ditemukan pada arsip belum termigrasi dan cocok dengan dokumen persyaratan.",
    rekomendasi:[
      { nama:"YUSUF RAMADHAN", nrp:"198707192009121002", kpa:"AU710156", tglLahir:"19/07/1987",
        satker:"SKADRON UDARA 3 LANUD ISWAHJUDI", sumber:"Belum Termigrasi", skor:99 }
    ] },

  { no:"SPP-2026-00122", tgl:"07/08/2026", kpa:"UA120933", nama:"Dimas Prakoso", nrp:"199103222012011004",
    nik:"3520152203910006", tglLahir:"22/03/1991", pangkat:"SERSAN KEPALA", kesatuan:"SKADRON UDARA 3 LANUD ISWAHJUDI",
    tmt:"01/01/2012", noSkep:"KEP/311/I/2012", tglSkep:"08/12/2011", pangkatAwal:"PRAJURIT DUA",
    angkatan:"TNI-AU", statusPersonil:"Prajurit", unor:"TNI AU", tempatLahir:"NGAWI",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"70.145.998.2-621.000", alamat:"Jl. Raya Barat No. 96", rt:"03", rw:"02",
    kelurahan:"Maospati, Maospati, Kabupaten Magetan", kodepos:"63392", telp:"", email:"dimas.prakoso@mail.com", hp:"081234550122",
    cabang:"KC Madiun", pengaju:"Officer KC — T. Wibisono", noRequest:"REQ-2026-00863",
    dokumen:["Surat Permohonan KC Madiun.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[] },

  { no:"SPP-2026-00121", tgl:"04/08/2026", kpa:"AD980714", nama:"Slamet Riyadi", nrp:"196410051986031001",
    nik:"3171060510640008", tglLahir:"05/10/1964", pangkat:"PEMBANTU LETNAN SATU", kesatuan:"KODIM 0501/JAKARTA PUSAT",
    tmt:"01/03/1986", noSkep:"KEP/1041/III/1986", tglSkep:"11/02/1986", pangkatAwal:"PRAJURIT DUA",
    noSkepPensiun:"KEP/1520/IX/2022", tglSkepPensiun:"01/11/2022",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"KLATEN",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"44.309.812.5-019.000", alamat:"Jl. Kramat Raya No. 155", rt:"07", rw:"03",
    kelurahan:"Senen, Senen, Jakarta Pusat", kodepos:"10410", telp:"0213907711", email:"slamet.riyadi@mail.com", hp:"081234550121",
    cabang:"KC Jakarta Pusat", pengaju:"Officer KC — R. Handoko", noRequest:"REQ-2026-00849",
    dokumen:["Surat Permohonan KC Jakarta Pusat.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"Tanggal lahir pada KTP berbeda dengan SKEP pensiun — perlu surat keterangan perbaikan data.",
    rekomendasi:[
      { nama:"SLAMET RIYADI", nrp:"196410051986031001", kpa:"AD980714", tglLahir:"05/10/1963",
        satker:"KODIM 0501/JAKARTA PUSAT", sumber:"Arsip Yandu Lama", skor:72 }
    ] },

  { no:"SPP-2026-00120", tgl:"31/07/2026", kpa:"CD050512", nama:"Retno Palupi", nrp:"198203142006042003",
    nik:"3171065403820001", tglLahir:"14/03/1982", pangkat:"PENATA MUDA TINGKAT I", kesatuan:"BIRO KEUANGAN SETJEN KEMHAN",
    tmt:"01/04/2006", noSkep:"KEP/806/IV/2006", tglSkep:"21/03/2006", pangkatAwal:"GOL.III/A",
    angkatan:"KEMHAN", statusPersonil:"PNS", unor:"KEMHAN", tempatLahir:"SEMARANG",
    jk:"Perempuan", statusKawin:"MENIKAH", npwp:"59.622.180.4-019.000", alamat:"Jl. Medan Merdeka Barat No. 13", rt:"02", rw:"01",
    kelurahan:"Gambir, Gambir, Jakarta Pusat", kodepos:"10110", telp:"0213841122", email:"retno.palupi@mail.com", hp:"081234550120",
    cabang:"KC Jakarta Pusat", pengaju:"Officer KC — R. Handoko", noRequest:"REQ-2026-00835",
    dokumen:["Surat Permohonan KC Jakarta Pusat.pdf", "Fotokopi KPA.pdf", "SK CPNS & PNS.pdf", "KTP & KK.pdf"],
    keluarga:[
      { hubungan:"Suami", nama:"BAGUS WICAKSONO", nik:"3171061105790002", tempatLahir:"JAKARTA", tglLahir:"1979-05-11", jk:"Laki-laki" },
      { hubungan:"Anak",  nama:"KEISHA WICAKSONO", nik:"3171064802140007", tempatLahir:"JAKARTA", tglLahir:"2014-02-08", jk:"Perempuan" }
    ],
    riwayatPangkat:[
      { pangkat:"GOL.III/A", tmt:"01/04/2006", noSkep:"KEP/806/IV/2006", tglSkep:"21/03/2006" },
      { pangkat:"GOL.III/B", tmt:"01/04/2010", noSkep:"KEP/704/IV/2010", tglSkep:"18/03/2010" }
    ],
    status:"Disetujui", tindakan:"Input Data Baru",
    catatan:"Disetujui — data ASN diinput baru dan sudah dicocokkan dengan SK kepegawaian.",
    rekomendasi:[] },

  { no:"SPP-2026-00119", tgl:"27/07/2026", kpa:"PB910327", nama:"Agus Setiawan", nrp:"197505182000121001",
    nik:"3515111805750003", tglLahir:"18/05/1975", pangkat:"AJUN INSPEKTUR POLISI DUA", kesatuan:"POLRES SIDOARJO",
    tmt:"01/12/2000", noSkep:"KEP/1902/XII/2000", tglSkep:"20/11/2000", pangkatAwal:"BHARADA",
    angkatan:"POLRI", statusPersonil:"Prajurit", unor:"POLRI", tempatLahir:"SIDOARJO",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"47.885.310.9-603.000", alamat:"Jl. Raya Buduran No. 14", rt:"05", rw:"04",
    kelurahan:"Buduran, Buduran, Kabupaten Sidoarjo", kodepos:"61252", telp:"0318965120", email:"agus.setiawan@mail.com", hp:"081234550119",
    cabang:"KC Surabaya", pengaju:"Officer KC — D. Ramadhan", noRequest:"REQ-2026-00822",
    dokumen:["Surat Permohonan KC Surabaya.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[
      { nama:"AGUS SETIAWAN",  nrp:"197505182000121001", kpa:"PB910327", tglLahir:"18/05/1975",
        satker:"POLRES SIDOARJO",  sumber:"Belum Termigrasi", skor:97 },
      { nama:"AGUS SETIAWAN",  nrp:"197505182000121010", kpa:"PB910329", tglLahir:"18/05/1975",
        satker:"POLRES MOJOKERTO", sumber:"Arsip Yandu Lama", skor:70 }
    ] },

  { no:"SPP-2026-00118", tgl:"22/06/2026", kpa:"LA940101", nama:"Bambang Suryanto", nrp:"196812101990031002",
    nik:"3578141012680003", tglLahir:"10/12/1968", pangkat:"SERSAN MAYOR", kesatuan:"KOREM 084/BHASKARA JAYA",
    tmt:"01/03/1990", noSkep:"KEP/1288/III/1990", tglSkep:"13/02/1990", pangkatAwal:"PRAJURIT DUA",
    noSkepPensiun:"KEP/1104/VII/2024", tglSkepPensiun:"01/09/2024",
    angkatan:"TNI-AD", statusPersonil:"Prajurit", unor:"TNI AD", tempatLahir:"SURABAYA", nrpLama:"512480",
    jk:"Laki-laki", statusKawin:"MENIKAH", npwp:"51.702.446.8-609.000", alamat:"Jl. Hayam Wuruk No. 2", rt:"04", rw:"01",
    kelurahan:"Sawunggaling, Wonokromo, Kota Surabaya", kodepos:"60242", telp:"0315678234", email:"bambang.suryanto@mail.com", hp:"081234550118",
    bintangJasa:"Satyalancana Kesetiaan XXIV Tahun",
    cabang:"KC Surabaya", pengaju:"Officer KC — D. Ramadhan", noRequest:"REQ-2026-00908",
    dokumen:["Surat Permohonan KC Surabaya.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf", "KTP & KK.pdf", "Buku Tabungan.pdf"],
    keluarga:[
      { hubungan:"Istri", nama:"SUMIYATI",        nik:"3578146503720004", tempatLahir:"SURABAYA", tglLahir:"1972-03-25", jk:"Perempuan" },
      { hubungan:"Anak",  nama:"RIZKY SURYANTO",  nik:"3578141809980002", tempatLahir:"SURABAYA", tglLahir:"1998-09-18", jk:"Laki-laki" },
      { hubungan:"Anak",  nama:"DINDA SURYANTO",  nik:"3578145712020006", tempatLahir:"SURABAYA", tglLahir:"2002-12-17", jk:"Perempuan" }
    ],
    riwayatPangkat:[
      { pangkat:"PRAJURIT DUA",   tmt:"01/03/1990", noSkep:"KEP/1288/III/1990", tglSkep:"13/02/1990" },
      { pangkat:"SERSAN DUA",     tmt:"01/04/1996", noSkep:"KEP/820/IV/1996",   tglSkep:"19/03/1996" },
      { pangkat:"SERSAN KEPALA",  tmt:"01/04/2008", noSkep:"KEP/915/IV/2008",   tglSkep:"20/03/2008" },
      { pangkat:"SERSAN MAYOR",   tmt:"01/10/2016", noSkep:"KEP/2188/X/2016",   tglSkep:"15/09/2016" }
    ],
    status:"Disetujui", tindakan:"Restore Data",
    catatan:"Disetujui — data pensiunan ditemukan pada arsip belum termigrasi dan diaktifkan kembali.",
    rekomendasi:[
      { nama:"BAMBANG SURYANTO", nrp:"196812101990031002", kpa:"LA940101", tglLahir:"10/12/1968",
        satker:"KOREM 084/BHASKARA JAYA", sumber:"Belum Termigrasi", skor:99 },
      { nama:"BAMBANG SURYANTA",  nrp:"196812101990031020", kpa:"LA940108", tglLahir:"10/12/1968",
        satker:"KODIM 0830 REM 084/BJ",   sumber:"Arsip Yandu Lama", skor:66 }
    ] },

  { no:"SPP-2026-00117", tgl:"19/06/2026", kpa:"LA930358", nama:"Sunarto Wibowo", nrp:"196705121988031003",
    nik:"3578141205670004", tglLahir:"12/05/1967", pangkat:"SERSAN MAYOR", kesatuan:"KODIM 0827/SUMENEP",
    tmt:"01/03/1988", noSkep:"KEP/1204/III/1988", tglSkep:"12/02/1988", pangkatAwal:"PRAJURIT DUA",
    cabang:"KC Surabaya", pengaju:"Officer KC — D. Ramadhan", noRequest:"REQ-2026-00891",
    dokumen:["Surat Permohonan KC Surabaya.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf", "KTP & KK.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[
      { nama:"SUNARTO WIBOWO", nrp:"196705121988031003", kpa:"LA930358", tglLahir:"12/05/1967",
        satker:"KODIM 0827/SUMENEP",        sumber:"Belum Termigrasi",  skor:96 },
      { nama:"SUNARTO WIBOWO", nrp:"196705121988031030", kpa:"LA930391", tglLahir:"12/05/1967",
        satker:"KOREM 084/BHASKARA JAYA",   sumber:"Arsip Yandu Lama",  skor:78 },
      { nama:"SUNARTA WIBAWA", nrp:"196706121988031007", kpa:"LA930412", tglLahir:"12/06/1967",
        satker:"KODIM 0812/LAMONGAN",       sumber:"Arsip Yandu Lama",  skor:61 }
    ] },

  { no:"SPP-2026-00116", tgl:"18/06/2026", kpa:"PB890219", nama:"Marsudi Hartanto", nrp:"146732",
    nik:"3374110809630002", tglLahir:"08/09/1963", pangkat:"AJUN KOMISARIS POLISI", kesatuan:"POLRES SIDOARJO",
    tmt:"01/04/1985", noSkep:"KEP/882/IV/1985",   tglSkep:"18/03/1985", pangkatAwal:"BHARADA",
    cabang:"KC Malang", pengaju:"Officer KC — L. Anggraeni", noRequest:"REQ-2026-00877",
    dokumen:["Surat Permohonan KC Malang.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[
      { nama:"MARSUDI HARTANTO", nrp:"146732", kpa:"PB890219", tglLahir:"08/09/1963",
        satker:"POLRES SIDOARJO",  sumber:"Data Terhapus",    skor:93 },
      { nama:"MARSUDI HARTONO",  nrp:"146723", kpa:"PB890281", tglLahir:"08/09/1963",
        satker:"POLRESTA MALANG",  sumber:"Arsip Yandu Lama", skor:64 }
    ] },

  { no:"SPP-2026-00115", tgl:"17/06/2026", kpa:"CD040118", nama:"Yuliana Kusumastuti", nrp:"197907142003122002",
    nik:"3273125407790006", tglLahir:"14/07/1979", pangkat:"PENATA MUDA", kesatuan:"ASN MABES TNI",
    tmt:"01/12/2003", noSkep:"KEP/2117/XII/2003", tglSkep:"20/11/2003", pangkatAwal:"GOL.III/A",
    cabang:"KC Bandung", pengaju:"Officer KC — F. Kurniawan", noRequest:"REQ-2026-00860",
    dokumen:["Surat Permohonan KC Bandung.pdf", "Fotokopi KPA.pdf", "SK CPNS & PNS.pdf", "KTP & KK.pdf"],
    status:"Tertunda", tindakan:"", catatan:"",
    rekomendasi:[] },

  { no:"SPP-2026-00114", tgl:"16/06/2026", kpa:"AD970522", nama:"Teguh Priyanto", nrp:"197203201995031004",
    nik:"3372012003720003", tglLahir:"20/03/1972", pangkat:"SERSAN KEPALA", kesatuan:"KODIM 0733/SURAKARTA",
    tmt:"01/03/1995", noSkep:"KEP/1533/III/1995", tglSkep:"14/02/1995", pangkatAwal:"PRAJURIT DUA",
    cabang:"KC Solo", pengaju:"Officer KC — H. Prabowo", noRequest:"REQ-2026-00842",
    dokumen:["Surat Permohonan KC Solo.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf"],
    status:"Tertunda", tindakan:"Restore Data",
    catatan:"Data ditemukan pada arsip belum termigrasi, diaktifkan kembali sesuai dokumen persyaratan.",
    rekomendasi:[
      { nama:"TEGUH PRIYANTO", nrp:"197203201995031004", kpa:"AD970522", tglLahir:"20/03/1972",
        satker:"KODIM 0733/SURAKARTA", sumber:"Belum Termigrasi", skor:98 }
    ] },

  { no:"SPP-2026-00113", tgl:"15/06/2026", kpa:"UA110482", nama:"Rizal Maulana", nrp:"198806112011011003",
    nik:"3175061106880004", tglLahir:"11/06/1988", pangkat:"LETNAN DUA", kesatuan:"LANUD ISWAHJUDI",
    tmt:"01/01/2011", noSkep:"KEP/318/I/2011",    tglSkep:"09/12/2010", pangkatAwal:"LETNAN DUA",
    cabang:"KC Madiun", pengaju:"Officer KC — T. Wibisono", noRequest:"REQ-2026-00830",
    dokumen:["Surat Permohonan KC Madiun.pdf", "Fotokopi KPA.pdf", "SKEP Pengangkatan.pdf"],
    status:"Tertunda", tindakan:"Input Data Baru",
    catatan:"Tidak ditemukan pada rekomendasi sistem, data diinput baru sesuai dokumen persyaratan.",
    rekomendasi:[] },

  { no:"SPP-2026-00112", tgl:"12/06/2026", kpa:"CD860410", nama:"Sri Wahyuni", nrp:"196204251985032001",
    nik:"3374116504620009", tglLahir:"25/04/1962", pangkat:"PENATA MUDA", kesatuan:"ASN KODAM IV/DIPONEGORO",
    tmt:"01/03/1985", noSkep:"KEP/704/III/1985",  tglSkep:"21/02/1985", pangkatAwal:"GOL.II/A",
    cabang:"KC Semarang", pengaju:"Officer KC — N. Safitri", noRequest:"REQ-2026-00815",
    dokumen:["Surat Permohonan KC Semarang.pdf", "Fotokopi KPA.pdf", "SKEP Pensiun.pdf", "KTP & KK.pdf"],
    status:"Disetujui", tindakan:"Restore Data",
    catatan:"Disetujui — data peserta aktif kembali dan siap dipakai Kantor Cabang untuk proses klaim.",
    rekomendasi:[
      { nama:"SRI WAHYUNI", nrp:"196204251985032001", kpa:"CD860410", tglLahir:"25/04/1962",
        satker:"ASN KODAM IV/DIPONEGORO", sumber:"Data Terhapus", skor:97 }
    ] },

  { no:"SPP-2026-00111", tgl:"10/06/2026", kpa:"AD130704", nama:"Andi Firmansyah", nrp:"199001152013021005",
    nik:"3273121501900002", tglLahir:"15/01/1990", pangkat:"SERSAN MAYOR", kesatuan:"KODIM 0610/SUMEDANG",
    tmt:"01/02/2013", noSkep:"KEP/995/II/2013",   tglSkep:"15/01/2013", pangkatAwal:"PRAJURIT DUA",
    cabang:"KC Bandung", pengaju:"Officer KC — F. Kurniawan", noRequest:"REQ-2026-00802",
    dokumen:["Surat Permohonan KC Bandung.pdf", "Fotokopi KPA.pdf"],
    status:"Ditolak", tindakan:"",
    catatan:"Dokumen SKEP tidak dilampirkan dan Nomor KPA tidak sesuai data Spersad — dikembalikan ke Kantor Cabang.",
    rekomendasi:[] }
];

/* ---------------------------------------------------------------------------
   24b. REFERENSI FORM TAMBAH PEMULIHAN DATA PESERTA
   Pilihan dropdown pada form "+ Tambah Pemulihan Data Peserta". Nilainya contoh yang
   mengikuti format referensi ASABRI — Pangkat memakai format "KODE - PANGKAT"
   supaya satu nama pangkat yang dipakai beberapa angkatan tetap bisa dibedakan
   lewat kodenya (mis. BRIGJEN pada TNI AD, AL, AU, dan Marinir).
   --------------------------------------------------------------------------- */
const SPP_ANGKATAN        = ["Semua", "TNI-AD", "TNI-AL", "TNI-AU", "POLRI", "KEMHAN"];
const SPP_STATUS_PERSONIL = ["Prajurit", "PNS", "PPPK"];
const SPP_UNOR            = ["TNI AD", "TNI AL", "TNI AU", "POLRI", "MABES TNI", "KEMHAN"];

const SPP_PANGKAT = [
  "4556 - ABRIP", "4554 - ABRIPDA", "4555 - ABRIPTU", "4665 - AIPDA", "4666 - AIPTU",
  "4882 - AKBP", "4773 - AKP", "4553 - BARAKA", "4551 - BHARADA", "4552 - BHARATU",
  "4663 - BRIGADIR", "2991 - BRIGJEN", "1991 - BRIGJEN", "5991 - BRIGJEN", "6991 - BRIGJEN",
  "2991 - BRIGJEN (MAR)", "4991 - BRIGJEN POL", "4661 - BRIPDA", "4664 - BRIPKA",
  "4662 - BRIPTU", "1662 - KOPDA", "1663 - KOPKA", "1664 - KOPTU", "1771 - LETDA",
  "1772 - LETTU", "1773 - KAPTEN", "1881 - MAYOR", "1882 - LETKOL", "1883 - KOLONEL",
  "1661 - PRADA", "1665 - PRAKA", "1666 - PRATU", "1551 - SERDA", "1552 - SERTU",
  "1553 - SERKA", "1554 - SERMA", "1555 - PELDA", "1556 - PELTU",
  "7311 - GOL.II/A", "7312 - GOL.II/B", "7321 - GOL.III/A", "7322 - GOL.III/B",
  "7331 - GOL.IV/A", "7332 - GOL.IV/B"
];

const SPP_BINTANG_JASA = [
  "Bintang Gerilya", "Bintang Sakti", "Bintang Dharma", "Bintang Yudha Dharma",
  "Bintang Kartika Eka Paksi", "Bintang Jalasena", "Bintang Swa Bhuwana Paksa",
  "Bintang Bhayangkara", "Satyalancana Kesetiaan VIII Tahun",
  "Satyalancana Kesetiaan XVI Tahun", "Satyalancana Kesetiaan XXIV Tahun",
  "Satyalancana Dwidya Sistha", "Tidak Ada"
];

const SPP_JENIS_KELAMIN = ["Laki-laki", "Perempuan"];
const SPP_STATUS_KAWIN  = ["BELUM MENIKAH", "MENIKAH", "CERAI HIDUP", "CERAI MATI"];
const SPP_HUBUNGAN_KELUARGA = ["Istri", "Suami", "Anak", "Ayah", "Ibu", "Wali"];

/* Kantor Cabang yang melayani tiap kabupaten/kota. Kuncinya bagian terakhir
   alamat Satuan Kerja (DATA_SATUAN_KERJA) — dipakai field UKER pada form Tambah
   Pemulihan Data Peserta untuk mengisi Kancab ASABRI secara otomatis. Lokasi
   yang belum ada di sini membuat Kancab ASABRI diisi manual. */
const SPP_KANCAB_LOKASI = {
  "Kota Surabaya":       "KC Surabaya",
  "Kabupaten Sidoarjo":  "KC Surabaya",
  "Kabupaten Sumenep":   "KC Surabaya",
  "Kabupaten Bangkalan": "KC Surabaya",
  "Kabupaten Magetan":   "KC Madiun",
  "Kota Malang":         "KC Malang",
  "Kota Batu":           "KC Malang",
  "Jakarta Pusat":       "KC Jakarta Pusat",
  "Kota Bandung":        "KC Bandung",
  "Kota Cimahi":         "KC Bandung"
};

/* Berkas yang selalu diminta pada form tambah pemulihan data; sisanya dipilih sendiri
   oleh officer dari DATA_BERKAS_SARAN lewat tombol "+ Tambah Berkas". */
const SPP_BERKAS_TETAP = [
  { key:"ktp",          label:"KTP",                       wajib:true,  note:"scan berwarna yang terbaca jelas" },
  { key:"pengangkatan", label:"Surat Pengangkatan Pertama", wajib:true,  note:"salinan SK pengangkatan pertama" },
  { key:"pengantar",    label:"Surat Pengantar",            wajib:false, note:"diterbitkan instansi/kesatuan pengirim" }
];


/* ---------------------------------------------------------------------------
   25. PELUNASAN KPR (BUM)
   Satu baris = satu potongan pelunasan pinjaman BUM peserta.
   jenisPotongan : keterangan sumber potongan, mis. "Tabungan Asuransi".
   jenisPinjaman : "BUM KPR YKPP PROGSUS" | "BUM KPR TWPAD" |
                   "BUM KPR YKPP PROGREG"
   jumlah        : plafon pinjaman BUM yang pernah dicairkan.
   sisaHutang    : pokok pinjaman yang belum terbayar.
   bruto         : nilai bruto manfaat sebelum potongan.
   nominal       : nominal yang dipotong untuk pelunasan.
   imbalJasa     : imbal jasa yang hanya berlaku untuk jenis pinjaman YKPP
                   PROGREG — tidak ada pada jenis lain.
   tglRekon      : tanggal rekonsiliasi data pelunasan dengan mitra.
   tglSp / tglDps / tglPeriode : tanggal Surat Perintah, tanggal DPS, dan
   tanggal periode pembayaran.
   notes         : catatan bebas dari petugas pengunggah, boleh kosong.
   --------------------------------------------------------------------------- */
const DATA_BUM_PELUNASAN = [
  { kpa:"TA910123", nrp:"19870512001", nama:"Intan M. Sari",    tmt:"2021-03-01", nomorPinjaman:"BUM-2021-00114", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:120000000, sisaHutang:64500000,  bruto:72400000,  nominal:68000000,  imbalJasa:2400000, cabang:"KC Jakarta Utama", tglRekon:"2026-06-25", tglSp:"2026-06-18", tglDps:"2026-06-22", tglPeriode:"2026-07-01", notes:"Pelunasan dipercepat atas permintaan peserta." },
  { kpa:"LB940456", nrp:"19880305004", nama:"Firman Dewantoro", tmt:"2019-11-05", nomorPinjaman:"BUM-2019-00042", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:80000000,  sisaHutang:9500000,   bruto:11250000,  nominal:10000000,  cabang:"KC Medan",         tglRekon:"2026-06-23", tglSp:"2026-06-15", tglDps:"2026-06-19", tglPeriode:"2026-07-01", notes:"" },
  { kpa:"PC990901", nrp:"19910304009", nama:"Ratna Dewi",       tmt:"2019-05-17", nomorPinjaman:"BUM-2019-00019", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR TWPAD",        jumlah:70000000,  sisaHutang:6200000,   bruto:7400000,   nominal:6600000,   cabang:"KC Balikpapan",    tglRekon:"2026-06-20", tglSp:"2026-06-12", tglDps:"2026-06-16", tglPeriode:"2026-07-01", notes:"Selisih nihil setelah rekonsiliasi." },
  { kpa:"PA970789", nrp:"19930422007", nama:"Yuni Kartika",     tmt:"2020-02-28", nomorPinjaman:"BUM-2020-00033", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:90000000,  sisaHutang:14000000,  bruto:16200000,  nominal:14800000,  cabang:"KC Palembang",     tglRekon:"2026-06-18", tglSp:"2026-06-10", tglDps:"2026-06-14", tglPeriode:"2026-07-01", notes:"" },
  { kpa:"UB960678", nrp:"19870910006", nama:"Wati Handayani",   tmt:"2021-09-12", nomorPinjaman:"BUM-2021-00176", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR TWPAD",        jumlah:110000000, sisaHutang:58000000,  bruto:64750000,  nominal:61200000,  cabang:"KC Semarang",      tglRekon:"2026-06-17", tglSp:"2026-06-08", tglDps:"2026-06-12", tglPeriode:"2026-07-01", notes:"" },
  { kpa:"TB920234", nrp:"19900820002", nama:"Made Wardani",     tmt:"2020-07-15", nomorPinjaman:"BUM-2020-00087", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:95000000,  sisaHutang:21000000,  bruto:24100000,  nominal:22500000,  cabang:"KC Denpasar",      tglRekon:"2026-06-15", tglSp:"2026-06-05", tglDps:"2026-06-09", tglPeriode:"2026-07-01", notes:"" },
  { kpa:"UA951456", nrp:"19830706014", nama:"Joko Purnomo",     tmt:"2019-08-14", nomorPinjaman:"BUM-2019-00027", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:75000000,  sisaHutang:5000000,   bruto:5900000,   nominal:5300000,   cabang:"KC Surabaya",      tglRekon:"2026-06-10", tglSp:"2026-06-02", tglDps:"2026-06-06", tglPeriode:"2026-06-01", notes:"Sisa hutang di bawah Rp 10 juta." },
  { kpa:"LA931234", nrp:"19860303012", nama:"Andi Saputra",     tmt:"2020-10-30", nomorPinjaman:"BUM-2020-00121", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR TWPAD",        jumlah:118000000, sisaHutang:71000000,  bruto:79500000,  nominal:75000000,  cabang:"KC Jakarta Utama", tglRekon:"2026-06-05", tglSp:"2026-05-28", tglDps:"2026-06-01", tglPeriode:"2026-06-01", notes:"" },
  { kpa:"TB921123", nrp:"19940512011", nama:"Fitri Ramadhani",  tmt:"2021-06-23", nomorPinjaman:"BUM-2021-00152", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGSUS", jumlah:85000000,  sisaHutang:19500000,  bruto:22300000,  nominal:20700000,  cabang:"KC Padang",        tglRekon:"2026-06-03", tglSp:"2026-05-25", tglDps:"2026-05-29", tglPeriode:"2026-06-01", notes:"" },
  { kpa:"PB980890", nrp:"19850617008", nama:"Sri Wahyuni",      tmt:"2022-08-01", nomorPinjaman:"BUM-2022-00265", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:125000000, sisaHutang:98000000,  bruto:108900000, nominal:103500000, imbalJasa:2500000, cabang:"KC Denpasar",      tglRekon:"2026-05-30", tglSp:"2026-05-20", tglDps:"2026-05-24", tglPeriode:"2026-06-01", notes:"Menunggu konfirmasi berkas dari kantor cabang." },
  { kpa:"UA950567", nrp:"19921215005", nama:"Aprildo A. R.",    tmt:"2023-04-20", nomorPinjaman:"BUM-2023-00311", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:135000000, sisaHutang:121000000, bruto:132750000, nominal:128500000, imbalJasa:2700000, cabang:"KC Makassar",      tglRekon:"2026-05-28", tglSp:"2026-05-18", tglDps:"2026-05-22", tglPeriode:"2026-06-01", notes:"" },
  { kpa:"LB941345", nrp:"19920815013", nama:"Lina Marlina",     tmt:"2022-12-04", nomorPinjaman:"BUM-2022-00340", jenisPotongan:"Tabungan Asuransi", jenisPinjaman:"BUM KPR YKPP PROGREG", jumlah:145000000, sisaHutang:139000000, bruto:143200000, nominal:139500000, imbalJasa:2900000, cabang:"KC Bandung",       tglRekon:"2026-05-25", tglSp:"2026-05-14", tglDps:"2026-05-18", tglPeriode:"2026-06-01", notes:"" }
];


/* ---------------------------------------------------------------------------
   26. PEMBATALAN KPR (BUM)
   Pembatalan Bantuan Uang Muka KPR yang suratnya diterbitkan YPPSDP. Cara
   prosesnya ditentukan oleh `statusPeserta` saat surat pembatalan masuk:

   "Aktif" — peserta belum mengajukan klaim THT.
     YPPSDP mengirim hardcopy surat pembatalan langsung ke ASABRI, lalu Div.
     Kepesertaan dan Pengembangan Manfaat merekam Status Keterangan
     Pembatalan, No/Tanggal surat pembatalan, dan Nominal pembatalan.
     Data yang bisa ditarik: Nama, NRP, Nomor KPA, Nominal, No & Tgl surat.

   "Pensiun" — peserta sudah proses klaim THT / sudah pensiun.
     Peserta minta surat pembatalan ke YPPSDP, membawanya ke Kantor Cabang
     bersama Surat Permohonan, Kantor Cabang mengajukan Request Umum, lalu
     Div. Kepesertaan merekam data yang sama. Divisi Keuangan menutup alur
     dengan menerbitkan SP pembayaran pemotongan, sehingga data tarikannya
     bertambah: Nomor SP pembatalan, Tanggal DPS, dan Nomor DPS.

   jenisPinjaman: "BUM KPR YKPP PROGSUS" | "BUM KPR TWPAD" |
                  "BUM KPR YKPP PROGREG"

   status: "Tercatat"    → peserta aktif, data pembatalan siap ditarik
           "Menunggu SP" → peserta pensiun, SP pembayaran belum diterbitkan Div. Keuangan
           "Selesai"     → peserta pensiun, SP pembayaran sudah terbit
   --------------------------------------------------------------------------- */

/* Status kepesertaan per Nomor KPA — penentu cara proses pada form
   pembatalan. "Aktif" langsung dari YPPSDP; "Pensiun" lewat Request Umum
   Kantor Cabang dan ditutup SP pembayaran Divisi Keuangan. */
const BUM_STATUS_PESERTA = {
  "TA910123":"Aktif",   "TB920234":"Pensiun", "LA930345":"Aktif",
  "LB940456":"Pensiun", "UA950567":"Aktif",   "UB960678":"Aktif",
  "PA970789":"Pensiun", "PB980890":"Aktif",   "PC990901":"Pensiun",
  "TA911012":"Aktif",   "TB921123":"Pensiun", "LA931234":"Aktif",
  "LB941345":"Aktif",   "UA951456":"Pensiun"
};

/* Dokumen kelengkapan yang dibawa peserta ke Kantor Cabang (khusus jalur B) */
const BUM_PEMBATALAN_DOKUMEN = [
  "Surat Permohonan Pembatalan BUM KPR",
  "Surat Pembatalan BUM KPR dari YPPSDP"
];

const DATA_BUM_PEMBATALAN = [
  { kpa:"TA910123", nrp:"19870512001", nama:"Intan M. Sari",     cabang:"KC Jakarta Utama", nomorPinjaman:"BUM-2021-00114", jenisPinjaman:"BUM KPR YKPP PROGREG",
    statusPeserta:"Aktif",     keterangan:"Batal Akad Kredit",        noSurat:"B/412/YPPSDP/VI/2026", tglSurat:"2026-06-04", nominal:38000000,  status:"Tercatat" },
  { kpa:"LA930345", nrp:"19951130003", nama:"Kenedi",            cabang:"KC Surabaya",      nomorPinjaman:"BUM-2022-00203", jenisPinjaman:"BUM KPR TWPAD",
    statusPeserta:"Aktif",     keterangan:"Pembatalan Sebagian",      noSurat:"B/418/YPPSDP/VI/2026", tglSurat:"2026-06-09", nominal:22500000,  status:"Tercatat" },
  { kpa:"UB960678", nrp:"19870910006", nama:"Wati Handayani",    cabang:"KC Semarang",      nomorPinjaman:"BUM-2021-00176", jenisPinjaman:"BUM KPR TWPAD",
    statusPeserta:"Aktif",     keterangan:"Rumah Batal Serah Terima", noSurat:"B/423/YPPSDP/VI/2026", tglSurat:"2026-06-15", nominal:41000000,  status:"Tercatat" },
  { kpa:"PB980890", nrp:"19850617008", nama:"Sri Wahyuni",       cabang:"KC Denpasar",      nomorPinjaman:"BUM-2022-00265", jenisPinjaman:"BUM KPR YKPP PROGREG",
    statusPeserta:"Aktif",     keterangan:"Pembatalan Seluruhnya",    noSurat:"B/431/YPPSDP/VII/2026", tglSurat:"2026-07-02", nominal:55000000, status:"Tercatat" },
  { kpa:"LB941345", nrp:"19920815013", nama:"Lina Marlina",      cabang:"KC Bandung",       nomorPinjaman:"BUM-2022-00340", jenisPinjaman:"BUM KPR YKPP PROGREG",
    statusPeserta:"Aktif",     keterangan:"Pengunduran Diri Peserta", noSurat:"B/436/YPPSDP/VII/2026", tglSurat:"2026-07-10", nominal:30000000, status:"Tercatat" },

  { kpa:"TB920234", nrp:"19900820002", nama:"Made Wardani",      cabang:"KC Denpasar",      nomorPinjaman:"BUM-2020-00087", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    statusPeserta:"Pensiun",   keterangan:"Pembatalan Seluruhnya",    noSurat:"B/405/YPPSDP/V/2026",  tglSurat:"2026-05-21", nominal:19500000,  status:"Selesai",
    noRequest:"RU-2026-00218", noSp:"SP/1180/KEU/VI/2026", tglDps:"2026-06-11", noDps:"DPS-2026-06-0042", dokumen:["Surat Permohonan Pembatalan BUM KPR","Surat Pembatalan BUM KPR dari YPPSDP"] },
  { kpa:"LB940456", nrp:"19880305004", nama:"Firman Dewantoro",  cabang:"KC Medan",         nomorPinjaman:"BUM-2019-00042", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    statusPeserta:"Pensiun",   keterangan:"Pembatalan Sebagian",      noSurat:"B/409/YPPSDP/V/2026",  tglSurat:"2026-05-28", nominal:8750000,   status:"Selesai",
    noRequest:"RU-2026-00224", noSp:"SP/1194/KEU/VI/2026", tglDps:"2026-06-18", noDps:"DPS-2026-06-0057", dokumen:["Surat Permohonan Pembatalan BUM KPR","Surat Pembatalan BUM KPR dari YPPSDP"] },
  { kpa:"PA970789", nrp:"19930422007", nama:"Yuni Kartika",      cabang:"KC Palembang",     nomorPinjaman:"BUM-2020-00033", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    statusPeserta:"Pensiun",   keterangan:"Batal Akad Kredit",        noSurat:"B/427/YPPSDP/VI/2026", tglSurat:"2026-06-22", nominal:12400000,  status:"Menunggu SP",
    noRequest:"RU-2026-00237", noSp:"", tglDps:"", noDps:"", dokumen:["Surat Permohonan Pembatalan BUM KPR","Surat Pembatalan BUM KPR dari YPPSDP"] },
  { kpa:"PC990901", nrp:"19910304009", nama:"Ratna Dewi",        cabang:"KC Balikpapan",    nomorPinjaman:"BUM-2019-00019", jenisPinjaman:"BUM KPR TWPAD",
    statusPeserta:"Pensiun",   keterangan:"Pembatalan Seluruhnya",    noSurat:"B/433/YPPSDP/VII/2026", tglSurat:"2026-07-06", nominal:6200000,  status:"Menunggu SP",
    noRequest:"RU-2026-00245", noSp:"", tglDps:"", noDps:"", dokumen:["Surat Permohonan Pembatalan BUM KPR","Surat Pembatalan BUM KPR dari YPPSDP"] },
  { kpa:"UA951456", nrp:"19830706014", nama:"Joko Purnomo",      cabang:"KC Surabaya",      nomorPinjaman:"BUM-2019-00027", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    statusPeserta:"Pensiun",   keterangan:"Rumah Batal Serah Terima", noSurat:"B/439/YPPSDP/VII/2026", tglSurat:"2026-07-14", nominal:5000000,  status:"Menunggu SP",
    noRequest:"RU-2026-00251", noSp:"", tglDps:"", noDps:"", dokumen:["Surat Permohonan Pembatalan BUM KPR","Surat Pembatalan BUM KPR dari YPPSDP"] }
];


/* ---------------------------------------------------------------------------
   27. BUKTI ANGSURAN KPR (BUM)
   Hutang BUM yang tidak terpotong dari hak asuransi dibayar angsur oleh
   peserta. Kantor Cabang merekam setorannya di layar "Upload Bukti Angsuran",
   lalu Divisi Kepesertaan memutuskan di layar "Verifikasi Bukti Angsuran".
   Satu baris = satu setoran angsuran.
   angsuranKe   : urutan setoran peserta pada pinjaman tersebut.
   nominal      : nilai yang disetor peserta.
   sisaHutang   : pokok yang belum terbayar sebelum setoran ini diperhitungkan.
   buktiSetor   : nama berkas yang diunggah Kantor Cabang.
   status       : "Menunggu Verifikasi" | "Terverifikasi" | "Ditolak"
   catatan      : keterangan pemeriksa; wajib saat setoran ditolak.
   --------------------------------------------------------------------------- */
const BUM_ANGSURAN_STATUS = ["Menunggu Verifikasi", "Terverifikasi", "Ditolak"];

const DATA_BUM_ANGSURAN = [
  { noBukti:"ANG-2026-0001", kpa:"TB920234", nrp:"19900820002", nama:"Made Wardani",     cabang:"KC Denpasar",      nomorPinjaman:"BUM-2020-00087", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:5,  tglBayar:"2026-07-05", nominal:2500000, sisaHutang:21000000,  buktiSetor:"bukti-setor-juli-2026.pdf",   tglUnggah:"2026-07-07", status:"Terverifikasi",       tglVerifikasi:"2026-07-09", catatan:"" },
  { noBukti:"ANG-2026-0002", kpa:"LB940456", nrp:"19880305004", nama:"Firman Dewantoro", cabang:"KC Medan",         nomorPinjaman:"BUM-2019-00042", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:9,  tglBayar:"2026-07-08", nominal:1500000, sisaHutang:9500000,   buktiSetor:"setoran-bri-08072026.jpg",    tglUnggah:"2026-07-08", status:"Terverifikasi",       tglVerifikasi:"2026-07-10", catatan:"" },
  { noBukti:"ANG-2026-0003", kpa:"PA970789", nrp:"19930422007", nama:"Yuni Kartika",     cabang:"KC Palembang",     nomorPinjaman:"BUM-2020-00033", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:7,  tglBayar:"2026-07-12", nominal:2000000, sisaHutang:14000000,  buktiSetor:"bukti-transfer-yuni.pdf",     tglUnggah:"2026-07-13", status:"Menunggu Verifikasi", tglVerifikasi:"",           catatan:"" },
  { noBukti:"ANG-2026-0004", kpa:"TB921123", nrp:"19940512011", nama:"Fitri Ramadhani",  cabang:"KC Padang",        nomorPinjaman:"BUM-2021-00152", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:4,  tglBayar:"2026-07-15", nominal:1750000, sisaHutang:19500000,  buktiSetor:"angsuran-ke-4.pdf",           tglUnggah:"2026-07-16", status:"Menunggu Verifikasi", tglVerifikasi:"",           catatan:"" },
  { noBukti:"ANG-2026-0005", kpa:"UA951456", nrp:"19830706014", nama:"Joko Purnomo",     cabang:"KC Surabaya",      nomorPinjaman:"BUM-2019-00027", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:12, tglBayar:"2026-07-18", nominal:1000000, sisaHutang:5000000,   buktiSetor:"wa-bukti-bayar.jpg",          tglUnggah:"2026-07-19", status:"Ditolak",             tglVerifikasi:"2026-07-21", catatan:"Nominal pada bukti setor tidak sama dengan yang diinput Kantor Cabang." },
  { noBukti:"ANG-2026-0006", kpa:"LA930345", nrp:"19951130003", nama:"Kenedi",           cabang:"KC Surabaya",      nomorPinjaman:"BUM-2022-00203", jenisPinjaman:"BUM KPR TWPAD",
    angsuranKe:3,  tglBayar:"2026-07-20", nominal:5000000, sisaHutang:112000000, buktiSetor:"setoran-twpad-kenedi.pdf",    tglUnggah:"2026-07-21", status:"Menunggu Verifikasi", tglVerifikasi:"",           catatan:"" },
  { noBukti:"ANG-2026-0007", kpa:"UB960678", nrp:"19870910006", nama:"Wati Handayani",   cabang:"KC Semarang",      nomorPinjaman:"BUM-2021-00176", jenisPinjaman:"BUM KPR TWPAD",
    angsuranKe:6,  tglBayar:"2026-07-22", nominal:3000000, sisaHutang:58000000,  buktiSetor:"bukti-setor-mandiri.pdf",     tglUnggah:"2026-07-23", status:"Terverifikasi",       tglVerifikasi:"2026-07-24", catatan:"" },
  { noBukti:"ANG-2026-0008", kpa:"PC990901", nrp:"19910304009", nama:"Ratna Dewi",       cabang:"KC Balikpapan",    nomorPinjaman:"BUM-2019-00019", jenisPinjaman:"BUM KPR TWPAD",
    angsuranKe:14, tglBayar:"2026-07-25", nominal:800000,  sisaHutang:6200000,   buktiSetor:"angsuran-ratna-juli.jpg",     tglUnggah:"2026-07-26", status:"Menunggu Verifikasi", tglVerifikasi:"",           catatan:"" },
  { noBukti:"ANG-2026-0009", kpa:"LA931234", nrp:"19860303012", nama:"Andi Saputra",     cabang:"KC Jakarta Utama", nomorPinjaman:"BUM-2020-00121", jenisPinjaman:"BUM KPR TWPAD",
    angsuranKe:8,  tglBayar:"2026-07-28", nominal:4000000, sisaHutang:71000000,  buktiSetor:"bukti-setor-andi-08.pdf",     tglUnggah:"2026-07-29", status:"Menunggu Verifikasi", tglVerifikasi:"",           catatan:"" },
  { noBukti:"ANG-2026-0010", kpa:"TB920234", nrp:"19900820002", nama:"Made Wardani",     cabang:"KC Denpasar",      nomorPinjaman:"BUM-2020-00087", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:6,  tglBayar:"2026-08-05", nominal:2500000, sisaHutang:18500000,  buktiSetor:"bukti-setor-agustus-2026.pdf", tglUnggah:"2026-08-06", status:"Menunggu Verifikasi", tglVerifikasi:"",          catatan:"" },
  { noBukti:"ANG-2026-0011", kpa:"LB940456", nrp:"19880305004", nama:"Firman Dewantoro", cabang:"KC Medan",         nomorPinjaman:"BUM-2019-00042", jenisPinjaman:"BUM KPR YKPP PROGSUS",
    angsuranKe:10, tglBayar:"2026-08-08", nominal:1500000, sisaHutang:8000000,   buktiSetor:"setoran-bri-08082026.jpg",    tglUnggah:"2026-08-09", status:"Ditolak",             tglVerifikasi:"2026-08-11", catatan:"Berkas buram dan tanggal setor tidak terbaca; mohon unggah ulang." }
];

/* ---------------------------------------------------------------------------
   29. UPLOAD REKENING
   Perekaman nomor rekening peserta secara kolektif lewat unggah template
   Excel di layar "Upload Rekening". Tiap baris yang diunggah langsung
   tersimpan sebagai rekening peserta.
   --------------------------------------------------------------------------- */
const DATA_UPLOAD_REKENING = [
  { nopens:"BZ131770111046", nama:"SURIPTO",         nomorRekening:"0021017701046", mitraBayar:"Bank BRI",     tglUnggah:"2026-07-02" },
  { nopens:"AY105460111121", nama:"JUWANDI",         nomorRekening:"0031054601121", mitraBayar:"Bank Mandiri", tglUnggah:"2026-07-02" },
  { nopens:"EY101086111002", nama:"WARDI",           nomorRekening:"0041010861002", mitraBayar:"Bank BTN",     tglUnggah:"2026-07-09" },
  { nopens:"BC147967111034", nama:"SOETARTO",        nomorRekening:"0051479671034", mitraBayar:"Bank BNI",     tglUnggah:"2026-07-09" },
  { nopens:"BB146468111058", nama:"SOERJO SOELARTO", nomorRekening:"0061464681058", mitraBayar:"Bank BRI",     tglUnggah:"2026-07-15" },
  { nopens:"EP001073111017", nama:"ASTUTI",          nomorRekening:"0070010731017", mitraBayar:"Bank BCA",     tglUnggah:"2026-07-15" },
  { nopens:"EP000737111009", nama:"HERMAN",          nomorRekening:"0080007371009", mitraBayar:"Bank BTN",     tglUnggah:"2026-07-21" }
];

/* Baris yang tampil di Section Preview saat berkas contoh diunggah — prototipe
   ini tidak benar-benar membaca isi berkas Excel, jadi baris preview memakai
   data contoh yang tetap supaya alurnya bisa didemokan berulang. */
const DATA_UPLOAD_REKENING_PREVIEW = [
  { nopens:"CD220981111063", nama:"SUPARMAN",   nomorRekening:"0091209811063", mitraBayar:"Bank BRI" },
  { nopens:"DE331092111074", nama:"ROSITA DEWI", nomorRekening:"0101331092074", mitraBayar:"Bank Mandiri" },
  { nopens:"FG442103111085", nama:"BAMBANG WIJAYA", nomorRekening:"0111442103085", mitraBayar:"Bank Syariah Indonesia (BSI)" },
  { nopens:"HI553214111096", nama:"YULIANA SARI", nomorRekening:"0121553214096", mitraBayar:"Bank BNI" }
];

/* ===========================================================================
   LAPORAN KEPESERTAAN — data sumber untuk 9 sub laporan
   ---------------------------------------------------------------------------
   Satu baris = satu KPA yang diterbitkan untuk peserta baru. Semua laporan
   dihitung dari daftar ini di app.js (renderLaporan*), jadi mengubah isinya
   di sini otomatis mengubah semua laporan. Dibangkitkan deterministik
   (angka acak tetap) supaya hasil demo selalu sama setelah refresh.
   =========================================================================== */
const LAPORAN_ANGKATAN = ["TNI-AD", "TNI-AL", "TNI-AU", "POLRI", "PNS"];

/* 33 Kantor Cabang (urutan abjad, sesuai Laporan Penerbitan KPA per Kantor Cabang). */
const LAPORAN_KANTOR_CABANG = [
  "KANCAB AMBON", "KANCAB BALIKPAPAN", "KANCAB BANDA ACEH", "KANCAB BANDUNG", "KANCAB BANJARMASIN",
  "KANCAB BATAM", "KANCAB BENGKULU", "KANCAB CIREBON", "KANCAB DENPASAR", "KANCAB JAYAPURA",
  "KANCAB KENDARI", "KANCAB KUPANG", "KANCAB LAMPUNG", "KANCAB LHOKSEUMAWE", "KANCAB MADIUN",
  "KANCAB MAKASSAR", "KANCAB MALANG", "KANCAB MANADO", "KANCAB MATARAM", "KANCAB MEDAN",
  "KANCAB PADANG", "KANCAB PALANGKARAYA", "KANCAB PALEMBANG", "KANCAB PALU", "KANCAB PEKANBARU",
  "KANCAB PONTIANAK", "KANCAB SEMARANG", "KANCAB SERANG", "KANCAB SORONG", "KANCAB SURABAYA",
  "KANCAB TERNATE", "KANCAB UTAMA JAKARTA", "KANCAB YOGYAKARTA"
];
const LAPORAN_KODE_CABANG = Object.fromEntries(LAPORAN_KANTOR_CABANG.map((c, i) => [c, String(i + 1).padStart(2, "0")]));

/* Pangkat awal per angkatan (tiga jenjang terendah dari tiap golongan) dan
   golongan pangkatnya — mengikuti BUP_GOLONGAN. */
const LAPORAN_PANGKAT_AWAL = {
  "TNI-AD": [["PRADA","Tamtama"],["PRATU","Tamtama"],["KOPDA","Tamtama"],["SERDA","Bintara"],["SERTU","Bintara"],["LETDA","Perwira"]],
  "TNI-AL": [["KLD","Tamtama"],["KLS","Tamtama"],["KOPDA","Tamtama"],["SERDA","Bintara"],["SERTU","Bintara"],["LETDA","Perwira"]],
  "TNI-AU": [["PRADA","Tamtama"],["PRATU","Tamtama"],["KOPDA","Tamtama"],["SERDA","Bintara"],["SERTU","Bintara"],["LETDA","Perwira"]],
  "POLRI":  [["BHARADA","Tamtama"],["BHARATU","Tamtama"],["BRIPDA","Bintara"],["BRIPTU","Bintara"],["IPDA","Perwira"],["IPTU","Perwira"]],
  "PNS":    [["GOL.II/A","PNS Gol. II"],["GOL.II/B","PNS Gol. II"],["GOL.III/A","PNS Gol. III"],["GOL.III/B","PNS Gol. III"],["GOL.IV/A","PNS Gol. IV"]]
};
const LAPORAN_GOLONGAN = ["Tamtama", "Bintara", "Perwira", "PNS Gol. II", "PNS Gol. III", "PNS Gol. IV"];

/* Pilihan filter "Golongan Pangkat" — kode + nama. PP-01 dipakai dua kali
   (Perwira Pertama Tingkat 1 dan GOL.I), jadi yang disimpan/dicocokkan adalah
   teks lengkapnya. */
const LAPORAN_GOL_PANGKAT = [
  "TM-01 - Tamtama Tingkat 1", "TM-02 - Tamtama Tingkat 2", "TM-03 - Tamtama Tingkat 3",
  "BR-01 - Tamtama Kepala Tingkat 1", "BR-02 - Tamtama Kepala Tingkat 2", "BR-03 - Tamtama Kepala Tingkat 3",
  "BT-01 - Bintara Tingkat 1", "BT-02 - Bintara Tingkat 2", "BT-03 - Bintara Tingkat 3", "BT-04 - Bintara Tingkat 4",
  "BT-05 - Bintara Tinggi Tingkat 1", "BT-06 - Bintara Tinggi Tingkat 2", "BT-07 - Calon Perwira",
  "PP-01 - Perwira Pertama Tingkat 1", "PP-02 - Perwira Pertama Tingkat 2", "PP-03 - Perwira Pertama Tingkat 3",
  "PM-01 - Perwira Menengah Tingkat 1", "PM-02 - Perwira Menengah Tingkat 2", "PM-03 - Perwira Menengah Tingkat 3",
  "PT-00 - Perwira Tinggi Istimewa", "PT-01 - Perwira Tinggi Tingkat 1", "PT-02 - Perwira Tinggi Tingkat 2",
  "PT-03 - Perwira Tinggi Tingkat 3", "PT-04 - Perwira Tinggi Tingkat 4",
  "JU-01 - GOL.I/A", "JU-02 - GOL.I/B", "JU-03 - GOL.I/C", "JU-04 - GOL.I/D",
  "PN-01 - GOL.II/A", "PN-02 - GOL.II/B", "PN-03 - GOL.II/C", "PN-04 - GOL.II/D",
  "PD-01 - GOL.III/A", "PD-02 - GOL.III/B", "PD-03 - GOL.III/C", "PD-04 - GOL.III/D",
  "PB-01 - GOL.IV/A", "PB-02 - GOL.IV/B", "PB-03 - GOL.IV/C", "PB-04 - GOL.IV/D", "PB-05 - GOL.IV/E",
  ...["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII"]
    .map((r, i) => `PP-${String(i + 1).padStart(2, "0")} - GOL.${r}`)
];
const LAPORAN_GOL_PANGKAT_KODE = {
  "PRADA":"TM-01 - Tamtama Tingkat 1", "KLD":"TM-01 - Tamtama Tingkat 1", "BHARADA":"TM-01 - Tamtama Tingkat 1",
  "PRATU":"TM-02 - Tamtama Tingkat 2", "KLS":"TM-02 - Tamtama Tingkat 2", "BHARATU":"TM-02 - Tamtama Tingkat 2",
  "KOPDA":"TM-03 - Tamtama Tingkat 3",
  "SERDA":"BT-01 - Bintara Tingkat 1", "BRIPDA":"BT-01 - Bintara Tingkat 1",
  "SERTU":"BT-02 - Bintara Tingkat 2", "BRIPTU":"BT-02 - Bintara Tingkat 2",
  "LETDA":"PP-01 - Perwira Pertama Tingkat 1", "IPDA":"PP-01 - Perwira Pertama Tingkat 1",
  "IPTU":"PP-02 - Perwira Pertama Tingkat 2",
  "GOL.II/A":"PN-01 - GOL.II/A", "GOL.II/B":"PN-02 - GOL.II/B",
  "GOL.III/A":"PD-01 - GOL.III/A", "GOL.III/B":"PD-02 - GOL.III/B", "GOL.IV/A":"PB-01 - GOL.IV/A"
};

const LAPORAN_PESERTA_BARU = (() => {
  let seed = 20260929;
  const acak = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const NAMA_DEPAN = ["AHMAD","BUDI","CAHYO","DIMAS","EKO","FAJAR","GILANG","HENDRA","IRFAN","JOKO","KURNIA","LUKMAN","MULYONO","NUR","OKTAVIAN","PRASETYO","RIZKY","SETIAWAN","TEGUH","WAHYU","YUDI","SITI","DEWI","RINA","AYU"];
  const NAMA_BELAKANG = ["SANTOSO","PRATAMA","WIJAYA","HIDAYAT","SAPUTRA","KURNIAWAN","NUGROHO","RAHMAN","SETIAWAN","UTOMO","LESTARI","WIBOWO","FIRMANSYAH","HAKIM","MAULANA"];
  const iso = (t, h = 0) => new Date(t + h * 86400000).toISOString().slice(0, 10);
  const cabang = Object.keys(LAPORAN_KODE_CABANG);
  const bobotAngkatan = [34, 12, 12, 32, 10];          /* Polri & AD terbanyak */
  const seq = {};
  const rows = [];
  for (let i = 0; i < 480; i++) {
    let a = acak(100), ai = 0;
    while (a >= bobotAngkatan[ai]) { a -= bobotAngkatan[ai]; ai++; }
    const angkatan = LAPORAN_ANGKATAN[ai];
    const pool = LAPORAN_PANGKAT_AWAL[angkatan];
    const [pangkat, golongan] = pool[Math.min(acak(pool.length), acak(pool.length))];   /* condong ke pangkat rendah */
    /* Tanggal terdaftar: 1 Jan 2022 – 25 Sep 2026, lebih banyak di tahun terbaru */
    const mulai = Date.UTC(2022, 0, 1), akhir = Date.UTC(2026, 8, 25);
    const tglDaftarMs = mulai + Math.floor(Math.sqrt(acak(10000) / 10000) * (akhir - mulai));
    const tglDaftar = iso(tglDaftarMs);
    const tglTerbit = iso(tglDaftarMs, 1 + acak(5));
    /* TMT pengangkatan pertama: 0–2 tahun sebelum terdaftar, jatuh 1 Jan / 1 Apr / 1 Jul / 1 Okt */
    const tmtTahun = new Date(tglDaftarMs).getUTCFullYear() - acak(3);
    let tmt = `${tmtTahun}-${["01","04","07","10"][acak(4)]}-01`;
    if (tmt > tglDaftar) tmt = `${tmtTahun - 1}${tmt.slice(4)}`;   /* TMT tidak boleh setelah tanggal terdaftar */
    const kc = cabang[acak(cabang.length)];
    const th = tglTerbit.slice(0, 4);
    const kunci = kc + th;
    seq[kunci] = (seq[kunci] || 0) + 1;
    rows.push({
      kpa: `${LAPORAN_KODE_CABANG[kc]}${th.slice(2)}${String(seq[kunci]).padStart(5, "0")}`,
      nama: `${NAMA_DEPAN[acak(NAMA_DEPAN.length)]} ${NAMA_BELAKANG[acak(NAMA_BELAKANG.length)]}`,
      angkatan, pangkat, golongan, tmt, tglDaftar, tglTerbit, cabang: kc
    });
  }
  rows.sort((x, y) => x.tglDaftar.localeCompare(y.tglDaftar));

  /* Kolom tambahan untuk Laporan Peserta Baru Per Periode (mengikuti Format
     Daftar Nominatif). Dibuat setelah pengurutan agar data di atas tidak berubah. */
  const ROMAWI = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
  const UNOR_ANGKATAN = { "TNI-AD":"TNI AD", "TNI-AL":"TNI AL", "TNI-AU":"TNI AU", "POLRI":"POLRI", "PNS":"KEMHAN" };
  const KESATUAN = {
    "TNI-AD": ["MAKORPASKHAS", "KODAM III/SILIWANGI", "KODIM 0601/PANDEGLANG", "YONIF 305/TENGKORAK", "KOSTRAD"],
    "TNI-AL": ["LANTAMAL III JAKARTA", "KOARMADA I", "KORMAR", "LANAL SURABAYA"],
    "TNI-AU": ["LANUD HUSEIN SASTRANEGARA", "KOOPSUDNAS", "LANUD ADI SUTJIPTO", "PASKHAS"],
    "POLRI":  ["POLDA JAWA BARAT", "POLRES BEKASI", "MABES POLRI", "POLDA METRO JAYA", "POLRESTABES SURABAYA"],
    "PNS":    ["SETJEN KEMHAN", "BALITBANG KEMHAN", "DITJEN POTHAN", "BADAN SARANA PERTAHANAN"]
  };
  const KODE_KEP = { "TNI-AD":"TI", "TNI-AL":"TL", "TNI-AU":"TU", "POLRI":"POL", "PNS":"KEM" };
  let batchNo = 0, batchKunci = "";
  rows.forEach((r, i) => {
    const [th, bl, tg] = r.tglDaftar.split("-");
    const kunciBatch = `${th}-${bl}-${+tg <= 15 ? "a" : "b"}`;
    if (kunciBatch !== batchKunci) { batchKunci = kunciBatch; batchNo++; }
    const hh = String(acak(24)).padStart(2, "0"), mm = String(acak(60)).padStart(2, "0"), ss = String(acak(60)).padStart(2, "0");
    const pns = r.angkatan === "PNS";
    const tglSkepMs = Date.parse(r.tmt) - (4 + acak(10)) * 86400000;
    const tglSkep = iso(tglSkepMs);
    const lahirMs = Date.parse(r.tglDaftar) - (19 + acak(6)) * 365.25 * 86400000 - acak(300) * 86400000;
    Object.assign(r, {
      batch: `B-UPLOAD/${th}/${ROMAWI[+bl - 1]}/${String(batchNo).padStart(6, "0")}`,
      tglInsert: `${r.tglDaftar} ${hh}:${mm}:${ss}.000`,
      nrp: pns ? `199${acak(9)}${String(acak(1e9)).padStart(9, "0")}${String(acak(1e5)).padStart(5, "0")}` : String(1e7 + acak(9e7)),
      statusPersonil: pns ? (acak(5) ? "PNS" : "PPPK") : "PRAJURIT",
      unor: !pns && r.angkatan !== "POLRI" && acak(6) === 0 ? "MABES TNI" : UNOR_ANGKATAN[r.angkatan],
      tglLahir: iso(lahirMs),
      skep: `KEP/${100 + acak(700)}-${KODE_KEP[r.angkatan]}/${ROMAWI[+tglSkep.slice(5, 7) - 1]}/${tglSkep.slice(0, 4)}`,
      tglSkep,
      kesatuan: KESATUAN[r.angkatan][acak(KESATUAN[r.angkatan].length)],
      hp: `0812${String(acak(1e8)).padStart(8, "0")}`,
      nik: `32${String(acak(1e7)).padStart(7, "0")}${String(acak(1e7)).padStart(7, "0")}`,
      golPangkat: LAPORAN_GOL_PANGKAT_KODE[r.pangkat]
    });
  });
  return rows;
})();

/* Laporan Mutasi Peserta — data rekaan, dibangkitkan deterministik.
   Dasar Mutasi mengikuti jenis: Skep pensiun, surat kematian, atau Skep PTDH. */
const LAPORAN_JENIS_MUTASI = ["Pensiun", "Meninggal", "PTDH"];
const LAPORAN_MUTASI_PESERTA = (() => {
  let seed = 20261207;
  const acak = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const NAMA_DEPAN = ["AGUNG","BAMBANG","DARMAWAN","ENDANG","FERRY","GUNAWAN","HARTONO","ISMAIL","JUNAEDI","KARTINI","MARYONO","PURWANTO","RUDI","SLAMET","SUPARDI","TRI","WARSITO","YULIANA"];
  const NAMA_BELAKANG = ["SUSANTO","HERMAWAN","PURNOMO","SUPRIYADI","WAHYUDI","HANDOKO","SUTRISNO","ARIFIN","KUSUMA","SIREGAR"];
  const UNOR = ["TNI AD", "TNI AD", "TNI AL", "TNI AU", "POLRI", "POLRI", "KEMHAN"];
  const ROMAWI = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
  const DASAR = { "Pensiun": "Skep Pensiun No. KEP", "Meninggal": "Surat Kematian No. SKM", "PTDH": "Skep PTDH No. KEP" };
  const rows = [];
  for (let i = 0; i < 64; i++) {
    const unor = UNOR[acak(UNOR.length)];
    const a = acak(10), jenis = LAPORAN_JENIS_MUTASI[a < 7 ? 0 : a < 9 ? 1 : 2];   /* pensiun terbanyak */
    const tanggal = new Date(Date.UTC(2026, 0, 1) + acak(334) * 86400000).toISOString().slice(0, 10);
    rows.push({
      nrp: unor === "KEMHAN" ? `19${68 + acak(25)}0${1 + acak(9)}1${acak(9)}19${90 + acak(9)}031${String(1 + acak(998)).padStart(3, "0")}` : String(1e7 + acak(9e7)),
      nama: `${NAMA_DEPAN[acak(NAMA_DEPAN.length)]} ${NAMA_BELAKANG[acak(NAMA_BELAKANG.length)]}`,
      unor, jenis, tanggal,
      dasar: `${DASAR[jenis]}/${100 + acak(800)}/${ROMAWI[+tanggal.slice(5, 7) - 1]}/${tanggal.slice(0, 4)}`,
      klaim: acak(3) ? "Sudah" : "Belum",
      pum: acak(4) ? "Tidak" : "Ya",
      flagging: acak(3) ? "Tidak" : "Ya"
    });
  }
  return rows.sort((x, y) => y.tanggal.localeCompare(x.tanggal));
})();

/* Laporan Kontrol Penomoran Terakhir KPA — nomor KPA terakhir per UNOR (baris)
   dan Pangkat (kolom). null = belum ada penomoran untuk kombinasi itu ("-"). */
const LAPORAN_KONTROL_KPA = {
  kolom: ["TAMTAMA", "BINTARA", "PERWIRA", "GOL. I", "GOL. II", "GOL. III"],
  baris: [
    { unor:"TNI AD",    nilai:["BE511445", "BD378210", "BC102934", "BZ245871", "BY198456", "BX076123"] },
    { unor:"TNI AL",    nilai:["CE402317", "CD215689", "CC087452", "CZ133908", "CY094275", "CX041836"] },
    { unor:"TNI AU",    nilai:["DE356124", "DD189307", "DC064581", "DZ112746", "DY078319", "DX032654"] },
    { unor:"POLRI",     nilai:["EE528906", "ED402113", "EC118475", "EZ203987", "EY151642", "EX067390"] },
    { unor:"MABES TNI", nilai:[null, null, null, null, null, null] },
    { unor:"KEMHAN",    nilai:[null, null, null, "AZ047218", "AY083561", "AX029407"] }
  ]
};

/* ---------------------------------------------------------------------------
   30. REKAP PERKIRAAN IURAN PREMI JKK DAN JKm
   Hanya peserta AKTIF. Sistem membentuk data peserta aktif tiap akhir bulan
   (pukul 00.00); tanggal 1 bulan berikutnya rekap dibentuk dari data itu.
   Tiap baris = satu golongan pada satu UNOR: [golongan, peserta, gaji pokok].
   Angka dasar = Oktober 2026; bulan lain diskalakan di app.js.
   JKK = gaji pokok x 0,62%   |   JKm = gaji pokok x 0,81%
   --------------------------------------------------------------------------- */
const REKAP_PREMI_TARIF = { jkk: 62, jkm: 81 };   /* per 10.000 (0,62% dan 0,81%) */
const REKAP_PREMI_UNOR  = ["TNI AD", "TNI AL", "TNI AU", "POLRI", "MABES TNI", "KEMHAN"];
const REKAP_PREMI_BULAN_DASAR = { tahun: 2026, bulan: 10 };

const REKAP_PREMI_PRAJURIT = {   /* Tamtama, Bintara, Pama, Pamen, Pati */
  "TNI AD":    [["Tamtama", 230776, 463618301600], ["Bintara", 190892, 571430941600], ["Pama", 28944, 114542035900], ["Pamen", 10778, 51973927400], ["Pati", 421, 2405535800]],
  "TNI AL":    [["Tamtama", 30581, 71198190300],   ["Bintara", 30032, 89019923500],   ["Pama", 8166, 31335714500],   ["Pamen", 5156, 25178650000],  ["Pati", 270, 1562530000]],
  "TNI AU":    [["Tamtama", 14317, 29361482800],   ["Bintara", 20031, 57902976000],   ["Pama", 7136, 26972077300],   ["Pamen", 3678, 17554309200],  ["Pati", 188, 1083444700]],
  "MABES TNI": [["Tamtama", 2903, 7284499000],     ["Bintara", 6296, 20302948400],    ["Pama", 2144, 8602573100],    ["Pamen", 3221, 15897752900],  ["Pati", 500, 2872058300]],
  "KEMHAN":    [["Tamtama", 306, 727015600],       ["Bintara", 719, 2314603000],      ["Pama", 374, 1525144200],     ["Pamen", 1207, 6221523600],   ["Pati", 146, 840969600]]
};
const REKAP_PREMI_PNS_KEMHAN = {   /* GOL I - IV */
  "TNI AD":    [["GOL I", 222, 552848500], ["GOL II", 8500, 27876025300], ["GOL III", 12517, 49498837000], ["GOL IV", 559, 2503520000]],
  "TNI AL":    [["GOL I", 16, 42433100],   ["GOL II", 1956, 6161264600],  ["GOL III", 3807, 15436292100],  ["GOL IV", 244, 1177894200]],
  "TNI AU":    [["GOL I", 21, 56950900],   ["GOL II", 1225, 4035972900],  ["GOL III", 2212, 8727825500],   ["GOL IV", 193, 901994000]],
  "MABES TNI": [["GOL I", 2, 5360300],     ["GOL II", 352, 1048371700],   ["GOL III", 994, 4130903900],    ["GOL IV", 95, 461610700]],
  "KEMHAN":    [["GOL I", 0, 0],           ["GOL II", 414, 1159463800],   ["GOL III", 2072, 7689942900],   ["GOL IV", 284, 1355788000]]
};
const REKAP_PREMI_PPPK_KEMHAN = {   /* GOL I - IV, V - VIII, IX - XII, XIII - XVII */
  "TNI AD":    [["GOL I - IV", 0, 0],        ["GOL V - VIII", 1912, 5480485700],  ["GOL IX - XII", 242, 801792100],   ["GOL XIII - XVII", 0, 0]],
  "TNI AL":    [["GOL I - IV", 0, 0],        ["GOL V - VIII", 1001, 2869398800],  ["GOL IX - XII", 441, 1460578900],  ["GOL XIII - XVII", 0, 0]],
  "TNI AU":    [["GOL I - IV", 0, 0],        ["GOL V - VIII", 463, 1323624400],   ["GOL IX - XII", 193, 634690300],   ["GOL XIII - XVII", 0, 0]],
  "MABES TNI": [["GOL I - IV", 0, 0],        ["GOL V - VIII", 36, 103096800],     ["GOL IX - XII", 26, 86769700],     ["GOL XIII - XVII", 0, 0]],
  "KEMHAN":    [["GOL I - IV", 356, 759250000], ["GOL V - VIII", 7751, 20847782200], ["GOL IX - XII", 2579, 8431058800], ["GOL XIII - XVII", 1, 3940900]]
};
const REKAP_PREMI_POLRI = {
  anggota:  [["Tamtama", 14428, 27788557900], ["Bintara", 392756, 1213276667100], ["Pama", 54232, 225077902400], ["Pamen", 11965, 57078050200], ["Pati", 559, 3191989300]],
  pnsPolri: [["GOL I", 106, 281995300], ["GOL II", 6111, 20590008300], ["GOL III", 8029, 31877025400], ["GOL IV", 1411, 6410752300]],
  pppkPolri:[["GOL I - IV", 139, 295447500], ["GOL V - VIII", 1250, 3186491800], ["GOL IX - XII", 293, 940298200], ["GOL XIII - XVII", 0, 0]]
};

/* ===========================================================================
   REKAP MOVEMENT — 8 sub laporan perubahan data peserta per periode (bulan)
   ---------------------------------------------------------------------------
   Dibangkitkan deterministik. Satu peserta bisa muncul di beberapa jenis
   movement. Periode = "YYYY-MM", Januari–Oktober 2026. Rekap KPPN & Satuan
   Kerja dihitung di app.js dari daftar mutasi + saldo awal + baru/berhenti.
   =========================================================================== */
const RM_PERIODE = ["2026-01","2026-02","2026-03","2026-04","2026-05","2026-06","2026-07","2026-08","2026-09","2026-10"];
const RM_BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const RM_UNOR = ["TNI AD", "TNI AL", "TNI AU", "POLRI", "KEMHAN"];

/* Tangga pangkat per UNOR (rendah → tinggi). */
const RM_PANGKAT = {
  "TNI AD": ["PRADA","PRATU","KOPDA","KOPTU","KOPKA","SERDA","SERTU","SERKA","SERMA","LETDA","LETTU","KAPTEN","MAYOR"],
  "TNI AL": ["KLD","KLS","KOPDA","KOPTU","KOPKA","SERDA","SERTU","SERKA","SERMA","LETDA","LETTU","KAPTEN","MAYOR"],
  "TNI AU": ["PRADA","PRATU","KOPDA","KOPTU","KOPKA","SERDA","SERTU","SERKA","SERMA","LETDA","LETTU","KAPTEN","MAYOR"],
  "POLRI":  ["BHARADA","BHARATU","BHARAKA","BRIPDA","BRIPTU","BRIGPOL","BRIPKA","AIPDA","AIPTU","IPDA","IPTU","AKP","KOMPOL"],
  "KEMHAN": ["GOL.II/A","GOL.II/B","GOL.II/C","GOL.II/D","GOL.III/A","GOL.III/B","GOL.III/C","GOL.III/D","GOL.IV/A","GOL.IV/B","GOL.IV/C","GOL.IV/D","GOL.IV/E"]
};
const RM_SATKER = [
  ["MAKORPASKHAS","TNI AD"], ["KODAM III/SILIWANGI","TNI AD"], ["KODIM 0601/PANDEGLANG","TNI AD"], ["YONIF 305/TENGKORAK","TNI AD"],
  ["LANTAMAL III JAKARTA","TNI AL"], ["KOARMADA I","TNI AL"], ["KORMAR","TNI AL"],
  ["LANUD HUSEIN SASTRANEGARA","TNI AU"], ["KOOPSUDNAS","TNI AU"], ["PASKHAS","TNI AU"],
  ["POLDA JAWA BARAT","POLRI"], ["POLRES BEKASI","POLRI"], ["POLDA METRO JAYA","POLRI"], ["POLRESTABES SURABAYA","POLRI"],
  ["SETJEN KEMHAN","KEMHAN"], ["BALITBANG KEMHAN","KEMHAN"]
];
const RM_KPPN = ["KPPN Jakarta I","KPPN Jakarta II","KPPN Jakarta III","KPPN Bandung I","KPPN Bandung II","KPPN Semarang I","KPPN Yogyakarta",
  "KPPN Surabaya I","KPPN Surabaya II","KPPN Medan I","KPPN Palembang","KPPN Makassar I","KPPN Denpasar","KPPN Balikpapan"];

const RM = (() => {
  let seed = 20261020;
  const acak = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const pilih = a => a[acak(a.length)];
  const NAMA_DEPAN = ["AHMAD","BUDI","CAHYO","DIMAS","EKO","FAJAR","GILANG","HENDRA","IRFAN","JOKO","KURNIA","LUKMAN","MULYONO","NUR","OKTAVIAN","PRASETYO","RIZKY","SETIAWAN","TEGUH","WAHYU","YUDI","SITI","DEWI","RINA","AYU"];
  const NAMA_BELAKANG = ["SANTOSO","PRATAMA","WIJAYA","HIDAYAT","SAPUTRA","KURNIAWAN","NUGROHO","RAHMAN","SETIAWAN","UTOMO","LESTARI","WIBOWO","FIRMANSYAH","HAKIM","MAULANA"];
  const ROMAWI = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
  const p2 = n => String(n).padStart(2, "0");
  const gaji = (idx, mkg) => Math.round((1650000 + idx * 215000 + mkg * 47000) / 100) * 100;

  const peserta = [];
  for (let i = 0; i < 260; i++) {
    const u = RM_UNOR[[0,0,0,1,1,2,2,3,3,3,3,4][acak(12)]];
    peserta.push({
      nrp: String(1e7 + acak(9e7)),
      nama: `${pilih(NAMA_DEPAN)} ${pilih(NAMA_BELAKANG)}`,
      unor: u, satker: pilih(RM_SATKER.filter(s => s[1] === u))[0],
      idx: acak(10), mkg: 2 + acak(26), kppn: pilih(RM_KPPN)
    });
  }
  const ambil = n => { const r = []; for (let i = 0; i < n; i++) r.push(peserta[acak(peserta.length)]); return r; };
  const urut = a => a.sort((x, y) => y.tanggal.localeCompare(x.tanggal) || x.nama.localeCompare(y.nama));
  const dasar = (p, per, d) => ({ nrp: p.nrp, nama: p.nama, unor: p.unor, satker: p.satker, periode: per, tanggal: `${per}-${p2(d)}` });

  /* 1. Gaji pokok */
  const gajiPokok = ambil(220).map(p => {
    const per = pilih(RM_PERIODE);
    const sebab = pilih(["Kenaikan Pangkat","Kenaikan Pangkat","Kenaikan Gaji Berkala (MKG)","Kenaikan Gaji Berkala (MKG)","Penyesuaian Peraturan Gaji","Koreksi Data Gaji"]);
    const lama = gaji(p.idx, p.mkg);
    const baru = sebab === "Kenaikan Pangkat" ? gaji(p.idx + 1, p.mkg)
      : sebab.startsWith("Kenaikan Gaji") ? gaji(p.idx, p.mkg + 2)
      : sebab.startsWith("Penyesuaian") ? Math.round(lama * 1.08 / 100) * 100
      : lama - (1 + acak(3)) * 100000;
    return { ...dasar(p, per, 1), pangkat: RM_PANGKAT[p.unor][p.idx], sebab, lama, baru, selisih: baru - lama };
  });

  /* 2. Pangkat */
  const pangkat = ambil(200).map(p => {
    const per = pilih(RM_PERIODE);
    const jenis = pilih(["Kenaikan Pangkat Reguler","Kenaikan Pangkat Reguler","Kenaikan Pangkat Reguler","Kenaikan Pangkat Pilihan","Kenaikan Pangkat Luar Biasa","Kenaikan Pangkat Anumerta"]);
    const t = RM_PANGKAT[p.unor], i = Math.min(p.idx, t.length - 2);
    return { ...dasar(p, per, 1), jenis, lama: t[i], baru: t[i + 1], skep: `KEP/${100 + acak(700)}/${ROMAWI[+per.slice(5) - 1]}/2026` };
  });

  /* 3. MKG */
  const mkg = ambil(210).map(p => {
    const per = pilih(RM_PERIODE);
    const jenis = pilih(["Kenaikan MKG Berkala","Kenaikan MKG Berkala","Kenaikan MKG Berkala","Penyesuaian MKG (Masa Dinas Tambahan)","Koreksi MKG"]);
    const lamaBl = pilih([0, 0, 0, 6]), tambah = jenis === "Kenaikan MKG Berkala" ? 2 : 1 + acak(3);
    return { ...dasar(p, per, 1), pangkat: RM_PANGKAT[p.unor][p.idx], jenis, lamaTh: p.mkg, lamaBl, baruTh: p.mkg + tambah, baruBl: lamaBl };
  });

  /* 4. Status kawin */
  const statusKawin = ambil(190).map(p => {
    const per = pilih(RM_PERIODE);
    const [lama, baru, alasan] = pilih([
      ["Belum Kawin","Kawin","Pernikahan"],["Belum Kawin","Kawin","Pernikahan"],["Belum Kawin","Kawin","Pernikahan"],["Belum Kawin","Kawin","Pernikahan"],
      ["Kawin","Cerai Hidup","Putusan Pengadilan"],["Kawin","Cerai Hidup","Putusan Pengadilan"],
      ["Kawin","Cerai Mati","Pasangan Meninggal Dunia"],
      ["Cerai Hidup","Kawin","Pernikahan Kembali"],["Cerai Mati","Kawin","Pernikahan Kembali"]
    ]);
    return { ...dasar(p, per, 1 + acak(27)), lama, baru, alasan,
      dokumen: baru === "Kawin" ? `Akta Nikah No. ${3000 + acak(6000)}/${ROMAWI[+per.slice(5) - 1]}/2026`
        : baru === "Cerai Hidup" ? `Akta Cerai No. ${200 + acak(900)}/Pdt.G/2026/PA`
        : `Akta Kematian No. ${1000 + acak(8000)}/2026` };
  });

  /* 5. Anak */
  const anak = ambil(210).map(p => {
    const per = pilih(RM_PERIODE);
    const [jenis, tambah] = pilih([
      ["Kelahiran Anak",true],["Kelahiran Anak",true],["Kelahiran Anak",true],["Adopsi / Pengesahan Anak",true],
      ["Usia Melewati Batas (21 Tahun)",false],["Usia Melewati Batas (25 Tahun, Kuliah)",false],["Anak Menikah",false],["Anak Bekerja",false],["Anak Meninggal Dunia",false]
    ]);
    const lama = tambah ? acak(3) : 1 + acak(3);
    return { ...dasar(p, per, 1 + acak(27)), jenis, lama, baru: tambah ? lama + 1 : lama - 1, namaAnak: `${pilih(NAMA_DEPAN)} ${p.nama.split(" ")[1]}` };
  });

  /* 7. Mutasi KPPN */
  const mutasiKppn = ambil(280).map(p => {
    const per = pilih(RM_PERIODE), asal = p.kppn;
    let tujuan = pilih(RM_KPPN); if (tujuan === asal) tujuan = RM_KPPN[(RM_KPPN.indexOf(asal) + 1) % RM_KPPN.length];
    return { ...dasar(p, per, 1), asal, tujuan, alasan: pilih(["Pindah Domisili","Pindah Domisili","Mutasi Satuan Kerja","Permintaan Sendiri","Penyesuaian Wilayah Bayar"]) };
  });

  /* 8. Mutasi Satuan Kerja */
  const mutasiSatker = ambil(280).map(p => {
    const per = pilih(RM_PERIODE), asal = p.satker;
    let tujuan = pilih(RM_SATKER.filter(s => s[1] === p.unor))[0];
    if (tujuan === asal) tujuan = RM_SATKER[(RM_SATKER.findIndex(s => s[0] === asal) + 1) % RM_SATKER.length][0];
    return { ...dasar(p, per, 1), asal, tujuan, alasan: pilih(["Mutasi Jabatan","Mutasi Jabatan","Penugasan Baru","Promosi","Permintaan Sendiri"]) };
  });

  /* Saldo awal 1 Januari 2026; peserta baru & berhenti per bulan → [baru, berhenti]. */
  const saldoKppn = {}, saldoSatker = {}, baruBerhentiKppn = {}, baruBerhentiSatker = {};
  RM_KPPN.forEach(k => { saldoKppn[k] = 18000 + acak(42000); });
  RM_SATKER.forEach(s => { saldoSatker[s[0]] = 6000 + acak(24000); });
  RM_PERIODE.forEach(per => {
    RM_KPPN.forEach(k => { baruBerhentiKppn[k + "|" + per] = [20 + acak(160), 10 + acak(120)]; });
    RM_SATKER.forEach(s => { baruBerhentiSatker[s[0] + "|" + per] = [10 + acak(100), 5 + acak(80)]; });
  });

  return {
    gajiPokok: urut(gajiPokok), pangkat: urut(pangkat), mkg: urut(mkg), statusKawin: urut(statusKawin), anak: urut(anak),
    mutasiKppn: urut(mutasiKppn), mutasiSatker: urut(mutasiSatker),
    saldoKppn, saldoSatker, baruBerhentiKppn, baruBerhentiSatker
  };
})();

/* Rekap Movement Peserta Per KPPN — jumlah peserta per KPPN pembayar, per bulan
   Januari–Oktober 2026: [kode, nama KPPN, [Jan … Okt]]. Nov–Des belum ada (ditampilkan "-"). */
const RM_KPPN_PESERTA = [
  ["001", "BANDA ACEH", [18563, 18666, 18598, 18543, 17991, 17944, 15978, 15897, 15821, 16447]],
  ["002", "LANGSA", [1473, 1479, 1483, 1482, 1482, 1502, 1805, 1804, 1813, 1810]],
  ["003", "MEULABOH", [5239, 5229, 5210, 5177, 4977, 4913, 4692, 4659, 4645, 4645]],
  ["004", "MEDAN", [10788, 10919, 10887, 10864, 10830, 10695, 9937, 9912, 9840, 9825]],
  ["005", "PEMATANG SIANTAR", [5519, 5477, 5505, 5482, 5764, 5674, 9268, 9274, 9327, 9324]],
  ["006", "PADANG SIDEMPUAN", [1331, 1329, 1325, 1322, 1324, 1333, 1367, 1361, 1385, 1379]],
  ["007", "GUNUNG SITOLI", [963, 977, 981, 983, 972, 980, 931, 923, 923, 923]],
  ["008", "PEKANBARU", [12539, 13041, 12998, 12943, 12933, 12924, 17117, 17184, 17254, 17238]],
  ["009", "TANJUNG PINANG", [7576, 7543, 7471, 7466, 7379, 7342, 7090, 7232, 7256, 7251]],
  ["010", "PADANG", [12043, 12189, 12174, 12143, 12431, 12302, 13393, 13313, 13350, 13335]],
  ["011", "BUKITTINGGI", [1881, 1877, 1883, 1884, 1868, 1926, 2276, 2275, 2273, 2270]],
  ["012", "JAMBI", [8719, 8753, 8737, 8725, 10432, 10426, 8754, 8733, 8727, 8724]],
  ["013", "SUNGAI PENUH", [500, 499, 498, 498, 504, 501, 579, 577, 577, 576]],
  ["014", "PALEMBANG", [20314, 20582, 20577, 20433, 21079, 20944, 22268, 22261, 22276, 23993]],
  ["015", "PANGKAL PINANG", [7044, 7083, 7050, 7038, 7057, 7071, 7181, 7171, 7172, 7167]],
  ["163", "PURWODADI", [1990, 1988, 1995, 1994, 1990, 2001, 2038, 2033, 2031, 2030]],
  ["164", "BANJARNEGARA", [1102, 1098, 1095, 1093, 1099, 1110, 1206, 1207, 1206, 1205]],
  ["165", "SIDOARJO", [12439, 12545, 12538, 12502, 12441, 12407, 12618, 12762, 12985, 12978]],
  ["166", "TUBAN", [767, 765, 763, 771, 772, 770, 832, 831, 830, 829]],
  ["167", "SANGGAU", [1073, 1067, 1101, 1099, 1095, 1094, 1437, 1433, 1428, 1426]],
  ["168", "PELAIHARI", [469, 467, 464, 467, 468, 473, 578, 574, 573, 573]],
  ["169", "SELONG", [993, 993, 1001, 1000, 1003, 1001, 1112, 1116, 1122, 1121]],
  ["170", "MAKALE", [571, 568, 619, 618, 615, 610, 598, 600, 600, 598]],
  ["171", "BEKASI", [4380, 4396, 4401, 4391, 4485, 4476, 4167, 4164, 4162, 4154]],
  ["172", "ATAMBUA", [1108, 1110, 1104, 1103, 1098, 1103, 1236, 1232, 1227, 1224]],
  ["173", "MASOHI", [3733, 3686, 3680, 3662, 3112, 3761, 4281, 4225, 4210, 4210]],
  ["174", "LARANTUKA", [543, 543, 546, 546, 542, 541, 615, 608, 607, 607]],
  ["176", "WATES", [1175, 1173, 1171, 1170, 1182, 1178, 1142, 1134, 1133, 1130]],
  ["177", "SINJAI", [375, 375, 384, 381, 381, 381, 380, 380, 381, 381]],
  ["178", "MAMUJU", [4865, 4987, 5070, 5007, 4883, 4938, 5033, 5036, 5045, 5042]],
  ["179", "BITUNG", [1156, 1154, 1174, 1188, 1189, 1203, 1330, 1328, 1329, 1329]],
  ["180", "MARISA", [946, 947, 948, 947, 947, 948, 814, 814, 804, 803]],
  ["181", "MUKOMUKO", [325, 327, 323, 323, 319, 318, 401, 399, 399, 398]],
  ["182", "JAKARTA VII", [320, 317, 321, 319, 298, 301, 315, 315, 310, 310]],
  ["185", "TANJUNG SELOR", [4719, 4810, 4771, 4735, 4503, 4560, 4967, 4913, 4870, 4868]]
];

/* Rekap Movement Gaji Pokok — jumlah peserta per UNOR × status personil per bulan
   Januari–Oktober 2026. total = peserta bergaji pokok; naik / turun = peserta yang gajinya
   naik / turun dibanding bulan sebelumnya; kosong = peserta tanpa gaji pokok. 0 ditampilkan "-".
   "Berubah" = naik + turun, dihitung di app.js. Tiga kelompok pertama dari data referensi;
   sisanya dibangkitkan deterministik. */
const RM_GAJI_MATRIKS = (() => {
  const tetap = [
    { unor: "TNI AD", stpers: "PRAJURIT",
      total:  [379008, 378443, 383886, 383177, 405392, 405161, 406028, 405566, 405394, 415935],
      naik:   [0, 22957, 1121, 12597, 43548, 23007, 19497, 14071, 19218, 0],
      turun:  [0, 0, 1, 0, 43, 14, 23, 0, 0, 0],
      kosong: [0, 723, 1462, 2205, 4540, 4771, 3904, 15093, 15265, 4724] },
    { unor: "TNI AD", stpers: "PNS",
      total:  [23261, 23061, 22885, 22680, 22458, 22259, 22025, 21769, 21541, 21374],
      naik:   [0, 1263, 254, 1979, 1189, 617, 540, 1042, 388, 0],
      turun:  [0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
      kosong: [0, 200, 376, 581, 803, 1002, 1236, 1497, 1725, 1892] },
    { unor: "TNI AL", stpers: "PRAJURIT",
      total:  [66623, 66536, 66346, 66174, 68347, 68478, 68529, 68492, 69101, 69156],
      naik:   [0, 2749, 167, 2709, 3105, 3979, 5616, 3402, 4817, 0],
      turun:  [0, 0, 0, 0, 1, 6, 3, 1, 0, 0],
      kosong: [0, 188, 378, 551, 901, 770, 719, 1538, 929, 874] }
  ];
  let seed = 20261022;
  const acak = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const bangkit = (unor, stpers, dasar) => {
    const total = [dasar], naik = [0], turun = [0], kosong = [0];
    for (let i = 1; i < 10; i++) {
      total.push(total[i - 1] + acak(Math.round(dasar * 0.03)) - Math.round(dasar * 0.012));
      naik.push(i === 9 ? 0 : Math.round(dasar * (0.004 + acak(60) / 1000)));
      turun.push(i === 9 || acak(3) ? 0 : 1 + acak(Math.max(2, Math.round(dasar / 4000))));
      kosong.push(Math.round(dasar * (0.002 + i * 0.0012) + acak(Math.max(2, Math.round(dasar * 0.004)))));
    }
    return { unor, stpers, total, naik, turun, kosong };
  };
  return [...tetap,
    bangkit("TNI AL", "PNS", 9800), bangkit("TNI AU", "PRAJURIT", 54000), bangkit("TNI AU", "PNS", 7600),
    bangkit("POLRI", "PRAJURIT", 460000), bangkit("POLRI", "PNS", 15500), bangkit("KEMHAN", "PNS", 11200)];
})();

/* Rekap Movement Pangkat — bentuk sama dengan RM_GAJI_MATRIKS, tetapi naik / turun
   = peserta yang pangkatnya naik / turun. total & kosong mengikuti data gaji pokok
   (populasi peserta yang sama). Empat kelompok pertama dari data referensi, sisanya dibangkitkan. */
const RM_PANGKAT_MATRIKS = (() => {
  const g = RM_GAJI_MATRIKS;
  const tetap = [
    { ...g[0], naik: [0, 31516, 1198, 13105, 88841, 23080, 19728, 65184, 19301, 0], turun: [0, 0, 1, 0, 76, 17, 19, 4, 0, 0] },
    { ...g[1], naik: [0, 2341, 262, 2001, 2958, 641, 548, 2534, 567, 0],            turun: [0, 0, 0, 0, 1, 2, 3, 0, 0, 0] },
    { ...g[2], naik: [0, 2765, 169, 2712, 3114, 3984, 5628, 3411, 4825, 0],         turun: [0, 0, 0, 0, 0, 6, 3, 1, 0, 0] },
    { unor: "TNI AL", stpers: "PNS", total: [6110, 6077, 6050, 6008, 5975, 5936, 5892, 5852, 5812, 5773],
      naik: [0, 74, 31, 66, 59, 97, 120, 88, 52, 0], turun: [0, 0, 0, 0, 1, 0, 2, 0, 0, 0], kosong: [0, 31, 49, 72, 90, 118, 141, 160, 183, 201] }
  ];
  let seed = 20261023;
  const acak = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const turunan = x => ({
    ...x,
    naik: x.total.map((t, i) => (i === 0 || i === 9 ? 0 : Math.round(t * (0.004 + acak(80) / 1000)))),
    turun: x.total.map((t, i) => (i === 0 || i === 9 || acak(3) ? 0 : 1 + acak(Math.max(2, Math.round(t / 5000)))))
  });
  return [...tetap, ...g.slice(4).map(turunan)];
})();

/* Rekap Movement MKG — bentuk sama dengan RM_GAJI_MATRIKS; naik / turun = peserta yang MKG-nya
   naik / turun. Angkanya mengikuti data referensi yang sama dengan Rekap Movement Pangkat. */
const RM_MKG_MATRIKS = RM_PANGKAT_MATRIKS;

/* Periode rekap premi (daftar di Verifikasi Rekap Premi JKK dan JKm), terbaru di atas.
   Dua periode terbaru belum terverifikasi; sisanya sudah dan tampil di Rekap Perkiraan Iuran. */
const REKAP_PREMI_PERIODE = ["2026-11-15", "2026-10-15", "2026-09-15", "2026-08-15", "2026-07-15", "2026-06-15", "2026-05-15", "2026-04-15"];

/* ===========================================================================
   31. IURAN PREMI — periode, perhitungan, dan berkas unggahan
   ---------------------------------------------------------------------------
   Dipakai layar Iuran Premi (Daftar Premi, Perhitungan Premi, BA Rekonsiliasi,
   Penerimaan Premi THT dan AIP, SKP PFK). Angka premi dihitung di app.js dari
   rpBaris() (blok 30). Berkas hanya contoh — isinya tidak dibaca.
   =========================================================================== */
const IURAN_PREMI_TAHUN = [2026];
const IURAN_PREMI_PERIODE = [   /* [tahun, bulan]; terbaru di atas */
  [2026, 11], [2026, 10], [2026, 9], [2026, 8], [2026, 7], [2026, 6], [2026, 5], [2026, 4], [2026, 3], [2026, 2], [2026, 1]
];
/* BA Rekonsiliasi yang sudah diunggah. */
const IURAN_PREMI_BA = [   /* jenis: "jkk" | "jkm" — satu BA per jenis iuran per periode */
  { jenis: "jkk", tahun: 2026, bulan: 9, nomorBa: "BA/REK-JKK/IX/2026",   tglBa: "2026-10-12", berkas: "Kertas Kerja Asabri JKK Sep 2026.xlsx", diunggah: "13/10/2026 10.15" },
  { jenis: "jkm", tahun: 2026, bulan: 9, nomorBa: "BA/REK-JKm/IX/2026",   tglBa: "2026-10-12", berkas: "Kertas Kerja Asabri JKm Sep 2026.xlsx", diunggah: "13/10/2026 10.22" },
  { jenis: "jkk", tahun: 2026, bulan: 8, nomorBa: "BA/REK-JKK/VIII/2026", tglBa: "2026-09-10", berkas: "Kertas Kerja Asabri JKK Ags 2026.xlsx", diunggah: "11/09/2026 09.40" },
  { jenis: "jkm", tahun: 2026, bulan: 8, nomorBa: "BA/REK-JKm/VIII/2026", tglBa: "2026-09-10", berkas: "Kertas Kerja Asabri JKm Ags 2026.xlsx", diunggah: "11/09/2026 09.48" },
  { jenis: "jkk", tahun: 2026, bulan: 7, nomorBa: "BA/REK-JKK/VII/2026",  tglBa: "2026-08-11", berkas: "Kertas Kerja Asabri JKK Jul 2026.xlsx", diunggah: "12/08/2026 14.05" },
  { jenis: "jkm", tahun: 2026, bulan: 7, nomorBa: "BA/REK-JKm/VII/2026",  tglBa: "2026-08-11", berkas: "Kertas Kerja Asabri JKm Jul 2026.xlsx", diunggah: "12/08/2026 14.12" },
  { jenis: "jkk", tahun: 2026, bulan: 6, nomorBa: "BA/REK-JKK/VI/2026",   tglBa: "2026-07-10", berkas: "Kertas Kerja Asabri JKK Jun 2026.xlsx", diunggah: "10/07/2026 11.20" },
  { jenis: "jkm", tahun: 2026, bulan: 6, nomorBa: "BA/REK-JKm/VI/2026",   tglBa: "2026-07-10", berkas: "Kertas Kerja Asabri JKm Jun 2026.xlsx", diunggah: "10/07/2026 11.28" },
  { jenis: "jkk", tahun: 2026, bulan: 5, nomorBa: "BA/REK-JKK/V/2026",    tglBa: "2026-06-09", berkas: "Kertas Kerja Asabri JKK Mei 2026.xlsx", diunggah: "10/06/2026 08.55" },
  { jenis: "jkm", tahun: 2026, bulan: 5, nomorBa: "BA/REK-JKm/V/2026",    tglBa: "2026-06-09", berkas: "Kertas Kerja Asabri JKm Mei 2026.xlsx", diunggah: "10/06/2026 09.02" }
];
/* BNBA THT dan AIP dari DIGIT Kemenkeu; satu bulan boleh berisi beberapa berkas.
   "unor" hanya dipakai untuk membentuk contoh baris pada halaman Detail. */
const IURAN_PREMI_BNBA_KELOMPOK = [
  ["TNI",    ["TNI AD", "TNI AL", "TNI AU"]],
  ["POLRI",  ["POLRI"]],
  ["KEMHAN", ["KEMHAN"]]
];
const IURAN_PREMI_THT = [
  [10, "03/11/2026 09.10"], [9, "02/10/2026 10.30"], [8, "02/09/2026 13.45"], [7, "03/08/2026 09.00"], [6, "02/07/2026 15.20"]
].flatMap(([bulan, diunggah]) => IURAN_PREMI_BNBA_KELOMPOK.map(([nama, unor]) =>
  ({ tahun: 2026, bulan, unor, berkas: `BNBA THT AIP ${nama} 2026-${String(bulan).padStart(2, "0")}.csv`, diunggah })));
/* Susunan kolom mengikuti berkas BNBA dan data PFK dari DIGIT Kemenkeu. */
const IURAN_PREMI_KOLOM_BNBA = ["TAHUN", "BULAN", "NIP_NRP", "KDSATKER", "NMPEG", "TGLLHR", "KDGOL", "GAPOK", "TISTRI", "TANAK", "IWP", "KODE_JENIS_PEGAWAI", "NOMOR_SP2D", "NIK", "NTPN"];
const IURAN_PREMI_KOLOM_PFK = ["trx", "satker", "kppn", "tanggal_buku", "tanggal_bayar", "npwp", "ntpn", "ntb", "akun", "rupiah", "nama_wajib_bayar_setor", "alamat_wajib_bayar", "kode_bank", "lokasi", "billingcode", "kodeskp", "fk", "tht", "dana_pensiun"];
/* Baris contoh halaman Detail SKP PFK. Kode satker, NPWP, dan nilai rekaan.
   "dasar" = penghasilan dasar satker per bulan; THT 3,25% + Dana Pensiun 4,75%. */
const IURAN_PREMI_SKP_SATKER = [
  { satker: "990101", kppn: "901", npwp: "000000000101000", akun: "811133", lokasi: "0151", dasar: 2418650000 },
  { satker: "990102", kppn: "901", npwp: "000000000102000", akun: "811134", lokasi: "0151", dasar: 1873420000 },
  { satker: "990215", kppn: "902", npwp: "000000000215000", akun: "811133", lokasi: "0251", dasar:  964380000 },
  { satker: "990238", kppn: "902", npwp: "000000000238000", akun: "811134", lokasi: "0254", dasar:  512760000 },
  { satker: "990317", kppn: "903", npwp: "000000000317000", akun: "811133", lokasi: "0351", dasar: 1326940000 },
  { satker: "990342", kppn: "903", npwp: "000000000342000", akun: "811133", lokasi: "0353", dasar:  238170000 },
  { satker: "990426", kppn: "904", npwp: "000000000426000", akun: "811134", lokasi: "0526", dasar:  781530000 },
  { satker: "990451", kppn: "904", npwp: "000000000451000", akun: "811133", lokasi: "0526", dasar:  405290000 },
  { satker: "990533", kppn: "905", npwp: "000000000533000", akun: "811134", lokasi: "0855", dasar: 1109870000 },
  { satker: "990568", kppn: "905", npwp: "000000000568000", akun: "811133", lokasi: "0855", dasar:  176440000 }
];
const IURAN_PREMI_SKP = [   /* data PFK ASABRI dari DIGIT Kemenkeu */
  { tahun: 2026, bulan: 9, berkas: "datapfk-ASABRI-2026-09.csv", diunggah: "05/10/2026 11.00" },
  { tahun: 2026, bulan: 8, berkas: "datapfk-ASABRI-2026-08.csv", diunggah: "04/09/2026 10.10" },
  { tahun: 2026, bulan: 7, berkas: "datapfk-ASABRI-2026-07.csv", diunggah: "05/08/2026 09.35" },
  { tahun: 2026, bulan: 6, berkas: "datapfk-ASABRI-2026-06.csv", diunggah: "03/07/2026 14.00" }
];

/* ===========================================================================
   32. IURAN PREMI — contoh peserta aktif untuk Daftar Premi
   ---------------------------------------------------------------------------
   Nama, NIK, dan NIP/NRP rekaan. Keadaan awal = Januari 2026; "ubah" berisi
   perubahan mulai bulan tertentu (naik pangkat / gaji berkala). MKG dalam
   bulan. Tunjangan istri 10% gaji pokok, anak 2% per anak (maks. 2).
   Tarif: JKK & JKM dari gaji pokok (REKAP_PREMI_TARIF, blok 30);
   THT 3,25% dan AIP 4,75% dari gaji pokok + tunjangan istri + anak.
   =========================================================================== */
const IURAN_PREMI_TARIF_THT_AIP = { tht: 325, aip: 475 };   /* per 10.000 */
const IURAN_PREMI_PESERTA = [
  { id: 1,  nama: "Agus Prasetyo",     nik: "3174010101850011", unor: "TNI AD", nrp: "21050123450185",     satker: "KODAM JAYA",               tglLahir: "1985-01-14", pangkat: "LETDA",          mkg: 218, gapok: 3248500, istri: true,  anak: 2, ubah: [{ bulan: 4, gapok: 3466400 }] },
  { id: 2,  nama: "Bayu Saputra",      nik: "3273020202900012", unor: "TNI AD", nrp: "31130456780290",     satker: "KODAM III/SILIWANGI",      tglLahir: "1990-02-02", pangkat: "Kopda",          mkg: 158, gapok: 2613700, istri: true,  anak: 1, ubah: [{ bulan: 7, gapok: 2695800 }] },
  { id: 3,  nama: "Dimas Nugroho",     nik: "3578030303880013", unor: "TNI AL", nrp: "18765/P",            satker: "KOARMADA II",              tglLahir: "1988-03-21", pangkat: "Kapten Laut",    mkg: 170, gapok: 4189200, istri: true,  anak: 2, ubah: [{ bulan: 10, pangkat: "Mayor Laut", gapok: 4573200 }] },
  { id: 4,  nama: "Eko Wibowo",        nik: "3172040404920014", unor: "TNI AL", nrp: "104523",             satker: "LANTAMAL III",             tglLahir: "1992-04-09", pangkat: "Sertu",          mkg: 134, gapok: 2856400, istri: false, anak: 0, ubah: [] },
  { id: 5,  nama: "Fajar Ramadhan",    nik: "3374050505870015", unor: "TNI AU", nrp: "532871",             satker: "LANUD ADI SOEMARMO",       tglLahir: "1987-05-30", pangkat: "Serka",          mkg: 192, gapok: 3150800, istri: true,  anak: 1, ubah: [{ bulan: 3, gapok: 3249900 }] },
  { id: 6,  nama: "Gilang Mahendra",   nik: "3671060606830016", unor: "TNI AU", nrp: "521904",             satker: "KOOPSUD I",                tglLahir: "1983-06-12", pangkat: "Letkol Pnb",     mkg: 242, gapok: 5146100, istri: true,  anak: 2, ubah: [] },
  { id: 7,  nama: "Hendra Kurniawan",  nik: "3174070707800017", unor: "POLRI",  nrp: "80070452",           satker: "POLDA METRO JAYA",         tglLahir: "1980-07-17", pangkat: "Aipda",          mkg: 290, gapok: 3919600, istri: true,  anak: 2, ubah: [{ bulan: 7, pangkat: "Aiptu", gapok: 4083200 }] },
  { id: 8,  nama: "Indah Permatasari", nik: "3275084808940018", unor: "POLRI",  nrp: "94080716",           satker: "POLDA JAWA BARAT",         tglLahir: "1994-08-08", pangkat: "Briptu",         mkg: 120, gapok: 2735300, istri: false, anak: 0, ubah: [{ bulan: 1, gapok: 2735300 }, { bulan: 8, pangkat: "Brigadir", gapok: 2904500 }] },
  { id: 9,  nama: "Joko Susilo",       nik: "3374090909780019", unor: "POLRI",  nrp: "78090338",           satker: "POLDA JAWA TENGAH",        tglLahir: "1978-09-25", pangkat: "AKP",            mkg: 314, gapok: 4780600, istri: true,  anak: 1, ubah: [] },
  { id: 10, nama: "Kartika Dewi",      nik: "3171105010860020", unor: "KEMHAN", nrp: "198610102010122001", satker: "BARANAHAN KEMHAN",         tglLahir: "1986-10-10", pangkat: "Penata (III/c)", mkg: 181, gapok: 3774200, istri: false, anak: 0, ubah: [{ bulan: 4, pangkat: "Penata Tk.I (III/d)", gapok: 3933800 }] },
  { id: 11, nama: "Lukman Hakim",      nik: "3276111111820021", unor: "KEMHAN", nrp: "198211112006041002", satker: "SEKRETARIAT JENDERAL",     tglLahir: "1982-11-11", pangkat: "Pembina (IV/a)", mkg: 236, gapok: 4395700, istri: true,  anak: 2, ubah: [{ bulan: 4, gapok: 4534200 }] },
  { id: 12, nama: "Maya Anggraini",    nik: "3175125212950022", unor: "KEMHAN", nrp: "199512122020122003", satker: "BADIKLAT KEMHAN",          tglLahir: "1995-12-12", pangkat: "Penata Muda (III/a)", mkg: 61, gapok: 2942600, istri: false, anak: 0, ubah: [{ bulan: 11, gapok: 3035300 }] }
];
