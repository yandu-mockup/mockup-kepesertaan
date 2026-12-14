/* ===========================================================================
   app.js — LOGIKA APLIKASI
   ---------------------------------------------------------------------------
   Bagian ini mengatur perilaku (navigasi, validasi, render tabel).
   Untuk sekadar mengubah isi data, edit data.js — bukan file ini.
   =========================================================================== */
"use strict";

/* --------------------------------------------------------------- utilitas */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rp  = n => "Rp " + Number(n).toLocaleString("id-ID");
const esc = s => String(s ?? "").replace(/[&<>"]/g,
  c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const resetFields = ids => ids.forEach(id => { const el = $(`#${id}`); if (el) el.value = ""; });
/* Ukuran berkas dari <input type="file"> → "12 KB" / "1,4 MB". */
const ukuranBerkas = b => {
  const n = Number(b) || 0;
  if (n < 1024)        return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
};

/* Role aktif dipilih lewat chip di navbar. Kewenangan yang dibedakan:
   Officer Bidang     → verifikasi, persetujuan, dan kelola referensi
                        (Pulminpes, Lojita, dan Pengembangan Manfaat —
                        ketiganya setara, diperiksa lewat roleOfficer());
   PIC UNOR/Kesatuan  → mengajukan atas nama kesatuannya;
   Kantor Cabang      → mengajukan dan memantau, tanpa hak persetujuan.

   Empat role pimpinan di bawah adalah jajaran Divisi Kepesertaan dan
   Pengembangan Manfaat (Kepala Divisi beserta tiga Kepala Bidang). Sampai
   kewenangan tiap layar ditetapkan, role ini membuka modul dalam mode baca:
   roleOfficer() yang menjaga tombol kelola/putuskan belum mencakup mereka. */
const ROLE_OFFICER_PULMINPES = "Officer Bidang Pulminpes";
const ROLE_OFFICER_LOJITA    = "Officer Bidang Lojita";
const ROLE_OFFICER_MANFAAT   = "Officer Bidang Pengembangan Manfaat";
const ROLE_OFFICER = [ROLE_OFFICER_PULMINPES, ROLE_OFFICER_LOJITA, ROLE_OFFICER_MANFAAT];
const ROLE_CABANG = "Kantor Cabang";
const ROLE_PIC    = "PIC UNOR/Kesatuan";
const ROLE_LAYANAN = "Divisi Layanan";
const ROLE_KADIV           = "Kepala Divisi Kepesertaan dan Pengembangan Manfaat";
const ROLE_KABID_LOJITA    = "Kepala Bidang Lojita";
const ROLE_KABID_PULMINPES = "Kepala Bidang Pulminpes";
const ROLE_KABID_MANFAAT   = "Kepala Bidang Pengembangan Manfaat";
const roleSaatIni = () => $("#top-role").value;
const roleOfficer = (role = roleSaatIni()) => ROLE_OFFICER.includes(role);

function toast(msg, kind = "") {
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.textContent = msg;
  $("#toast").appendChild(t);
  setTimeout(() => t.remove(), 3600);
}

/* ------------------------------------------------- salinan data yang hidup
   Data asli di data.js dibiarkan utuh; aplikasi bekerja di salinan ini
   supaya refresh browser selalu mengembalikan kondisi awal.              */
let dirtyRows  = DATA_LIST_KOTOR.map(r => ({ ...r, _err: { ...r._err } }));
let cleanRows  = [];
let bumRows    = DATA_BUM.map(r => ({ ...r }));
let bumPelunasanRows = DATA_BUM_PELUNASAN.map(r => ({ ...r }));
let distRows   = DATA_DISTRIBUSI.map(r => ({ ...r }));
let distOnlyBad = false;
let pmaBatchRows = DATA_PEMUTAKHIRAN_BATCH.map((r, i) => ({ ...r, _id: i }));
let peroranganRows  = DATA_PENDAFTARAN_PERORANGAN.map((r, i) => ({ ...r, _id: i }));
let uploadBatchRows = DATA_UPLOAD_BATCH.map((r, i) => ({ ...r, _id: i }));

/* --------------------------------------------------------- Nomor Agenda
   Selalu diterbitkan otomatis oleh sistem — tidak pernah diketik pengguna.
     Kolektif  : <NOMOR SURAT PENGANTAR>/<no urut>/<username>
     Perorangan: <no urut>/<username>
   Nomor urut berjalan satu deret untuk semua jenis pendaftaran; nilai awal
   melanjutkan data contoh di data.js.                                    */
let agendaSeq = peroranganRows.length + uploadBatchRows.length;
function nomorAgendaBaru(nomorSurat) {
  const urut = String(++agendaSeq).padStart(4, "0");
  const surat = (nomorSurat || "").trim();
  return `${surat ? surat + "/" : ""}${urut}/${PENGATURAN.username}`;
}

/* ------------------------------------------------------------------ router */
function go(id) {
  const layarLama = $(".screen.active");
  /* Meninggalkan wizard Pendaftaran Peserta Baru dengan isian yang belum
     disimpan: isinya sengaja dibiarkan utuh, cukup diberi tahu sekali. */
  if (layarLama && id !== "pendaftaran-perorangan" && id !== "pendaftaran-kolektif") {
    if (layarLama.id === "s-pendaftaran-perorangan" && ppDraftAda)
      toast(`Draft Pendaftaran ${ppDraftJenis()} masih tersimpan — lanjutkan dari menu Perorangan.`);
    if (layarLama.id === "s-pendaftaran-kolektif" && kolDraftAda)
      toast("Draft Pendaftaran Kolektif masih tersimpan — lanjutkan dari menu Kolektif.");
  }
  $$(".screen").forEach(s => s.classList.remove("active"));
  const el = $("#s-" + id);
  if (el) el.classList.add("active");
  $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.go === id));
  /* Buka semua grup induk (nav-parent) di sepanjang jalur menuju item yang aktif,
     supaya item tetap terlihat di sidebar meski tersarang beberapa level. */
  let climb = $(`.nav-item[data-go="${id}"]`);
  while (climb) {
    const children = climb.closest(".nav-children");
    if (!children) break;
    const parentBtn = children.previousElementSibling;
    if (parentBtn && parentBtn.classList.contains("nav-parent")) {
      parentBtn.setAttribute("aria-expanded", "true");
      children.hidden = false;
    }
    climb = parentBtn;
  }
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "instant" });
  if (id === "alih-status") alihStatusGotoView("list");
  if (id === "spp-pengajuan") sppPengajuanIntro();
  if (id === "spp-approval") sppaTampilkanDaftar();
  if (id === "spp-bersih")   renderSppBersih();
  if (id === "daerah") daerahGotoView("list");
  if (id === "satuan-kerja") skrGotoView("list");
  if (id === "pendaftaran-nominatif") nominatifGotoView("list");
  if (id === "pendaftaran-approval-surat") { renderApprovalSurat(); apsuGotoView("list"); }
  if (id === "dapem")        { renderDapemMetrics(); renderDapemList(); }
  if (id === "dapem-proses")   renderDapemProses();
  if (id === "dapem-validasi") renderValidasiKep();
  if (id === "dapem-keuangan") renderKeuangan();
  if (id === "upload-rekening") { urGotoList(); renderUploadRekening(); }
  if (id.startsWith("lap-")) renderLaporan(id);
  if (id === "ip-daftar") ipDaftarView("list");
  if (id === "ip-tht") ipBnbaView("list");
  if (id === "ip-skp") ipSkpView("list");
  if (id === "rekap-premi") rpGotoView("rp", "list");
  if (id === "rekap-premi-verifikasi") rpGotoView("rv", "list");
  if (id.startsWith("rm-")) rmRender(id);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go]");
  if (b && !b.disabled) go(b.dataset.go);
});
$("#burger").onclick = () => $("#sidebar").classList.toggle("open");

/* ------------------------------------------------------------------- modal */
function openModal()  { $("#modal-bg").classList.add("open");    document.body.style.overflow = "hidden"; }
function closeModal() {
  $("#modal-bg .modal").classList.remove("modal-lg");   /* ukuran pop up lebar kembali normal */
  $("#modal-bg").classList.remove("open"); document.body.style.overflow = "";
  /* Ikon judul bersifat opsional — selalu dikosongkan supaya modal berikutnya
     tidak ikut kebagian ikon milik modal sebelumnya. */
  $("#modal-ico").style.display = "none";
  $("#modal-ico").textContent   = "";
  $("#modal-ico").className     = "modal-ico";   /* buang nada warn/bad */
}

/* Modal konfirmasi umum (mengganti window.confirm() bawaan browser supaya
   tampilannya konsisten dengan desain aplikasi). onConfirm dipanggil setelah
   modal ditutup jika pengguna menekan tombol konfirmasi. */
function confirmModal(message, onConfirm, opts = {}) {
  $("#modal-title").textContent = opts.title || "Konfirmasi";
  $("#modal-sub").textContent   = "";
  $("#modal-ico").style.display = "";
  $("#modal-ico").textContent   = opts.icon || "⚠";
  $("#modal-body").innerHTML = `
    <div style="font-size:13px;color:var(--body);line-height:1.5;margin-bottom:18px">${esc(message)}</div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="confirm-modal-batal">${esc(opts.batalLabel || "Batal")}</button>
      <button class="btn ${opts.okClass || "btn-danger-solid"}" id="confirm-modal-ok">${esc(opts.okLabel || "Hapus")}</button>
    </div>`;
  openModal();
  $("#confirm-modal-batal").onclick = closeModal;
  $("#confirm-modal-ok").onclick = () => { closeModal(); onConfirm(); };
}
$("#modal-x").onclick = closeModal;
$("#modal-bg").onclick = e => { if (e.target.id === "modal-bg") closeModal(); };
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  closeModal();
  if ($("#ru-detail-overlay").classList.contains("open")) $("#ru-detail-overlay").classList.remove("open");
});

/* ================================================= UTILITAS BERSAMA
   Pembantu kecil yang dipakai lintas modul: format angka & tanggal,
   registry berkas untuk tombol Preview, dan baris ringkasan review. */
const angkaSaja = v => (v || "").replace(/\D/g, "");
const parseNum  = v => Number(angkaSaja(v)) || 0;

const BULAN_ID = ["Januari","Februari","Maret","April","Mei","Juni","Juli",
  "Agustus","September","Oktober","November","Desember"];
const HARI_ID  = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];

function fmtTgl(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${+d} ${BULAN_ID[+m - 1]} ${y}`;
}
function fmtTglHariIni() {
  const d = new Date();
  return `${HARI_ID[d.getDay()]}, ${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
}
/* Tanggal hari ini dalam format ISO — pasangan fmtTgl() untuk baris baru */
function isoHariIni() {
  const d = new Date(), p2 = v => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}

/* ------------------------------------------------------- preview file unggahan
   File asli (bukan cuma nama-nya) disimpan di registry ini supaya tombol
   "Preview" di halaman Review & Simpan / Detail bisa membuka isinya —
   tetap berfungsi walau snapshot-nya sudah disimpan ke baris pengajuan. */
let filePreviewRegistry = {};
let filePreviewSeq = 0;
function registerFile(file) {
  if (!file) return null;
  const id = `fp${filePreviewSeq++}`;
  filePreviewRegistry[id] = file;
  return id;
}

function openFilePreview(id) {
  const file = filePreviewRegistry[id];
  if (!file) { toast("File tidak ditemukan untuk dipratinjau.", "bad"); return; }
  const url     = URL.createObjectURL(file);
  const isImage = file.type.startsWith("image/");
  const isPdf   = file.type === "application/pdf";

  $("#modal-title").textContent = "Preview Dokumen";
  $("#modal-sub").textContent   = file.name;
  $("#modal-body").innerHTML = `
    <div style="text-align:center;background:var(--field);border-radius:9px;overflow:hidden;${isImage || isPdf ? "" : "padding:36px 16px"}">
      ${isImage
        ? `<img src="${url}" alt="${esc(file.name)}" style="max-width:100%;max-height:60vh;display:block;margin:0 auto">`
        : isPdf
        ? `<iframe src="${url}" style="width:100%;height:60vh;border:0"></iframe>`
        : `<div style="color:var(--muted)"><div style="font-size:32px;margin-bottom:10px">📄</div>Preview tidak tersedia untuk tipe file ini. Gunakan tombol unduh untuk melihat isinya.</div>`}
    </div>
    <div class="form-actions">
      <a class="btn btn-ghost" href="${url}" download="${esc(file.name)}">⤓ Unduh</a>
      <button class="btn btn-primary" id="fp-close">Tutup</button>
    </div>`;
  openModal();
  $("#fp-close").onclick = closeModal;
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-preview-file]");
  if (b) openFilePreview(b.dataset.previewFile);
});

/* Preview untuk berkas yang sudah tersimpan sebagai data (bukan File live di
   browser) — cth. berkas pada baris pengajuan Approval. Cuma nama file yang
   tersimpan, jadi ditampilkan sebagai placeholder, bukan isi dokumen asli. */
function openFilePreviewByName(name) {
  $("#modal-title").textContent = "Preview Dokumen";
  $("#modal-sub").textContent   = name;
  $("#modal-body").innerHTML = `
    <div style="text-align:center;background:var(--field);border-radius:9px;padding:36px 16px">
      <div style="color:var(--muted)"><div style="font-size:32px;margin-bottom:10px">📄</div>${esc(name)}<br>Preview tidak tersedia untuk data contoh ini.</div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="fp-close">Tutup</button>
    </div>`;
  openModal();
  $("#fp-close").onclick = closeModal;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-preview-name]");
  if (b) openFilePreviewByName(b.dataset.previewName);
});

function reviewField(label, value, span2 = false, previewId = null) {
  return `<div class="field ${span2 ? "span2" : ""}">
    <label class="fl">${esc(label)}</label>
    <div class="t-strong" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <span>${esc(value || "-")}</span>
      ${previewId ? `<button class="btn btn-ghost btn-sm" type="button" data-preview-file="${previewId}">👁 Preview</button>` : ""}
    </div>
  </div>`;
}

/* ================================================================ DASHBOARD */
function renderDashboard() {
  $("#dash-metrics").innerHTML = DATA_DASHBOARD.map(m => `
    <div class="metric">
      <div class="metric-lbl">${esc(m.label)}</div>
      <div class="metric-val ${m.warna === "bad" ? "bad" : ""}">${esc(m.nilai)}</div>
      <div class="metric-sub ${esc(m.warna)}">${esc(m.sub)}</div>
    </div>`).join("");
}

/* ===================================================== SIDEBAR: expand/collapse nav-parent
   Generik untuk semua grup sub modul bertingkat (mis. Check dan Booking, Pinjaman). */
$$(".nav-parent").forEach(btn => {
  btn.onclick = () => {
    const open     = btn.getAttribute("aria-expanded") === "true";
    const children = btn.nextElementSibling;
    btn.setAttribute("aria-expanded", open ? "false" : "true");
    if (children && children.classList.contains("nav-children")) children.hidden = open;
  };
});

/* ------------------------------------------------------ stepper 3 tahapan */
function gotoStep(n) {
  [1, 2, 3].forEach(i => {
    $("#step-" + i).style.display = i === n ? "" : "none";
    const b = $(`.step[data-step="${i}"]`);
    b.classList.toggle("active", i === n);
    b.classList.toggle("done",   i <  n);
  });
  if (n === 2) dirtyGotoView("rekap");
  kolDraftStep = n;                   /* diingat supaya draft bisa dilanjutkan di langkah yang sama */
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$$("[data-step-go]").forEach(b => b.onclick = () => gotoStep(+b.dataset.stepGo));
$$(".step[data-step]").forEach(b => {
  b.onclick = () => { if (!b.disabled) gotoStep(+b.dataset.step); };
  if (b.dataset.step !== "1") b.disabled = true;
});

/* Berkas asli diunduh lewat atribut href/download pada tombolnya (lihat
   index.html); handler ini hanya menampilkan notifikasi. */
$("#btn-template").onclick = () => toast("Template Pendaftaran Peserta Kolektif diunduh.");
/* Berkas dipilih dari komputer pengguna lewat <input type="file"> tersembunyi.
   Isinya tidak benar-benar dibaca — prototipe selalu memakai DATA_LIST_KOTOR
   sebagai hasil validasi; yang diambil dari berkas asli hanya namanya. */
$("#btn-upload").onclick = () => $("#k-file-batch").click();
$("#k-file-batch").onchange = e => {
  const file = e.target.files && e.target.files[0];
  /* Dikosongkan supaya memilih berkas yang sama lagi tetap memicu onchange. */
  e.target.value = "";
  if (!file) return;
  konfirmasiUploadKolektif(file, () => prosesUploadKolektif(file));
};

/* Berkas baru diproses setelah dikonfirmasi, supaya pengguna sempat
   membatalkan kalau yang terpilih ternyata berkas yang salah. */
function konfirmasiUploadKolektif(file, onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Upload";
  $("#modal-sub").textContent   = "";
  $("#modal-body").innerHTML = `
    <div class="metric" style="margin-bottom:16px">
      <div class="metric-lbl">Nama File</div>
      <div class="metric-val" style="font-size:14px">${esc(file.name)} (${ukuranBerkas(file.size)})</div>
    </div>
    <div class="hint" style="margin:0">Apakah Anda yakin akan memproses file registrasi kolektif ini? File akan diparse dan divalidasi per baris.</div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="ku-batal">Batal</button>
      <button class="btn btn-primary" id="ku-konfirmasi">Ya, Upload</button>
    </div>`;
  openModal();
  $("#ku-batal").onclick = closeModal;
  $("#ku-konfirmasi").onclick = () => { closeModal(); onConfirm(); };
}

function prosesUploadKolektif(file) {
  $("#up-title").textContent = file.name;
  $("#up-sub").textContent = `${dirtyRows.length} baris terbaca — ${dirtyRows.length} memerlukan revisi, 0 siap disubmit`;
  $("#to-step2").disabled = false;
  $(`.step[data-step="2"]`).disabled = false;
  toast(`File tervalidasi. ${dirtyRows.length} data masuk List Kotor.`, "bad");
}
$("#to-step2").onclick = () => { renderDirtyRekap(); gotoStep(2); };
$("#to-step3").onclick = () => {
  if (dirtyRows.length) { toast(`Masih ada ${dirtyRows.length} data yang perlu direvisi.`, "bad"); return; }
  $(`.step[data-step="3"]`).disabled = false;
  renderClean(); gotoStep(3);
};
$("#btn-export-dirty").onclick = () => toast("Rekap data bermasalah diekspor ke Excel.");
$("#btn-export-rekap").onclick = () => toast("Rekap List Kotor diekspor ke Excel.");
$("#btn-export-clean").onclick = () => toast("Data siap submit diekspor ke Excel.");

/* ============================================= PEREMAJAAN DATA » PEMUTAKHIRAN DATA */

function pmdGotoView(view) {
  $("#pmd-page-head").style.display           = view === "riwayat-detail" ? "none" : "";
  $("#pmd-riwayat-view").style.display        = view === "riwayat"        ? "" : "none";
  $("#pmd-riwayat-detail-view").style.display = view === "riwayat-detail" ? "" : "none";
  $("#pmd-wizard-view").style.display         = view === "wizard"         ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let pmdRiwayatPage = 1;
function renderPmdRiwayat() {
  const fBatch  = ($("#pmd-riwayat-f-batch").value || "").toLowerCase();
  const fJenis  = $("#pmd-riwayat-f-jenis").value;
  const fStatus = $("#pmd-riwayat-f-status").value;

  const rows = pmaBatchRows.filter(r =>
    (fJenis === "all" || r.jenis === fJenis) &&
    (fStatus === "all" || r.status === fStatus) &&
    (!fBatch || r.noBatch.toLowerCase().includes(fBatch)));

  const pageSize   = +$("#pmd-riwayat-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (pmdRiwayatPage > totalPages) pmdRiwayatPage = totalPages;
  const start    = (pmdRiwayatPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#pmd-riwayat-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td class="t-strong">${esc(r.noBatch)}</td>
      <td>${esc(pemutakhiranJenisLabel(r.jenis))}</td>
      <td>${esc(r.unor || "-")}</td>
      <td><span class="pill ${pillPemutakhiran(r.status)}">${esc(r.status.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-pmd-riwayat-detail="${r._id}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="6"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#pmd-riwayat-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;

  $("#pmd-riwayat-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === pmdRiwayatPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-pmd-riwayat-page="${p}">${p}</button>
  `).join("");
}
renderPmdRiwayat();

/* Progres 2 tahap batch pemutakhiran. Status "Disetujui" di modul ini setara
   "Diterima" di sub modul Pendaftaran, jadi bentuk steppernya sama persis —
   cukup dipetakan, tidak perlu fungsi tahapan sendiri. */
function pmdProgressSteps(status) {
  return ppProgressSteps(status === "Disetujui" ? "Diterima" : status);
}

function pmdShowRiwayatDetail(batch) {
  $("#pmd-riwayat-detail-sub").textContent = `${batch.noBatch} — ${pemutakhiranJenisLabel(batch.jenis)}`;
  renderProgressSteps("pmd-riwayat-detail-progress", pmdProgressSteps(batch.status));
  const { head, body } = pemutakhiranRowsTableParts(batch);
  $("#pmd-riwayat-detail-head").innerHTML = head;
  $("#pmd-riwayat-detail-body").innerHTML = body;
  pmdGotoView("riwayat-detail");
}

$("#pmd-riwayat-cari").onclick = () => { pmdRiwayatPage = 1; renderPmdRiwayat(); };
$("#pmd-riwayat-page-size").onchange = () => { pmdRiwayatPage = 1; renderPmdRiwayat(); };
$("#pmd-riwayat-detail-kembali").onclick = () => pmdGotoView("riwayat");
$("#btn-export-pmd-riwayat").onclick = () => toast("Riwayat pemutakhiran data diekspor ke Excel.");
$("#btn-pmd-baru").onclick = () => {
  pmdResetUpload();
  $(`.step[data-pmd-step="2"]`).disabled = true;
  pmdGotoStep(1);
  pmdGotoView("wizard");
};
$("#pmd-batal").onclick = () => pmdGotoView("riwayat");

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-pmd-riwayat-detail]");
  if (bDetail) { pmdShowRiwayatDetail(pmaBatchRows.find(x => x._id === +bDetail.dataset.pmdRiwayatDetail)); return; }

  const bPage = e.target.closest("[data-pmd-riwayat-page]");
  if (bPage) { pmdRiwayatPage = +bPage.dataset.pmdRiwayatPage; renderPmdRiwayat(); }
});

function pmdGotoStep(n) {
  [1, 2].forEach(i => {
    $("#pmd-step-" + i).style.display = i === n ? "" : "none";
    const b = $(`.step[data-pmd-step="${i}"]`);
    b.classList.toggle("active", i === n);
    b.classList.toggle("done",   i <  n);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$(".step[data-pmd-step]").forEach(b => {
  b.onclick = () => { if (!b.disabled) pmdGotoStep(+b.dataset.pmdStep); };
});

function pmdResetUpload() {
  $("#pmd-dropzone").classList.remove("has-file");
  $("#pmd-file-title").textContent = "Tarik file ke sini atau klik untuk memilih";
  $("#pmd-file-sub").textContent   = "Format .xlsx, maksimal 5 MB";
  $("#pmd-btn-validasi").disabled  = true;
}

/* Judul dan berkas tombol "⤓ Unduh" mengikuti Jenis Pemutakhiran Data yang
   dipilih; berkas asli diunduh lewat atribut href/download pada tombolnya. */
function pmdSetTemplate(jenisKey) {
  const jenis = DATA_PEREMAJAAN[jenisKey];
  $("#pmd-template-title").textContent = jenis.templateNama;
  const tombol = $("#pmd-btn-template");
  tombol.href = encodeURIComponent(jenis.templateFile);
  tombol.setAttribute("download", jenis.templateFile);
}

$("#pmd-jenis").onchange = () => {
  pmdSetTemplate($("#pmd-jenis").value);
  pmdResetUpload();
};
pmdSetTemplate($("#pmd-jenis").value);

$("#pmd-btn-template").onclick = () => toast(`${DATA_PEREMAJAAN[$("#pmd-jenis").value].templateNama} diunduh.`);

/* Simulasi unggah berkas: modal berisi bilah progres yang berjalan sampai 100%,
   lalu menutup sendiri dan menandai dropzone sudah berisi berkas. Menutup modal
   di tengah jalan (× atau klik latar) membatalkan unggahan. */
function pmdMulaiUpload(namaFile, onSelesai) {
  $("#modal-title").textContent = "Mengunggah Berkas";
  $("#modal-sub").textContent   = namaFile;
  $("#modal-body").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
      <div style="font-size:13px;font-weight:600" id="pmd-up-state">Mengunggah…</div>
      <div style="font-size:12px;color:var(--muted)" id="pmd-up-pct">0%</div>
    </div>
    <div class="progress-track"><div class="progress-fill" id="pmd-up-fill"></div></div>
    <div class="hint" style="margin:0" id="pmd-up-note">Jangan menutup jendela ini sampai unggahan selesai.</div>`;
  openModal();

  let pct = 0;
  const timer = setInterval(() => {
    /* Modal ditutup pengguna → batalkan unggahan. */
    if (!$("#modal-bg").classList.contains("open")) {
      clearInterval(timer);
      toast("Unggahan dibatalkan.", "bad");
      return;
    }
    pct = Math.min(100, pct + 7 + Math.random() * 11);
    const bulat = Math.round(pct);
    $("#pmd-up-fill").style.width = `${bulat}%`;
    $("#pmd-up-pct").textContent  = `${bulat}%`;
    if (pct < 100) return;

    clearInterval(timer);
    $("#pmd-up-fill").style.background = "var(--green)";
    $("#pmd-up-state").textContent = "✓ Berkas berhasil diunggah";
    $("#pmd-up-note").textContent  = "Berkas siap divalidasi.";
    setTimeout(() => { closeModal(); onSelesai(); }, 700);
  }, 180);
}

$("#pmd-dropzone").onclick = () => {
  const jenisKey = $("#pmd-jenis").value;
  const namaFile = `data_${jenisKey}_peserta.xlsx`;
  pmdMulaiUpload(namaFile, () => {
    $("#pmd-dropzone").classList.add("has-file");
    $("#pmd-file-title").textContent = namaFile;
    $("#pmd-file-sub").textContent   = `${DATA_PEREMAJAAN[jenisKey].rows.length} baris terbaca — siap divalidasi`;
    $("#pmd-btn-validasi").disabled  = false;
  });
};

$("#pmd-btn-validasi").onclick = () => {
  const data  = DATA_PEREMAJAAN[$("#pmd-jenis").value];
  const total = data.rows.length;
  const valid          = data.rows.filter(r => r.status === "valid").length;
  const tanpaPerubahan = data.rows.filter(r => r.status === "tanpa-perubahan").length;
  const ditolak        = data.rows.filter(r => r.status === "ditolak").length;

  $("#pmd-metrics").innerHTML = `
    <div class="metric">
      <div class="metric-lbl">TOTAL BARIS</div>
      <div class="metric-val navy">${total}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">VALID</div>
      <div class="metric-val ok">${valid}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">TANPA PERUBAHAN</div>
      <div class="metric-val">${tanpaPerubahan}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">DITOLAK</div>
      <div class="metric-val bad">${ditolak}</div>
    </div>`;

  $("#pmd-alert-warn").style.display = valid === 0 ? "" : "none";

  const rowsDitolak = data.rows.filter(r => r.status === "ditolak");
  if (rowsDitolak.length) {
    $("#pmd-error-head").innerHTML =
      `<th>Baris</th>` + data.kolomError.map(k => `<th>${esc(k)}</th>`).join("") + `<th>Alasan Ditolak</th>`;
    $("#pmd-error-body").innerHTML = rowsDitolak.map(r => `
      <tr>
        <td>${data.rows.indexOf(r) + 1}</td>
        ${r.nilai.slice(0, data.kolomError.length).map(v => `<td>${esc(v)}</td>`).join("")}
        <td class="bad-txt">${r.alasan.map(a => `• ${esc(a)}`).join("<br>")}</td>
      </tr>`).join("");
    $("#pmd-error-body").closest(".tbl-wrap").style.display = "";
    $("#pmd-error-empty").style.display = "none";
  } else {
    $("#pmd-error-body").innerHTML = "";
    $("#pmd-error-body").closest(".tbl-wrap").style.display = "none";
    $("#pmd-error-empty").style.display = "";
  }

  $("#pmd-submit").disabled = valid === 0 || ditolak > 0;

  $(`.step[data-pmd-step="2"]`).disabled = false;
  pmdGotoStep(2);
  toast(`File tervalidasi. ${valid} dari ${total} baris siap disubmit.`, valid ? "ok" : "bad");
};

$("#pmd-kembali").onclick = () => { pmdResetUpload(); pmdGotoStep(1); };

$("#pmd-export").onclick = () => toast("Rekap hasil validasi diekspor ke Excel.");

const BULAN_ID_SHORT = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ags","Sep","Okt","Nov","Des"];
function pmdFmtWaktuBatch(d) {
  const pad = n => String(n).padStart(2, "0");
  return `${d.getDate()} ${BULAN_ID_SHORT[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/* Nomor batch: UNOR/Bulan/Tahun/Nomor Urut — mis. TNI-AD/08/2026/0001.
   Nomor urut berjalan per UNOR untuk bulan dan tahun yang sama. */
function pmdGenerateBatchNo(unor, d) {
  const pad = n => String(n).padStart(2, "0");
  const awalan = `${unor}/${pad(d.getMonth() + 1)}/${d.getFullYear()}/`;
  const urut   = pmaBatchRows.filter(r => r.noBatch.startsWith(awalan)).length + 1;
  return awalan + String(urut).padStart(4, "0");
}

$("#pmd-submit").onclick = () => {
  if ($("#pmd-submit").disabled) return;
  const jenisKey = $("#pmd-jenis").value;
  const jenis    = DATA_PEREMAJAAN[jenisKey];
  const unor     = $("#pmd-unor").value;
  const now      = new Date();

  pmaBatchRows.unshift({
    _id: pmaBatchRows.length ? Math.max(...pmaBatchRows.map(r => r._id)) + 1 : 0,
    noBatch:     pmdGenerateBatchNo(unor, now),
    jenis:       jenisKey,
    waktu:       pmdFmtWaktuBatch(now),
    userUpload:  PENGATURAN.namaUser,
    unor:        unor,
    jumlahBaris: jenis.rows.length,
    status:      "Pending",
    kolom:       jenis.kolom,
    rows:        jenis.rows.map(r => ({ ...r }))
  });
  renderPeremajaanApproval();
  renderPmdRiwayat();

  toast(`Pemutakhiran "${jenis.label}" berhasil disubmit dan diteruskan ke persetujuan.`, "ok");
  pmdResetUpload();
  $(`.step[data-pmd-step="2"]`).disabled = true;
  pmdGotoStep(1);
  pmdGotoView("riwayat");
};

/* ==================================================== PEREMAJAAN DATA » APPROVAL PEMUTAKHIRAN DATA */

function pillPemutakhiran(s) {
  return s === "Disetujui" ? "pill-ok" : s === "Ditolak" ? "pill-bad" : "pill-warn";
}
function pemutakhiranJenisLabel(jenisKey) {
  return DATA_PEREMAJAAN[jenisKey] ? DATA_PEREMAJAAN[jenisKey].label : jenisKey;
}
function pemutakhiranStatusPill(s) {
  return s === "valid" ? "pill-ok" : s === "ditolak" ? "pill-bad" : "pill-warn";
}
function pemutakhiranStatusLabel(s) {
  return s === "valid" ? "Valid" : s === "ditolak" ? "Ditolak" : "Tanpa Perubahan";
}
/* Tabel baris data yang diunggah — dipakai bersama di Detail riwayat sub
   modul Pemutakhiran Data (baca saja) dan Detail Approval Pemutakhiran Data
   (dilengkapi tombol Setujui/Tolak). */
function pemutakhiranRowsTableParts(batch) {
  const head = `<th>Baris</th>` + (batch.kolom || []).map(k => `<th>${esc(k)}</th>`).join("") + `<th>Status</th><th>Keterangan</th>`;
  const body = (batch.rows || []).map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      ${r.nilai.map(v => `<td>${esc(v)}</td>`).join("")}
      <td><span class="pill ${pemutakhiranStatusPill(r.status)}">${esc(pemutakhiranStatusLabel(r.status))}</span></td>
      <td>${r.alasan ? r.alasan.map(a => `• ${esc(a)}`).join("<br>") : "-"}</td>
    </tr>`).join("");
  return { head, body };
}

function pmaGotoView(view) {
  $("#pma-page-head").style.display   = view === "detail" ? "none" : "";
  $("#pma-list-view").style.display   = view === "list"   ? "" : "none";
  $("#pma-detail-view").style.display = view === "detail" ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let pmaPage = 1;
function renderPeremajaanApproval() {
  const fBatch  = ($("#pma-f-batch").value  || "").toLowerCase();
  const fJenis  = $("#pma-f-jenis").value;
  const fStatus = $("#pma-f-status").value;

  const rows = pmaBatchRows.filter(r =>
    (fJenis === "all" || r.jenis === fJenis) &&
    (fStatus === "all" || r.status === fStatus) &&
    (!fBatch || r.noBatch.toLowerCase().includes(fBatch)));

  const pageSize   = +$("#pma-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (pmaPage > totalPages) pmaPage = totalPages;
  const start    = (pmaPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#pma-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td class="t-strong">${esc(r.noBatch)}</td>
      <td>${esc(pemutakhiranJenisLabel(r.jenis))}</td>
      <td>${esc(r.waktu)}</td>
      <td>${esc(r.userUpload || "-")}</td>
      <td>${r.jumlahBaris}</td>
      <td><span class="pill ${pillPemutakhiran(r.status)}">${esc(r.status.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-pma-detail="${r._id}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#pma-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;

  $("#pma-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === pmaPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-pma-page="${p}">${p}</button>
  `).join("");
}
renderPeremajaanApproval();

$("#pma-cari").onclick = () => { pmaPage = 1; renderPeremajaanApproval(); };
$("#pma-page-size").onchange = () => { pmaPage = 1; renderPeremajaanApproval(); };
$("#pma-detail-kembali").onclick = () => pmaGotoView("list");

function pmaShowDetail(r) {
  $("#pma-detail-sub").textContent = `${r.noBatch} — ${pemutakhiranJenisLabel(r.jenis)}`;
  renderProgressSteps("pma-detail-progress", pmdProgressSteps(r.status));
  const { head, body } = pemutakhiranRowsTableParts(r);
  $("#pma-detail-head").innerHTML = head;
  $("#pma-detail-body").innerHTML = body;
  $("#pma-detail-actions").innerHTML = r.status === "Pending" ? `
    <button class="btn btn-danger-solid" id="pma-tolak">✕ Tolak</button>
    <button class="btn btn-success" id="pma-setuju">✓ Setujui</button>` : "";
  pmaGotoView("detail");

  $("#pma-setuju") && ($("#pma-setuju").onclick = () => {
    pmaConfirmSetujui(r, catatan => {
      r.status = "Disetujui";
      r.catatanApproval = catatan;
      renderPeremajaanApproval();
      renderPmdRiwayat();
      pmaGotoView("list");
      toast(`Batch ${r.noBatch} disetujui.`, "ok");
    });
  });

  $("#pma-tolak") && ($("#pma-tolak").onclick = () => {
    pmaConfirmTolak(r, alasan => {
      r.status = "Ditolak";
      r.catatanApproval = alasan;
      renderPeremajaanApproval();
      renderPmdRiwayat();
      pmaGotoView("list");
      toast(`Batch ${r.noBatch} ditolak.`, "bad");
    });
  });
}

function pmaConfirmSetujui(batch, onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Persetujuan Batch";
  $("#modal-sub").textContent   = batch.noBatch;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Catatan Persetujuan (Opsional)</label>
      <textarea class="inp" id="pma-catatan-setuju" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan catatan persetujuan (opsional)"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="pma-setuju-batal">Batal</button>
      <button class="btn btn-success" id="pma-setuju-konfirmasi">✓ Setujui</button>
    </div>`;
  openModal();
  $("#pma-setuju-batal").onclick = closeModal;
  $("#pma-setuju-konfirmasi").onclick = () => {
    const catatan = $("#pma-catatan-setuju").value.trim();
    closeModal();
    onConfirm(catatan);
  };
}
function pmaConfirmTolak(batch, onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Penolakan Batch";
  $("#modal-sub").textContent   = batch.noBatch;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Alasan Penolakan <span class="req">*</span></label>
      <textarea class="inp" id="pma-alasan-tolak" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan alasan penolakan batch ini..."></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="pma-tolak-batal">Batal</button>
      <button class="btn btn-danger-solid" id="pma-tolak-konfirmasi">✕ Tolak Batch</button>
    </div>`;
  openModal();
  $("#pma-tolak-batal").onclick = closeModal;
  $("#pma-tolak-konfirmasi").onclick = () => {
    const alasan = $("#pma-alasan-tolak").value.trim();
    if (!alasan) { toast("Alasan penolakan wajib diisi.", "bad"); return; }
    closeModal();
    onConfirm(alasan);
  };
}

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-pma-detail]");
  if (bDetail) { pmaShowDetail(pmaBatchRows.find(x => x._id === +bDetail.dataset.pmaDetail)); return; }

  const bPage = e.target.closest("[data-pma-page]");
  if (bPage) { pmaPage = +bPage.dataset.pmaPage; renderPeremajaanApproval(); }
});

/* -------------------------------------------------------- List Kotor: 3 tampilan
   2a. Rekap List Kotor (per kategori kesalahan) → 2b. Daftar Peserta per
   Kesalahan → 2c. Halaman Revisi Data Peserta (bukan modal). */
let dirtyFilterMsg   = null;  // kesalahan yang sedang difilter di tampilan 2b
let dirtyRevisiIndex = null;  // index dirtyRows yang sedang direvisi di 2c

function dirtyGotoView(view) {
  $("#dirty-rekap-view").style.display  = view === "rekap"  ? "" : "none";
  $("#dirty-list-view").style.display   = view === "list"   ? "" : "none";
  $("#dirty-revisi-view").style.display = view === "revisi" ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* 2a. Rekap List Kotor — mengelompokkan dirtyRows per pesan kesalahan */
function renderDirtyRekap() {
  const jumlahPerKesalahan = {};
  dirtyRows.forEach(r => {
    if (!r._err) return;
    Object.values(r._err).forEach(msg => {
      jumlahPerKesalahan[msg] = (jumlahPerKesalahan[msg] || 0) + 1;
    });
  });
  const kesalahan = Object.entries(jumlahPerKesalahan);

  $("#dirty-rekap-body").innerHTML = kesalahan.length ? kesalahan.map(([msg, jumlah], i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(msg)}</td>
      <td>${jumlah} Data</td>
      <td><button class="btn btn-info btn-sm" data-dirty-detail="${esc(msg)}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="4"><div class="empty"><h4>Tidak ada data bermasalah</h4><p>Semua baris sudah lolos validasi.</p></div></td></tr>`;

  $("#dirty-msg").textContent = dirtyRows.length
    ? `Ditemukan ${dirtyRows.length} data pada file batch yang diupload memerlukan revisi`
    : "Semua data sudah diperbaiki. Lanjutkan ke tahap Preview & Simpan.";
  $("#dirty-alert").className = dirtyRows.length ? "alert alert-bad" : "alert alert-ok";
  $("#to-step3").disabled = dirtyRows.length > 0;
}

/* 2b. Daftar Peserta per Kesalahan — tabel sama seperti List Kotor lama,
   difilter ke baris yang mengandung pesan kesalahan yang dipilih */
function renderDirtyList() {
  $("#dirty-head").innerHTML =
    FIELDS.map((f, i) => `<th class="${i === 0 ? "stick-l" : ""}">${esc(f[1])}</th>`).join("") +
    `<th class="stick-r">AKSI</th>`;

  const rows = dirtyRows.filter(r => r._err && Object.values(r._err).includes(dirtyFilterMsg));

  $("#dirty-body").innerHTML = rows.length ? rows.map(r => {
    const idx = dirtyRows.indexOf(r);
    const tds = FIELDS.map((f, i) => {
      const bad = r._err && r._err[f[0]];
      const cls = (i === 0 ? "stick-l " : "") + (i < 2 ? "t-strong" : "");
      return `<td class="${cls}" ${bad ? 'style="color:var(--red);font-weight:600"' : ""}>${esc(r[f[0]])}</td>`;
    }).join("");
    return `<tr>${tds}<td class="stick-r"><button class="btn btn-primary btn-sm btn-pill" data-revisi="${idx}">Revisi</button></td></tr>`;
  }).join("")
  : `<tr><td colspan="${FIELDS.length + 1}"><div class="empty"><h4>Tidak ada data bermasalah</h4><p>Semua baris untuk kategori ini sudah diperbaiki.</p></div></td></tr>`;

  $("#dirty-list-sub").textContent = `Kesalahan: ${dirtyFilterMsg} — ${rows.length} data`;
  $("#dirty-count").textContent = `menampilkan ${rows.length} dari ${rows.length} data bermasalah`;
}

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-dirty-detail]");
  if (bDetail) {
    dirtyFilterMsg = bDetail.dataset.dirtyDetail;
    renderDirtyList();
    dirtyGotoView("list");
    return;
  }
  const bRevisi = e.target.closest("[data-revisi]");
  if (bRevisi) openRevisi(+bRevisi.dataset.revisi);
});

$("#dirty-list-kembali").onclick = () => { renderDirtyRekap(); dirtyGotoView("rekap"); };

/* 2c. Halaman Revisi Data Peserta — halaman penuh (bukan modal) */
function openRevisi(i) {
  const r = dirtyRows[i];
  const badge = r._err ? Object.values(r._err)[0] : "";
  dirtyRevisiIndex = i;

  $("#dirty-revisi-sub").textContent = `Baris ${i + 1} — ${r.nama} · perbaiki field bermasalah lalu simpan`;
  $("#dirty-revisi-badge").innerHTML = badge
    ? `<div class="alert alert-bad"><span>⚠</span><span>${esc(badge)}</span></div>` : "";
  $("#dirty-revisi-fields").innerHTML = FIELDS.map(f => {
    const bad  = r._err && r._err[f[0]];
    const wide = FIELD_LEBAR.includes(f[0]) ? "span2" : "";
    return `<div class="field ${bad ? "err" : ""} ${wide}">
      <label class="fl">${esc(f[1])}</label>
      <input class="inp" data-fld="${f[0]}" value="${esc(r[f[0]])}">
      ${bad ? `<div class="err-msg">${esc(bad)}</div>` : ""}
    </div>`;
  }).join("");

  dirtyGotoView("revisi");
}

/* Kembali ke daftar peserta per kesalahan — tapi kalau kategori yang sedang
   difilter sudah kosong (semua barisnya sudah diperbaiki), langsung kembali
   ke Rekap List Kotor supaya user bisa lanjut perbaiki kategori lain.
   renderDirtyList() selalu dipanggil lebih dulu supaya #dirty-body tidak
   menyisakan baris/tombol basi (index) dari render sebelumnya. */
function dirtyBackToList() {
  renderDirtyList();
  const masihAda = dirtyRows.some(r => r._err && Object.values(r._err).includes(dirtyFilterMsg));
  if (!masihAda) {
    renderDirtyRekap();
    dirtyGotoView("rekap");
    return;
  }
  dirtyGotoView("list");
}
$("#dirty-revisi-kembali").onclick = dirtyBackToList;
$("#rev-cancel").onclick = dirtyBackToList;

$("#rev-save").onclick = () => {
  const i = dirtyRevisiIndex;
  const row = dirtyRows[i];
  $$("#dirty-revisi-fields [data-fld]").forEach(inp => row[inp.dataset.fld] = inp.value.trim());

  const kosong = FIELD_WAJIB.filter(k => !row[k]);
  if (kosong.length) {
    const label = FIELDS.filter(f => kosong.includes(f[0])).map(f => f[1]).join(", ");
    toast(`Field wajib belum diisi: ${label}.`, "bad");
    return;
  }
  if (dirtyRows.some((o, j) => j !== i && o.nrp === row.nrp)) {
    toast("NRP/NIP masih duplikat dengan baris lain.", "bad");
    return;
  }

  delete row._err;
  cleanRows.push(row);
  dirtyRows.splice(i, 1);
  toast(`Data ${row.nama} berhasil direvisi.`, "ok");
  if (!dirtyRows.length) $(`.step[data-step="3"]`).disabled = false;
  dirtyBackToList();
};

/* ----------------------------------------------------- Preview & Simpan */
function renderClean() {
  $("#clean-head").innerHTML =
    FIELDS.map((f, i) => `<th class="${i === 0 ? "stick-l" : ""}">${esc(f[1])}</th>`).join("");

  $("#clean-body").innerHTML = cleanRows.length ? cleanRows.map(r =>
    `<tr>${FIELDS.map((f, i) =>
      `<td class="${i === 0 ? "stick-l " : ""}${i < 2 ? "t-strong" : ""}">${esc(r[f[0]])}</td>`
    ).join("")}</tr>`).join("")
  : `<tr><td colspan="${FIELDS.length}"><div class="empty"><h4>Belum ada data siap submit</h4><p>Revisi data di tahap List Kotor terlebih dahulu.</p></div></td></tr>`;

  $("#clean-count").textContent = `${cleanRows.length} data siap disubmit sebagai satu batch`;
  $("#btn-submit-batch").disabled = !cleanRows.length;
}

/* Isi dropdown "Kesatuan Pengaju" pada form Pendaftaran Kolektif. */
function isiPilihanKesatuan() {
  $("#k-kesatuan").innerHTML = DATA_KESATUAN_PENGAJU
    .map(k => `<option>${esc(k)}</option>`).join("");
}

$("#btn-submit-batch").onclick = () => {
  const n = cleanRows.length;
  const now = new Date();
  const pad = v => String(v).padStart(2, "0");
  const iso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const seq = String(uploadBatchRows.length + 1).padStart(4, "0");
  const noBatch  = `B-KOLEKTIF/${now.getFullYear()}/${pad(now.getMonth() + 1)}${pad(now.getDate())}${seq}`;
  const noSurat  = $("#k-surat").value.trim();
  const noAgenda = nomorAgendaBaru(noSurat);
  const kesatuanSel = $("#k-kesatuan");
  const kesatuan = kesatuanSel.options[kesatuanSel.selectedIndex] ? kesatuanSel.options[kesatuanSel.selectedIndex].text : "-";

  uploadBatchRows.unshift({
    _id: uploadBatchRows.length ? Math.max(...uploadBatchRows.map(r => r._id)) + 1 : 0,
    tglPengajuan: fmtTgl(iso),
    kesatuanPengaju: kesatuan,
    nomorBatch: noBatch,
    nomorAgenda: noAgenda,
    status: "Belum Terverifikasi",
    catatanApproval: "",
    dataPengajuan: {
      jenis: "Kolektif",
      nomorSurat: noSurat,
      instansi: kesatuan,
      tglSurat: $("#k-tgl-surat").value ? fmtTgl($("#k-tgl-surat").value) : ""
    },
    peserta: cleanRows.map(r => ({
      ...r,
      berkas: PP3_FIXED.map(d => ({ label: d.label, file: null }))
    }))
  });
  renderUploadRiwayat();
  renderVerifikasiList();

  $("#modal-title").textContent = "Batch berhasil disubmit";
  $("#modal-sub").textContent = "Menunggu verifikasi di Verifikasi Upload";
  $("#modal-body").innerHTML = `
    <div class="alert alert-ok"><span>✓</span><span>${n} data peserta tersimpan sebagai satu batch pengajuan.</span></div>
    <div class="metrics m3" style="margin-bottom:4px">
      <div class="metric"><div class="metric-lbl">Nomor batch</div><div class="metric-val" style="font-size:14px">${noBatch}</div></div>
      <div class="metric"><div class="metric-lbl">Jumlah peserta</div><div class="metric-val">${n}</div></div>
      <div class="metric"><div class="metric-lbl">Status</div><div class="metric-val" style="font-size:14px">Belum Terverifikasi</div></div>
    </div>
    <div class="hint">Batch akan diverifikasi lebih dulu di Verifikasi Upload sebelum masuk antrean Approval Pendaftaran Peserta Baru.</div>
    <div class="form-actions">
      <button class="btn btn-primary" id="sb-close">Tutup</button>
    </div>`;
  openModal();
  $("#sb-close").onclick = () => { closeModal(); kolResetAll(); uploadGotoView("riwayat"); };
};

/* ============================== PENDAFTARAN PESERTA BARU » PERORANGAN (wizard) */
$("#pp-instansi").innerHTML = DATA_INSTANSI_PENGIRIM.map(i => `<option>${esc(i)}</option>`).join("");
$("#pp2-uker").innerHTML   += DATA_UKER.map(u => `<option>${esc(u)}</option>`).join("");
$("#pp2-kancab").innerHTML += DATA_KANTOR_CABANG.map(k => `<option>${esc(k)}</option>`).join("");

/* Validasi NRP/NIP sudah terdaftar di sistem — berlaku generik untuk field
   manapun berclass "pp-nrp-field" (form Perorangan tunggal maupun tiap blok
   Data Peserta Kolektif), pesan error tampil di ".pp-nrp-err" terdekat.
   Nomor uji coba yang pasti kena validasi ada di DATA_NRP_TERDAFTAR_DEMO dan
   ikut ditulis sebagai catatan di bawah field lewat PP_NRP_DEMO_HINT. */
const PP_NRP_DEMO_HINT =
  `Untuk uji coba, NRP/NIP ini sudah terdaftar: ${DATA_NRP_TERDAFTAR_DEMO.map(p => p.nrp).join(" · ")}`;
$("#pp2-nrp").closest(".field").querySelector(".pp-nrp-hint").textContent = PP_NRP_DEMO_HINT;

function ppValidateNrp(input) {
  const nrp = input.value.trim();
  const err = input.closest(".field").querySelector(".pp-nrp-err");
  const peserta = nrp && DATA_MASTER_PESERTA.find(p => p.nrp === nrp);
  if (err) {
    err.style.display = peserta ? "" : "none";
    err.textContent   = peserta
      ? `NRP/NIP ini sudah terdaftar dalam sistem atas nama ${peserta.nama}.`
      : "";
  }
  input.closest(".field").classList.toggle("err", !!peserta);
  return !!peserta;
}

/* NPWP — angka polos tanpa titik/strip: 15 digit (NPWP lama) atau 16 digit
   (NPWP baru), jadi panjangnya dibatasi 16. Generik untuk field berclass
   "pp-npwp-field". */
function ppNpwpFormatInput(input) {
  input.value = input.value.replace(/\D/g, "").slice(0, 16);
}

/* Autocomplete Desa/Kelurahan — generik untuk field berclass "pp-kelurahan-field",
   hasil gabungan kelurahan/kecamatan/kabupaten/provinsi langsung ditampilkan
   begitu satu opsi dipilih. Memilih kelurahan juga otomatis mengisi Kode Pos
   dan menyarankan Kantor Cabang terdekat (dicari dalam scope ".pp-scope" yang
   sama). */
document.addEventListener("input", e => {
  if (e.target.matches(".pp-nrp-field")) { ppValidateNrp(e.target); return; }
  if (e.target.matches(".pp-npwp-field")) { ppNpwpFormatInput(e.target); return; }
  if (e.target.matches(".pp-kodepos-field")) {
    /* diketik manual → catatan "terisi otomatis" tidak berlaku lagi */
    const hint = e.target.closest(".field").querySelector(".pp-kodepos-saran");
    if (hint) hint.style.display = "none";
    return;
  }
  if (e.target.matches(".pp-kelurahan-field")) {
    const input = e.target;
    const list  = input.closest(".field").querySelector(".pp-kelurahan-list");
    const q = input.value.trim().toLowerCase();
    if (!q) { list.classList.remove("open"); list.innerHTML = ""; return; }
    const hits = DATA_WILAYAH.filter(w => w.kelurahan.toLowerCase().includes(q));
    if (!hits.length) { list.classList.remove("open"); list.innerHTML = ""; return; }
    list.innerHTML = hits.map(w => `
      <div class="autocomplete-item" data-kel="${esc(w.kelurahan)}">
        ${esc(w.kelurahan)}<small>${esc(w.kecamatan)}, ${esc(w.kabupaten)}, ${esc(w.provinsi)}</small>
      </div>`).join("");
    list.classList.add("open");
  }
});
document.addEventListener("click", e => {
  const item = e.target.closest(".pp-kelurahan-list .autocomplete-item");
  if (item) {
    const listEl = item.closest(".pp-kelurahan-list");
    const scope  = listEl.closest(".pp-scope");
    const input  = scope.querySelector(".pp-kelurahan-field");
    const w = DATA_WILAYAH.find(x => x.kelurahan === item.dataset.kel);
    if (w) {
      input.value = `${w.kelurahan}, ${w.kecamatan}, ${w.kabupaten}, ${w.provinsi}`;
      const kodeposInp  = scope.querySelector(".pp-kodepos-field");
      const kodeposHint = scope.querySelector(".pp-kodepos-saran");
      if (kodeposInp && w.kodepos) {
        kodeposInp.value = w.kodepos;
        kodeposHint.style.display = "";
        kodeposHint.textContent = "💡 Terisi otomatis dari kelurahan — bisa diubah jika perlu.";
      }
      const saran     = DATA_KANTOR_CABANG_MAP[w.kabupaten];
      const kancabSel = scope.querySelector(".pp-kancab-select");
      const kancabHint = scope.querySelector(".pp-kancab-saran");
      if (saran) {
        kancabSel.value = saran;
        kancabHint.style.display = "";
        kancabHint.textContent = `💡 Disarankan otomatis berdasarkan alamat (${w.kabupaten}) — bisa diubah jika perlu.`;
      } else {
        kancabHint.style.display = "none";
      }
    }
    listEl.classList.remove("open");
    return;
  }
  if (!e.target.closest(".pp-kelurahan-field")) $$(".pp-kelurahan-list").forEach(l => l.classList.remove("open"));
});

/* ---------------------------------------- Data Peserta (Kolektif): dinamis */
let ppKolektifItems = [];
let ppKolektifSeq   = 0;

function ppKolektifBlock(id, idx) {
  const fid = key => `pp2k-${key}-${id}`;
  return `
    <div class="pp2k-block pp-scope" data-pp2k="${id}" style="padding:18px 0;border-top:1px solid var(--line-soft)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <div class="t-strong pp2k-block-title" style="font-size:12px;color:var(--body)">Data Peserta #${idx + 2}</div>
        <button class="link-danger" data-pp2k-hapus="${id}">✕ Hapus</button>
      </div>
      <div class="form-2col">
        <div>
          <div class="field">
            <label class="fl caps">Nama Lengkap sesuai KTP <span class="req">*</span></label>
            <input class="inp" id="${fid("nama")}" placeholder="ADI WIJAYA">
          </div>
          <div class="field">
            <label class="fl caps">NRP / NIP <span class="req">*</span></label>
            <input class="inp pp-nrp-field" id="${fid("nrp")}" placeholder="199204051234">
            <div class="err-msg pp-nrp-err" style="display:none"></div>
            <div class="hint pp-nrp-hint">${esc(PP_NRP_DEMO_HINT)}</div>
          </div>
          <div class="field">
            <label class="fl caps">NIK <span class="req">*</span></label>
            <input class="inp" id="${fid("nik")}" placeholder="16 digit angka">
          </div>
          <div class="field">
            <label class="fl caps">NPWP</label>
            <input class="inp pp-npwp-field" id="${fid("npwp")}" placeholder="15 atau 16 digit angka" maxlength="16">
            <div class="hint">Untuk NPWP terdiri dari 15 Digit (NPWP Lama) atau 16 Digit (NPWP Baru).</div>
          </div>
          <div class="grid2">
            <div class="field">
              <label class="fl caps">Jenis Kelamin <span class="req">*</span></label>
              <select class="inp" id="${fid("jk")}">
                <option value="">— Pilih —</option>
                <option>Laki-laki</option>
                <option>Perempuan</option>
              </select>
            </div>
            <div class="field">
              <label class="fl caps">Tanggal Lahir <span class="req">*</span></label>
              <input class="inp" type="date" id="${fid("tgl-lahir")}">
            </div>
          </div>
          <div class="field">
            <label class="fl caps">Tempat Lahir</label>
            <input class="inp" id="${fid("tmp-lahir")}" placeholder="Kota kelahiran">
          </div>
          <div class="field">
            <label class="fl caps">Status Personil <span class="req">*</span></label>
            <select class="inp" id="${fid("status")}">
              <option value="">— Pilih —</option>
              <option>Prajurit</option><option>PNS</option><option>PPPK</option>
            </select>
          </div>
          <div class="field">
            <label class="fl caps">Angkatan <span class="req">*</span></label>
            <select class="inp" id="${fid("angkatan")}">
              <option value="">— Pilih —</option>
              <option>TNI AD</option><option>TNI AL</option><option>TNI AU</option>
              <option>POLRI</option><option>MABES TNI</option><option>KEMHAN</option>
            </select>
          </div>
          <div class="field">
            <label class="fl caps">Unit Organisasi (UNOR) <span class="req">*</span></label>
            <select class="inp" id="${fid("unor")}">
              <option value="">— Pilih —</option>
              <option>TNI AD</option><option>TNI AL</option><option>TNI AU</option>
              <option>POLRI</option><option>MABES TNI</option><option>KEMHAN</option>
            </select>
          </div>
          <div class="field">
            <label class="fl caps">Unit Kerja (UKER) <span class="req">*</span></label>
            <select class="inp" id="${fid("uker")}">
              <option value="">— Pilih —</option>
              ${DATA_UKER.map(u => `<option>${esc(u)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="fl caps">Pangkat Awal <span class="req">*</span></label>
            <select class="inp" id="${fid("pangkat")}">${$("#pp2-pangkat").innerHTML}</select>
          </div>
          <div class="field">
            <label class="fl caps">TMT Pengangkatan <span class="req">*</span></label>
            <input class="inp" type="date" id="${fid("tmt")}">
          </div>
          <div class="field">
            <label class="fl caps">Nomor SKEP Pengangkatan <span class="req">*</span></label>
            <input class="inp" id="${fid("nomor-skep")}" placeholder="SKEP/xxx/…/2026">
          </div>
          <div class="field">
            <label class="fl caps">Tanggal SKEP Pengangkatan <span class="req">*</span></label>
            <input class="inp" type="date" id="${fid("tgl-skep")}">
          </div>
        </div>
        <div>
          <div class="field">
            <label class="fl caps">Alamat</label>
            <textarea class="inp" id="${fid("alamat")}" style="height:80px;padding:8px 10px" placeholder="Nama jalan, nomor rumah"></textarea>
          </div>
          <div class="grid2">
            <div class="field"><label class="fl caps">RT</label><input class="inp" id="${fid("rt")}" placeholder="02"></div>
            <div class="field"><label class="fl caps">RW</label><input class="inp" id="${fid("rw")}" placeholder="05"></div>
          </div>
          <div class="field" style="position:relative">
            <label class="fl caps">Desa/Kelurahan</label>
            <input class="inp pp-kelurahan-field" id="${fid("kelurahan")}" placeholder="Cari nama kelurahan..." autocomplete="off">
            <div class="autocomplete-list pp-kelurahan-list"></div>
            <div class="hint">Hasil menampilkan kelurahan, kecamatan, kota/kabupaten, dan provinsi — pilih satu, sisanya terisi otomatis.</div>
          </div>
          <div class="grid2">
            <div class="field">
              <label class="fl caps">Kode Pos</label>
              <input class="inp pp-kodepos-field" id="${fid("kodepos")}" placeholder="10410">
              <div class="hint pp-kodepos-saran" style="display:none"></div>
            </div>
            <div class="field"><label class="fl caps">Nomor Telepon</label><input class="inp" id="${fid("telp")}" placeholder="081234567890"></div>
          </div>
          <div class="field">
            <label class="fl caps">Email</label>
            <input class="inp" type="email" id="${fid("email")}" placeholder="nama@email.com">
          </div>
          <div class="field">
            <label class="fl caps">Kantor Cabang <span class="req">*</span></label>
            <select class="inp pp-kancab-select" id="${fid("kancab")}">
              <option value="">— Pilih —</option>
              ${DATA_KANTOR_CABANG.map(k => `<option>${esc(k)}</option>`).join("")}
            </select>
            <div class="hint pp-kancab-saran" style="display:none"></div>
          </div>
        </div>
      </div>
    </div>`;
}

/* Bangun ulang SELURUH daftar dari nol — hanya dipakai saat kosong (render
   awal / setelah reset). Menambah & menghapus satu blok TIDAK lewat sini,
   supaya input yang sudah diisi di blok lain tidak ikut hilang. */
function renderPpKolektif() {
  $("#pp2k-list").innerHTML = ppKolektifItems.map((id, idx) => ppKolektifBlock(id, idx)).join("");
  $("#pp2k-empty").style.display = ppKolektifItems.length ? "none" : "";
}
renderPpKolektif();

function ppKolektifRenumber() {
  $$("#pp2k-list .pp2k-block").forEach((el, idx) => {
    el.querySelector(".pp2k-block-title").textContent = `Data Peserta #${idx + 2}`;
  });
}

$("#pp2k-tambah").onclick = () => {
  const id = ++ppKolektifSeq;
  ppKolektifItems.push(id);
  $("#pp2k-list").insertAdjacentHTML("beforeend", ppKolektifBlock(id, ppKolektifItems.length - 1));
  $("#pp2k-empty").style.display = "none";
  ppTandaiDraft();
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pp2k-hapus]");
  if (!b) return;
  const id = +b.dataset.pp2kHapus;
  ppKolektifItems = ppKolektifItems.filter(x => x !== id);
  b.closest(".pp2k-block").remove();
  ppKolektifRenumber();
  $("#pp2k-empty").style.display = ppKolektifItems.length ? "none" : "";
});


function ppGotoStep(n) {
  [1, 2, 3, 4].forEach(i => {
    $("#pp-step-" + i).style.display = i === n ? "" : "none";
    const b = $(`.step[data-pp-step="${i}"]`);
    b.classList.toggle("active", i === n);
    b.classList.toggle("done",   i <  n);
  });
  if (n === 4) renderPp4Review();
  ppDraftStep = n;                    /* diingat supaya draft bisa dilanjutkan di langkah yang sama */
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$$(".step[data-pp-step]").forEach(b => {
  b.onclick = () => { if (!b.disabled) ppGotoStep(+b.dataset.ppStep); };
});

/* ------------------------------------------------ draft pendaftaran berjalan
   Isi wizard hidup di DOM, jadi berpindah sub modul lewat sidebar tidak
   menghapus apa pun — cukup kembali ke menu ini untuk melanjutkan. Yang perlu
   dijaga cuma dua hal: (1) tombol "+ Pendaftaran Peserta Baru" jangan diam-diam
   menimpa isian yang belum disimpan, dan (2) browser memperingatkan sebelum
   tab/jendela ditutup. `ppDraftAda` menandai ada isian yang belum disimpan,
   `ppDraftStep` mengingat langkah terakhir supaya draft dilanjutkan di tempat
   yang sama. Sesuai batasan prototipe, draft hanya ada di memori — refresh
   tetap mengembalikan kondisi awal. */
let ppDraftAda  = false;
let ppDraftStep = 1;

function ppDraftJenis() { return ppKolektifItems.length > 0 ? "Kolektif" : "Perorangan"; }

function ppTandaiDraft() {
  ppDraftAda = true;
  ppRenderDraftBanner();
}

function ppRenderDraftBanner() {
  $("#pp-draft-banner").style.display = ppDraftAda ? "" : "none";
  if (!ppDraftAda) return;
  const jml = ppKolektifItems.length + 1;
  $("#pp-draft-banner-teks").textContent =
    `Ada draft Pendaftaran ${ppDraftJenis()}${ppDraftJenis() === "Kolektif" ? ` (${jml} peserta)` : ""} `
    + `yang belum disimpan — isiannya masih tersimpan sementara selama halaman ini belum ditutup.`;
}

/* Perubahan apa pun di dalam wizard menandai draft sedang berjalan. */
["input", "change"].forEach(ev =>
  $("#pp-wizard-view").addEventListener(ev, ppTandaiDraft));

/* Tawarkan pilihan saat pengguna menekan "+ Pendaftaran Peserta Baru"
   sementara draft sebelumnya belum disimpan. */
function ppTanyaDraft() {
  $("#modal-title").textContent = "Draft Belum Disimpan";
  $("#modal-sub").textContent   = `Pendaftaran ${ppDraftJenis()}`;
  $("#modal-ico").style.display = "";
  $("#modal-ico").textContent   = "✎";
  $("#modal-body").innerHTML = `
    <div style="font-size:13px;color:var(--body);line-height:1.5;margin-bottom:18px">
      Isian pendaftaran sebelumnya belum disimpan. Lanjutkan draft tersebut,
      atau mulai pendaftaran baru dan buang isiannya?
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-danger" id="pp-draft-modal-baru">Mulai Baru</button>
      <button class="btn btn-primary" id="pp-draft-modal-lanjut">Lanjutkan Draft</button>
    </div>`;
  openModal();
  $("#pp-draft-modal-lanjut").onclick = () => { closeModal(); ppLanjutkanDraft(); };
  $("#pp-draft-modal-baru").onclick   = () => { closeModal(); ppMulaiBaru(); };
}

function ppLanjutkanDraft() {
  ppGotoStep(ppDraftStep);
  peroranganGotoView("wizard");
}

function ppMulaiBaru() {
  ppResetAll();
  ppGotoStep(1);
  peroranganGotoView("wizard");
}

/* Peringatan sebelum tab/jendela ditutup atau di-refresh, selama salah satu
   wizard Pendaftaran Peserta Baru masih punya isian yang belum disimpan.
   Catatan: teks dialognya ditentukan browser (pesan khusus tidak lagi
   ditampilkan sejak Chrome 51 / Firefox 44) — kalimat di bawah tetap diisi
   sebagai keterangan maksudnya. */
function draftPendaftaranBerjalan() {
  if (ppDraftAda)  return `Pendaftaran ${ppDraftJenis()}`;
  if (kolDraftAda) return "Pendaftaran Kolektif";
  return null;
}
window.addEventListener("beforeunload", e => {
  const draft = draftPendaftaranBerjalan();
  if (!draft) return;
  e.preventDefault();
  e.returnValue = `Apa anda ingin menyimpan pengajuan ${draft} ini?`;
  return e.returnValue;
});

/* Field wajib di step "Data Peserta" — [id, label untuk pesan validasi] */
const PP2_WAJIB = [
  ["pp2-nama", "Nama Lengkap sesuai KTP"], ["pp2-nrp", "NRP/NIP"], ["pp2-nik", "NIK"],
  ["pp2-jk", "Jenis Kelamin"], ["pp2-tgl-lahir", "Tanggal Lahir"],
  ["pp2-status", "Status Personil"], ["pp2-angkatan", "Angkatan"],
  ["pp2-unor", "Unit Organisasi (UNOR)"], ["pp2-uker", "Unit Kerja (UKER)"],
  ["pp2-pangkat", "Pangkat Awal"], ["pp2-tmt", "TMT Pengangkatan"],
  ["pp2-nomor-skep", "Nomor SKEP Pengangkatan"], ["pp2-tgl-skep", "Tanggal SKEP Pengangkatan"],
  ["pp2-kancab", "Kantor Cabang"]
];
const PP2_ALL_IDS = [...PP2_WAJIB.map(f => f[0]),
  "pp2-npwp", "pp2-tmp-lahir", "pp2-alamat", "pp2-rt", "pp2-rw", "pp2-kelurahan",
  "pp2-kodepos", "pp2-telp", "pp2-email"];

/* Sama seperti PP2_WAJIB tapi berupa suffix key mentah — dipakai untuk
   memvalidasi tiap blok "Data Peserta #N" di mode Kolektif (id field blok =
   pp2k-<key>-<id>). */
const PP2_WAJIB_KEYS = [
  ["nama", "Nama Lengkap sesuai KTP"], ["nrp", "NRP/NIP"], ["nik", "NIK"],
  ["jk", "Jenis Kelamin"], ["tgl-lahir", "Tanggal Lahir"],
  ["status", "Status Personil"], ["angkatan", "Angkatan"],
  ["unor", "Unit Organisasi (UNOR)"], ["uker", "Unit Kerja (UKER)"],
  ["pangkat", "Pangkat Awal"], ["tmt", "TMT Pengangkatan"],
  ["nomor-skep", "Nomor SKEP Pengangkatan"], ["tgl-skep", "Tanggal SKEP Pengangkatan"],
  ["kancab", "Kantor Cabang"]
];

/* ---------------------------------------------- step 3: Berkas Persyaratan */
const PP3_ICON = `<span class="doc-ico" style="width:34px;height:34px;border-radius:8px;background:var(--blue-soft);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">📄</span>`;

const PP3_FIXED = [
  { key:"ktp",          label:"KTP",                          wajib:true,  note:"scan berwarna yang terbaca jelas" },
  { key:"pengangkatan", label:"Surat Pengangkatan Pertama",    wajib:true,  note:"salinan SK pengangkatan pertama" },
  { key:"pengantar",    label:"Surat Pengantar",               wajib:false, note:"diterbitkan instansi/kesatuan pengirim" }
];
let pp3Fixed   = {};
let pp3Dynamic = [];
let pp3NextId  = 1;

function renderPp3Fixed() {
  $("#pp3-fixed-list").innerHTML = PP3_FIXED.map(d => `
    <div class="doc-row">
      <div class="doc-info">
        ${PP3_ICON}
        <div>
          <div class="doc-label">${esc(d.label)}</div>
          <div class="hint" style="margin:1px 0 0">${d.wajib ? "Wajib" : "Opsional"} — ${esc(d.note)}</div>
        </div>
      </div>
      <div class="doc-actions">
        ${pp3Fixed[d.key]
          ? `<span class="pill pill-ok">${esc(pp3Fixed[d.key])}</span>
             <button class="btn btn-ghost btn-sm" data-pp3-fixed-hapus="${d.key}">✕ Hapus</button>`
          : `<label class="btn btn-ghost btn-sm">⬆ Pilih File
               <input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" data-pp3-fixed-file="${d.key}">
             </label>`}
      </div>
    </div>`).join("");
}

function renderPp3Dynamic() {
  $("#pp3-dynamic-list").innerHTML = pp3Dynamic.map(row => `
    <div class="doc-row">
      <div class="doc-info" style="flex:1;min-width:240px">
        ${PP3_ICON}
        <select class="inp" style="max-width:340px" data-pp3-select="${row.id}">
          <option value="">— Pilih dokumen —</option>
          ${DATA_BERKAS_SARAN.map(d => `<option ${d === row.nama ? "selected" : ""}>${esc(d)}</option>`).join("")}
        </select>
      </div>
      <div class="doc-actions">
        ${row.file
          ? `<span class="pill pill-ok">${esc(row.file)}</span>
             <button class="btn btn-ghost btn-sm" data-pp3-hapus-file="${row.id}">✕ Hapus</button>`
          : `<label class="btn btn-ghost btn-sm">⬆ Pilih File
               <input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" data-pp3-file="${row.id}">
             </label>`}
        <button class="btn btn-ghost btn-sm" data-pp3-hapus-row="${row.id}" title="Hapus baris">🗑</button>
      </div>
    </div>`).join("");
}
renderPp3Fixed();
renderPp3Dynamic();

/* ------------------------------------------------- step 4: Review & Simpan */
function ppReviewRow(label, value) {
  return `<div class="review-row">
    <div class="fl caps">${esc(label)}</div>
    <div class="val">${esc(value || "-")}</div>
  </div>`;
}
function ppReviewRowFile(label, filename) {
  return `<div class="review-row">
    <div class="fl caps">${esc(label)}</div>
    <div class="val" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <span>${esc(filename || "Belum diunggah")}</span>
      ${filename ? `<button class="btn btn-ghost btn-sm" type="button" data-preview-name="${esc(filename)}">👁 Preview</button>` : ""}
    </div>
  </div>`;
}
/* Daftar field [key,label] untuk "Data Peserta" perorangan (dataPeserta /
   satu entri pesertaList) — dipakai untuk ringkasan baca DAN mode edit. */
const PP_PESERTA_FIELDS = [
  ["nama", "Nama Lengkap sesuai KTP"], ["nrp", "NRP/NIP"], ["nik", "NIK"],
  ["npwp", "NPWP"], ["jk", "Jenis Kelamin"], ["tglLahir", "Tanggal Lahir"],
  ["tmpLahir", "Tempat Lahir"], ["status", "Status Personil"], ["angkatan", "Angkatan"],
  ["unor", "Unit Organisasi (UNOR)"], ["uker", "Unit Kerja (UKER)"], ["pangkat", "Pangkat Awal"],
  ["tmt", "TMT Pengangkatan"], ["nomorSkep", "Nomor SKEP Pengangkatan"], ["tglSkep", "Tanggal SKEP Pengangkatan"],
  ["alamat", "Alamat"], ["rt", "RT"], ["rw", "RW"], ["kelurahan", "Desa/Kelurahan"],
  ["kodepos", "Kode Pos"], ["telp", "Nomor Telepon"], ["email", "Email"], ["kancab", "Kantor Cabang"]
];
/* Baris ringkasan "Data Peserta" dari objek data tersimpan (dataPeserta /
   satu entri pesertaList) — dipakai di Detail Approval Perorangan dan di
   Detail riwayat sub modul Perorangan. */
function ppPesertaObjRows(p) {
  return PP_PESERTA_FIELDS.map(([k, label]) => ppReviewRow(label, p[k])).join("");
}

/* ---------------------------------------------- mode edit inline di Approval
   Satu "section" (Data Pengajuan / Data Peserta) bisa ditoggle ke mode edit:
   klik Edit -> baris jadi <input>, Simpan Perubahan menulis balik ke obj
   sumber & merender ulang, Batal membatalkan tanpa menyimpan. `fields` =
   [{key,label}]. `preamble` = HTML baris baca-saja tetap (field struktural
   seperti Nomor Agenda/Nomor Batch yang tidak ikut ditoggle ke mode edit). */
function apprEditSection({ headId, bodyId, obj, fields, preamble }) {
  function renderRead() {
    $(`#${bodyId}`).innerHTML = (preamble || "") + fields.map(f => ppReviewRow(f.label, obj[f.key])).join("");
    $(`#${headId}`).innerHTML = `<button class="btn btn-ghost btn-sm" type="button">✎ Edit</button>`;
    $(`#${headId} button`).onclick = renderEdit;
  }
  function renderEdit() {
    $(`#${bodyId}`).innerHTML = (preamble || "") + fields.map(f => `
        <div class="review-row">
          <div class="fl caps">${esc(f.label)}</div>
          <input class="inp" style="margin-top:2px" data-edit-key="${esc(f.key)}" value="${esc(obj[f.key] || "")}">
        </div>`
    ).join("");
    $(`#${headId}`).innerHTML = `
      <button class="btn btn-ghost btn-sm" type="button" id="${headId}-batal">Batal</button>
      <button class="btn btn-success btn-sm" type="button" id="${headId}-simpan">✓ Simpan Perubahan</button>`;
    $(`#${headId}-batal`).onclick  = renderRead;
    $(`#${headId}-simpan`).onclick = () => {
      $$(`#${bodyId} [data-edit-key]`).forEach(inp => { obj[inp.dataset.editKey] = inp.value.trim(); });
      renderRead();
      toast("Perubahan disimpan.", "ok");
    };
  }
  renderRead();
}

/* Sama seperti apprEditSection tapi untuk array berkas [{label,file}] — mode
   edit menawarkan ganti file per baris (tetap simpan nama file lama jika
   tidak diganti). Array berkas aktif per bodyId didaftarkan di
   apprBerkasRegistry supaya listener perubahan file cukup satu, terpasang
   sekali di top-level (bukan dipasang ulang tiap kali section dirender). */
let apprBerkasRegistry = {};
function apprEditBerkas(headId, bodyId, berkasArr) {
  apprBerkasRegistry[bodyId] = berkasArr;
  function renderRead() {
    $(`#${bodyId}`).innerHTML = berkasArr.length
      ? berkasArr.map(b => ppReviewRowFile(b.label, b.file)).join("")
      : `<div class="empty" style="padding:20px"><p>Tidak ada berkas tercatat.</p></div>`;
    $(`#${headId}`).innerHTML = `<button class="btn btn-ghost btn-sm" type="button">✎ Edit</button>`;
    $(`#${headId} button`).onclick = renderEdit;
  }
  function renderEdit() {
    $(`#${bodyId}`).innerHTML = berkasArr.map((b, idx) => `
      <div class="review-row">
        <div class="fl caps">${esc(b.label)}</div>
        <div class="val" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span data-berkas-name="${idx}">${esc(b.file || "Belum diunggah")}</span>
          <label class="btn btn-ghost btn-sm">⬆ Ganti File<input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" data-berkas-file="${idx}"></label>
        </div>
      </div>`).join("");
    $(`#${headId}`).innerHTML = `
      <button class="btn btn-ghost btn-sm" type="button" id="${headId}-batal">Batal</button>
      <button class="btn btn-success btn-sm" type="button" id="${headId}-simpan">✓ Simpan Perubahan</button>`;
    $(`#${headId}-batal`).onclick  = renderRead;
    $(`#${headId}-simpan`).onclick = () => { renderRead(); toast("Perubahan disimpan.", "ok"); };
  }
  renderRead();
}
document.addEventListener("change", e => {
  const inp = e.target.closest("[data-berkas-file]");
  if (!inp || !inp.files[0]) return;
  const body = inp.closest(".review-card-body");
  const arr  = body && apprBerkasRegistry[body.id];
  if (!arr) return;
  arr[+inp.dataset.berkasFile].file = inp.files[0].name;
  const span = body.querySelector(`[data-berkas-name="${inp.dataset.berkasFile}"]`);
  if (span) span.textContent = inp.files[0].name;
});
function ppVal(id) { return $(`#${id}`).value.trim(); }
function ppSelText(id) {
  const el = $(`#${id}`);
  return el.value ? el.options[el.selectedIndex].text : "";
}
function ppDateID(id) {
  const v = $(`#${id}`).value;
  return v ? fmtTgl(v) : "";
}

function ppPesertaFieldRows(idOf) {
  return [
    ppReviewRow("Nama Lengkap sesuai KTP", ppVal(idOf("nama"))),
    ppReviewRow("NRP/NIP", ppVal(idOf("nrp"))),
    ppReviewRow("NIK", ppVal(idOf("nik"))),
    ppReviewRow("NPWP", ppVal(idOf("npwp"))),
    ppReviewRow("Jenis Kelamin", ppSelText(idOf("jk"))),
    ppReviewRow("Tanggal Lahir", ppDateID(idOf("tgl-lahir"))),
    ppReviewRow("Tempat Lahir", ppVal(idOf("tmp-lahir"))),
    ppReviewRow("Status Personil", ppSelText(idOf("status"))),
    ppReviewRow("Angkatan", ppSelText(idOf("angkatan"))),
    ppReviewRow("Unit Organisasi (UNOR)", ppSelText(idOf("unor"))),
    ppReviewRow("Unit Kerja (UKER)", ppSelText(idOf("uker"))),
    ppReviewRow("Pangkat Awal", ppSelText(idOf("pangkat"))),
    ppReviewRow("TMT Pengangkatan", ppDateID(idOf("tmt"))),
    ppReviewRow("Nomor SKEP Pengangkatan", ppVal(idOf("nomor-skep"))),
    ppReviewRow("Tanggal SKEP Pengangkatan", ppDateID(idOf("tgl-skep"))),
    ppReviewRow("Alamat", ppVal(idOf("alamat"))),
    ppReviewRow("RT", ppVal(idOf("rt"))),
    ppReviewRow("RW", ppVal(idOf("rw"))),
    ppReviewRow("Desa/Kelurahan", ppVal(idOf("kelurahan"))),
    ppReviewRow("Kode Pos", ppVal(idOf("kodepos"))),
    ppReviewRow("Nomor Telepon", ppVal(idOf("telp"))),
    ppReviewRow("Email", ppVal(idOf("email"))),
    ppReviewRow("Kantor Cabang", ppSelText(idOf("kancab")))
  ].join("");
}

function renderPp4Review() {
  const kolektif = ppKolektifItems.length > 0;
  $("#pp4-review-pengajuan").innerHTML = [
    ppReviewRow("Jenis Pendaftaran Baru", kolektif ? "Kolektif" : "Perorangan"),
    ppReviewRow("Nomor Agenda", $("#pp-nomor-agenda").value || "Otomatis oleh sistem"),
    ppReviewRow("Nomor Surat Pengantar", ppVal("pp-nomor-surat")),
    ppReviewRow("Kesatuan Pengaju", ppVal("pp-instansi") || ppSelText("pp-instansi")),
    ppReviewRow("Tanggal Surat Pengantar", ppDateID("pp-tgl-surat"))
  ].join("");

  /* Kartu "Data Peserta 1" selalu terbuka; peserta ke-2 dan seterusnya bisa
     diminimize lewat kepala kartunya supaya pratinjau tidak terlalu panjang.
     Nama peserta ikut ditampilkan di kepala kartu sebagai penanda saat
     kartunya sedang tertutup. */
  const pesertaCard = (title, fid, bisaTutup) => {
    const nama = ppVal(fid("nama"));
    const head = bisaTutup
      ? `<div class="review-card-head is-toggle" data-pp4-toggle>
           <span>${esc(title)}${nama ? ` — ${esc(nama)}` : ""}</span>
           <span class="review-card-caret">⌄</span>
         </div>`
      : `<div class="review-card-head">${esc(title)}</div>`;
    return `
    <div class="review-card" style="margin-top:16px">
      ${head}
      <div class="review-card-body">${ppPesertaFieldRows(fid)}</div>
    </div>`;
  };
  $("#pp4-review-peserta").innerHTML =
    pesertaCard("Data Peserta 1", k => `pp2-${k}`) +
    ppKolektifItems.map((id, idx) =>
      pesertaCard(`Data Peserta ${idx + 2}`, k => `pp2k-${k}-${id}`, true)).join("");

  const berkasRows = [
    ...PP3_FIXED.map(d => ppReviewRow(d.label, pp3Fixed[d.key] || "Belum diunggah")),
    ...pp3Dynamic.filter(r => r.nama).map(row => ppReviewRow(row.nama || "(dokumen belum dipilih)", row.file || "Belum diunggah"))
  ];
  $("#pp4-review-berkas").innerHTML = berkasRows.join("");
}

/* Klik kepala kartu "Data Peserta 2" dst di Pratinjau dan Simpan → minimize /
   buka lagi isinya. */
document.addEventListener("click", e => {
  const head = e.target.closest("[data-pp4-toggle]");
  if (head) head.closest(".review-card").classList.toggle("collapsed");
});

$("#pp3-tambah").onclick = () => {
  pp3Dynamic.push({ id: pp3NextId++, nama: "", file: null });
  renderPp3Dynamic();
};

document.addEventListener("change", e => {
  const sel = e.target.closest("[data-pp3-select]");
  if (sel) {
    const row = pp3Dynamic.find(r => r.id === +sel.dataset.pp3Select);
    if (row) row.nama = sel.value;
    return;
  }
  const fileInp = e.target.closest("[data-pp3-file]");
  if (fileInp && fileInp.files[0]) {
    const row = pp3Dynamic.find(r => r.id === +fileInp.dataset.pp3File);
    if (row) { row.file = fileInp.files[0].name; renderPp3Dynamic(); }
    return;
  }
  const fixedInp = e.target.closest("[data-pp3-fixed-file]");
  if (fixedInp && fixedInp.files[0]) {
    pp3Fixed[fixedInp.dataset.pp3FixedFile] = fixedInp.files[0].name;
    renderPp3Fixed();
  }
});

document.addEventListener("click", e => {
  const hapusRow = e.target.closest("[data-pp3-hapus-row]");
  if (hapusRow) { pp3Dynamic = pp3Dynamic.filter(r => r.id !== +hapusRow.dataset.pp3HapusRow); renderPp3Dynamic(); return; }

  const hapusFile = e.target.closest("[data-pp3-hapus-file]");
  if (hapusFile) {
    const row = pp3Dynamic.find(r => r.id === +hapusFile.dataset.pp3HapusFile);
    if (row) { row.file = null; renderPp3Dynamic(); }
    return;
  }

  const hapusFixed = e.target.closest("[data-pp3-fixed-hapus]");
  if (hapusFixed) {
    pp3Fixed[hapusFixed.dataset.pp3FixedHapus] = null;
    renderPp3Fixed();
  }
});

$("#pp-3-reset").onclick = () => {
  pp3Fixed = {};
  pp3Dynamic = [];
  renderPp3Fixed();
  renderPp3Dynamic();
};

function ppResetAll() {
  $("#pp-nomor-surat").value = "";
  $("#pp-tgl-surat").value   = "";
  $("#pp-instansi").value    = DATA_INSTANSI_PENGIRIM[0];
  PP2_ALL_IDS.forEach(id => $(`#${id}`).value = "");
  $("#pp2-nrp-err").style.display = "none";
  $("#pp2-nrp").closest(".field").classList.remove("err");
  $("#pp2-kodepos-saran").style.display = "none";
  $("#pp2-kancab-saran").style.display = "none";
  ppKolektifItems = [];
  renderPpKolektif();
  pp3Fixed = {};
  pp3Dynamic = [];
  renderPp3Fixed();
  renderPp3Dynamic();
  [2, 3, 4].forEach(n => $(`.step[data-pp-step="${n}"]`).disabled = true);
  ppDraftAda  = false;                /* draft dianggap habis: disimpan atau dibuang */
  ppDraftStep = 1;
  ppRenderDraftBanner();
}

$("#pp-1-lanjut").onclick = () => {
  $(`.step[data-pp-step="2"]`).disabled = false;
  ppGotoStep(2);
};
$("#pp-2-kembali").onclick = () => ppGotoStep(1);
$("#pp-2-lanjut").onclick = () => {
  const kolektif = ppKolektifItems.length > 0;
  const label1 = kolektif ? "Data Peserta 1: " : "";

  const kosong = PP2_WAJIB.filter(f => !$(`#${f[0]}`).value.trim());
  if (kosong.length) {
    toast(`${label1}Field wajib belum diisi: ${kosong.map(f => f[1]).join(", ")}.`, "bad");
    return;
  }
  if ($("#pp2-nrp-err").style.display !== "none") {
    toast(`${label1}NRP/NIP sudah terdaftar dalam sistem — periksa kembali.`, "bad");
    return;
  }

  if (kolektif) {
    for (let i = 0; i < ppKolektifItems.length; i++) {
      const id = ppKolektifItems[i];
      const kosong2 = PP2_WAJIB_KEYS.filter(([k]) => !$(`#pp2k-${k}-${id}`).value.trim());
      if (kosong2.length) {
        toast(`Data Peserta #${i + 2}: field wajib belum diisi (${kosong2.map(f => f[1]).join(", ")}).`, "bad");
        return;
      }
      const nrpInput = $(`#pp2k-nrp-${id}`);
      if (ppValidateNrp(nrpInput)) {
        toast(`Data Peserta #${i + 2}: NRP/NIP sudah terdaftar dalam sistem — periksa kembali.`, "bad");
        return;
      }
    }
  }

  $(`.step[data-pp-step="3"]`).disabled = false;
  ppGotoStep(3);
};
$("#pp-3-kembali").onclick = () => ppGotoStep(2);
$("#pp-3-lanjut").onclick = () => {
  const kurang = PP3_FIXED.filter(d => d.wajib && !pp3Fixed[d.key]);
  if (kurang.length) {
    toast(`Berkas wajib belum diunggah: ${kurang.map(d => d.label).join(", ")}.`, "bad");
    return;
  }
  $(`.step[data-pp-step="4"]`).disabled = false;
  ppGotoStep(4);
};
$("#pp-4-kembali").onclick = () => ppGotoStep(3);
$("#pp-4-simpan").onclick = () => {
  const kolektif = ppKolektifItems.length > 0;
  const now  = new Date();
  const pad  = v => String(v).padStart(2, "0");
  const iso  = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const tglOrDash = id => $(`#${id}`).value ? fmtTgl($(`#${id}`).value) : "";
  const berkas = [
    ...PP3_FIXED.map(d => ({ label: d.label, file: pp3Fixed[d.key] || null })),
    ...pp3Dynamic.filter(r => r.nama).map(r => ({ label: r.nama, file: r.file || null }))
  ];
  const dataPengajuan = {
    jenis: kolektif ? "Kolektif" : "Perorangan",
    nomorSurat: $("#pp-nomor-surat").value.trim(),
    instansi: $("#pp-instansi").value,
    tglSurat: tglOrDash("pp-tgl-surat")
  };

  if (kolektif) {
    const seq = String(peroranganRows.filter(r => r.jenis === "Kolektif").length + 1).padStart(4, "0");
    const nomorBatch = `B-PERO/${now.getFullYear()}/${pad(now.getMonth() + 1)}${pad(now.getDate())}${seq}`;
    const buildPeserta = fid => ({
      nama: $(`#${fid("nama")}`).value.trim(), nrp: $(`#${fid("nrp")}`).value.trim(), nik: $(`#${fid("nik")}`).value.trim(),
      npwp: $(`#${fid("npwp")}`).value.trim(),
      jk: $(`#${fid("jk")}`).value, tglLahir: tglOrDash(fid("tgl-lahir")),
      tmpLahir: $(`#${fid("tmp-lahir")}`).value.trim(), status: $(`#${fid("status")}`).value, angkatan: $(`#${fid("angkatan")}`).value,
      unor: $(`#${fid("unor")}`).value, uker: $(`#${fid("uker")}`).value, pangkat: $(`#${fid("pangkat")}`).value,
      tmt: tglOrDash(fid("tmt")), nomorSkep: $(`#${fid("nomor-skep")}`).value.trim(),
      tglSkep: tglOrDash(fid("tgl-skep")),
      alamat: $(`#${fid("alamat")}`).value.trim(), rt: $(`#${fid("rt")}`).value.trim(), rw: $(`#${fid("rw")}`).value.trim(),
      kelurahan: $(`#${fid("kelurahan")}`).value.trim(), kodepos: $(`#${fid("kodepos")}`).value.trim(),
      telp: $(`#${fid("telp")}`).value.trim(), email: $(`#${fid("email")}`).value.trim(), kancab: $(`#${fid("kancab")}`).value
    });
    const pesertaList = [
      buildPeserta(k => `pp2-${k}`),
      ...ppKolektifItems.map(id => buildPeserta(k => `pp2k-${k}-${id}`))
    ];

    peroranganRows.unshift({
      _id: peroranganRows.length ? Math.max(...peroranganRows.map(r => r._id)) + 1 : 0,
      tglPengajuan: fmtTgl(iso),
      kesatuanPengaju: $("#pp-instansi").value || "-",
      nomorBatch,
      nomorAgenda: nomorAgendaBaru(dataPengajuan.nomorSurat),
      jenis: "Kolektif",
      approvalStatus: "Tertunda",
      catatanApproval: "",
      dataPengajuan,
      pesertaList,
      berkas
    });
    renderPeroranganRiwayat();
    toast(`Pengajuan ${pesertaList.length} peserta (kolektif) diajukan ke Kabid Pulminpes.`, "ok");
  } else {
    const nama = $("#pp2-nama").value.trim() || "peserta";

    peroranganRows.unshift({
      _id: peroranganRows.length ? Math.max(...peroranganRows.map(r => r._id)) + 1 : 0,
      tglPengajuan: fmtTgl(iso),
      kesatuanPengaju: $("#pp-instansi").value || "-",
      nomorBatch: "-",
      nomorAgenda: nomorAgendaBaru(),
      jenis: "Perorangan",
      approvalStatus: "Tertunda",
      catatanApproval: "",
      dataPengajuan,
      dataPeserta: {
        nama: $("#pp2-nama").value.trim(), nrp: $("#pp2-nrp").value.trim(), nik: $("#pp2-nik").value.trim(),
        npwp: $("#pp2-npwp").value.trim(),
        jk: $("#pp2-jk").value, tglLahir: tglOrDash("pp2-tgl-lahir"),
        tmpLahir: $("#pp2-tmp-lahir").value.trim(), status: $("#pp2-status").value, angkatan: $("#pp2-angkatan").value,
        unor: $("#pp2-unor").value, uker: $("#pp2-uker").value, pangkat: $("#pp2-pangkat").value,
        tmt: tglOrDash("pp2-tmt"), nomorSkep: $("#pp2-nomor-skep").value.trim(),
        tglSkep: tglOrDash("pp2-tgl-skep"),
        alamat: $("#pp2-alamat").value.trim(), rt: $("#pp2-rt").value.trim(), rw: $("#pp2-rw").value.trim(),
        kelurahan: $("#pp2-kelurahan").value.trim(), kodepos: $("#pp2-kodepos").value.trim(),
        telp: $("#pp2-telp").value.trim(), email: $("#pp2-email").value.trim(), kancab: $("#pp2-kancab").value
      },
      berkas
    });
    renderApprovalList();
    renderPeroranganRiwayat();
    toast(`Pengajuan ${nama} diajukan ke Kabid Pulminpes.`, "ok");
  }
  ppResetAll();
  ppGotoStep(1);
  peroranganGotoView("riwayat");
};

/* ==================== PENDAFTARAN PESERTA BARU » PERORANGAN — riwayat & detail */
let ppRiwayatPage = 1;

function peroranganGotoView(view) {
  $("#pp-page-head").style.display           = view === "riwayat-detail" ? "none" : "";
  $("#pp-riwayat-view").style.display        = view === "riwayat"        ? "" : "none";
  $("#pp-riwayat-detail-view").style.display = view === "riwayat-detail" ? "" : "none";
  $("#pp-wizard-view").style.display         = view === "wizard"         ? "" : "none";
  ppRenderDraftBanner();               /* banner draft hanya relevan di daftar riwayat */
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Saringan daftar riwayat Perorangan — dipakai bersama oleh tabel dan tombol
   Export Excel supaya isi ekspor persis sama dengan yang sedang tampil.
   `aktif` berisi keterangan filter yang sedang dipakai; kosong berarti seluruh
   data ikut terekspor. */
function ppRiwayatFilter() {
  const vBatch    = $("#pp-riwayat-f-batch").value.trim();
  const vAgenda   = $("#pp-riwayat-f-agenda").value.trim();
  const vKesatuan = $("#pp-riwayat-f-kesatuan").value.trim();
  const vStatus   = $("#pp-riwayat-f-status").value;
  const vTanggal  = $("#pp-riwayat-f-tanggal").value;

  const aktif = [];
  if (vBatch)            aktif.push(`Nomor Batch "${vBatch}"`);
  if (vAgenda)           aktif.push(`Nomor Agenda "${vAgenda}"`);
  if (vKesatuan)         aktif.push(`Kesatuan Pengaju "${vKesatuan}"`);
  if (vStatus !== "all") aktif.push(`Status ${vStatus}`);
  if (vTanggal)          aktif.push(`Tanggal ${fmtTgl(vTanggal)}`);

  const fBatch = vBatch.toLowerCase(), fAgenda = vAgenda.toLowerCase(),
        fKesatuan = vKesatuan.toLowerCase();
  const rows = peroranganRows.filter(r =>
    (vStatus === "all" || r.approvalStatus === vStatus) &&
    (!fBatch    || r.nomorBatch.toLowerCase().includes(fBatch)) &&
    (!fAgenda   || r.nomorAgenda.toLowerCase().includes(fAgenda)) &&
    (!fKesatuan || r.kesatuanPengaju.toLowerCase().includes(fKesatuan)) &&
    (!vTanggal  || fmtTgl(vTanggal) === r.tglPengajuan));

  return { rows, aktif };
}

function renderPeroranganRiwayat() {
  const { rows } = ppRiwayatFilter();

  const pageSize   = +$("#pp-riwayat-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (ppRiwayatPage > totalPages) ppRiwayatPage = totalPages;
  const start    = (ppRiwayatPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#pp-riwayat-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td class="t-strong">${esc(r.nomorBatch)}</td>
      <td>${esc(r.nomorAgenda)}</td>
      <td>${esc(r.kesatuanPengaju)}</td>
      <td>${r.berkas.filter(b => b.file).length}</td>
      <td><span class="pill ${pillPendaftaranStatus(r.approvalStatus)}">${esc(r.approvalStatus.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-pp-riwayat-detail="${r._id}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Belum ada pengajuan</h4><p>Klik "+ Pendaftaran Peserta Baru" untuk memulai.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#pp-riwayat-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#pp-riwayat-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === ppRiwayatPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-pp-riwayat-page="${p}">${p}</button>
  `).join("");
}
$("#pp-riwayat-cari").onclick        = () => { ppRiwayatPage = 1; renderPeroranganRiwayat(); };
$("#pp-riwayat-page-size").onchange  = () => { ppRiwayatPage = 1; renderPeroranganRiwayat(); };
/* Export mengikuti filter yang sedang dipakai; tanpa filter berarti seluruh
   riwayat perorangan ikut terekspor. */
$("#btn-export-pp-riwayat").onclick  = () => {
  const { rows, aktif } = ppRiwayatFilter();
  if (!rows.length) {
    toast("Tidak ada data yang cocok dengan filter — tidak ada yang diekspor.", "bad");
    return;
  }
  toast(aktif.length
    ? `${rows.length} data riwayat perorangan diekspor ke Excel — filter: ${aktif.join(", ")}.`
    : `Semua ${rows.length} data riwayat perorangan diekspor ke Excel (tanpa filter).`, "ok");
};
/* Draft yang belum disimpan tidak langsung ditimpa — pengguna dimintai
   keputusan dulu (lihat ppTanyaDraft). */
$("#btn-pp-baru").onclick   = () => { if (ppDraftAda) ppTanyaDraft(); else ppMulaiBaru(); };
$("#pp-draft-lanjut").onclick = ppLanjutkanDraft;
$("#pp-draft-buang").onclick  = () => confirmModal(
  "Buang draft pendaftaran yang belum disimpan? Semua isian pada wizard akan dikosongkan.",
  () => { ppResetAll(); ppGotoStep(1); toast("Draft pendaftaran dibuang.", "ok"); },
  { title: "Buang Draft", okLabel: "Buang Draft" });
$("#pp-riwayat-detail-kembali").onclick = () => peroranganGotoView("riwayat");
$("#pp-1-batal").onclick = () => {
  peroranganGotoView("riwayat");
  if (ppDraftAda) toast("Isian disimpan sementara sebagai draft — bisa dilanjutkan lagi dari daftar riwayat.");
};

function renderPeroranganRiwayatDetail(r) {
  const kolektif = r.jenis === "Kolektif";
  $("#pp-riwayat-detail-sub").textContent = kolektif
    ? `${r.nomorBatch} — ${r.pesertaList.length} peserta`
    : `${r.dataPeserta.nama} — ${r.nomorAgenda}`;

  renderProgressSteps("pp-riwayat-detail-progress", ppProgressSteps(r.approvalStatus));

  $("#pp-riwayat-detail-pengajuan").innerHTML = [
    ppReviewRow("Jenis Pendaftaran Baru", r.dataPengajuan.jenis),
    ppReviewRow("Nomor Agenda", r.nomorAgenda),
    ppReviewRow("Nomor Batch", r.nomorBatch),
    ppReviewRow("Nomor Surat Pengantar", r.dataPengajuan.nomorSurat),
    ppReviewRow("Kesatuan Pengaju", r.dataPengajuan.instansi),
    ppReviewRow("Tanggal Surat Pengantar", r.dataPengajuan.tglSurat)
  ].join("");

  const pesertaCard = (title, obj) => `
    <div class="review-card" style="margin-top:16px">
      <div class="review-card-head">${esc(title)}</div>
      <div class="review-card-body">${ppPesertaObjRows(obj)}</div>
    </div>`;
  $("#pp-riwayat-detail-peserta-wrap").innerHTML = !kolektif
    ? pesertaCard("Data Peserta", r.dataPeserta)
    : r.pesertaList.map((p, idx) => pesertaCard(`Data Peserta ${idx + 1}`, p)).join("");

  $("#pp-riwayat-detail-berkas").innerHTML = r.berkas.map(b => ppReviewRowFile(b.label, b.file)).join("");
}

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-pp-riwayat-detail]");
  if (bDetail) {
    renderPeroranganRiwayatDetail(peroranganRows.find(x => x._id === +bDetail.dataset.ppRiwayatDetail));
    peroranganGotoView("riwayat-detail");
    return;
  }
  const bPage = e.target.closest("[data-pp-riwayat-page]");
  if (bPage) { ppRiwayatPage = +bPage.dataset.ppRiwayatPage; renderPeroranganRiwayat(); }
});


/* ================================================================= BUM KPR */
let bumPage = 1;

/* Tiga jenis pinjaman BUM, masing-masing punya warna badge sendiri. */
const BUM_JENIS = [
  { nama:"BUM KPR YKPP PROGSUS", tone:"pill-warn" },
  { nama:"BUM KPR TWPAD",        tone:"pill-info" },
  { nama:"BUM KPR YKPP PROGREG", tone:"pill-ok"   }
];
const bumJenisTone = nama => (BUM_JENIS.find(j => j.nama === nama) || {}).tone || "pill-info";
const bumJenisOptions = dipilih => BUM_JENIS.map(j =>
  `<option value="${j.nama}" ${j.nama === dipilih ? "selected" : ""}>${j.nama}</option>`).join("");

/* Imbal jasa hanya melekat pada jenis PROGREG, jadi namanya dipakai sebagai
   penanda di beberapa tempat. */
const BUM_JENIS_PROGREG = "BUM KPR YKPP PROGREG";

function renderBum() {
  const fDari     = $("#bum-f-dari").value;
  const fSampai   = $("#bum-f-sampai").value;
  const fCabang   = ($("#bum-f-cabang").value    || "").toLowerCase();
  const fNrp      = ($("#bum-f-nrp").value       || "").toLowerCase();
  const fNama     = ($("#bum-f-nama").value      || "").toLowerCase();
  const fPinjaman = ($("#bum-f-pinjaman").value  || "").toLowerCase();
  const fJenis    = $("#bum-f-jenis").value;

  const rows = bumRows.filter(r =>
    (fJenis === "all" || r.jenisPinjaman === fJenis) &&
    (!fCabang   || r.cabang.toLowerCase().includes(fCabang)) &&
    (!fNrp      || r.nrp.includes(fNrp)) &&
    (!fNama     || r.nama.toLowerCase().includes(fNama)) &&
    (!fPinjaman || r.nomorPinjaman.toLowerCase().includes(fPinjaman)) &&
    (!fDari     || r.tmt >= fDari) &&
    (!fSampai   || r.tmt <= fSampai));

  const pageSize   = +$("#bum-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (bumPage > totalPages) bumPage = totalPages;
  const start    = (bumPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#bum-body").innerHTML = pageRows.length ? pageRows.map(r => `
    <tr>
      <td class="stick-l t-strong">${esc(r.kpa)}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.nik)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(fmtTgl(r.tglLahir))}</td>
      <td>${esc(fmtTgl(r.tmt))}</td>
      <td>${esc(fmtTgl(r.tmtAkad))}</td>
      <td>${esc(r.nomorPinjaman)}</td>
      <td>${r.jenisPinjaman ? `<span class="pill ${bumJenisTone(r.jenisPinjaman)}">${esc(r.jenisPinjaman)}</span>` : "—"}</td>
      <td>${rp(r.jumlah)}</td>
      <td>${esc(r.keterangan || "—")}</td>
      <td class="stick-r"><button class="btn btn-ghost btn-sm" data-bum-detail="${r.kpa}">👁 Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="12"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#bum-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} klaim`;

  $("#bum-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === bumPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-bum-page="${p}">${p}</button>
  `).join("");
}
$("#bum-cari").onclick         = () => { bumPage = 1; renderBum(); };
$("#bum-page-size").onchange   = () => { bumPage = 1; renderBum(); };
$("#bum-export-excel").onclick = () => toast("Daftar klaim KPR (BUM) diekspor ke Excel.");

/* Detail klaim tampil sebagai layar sendiri (bukan modal) supaya sebelas
   datanya muat tanpa perlu digulir di dalam kotak kecil. */
let bumDetailRow = null;

function renderBumDetailPage() {
  const r = bumDetailRow;
  if (!r) return;

  $("#bumd-title").textContent = r.nama;
  $("#bumd-sub").textContent   = `${r.kpa} · ${r.nrp} · ${r.nomorPinjaman || "tanpa nomor piutang"}`;
  $("#bumd-jenis").className   = "pill " + (r.jenisPinjaman ? bumJenisTone(r.jenisPinjaman) : "pill-info");
  $("#bumd-jenis").textContent = r.jenisPinjaman || "Jenis pinjaman belum diisi";

  $("#bumd-body").innerHTML = `
    <div class="subsection-title">Data Peserta</div>
    <div class="grid2">
      ${reviewField("KPA", r.kpa)}
      ${reviewField("NRP/NIP", r.nrp)}
      ${reviewField("NIK", r.nik)}
      ${reviewField("Nama", r.nama)}
      ${reviewField("Tanggal Lahir", r.tglLahir ? fmtTgl(r.tglLahir) : "")}
      ${reviewField("TMT Pengangkatan Awal", r.tmt ? fmtTgl(r.tmt) : "")}
    </div>

    <div class="subsection-title">Data Akad BUM</div>
    <div class="grid2">
      ${reviewField("TMT Akad Kredit", r.tmtAkad ? fmtTgl(r.tmtAkad) : "")}
      ${reviewField("Nomor Piutang", r.nomorPinjaman)}
      ${reviewField("Jenis Pinjaman", r.jenisPinjaman)}
      ${reviewField("Jumlah Nominal BUM", rp(r.jumlah))}
      ${reviewField("Keterangan", r.keterangan, true)}
    </div>`;
}

function bumShowDetail(r) {
  if (!r) return;
  bumDetailRow = r;
  renderBumDetailPage();
  go("bum-detail");
}
$("#bumd-kembali").onclick      = () => go("bum");
$("#bumd-kembali-atas").onclick = () => go("bum");

/* ----------------------------------------- + Pendaftaran Ulang Klaim KPR (BUM)
   KPA wajib diisi terlebih dahulu — NRP, NIK, Nama, Tanggal Lahir, dan TMT
   Pengangkatan Awal otomatis terisi (terkunci) dari BUM_KPA_LOOKUP begitu KPA
   valid. Data akadnya — TMT Akad Kredit, Nomor Piutang, Jenis Pinjaman, Jumlah
   Nominal BUM, dan Keterangan — diisi petugas. Sisa Hutang dan Saldo
   Outstanding tidak diinput karena ikut data peserta yang tercatat sistem.
   Simpan menambahkan baris baru langsung ke tabel Klaim KPR (BUM). */
const BPK_AUTOFILL = ["#bpk-nrp", "#bpk-nik", "#bpk-nama", "#bpk-tgl-lahir", "#bpk-tmt-awal"];

function bumClearAutofill() {
  BPK_AUTOFILL.forEach(sel => $(sel).value = "");
}
function bumAutofillFromKpa() {
  const kpa   = $("#bpk-kpa").value.trim().toUpperCase();
  const found = BUM_KPA_LOOKUP[kpa];
  if (!found) { bumClearAutofill(); if (kpa) toast("KPA tidak ditemukan pada data peserta.", "bad"); return; }
  $("#bpk-nrp").value       = found.nrp;
  $("#bpk-nik").value       = found.nik;
  $("#bpk-nama").value      = found.nama;
  $("#bpk-tgl-lahir").value = found.tglLahir;
  $("#bpk-tmt-awal").value  = found.tmtMasuk;
}

function bumShowPemotongan() {
  $("#modal-title").textContent = "Pendaftaran Ulang Klaim KPR (BUM)";
  $("#modal-sub").textContent   = "KPA diisi lebih dahulu — data peserta terisi otomatis dan terkunci.";
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl">KPA <span class="req">*</span></label>
        <input class="inp" id="bpk-kpa" placeholder="-- Masukkan KPA --">
      </div>
      <div class="field">
        <label class="fl">NRP/NIP <span class="req">*</span></label>
        <input class="inp" id="bpk-nrp" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">NIK <span class="req">*</span></label>
        <input class="inp" id="bpk-nik" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Nama <span class="req">*</span></label>
        <input class="inp" id="bpk-nama" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Tanggal Lahir <span class="req">*</span></label>
        <input class="inp" type="date" id="bpk-tgl-lahir" disabled>
      </div>
      <div class="field">
        <label class="fl">TMT Pengangkatan Awal <span class="req">*</span></label>
        <input class="inp" type="date" id="bpk-tmt-awal" disabled>
      </div>
      <div class="field">
        <label class="fl">TMT Akad Kredit <span class="req">*</span></label>
        <input class="inp" type="date" id="bpk-tmt-akad">
      </div>
      <div class="field">
        <label class="fl">Nomor Piutang <span class="req">*</span></label>
        <input class="inp" id="bpk-nomor-piutang" placeholder="Contoh: BUM-2026-00412">
      </div>
      <div class="field">
        <label class="fl">Jenis Pinjaman <span class="req">*</span></label>
        <select class="inp" id="bpk-jenis-pinjaman">
          <option value="">-- Pilih Jenis Pinjaman --</option>
          ${bumJenisOptions()}
        </select>
      </div>
      <div class="field">
        <label class="fl">Jumlah Nominal BUM <span class="req">*</span></label>
        <div class="money"><span>Rp</span><input id="bpk-jumlah" inputmode="numeric" placeholder="0" aria-label="Jumlah nominal BUM"></div>
      </div>
      <div class="field span2" style="margin-bottom:0">
        <label class="fl">Keterangan</label>
        <input class="inp" id="bpk-keterangan" placeholder="Keterangan pendaftaran ulang">
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bpk-tutup">Tutup</button>
      <button class="btn btn-primary" id="bpk-simpan">💾 Simpan</button>
    </div>`;
  openModal();

  $("#bpk-tutup").onclick  = closeModal;
  $("#bpk-kpa").onblur     = bumAutofillFromKpa;
  $("#bpk-kpa").onchange   = bumAutofillFromKpa;
  $("#bpk-jumlah").oninput = e => {
    const n = angkaSaja(e.target.value);
    e.target.value = n ? Number(n).toLocaleString("id-ID") : "";
  };

  $("#bpk-simpan").onclick = () => {
    const kpa           = $("#bpk-kpa").value.trim().toUpperCase();
    const found         = BUM_KPA_LOOKUP[kpa];
    const tmtAkad       = $("#bpk-tmt-akad").value;
    const nomorPiutang  = $("#bpk-nomor-piutang").value.trim();
    const jenisPinjaman = $("#bpk-jenis-pinjaman").value;
    const jumlah        = parseNum($("#bpk-jumlah").value);

    if (!kpa || !found) {
      toast("KPA wajib diisi dan harus terdaftar pada data peserta.", "bad");
      return;
    }
    if (!tmtAkad || !nomorPiutang || !jenisPinjaman || !jumlah) {
      toast("TMT Akad Kredit, Nomor Piutang, Jenis Pinjaman, dan Jumlah Nominal BUM wajib diisi.", "bad");
      return;
    }

    bumRows.unshift({
      kpa, nrp: found.nrp, nik: found.nik, nama: found.nama,
      tglLahir: found.tglLahir, tmt: found.tmtMasuk, cabang: found.cabang,
      tmtAkad, nomorPinjaman: nomorPiutang, jenisPinjaman, jumlah,
      sisaHutang: found.sisaHutang, outstanding: found.saldoOutstanding,
      keterangan: $("#bpk-keterangan").value.trim()
    });
    bumPage = 1;
    renderBum();
    closeModal();
    toast(`Pendaftaran ulang klaim KPR (BUM) untuk ${found.nama} berhasil disimpan.`, "ok");
  };
}

$("#bum-pemotongan-btn").onclick = bumShowPemotongan;

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-bum-detail]");
  if (bDetail) { bumShowDetail(bumRows.find(x => x.kpa === bDetail.dataset.bumDetail)); return; }

  const bPage = e.target.closest("[data-bum-page]");
  if (bPage) { bumPage = +bPage.dataset.bumPage; renderBum(); }
});

/* ==================================================== PELUNASAN KPR (BUM) */
let bplPage = 1;

function renderBumPelunasan() {
  const fDari     = $("#bpl-f-dari").value;
  const fSampai   = $("#bpl-f-sampai").value;
  const fCabang   = ($("#bpl-f-cabang").value || "").toLowerCase();
  const fNrp      = ($("#bpl-f-nrp").value    || "").toLowerCase();
  const fNama     = ($("#bpl-f-nama").value   || "").toLowerCase();
  const fPotongan = $("#bpl-f-potongan").value;
  const fJenis    = $("#bpl-f-jenis").value;

  const rows = bumPelunasanRows.filter(r =>
    (fPotongan === "all" || r.jenisPotongan === fPotongan) &&
    (fJenis    === "all" || r.jenisPinjaman === fJenis) &&
    (!fCabang || r.cabang.toLowerCase().includes(fCabang)) &&
    (!fNrp    || r.nrp.includes(fNrp)) &&
    (!fNama   || r.nama.toLowerCase().includes(fNama)) &&
    (!fDari   || r.tglSp >= fDari) &&
    (!fSampai || r.tglSp <= fSampai));

  const pageSize   = +$("#bpl-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (bplPage > totalPages) bplPage = totalPages;
  const start    = (bplPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#bpl-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td class="stick-l">${start + i + 1}</td>
      <td><span class="pill ${bumJenisTone(r.jenisPinjaman)}">${esc(r.jenisPinjaman)}</span></td>
      <td>${esc(fmtTgl(r.tglRekon)) || "—"}</td>
      <td class="t-strong">${esc(r.kpa)}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.jenisPotongan)}</td>
      <td>${rp(r.bruto)}</td>
      <td>${rp(r.nominal)}</td>
      <td>${esc(r.cabang)}</td>
      <td>${esc(fmtTgl(r.tglSp))       || "—"}</td>
      <td>${esc(fmtTgl(r.tglDps))      || "—"}</td>
      <td>${esc(fmtTgl(r.tglPeriode))  || "—"}</td>
      <td>${esc(r.notes)               || "—"}</td>
      <td class="stick-r" style="white-space:nowrap">
        <button class="btn btn-ghost btn-sm" data-bpl-detail="${r.nomorPinjaman}">👁 Detail</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="15"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#bpl-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} pelunasan`;

  $("#bpl-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === bplPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-bpl-page="${p}">${p}</button>
  `).join("");
}
$("#bpl-cari").onclick         = () => { bplPage = 1; renderBumPelunasan(); };
$("#bpl-page-size").onchange   = () => { bplPage = 1; renderBumPelunasan(); };
$("#bpl-export-excel").onclick = () => toast("Daftar pelunasan KPR (BUM) diekspor ke Excel.");

/* --------------------------------------------------------- Halaman Detail
   Field-nya sama persis dengan kolom tabel, terisi otomatis dari baris yang
   dipilih dan dikunci (readonly) — halaman ini hanya untuk melihat. Khusus
   jenis pinjaman YKPP PROGREG muncul satu field tambahan, Imbal Jasa
   Program Reguler, yang ikut terisi otomatis. */
let bplDetailRow = null;

function bplDetailField(label, value, span2 = false) {
  return `<div class="field ${span2 ? "span2" : ""}">
    <label class="fl">${esc(label)}</label>
    <input class="inp" readonly value="${esc(value || "-")}">
  </div>`;
}
function renderBumPelunasanDetail() {
  const r = bplDetailRow;
  if (!r) return;

  $("#bpld-title").textContent  = r.nama;
  $("#bpld-sub").textContent    = `${r.kpa} · ${r.nrp} · ${r.nomorPinjaman}`;
  $("#bpld-jenis").className    = "pill " + bumJenisTone(r.jenisPinjaman);
  $("#bpld-jenis").textContent  = r.jenisPinjaman;

  $("#bpld-body").innerHTML = `
    <div class="subsection-title">Data Peserta</div>
    <div class="grid2">
      ${bplDetailField("KPA", r.kpa)}
      ${bplDetailField("NRP/NIP", r.nrp)}
      ${bplDetailField("Nama", r.nama, true)}
      ${bplDetailField("TMT", fmtTgl(r.tmt))}
      ${bplDetailField("Kantor Cabang", r.cabang)}
    </div>

    <div class="subsection-title">Data Pinjaman</div>
    <div class="grid2">
      ${bplDetailField("No Pinjaman", r.nomorPinjaman)}
      ${bplDetailField("Jenis Pinjaman", r.jenisPinjaman)}
      ${bplDetailField("Jumlah", rp(r.jumlah))}
      ${bplDetailField("Sisa Hutang", rp(r.sisaHutang))}
    </div>

    <div class="subsection-title">Rincian Pelunasan</div>
    <div class="grid2">
      ${bplDetailField("Jenis Potongan/Keterangan", r.jenisPotongan, true)}
      ${bplDetailField("Bruto", rp(r.bruto))}
      ${bplDetailField("Nominal", rp(r.nominal))}
      ${r.jenisPinjaman === BUM_JENIS_PROGREG
          ? bplDetailField("Imbal Jasa Program Reguler", rp(r.imbalJasa), true) : ""}
      ${bplDetailField("Tanggal Rekonsiliasi", fmtTgl(r.tglRekon))}
      ${bplDetailField("Tanggal SP", fmtTgl(r.tglSp))}
      ${bplDetailField("Tanggal DPS", fmtTgl(r.tglDps))}
      ${bplDetailField("Tanggal Periode", fmtTgl(r.tglPeriode))}
      ${bplDetailField("Notes", r.notes, true)}
    </div>`;
}
function bplShowDetail(r) {
  if (!r) return;
  bplDetailRow = r;
  renderBumPelunasanDetail();
  go("bum-pelunasan-detail");
}
$("#bpld-kembali").onclick      = () => go("bum-pelunasan");
$("#bpld-kembali-atas").onclick = () => go("bum-pelunasan");

/* -------------------------- Unggah Data Pelunasan Pinjaman KPR (BUM)
   Unggah kolektif: petugas memilih Jenis Pinjaman dan Tanggal Rekonsiliasi,
   lalu melampirkan berkas data pelunasan beserta catatan opsional. Submit
   menambahkan satu baris per peserta yang punya pinjaman BUM jenis tersebut. */
function bplUnggahPeserta(jenisPinjaman) {
  const sudahAda = new Set(bumPelunasanRows.map(r => r.nomorPinjaman));
  return DATA_BUM.filter(r =>
    r.jenisPinjaman === jenisPinjaman && !sudahAda.has(r.nomorPinjaman));
}
function bplShowUnggahData() {
  $("#modal-title").textContent = "Unggah Data Pelunasan Pinjaman KPR (BUM)";
  $("#modal-sub").textContent   = "Field bertanda * wajib diisi.";
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field span2">
        <label class="fl">Jenis Pinjaman <span class="req">*</span></label>
        <select class="inp" id="bpd-jenis">
          <option value="">-- Pilih Jenis Pinjaman --</option>
          <option value="BUM KPR YKPP PROGSUS">BUM KPR YKPP PROGSUS</option>
          <option value="BUM KPR TWPAD">BUM KPR TWPAD</option>
          <option value="BUM KPR YKPP PROGREG">BUM KPR YKPP PROGREG</option>
        </select>
      </div>
      <div class="field span2">
        <label class="fl">Tanggal Rekonsiliasi <span class="req">*</span></label>
        <input class="inp" type="date" id="bpd-tgl-rekon">
      </div>
      <div class="field span2">
        <label class="fl">Unggah Data Pelunasan <span class="req">*</span></label>
        <input class="inp" type="file" id="bpd-berkas" accept=".xls,.xlsx,.csv">
        <div class="hint" id="bpd-berkas-nama">Belum ada berkas terunggah.</div>
      </div>
      <div class="field span2" style="margin-bottom:0">
        <label class="fl">Notes</label>
        <input class="inp" id="bpd-notes" placeholder="Catatan tambahan (opsional)">
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bpd-batal">Batal</button>
      <button class="btn btn-primary" id="bpd-submit">Submit</button>
    </div>`;
  openModal();

  $("#bpd-batal").onclick   = closeModal;
  $("#bpd-berkas").onchange = e => {
    const f = e.target.files[0];
    $("#bpd-berkas-nama").textContent = f ? `${f.name} · ${ukuranBerkas(f.size)}` : "Belum ada berkas terunggah.";
  };

  $("#bpd-submit").onclick = () => {
    const jenisPinjaman = $("#bpd-jenis").value;
    const tglRekon      = $("#bpd-tgl-rekon").value;
    const notes         = $("#bpd-notes").value.trim();
    const berkas        = $("#bpd-berkas").files[0];

    if (!jenisPinjaman || !tglRekon || !berkas) {
      toast("Jenis Pinjaman, Tanggal Rekonsiliasi, dan berkas wajib diisi sebelum submit.", "bad");
      return;
    }
    const peserta = bplUnggahPeserta(jenisPinjaman);
    if (!peserta.length) {
      toast(`Tidak ada peserta ${jenisPinjaman} yang belum masuk daftar pelunasan.`, "bad");
      return;
    }

    peserta.forEach(p => {
      const nominal = p.sisaHutang + p.outstanding;
      bumPelunasanRows.unshift({
        kpa: p.kpa, nrp: p.nrp, nama: p.nama, tmt: p.tmt,
        nomorPinjaman: p.nomorPinjaman,
        jenisPotongan: "Tabungan Asuransi",
        jenisPinjaman,
        jumlah: p.jumlah, sisaHutang: p.sisaHutang,
        bruto: Math.round(nominal * 1.05), nominal,
        ...(jenisPinjaman === BUM_JENIS_PROGREG ? { imbalJasa: Math.round(p.jumlah * 0.02) } : {}),
        cabang: p.cabang, tglRekon, notes
      });
    });
    bplPage = 1;
    renderBumPelunasan();
    closeModal();
    toast(`${peserta.length} data pelunasan ${jenisPinjaman} berhasil ditambahkan.`, "ok");
  };
}
$("#bpl-unggah-btn").onclick = bplShowUnggahData;

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-bpl-detail]");
  if (bDetail) {
    bplShowDetail(bumPelunasanRows.find(x => x.nomorPinjaman === bDetail.dataset.bplDetail));
    return;
  }
  const bPage = e.target.closest("[data-bpl-page]");
  if (bPage) { bplPage = +bPage.dataset.bplPage; renderBumPelunasan(); }
});

/* ========================================================== DISTRIBUSI BDN */
function renderDistHead() {
  $("#dist-head").innerHTML =
    `<th>Nomor KPA</th><th>Nama peserta</th>` +
    KANAL.map(([, label]) => `<th style="text-align:center">${esc(label)}</th>`).join("") +
    `<th>Aksi</th>`;
}
function renderDistMetrics() {
  $("#dist-metrics").innerHTML = KANAL.map(([k, label]) => {
    const ok   = distRows.filter(r => r[k] === "ok").length;
    const wait = distRows.filter(r => r[k] === "wait").length;
    const bad  = distRows.filter(r => r[k] === "bad").length;
    const sub  = bad  ? `<span class="bad-txt">${ok} terkirim · ${bad} gagal</span>`
               : wait ? `<span class="warn-txt">${ok} terkirim · ${wait} pending</span>`
                      : `<span class="ok-txt">${ok} terkirim</span>`;
    return `<div class="metric"><div class="metric-lbl">${esc(label)}</div>
      <div class="metric-val">${distRows.length}</div><div class="metric-sub">${sub}</div></div>`;
  }).join("");
}
function renderDist() {
  const q = ($("#dist-search").value || "").toLowerCase();
  let rows = distRows.filter(r => !q || r.kpa.toLowerCase().includes(q) || r.nama.toLowerCase().includes(q));
  if (distOnlyBad) rows = rows.filter(r => KANAL.some(([k]) => r[k] !== "ok"));

  const glyph = s => s === "ok"   ? '<span class="g g-ok">✓</span>'
                   : s === "wait" ? '<span class="g g-wait">◷</span>'
                                  : '<span class="g g-bad">✕</span>';

  $("#dist-body").innerHTML = rows.length ? rows.map(r => {
    const idx = distRows.indexOf(r);
    const gagal = KANAL.some(([k]) => r[k] !== "ok");
    return `<tr>
      <td class="t-strong">${esc(r.kpa)}</td><td>${esc(r.nama)}</td>
      ${KANAL.map(([k]) => `<td style="text-align:center">${glyph(r[k])}</td>`).join("")}
      <td>${gagal ? `<button class="btn btn-ghost btn-sm" data-retry="${idx}">↻ Kirim ulang</button>`
                  : '<span class="hint" style="margin:0">—</span>'}</td>
    </tr>`;
  }).join("")
  : `<tr><td colspan="${KANAL.length + 3}"><div class="empty"><h4>Semua distribusi berhasil</h4><p>Tidak ada kanal yang gagal atau tertunda.</p></div></td></tr>`;

  $("#dist-count").textContent = `menampilkan ${rows.length} dari ${distRows.length} KPA terbit hari ini`;
  renderDistMetrics();
}
$("#dist-search").oninput = renderDist;
$("#dist-only-bad").onclick = () => {
  distOnlyBad = !distOnlyBad;
  const b = $("#dist-only-bad");
  b.classList.toggle("btn-danger", distOnlyBad);
  b.classList.toggle("btn-ghost", !distOnlyBad);
  b.textContent = distOnlyBad ? "✓ Menampilkan gagal/pending" : "⚠ Tampilkan hanya gagal/pending";
  renderDist();
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-retry]");
  if (!b) return;
  const r = distRows[+b.dataset.retry];
  KANAL.forEach(([k]) => { if (r[k] !== "ok") r[k] = "ok"; });
  renderDist();
  toast(`Distribusi BDN ${r.kpa} berhasil dikirim ulang ke semua kanal.`, "ok");
});

/* simulasi live: status "pending" sesekali berubah jadi "terkirim" */
setInterval(() => {
  if (!$("#s-distribusi").classList.contains("active")) return;
  const kandidat = [];
  distRows.forEach((r, i) => KANAL.forEach(([k]) => { if (r[k] === "wait") kandidat.push([i, k]); }));
  if (!kandidat.length) return;
  const [i, k] = kandidat[Math.floor(Math.random() * kandidat.length)];
  distRows[i][k] = "ok";
  $("#dist-ago").textContent = "· update baru saja";
  renderDist();
}, PENGATURAN.jedaSimulasi);

/* ============================== PENDAFTARAN PESERTA BARU » UPLOAD: riwayat */
let uploadRiwayatPage = 1;

function pillPendaftaranStatus(s) {
  return s === "Diterima" ? "pill-ok" : (s === "Ditolak" || s === "Ditolak Verifikasi") ? "pill-bad" : "pill-warn";
}

/* Stepper progres "Pengajuan → Verifikasi → Pengajuan Diterima/Ditolak" —
   dipakai di halaman Detail Pendaftaran Peserta Baru, baik mekanisme
   Perorangan (tanpa tahap verifikasi terpisah) maupun Kolektif (via Upload,
   dengan tahap verifikasi sungguhan). */
function renderProgressSteps(containerId, steps) {
  const bg = s => s.state === "done" ? "var(--green)" : s.state === "active" ? "var(--navy)" : s.state === "bad" ? "var(--red)" : "var(--line)";
  const fg = s => s.state === "pending" ? "var(--muted)" : "#fff";
  const icon = (s, i) => s.state === "done" ? "✓" : s.state === "bad" ? "✕" : i + 1;
  $(`#${containerId}`).innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(${steps.length},1fr)">
      ${steps.map((s, i) => `
        <div style="display:flex;align-items:center">
          <div style="width:28px;height:28px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;background:${bg(s)};color:${fg(s)}">${icon(s, i)}</div>
          ${i < steps.length - 1 ? `<div style="flex:1;height:2px;background:${s.state === "done" ? "var(--green)" : "var(--line)"};margin:0 6px"></div>` : ""}
        </div>`).join("")}
      ${steps.map(s => `<div style="font-size:11px;color:var(--body);text-align:center;padding-top:8px;line-height:1.3">${esc(s.label)}</div>`).join("")}
    </div>`;
}

/* Mekanisme Perorangan: tidak ada tahap verifikasi terpisah, jadi tahap
   "Verifikasi" otomatis dianggap lolos begitu pengajuan disimpan. */
function ppProgressSteps(approvalStatus) {
  return [
    { label: "Pengajuan", state: "done" },
    { label: approvalStatus === "Diterima" ? "Diterima" : approvalStatus === "Ditolak" ? "Ditolak" : "Diterima/Ditolak",
      state: approvalStatus === "Diterima" ? "done" : approvalStatus === "Ditolak" ? "bad" : "active" }
  ];
}

/* Mekanisme Kolektif (via Upload): melalui tahap Verifikasi Kolektif dulu
   sebelum masuk antrean Approval. */
function kolektifProgressSteps(status) {
  const verifState = status === "Belum Terverifikasi" ? "active" : status === "Ditolak Verifikasi" ? "bad" : "done";
  const verifLabel = status === "Ditolak Verifikasi" ? "Verifikasi Ditolak"
    : verifState === "done" ? "Verifikasi Diterima" : "Verifikasi Diterima/Ditolak";
  const approvalReached = status !== "Belum Terverifikasi" && status !== "Ditolak Verifikasi";
  const approvalState = !approvalReached ? "pending" : status === "Diterima" ? "done" : status === "Ditolak" ? "bad" : "active";
  const approvalLabel = status === "Diterima" ? "Pengajuan Diterima" : status === "Ditolak" ? "Pengajuan Ditolak" : "Pengajuan Diterima/Ditolak";
  return [
    { label: "Pengajuan", state: "done" },
    { label: verifLabel, state: verifState },
    { label: approvalLabel, state: approvalState }
  ];
}

function uploadGotoView(view) {
  $("#upload-riwayat-view").style.display        = view === "riwayat"        ? "" : "none";
  $("#upload-riwayat-detail-view").style.display  = view === "riwayat-detail" ? "" : "none";
  $("#upload-wizard-view").style.display          = view === "wizard"        ? "" : "none";
  kolRenderDraftBanner();              /* banner draft hanya relevan di daftar riwayat */
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ------------------------------------------- draft unggah kolektif berjalan
   Pola dan alasannya sama dengan draft Perorangan (lihat catatan di sana):
   isi wizard hidup di DOM sehingga pindah sub modul tidak menghapusnya, flag
   ini cuma menandai ada isian yang belum disubmit supaya tidak tertimpa
   tombol "+ Upload Pendaftaran Peserta Baru" dan supaya browser mengingatkan
   sebelum tab ditutup. */
let kolDraftAda  = false;
let kolDraftStep = 1;

function kolTandaiDraft() {
  kolDraftAda = true;
  kolRenderDraftBanner();
}

function kolRenderDraftBanner() {
  $("#kol-draft-banner").style.display = kolDraftAda ? "" : "none";
  if (!kolDraftAda) return;
  const siap = cleanRows.length ? ` (${cleanRows.length} baris siap submit)` : "";
  $("#kol-draft-banner-teks").textContent =
    `Ada draft Pendaftaran Kolektif${siap} yang belum disubmit — isiannya masih `
    + "tersimpan sementara selama halaman ini belum ditutup.";
}

["input", "change"].forEach(ev =>
  $("#upload-wizard-view").addEventListener(ev, kolTandaiDraft));

function kolResetAll() {
  dirtyRows = DATA_LIST_KOTOR.map(r => ({ ...r, _err: { ...r._err } }));
  cleanRows = [];
  $("#k-nomor-agenda").value = "";
  $("#k-surat").value = "";
  $("#k-tgl-surat").value = "";
  $("#k-file-batch").value = "";
  $("#up-title").textContent = "Unggah file batch peserta";
  $("#up-sub").textContent   = "Format .xls / .csv sesuai template — maksimal 5.000 baris per batch";
  $("#to-step2").disabled = true;
  [2, 3].forEach(n => $(`.step[data-step="${n}"]`).disabled = true);
  kolDraftAda  = false;
  kolDraftStep = 1;
  kolRenderDraftBanner();
}

function kolLanjutkanDraft() {
  gotoStep(kolDraftStep);
  uploadGotoView("wizard");
}

function kolMulaiBaru() {
  kolResetAll();
  gotoStep(1);
  uploadGotoView("wizard");
}

function kolTanyaDraft() {
  $("#modal-title").textContent = "Draft Belum Disimpan";
  $("#modal-sub").textContent   = "Pendaftaran Kolektif";
  $("#modal-ico").style.display = "";
  $("#modal-ico").textContent   = "✎";
  $("#modal-body").innerHTML = `
    <div style="font-size:13px;color:var(--body);line-height:1.5;margin-bottom:18px">
      Unggahan sebelumnya belum disubmit. Lanjutkan draft tersebut, atau mulai
      unggahan baru dan buang isiannya?
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-danger" id="kol-draft-modal-baru">Mulai Baru</button>
      <button class="btn btn-primary" id="kol-draft-modal-lanjut">Lanjutkan Draft</button>
    </div>`;
  openModal();
  $("#kol-draft-modal-lanjut").onclick = () => { closeModal(); kolLanjutkanDraft(); };
  $("#kol-draft-modal-baru").onclick   = () => { closeModal(); kolMulaiBaru(); };
}

/* Saringan daftar riwayat Kolektif — sama seperti ppRiwayatFilter, dipakai
   bersama oleh tabel dan tombol Export Excel. */
function uploadRiwayatFilter() {
  const vBatch    = $("#upload-riwayat-f-batch").value.trim();
  const vAgenda   = $("#upload-riwayat-f-agenda").value.trim();
  const vKesatuan = $("#upload-riwayat-f-kesatuan").value.trim();
  const vStatus   = $("#upload-riwayat-f-status").value;
  const vTanggal  = $("#upload-riwayat-f-tanggal").value;

  const aktif = [];
  if (vBatch)            aktif.push(`Nomor Batch "${vBatch}"`);
  if (vAgenda)           aktif.push(`Nomor Agenda "${vAgenda}"`);
  if (vKesatuan)         aktif.push(`Kesatuan Pengaju "${vKesatuan}"`);
  if (vStatus !== "all") aktif.push(`Status ${vStatus}`);
  if (vTanggal)          aktif.push(`Tanggal ${fmtTgl(vTanggal)}`);

  const fBatch = vBatch.toLowerCase(), fAgenda = vAgenda.toLowerCase(),
        fKesatuan = vKesatuan.toLowerCase();
  const rows = uploadBatchRows.filter(r =>
    (vStatus === "all" || r.status === vStatus) &&
    (!fBatch    || r.nomorBatch.toLowerCase().includes(fBatch)) &&
    (!fAgenda   || r.nomorAgenda.toLowerCase().includes(fAgenda)) &&
    (!fKesatuan || r.kesatuanPengaju.toLowerCase().includes(fKesatuan)) &&
    (!vTanggal  || fmtTgl(vTanggal) === r.tglPengajuan));

  return { rows, aktif };
}

function renderUploadRiwayat() {
  const { rows } = uploadRiwayatFilter();
  const pageSize   = +$("#upload-riwayat-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (uploadRiwayatPage > totalPages) uploadRiwayatPage = totalPages;
  const start    = (uploadRiwayatPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#upload-riwayat-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td class="t-strong">${esc(r.nomorBatch)}</td>
      <td>${esc(r.nomorAgenda)}</td>
      <td>${esc(r.kesatuanPengaju)}</td>
      <td>${r.peserta.length}</td>
      <td><span class="pill ${pillPendaftaranStatus(r.status)}">${esc(r.status.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-upload-riwayat-detail="${r._id}">Lihat</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Belum ada riwayat upload</h4><p>Klik "+ Unggah File Excel" untuk memulai.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#upload-riwayat-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#upload-riwayat-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === uploadRiwayatPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-upload-riwayat-page="${p}">${p}</button>
  `).join("");
}
$("#upload-riwayat-page-size").onchange = () => { uploadRiwayatPage = 1; renderUploadRiwayat(); };
$("#upload-riwayat-cari").onclick = () => { uploadRiwayatPage = 1; renderUploadRiwayat(); };
/* Export mengikuti filter yang sedang dipakai; tanpa filter berarti seluruh
   riwayat kolektif ikut terekspor. */
$("#btn-export-upload-riwayat").onclick = () => {
  const { rows, aktif } = uploadRiwayatFilter();
  if (!rows.length) {
    toast("Tidak ada data yang cocok dengan filter — tidak ada yang diekspor.", "bad");
    return;
  }
  const peserta = rows.reduce((n, r) => n + r.peserta.length, 0);
  toast(aktif.length
    ? `${rows.length} batch (${peserta} peserta) diekspor ke Excel — filter: ${aktif.join(", ")}.`
    : `Semua ${rows.length} batch (${peserta} peserta) diekspor ke Excel (tanpa filter).`, "ok");
};

function renderUploadRiwayatDetail(batch) {
  $("#upload-riwayat-detail-sub").textContent = `${batch.nomorBatch} — ${batch.peserta.length} peserta`;
  renderProgressSteps("upload-riwayat-detail-progress", kolektifProgressSteps(batch.status));
  $("#upload-riwayat-detail-head").innerHTML =
    FIELDS.map((f, i) => `<th class="${i === 0 ? "stick-l" : ""}">${esc(f[1])}</th>`).join("");
  $("#upload-riwayat-detail-body").innerHTML = batch.peserta.length
    ? batch.peserta.map(p => `<tr>${FIELDS.map((f, i) =>
        `<td class="${i === 0 ? "stick-l " : ""}${i < 2 ? "t-strong" : ""}">${esc(p[f[0]])}</td>`
      ).join("")}</tr>`).join("")
    : `<tr><td colspan="${FIELDS.length}"><div class="empty"><h4>Tidak ada berkas</h4></div></td></tr>`;
}

/* Draft yang belum disubmit tidak langsung ditimpa — lihat kolTanyaDraft. */
$("#btn-upload-baru").onclick  = () => { if (kolDraftAda) kolTanyaDraft(); else kolMulaiBaru(); };
$("#kol-draft-lanjut").onclick = kolLanjutkanDraft;
$("#kol-draft-buang").onclick  = () => confirmModal(
  "Buang draft unggahan yang belum disubmit? Semua isian pada wizard akan dikosongkan.",
  () => { kolResetAll(); gotoStep(1); toast("Draft unggahan kolektif dibuang.", "ok"); },
  { title: "Buang Draft", okLabel: "Buang Draft" });
$("#k-batal").onclick = () => {
  uploadGotoView("riwayat");
  if (kolDraftAda) toast("Isian disimpan sementara sebagai draft — bisa dilanjutkan lagi dari daftar riwayat.");
};
$("#upload-riwayat-detail-kembali").onclick = () => uploadGotoView("riwayat");

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-upload-riwayat-detail]");
  if (bDetail) {
    renderUploadRiwayatDetail(uploadBatchRows.find(x => x._id === +bDetail.dataset.uploadRiwayatDetail));
    uploadGotoView("riwayat-detail");
    return;
  }
  const bPage = e.target.closest("[data-upload-riwayat-page]");
  if (bPage) { uploadRiwayatPage = +bPage.dataset.uploadRiwayatPage; renderUploadRiwayat(); }
});

/* ============================== PENDAFTARAN PESERTA BARU » VERIFIKASI UPLOAD */
let verifPage = 1;
let verifCurrentBatchId = null;

function verifDisplayStatus(r) {
  if (r.status === "Belum Terverifikasi") return "Belum Terverifikasi";
  if (r.status === "Ditolak Verifikasi")  return "Ditolak Verifikasi";
  return "Lolos Verifikasi";
}

function verifGotoView(view) {
  $("#verif-list-view").style.display   = view === "list"   ? "" : "none";
  $("#verif-detail-view").style.display = view === "detail" ? "" : "none";
  $("#verif-revisi-view").style.display = view === "revisi" ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderVerifikasiList() {
  const fBatch    = ($("#verif-f-batch").value    || "").toLowerCase();
  const fAgenda   = ($("#verif-f-agenda").value   || "").toLowerCase();
  const fKesatuan = ($("#verif-f-kesatuan").value || "").toLowerCase();
  const fStatus   = $("#verif-f-status").value;
  const fTanggal  = $("#verif-f-tanggal").value;

  const rows = uploadBatchRows.filter(r =>
    (fStatus === "all" || verifDisplayStatus(r) === fStatus) &&
    (!fBatch    || r.nomorBatch.toLowerCase().includes(fBatch)) &&
    (!fAgenda   || r.nomorAgenda.toLowerCase().includes(fAgenda)) &&
    (!fKesatuan || r.kesatuanPengaju.toLowerCase().includes(fKesatuan)) &&
    (!fTanggal  || fmtTgl(fTanggal) === r.tglPengajuan));

  const pageSize   = +$("#verif-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (verifPage > totalPages) verifPage = totalPages;
  const start    = (verifPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#verif-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td>${esc(r.kesatuanPengaju)}</td>
      <td class="t-strong">${esc(r.nomorBatch)}</td>
      <td>${esc(r.nomorAgenda)}</td>
      <td>${r.peserta.length}</td>
      <td><span class="pill ${pillPendaftaranStatus(verifDisplayStatus(r) === "Lolos Verifikasi" ? "Diterima" : verifDisplayStatus(r) === "Ditolak Verifikasi" ? "Ditolak" : "Tertunda")}">${esc(verifDisplayStatus(r).toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-verif-detail="${r._id}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#verif-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#verif-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === verifPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-verif-page="${p}">${p}</button>
  `).join("");
}
$("#verif-cari").onclick = () => { verifPage = 1; renderVerifikasiList(); };
$("#verif-page-size").onchange = () => { verifPage = 1; renderVerifikasiList(); };
$("#verif-export").onclick = () => toast("Daftar verifikasi upload diekspor ke Excel.");

let verifDetailPage = 1;

function renderVerifDetail(batch) {
  $("#verif-detail-sub").textContent = `${batch.nomorBatch} — ${batch.peserta.length} peserta`;
  renderProgressSteps("verif-detail-progress", kolektifProgressSteps(batch.status));

  const pageSize   = 10;
  const totalPages = Math.max(1, Math.ceil(batch.peserta.length / pageSize));
  if (verifDetailPage > totalPages) verifDetailPage = totalPages;
  const start    = (verifDetailPage - 1) * pageSize;
  const pageRows = batch.peserta.slice(start, start + pageSize);

  $("#verif-detail-head").innerHTML =
    FIELDS.map((f, i) => `<th class="${i === 0 ? "stick-l" : ""}">${esc(f[1])}</th>`).join("") + `<th class="stick-r">AKSI</th>`;
  $("#verif-detail-body").innerHTML = pageRows.length ? pageRows.map((p) => `
    <tr>${FIELDS.map((f, i) =>
      `<td class="${i === 0 ? "stick-l " : ""}${i < 2 ? "t-strong" : ""}">${esc(p[f[0]])}</td>`
    ).join("")}<td class="stick-r"><button class="btn btn-primary btn-sm btn-pill" data-verif-revisi="${batch._id}">Revisi</button></td></tr>`
  ).join("") : `<tr><td colspan="${FIELDS.length + 1}"><div class="empty"><h4>Tidak ada berkas</h4></div></td></tr>`;

  const shownFrom = batch.peserta.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, batch.peserta.length);
  $("#verif-detail-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${batch.peserta.length} peserta`;
  $("#verif-detail-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === verifDetailPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-verif-detail-page="${p}">${p}</button>
  `).join("");

  const isLastPage    = verifDetailPage === totalPages;
  const belumDiproses = batch.status === "Belum Terverifikasi";
  $("#verif-detail-actions").innerHTML = (isLastPage && belumDiproses) ? `
    <button class="btn btn-danger-solid" id="verif-tolak">✕ Tolak Verifikasi</button>
    <button class="btn btn-success" id="verif-setujui">✓ Setujui Verifikasi</button>` : "";
}

function verifConfirmSetujui(batch, onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Persetujuan Verifikasi";
  $("#modal-sub").textContent   = batch.nomorBatch;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Catatan Persetujuan (Opsional)</label>
      <textarea class="inp" id="verif-alasan-setuju" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan catatan persetujuan (opsional)"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="verif-setuju-batal">Batal</button>
      <button class="btn btn-success" id="verif-setuju-konfirmasi">✓ Setujui</button>
    </div>`;
  openModal();
  $("#verif-setuju-batal").onclick = closeModal;
  $("#verif-setuju-konfirmasi").onclick = () => {
    const catatan = $("#verif-alasan-setuju").value.trim();
    closeModal();
    onConfirm(catatan);
  };
}
function verifConfirmTolak(batch, onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Penolakan Verifikasi";
  $("#modal-sub").textContent   = batch.nomorBatch;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Alasan Menolak <span class="req">*</span></label>
      <textarea class="inp" id="verif-alasan-tolak" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan alasan penolakan"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="verif-tolak-batal">Batal</button>
      <button class="btn btn-danger-solid" id="verif-tolak-konfirmasi">✕ Tolak</button>
    </div>`;
  openModal();
  $("#verif-tolak-batal").onclick = closeModal;
  $("#verif-tolak-konfirmasi").onclick = () => {
    const alasan = $("#verif-alasan-tolak").value.trim();
    if (!alasan) { toast("Alasan menolak wajib diisi.", "bad"); return; }
    closeModal();
    onConfirm(alasan);
  };
}

const VERIF_EDITABLE = [
  ["sts", "STS PERSONIL"], ["unor", "UNOR"], ["angkatan", "ANGKATAN"],
  ["kdPangkat", "KODE PANGKAT"], ["kdKesatuan", "KODE_KESATUAN"], ["kdKancab", "KODE_KANCAB"]
];
/* Urutan & pencarian per kolom pada tabel revisi. `col` menyimpan kunci FIELDS
   yang sedang diurutkan, `cari` menyimpan kata kunci tiap kolom. */
let verifRevisiSort = { col: null, dir: 1 };
let verifRevisiCari = {};

/* Nilai input yang sedang diketik disimpan dulu ke data sebelum tabel
   digambar ulang (urut/cari), supaya revisi yang belum disimpan tidak hilang. */
function verifRevisiSerap() {
  const batch = uploadBatchRows.find(x => x._id === verifCurrentBatchId);
  if (!batch) return;
  $$("#verif-revisi-body [data-verif-edit-idx]").forEach(inp => {
    batch.peserta[+inp.dataset.verifEditIdx][inp.dataset.verifEditKey] = inp.value.trim();
  });
}

function renderVerifRevisiHead() {
  $("#verif-revisi-head").innerHTML = FIELDS.map((f, i) => `
    <th class="th-sort ${i === 0 ? "stick-l" : ""}" data-verif-revisi-sort="${f[0]}">${esc(f[1])}
      <span class="sort-ind">${verifRevisiSort.col === f[0] ? (verifRevisiSort.dir === 1 ? "▲" : "▼") : "⇅"}</span>
    </th>`).join("");
  $("#verif-revisi-filter").innerHTML = FIELDS.map((f, i) => `
    <th class="${i === 0 ? "stick-l" : ""}">
      <input class="inp-col" data-verif-revisi-cari="${f[0]}" value="${esc(verifRevisiCari[f[0]] || "")}" placeholder="⌕ Cari">
    </th>`).join("");
}

function renderVerifRevisiBody() {
  const batch = uploadBatchRows.find(x => x._id === verifCurrentBatchId);
  if (!batch) return;

  /* idx = posisi asli di batch.peserta, tetap dipakai walau baris diurut/disaring */
  let rows = batch.peserta.map((p, idx) => ({ p, idx })).filter(({ p }) =>
    FIELDS.every(f => {
      const q = (verifRevisiCari[f[0]] || "").trim().toLowerCase();
      return !q || String(p[f[0]] ?? "").toLowerCase().includes(q);
    }));

  if (verifRevisiSort.col) rows.sort((a, b) =>
    String(a.p[verifRevisiSort.col] ?? "").localeCompare(
      String(b.p[verifRevisiSort.col] ?? ""), "id", { numeric: true }) * verifRevisiSort.dir);

  $("#verif-revisi-sub").textContent = rows.length === batch.peserta.length
    ? `${batch.nomorBatch} — ${batch.peserta.length} peserta`
    : `${batch.nomorBatch} — menampilkan ${rows.length} dari ${batch.peserta.length} peserta`;

  $("#verif-revisi-body").innerHTML = rows.length ? rows.map(({ p, idx }) => `
    <tr>${FIELDS.map((f, i) => {
      const editable = VERIF_EDITABLE.some(([k]) => k === f[0]);
      const cls = (i === 0 ? "stick-l " : "") + (i < 2 ? "t-strong" : "");
      return editable
        ? `<td class="${cls}"><input class="inp" style="min-width:120px" data-verif-edit-idx="${idx}" data-verif-edit-key="${f[0]}" value="${esc(p[f[0]])}"></td>`
        : `<td class="${cls}">${esc(p[f[0]])}</td>`;
    }).join("")}</tr>`).join("")
    : `<tr><td colspan="${FIELDS.length}"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah kata kunci pencarian kolom.</p></div></td></tr>`;
}

function renderVerifRevisi(batch) {
  verifCurrentBatchId = batch._id;
  verifRevisiSort = { col: null, dir: 1 };
  verifRevisiCari = {};
  renderVerifRevisiHead();
  renderVerifRevisiBody();
}

/* Klik judul kolom → A→Z, klik lagi → Z→A */
document.addEventListener("click", e => {
  const th = e.target.closest("[data-verif-revisi-sort]");
  if (!th) return;
  const col = th.dataset.verifRevisiSort;
  if (verifRevisiSort.col === col) verifRevisiSort.dir *= -1;
  else verifRevisiSort = { col, dir: 1 };
  verifRevisiSerap();
  renderVerifRevisiHead();
  renderVerifRevisiBody();
});

/* Ketik di kotak pencarian kolom → hanya <tbody> yang digambar ulang,
   supaya kursor tetap berada di kotak yang sedang diketik. */
$("#verif-revisi-filter").addEventListener("input", e => {
  const inp = e.target.closest("[data-verif-revisi-cari]");
  if (!inp) return;
  verifRevisiSerap();
  verifRevisiCari[inp.dataset.verifRevisiCari] = inp.value;
  renderVerifRevisiBody();
});

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-verif-detail]");
  if (bDetail) {
    verifCurrentBatchId = +bDetail.dataset.verifDetail;
    verifDetailPage = 1;
    renderVerifDetail(uploadBatchRows.find(x => x._id === verifCurrentBatchId));
    verifGotoView("detail");
    return;
  }
  const bRevisi = e.target.closest("[data-verif-revisi]");
  if (bRevisi) {
    verifCurrentBatchId = +bRevisi.dataset.verifRevisi;
    renderVerifRevisi(uploadBatchRows.find(x => x._id === verifCurrentBatchId));
    verifGotoView("revisi");
    return;
  }
  const bPage = e.target.closest("[data-verif-page]");
  if (bPage) { verifPage = +bPage.dataset.verifPage; renderVerifikasiList(); return; }

  const bDetailPage = e.target.closest("[data-verif-detail-page]");
  if (bDetailPage) {
    verifDetailPage = +bDetailPage.dataset.verifDetailPage;
    renderVerifDetail(uploadBatchRows.find(x => x._id === verifCurrentBatchId));
    return;
  }

  if (e.target.closest("#verif-setujui")) {
    const batch = uploadBatchRows.find(x => x._id === verifCurrentBatchId);
    verifConfirmSetujui(batch, () => {
      batch.status = "Tertunda";
      renderUploadRiwayat();
      renderVerifikasiList();
      renderApprovalList();
      toast(`Batch ${batch.nomorBatch} lolos verifikasi dan masuk antrean Approval.`, "ok");
      verifGotoView("list");
    });
    return;
  }
  if (e.target.closest("#verif-tolak")) {
    const batch = uploadBatchRows.find(x => x._id === verifCurrentBatchId);
    verifConfirmTolak(batch, alasan => {
      batch.status = "Ditolak Verifikasi";
      batch.catatanVerifikasi = alasan;
      renderUploadRiwayat();
      renderVerifikasiList();
      toast(`Batch ${batch.nomorBatch} ditolak pada tahap verifikasi.`, "bad");
      verifGotoView("list");
    });
    return;
  }
});
$("#verif-detail-kembali").onclick = () => { renderVerifikasiList(); verifGotoView("list"); };
$("#verif-revisi-kembali").onclick = () => {
  renderVerifDetail(uploadBatchRows.find(x => x._id === verifCurrentBatchId));
  verifGotoView("detail");
};
$("#verif-simpan-revisi").onclick = () => {
  verifRevisiSerap();
  const batch = uploadBatchRows.find(x => x._id === verifCurrentBatchId);
  toast(`Perubahan data peserta batch ${batch.nomorBatch} tersimpan.`, "ok");
  renderVerifDetail(batch);
  verifGotoView("detail");
};

/* ============================== PENDAFTARAN PESERTA BARU » APPROVAL */
let apprPage = 1;
let apprCurrentType = null;
let apprCurrentId   = null;

function apprGotoView(view) {
  $("#appr-page-head").style.display     = view === "list" ? "" : "none";
  $("#appr-list-view").style.display     = view === "list" ? "" : "none";
  $("#appr-detail-a-view").style.display = view === "a"    ? "" : "none";
  $("#appr-detail-b-view").style.display = view === "b"    ? "" : "none";
  $("#appr-detail-c-view").style.display = view === "c"    ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function apprConfirmSetujui(onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Persetujuan";
  $("#modal-sub").textContent   = "";
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Catatan Persetujuan (Opsional)</label>
      <textarea class="inp" id="appr-alasan-setuju" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan catatan persetujuan (opsional)"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="appr-setuju-batal">Batal</button>
      <button class="btn btn-success" id="appr-setuju-konfirmasi">✓ Setujui</button>
    </div>`;
  openModal();
  $("#appr-setuju-batal").onclick = closeModal;
  $("#appr-setuju-konfirmasi").onclick = () => {
    const catatan = $("#appr-alasan-setuju").value.trim();
    closeModal();
    onConfirm(catatan);
  };
}
function apprConfirmTolak(onConfirm) {
  $("#modal-title").textContent = "Konfirmasi Penolakan";
  $("#modal-sub").textContent   = "";
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Alasan Menolak <span class="req">*</span></label>
      <textarea class="inp" id="appr-alasan-tolak" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan alasan penolakan"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="appr-tolak-batal">Batal</button>
      <button class="btn btn-danger-solid" id="appr-tolak-konfirmasi">✕ Tolak</button>
    </div>`;
  openModal();
  $("#appr-tolak-batal").onclick = closeModal;
  $("#appr-tolak-konfirmasi").onclick = () => {
    const alasan = $("#appr-alasan-tolak").value.trim();
    if (!alasan) { toast("Alasan menolak wajib diisi.", "bad"); return; }
    closeModal();
    onConfirm(alasan);
  };
}

/* A. Perorangan — summary lengkap + Setujui/Tolak */
function renderApprovalDetailA(id) {
  const r = peroranganRows.find(x => x._id === id);
  apprCurrentType = "perorangan"; apprCurrentId = id;
  $("#appr-a-sub").textContent = `${r.dataPeserta.nama} — ${r.nomorAgenda}`;
  renderProgressSteps("appr-a-progress", ppProgressSteps(r.approvalStatus));
  const p = r.dataPeserta;
  apprEditSection({
    headId: "appr-a-pengajuan-head", bodyId: "appr-a-pengajuan", obj: r.dataPengajuan,
    preamble: ppReviewRow("Jenis Pendaftaran Baru", r.dataPengajuan.jenis) + ppReviewRow("Nomor Agenda", r.nomorAgenda),
    fields: [
      { key: "nomorSurat", label: "Nomor Surat Pengantar" },
      { key: "instansi", label: "Kesatuan Pengaju" },
      { key: "tglSurat", label: "Tanggal Surat Pengantar" }
    ]
  });
  apprEditSection({
    headId: "appr-a-peserta-head", bodyId: "appr-a-peserta", obj: p,
    fields: PP_PESERTA_FIELDS.map(([key, label]) => ({ key, label }))
  });
  apprEditBerkas("appr-a-berkas-head", "appr-a-berkas", r.berkas);

  if (r.approvalStatus === "Tertunda") {
    $("#appr-a-actions").innerHTML = `
      <button class="btn btn-danger-solid" id="appr-a-tolak">✕ Tolak</button>
      <button class="btn btn-success" id="appr-a-setuju">✓ Setujui</button>`;
    $("#appr-a-setuju").onclick = () => apprConfirmSetujui(catatan => {
      r.approvalStatus = "Diterima"; r.catatanApproval = catatan;
      renderApprovalList();
      toast(`Pengajuan ${p.nama} disetujui.`, "ok");
      apprGotoView("list");
    });
    $("#appr-a-tolak").onclick = () => apprConfirmTolak(alasan => {
      r.approvalStatus = "Ditolak"; r.catatanApproval = alasan;
      renderApprovalList();
      toast(`Pengajuan ${p.nama} ditolak.`, "bad");
      apprGotoView("list");
    });
  } else {
    $("#appr-a-actions").innerHTML = `<span class="pill ${r.approvalStatus === "Diterima" ? "pill-ok" : "pill-bad"}">${esc(r.approvalStatus.toUpperCase())}</span>`;
  }
}

/* B. Kolektif — daftar peserta dalam satu batch */
let apprDetailBPage = 1;

/* Tombol Setujui/Tolak sengaja hanya muncul di halaman terakhir, supaya
   pengapproval melihat seluruh peserta batch dulu sebelum memutuskan —
   pola yang sama dipakai di Verifikasi Kolektif. */
function renderApprovalDetailBActions(batch, halamanTerakhir) {
  if (batch.status !== "Tertunda") {
    $("#appr-b-actions").innerHTML = `<span class="pill ${pillPendaftaranStatus(batch.status)}">${esc(batch.status.toUpperCase())}</span>`;
    return;
  }
  if (!halamanTerakhir) {
    $("#appr-b-actions").innerHTML = `<div class="hint" style="margin:0">Buka halaman terakhir untuk menyetujui atau menolak batch ini.</div>`;
    return;
  }
  $("#appr-b-actions").innerHTML = `
    <button class="btn btn-danger-solid" id="appr-b-tolak">✕ Tolak</button>
    <button class="btn btn-success" id="appr-b-setuju">✓ Setujui</button>`;
  $("#appr-b-setuju").onclick = () => apprConfirmSetujui(catatan => {
    const now = new Date();
    const pad = v => String(v).padStart(2, "0");
    batch.status = "Diterima"; batch.catatanApproval = catatan;
    batch.tglApproval = fmtTgl(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
    renderApprovalList(); renderUploadRiwayat(); renderVerifikasiList(); renderNominatif();
    toast(`Batch ${batch.nomorBatch} disetujui.`, "ok");
    apprGotoView("list");
  });
  $("#appr-b-tolak").onclick = () => apprConfirmTolak(alasan => {
    batch.status = "Ditolak"; batch.catatanApproval = alasan;
    renderApprovalList(); renderUploadRiwayat(); renderVerifikasiList();
    toast(`Batch ${batch.nomorBatch} ditolak.`, "bad");
    apprGotoView("list");
  });
}

function renderApprovalDetailBTable(batch) {
  const fBatch    = ($("#appr-b-f-batch").value    || "").toLowerCase();
  const fAgenda   = ($("#appr-b-f-agenda").value   || "").toLowerCase();
  const fKesatuan = ($("#appr-b-f-kesatuan").value || "").toLowerCase();
  const fTanggal  = $("#appr-b-f-tanggal").value;
  const cocok = (!fBatch    || batch.nomorBatch.toLowerCase().includes(fBatch))
    && (!fAgenda   || batch.nomorAgenda.toLowerCase().includes(fAgenda))
    && (!fKesatuan || batch.kesatuanPengaju.toLowerCase().includes(fKesatuan))
    && (!fTanggal  || fmtTgl(fTanggal) === batch.tglPengajuan);

  const rows = cocok ? batch.peserta : [];
  const pageSize   = 10;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (apprDetailBPage > totalPages) apprDetailBPage = totalPages;
  const start    = (apprDetailBPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#appr-b-body").innerHTML = pageRows.length ? pageRows.map((p, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(batch.tglPengajuan)}</td>
      <td class="t-strong">${esc(batch.nomorBatch)}</td>
      <td>${esc(batch.nomorAgenda)}</td>
      <td>${esc(batch.kesatuanPengaju)}</td>
      <td>1</td>
      <td class="t-name">${esc(p.nama)}</td>
      <td><button class="btn btn-info btn-sm" data-appr-c="${start + i}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#appr-b-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} peserta`;
  $("#appr-b-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === apprDetailBPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-appr-b-page="${p}">${p}</button>
  `).join("");

  renderApprovalDetailBActions(batch, apprDetailBPage === totalPages);
}
function renderApprovalDetailB(batchId) {
  const batch = uploadBatchRows.find(x => x._id === batchId);
  apprCurrentType = "kolektif"; apprCurrentId = batchId;
  $("#appr-b-sub").textContent = `${batch.nomorBatch} — ${batch.peserta.length} peserta`;
  renderProgressSteps("appr-b-progress", kolektifProgressSteps(batch.status));
  $("#appr-b-f-batch").value    = batch.nomorBatch;
  $("#appr-b-f-agenda").value   = batch.nomorAgenda;
  $("#appr-b-f-kesatuan").value = batch.kesatuanPengaju;
  $("#appr-b-f-tanggal").value  = "";
  apprDetailBPage = 1;
  renderApprovalDetailBTable(batch);
}
$("#appr-b-cari").onclick   = () => {
  apprDetailBPage = 1;
  renderApprovalDetailBTable(uploadBatchRows.find(x => x._id === apprCurrentId));
};
$("#appr-b-export").onclick = () => toast("Daftar peserta batch diekspor ke Excel.");

/* C. Kolektif — summary satu peserta (baca saja; Setujui/Tolak ada di
   halaman Detail Approval — Kolektif [B], berlaku untuk seluruh batch) */
function renderApprovalDetailC(batchId, pesertaIdx) {
  const batch = uploadBatchRows.find(x => x._id === batchId);
  const p = batch.peserta[pesertaIdx];
  $("#appr-c-sub").textContent = `${p.nama} — ${batch.nomorBatch}`;
  const dp = batch.dataPengajuan || {};
  apprEditSection({
    headId: "appr-c-pengajuan-head", bodyId: "appr-c-pengajuan", obj: dp,
    preamble: ppReviewRow("Jenis Pendaftaran Baru", dp.jenis || "Kolektif")
      + ppReviewRow("Nomor Agenda", batch.nomorAgenda) + ppReviewRow("Nomor Batch", batch.nomorBatch),
    fields: [
      { key: "nomorSurat", label: "Nomor Surat Pengantar" },
      { key: "instansi", label: "Kesatuan Pengaju" },
      { key: "tglSurat", label: "Tanggal Surat Pengantar" }
    ]
  });
  apprEditSection({
    headId: "appr-c-peserta-head", bodyId: "appr-c-peserta", obj: p,
    fields: FIELDS.map(([key, label]) => ({ key, label }))
  });
  apprEditBerkas("appr-c-berkas-head", "appr-c-berkas", p.berkas || (p.berkas = []));

  /* Status "Tertunda" tidak ditampilkan di sini — keputusan Setujui/Tolak
     ada di halaman Detail Approval Kolektif [B], berlaku untuk seluruh batch. */
  const apprCAksi = $("#appr-c-actions");
  if (batch.status === "Tertunda") {
    apprCAksi.innerHTML = ""; apprCAksi.style.display = "none";
  } else {
    apprCAksi.style.display = "";
    apprCAksi.innerHTML = `<span class="pill ${pillPendaftaranStatus(batch.status)}">${esc(batch.status.toUpperCase())}</span>`;
  }
}

function apprCombinedRows() {
  /* Pengajuan Kolektif dari sub modul Perorangan (via "Jenis Pendaftaran Baru")
     belum masuk ke antrean Approval ini — halaman Detail A di sini hanya
     mengerti bentuk satu peserta (dataPeserta), belum daftar banyak peserta
     (pesertaList). Untuk sekarang pengajuan itu hanya bisa dilihat lewat
     riwayat di sub modul Perorangan sendiri. */
  const per = peroranganRows.filter(r => (r.jenis || "Perorangan") !== "Kolektif").map(r => ({
    type: "perorangan", refId: r._id,
    tglPengajuan: r.tglPengajuan, nomorBatch: "-", nomorAgenda: r.nomorAgenda,
    nomorSurat: r.dataPengajuan.nomorSurat, tglSurat: r.dataPengajuan.tglSurat,
    kesatuanPengaju: r.kesatuanPengaju, jumlahBerkas: r.berkas.filter(b => b.file).length,
    status: r.approvalStatus
  }));
  const kol = uploadBatchRows.filter(r => r.status !== "Belum Terverifikasi" && r.status !== "Ditolak Verifikasi").map(r => ({
    type: "kolektif", refId: r._id,
    tglPengajuan: r.tglPengajuan, nomorBatch: r.nomorBatch, nomorAgenda: r.nomorAgenda,
    nomorSurat: (r.dataPengajuan || {}).nomorSurat, tglSurat: (r.dataPengajuan || {}).tglSurat,
    kesatuanPengaju: r.kesatuanPengaju, jumlahBerkas: r.peserta.length,
    status: r.status
  }));
  return [...per, ...kol];
}

function renderApprovalList() {
  const fBatch     = ($("#appr-f-batch").value     || "").toLowerCase();
  const fAgenda    = ($("#appr-f-agenda").value    || "").toLowerCase();
  const fStatus    = $("#appr-f-status").value;
  const fKesatuan  = ($("#appr-f-kesatuan").value  || "").toLowerCase();
  const fTanggal   = $("#appr-f-tanggal").value;
  const fSurat     = ($("#appr-f-surat").value     || "").toLowerCase();
  const fTglSurat  = $("#appr-f-tgl-surat").value;

  const rows = apprCombinedRows().filter(r =>
    (fStatus === "all" || r.status === fStatus) &&
    (!fBatch    || r.nomorBatch.toLowerCase().includes(fBatch)) &&
    (!fAgenda   || r.nomorAgenda.toLowerCase().includes(fAgenda)) &&
    (!fKesatuan || r.kesatuanPengaju.toLowerCase().includes(fKesatuan)) &&
    (!fTanggal  || fmtTgl(fTanggal) === r.tglPengajuan) &&
    (!fSurat    || (r.nomorSurat || "").toLowerCase().includes(fSurat)) &&
    (!fTglSurat || fmtTgl(fTglSurat) === r.tglSurat));

  const pageSize   = +$("#appr-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (apprPage > totalPages) apprPage = totalPages;
  const start    = (apprPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#appr-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td class="t-strong">${esc(r.nomorBatch)}</td>
      <td>${esc(r.nomorAgenda)}</td>
      <td>${esc(r.nomorSurat || "-")}</td>
      <td>${esc(r.tglSurat || "-")}</td>
      <td>${esc(r.kesatuanPengaju)}</td>
      <td>${r.jumlahBerkas}</td>
      <td><span class="pill ${r.status === "Diterima" ? "pill-ok" : r.status === "Ditolak" ? "pill-bad" : "pill-warn"}">${esc(r.status.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-appr-detail="${r.type}:${r.refId}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="10"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#appr-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#appr-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === apprPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-appr-page="${p}">${p}</button>
  `).join("");
}
$("#appr-cari").onclick      = () => { apprPage = 1; renderApprovalList(); };
$("#appr-f-status").onchange = () => { apprPage = 1; renderApprovalList(); };
$("#appr-page-size").onchange = () => { apprPage = 1; renderApprovalList(); };
$("#appr-export").onclick    = () => toast("Daftar approval pendaftaran peserta baru diekspor ke Excel.");

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-appr-detail]");
  if (bDetail) {
    const [type, id] = bDetail.dataset.apprDetail.split(":");
    if (type === "perorangan") { renderApprovalDetailA(+id); apprGotoView("a"); }
    else { renderApprovalDetailB(+id); apprGotoView("b"); }
    return;
  }
  const bC = e.target.closest("[data-appr-c]");
  if (bC) { renderApprovalDetailC(apprCurrentId, +bC.dataset.apprC); apprGotoView("c"); return; }
  const bPage = e.target.closest("[data-appr-page]");
  if (bPage) { apprPage = +bPage.dataset.apprPage; renderApprovalList(); return; }
  const bPageB = e.target.closest("[data-appr-b-page]");
  if (bPageB) {
    apprDetailBPage = +bPageB.dataset.apprBPage;
    renderApprovalDetailBTable(uploadBatchRows.find(x => x._id === apprCurrentId));
  }
});
$("#appr-a-kembali").onclick = () => { renderApprovalList(); apprGotoView("list"); };
$("#appr-b-kembali").onclick = () => { renderApprovalList(); apprGotoView("list"); };
/* Hanya tabelnya yang dirender ulang supaya halaman paginasi yang sedang
   dibuka tidak melompat kembali ke halaman 1. */
$("#appr-c-kembali").onclick = () => {
  renderApprovalDetailBTable(uploadBatchRows.find(x => x._id === apprCurrentId));
  apprGotoView("b");
};

/* ============================== PENDAFTARAN PESERTA BARU » DAFTAR NOMINATIF
   Menampilkan batch kolektif yang sudah "Diterima" di Approval — daftar
   nominatif hanya untuk batch yang berstatus bersih/tervalidasi. */
let nominatifPage = 1;

function nominatifGotoView(view) {
  $("#nominatif-page-head").style.display   = view === "list"   ? "" : "none";
  $("#nominatif-list-view").style.display   = view === "list"   ? "" : "none";
  $("#nominatif-detail-view").style.display = view === "detail" ? "" : "none";
  $("#nominatif-kpa-view").style.display    = view === "kpa"    ? "" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* PIC UNOR/Kesatuan hanya boleh melihat Daftar Nominatif: tombol Cetak Surat
   Pengantar dan Cetak PDF pada pratinjau KPA disembunyikan untuk role itu,
   sedangkan daftar dan pratinjau kartunya tetap bisa dibuka. */
function nominatifBolehCetak() { return roleSaatIni() !== ROLE_PIC; }

/* Mengunduh surat pengantar yang sudah jadi terbuka untuk PIC UNOR/Kesatuan
   maupun Divisi Kepesertaan — keduanya memerlukan salinan suratnya. */
function nominatifBolehUnduhSurat() {
  const role = roleSaatIni();
  return role === ROLE_PIC || roleOfficer(role);
}

/* Yang bisa diunduh hanya surat pengantar yang sudah lolos Approval Cetak
   Surat Pengantar untuk batch tersebut. */
function nominatifSuratDisetujui(batch) {
  return apprSuratRows.find(r => r.nomorBatch === batch.nomorBatch && r.status === "Diterima");
}

function nominatifUnduhSurat(batch) {
  const surat = nominatifSuratDisetujui(batch);
  if (surat) {
    toast(`Surat Pengantar ${surat.nomorSurat} diunduh sebagai PDF.`, "ok");
    return;
  }
  const tertunda = apprSuratRows.some(r => r.nomorBatch === batch.nomorBatch && r.status === "Tertunda");
  toast(tertunda
    ? `Surat Pengantar batch ${batch.nomorBatch} masih menunggu approval — belum bisa diunduh.`
    : `Belum ada Surat Pengantar yang disetujui untuk batch ${batch.nomorBatch}.`, "bad");
}

/* Dipakai ulang saat role diganti dari navbar, supaya tombol Cetak PDF di
   pratinjau KPA ikut menyesuaikan tanpa perlu merender ulang kartunya. */
function nominatifTerapkanHakCetak() {
  $("#nominatif-kpa-cetak").style.display = nominatifBolehCetak() ? "" : "none";
}

function renderNominatif() {
  const bolehCetak = nominatifBolehCetak();
  const bolehUnduh = nominatifBolehUnduhSurat();
  const fBatch    = ($("#nominatif-f-batch").value    || "").toLowerCase();
  const fAgenda   = ($("#nominatif-f-agenda").value   || "").toLowerCase();
  const fKesatuan = ($("#nominatif-f-kesatuan").value || "").toLowerCase();
  const fTanggal  = $("#nominatif-f-tanggal").value;
  const fSurat    = ($("#nominatif-f-surat").value    || "").toLowerCase();
  const fTglSurat = $("#nominatif-f-tgl-surat").value;

  const rows = uploadBatchRows.filter(r => {
    const dp = r.dataPengajuan || {};
    return r.status === "Diterima"
      && (!fBatch    || r.nomorBatch.toLowerCase().includes(fBatch))
      && (!fAgenda   || r.nomorAgenda.toLowerCase().includes(fAgenda))
      && (!fKesatuan || r.kesatuanPengaju.toLowerCase().includes(fKesatuan))
      && (!fTanggal  || fmtTgl(fTanggal) === r.tglPengajuan)
      && (!fSurat    || (dp.nomorSurat || "").toLowerCase().includes(fSurat))
      && (!fTglSurat || fmtTgl(fTglSurat) === dp.tglSurat);
  });

  const pageSize   = +$("#nominatif-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (nominatifPage > totalPages) nominatifPage = totalPages;
  const start    = (nominatifPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#nominatif-body").innerHTML = pageRows.length ? pageRows.map((r, i) => {
    const dp = r.dataPengajuan || {};
    return `
    <tr>
      <td>${start + i + 1}</td>
      <td class="t-strong">${esc(r.nomorBatch)}</td>
      <td>${esc(r.nomorAgenda)}</td>
      <td>${esc(dp.nomorSurat || "-")}</td>
      <td>${esc(dp.tglSurat || "-")}</td>
      <td>${esc(r.kesatuanPengaju)}</td>
      <td>${r.peserta.length}</td>
      <td>${esc(r.tglApproval || "-")}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td>
        <button class="btn btn-ghost btn-sm" data-nominatif-detail="${r._id}">👤 Peserta ›</button>
        ${bolehCetak ? `<button class="btn btn-primary btn-sm" data-nominatif-surat="${r._id}">🖶 Cetak Surat Pengantar</button>` : ""}
        ${bolehUnduh ? `<button class="btn btn-ghost btn-sm" data-nominatif-unduh="${r._id}">⤓ Unduh Surat Pengantar</button>` : ""}
      </td>
    </tr>`;
  }).join("")
    : `<tr><td colspan="10"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#nominatif-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#nominatif-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === nominatifPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-nominatif-page="${p}">${p}</button>
  `).join("");
}
$("#nominatif-cari").onclick       = () => { nominatifPage = 1; renderNominatif(); };
$("#nominatif-page-size").onchange = () => { nominatifPage = 1; renderNominatif(); };
$("#nominatif-export").onclick     = () => toast("Buku daftar nominatif diekspor ke Excel.");

let nominatifDetailBatch = null;

function renderNominatifDetail(batch) {
  nominatifDetailBatch = batch;
  $("#nominatif-detail-sub").textContent = `${batch.nomorBatch} — ${batch.peserta.length} peserta`;
  $("#nominatif-detail-head").innerHTML =
    FIELDS.map((f, i) => `<th class="${i === 0 ? "stick-l" : ""}">${esc(f[1])}</th>`).join("")
    + `<th class="stick-r">Aksi</th>`;
  $("#nominatif-detail-body").innerHTML = batch.peserta.length
    ? batch.peserta.map((p, idx) => `<tr>${FIELDS.map((f, i) =>
        `<td class="${i === 0 ? "stick-l " : ""}${i < 2 ? "t-strong" : ""}">${esc(p[f[0]])}</td>`
      ).join("")}<td class="stick-r">
        <button class="btn btn-info btn-sm" data-nominatif-kpa-peserta="${idx}">▤ Cetak KPA</button>
      </td></tr>`).join("")
    : `<tr><td colspan="${FIELDS.length + 1}"><div class="empty"><h4>Tidak ada peserta</h4></div></td></tr>`;
}
$("#nominatif-detail-kembali").onclick = () => nominatifGotoView("list");

/* -------- Pratinjau Cetak KPA
   Peserta hasil upload belum punya nomor KPA, jadi nomor kartu dan pola
   QR-nya dibangkitkan secara tetap (deterministik) dari NRP + nama — supaya
   kartu yang sama selalu tampil dengan nomor yang sama. */
function kpaHash(teks, awal) {
  let h = awal;
  for (const c of String(teks)) h = (h * 33 + c.charCodeAt(0)) % 233280;
  return h;
}
/* Kolom UNOR pada berkas upload berisi kode; kartu mencetak namanya.
   Urutannya sama dengan pilihan UNOR di form Pendaftaran Perorangan. */
const KPA_UNOR = { "1":"TNI AD", "2":"TNI AL", "3":"TNI AU", "4":"POLRI", "5":"MABES TNI", "6":"KEMHAN" };

function kpaUnor(p) {
  return KPA_UNOR[String(p.unor)] || p.unor || p.kesatuan || "";
}
function kpaNomor(p) {
  if (p.ktpa) return p.ktpa;
  const HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const h = kpaHash(`${p.nrp || ""}${p.nama || ""}`, 7);
  return HURUF[h % 24] + HURUF[(h >> 4) % 24] + String(h % 1000000).padStart(6, "0");
}

/* QR hiasan: 21×21 modul dengan tiga pola pencari di sudut seperti QR asli,
   sisanya diisi pola tetap dari kode kartu. Digambar sebagai SVG inline —
   modul yang bersebelahan digabung jadi satu <rect> agar markupnya ringan. */
function kpaQr(kode) {
  const N = 21, SISI = 4, PAD = 2;
  const on = Array.from({ length: N }, () => new Array(N).fill(false));
  const pencari = (r0, c0) => {
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      const tepi = r === 0 || r === 6 || c === 0 || c === 6;
      const inti = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      on[r0 + r][c0 + c] = tepi || inti;
    }
  };
  pencari(0, 0); pencari(0, N - 7); pencari(N - 7, 0);
  const bebas = (r, c) =>
    !((r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8));

  let h = kpaHash(kode, 11);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    h = (h * 9301 + 49297) % 233280;
    if (bebas(r, c)) on[r][c] = h > 116640;
  }

  let kotak = "";
  for (let r = 0; r < N; r++) {
    let c = 0;
    while (c < N) {
      if (!on[r][c]) { c++; continue; }
      let w = 1;
      while (c + w < N && on[r][c + w]) w++;
      kotak += `<rect x="${(PAD + c) * SISI}" y="${(PAD + r) * SISI}" width="${w * SISI}" height="${SISI}"/>`;
      c += w;
    }
  }
  const sisi = (N + PAD * 2) * SISI;
  return `<svg viewBox="0 0 ${sisi} ${sisi}" role="img" aria-label="QR ${esc(kode)}">
      <rect width="${sisi}" height="${sisi}" fill="#fff"/><g fill="#0f172a">${kotak}</g></svg>`;
}

/* `ikon` boleh kosong — baris Pangkat dan Unor pada kartu memang tanpa ikon,
   tapi kolomnya tetap disediakan supaya teksnya sejajar dengan baris lain. */
function kpaBaris(ikon, label, nilai) {
  return `<div class="kpa-row">
      <span class="kpa-ico${ikon ? "" : " kpa-ico-kosong"}" aria-hidden="true">${ikon}</span>
      <div class="kpa-rt">
        <div class="kpa-k">${esc(label)}</div>
        <div class="kpa-v">${esc(nilai || "–")}</div>
      </div>
    </div>`;
}

/* Dipanggil dengan `peserta` untuk mencetak satu kartu saja; tanpa argumen itu
   seluruh peserta batch ikut tercetak. */
function renderNominatifKpa(batch, peserta) {
  const daftar = peserta ? [peserta] : batch.peserta;
  const n = daftar.length;
  /* Ajakan menekan tombol Cetak hanya relevan untuk role yang memang boleh */
  const penutup = nominatifBolehCetak()
    ? "Periksa pratinjau, lalu tekan Cetak untuk menyimpan sebagai PDF."
    : "Pratinjau saja — pencetakan KPA bukan kewenangan PIC UNOR/Kesatuan.";
  $("#nominatif-kpa-sub").textContent = peserta
    ? `KPA ${peserta.nama} · ${peserta.nrp} — Batch ${batch.nomorBatch}. ${penutup}`
    : `KPA Batch ${batch.nomorBatch} · ${n} kartu. ${penutup}`;
  nominatifTerapkanHakCetak();
  $("#nominatif-kpa-grid").innerHTML = n ? daftar.map(p => {
    const no = kpaNomor(p);
    return `
    <div class="kpa-card">
      <i class="kpa-sudut kpa-sudut-atas" aria-hidden="true"></i>
      <i class="kpa-sudut" aria-hidden="true"></i>
      <div class="kpa-head">
        <div class="kpa-title">Kartu Peserta <b>ASABRI</b></div>
        <div class="kpa-brand">
          <img class="kpa-logo" src="logo-asabri-navy.png" alt="ASABRI">
          <div class="kpa-tagline">Sahabat Perjuangan Anda<br>Sepanjang Masa</div>
        </div>
      </div>
      <div class="kpa-body">
        <div class="kpa-info">
          <div class="kpa-nama">${esc((p.nama || "").toUpperCase())}</div>
          ${kpaBaris("☻", "NRP/NIP", p.nrp)}
          ${kpaBaris("", "Pangkat", p.pangkat)}
          ${kpaBaris("", "Unor", kpaUnor(p))}
          ${kpaBaris("♥", "Suami/Istri", p.suamiIstri)}
        </div>
        <div class="kpa-qr-wrap">
          <div class="kpa-qr">${kpaQr(no)}</div>
          <div class="kpa-kode">${esc(no)}</div>
        </div>
      </div>
      <div class="kpa-foot">
        <span><b class="kpa-fico">✆</b>1500 043</span><i></i>
        <span><b class="kpa-fico">⌂</b>www.asabri.co.id</span>
      </div>
    </div>`;
  }).join("")
    : `<div class="empty"><h4>Tidak ada peserta</h4><p>Batch ini belum memiliki data peserta.</p></div>`;
}
$("#nominatif-kpa-kembali").onclick = () => nominatifGotoView("detail");
$("#nominatif-kpa-cetak").onclick   = () => window.print();

/* -------- Cetak Surat Pengantar (modal isian nomor & pejabat) */
const BULAN_ROMAWI = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

/* Field yang muncul di bawah "Tujuan Kirim", menyesuaikan pilihannya:
   dua tujuan pertama dicari dari daftar referensi (alamatnya ikut terisi
   otomatis), "Pengirim" diketik bebas dan tidak punya rujukan alamat. */
const SP_TUJUAN = {
  "Kantor Cabang": { label:"Nama Kantor Cabang", ph:"Cari nama kantor cabang…",
                     daftar:() => DATA_KANTOR_CABANG, alamat:() => DATA_ALAMAT_KANTOR_CABANG },
  "UKER":          { label:"Nama UKER",          ph:"Cari nama UKER…",
                     daftar:() => DATA_UKER,          alamat:() => DATA_ALAMAT_UKER },
  "Pengirim":      { label:"Nama Pengirim",      ph:"Nama pengirim surat" }
};

function spRenderTujuan() {
  const t = SP_TUJUAN[$("#sp-tujuan").value];
  $("#sp-tujuan-field").innerHTML = `
    <label class="fl caps" for="sp-tujuan-nama">${esc(t.label)}</label>
    <input class="inp" id="sp-tujuan-nama" placeholder="${esc(t.ph)}" autocomplete="off">
    ${t.daftar ? `<div class="autocomplete-list" id="sp-tujuan-list"></div>` : ""}`;
  $("#sp-alamat-field").style.display = "none";
  if (!t.daftar) return;

  const inp = $("#sp-tujuan-nama"), list = $("#sp-tujuan-list");
  const cari = () => {
    const q = inp.value.trim().toLowerCase();
    const hits = t.daftar().filter(n => n.toLowerCase().includes(q)).slice(0, 8);
    list.innerHTML = hits.map(n => `<div class="autocomplete-item">${esc(n)}</div>`).join("");
    list.classList.toggle("open", hits.length > 0);
  };
  /* Alamat hanya muncul kalau namanya benar-benar ada di daftar referensi */
  const isiAlamat = () => {
    const alamat = t.alamat()[inp.value.trim()] || "";
    $("#sp-alamat-field").style.display = alamat ? "" : "none";
    $("#sp-alamat").value = alamat;
  };
  inp.oninput = () => { cari(); isiAlamat(); };
  inp.onfocus = cari;
  inp.onblur  = () => list.classList.remove("open");
  /* mousedown + preventDefault: input tidak kehilangan fokus sebelum item terpilih */
  list.onmousedown = e => {
    const item = e.target.closest(".autocomplete-item");
    if (!item) return;
    e.preventDefault();
    inp.value = item.textContent;
    list.classList.remove("open");
    isiAlamat();
  };
}

function nominatifSuratPengantar(batch) {
  const d = new Date();
  const nomorAwal = `…/PA.01.01/G/${BULAN_ROMAWI[d.getMonth()]}/${d.getFullYear()}`;
  $("#modal-ico").textContent   = "✉";
  $("#modal-ico").style.display = "";
  $("#modal-title").textContent = "Cetak Surat Pengantar";
  $("#modal-sub").textContent   = `Batch ${batch.nomorBatch}`;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl caps" for="sp-nomor">No Surat Pengantar</label>
      <input class="inp" id="sp-nomor" value="${esc(nomorAwal)}">
      <div class="hint">Ganti “…” di depan dengan nomor urut surat.</div>
    </div>
    <div class="field">
      <label class="fl caps" for="sp-tujuan">Tujuan Kirim</label>
      <select class="inp" id="sp-tujuan">
        <option>Kantor Cabang</option>
        <option>UKER</option>
        <option>Pengirim</option>
      </select>
    </div>
    <div class="field" id="sp-tujuan-field" style="position:relative"></div>
    <div class="field" id="sp-alamat-field" style="display:none">
      <label class="fl caps" for="sp-alamat">Alamat</label>
      <input class="inp" id="sp-alamat" disabled>
      <div class="hint">Terisi otomatis dari data referensi tujuan kirim.</div>
    </div>
    <div class="field">
      <label class="fl caps" for="sp-atas-nama">Atas Nama</label>
      <input class="inp" id="sp-atas-nama" value="Kepala Divisi Kepesertaan dan Pengembangan">
    </div>
    <div class="field">
      <label class="fl caps" for="sp-pejabat">Nama Pejabat</label>
      <input class="inp" id="sp-pejabat" placeholder="Nama pejabat penanda tangan">
    </div>
    <div class="field">
      <label class="fl caps" for="sp-jabatan">Jabatan</label>
      <input class="inp" id="sp-jabatan" placeholder="Jabatan pejabat penanda tangan">
    </div>
    <div class="field" style="margin-bottom:0">
      <label class="fl caps">Upload Tanda Tangan <span class="req">*</span></label>
      <label class="upload-zone" style="padding:16px">
        <input type="file" accept=".png,.jpg,.jpeg" style="display:none" id="sp-ttd">
        <div class="upload-ico" style="font-size:18px;margin-bottom:4px">⬆</div>
        <div style="font-weight:600;font-size:11.5px">Klik atau seret file ke sini</div>
        <div class="hint" style="margin-top:2px">PNG, JPG - maks. 2 MB</div>
      </label>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="sp-tutup">✕ Tutup</button>
      <button class="btn btn-primary" id="sp-cetak">🖶 Cetak Surat Pengantar</button>
    </div>`;
  openModal();
  spRenderTujuan();
  $("#sp-tujuan").onchange = spRenderTujuan;
  $("#sp-tutup").onclick = closeModal;
  $("#sp-cetak").onclick = () => {
    const nomor = $("#sp-nomor").value.trim();
    if (!nomor || nomor.includes("…")) { toast("Lengkapi nomor urut surat pengantar.", "bad"); return; }
    if (!$("#sp-tujuan-nama").value.trim()) {
      toast(`${SP_TUJUAN[$("#sp-tujuan").value].label} wajib diisi.`, "bad"); return;
    }
    if (!$("#sp-pejabat").value.trim() || !$("#sp-jabatan").value.trim()) {
      toast("Nama pejabat dan jabatan wajib diisi.", "bad"); return;
    }
    const ttd = $("#sp-ttd").files[0];
    if (!ttd) { toast("Tanda tangan pejabat wajib diunggah.", "bad"); return; }
    /* Surat pengantar tidak langsung tercetak — masuk dulu ke antrean
       Approval Cetak Surat Pengantar. */
    apprSuratRows.unshift({
      _id: apprSuratRows.length ? Math.max(...apprSuratRows.map(r => r._id)) + 1 : 0,
      tglPengajuan:  fmtTgl(isoHariIni()),
      nomorSurat:    nomor,
      nomorBatch:    batch.nomorBatch,
      tujuanKirim:   $("#sp-tujuan").value,
      namaTujuan:    $("#sp-tujuan-nama").value.trim(),
      alamatTujuan:  $("#sp-alamat").value.trim(),
      atasNama:      $("#sp-atas-nama").value.trim(),
      pejabat:       $("#sp-pejabat").value.trim(),
      jabatan:       $("#sp-jabatan").value.trim(),
      ttdFile:       ttd.name,
      ttdFileId:     registerFile(ttd),
      jumlahPeserta: batch.peserta.length,
      status:        "Tertunda",
      catatanApproval: ""
    });
    apprSuratPage = 1;
    renderApprovalSurat();
    closeModal();
    toast(`Surat Pengantar ${nomor} diajukan untuk approval.`, "ok");
  };
}

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-nominatif-detail]");
  if (bDetail) {
    renderNominatifDetail(uploadBatchRows.find(x => x._id === +bDetail.dataset.nominatifDetail));
    nominatifGotoView("detail");
    return;
  }
  const bSurat = e.target.closest("[data-nominatif-surat]");
  if (bSurat) {
    const batch = uploadBatchRows.find(x => x._id === +bSurat.dataset.nominatifSurat);
    if (batch) nominatifSuratPengantar(batch);
    return;
  }
  const bUnduh = e.target.closest("[data-nominatif-unduh]");
  if (bUnduh) {
    const batch = uploadBatchRows.find(x => x._id === +bUnduh.dataset.nominatifUnduh);
    if (batch) nominatifUnduhSurat(batch);
    return;
  }
  const bKpa = e.target.closest("[data-nominatif-kpa-peserta]");
  if (bKpa && nominatifDetailBatch) {
    const p = nominatifDetailBatch.peserta[+bKpa.dataset.nominatifKpaPeserta];
    if (p) { renderNominatifKpa(nominatifDetailBatch, p); nominatifGotoView("kpa"); }
    return;
  }
  const bPage = e.target.closest("[data-nominatif-page]");
  if (bPage) { nominatifPage = +bPage.dataset.nominatifPage; renderNominatif(); }
});

/* ====================== PENDAFTARAN PESERTA BARU » APPROVAL CETAK SURAT
   PENGANTAR — antrean surat pengantar yang diajukan dari Daftar Nominatif. */
let apprSuratRows = DATA_APPROVAL_SURAT.map((r, i) => ({ ...r, _id: i }));
let apprSuratPage = 1;
let apprSuratId   = null;

function apsuGotoView(view) {
  $("#apsu-page-head").style.display   = view === "list" ? "" : "none";
  $("#apsu-list-view").style.display   = view === "list" ? "" : "none";
  $("#apsu-detail-view").style.display = view === "list" ? "none" : "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
const pillApprSurat = s =>
  s === "Diterima" ? "pill-ok" : s === "Ditolak" ? "pill-bad" : "pill-warn";

function renderApprovalSurat() {
  const fSurat   = ($("#apsu-f-surat").value  || "").toLowerCase();
  const fBatch   = ($("#apsu-f-batch").value  || "").toLowerCase();
  const fTujuan  = $("#apsu-f-tujuan").value;
  const fNama    = ($("#apsu-f-nama").value   || "").toLowerCase();
  const fStatus  = $("#apsu-f-status").value;
  const fTanggal = $("#apsu-f-tanggal").value;

  const rows = apprSuratRows.filter(r =>
    (fStatus === "all" || r.status === fStatus) &&
    (fTujuan === "all" || r.tujuanKirim === fTujuan) &&
    (!fSurat   || r.nomorSurat.toLowerCase().includes(fSurat)) &&
    (!fBatch   || r.nomorBatch.toLowerCase().includes(fBatch)) &&
    (!fNama    || r.namaTujuan.toLowerCase().includes(fNama)) &&
    (!fTanggal || fmtTgl(fTanggal) === r.tglPengajuan));

  const pageSize   = +$("#apsu-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (apprSuratPage > totalPages) apprSuratPage = totalPages;
  const start    = (apprSuratPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#apsu-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.tglPengajuan)}</td>
      <td class="t-strong">${esc(r.nomorSurat)}</td>
      <td>${esc(r.nomorBatch)}</td>
      <td>${esc(r.tujuanKirim)}</td>
      <td>${esc(r.namaTujuan)}</td>
      <td>${r.jumlahPeserta}</td>
      <td><span class="pill ${pillApprSurat(r.status)}">${esc(r.status.toUpperCase())}</span></td>
      <td><button class="btn btn-info btn-sm" data-apsu-detail="${r._id}">Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="9"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#apsu-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#apsu-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === apprSuratPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-apsu-page="${p}">${p}</button>
  `).join("");
}
$("#apsu-cari").onclick        = () => { apprSuratPage = 1; renderApprovalSurat(); };
$("#apsu-f-status").onchange   = () => { apprSuratPage = 1; renderApprovalSurat(); };
$("#apsu-f-tujuan").onchange   = () => { apprSuratPage = 1; renderApprovalSurat(); };
$("#apsu-page-size").onchange  = () => { apprSuratPage = 1; renderApprovalSurat(); };
$("#apsu-export").onclick      = () => toast("Daftar approval cetak surat pengantar diekspor ke Excel.");

const apsuBaris = (label, nilai) =>
  `<div class="review-row"><div class="fl caps">${esc(label)}</div>
     <div class="val">${esc(nilai || "-")}</div></div>`;

/* Baris berkas + tombol Preview. Berkas yang diunggah pada sesi ini punya isi
   asli di filePreviewRegistry (data-preview-file); data contoh hanya menyimpan
   nama berkas, jadi jatuh ke pratinjau placeholder (data-preview-name). */
const apsuBarisFile = (label, nama, fileId) =>
  `<div class="review-row">
     <div class="fl caps">${esc(label)}</div>
     <div class="val" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
       <span>${esc(nama || "Belum diunggah")}</span>
       ${nama ? `<button class="btn btn-ghost btn-sm" type="button" ${
         fileId && filePreviewRegistry[fileId]
           ? `data-preview-file="${esc(fileId)}"`
           : `data-preview-name="${esc(nama)}"`}>👁 Preview</button>` : ""}
     </div>
   </div>`;

function renderApprovalSuratDetail(id) {
  const r = apprSuratRows.find(x => x._id === id);
  if (!r) return;
  apprSuratId = id;
  $("#apsu-detail-sub").textContent = `${r.nomorSurat} — batch ${r.nomorBatch}`;
  $("#apsu-detail-surat").innerHTML =
    apsuBaris("Tanggal Pengajuan", r.tglPengajuan) +
    apsuBaris("Nomor Surat Pengantar", r.nomorSurat) +
    apsuBaris("Nomor Batch", r.nomorBatch) +
    apsuBaris("Jumlah Peserta", `${r.jumlahPeserta} peserta`) +
    apsuBaris("Status", r.status) +
    (r.catatanApproval ? apsuBaris("Catatan Approval", r.catatanApproval) : "");
  $("#apsu-detail-tujuan").innerHTML =
    apsuBaris("Tujuan Kirim", r.tujuanKirim) +
    apsuBaris(r.tujuanKirim === "Pengirim" ? "Nama Pengirim" : `Nama ${r.tujuanKirim}`, r.namaTujuan) +
    apsuBaris("Alamat", r.alamatTujuan) +
    apsuBaris("Atas Nama", r.atasNama) +
    apsuBaris("Nama Pejabat", r.pejabat) +
    apsuBaris("Jabatan", r.jabatan) +
    apsuBarisFile("File Tanda Tangan", r.ttdFile, r.ttdFileId);

  if (r.status !== "Tertunda") {
    $("#apsu-actions").innerHTML =
      `<span class="pill ${pillApprSurat(r.status)}">${esc(r.status.toUpperCase())}</span>`;
    return;
  }
  $("#apsu-actions").innerHTML = `
    <button class="btn btn-danger-solid" id="apsu-tolak">✕ Tolak</button>
    <button class="btn btn-success" id="apsu-setuju">✓ Setujui</button>`;
  $("#apsu-setuju").onclick = () => apprConfirmSetujui(catatan => {
    r.status = "Diterima"; r.catatanApproval = catatan;
    renderApprovalSurat();
    toast(`Surat Pengantar ${r.nomorSurat} disetujui dan siap dicetak.`, "ok");
    apsuGotoView("list");
  });
  $("#apsu-tolak").onclick = () => apprConfirmTolak(alasan => {
    r.status = "Ditolak"; r.catatanApproval = alasan;
    renderApprovalSurat();
    toast(`Surat Pengantar ${r.nomorSurat} ditolak.`, "bad");
    apsuGotoView("list");
  });
}
$("#apsu-kembali").onclick = () => { renderApprovalSurat(); apsuGotoView("list"); };

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-apsu-detail]");
  if (bDetail) {
    renderApprovalSuratDetail(+bDetail.dataset.apsuDetail);
    apsuGotoView("detail");
    return;
  }
  const bPage = e.target.closest("[data-apsu-page]");
  if (bPage) { apprSuratPage = +bPage.dataset.apsuPage; renderApprovalSurat(); }
});

renderApprovalSurat();

/* -------------------------------------- Pengelolaan Iuran Premi THT/JKK/JKm */
let premiPage = 1;

function fmtTglSlash(iso) {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function hitungMasaKerja(tmtIso) {
  const start = new Date(tmtIso);
  const now   = new Date();
  let bulan = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) bulan--;
  bulan = Math.max(0, bulan);
  const tahun = Math.floor(bulan / 12), sisaBulan = bulan % 12;
  return { totalBulan: bulan, label: `${bulan} bulan (${tahun} tahun ${sisaBulan} bulan)` };
}

function premiLengkap(r) { return !!(r.ktpa && r.pangkat && r.kesatuan); }

function renderPremiList() {
  const q = $("#premi-cari").value.trim().toLowerCase();
  const rows = !q ? DATA_IURAN_PREMI_PESERTA : DATA_IURAN_PREMI_PESERTA.filter(r =>
    (r.nama || "").toLowerCase().includes(q) || (r.nrp || "").toLowerCase().includes(q) ||
    (r.nik  || "").toLowerCase().includes(q) || (r.ktpa || "").toLowerCase().includes(q)
  );

  const pageSize   = +$("#premi-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  premiPage = Math.min(premiPage, totalPages);
  const start = (premiPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#premi-body").innerHTML = pageRows.length ? pageRows.map((r, i) => {
    const lengkap = premiLengkap(r);
    const idx = DATA_IURAN_PREMI_PESERTA.indexOf(r);
    return `<tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.ktpa || "—")}</td>
      <td>${esc(r.nrp || "—")}</td>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.pangkat || "—")}</td>
      <td>${esc(r.kesatuan || "—")}</td>
      <td><button class="btn btn-primary btn-sm" data-premi-hitung="${idx}" ${lengkap ? "" : `disabled title="Data peserta belum lengkap"`}>🖩 Hitung Premi</button></td>
    </tr>`;
  }).join("") : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada peserta</h4><p>Coba ubah kata kunci pencarian.</p></div></td></tr>`;

  $("#premi-count").textContent = `menampilkan ${pageRows.length} dari ${rows.length} peserta`;
  $("#premi-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === premiPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-premi-page="${p}">${p}</button>
  `).join("");
}
$("#premi-cari-btn").onclick = () => { premiPage = 1; renderPremiList(); };
$("#premi-cari").addEventListener("keydown", e => { if (e.key === "Enter") { premiPage = 1; renderPremiList(); } });
$("#premi-page-size").onchange = () => { premiPage = 1; renderPremiList(); };

function premiShowHasil(r) {
  const masa = hitungMasaKerja(r.tmtMasuk);
  const iuranBulanan = r.gaji * 0.03;
  const totalPremi = Math.round(iuranBulanan * masa.totalBulan);
  const manfaat = Math.round(totalPremi * 1.8);

  $("#modal-title").textContent = "🖩 Hasil Simulasi Premi";
  $("#modal-sub").textContent   = `${r.nama} · KPA ${r.ktpa}`;
  $("#modal-body").innerHTML = `
    <div class="grid2" style="gap:14px">
      <div style="background:var(--blue-soft);border-radius:10px;padding:16px">
        <div class="fl caps" style="color:var(--blue-ink)">💳 Total Premi Sampai Saat Ini</div>
        <div style="font-size:22px;font-weight:700;color:var(--navy);margin-top:6px">${rp(totalPremi)}</div>
      </div>
      <div style="background:var(--green-soft);border-radius:10px;padding:16px">
        <div class="fl caps" style="color:var(--green-ink)">🐖 Nilai Manfaat Tabungan Asuransi</div>
        <div style="font-size:22px;font-weight:700;color:var(--green-ink);margin-top:6px">${rp(manfaat)}</div>
      </div>
    </div>
    <div class="grid3" style="margin-top:18px">
      <div class="field"><label class="fl caps">Nama</label><div class="t-strong">${esc(r.nama)}</div></div>
      <div class="field"><label class="fl caps">NRP / NIP</label><div>${esc(r.nrp)}</div></div>
      <div class="field"><label class="fl caps">No. KPA</label><div>${esc(r.ktpa)}</div></div>
      <div class="field"><label class="fl caps">Unor</label><div>${esc(r.unor)}</div></div>
      <div class="field"><label class="fl caps">Tanggal Lahir</label><div>${fmtTglSlash(r.tglLahir)}</div></div>
      <div class="field"><label class="fl caps">TMT Masuk</label><div>${fmtTglSlash(r.tmtMasuk)}</div></div>
      <div class="field"><label class="fl caps">Tanggal Pensiun</label><div>${fmtTglSlash(r.tglPensiun)}</div></div>
      <div class="field"><label class="fl caps">Masa Kerja</label><div>${masa.label}</div></div>
      <div class="field"><label class="fl caps">Gaji Saat Ini</label><div>${rp(r.gaji)}</div></div>
    </div>
    <div class="hint" style="margin-top:14px;font-style:italic">Angka di atas adalah hasil simulasi layanan perhitungan premi (SIMPRE) dan bukan nilai final pembayaran.</div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="premi-modal-tutup">✕ Tutup</button>
      <button class="btn btn-primary" id="premi-modal-ulang">↻ Hitung Ulang</button>
    </div>`;
  openModal();
  $("#premi-modal-tutup").onclick = closeModal;
  $("#premi-modal-ulang").onclick = () => { toast("Simulasi premi dihitung ulang.", "ok"); premiShowHasil(r); };
}

document.addEventListener("click", e => {
  const bHitung = e.target.closest("[data-premi-hitung]");
  if (bHitung && !bHitung.disabled) premiShowHasil(DATA_IURAN_PREMI_PESERTA[+bHitung.dataset.premiHitung]);
  const bPage = e.target.closest("[data-premi-page]");
  if (bPage) { premiPage = +bPage.dataset.premiPage; renderPremiList(); }
});

/* ================================================================ E-DOSIR */
const EDOSIR_BULAN_LABEL = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

/* Filter bertingkat (Detail Klaim & KPA Kantor Cabang) — pola sama dengan
   Daftar Iuran Premi: tiap baris = { f: kunci filter, v: nilai }. Elemen yang
   dipakai: #<id>-kriteria, -tambah, -btn-reset, -btn-cari. defs[0] jadi baris
   awal; def dengan `opsi` tampil sebagai dropdown, sisanya isian teks.
   Isian baru berlaku setelah Cari — baca lewat terapan(). */
function pasangKriteria(id, defs, onCari) {
  const awal = () => [{ f: defs[0].k, v: "" }];
  let isi = awal(), terapan = awal();
  const wadah = $(`#${id}-kriteria`);

  const render = () => {
    wadah.innerHTML = isi.map((k, i) => {
      const d = defs.find(x => x.k === k.f);
      const isian = d.opsi
        ? `<select class="inp" data-k-v="${i}" aria-label="${d.label}" style="flex:1;width:auto"><option value="">Semua ${d.label}</option>${
            d.opsi().map(([v, l]) => `<option value="${esc(String(v))}"${String(v) === k.v ? " selected" : ""}>${esc(String(l))}</option>`).join("")}</select>`
        : `<div class="search-box" style="max-width:none"><span>⌕</span><input data-k-v="${i}" aria-label="${d.label}" value="${esc(k.v)}" placeholder="Cari ${d.label}..."></div>`;
      return `<div class="filter-row">
        <select class="inp" data-k-f="${i}" aria-label="Filter berdasarkan" style="width:220px">${defs.map(x => `<option value="${x.k}"${x.k === k.f ? " selected" : ""}>${x.label}</option>`).join("")}</select>
        ${isian}
        <button class="btn btn-ghost btn-sm" data-k-hapus="${i}" title="Hapus filter"${isi.length === 1 ? " disabled" : ""}>×</button>
      </div>`;
    }).join("");
    $(`#${id}-tambah`).disabled = isi.length >= defs.length;
  };
  const baca = () => wadah.querySelectorAll("[data-k-v]").forEach(el => { isi[+el.dataset.kV].v = el.value.trim(); });
  const cari = () => { baca(); terapan = isi.map(k => ({ ...k })); onCari(); };

  $(`#${id}-tambah`).onclick = () => {
    baca();
    isi.push({ f: defs.find(x => !isi.some(k => k.f === x.k)).k, v: "" });
    render();
  };
  $(`#${id}-btn-cari`).onclick = cari;
  $(`#${id}-btn-reset`).onclick = () => { isi = awal(); render(); cari(); };
  wadah.addEventListener("click", e => {
    const hapus = e.target.closest("[data-k-hapus]");
    if (!hapus) return;
    baca();
    isi.splice(+hapus.dataset.kHapus, 1);
    render();
  });
  wadah.addEventListener("change", e => {
    const jenis = e.target.closest("[data-k-f]");
    if (!jenis) return;
    baca();
    isi[+jenis.dataset.kF] = { f: jenis.value, v: "" };   /* ganti jenis → isian dikosongkan */
    render();
  });
  wadah.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches("input[data-k-v]")) cari();
  });
  render();
  return { terapan: () => terapan };
}

/* ---- KPA Kantor Cabang ---- */
let kpcPager    = { hal: 1, per: 10 };
let kpcNomPager = { hal: 1, per: 10 };
let kpcPilih    = "";   /* kantor cabang yang nominatifnya ditampilkan */
const KPC_TAHUN = Object.keys(EDOSIR_PORSI_TAHUN).map(Number).sort((a, b) => b - a);
const kpcAngka  = v => v.toLocaleString("id-ID");
const kpcPorsi  = (n, tahun) => tahun ? Math.round(n * EDOSIR_PORSI_TAHUN[tahun] / 100) : n;

const kpcFilter = pasangKriteria("kpc", [
  { k:"cabang", label:"Kantor Cabang", opsi: () => DATA_EDOSIR_FOLDER.map(c => c.nama).sort().map(n => [n, n]) },
  { k:"tahun",  label:"Tahun",         opsi: () => KPC_TAHUN.map(t => [t, t]) }
], () => { kpcPager.hal = 1; kpcNomPager.hal = 1; renderKpaCabang(); });
const kpcNilai = f => (kpcFilter.terapan().find(k => k.f === f) || {}).v || "";

function kpcRows() {
  const cabang = kpcNilai("cabang"), tahun = +kpcNilai("tahun");
  return DATA_EDOSIR_FOLDER
    .filter(c => !cabang || c.nama === cabang)
    .map(c => {
      const unik = kpcPorsi(c.unik, tahun), ganda = kpcPorsi(c.ganda, tahun);
      return { nama: c.nama, unik, ganda, baris: unik + ganda, tahun: tahun ? String(tahun) : KPC_TAHUN.join(", ") };
    })
    .sort((a, b) => b.unik - a.unik);
}

/* Nominatif dibangkitkan per baris yang tampil saja (jumlahnya puluhan ribu) */
function kpcNominatif(cabang, i) {
  const urut = DATA_EDOSIR_FOLDER.findIndex(c => c.nama === cabang);
  const prefix = (urut < 24 ? "A" : "B") + String.fromCharCode(67 + urut % 24);   /* unik per cabang */
  const filter = +kpcNilai("tahun");
  let sisa = (i * 37) % 100;
  const tahun = filter || KPC_TAHUN.find(t => (sisa -= EDOSIR_PORSI_TAHUN[t]) < 0);
  return { kpa: prefix + String(451 + i * 3).padStart(6, "0"), tahun };
}

function renderKpaCabang() {
  const rows = kpcRows();
  const jml = k => rows.reduce((s, c) => s + c[k], 0);
  $("#kpc-m-unik").textContent   = kpcAngka(jml("unik"));
  $("#kpc-m-cabang").textContent = rows.length;
  $("#kpc-m-baris").textContent  = kpcAngka(jml("baris"));
  $("#kpc-m-ganda").textContent  = kpcAngka(jml("ganda"));

  if (!rows.some(c => c.nama === kpcPilih)) kpcPilih = rows[0].nama;
  const pg = pagerPotong(rows, kpcPager);
  $("#kpc-tbody").innerHTML = pg.hal.map((c, i) => `
    <tr class="${c.nama === kpcPilih ? "row-sorot" : ""}">
      <td>${pg.mulai + i + 1}</td>
      <td><button class="t-name" data-kpc-pilih="${esc(c.nama)}">${esc(c.nama)}</button></td>
      <td class="t-strong">${kpcAngka(c.unik)}</td>
      <td>${kpcAngka(c.baris)}</td>
      <td class="bad-txt">${kpcAngka(c.ganda)}</td>
      <td>${esc(c.tahun)}</td>
    </tr>`).join("");
  $("#kpc-tfoot").innerHTML = `
    <td></td><td>Total</td><td>${kpcAngka(jml("unik"))}</td><td>${kpcAngka(jml("baris"))}</td><td>${kpcAngka(jml("ganda"))}</td><td></td>`;
  $("#kpc-count").innerHTML = pagerNote(pg, "kantor cabang", "");
  $("#kpc-pager").innerHTML = pagerHtml(kpcPager, pg, "data-kpc-hal");

  renderKpaNominatif();
}

function renderKpaNominatif() {
  const c = kpcRows().find(x => x.nama === kpcPilih);
  const pg = pagerPotong(Array.from({ length: c.unik }, (_, i) => i), kpcNomPager);
  $("#kpc-nom-sub").textContent = `${c.nama} — ${kpcAngka(c.unik)} folder KPA unik.`;
  $("#kpc-nom-tbody").innerHTML = pg.hal.map(i => {
    const n = kpcNominatif(c.nama, i);
    return `<tr><td>${i + 1}</td><td class="t-strong">${esc(n.kpa)}</td><td>${esc(c.nama)}</td><td>${n.tahun}</td></tr>`;
  }).join("");
  $("#kpc-nom-count").innerHTML = pagerNote(pg, "folder KPA", "");
  $("#kpc-nom-pager").innerHTML = pagerHtml(kpcNomPager, pg, "data-kpc-nom-hal");
}

$("#kpc-export").onclick = () => toast("Jumlah folder KPA per kantor cabang diekspor ke Excel.");
$("#kpc-unduh").onclick  = () => toast(`Nominatif KPA ${kpcPilih} diunduh.`, "ok");
document.addEventListener("click", e => {
  const pilih = e.target.closest("[data-kpc-pilih]");
  if (pilih) { kpcPilih = pilih.dataset.kpcPilih; kpcNomPager.hal = 1; renderKpaCabang(); return; }
  const hal = e.target.closest("[data-kpc-hal]");
  if (hal) { kpcPager.hal = +hal.dataset.kpcHal; renderKpaCabang(); return; }
  const halNom = e.target.closest("[data-kpc-nom-hal]");
  if (halNom) { kpcNomPager.hal = +halNom.dataset.kpcNomHal; renderKpaNominatif(); }
});

/* ---- Dashboard E-Dosir & Detail Klaim ---- */
let edkPager = { hal: 1, per: 10 };
let eddPager = { hal: 1, per: 10 };

function renderEdosirDashboard() {
  const rows = DATA_EDOSIR_KLAIM_CABANG
    .map(c => ({ ...c, total: c.sudah + c.belum, capaian: c.sudah / (c.sudah + c.belum) * 100 }))
    .sort((a, b) => b.capaian - a.capaian);
  const sudah = rows.reduce((s, c) => s + c.sudah, 0);
  const belum = rows.reduce((s, c) => s + c.belum, 0);
  const total = sudah + belum;
  const pSudah = Math.round(sudah / total * 100), pBelum = 100 - pSudah;
  const fmt = v => v.toLocaleString("id-ID");

  [["total", total, 100], ["sudah", sudah, pSudah], ["belum", belum, pBelum], ["cabang", rows.length, 100]]
    .forEach(([k, v, lebar]) => {
      $(`#edd-${k}`).textContent = fmt(v);
      $(`#edd-${k}-bar`).style.width = lebar + "%";
    });
  $("#edd-pct-sudah").textContent = pSudah + "%";
  $("#edd-pct-belum").textContent = pBelum + "%";
  $("#edd-jml-kancab").textContent = `${rows.length} Kancab`;

  /* pathLength=100 membuat panjang busur sama dengan persentasenya */
  const busur = (warna, panjang, mulai, label) =>
    `<circle cx="60" cy="60" r="48" fill="none" stroke="${warna}" stroke-width="18" pathLength="100"
       stroke-dasharray="${panjang} ${100 - panjang}" stroke-dashoffset="${-mulai}" transform="rotate(-90 60 60)"><title>${label}</title></circle>`;
  $("#edd-donut").innerHTML = `
    <svg viewBox="0 0 120 120" class="donut" role="img" aria-label="Capaian E-Dosir ${pSudah}%">
      ${busur("var(--navy)", pSudah, 0, `Sudah E-Dosir: ${fmt(sudah)}`)}
      ${busur("var(--amber)", pBelum, pSudah, `Belum E-Dosir: ${fmt(belum)}`)}
      <text x="60" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink)">${pSudah}</text>
      <text x="60" y="74" text-anchor="middle" font-size="9" fill="var(--muted)">% capaian</text>
    </svg>`;

  const baris = (warna, label, jml, pct) => `
    <div class="legend-row"><span class="legend-dot" style="background:${warna}"></span><span>${label}</span><b>${fmt(jml)} · ${pct}%</b></div>`;
  $("#edd-legend").innerHTML = `
    ${baris("var(--navy)", "Sudah E-Dosir", sudah, pSudah)}
    ${baris("var(--amber)", "Belum E-Dosir", belum, pBelum)}
    <hr class="hr-card" style="margin:14px 0 10px">
    <div class="metric-sub">Total Klaim Unik</div>
    <div class="metric-val">${fmt(total)}</div>`;

  const pg = pagerPotong(rows, eddPager);
  $("#edd-count").innerHTML = pagerNote(pg, "kancab", "");
  $("#edd-pager").innerHTML = pagerHtml(eddPager, pg, "data-edd-hal");
  $("#edd-progress").innerHTML = pg.hal.map(c => `
    <div class="prog-item">
      <div class="prog-head"><span class="t-strong">${esc(c.nama)}</span><b class="ok-txt">${Math.round(c.capaian)}%</b></div>
      <div class="metric-sub">Sudah: <b>${fmt(c.sudah)}</b> &nbsp; Belum: <b>${fmt(c.belum)}</b> &nbsp; Total: <b>${fmt(c.total)}</b> klaim unik</div>
      <div class="progress-track"><div class="progress-fill tone-ok" style="width:${c.capaian}%"></div></div>
    </div>`).join("");
}

const EDK_STATUS = {
  sudah: { label:"Sudah Terdigitalisasi", pill:"pill-ok" },
  belum: { label:"Belum Terdigitalisasi", pill:"pill-bad" },
  lama:  { label:"Belum Mutakhir",        pill:"pill-warn" }
};
/* Status ditentukan dari folder E-Dosir (KPA + Kancab) terhadap tahun klaim */
function edkStatus(k) {
  const tahunKlaim = +k.tanggal.slice(0, 4);
  if (k.tahunFolder == null) return { kode:"belum", ket:"Folder E-Dosir belum pernah dibuat" };
  if (k.tahunFolder < tahunKlaim) return { kode:"lama", ket:`Folder terakhir diperbarui ${k.tahunFolder}, klaim tahun ${tahunKlaim}` };
  return { kode:"sudah", ket:`Folder sudah diperbarui untuk klaim tahun ${tahunKlaim}` };
}

const edkOpsiUnik = ambil => [...new Set(DATA_EDOSIR_KLAIM.map(ambil))].sort().map(v => [v, v]);
const EDK_KRITERIA = [
  { k:"nama",   label:"Nama Peserta",  ambil: r => r.nama },
  { k:"kpa",    label:"KPA",           ambil: r => r.kpa },
  { k:"cabang", label:"Kantor Cabang", ambil: r => r.cabang, opsi: () => edkOpsiUnik(r => r.cabang) },
  { k:"jenis",  label:"Jenis Klaim",   ambil: r => r.jenis,  opsi: () => EDOSIR_JENIS_KLAIM.map(j => [j, j]) },
  { k:"tahunKlaim",  label:"Tahun Klaim", ambil: r => r.tanggal.slice(0, 4), opsi: () => edkOpsiUnik(r => r.tanggal.slice(0, 4)) },
  { k:"tahunUpload", label:"Tahun Upload E-Dosir", ambil: r => r.tahunFolder,
    opsi: () => edkOpsiUnik(r => r.tahunFolder).filter(([v]) => v != null) },
  { k:"status", label:"Status", ambil: r => edkStatus(r).kode, opsi: () => Object.entries(EDK_STATUS).map(([v, s]) => [v, s.label]) }
];
const edkFilter = pasangKriteria("edk", EDK_KRITERIA, () => { edkPager.hal = 1; renderEdosirKlaim(); });

function renderEdosirKlaim() {
  const rows = DATA_EDOSIR_KLAIM.filter(r => edkFilter.terapan().every(k => {
    if (!k.v) return true;
    const d = EDK_KRITERIA.find(x => x.k === k.f), nilai = String(d.ambil(r));
    return d.opsi ? nilai === k.v : nilai.toLowerCase().includes(k.v.toLowerCase());
  }));

  const pg = pagerPotong(rows, edkPager);
  $("#edk-tbody").innerHTML = pg.hal.length ? pg.hal.map((k, i) => {
    const st = edkStatus(k);
    return `
    <tr>
      <td>${pg.mulai + i + 1}</td>
      <td class="t-strong">${esc(k.kpa)}</td>
      <td class="t-name">${esc(k.nama)}</td>
      <td>${esc(k.cabang)}</td>
      <td>${esc(k.jenis)}</td>
      <td style="white-space:nowrap">${esc(fmtTglShortId(k.tanggal))}</td>
      <td>${k.tahunFolder == null ? "—" : k.tahunFolder}</td>
      <td>${esc(st.ket)}</td>
      <td><span class="pill ${EDK_STATUS[st.kode].pill}" style="white-space:nowrap">${EDK_STATUS[st.kode].label}</span></td>
    </tr>`;
  }).join("") : `<tr><td colspan="9"><div class="empty"><h4>Tidak ada klaim</h4><p>Ubah kata kunci atau filter.</p></div></td></tr>`;
  $("#edk-count").innerHTML = pagerNote(pg, "klaim", "");
  $("#edk-pager").innerHTML = pagerHtml(edkPager, pg, "data-edk-hal");
}

$("#edk-export").onclick = () => toast("Detail klaim E-Dosir diekspor ke Excel.");
document.addEventListener("click", e => {
  const hal = e.target.closest("[data-edk-hal]");
  if (hal) { edkPager.hal = +hal.dataset.edkHal; renderEdosirKlaim(); }
  const halKancab = e.target.closest("[data-edd-hal]");
  if (halKancab) { eddPager.hal = +halKancab.dataset.eddHal; renderEdosirDashboard(); }
});

/* ---- E-Dosir: Upload & Proses ---- */
let eduBerkas = {};     /* berkas terpilih per baris EDOSIR_FORMAT_BERKAS (hanya di memori) */
let eduPeserta = null;  /* KPA terpilih */
let eduKpaBerkas = "";  /* KPA pemilik berkas yang sedang dipilih */

function eduRenderDaftar() {
  const ukuran = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace(".", ",")} MB`;
  $("#edu-jumlah").textContent = `${Object.keys(eduBerkas).length} dari ${EDOSIR_FORMAT_BERKAS.length} dokumen dipilih.`;
  $("#edu-daftar").innerHTML = EDOSIR_FORMAT_BERKAS.map(([jenis], i) => {
    const f = eduBerkas[i];
    return `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(jenis)}</td>
      <td>
        <div class="doc-actions">
          <label class="btn btn-ghost btn-sm">⤒ ${f ? "Ganti" : "Pilih Berkas"}<input type="file" accept=".pdf" data-edu-file="${i}" hidden></label>
          ${f ? `<span class="doc-label">${esc(f.name)}</span><span class="hint" style="white-space:nowrap">${ukuran(f.size)}</span><button class="btn btn-danger btn-sm" data-edu-hapus="${i}">Hapus</button>` : ""}
        </div>
      </td>
    </tr>`;
  }).join("");
}

function eduReset() {
  eduBerkas = {}; eduPeserta = null; eduKpaBerkas = "";
  $("#edu-kpa").value = "";
  $("#edu-kpa-info").textContent = "";
  $("#edu-kpa-list").classList.remove("open");
  $("#edu-dokumen").hidden = true;
  eduRenderDaftar();
}

/* KPA yang bisa dipilih: peserta pada data klaim E-Dosir + peserta pada List Peserta */
function eduKandidatKpa() {
  const ada = new Set(DATA_EDOSIR_KLAIM.map(k => k.kpa));
  return DATA_EDOSIR_KLAIM.concat(DATA_PESERTA_KELOLA.filter(p => !ada.has(p.ktpa)).map(p => ({ kpa: p.ktpa, nama: p.nama, cabang: "List Peserta" })));
}

$("#edu-daftar").onchange = e => {
  const inp = e.target.closest("[data-edu-file]");
  if (!inp || !inp.files.length) return;
  eduBerkas[inp.dataset.eduFile] = inp.files[0];
  eduRenderDaftar();
};
$("#edu-daftar").onclick = e => {
  const x = e.target.closest("[data-edu-hapus]");
  if (!x) return;
  delete eduBerkas[x.dataset.eduHapus];
  eduRenderDaftar();
};
$("#edu-kpa").oninput = () => {
  eduPeserta = null;
  $("#edu-kpa-info").textContent = "";
  $("#edu-dokumen").hidden = true;   /* KPA berubah: cari ulang */
  const q = $("#edu-kpa").value.trim().toLowerCase();
  const cocok = q ? eduKandidatKpa().filter(k => `${k.kpa} ${k.nama}`.toLowerCase().includes(q)).slice(0, 8) : [];
  $("#edu-kpa-list").innerHTML = cocok.length
    ? cocok.map(k => `<div class="autocomplete-item" data-edu-kpa="${esc(k.kpa)}">${esc(k.kpa)}<small>${esc(k.nama)} · ${esc(k.cabang)}</small></div>`).join("")
    : `<div class="autocomplete-item">KPA tidak ditemukan</div>`;
  $("#edu-kpa-list").classList.toggle("open", !!q);
};
document.addEventListener("click", e => {
  const item = e.target.closest("[data-edu-kpa]");
  if (item) {
    eduPeserta = eduKandidatKpa().find(k => k.kpa === item.dataset.eduKpa);
    $("#edu-kpa").value = eduPeserta.kpa;
    $("#edu-kpa-info").textContent = `${eduPeserta.nama} · ${eduPeserta.cabang}`;
  }
  if (item || !e.target.closest("#edu-kpa-field")) $("#edu-kpa-list").classList.remove("open");
});
/* Daftar dokumen baru tampil setelah nomor KPA dicari */
$("#edu-cari").onclick = () => {
  const q = $("#edu-kpa").value.trim().toLowerCase();
  if (!q) return toast("Isi nomor KPA terlebih dahulu.", "bad");
  const k = eduPeserta || eduKandidatKpa().find(x => x.kpa.toLowerCase() === q);
  if (!k) return toast("Nomor KPA tidak ditemukan.", "bad");
  eduPeserta = k;
  $("#edu-kpa").value = k.kpa;
  $("#edu-kpa-info").textContent = `${k.nama} · ${k.cabang}`;
  $("#edu-kpa-list").classList.remove("open");
  /* ganti KPA: berkas milik KPA sebelumnya tidak boleh ikut terbawa */
  if (eduKpaBerkas && eduKpaBerkas !== k.kpa) { eduBerkas = {}; eduRenderDaftar(); }
  eduKpaBerkas = k.kpa;
  $("#edu-dokumen").hidden = false;
};
$("#edu-kpa").onkeydown = e => { if (e.key === "Enter") $("#edu-cari").click(); };
$("#edu-batal").onclick = eduReset;
/* isian tidak dikosongkan di sini, supaya berkas yang salah cukup diganti satu per satu */
$("#edu-proses").onclick = () => {
  if (!eduPeserta) return toast("Cari lalu pilih KPA terlebih dahulu.", "bad");
  const pilihan = EDOSIR_FORMAT_BERKAS.map(([, kode], i) => [kode, eduBerkas[i]]).filter(([, f]) => f);
  if (!pilihan.length) return toast("Pilih minimal satu berkas yang akan diunggah.", "bad");
  eduHasil = pilihan.map(([kode, f]) => eduValidasi(f, kode, eduPeserta));
  eduPager.hal = 1;
  eduRenderValidasi();
  eduBukaTab("validasi");
  const gagal = eduHasil.filter(h => !h.sesuai).length;
  toast(gagal ? `${eduHasil.length} berkas diunggah, ${gagal} terkena validasi.` : `${eduHasil.length} berkas diunggah, semua sesuai format.`, gagal ? "bad" : "ok");
};

/* Tab Upload / Validasi */
function eduBukaTab(tab) {
  $$("[data-edu-tab]").forEach(b => b.classList.toggle("active", b.dataset.eduTab === tab));
  $("#edu-pane-upload").hidden   = tab !== "upload";
  $("#edu-pane-validasi").hidden = tab !== "validasi";
}
$$("[data-edu-tab]").forEach(b => { b.onclick = () => eduBukaTab(b.dataset.eduTab); });

/* ---- Validasi nama berkas ---- */
let eduHasil = [];   /* hasil unggahan terakhir */
let eduPager = { hal: 1, per: 10 };

/* Nama harus sama persis dengan Kode Dokumen barisnya (huruf besar/kecil diabaikan) */
function eduValidasi(f, kode, peserta) {
  const nama = f.name.toUpperCase();
  const sesuai = nama === kode;
  const ket = sesuai ? "Nama berkas sesuai format"
            : !nama.endsWith(".PDF") ? "Berkas harus berformat PDF"
            : `Nama berkas harus ${kode}`;
  return { nama: f.name, kpa: peserta.kpa, ket, sesuai };
}

function eduRenderValidasi() {
  const gagal = eduHasil.filter(h => !h.sesuai).length;
  $("#edu-m-total").textContent = eduHasil.length;
  $("#edu-m-ok").textContent    = eduHasil.length - gagal;
  $("#edu-m-bad").textContent   = gagal;
  $("#edu-export").disabled     = !gagal;
  /* Submit hanya aktif bila ada berkas dan seluruhnya lolos validasi */
  $("#edu-submit").disabled     = !eduHasil.length || gagal > 0;
  $("#edu-submit-hint").textContent = !eduHasil.length ? ""
    : gagal ? `Submit nonaktif: ${gagal} berkas terkena validasi. Perbaiki nama berkas lalu unggah ulang.`
    : "Semua berkas sesuai format. Klik Submit untuk menyimpan ke E-Dosir.";
  $("#edu-val-sub").textContent = eduHasil.length ? "Hasil pemeriksaan nama berkas dari unggahan terakhir." : "Hasil muncul setelah berkas diunggah.";

  const pg = pagerPotong(eduHasil, eduPager);
  $("#edu-val-tbody").innerHTML = pg.hal.length ? pg.hal.map((h, i) => `
    <tr>
      <td>${pg.mulai + i + 1}</td>
      <td class="t-strong">${esc(h.nama)}</td>
      <td>${esc(h.kpa)}</td>
      <td>${esc(h.ket)}</td>
      <td><span class="pill ${h.sesuai ? "pill-ok" : "pill-bad"}" style="white-space:nowrap">${h.sesuai ? "Sesuai" : "Tidak Sesuai"}</span></td>
    </tr>`).join("") : `<tr><td colspan="5"><div class="empty"><h4>Belum ada berkas</h4><p>Unggah berkas pada tab Upload.</p></div></td></tr>`;
  $("#edu-val-count").innerHTML = eduHasil.length ? pagerNote(pg, "berkas", "") : "";
  $("#edu-val-pager").innerHTML = eduHasil.length ? pagerHtml(eduPager, pg, "data-edu-hal") : "";
}

/* Submit: simpan folder KPA & berkas ke E-Dosir, tampil di tab E-Dosir pada List Peserta */
$("#edu-submit").onclick = () => {
  if (!eduHasil.length || eduHasil.some(h => !h.sesuai)) return;
  const perKpa = {};
  eduHasil.forEach(h => { (perKpa[h.kpa || "—"] = perKpa[h.kpa || "—"] || []).push(h.nama); });
  const tahun = new Date().getFullYear();
  let masukPeserta = 0;
  Object.entries(perKpa).forEach(([kpa, nama]) => {
    const p = DATA_PESERTA_KELOLA.find(x => x.ktpa.toUpperCase() === kpa.toUpperCase());
    if (p) {
      /* beberapa jenis dokumen berbagi satu nama berkas: simpan satu kali saja */
      const unik = nama.filter((n, i) => nama.findIndex(m => m.toUpperCase() === n.toUpperCase()) === i);
      p.edosir = (p.edosir || []).filter(n => !unik.some(b => b.toUpperCase() === n.toUpperCase())).concat(unik);
      masukPeserta++;
    }
    /* klaim milik KPA ini otomatis dianggap terdigitalisasi pada tahun unggah */
    DATA_EDOSIR_KLAIM.filter(k => k.kpa.toUpperCase() === kpa.toUpperCase()).forEach(k => { k.tahunFolder = tahun; });
  });
  const jmlBerkas = eduHasil.length, jmlKpa = Object.keys(perKpa).length;
  eduHasil = [];
  eduPager.hal = 1;
  eduReset();
  eduRenderValidasi();
  renderEdosirKlaim();
  eduBukaTab("upload");
  toast(`${jmlBerkas} berkas dari ${jmlKpa} folder KPA disimpan ke E-Dosir${masukPeserta ? ` (${masukPeserta} peserta pada List Peserta)` : ""}.`, "ok");
};

/* CSV ber-BOM dengan pemisah ";" supaya langsung terbuka rapi di Excel */
$("#edu-export").onclick = () => {
  /* awalan = + - @ diberi kutip agar tidak dibaca Excel sebagai rumus */
  const sel = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const baris = [["No", "Nama Berkas", "KPA", "Keterangan"]]
    .concat(eduHasil.filter(h => !h.sesuai).map((h, i) => [i + 1, h.nama, h.kpa, h.ket]));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + baris.map(r => r.map(sel).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  a.download = "berkas-terkena-validasi.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Daftar berkas yang terkena validasi diunduh.", "ok");
};
$("#edu-format").onclick = () => {
  $("#modal-title").textContent = "Format Penamaan Berkas";
  $("#modal-sub").textContent = "Nama berkas harus sama dengan Kode Dokumen.";
  $("#modal-body").innerHTML = `
    <div class="tbl-wrap"><table>
      <thead><tr><th>No</th><th>Jenis Dokumen</th><th>Kode Dokumen</th></tr></thead>
      <tbody>${EDOSIR_FORMAT_BERKAS.map(([j, k], i) => `<tr><td>${i + 1}</td><td>${esc(j)}</td><td class="t-strong">${esc(k)}</td></tr>`).join("")}</tbody>
    </table></div>`;
  openModal();
};
document.addEventListener("click", e => {
  const hal = e.target.closest("[data-edu-hal]");
  if (hal) { eduPager.hal = +hal.dataset.eduHal; eduRenderValidasi(); }
});

/* ====================================================================== SPTB */
function isiPilihanSptb() {
  $("#sptb-f-jenis").innerHTML  += SPTB_JENIS_PENSIUN.map(j => `<option>${esc(j)}</option>`).join("");
  $("#sptb-f-mitra").innerHTML  += SPTB_MITRA.map(m => `<option>${esc(m)}</option>`).join("");
  $("#sptb-f-cabang").innerHTML += SPTB_CABANG.map(c => `<option>${esc(c)}</option>`).join("");
}

function fmtTglShortId(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${+d} ${EDOSIR_BULAN_LABEL[+m - 1]} ${y}`;
}

/* Warna badge Status Approval SPTB */
const SPTB_PILL_APPROVAL = { "Disetujui":"pill-ok", "Ditolak":"pill-bad", "Pengajuan":"pill-warn" };

/* Warna badge Status Berhak SPTB */
const SPTB_PILL_BERHAK = { "Wajib Lapor SPTB":"pill-warn", "Dianggap Lapor":"pill-info", "Sudah Lapor":"pill-ok" };

/* Status Berhak SPTB dinilai terhadap tanggal hari ini. Peserta yang tanggal
   meninggalnya terisi tetapi klaim kejadian meninggalnya belum diajukan tidak
   masuk kriteria mana pun (null → "—"). */
function sptbStatusBerhak(r) {
  if (r.tglMeninggal) return r.tglKlaimMeninggal ? "Dianggap Lapor" : null;
  const tahunIni = String(new Date().getFullYear());
  return r.sptbTerakhir && r.sptbTerakhir.startsWith(tahunIni) ? "Sudah Lapor" : "Wajib Lapor SPTB";
}

let sptbPager = { hal: 1, per: 10 };

function sptbHitungUmur(tglLahir) {
  const lahir = new Date(tglLahir), now = new Date();
  let umur = now.getFullYear() - lahir.getFullYear();
  if (now.getMonth() < lahir.getMonth() || (now.getMonth() === lahir.getMonth() && now.getDate() < lahir.getDate())) umur--;
  return umur;
}

function renderSptb() {
  const fStatus  = $("#sptb-f-status").value;
  const fJenis   = $("#sptb-f-jenis").value;
  const fMitra   = $("#sptb-f-mitra").value;
  const fCabang  = $("#sptb-f-cabang").value;
  const fNopens  = $("#sptb-f-nopens").value.trim();
  const umurMin  = $("#sptb-f-umur-min").value ? +$("#sptb-f-umur-min").value : null;
  const umurMax  = $("#sptb-f-umur-max").value ? +$("#sptb-f-umur-max").value : null;
  const sptbDari = $("#sptb-f-sptb-dari").value, sptbSampai = $("#sptb-f-sptb-sampai").value;

  const rows = DATA_SPTB.filter(r => {
    if (fStatus && r.status !== fStatus) return false;
    if (fJenis  && r.jenisPensiun !== fJenis) return false;
    if (fMitra  && r.mitra !== fMitra) return false;
    if (fCabang && r.cabang !== fCabang) return false;
    if (fNopens && !r.nopens.includes(fNopens)) return false;
    const umur = sptbHitungUmur(r.tglLahir);
    if (umurMin !== null && umur < umurMin) return false;
    if (umurMax !== null && umur > umurMax) return false;
    if (sptbDari || sptbSampai) {
      if (!r.sptbTerakhir) return false;
      if (sptbDari   && r.sptbTerakhir < sptbDari) return false;
      if (sptbSampai && r.sptbTerakhir > sptbSampai) return false;
    }
    return true;
  });

  const pg = pagerPotong(rows, sptbPager);
  $("#sptb-body").innerHTML = pg.hal.length ? pg.hal.map(r => {
    const berhak = sptbStatusBerhak(r);
    return `
    <tr>
      <td>${DATA_SPTB.indexOf(r) + 1}</td>
      <td class="t-strong">${esc(r.cabang)}</td>
      <td style="color:var(--navy);font-weight:600">${esc(r.nopens)}</td>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.mitra)}</td>
      <td>${esc(r.jenisPensiun)}</td>
      <td>${berhak ? `<span class="pill ${SPTB_PILL_BERHAK[berhak]}">${esc(berhak)}</span>` : "—"}</td>
      <td>${fmtTglShortId(r.sptbTerakhir)}</td>
      <td><span class="pill ${r.status === "Sudah SPTB" ? "pill-ok" : "pill-bad"}">${esc(r.status)}</span></td>
      <td>${fmtTglShortId(r.tglPengajuan)}</td>
      <td>${fmtTglShortId(r.tglApproval)}</td>
      <td>${r.statusApproval ? `<span class="pill ${SPTB_PILL_APPROVAL[r.statusApproval]}">${esc(r.statusApproval)}</span>` : "—"}</td>
    </tr>`;
  }).join("") : `<tr><td colspan="12"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter pencarian.</p></div></td></tr>`;

  $("#sptb-count").innerHTML  = pagerNote(pg, "peserta", "");
  $("#sptb-pager").innerHTML  = pagerHtml(sptbPager, pg, "data-sptb-hal");
}

$("#sptb-cari").onclick  = () => { sptbPager.hal = 1; renderSptb(); };
$("#sptb-reset").onclick = () => {
  ["sptb-f-status", "sptb-f-jenis", "sptb-f-mitra", "sptb-f-cabang",
   "sptb-f-nopens", "sptb-f-umur-min", "sptb-f-umur-max",
   "sptb-f-sptb-dari", "sptb-f-sptb-sampai"]
    .forEach(id => $(`#${id}`).value = "");
  sptbPager.hal = 1;
  renderSptb();
};
$("#sptb-export").onclick = e => {
  e.stopPropagation();
  $("#sptb-export-menu").style.display = $("#sptb-export-menu").style.display === "none" ? "" : "none";
};
document.addEventListener("click", e => {
  if (!e.target.closest("#sptb-export") && !e.target.closest("#sptb-export-menu")) $("#sptb-export-menu").style.display = "none";

  const bExport = e.target.closest("[data-sptb-export]");
  if (bExport) {
    $("#sptb-export-menu").style.display = "none";
    toast(`Data SPTB diekspor ke ${bExport.dataset.sptbExport === "excel" ? "Excel" : "PDF"}.`, "ok");
    return;
  }
  const sptbHal = e.target.closest("[data-sptb-hal]");
  if (sptbHal) { sptbPager.hal = +sptbHal.dataset.sptbHal; renderSptb(); }
});

/* ==================================================================== HOME */
const HOME_SEVERITY_PILL = { "Kritis":"pill-bad", "WARNING":"pill-bad", "High":"pill-warn", "Sedang":"pill-info" };
const HOME_TAG_STYLE = {
  kebijakan: "background:var(--blue-soft);color:var(--blue-ink)",
  baru:      "background:var(--green-soft);color:var(--green-ink)",
  info:      "background:var(--red-soft);color:var(--red)"
};
const HOME_DOT_COLOR = { kebijakan:"var(--blue-ink)", info:"var(--red)" };

/* Notifikasi Request Umum yang lahir selama sesi berjalan — pengalihan ke
   Divisi Layanan, serta balasan/penyelesaian dari divisi untuk Kantor Cabang.
   Hilang saat refresh seperti data lain; tiap entri hanya tampil untuk role
   pada `untuk`. */
let ruNotifRequestUmum = [];

/* Tiga Officer Bidang memegang antrean yang sama, jadi notifikasi yang
   dialamatkan ke salah satunya ikut tampil di dua lainnya. */
function untukRole(untuk, role) {
  return untuk === role || (ROLE_OFFICER.includes(untuk) && ROLE_OFFICER.includes(role));
}

function notifikasiUntukRole() {
  const role = roleSaatIni();
  const sesi = ruNotifRequestUmum.filter(n => untukRole(n.untuk, role));
  /* Entri ber-`untuk` hanya untuk role tersebut. Entri tanpa `untuk` adalah
     tugas umum yang tidak ditampilkan ke Divisi Layanan — role itu hanya
     menerima notifikasi yang memang dialamatkan kepadanya. */
  const umum = DATA_HOME_NOTIFIKASI.filter(n => n.untuk ? untukRole(n.untuk, role) : role !== ROLE_LAYANAN);
  return [...sesi, ...umum];
}
function notifMetaHtml(n) {
  return n.detail
    ? `<div style="font-size:11px;color:var(--muted);margin-top:4px">${esc(n.detail)}</div>
       <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(n.tanggal)}</div>`
    : `<div style="font-size:11px;color:var(--muted);margin-top:4px">${esc(n.id)} · ${esc(n.lokasi)}</div>
       <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(n.modul)} · ${esc(n.tanggal)}</div>`;
}

function renderHome() {
  $("#home-greeting").textContent = `Selamat Datang, ${$("#top-role").value} 👋`;

  const notif = notifikasiUntukRole();
  $("#home-notif-count").textContent = `${notif.length} tugas`;
  $("#home-notif-list").innerHTML = notif.map(n => `
    <div style="border:1px solid var(--line-soft);border-radius:9px;padding:12px 14px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
        <div class="t-strong" style="font-size:12.5px">${esc(n.judul)}</div>
        <span class="pill ${HOME_SEVERITY_PILL[n.tingkat] || "pill-info"}" style="flex-shrink:0">${esc(n.tingkat)}</span>
      </div>
      ${notifMetaHtml(n)}
    </div>`).join("");

  const kategoriCount = new Set(DATA_HOME_PENGUMUMAN.flatMap(p => p.tag.map(t => t.jenis))).size;
  $("#home-peng-count").textContent = `${kategoriCount} kategori`;
  $("#home-peng-list").innerHTML = DATA_HOME_PENGUMUMAN.map(p => `
    <div>
      <div style="display:flex;align-items:center;gap:7px;margin-bottom:8px;flex-wrap:wrap">
        <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${HOME_DOT_COLOR[p.dot] || "var(--muted)"};flex-shrink:0"></span>
        ${p.tag.map(t => `<span class="pill" style="${HOME_TAG_STYLE[t.jenis] || ""};font-size:9.5px;font-weight:700;padding:3px 8px">${esc(t.label)}</span>`).join("")}
      </div>
      <div class="t-strong" style="font-size:12.5px;margin-bottom:4px">${esc(p.judul)}</div>
      <div style="font-size:11.5px;color:var(--body);line-height:1.5;margin-bottom:6px">${esc(p.body)}</div>
      <div style="font-size:10.5px;color:var(--muted)">${esc(p.divisi)} · ${esc(p.tanggal)}</div>
    </div>`).join("");
}

/* ==================================================== PENGELOLAAN REQUEST UMUM
   `riwayat` adalah satu-satunya sumber kebenaran per request — "User Request",
   "User Terakhir Reply", "Diperbarui", dan Status pada tabel daftar semuanya
   diturunkan darinya supaya otomatis konsisten begitu ada balasan baru. */
let ruRows = DATA_REQUEST_UMUM.map((r, i) => ({ ...r, _id: i, riwayat: r.riwayat.map(h => ({ ...h })) }));

function ruUserRequest(r) { return r.riwayat[0].user; }
function ruUserReply(r)   { return r.riwayat.length > 1 ? r.riwayat[r.riwayat.length - 1].user : "—"; }
function ruDiperbarui(r)  { return r.riwayat[r.riwayat.length - 1].jam.split(" ").slice(0, 3).join(" "); }

/* Status tidak disimpan: request yang baru dikirim Kantor Cabang belum punya
   balasan sama sekali, begitu ada balasan (dari divisi mana pun atau dari
   Kantor Cabang) berarti sedang berjalan, dan `selesai` hanya di-set lewat
   tombol Selesai di panel detail. */
function ruStatus(r)      { return r.selesai ? "Selesai" : r.riwayat.length > 1 ? "Dalam Proses" : "Belum Selesai"; }
function ruPillStatus(s)  { return s === "Selesai" ? "pill-ok" : s === "Dalam Proses" ? "pill-info" : "pill-warn"; }

/* Label penulis balasan mengikuti role yang sedang aktif. */
function ruUserSaatIni() {
  const role = roleSaatIni();
  if (role === ROLE_CABANG)  return "Anda / Kantor Cabang";
  if (role === ROLE_LAYANAN) return "Anda / Div. Layanan";
  return "Anda / Div. Kepers.";
}
function ruFmtJam(d) {
  const pad = n => String(n).padStart(2, "0");
  return `${d.getDate()} ${BULAN_ID_SHORT[d.getMonth()]} ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function ruFmtTgl(d) { return `${d.getDate()} ${BULAN_ID_SHORT[d.getMonth()]} ${d.getFullYear()}`; }

/* "10 Jul 2026" (format tampilan) → "2026-07-10", supaya bisa dibandingkan
   dengan nilai <input type="date"> dan diurutkan secara kronologis. */
function ruTglKeIso(teks) {
  const [d, b, y] = teks.split(" ");
  const pad = n => String(n).padStart(2, "0");
  return `${y}-${pad(BULAN_ID_SHORT.indexOf(b) + 1)}-${pad(d)}`;
}
function ruJamKeIso(teks) {
  const p = teks.split(" ");
  return `${ruTglKeIso(p.slice(0, 3).join(" "))} ${p[3] || ""}`;
}
/* "1987-05-12" → "12 Mei 1987" */
function ruFmtTglLahir(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${+d} ${BULAN_ID_SHORT[+m - 1]} ${y}`;
}

/* Kolom tabel daftar. `nilai` dipakai untuk pengurutan — tanggal diubah ke
   ISO supaya urutannya kronologis, bukan abjad nama bulan. Kolom Aksi tidak
   bisa diurutkan, jadi tidak ada di sini. Kolom No tidak punya `nilai`:
   urutan naik = urutan asli data, turun = dibalik (pola tabel Alih Status). */
const RU_KOLOM = [
  { key:"no",         label:"No" },
  { key:"noRequest",  label:"Nomor Request Umum",  nilai: r => r.noRequest },
  { key:"tglRequest", label:"Tgl. Request",        nilai: r => ruTglKeIso(r.tglRequest) },
  { key:"kpa",        label:"KPA",                 nilai: r => r.kpa },
  { key:"nama",       label:"Peserta",             nilai: r => r.nama },
  { key:"tglLahir",   label:"Tanggal Lahir",       nilai: r => r.tglLahir || "" },
  { key:"cabang",     label:"Cabang",              nilai: r => r.cabang },
  { key:"tujuan",     label:"Tujuan",              nilai: r => r.tujuan },
  { key:"subjek",     label:"Subjek",              nilai: r => r.subjek },
  { key:"isi",        label:"Isi",                 nilai: r => r.riwayat[0].isi },
  { key:"userReq",    label:"User Request",        nilai: r => ruUserRequest(r) },
  { key:"userReply",  label:"User Terakhir Reply", nilai: r => ruUserReply(r) },
  { key:"diperbarui", label:"Diperbarui",          nilai: r => ruJamKeIso(r.riwayat[r.riwayat.length - 1].jam) },
  { key:"status",     label:"Status",              nilai: r => ruStatus(r) }
];
let ruSort = { col:null, dir:1 };   /* null = urutan asli data, belum diurutkan */

const RU_PAGE_SIZE = 5;
let ruPage = 1;
/* _id baris yang disorot setelah dibuka lewat notifikasi; null = tidak ada. */
let ruSorotId = null;

function ruPaginationHtml(totalPages) {
  const navBtn = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-ru-page="${p}"`}>${label}</button>`;
  let html = navBtn(ruPage - 1, "‹", ruPage <= 1);
  for (let p = 1; p <= totalPages; p++) {
    html += `<button class="btn ${p === ruPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-ru-page="${p}">${p}</button>`;
  }
  html += navBtn(ruPage + 1, "›", ruPage >= totalPages);
  return html;
}

/* Filter dibaca langsung dari input, lalu hasilnya diurutkan menurut kolom
   yang dipilih di kepala tabel (ruSort). Kolom Peserta mencari di KPA,
   NRP/NIP, dan nama sekaligus. */
function ruBarisTersaring() {
  const fPeserta = ($("#ru-f-peserta").value || "").trim().toLowerCase();
  const fCabang  = ($("#ru-f-cabang").value  || "").trim().toLowerCase();
  const fStatus  = $("#ru-f-status").value;
  const fTujuan  = $("#ru-f-tujuan").value;
  const fLahir   = $("#ru-f-lahir").value;
  const fDari    = $("#ru-f-req-dari").value;
  const fSampai  = $("#ru-f-req-sampai").value;

  const rows = ruRows.filter(r => {
    const tglReq = ruTglKeIso(r.tglRequest);
    return (fStatus === "all" || ruStatus(r) === fStatus) &&
      (fTujuan === "all" || r.tujuan === fTujuan) &&
      (!fPeserta || [r.kpa, r.nrp, r.nama].some(v => v.toLowerCase().includes(fPeserta))) &&
      (!fCabang  || r.cabang.toLowerCase().includes(fCabang)) &&
      (!fLahir   || r.tglLahir === fLahir) &&
      (!fDari    || tglReq >= fDari) &&
      (!fSampai  || tglReq <= fSampai);
  });
  if (!ruSort.col) return rows;
  if (ruSort.col === "no") return ruSort.dir === 1 ? rows : rows.reverse();
  const kol = RU_KOLOM.find(k => k.key === ruSort.col);
  return rows.sort((a, b) =>
    String(kol.nilai(a)).localeCompare(String(kol.nilai(b)), "id", { numeric: true }) * ruSort.dir);
}

function renderRequestUmum() {
  $("#ru-head").innerHTML = RU_KOLOM.map(k => `
    <th class="th-sort" data-ru-sort="${k.key}" style="white-space:nowrap">${esc(k.label)}
      <span class="sort-ind">${ruSort.col === k.key ? (ruSort.dir === 1 ? "▲" : "▼") : "⇅"}</span></th>`).join("")
    + `<th>Aksi</th>`;

  const rows = ruBarisTersaring();

  const totalPages = Math.max(1, Math.ceil(rows.length / RU_PAGE_SIZE));
  if (ruPage > totalPages) ruPage = totalPages;
  const start    = (ruPage - 1) * RU_PAGE_SIZE;
  const pageRows = rows.slice(start, start + RU_PAGE_SIZE);

  $("#ru-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr id="ru-row-${r._id}"${r._id === ruSorotId ? ` class="row-sorot"` : ""}>
      <td>${start + i + 1}</td>
      <td class="t-strong">${esc(String(r.noRequest))}</td>
      <td>${esc(r.tglRequest)}</td>
      <td style="white-space:nowrap">${esc(r.kpa)}</td>
      <td><div class="t-strong">${esc(r.nama)}</div><div class="hint" style="margin:1px 0 0">${esc(r.nrp)}</div></td>
      <td style="white-space:nowrap">${esc(ruFmtTglLahir(r.tglLahir))}</td>
      <td>${esc(r.cabang)}</td>
      <td><span class="pill pill-info">${esc(r.tujuan)}</span></td>
      <td class="t-strong">${esc(r.subjek)}</td>
      <td class="truncate-cell" title="${esc(r.riwayat[0].isi)}">${esc(r.riwayat[0].isi)}</td>
      <td>${esc(ruUserRequest(r))}</td>
      <td>${esc(ruUserReply(r))}</td>
      <td>${esc(ruDiperbarui(r))}</td>
      <td><span class="pill ${ruPillStatus(ruStatus(r))}">${esc(ruStatus(r))}</span></td>
      <td><button class="btn btn-ghost btn-sm" data-ru-detail="${r._id}">👁 Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="${RU_KOLOM.length + 1}"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + RU_PAGE_SIZE, rows.length);
  $("#ru-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} request`;
  $("#ru-pagination").innerHTML = ruPaginationHtml(totalPages);
}
renderRequestUmum();

/* Dipanggil dari notifikasi Request Umum di lonceng — filter dikosongkan
   dulu supaya baris yang dituju pasti ikut tampil, lalu halaman digeser ke
   halaman yang memuatnya (mengikuti urutan kolom yang sedang aktif) dan
   barisnya disorot. */
function sorotBarisRequestUmum(kpa) {
  if (!ruRows.some(r => r.kpa === kpa)) return;
  ["#ru-f-peserta", "#ru-f-cabang", "#ru-f-lahir", "#ru-f-req-dari", "#ru-f-req-sampai"]
    .forEach(sel => $(sel).value = "");
  $("#ru-f-status").value = "all";
  $("#ru-f-tujuan").value = "all";
  const rows = ruBarisTersaring();
  const idx  = rows.findIndex(r => r.kpa === kpa);
  ruSorotId = rows[idx]._id;
  ruPage    = Math.floor(idx / RU_PAGE_SIZE) + 1;
  renderRequestUmum();
  requestAnimationFrame(() => {
    const el = $(`#ru-row-${ruSorotId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

$("#ru-cari").onclick  = () => { ruPage = 1; ruSorotId = null; renderRequestUmum(); };
$("#ru-export").onclick = () => toast("Daftar request umum diekspor ke Excel.");

/* -------------------------------------------------------------- Detail Request Umum */
let ruDetailCurrentId = null;

function ruOpenDetail()  { $("#ru-detail-overlay").classList.add("open");    document.body.style.overflow = "hidden"; }
function ruCloseDetail() { $("#ru-detail-overlay").classList.remove("open"); document.body.style.overflow = ""; }

function ruShowDetail(r) {
  ruDetailCurrentId = r._id;

  $("#ru-detail-riwayat-body").innerHTML = r.riwayat.map(h => `
    <tr>
      <td class="t-strong">${esc(h.jam)}</td>
      <td>${esc(h.user)}</td>
      <td>${esc(h.isi)}</td>
      <td>${h.file ? `<button class="btn btn-ghost btn-sm" data-ru-unduh="${esc(h.file)}">⭳ Unduh</button>` : "—"}</td>
    </tr>`).join("");

  ruTutupFormBalasan();

  /* Reply terbuka untuk semua pihak yang terlibat; Selesai boleh ditekan
     kedua divisi (Kepesertaan dan Layanan), sedangkan Alihkan ke Divisi
     Layanan hanya hak Divisi Kepesertaan. Begitu request ditandai Selesai,
     semua aksi ditutup dan diganti keterangan. */
  const role   = roleSaatIni();
  const divisi = roleOfficer(role) || role === ROLE_LAYANAN;
  $("#ru-reply").style.display       = r.selesai ? "none" : "";
  $("#ru-selesai").style.display     = !r.selesai && divisi ? "" : "none";
  $("#ru-alihkan").style.display     = !r.selesai && roleOfficer(role) ? "" : "none";
  $("#ru-detail-note").style.display = r.selesai ? "" : "none";
  ruOpenDetail();
}

/* Form balasan selalu tertutup saat detail dibuka/dimuat ulang — baru muncul
   setelah tombol Reply ditekan. */
function ruTutupFormBalasan() {
  $("#ru-balasan-isi").value  = "";
  $("#ru-balasan-file").value = "";
  $("#ru-balasan-card").style.display = "none";
}

$("#ru-detail-x").onclick      = ruCloseDetail;
$("#ru-detail-tutup").onclick  = ruCloseDetail;
$("#ru-detail-overlay").onclick = e => { if (e.target.id === "ru-detail-overlay") ruCloseDetail(); };
$("#ru-balasan-batal").onclick = ruTutupFormBalasan;

$("#ru-reply").onclick = () => {
  $("#ru-balasan-card").style.display = "";
  $("#ru-balasan-isi").focus();
};

$("#ru-balasan-simpan").onclick = () => {
  const isi  = $("#ru-balasan-isi").value.trim();
  const file = $("#ru-balasan-file").files[0];
  if (!isi || !file) { toast("Isi dan Attachment wajib diisi sebelum menyimpan.", "bad"); return; }

  /* Balasan pertama membuat status request berpindah ke "Dalam Proses". */
  const r = ruRows.find(x => x._id === ruDetailCurrentId);
  r.riwayat.push({ jam: ruFmtJam(new Date()), user: ruUserSaatIni(), isi, file: file.name });
  ruNotifUntukCabang(r, "reply");
  renderRequestUmum();
  ruShowDetail(r);
  toast("Balasan berhasil disimpan.", "ok");
};

$("#ru-selesai").onclick = () => {
  const r = ruRows.find(x => x._id === ruDetailCurrentId);
  r.selesai = true;
  r.riwayat.push({
    jam: ruFmtJam(new Date()), user: ruUserSaatIni(),
    isi: `Request umum ditandai Selesai oleh ${roleSaatIni()}.`, file: null
  });
  ruNotifUntukCabang(r, "selesai");
  renderRequestUmum();
  ruShowDetail(r);
  toast(`Request umum ${r.kpa} ditandai Selesai.`, "ok");
};

/* ------------------------------------------- Alihkan request ke Divisi Layanan
   Popup ini berdiri di atas overlay detail (letaknya setelah overlay detail di
   index.html, z-index-nya sama, jadi otomatis menumpuk di atasnya). Karena
   overlay detail sudah mengunci scroll halaman, popup ini tidak menyentuh
   document.body.style.overflow supaya kuncinya tidak lepas saat popup ditutup. */
function ruOpenAlih()  { $("#ru-alih-overlay").classList.add("open"); }
function ruCloseAlih() { $("#ru-alih-overlay").classList.remove("open"); }

function ruShowAlih() {
  const r = ruRows.find(x => x._id === ruDetailCurrentId);
  if (!r) return;
  $("#ru-alih-peserta").textContent = `${r.kpa} · ${r.nama} (${r.nrp}) · ${r.cabang}`;
  $("#ru-alih-alasan").value = "";
  $("#ru-alih-field").classList.remove("err");
  $("#ru-alih-err").style.display = "none";
  ruOpenAlih();
}

/* Tanggal notifikasi = saat itu juga, format dd/mm/yyyy seperti di data.js. */
function ruTglNotif() {
  const d = new Date(), pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/* Kantor Cabang diberi tahu setiap kali salah satu divisi membalas atau
   menyelesaikan request; balasan dari Kantor Cabang sendiri tidak memicu
   notifikasi. Nama divisi dipendekkan mengikuti contoh teks notifikasi. */
function ruNotifUntukCabang(r, jenis) {
  const role   = roleSaatIni();
  const divisi = roleOfficer(role) ? "Divisi Kepesertaan" : role === ROLE_LAYANAN ? "Divisi Layanan" : null;
  if (!divisi) return;
  const reply = jenis === "reply";
  ruNotifRequestUmum.unshift({
    untuk: ROLE_CABANG, tingkat: reply ? "High" : "Sedang",
    judul:  reply ? `Reply Request Umum dari ${divisi}` : `Request Umum Terselesaikan dari ${divisi}`,
    detail: reply ? `Terdapat Reply baru dari ${divisi} terkait Request Umum ${r.kpa} a.n. ${r.nama}.`
                  : `Request Umum ${r.kpa} a.n. ${r.nama} sudah diselesaikan oleh ${divisi}.`,
    tanggal: ruTglNotif(), go: "request-umum", ruKpa: r.kpa });
  renderTopNotif();
  renderHome();
}

/* Dua notifikasi sekaligus: satu untuk Kantor Cabang pengirim request, satu
   untuk Divisi Layanan yang menerima limpahannya. Keduanya membuka layar
   Pengelolaan Request Umum dan menyorot baris yang sama. */
function ruBuatNotifPengalihan(r) {
  const tanggal = ruTglNotif();
  ruNotifRequestUmum.unshift(
    { untuk: ROLE_CABANG, judul: "Request Umum Dialihkan", tingkat: "Sedang",
      detail: `Pengajuan Request Umum Peserta KPA ${r.kpa} a.n. ${r.nama} dialihkan ke Divisi Layanan.`,
      tanggal, go: "request-umum", ruKpa: r.kpa },
    { untuk: ROLE_LAYANAN, judul: "Pengalihan Request Umum Masuk", tingkat: "High",
      detail: `Pengalihan Pengajuan Request Umum Peserta KPA ${r.kpa} a.n. ${r.nama} dari Divisi Kepesertaan dan Pengembangan Manfaat.`,
      tanggal, go: "request-umum", ruKpa: r.kpa });
}

$("#ru-alihkan").onclick    = ruShowAlih;
$("#ru-alih-x").onclick     = ruCloseAlih;
$("#ru-alih-batal").onclick = ruCloseAlih;
$("#ru-alih-overlay").onclick = e => { if (e.target.id === "ru-alih-overlay") ruCloseAlih(); };

$("#ru-alih-submit").onclick = () => {
  const alasan = $("#ru-alih-alasan").value.trim();
  if (!alasan) {
    $("#ru-alih-field").classList.add("err");
    $("#ru-alih-err").style.display = "";
    return;
  }

  const r = ruRows.find(x => x._id === ruDetailCurrentId);
  r.tujuan = "Pelayanan";
  r.riwayat.push({
    jam: ruFmtJam(new Date()), user: ruUserSaatIni(),
    isi: `Pengajuan dialihkan ke Divisi Layanan. Alasan: ${alasan}`, file: null
  });
  ruBuatNotifPengalihan(r);

  ruCloseAlih();
  renderRequestUmum();
  ruShowDetail(r);
  renderTopNotif();
  renderHome();
  toast(`Request umum ${r.kpa} dialihkan ke Divisi Layanan.`, "ok");
};

/* -------------------------------------------------------------- Tambah Request Umum */
function ruShowTambah() {
  $("#modal-title").textContent = "Tambah Request Umum";
  $("#modal-sub").textContent   = "";
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl" for="ru-tambah-kpa">KPA <span class="req">*</span></label>
      <input class="inp" id="ru-tambah-kpa" list="ru-tambah-kpa-list" autocomplete="off" placeholder="-- Masukkan KPA --">
      <datalist id="ru-tambah-kpa-list">
        ${Object.entries(RU_KPA_LOOKUP).map(([kpa, p]) =>
          `<option value="${esc(kpa)}">${esc(p.nama)} — ${esc(p.cabang)}</option>`).join("")}
      </datalist>
      <div class="hint">Ketik atau pilih KPA dari daftar.</div>
    </div>
    <div class="field" id="ru-tambah-lahir-field" style="display:none">
      <label class="fl" for="ru-tambah-lahir">Tanggal Lahir</label>
      <input class="inp" id="ru-tambah-lahir" disabled>
    </div>
    <div class="field">
      <label class="fl">Kategori <span class="req">*</span></label>
      <select class="inp" id="ru-tambah-kategori">
        <option value="">-- Silahkan Pilih Kategori --</option>
        ${ruOpsiKategori().map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}
      </select>
    </div>
    <div class="field">
      <label class="fl">Subjek <span class="req">*</span></label>
      <input class="inp" id="ru-tambah-subjek">
    </div>
    <div class="field">
      <label class="fl">Tujuan <span class="req">*</span></label>
      <select class="inp" id="ru-tambah-tujuan">
        <option value="">-- Silahkan Pilih Tujuan --</option>
        <option value="Kepesertaan">Kepesertaan</option>
        <option value="Pelayanan">Pelayanan</option>
      </select>
    </div>
    <div class="field">
      <label class="fl">Isi <span class="req">*</span></label>
      <textarea class="inp" id="ru-tambah-isi" style="height:80px;padding:9px 10px;resize:vertical"></textarea>
    </div>
    <div class="field" style="margin-bottom:0">
      <label class="fl">Attachment</label>
      <input type="file" class="inp" id="ru-tambah-file">
      <div class="hint">Opsional.</div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="ru-tambah-tutup">Tutup</button>
      <button class="btn btn-primary" id="ru-tambah-simpan">Simpan Request Umum</button>
    </div>`;
  openModal();
  $("#ru-tambah-tutup").onclick = closeModal;
  /* Tanggal Lahir muncul (terkunci) begitu KPA dikenali, dan hilang lagi
     kalau isian KPA diubah menjadi tidak dikenal. */
  $("#ru-tambah-kpa").oninput = () => {
    const p = RU_KPA_LOOKUP[$("#ru-tambah-kpa").value.trim().toUpperCase()];
    $("#ru-tambah-lahir-field").style.display = p ? "" : "none";
    $("#ru-tambah-lahir").value = p ? ruFmtTglLahir(p.tglLahir) : "";
  };
  $("#ru-tambah-simpan").onclick = () => {
    const kpa      = $("#ru-tambah-kpa").value.trim();
    const kategori = $("#ru-tambah-kategori").value;
    const subjek   = $("#ru-tambah-subjek").value.trim();
    const tujuan   = $("#ru-tambah-tujuan").value;
    const isi      = $("#ru-tambah-isi").value.trim();
    const file     = $("#ru-tambah-file").files[0];
    if (!kpa || !kategori || !subjek || !tujuan || !isi) { toast("Seluruh field bertanda * wajib diisi sebelum menyimpan.", "bad"); return; }

    const peserta = RU_KPA_LOOKUP[kpa.toUpperCase()];
    if (!peserta) { toast("KPA tidak ditemukan pada data peserta.", "bad"); return; }

    const now = new Date();
    ruRows.unshift({
      _id: ruRows.length ? Math.max(...ruRows.map(x => x._id)) + 1 : 0,
      /* Nomor Request Umum baru = nomor terbesar yang ada + 1. */
      noRequest: Math.max(0, ...ruRows.map(x => x.noRequest)) + 1,
      kpa: kpa.toUpperCase(), nama: peserta.nama, nrp: peserta.nrp, tglLahir: peserta.tglLahir, cabang: peserta.cabang,
      /* Request baru belum punya balasan → ruStatus() memberi "Belum Selesai". */
      kategori, tujuan, subjek, tglRequest: ruFmtTgl(now), selesai: false,
      riwayat: [ { jam: ruFmtJam(now), user: ruUserSaatIni(), isi, file: file ? file.name : null } ]
    });
    renderRequestUmum();
    closeModal();
    toast("Request umum baru berhasil disimpan.", "ok");
  };
}
$("#ru-tambah-btn").onclick = ruShowTambah;

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-ru-page]");
  if (bPage) { ruPage = +bPage.dataset.ruPage; ruSorotId = null; renderRequestUmum(); return; }

  /* Klik kepala kolom: kolom baru → naik (▲), klik lagi kolom yang sama → turun (▼). */
  const thSort = e.target.closest("[data-ru-sort]");
  if (thSort) {
    const col = thSort.dataset.ruSort;
    ruSort = { col, dir: ruSort.col === col ? -ruSort.dir : 1 };
    ruPage = 1;
    renderRequestUmum();
    return;
  }

  const bDetail = e.target.closest("[data-ru-detail]");
  if (bDetail) { ruShowDetail(ruRows.find(x => x._id === +bDetail.dataset.ruDetail)); }
});

/* ============ PENGELOLAAN REQUEST UMUM » PARAMETER KATEGORI REQUEST UMUM
   Daftar kategori per divisi penanggung jawab (Subjek). Bentuknya mengikuti
   layar Status Peserta: filter + tabel, Tambah/Ubah lewat modal bersama, Hapus
   dengan konfirmasi. Isinya sekaligus menjadi pilihan Kategori di form Tambah
   Request Umum (lihat ruOpsiKategori()). */
const RUKAT_SUBJEK = ["Divisi Kepesertaan", "Divisi Layanan"];
let rukatRows = DATA_RU_KATEGORI.map((k, i) => ({ ...k, _id: i }));

function rukatBolehKelola() { return roleOfficer(); }

/* Pilihan Kategori untuk form Tambah Request Umum: nama unik dari seluruh
   divisi, urut abjad, "Lainnya" selalu paling akhir. */
function ruOpsiKategori() {
  return [...new Set(rukatRows.map(k => k.kategori))]
    .sort((a, b) => (a === "Lainnya") - (b === "Lainnya") || a.localeCompare(b, "id"));
}

function renderRuKategori() {
  const fKat  = ($("#rukat-f-kategori").value || "").trim().toLowerCase();
  const fSub  = $("#rukat-f-subjek").value;
  const boleh = rukatBolehKelola();
  const rows  = rukatRows.filter(k =>
    (fSub === "all" || k.subjek === fSub) &&
    (!fKat || k.kategori.toLowerCase().includes(fKat)));

  $("#rukat-body").innerHTML = rows.length ? rows.map((k, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><span class="pill pill-info">${esc(k.subjek)}</span></td>
      <td class="t-strong">${esc(k.kategori)}</td>
      <td style="white-space:nowrap">${boleh
        ? `<button class="btn btn-info btn-sm" data-rukat-ubah="${k._id}">✎ Ubah</button>
           <button class="btn btn-danger btn-sm" data-rukat-hapus="${k._id}">⌫ Hapus</button>`
        : "—"}</td>
    </tr>`).join("")
    : `<tr><td colspan="4"><div class="empty"><h4>Tidak ada kategori</h4><p>Ubah filter pencarian, atau tambahkan lewat tombol Tambah Kategori.</p></div></td></tr>`;

  $("#rukat-tambah").style.display = boleh ? "" : "none";
  $("#rukat-badge").textContent    = `${rows.length} entri`;
  $("#rukat-count").textContent    = `Menampilkan ${rows.length} dari ${rukatRows.length} kategori.`;
}
renderRuKategori();

/* Satu modal untuk Tambah (k = null) dan Ubah (k = baris yang diubah). */
function rukatForm(k) {
  const ubah = !!k;
  $("#modal-title").textContent = ubah ? "Ubah Kategori Request Umum" : "Tambah Kategori Request Umum";
  $("#modal-sub").textContent   = ubah ? `${k.kategori} — ${k.subjek}` : "Kategori yang disimpan langsung tersedia di form Tambah Request Umum.";
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl" for="rukat-m-subjek">Subjek <span class="req">*</span></label>
      <select class="inp" id="rukat-m-subjek">
        <option value="">-- Silahkan Pilih Subjek --</option>
        ${RUKAT_SUBJEK.map(s => `<option${ubah && s === k.subjek ? " selected" : ""}>${esc(s)}</option>`).join("")}
      </select>
    </div>
    <div class="field" style="margin-bottom:0">
      <label class="fl" for="rukat-m-kategori">Kategori <span class="req">*</span></label>
      <input class="inp" id="rukat-m-kategori" placeholder="Contoh: Klaim Online" value="${ubah ? esc(k.kategori) : ""}">
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="rukat-m-batal">Batal</button>
      <button class="btn btn-primary" id="rukat-m-simpan">Simpan</button>
    </div>`;
  openModal();
  $("#rukat-m-batal").onclick  = closeModal;
  $("#rukat-m-simpan").onclick = () => {
    const subjek   = $("#rukat-m-subjek").value;
    const kategori = $("#rukat-m-kategori").value.trim();
    if (!subjek || !kategori) { toast("Subjek dan Kategori wajib diisi.", "bad"); return; }
    const kembar = rukatRows.some(x => x !== k && x.subjek === subjek &&
      x.kategori.toLowerCase() === kategori.toLowerCase());
    if (kembar) { toast(`Kategori ${kategori} sudah terdaftar untuk ${subjek}.`, "bad"); return; }

    if (ubah) { k.subjek = subjek; k.kategori = kategori; }
    else rukatRows.unshift({ subjek, kategori, _id: rukatRows.length ? Math.max(...rukatRows.map(x => x._id)) + 1 : 0 });
    renderRuKategori();
    closeModal();
    toast(ubah ? "Kategori request umum berhasil diubah." : "Kategori request umum baru berhasil disimpan.", "ok");
  };
}

function rukatHapus(k) {
  $("#modal-title").textContent = "Hapus Kategori Request Umum";
  $("#modal-sub").textContent   = `${k.kategori} — ${k.subjek}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Kategori yang dihapus tidak lagi tersedia sebagai pilihan saat membuat request umum baru. Request yang sudah memakai kategori ini tidak ikut berubah.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="rukat-h-batal">Batal</button>
      <button class="btn btn-danger-solid" id="rukat-h-ya">⌫ Hapus</button>
    </div>`;
  openModal();
  $("#rukat-h-batal").onclick = closeModal;
  $("#rukat-h-ya").onclick    = () => {
    rukatRows = rukatRows.filter(x => x._id !== k._id);
    renderRuKategori();
    closeModal();
    toast(`Kategori ${k.kategori} (${k.subjek}) berhasil dihapus.`, "ok");
  };
}

$("#rukat-tambah").onclick     = () => rukatForm(null);
$("#rukat-cari").onclick       = renderRuKategori;
$("#rukat-f-kategori").onkeydown = e => { if (e.key === "Enter") renderRuKategori(); };

document.addEventListener("click", e => {
  const bUbah = e.target.closest("[data-rukat-ubah]");
  if (bUbah) { rukatForm(rukatRows.find(k => k._id === +bUbah.dataset.rukatUbah)); return; }

  const bHapus = e.target.closest("[data-rukat-hapus]");
  if (bHapus) { rukatHapus(rukatRows.find(k => k._id === +bHapus.dataset.rukatHapus)); }
});

/* ================================================ PENGELOLAAN ALIH STATUS PESERTA
   Satu baris daftar = satu PESERTA. data.js menyimpan data per pengajuan;
   di sini kelompok itu diratakan dan tiap baris ikut membawa tanggal serta
   tipe pengajuannya (dipakai filter Tanggal Pengajuan dan form Ubah).
   Layar ini punya dua tampilan yang bergantian di dalam satu <section>:
     list — filter + tabel peserta (setiap kolom bisa diurutkan naik/turun)
     form — tambah pengajuan baru (Perorangan / Kolektif) atau ubah satu peserta
   Seluruh perubahan hanya mengenai salinan di memori (asRows); data.js sendiri
   tidak pernah disentuh. */
let asRows = DATA_ALIH_STATUS_PENGAJUAN
  .flatMap(pj => pj.peserta.map(p => ({
    ...p,
    tglPengajuan: pj.tglPengajuan, mekanisme: pj.mekanisme, tipe: pj.tipe
  })))
  .map((r, i) => ({ ...r, _id: i }));

/* Kolom "No" ikut bisa diurutkan: naik = urutan asli data, turun = dibalik.
   Nomor yang tampil selalu 1, 2, 3, … sesuai posisi baris di layar. */
const AS_KOLOM = [
  { key:"no",        label:"No" },
  { key:"mekanisme", label:"Mekanisme Alih Status Peserta" },
  { key:"nrpBaru",   label:"NRP/NIP Baru" },
  { key:"nrpLama",   label:"NRP/NIP Lama" },
  { key:"nama",      label:"Nama Peserta" },
  { key:"gol",       label:"Pangkat/Golongan" },
  { key:"noDps",     label:"No DPS" },
  { key:"tglDps",    label:"Tanggal DPS" },
  { key:"tglPindah", label:"Tanggal Pindah" }
];

const AS_PAGE_SIZE = 5;
let asPage = 1;
let asSort = { col:null, dir:1 };   /* null = urutan asli data, belum diurutkan */

function asFmtTgl(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

/* Deret halaman dengan elipsis: halaman 1 dan terakhir selalu tampil,
   sisanya jendela di sekitar halaman aktif. */
function asDeretHalaman(totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const sekitar = [asPage - 1, asPage, asPage + 1].filter(p => p > 1 && p < totalPages);
  const nomor = [1, ...sekitar, totalPages];
  const hasil = [];
  nomor.forEach((p, i) => {
    if (i && p - nomor[i - 1] > 1) hasil.push("…");
    hasil.push(p);
  });
  return hasil;
}

function asPaginationHtml(totalPages) {
  const nav = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-as-page="${p}"`}>${label}</button>`;
  return nav(asPage - 1, "‹", asPage <= 1)
    + asDeretHalaman(totalPages).map(p => p === "…"
        ? `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" disabled>…</button>`
        : `<button class="btn ${p === asPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-as-page="${p}">${p}</button>`).join("")
    + nav(asPage + 1, "›", asPage >= totalPages);
}

/* Filter "Peserta" mencocokkan nama, KTA, KPA, maupun NRP/NIP (baru atau lama). */
function asBarisTersaring() {
  const fPeserta   = ($("#as-f-peserta").value || "").trim().toLowerCase();
  const fMekanisme = $("#as-f-mekanisme").value;
  const fPindah    = $("#as-f-tgl-pindah").value;
  const fDari      = $("#as-f-pengajuan-dari").value;
  const fSampai    = $("#as-f-pengajuan-sampai").value;

  return asRows.filter(r =>
    (!fPeserta || [r.nama, r.kta, r.kpa, r.nrpBaru, r.nrpLama].some(v => (v || "").toLowerCase().includes(fPeserta))) &&
    (fMekanisme === "all" || r.mekanisme === fMekanisme) &&
    (!fPindah || r.tglPindah === fPindah) &&
    (!fDari   || r.tglPengajuan >= fDari) &&
    (!fSampai || r.tglPengajuan <= fSampai));
}

function asUrutkan(rows) {
  if (!asSort.col) return rows;
  if (asSort.col === "no") return asSort.dir === 1 ? rows : rows.reverse();
  return rows.sort((a, b) =>
    String(a[asSort.col] || "").localeCompare(String(b[asSort.col] || ""), "id", { numeric: true }) * asSort.dir);
}

function renderAlihStatus() {
  $("#as-thead").innerHTML = AS_KOLOM.map(k => `
    <th class="th-sort" data-as-sort="${k.key}" style="white-space:nowrap">${esc(k.label)}
      <span class="sort-ind">${asSort.col === k.key ? (asSort.dir === 1 ? "▲" : "▼") : "⇅"}</span>
    </th>`).join("") + `<th>Aksi</th>`;

  const rows = asUrutkan(asBarisTersaring());

  const totalPages = Math.max(1, Math.ceil(rows.length / AS_PAGE_SIZE));
  if (asPage > totalPages) asPage = totalPages;
  const start    = (asPage - 1) * AS_PAGE_SIZE;
  const pageRows = rows.slice(start, start + AS_PAGE_SIZE);

  $("#as-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.mekanisme || "—")}</td>
      <td class="t-strong">${esc(r.nrpBaru)}</td>
      <td>${esc(r.nrpLama || "—")}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.gol || "—")}</td>
      <td>${esc(r.noDps || "—")}</td>
      <td>${esc(asFmtTgl(r.tglDps))}</td>
      <td>${esc(asFmtTgl(r.tglPindah))}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-info btn-sm"   data-as-ubah="${r._id}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-as-hapus="${r._id}">⌫ Hapus</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="10"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + AS_PAGE_SIZE, rows.length);
  $("#as-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} data`;
  $("#as-pagination").innerHTML = asPaginationHtml(totalPages);
}

$("#as-cari").onclick = () => {
  const dari = $("#as-f-pengajuan-dari").value, sampai = $("#as-f-pengajuan-sampai").value;
  if (dari && sampai && dari > sampai) {
    toast("Tanggal Pengajuan Dari tidak boleh melewati Tanggal Pengajuan Sampai.", "bad");
    return;
  }
  asPage = 1;
  renderAlihStatus();
};
$("#as-export").onclick = () => toast(`Daftar alih status peserta (${asBarisTersaring().length} data) diekspor ke Excel.`);

/* ------------------------------------------------------------------ hapus */
function asShowHapus(r) {
  $("#modal-title").textContent = "Hapus Alih Status Peserta";
  $("#modal-sub").textContent   = "Tindakan ini tidak dapat dibatalkan.";
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Data alih status atas nama <b>${esc(r.nama)}</b> (No DPS ${esc(r.noDps || "—")}) akan dihapus dari daftar.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="as-hapus-batal">Batal</button>
      <button class="btn btn-danger-solid" id="as-hapus-ya">⌫ Hapus</button>
    </div>`;
  openModal();
  $("#as-hapus-batal").onclick = closeModal;
  $("#as-hapus-ya").onclick = () => {
    asRows = asRows.filter(x => x._id !== r._id);
    renderAlihStatus();
    closeModal();
    toast("Data alih status peserta berhasil dihapus.", "ok");
  };
}

/* ------------------------------------------ Form Alih Status Peserta (tambah/ubah)
   Bukan modal: form tampil sebagai tampilan lain di dalam layar yang sama,
   pola yang dipakai juga oleh Pendaftaran Perorangan (riwayat ↔ wizard).

   Alur tambah bercabang di langkah 1 (Data Pengajuan):
     Perorangan → 2. Input Alih Status Peserta (form satu peserta)
     Kolektif   → 2. Unggah Berkas  →  3. Validasi dan Submit
   Tombol "Ubah" di tabel langsung membuka langkah 2 form perorangan yang sudah
   terisi — walaupun baris itu dulunya masuk lewat unggahan kolektif. */
let asFormStep   = 1;
let asFormEditId = null;   /* null = mode tambah, selain itu = _id yang diubah */

function alihStatusGotoView(view) {
  $("#as-list-view").style.display = view === "list" ? "" : "none";
  $("#as-form-view").style.display = view === "form" ? "" : "none";
  $("#as-crumb").innerHTML = view === "form"
    ? `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pengelolaan Alih Status Peserta</span><span>›</span><b>${esc($("#asf-title").textContent)}</b>`
    : `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><b>Pengelolaan Alih Status Peserta</b>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function asJalurKolektif() { return asFormEditId === null && $("#asf-mekanisme").value === "Kolektif"; }

/* Label langkah mengikuti mekanisme yang sedang dipilih — Perorangan hanya
   punya dua langkah, Kolektif tiga. */
function asLangkah() {
  return asJalurKolektif()
    ? ["Data Pengajuan", "Unggah Berkas", "Validasi dan Submit"]
    : ["Data Pengajuan", "Input Alih Status Peserta"];
}

function asRenderStepper() {
  $("#asf-stepper").innerHTML = asLangkah().map((l, i) => {
    const n = i + 1;
    const kelas = n === asFormStep ? "step active" : n < asFormStep ? "step done" : "step";
    return `<button class="${kelas}" data-asf-step="${n}" ${n > asFormStep ? "disabled" : ""}>${n}. ${esc(l)}</button>`;
  }).join("");
}

function asGotoStep(n) {
  asFormStep = n;
  const kolektif = asJalurKolektif();
  $("#asf-step-1").style.display          = n === 1 ? "" : "none";
  $("#asf-step-perorangan").style.display = n === 2 && !kolektif ? "" : "none";
  $("#asf-step-unggah").style.display     = n === 2 &&  kolektif ? "" : "none";
  $("#asf-step-validasi").style.display   = n === 3 ? "" : "none";
  asRenderStepper();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("#asf-stepper").onclick = e => {
  const b = e.target.closest("[data-asf-step]");
  if (b && !b.disabled) asGotoStep(+b.dataset.asfStep);
};

$("#asf-mekanisme").onchange = () => { asResetUnggah(); asTampilKpa(); asRenderStepper(); };

/* ---------------------------------------------------------- langkah 1
   KPA hanya ada untuk mekanisme Perorangan: peserta dicari dari
   ALIH_STATUS_KPA_LOOKUP, dan begitu "Lanjutkan" ditekan data kepesertaannya
   mengisi form langkah 2. NRP/NIP dan Nama Peserta terkunci; Tanggal Lahir
   s.d. Status Menikah boleh dikoreksi; field lainnya tetap kosong untuk diisi
   petugas. Pola ini sama dengan autofill KPA di Pendaftaran Ulang Klaim KPR (BUM). */
const AS_PENGAJUAN_WAJIB = [
  ["asf-mekanisme", "Pilih Mekanisme Alih Status Peserta"],
  ["asf-tipe",      "Tipe Alih Status Peserta"]
];

/* Kolom langkah 2 yang terisi dari data kepesertaan (NRP/NIP Lama sengaja
   tidak termasuk — selalu dikosongkan). */
const AS_KPA_OTOMATIS = ["nrpBaru", "nama", "tglLahir", "angkatan", "unor",
                         "statusPersonil", "gol", "tmtPangkat", "statusMenikah"];
let asKpaTerisi = null;   /* KPA yang terakhir dipakai mengisi form langkah 2 */

/* KPA wajib hanya saat menambah lewat Perorangan. Mode ubah memakai peserta
   yang sudah tercatat di baris itu, jadi KPA-nya dikunci. */
function asPerluKpa() { return asFormEditId === null && $("#asf-mekanisme").value === "Perorangan"; }

function asTampilKpa() {
  $("#asf-kpa-field").style.display = $("#asf-mekanisme").value === "Perorangan" ? "" : "none";
}

function asCariKpa(kataKunci) {
  const q = kataKunci.trim().toLowerCase();
  return Object.entries(ALIH_STATUS_KPA_LOOKUP)
    .filter(([kpa, p]) => !q || [kpa, p.nama, p.nrpBaru].some(v => v.toLowerCase().includes(q)))
    .slice(0, 8);
}

function asInfoKpa() {
  const p = ALIH_STATUS_KPA_LOOKUP[$("#asf-kpa").value.trim().toUpperCase()];
  $("#asf-kpa-hint").innerHTML = p
    ? `<span class="ok-txt">✓ ${esc(p.nama)} · NRP/NIP ${esc(p.nrpBaru)}</span>`
    : "Ketik KPA, nama, atau NRP/NIP lalu pilih peserta dari daftar.";
}

function asRenderDaftarKpa() {
  const hasil = asCariKpa($("#asf-kpa").value);
  $("#asf-kpa-list").innerHTML = hasil.map(([kpa, p]) => `
    <div class="autocomplete-item" data-kpa="${esc(kpa)}">${esc(kpa)} — ${esc(p.nama)}
      <small>NRP/NIP ${esc(p.nrpBaru)} · ${esc(p.angkatan)}</small>
    </div>`).join("");
  $("#asf-kpa-list").classList.toggle("open", hasil.length > 0);
}

$("#asf-kpa").oninput = () => {
  $("#asf-kpa").closest(".field").classList.remove("err");
  asRenderDaftarKpa();
  asInfoKpa();
};
$("#asf-kpa").onfocus = () => { if (!$("#asf-kpa").readOnly) asRenderDaftarKpa(); };
$("#asf-kpa").onblur  = () => $("#asf-kpa-list").classList.remove("open");
/* mousedown + preventDefault: input tidak kehilangan fokus sebelum item terpilih */
$("#asf-kpa-list").onmousedown = e => {
  const item = e.target.closest(".autocomplete-item");
  if (!item) return;
  e.preventDefault();
  $("#asf-kpa").value = item.dataset.kpa;
  $("#asf-kpa-list").classList.remove("open");
  $("#asf-kpa").closest(".field").classList.remove("err");
  asInfoKpa();
};

/* Mengisi ulang hanya kalau KPA-nya berganti, supaya koreksi petugas di
   langkah 2 tidak tertimpa saat bolak-balik Kembali ⇄ Lanjutkan. */
function asIsiDariKpa(kpa) {
  if (asKpaTerisi === kpa) return;
  const p = ALIH_STATUS_KPA_LOOKUP[kpa];
  AS_FORM_FIELD.filter(([, key]) => AS_KPA_OTOMATIS.includes(key))
    .forEach(([id, key]) => { $("#" + id).value = p[key] || ""; });
  $("#asf-nrp-lama").value = "";
  asKpaTerisi = kpa;
}

function asCekWajib(daftar) {
  const kurang = daftar.filter(([id]) => !$("#" + id).value.trim());
  daftar.forEach(([id]) => $("#" + id).closest(".field").classList.remove("err"));
  kurang.forEach(([id]) => $("#" + id).closest(".field").classList.add("err"));
  if (kurang.length) toast(`${kurang[0][1]} wajib diisi.`, "bad");
  return kurang.length === 0;
}

function asKonteksPengajuan() {
  return {
    mekanisme: $("#asf-mekanisme").value,
    tipe:      $("#asf-tipe").value
  };
}

function asIsiRekapPengajuan() {
  $("#asf-rekap-mekanisme").textContent = $("#asf-mekanisme").value   || "—";
  $("#asf-rekap-tipe").textContent      = $("#asf-tipe").value        || "—";
  $("#asf-rekap-kpa").textContent       = $("#asf-kpa").value.trim() || "—";
}

$("#asf-batal").onclick = () => alihStatusGotoView("list");

$("#asf-lanjut").onclick = () => {
  const wajib = asPerluKpa() ? [...AS_PENGAJUAN_WAJIB, ["asf-kpa", "Cari Peserta"]] : AS_PENGAJUAN_WAJIB;
  if (!asCekWajib(wajib)) return;
  if (asPerluKpa()) {
    const kpa = $("#asf-kpa").value.trim().toUpperCase();
    if (!ALIH_STATUS_KPA_LOOKUP[kpa]) {
      $("#asf-kpa").closest(".field").classList.add("err");
      toast("Peserta tidak ditemukan pada data kepesertaan — pilih peserta dari daftar pencarian.", "bad");
      return;
    }
    $("#asf-kpa").value = kpa;
    asIsiDariKpa(kpa);
  }
  asIsiRekapPengajuan();
  asGotoStep(2);
};

/* ------------------------------------- langkah 2a: form perorangan */
const AS_FORM_FIELD = [
  ["asf-nrp-baru",     "nrpBaru"],     ["asf-nrp-lama",    "nrpLama"],
  ["asf-nama",         "nama"],        ["asf-tgl-lahir",   "tglLahir"],
  ["asf-angkatan",     "angkatan"],    ["asf-unor",        "unor"],
  ["asf-personil",     "statusPersonil"], ["asf-gol",      "gol"],
  ["asf-tmt",          "tmtPangkat"],  ["asf-gaji",        "gajiPokok"],
  ["asf-menikah",      "statusMenikah"], ["asf-satker-lama", "satkerLama"],
  ["asf-satker-baru",  "satkerBaru"],  ["asf-tgl-pindah",  "tglPindah"],
  ["asf-no-skep",      "noSkep"],      ["asf-tgl-skep",    "tglSkep"],
  ["asf-jumlah",       "jumlahDiizinkan"], ["asf-tgl-bayar", "tglBayar"],
  ["asf-no-dps",       "noDps"]
];

/* Field wajib mengikuti tanda (*) di form. */
const AS_FORM_WAJIB = [
  ["asf-nrp-baru",  "NRP/NIP Baru"], ["asf-nama",     "Nama Peserta"],
  ["asf-tgl-lahir", "Tanggal Lahir"],["asf-angkatan", "Angkatan"],
  ["asf-personil",  "Status Personil"], ["asf-tgl-pindah", "Tanggal Pindah"]
];

function asShowForm(r) {
  asFormEditId = r ? r._id : null;
  $("#asf-title").textContent = r ? "Ubah Alih Status Peserta" : "Tambah Alih Status Peserta";
  $("#asf-sub").textContent   = r ? `Mengubah data alih status atas nama ${r.nama}.`
                                  : "Tentukan mekanisme pengajuan lebih dulu, lalu isi atau unggah data pesertanya.";

  $("#asf-mekanisme").value    = r ? r.mekanisme   || "" : "";
  $("#asf-tipe").value         = r ? r.tipe        || "" : "";
  $("#asf-kpa").value          = r ? r.kpa         || "" : "";
  $("#asf-kpa").readOnly       = !!r;
  $("#asf-kpa-list").classList.remove("open");
  asKpaTerisi = r ? r.kpa || null : null;
  asTampilKpa();
  asInfoKpa();
  AS_FORM_FIELD.forEach(([id, key]) => { $("#" + id).value = r && r[key] != null ? r[key] : ""; });
  $("#asf-bukti").value = "";
  $("#asf-bukti-nama").textContent = r && r.buktiBayar ? `Berkas tersimpan: ${r.buktiBayar}` : "Belum ada berkas terunggah.";
  $$("#as-form-view .field").forEach(f => f.classList.remove("err"));
  asResetUnggah();

  if (r) { asIsiRekapPengajuan(); asGotoStep(2); }
  else   { asGotoStep(1); }
  alihStatusGotoView("form");
}

$("#asf-bukti").onchange = () => {
  const f = $("#asf-bukti").files[0];
  $("#asf-bukti-nama").textContent = f ? `Berkas dipilih: ${f.name}` : "Belum ada berkas terunggah.";
};

$("#asf-pero-kembali").onclick = () => asGotoStep(1);

/* No DPS otomatis selalu naik dari angka terbesar yang pernah terbit, jadi
   nomor milik baris yang sudah dihapus tidak pernah dipakai ulang. Nomor yang
   diketik manual di form ikut dicatat supaya nomor otomatis tidak bentrok. */
const asAngkaDps = no => +String(no || "").replace(/\D/g, "") || 0;
let asNoDpsTerakhir = Math.max(0, ...asRows.map(x => asAngkaDps(x.noDps)));

function asNoDps(manual) {
  if (manual) {
    asNoDpsTerakhir = Math.max(asNoDpsTerakhir, asAngkaDps(manual));
    return manual;
  }
  asNoDpsTerakhir += 1;
  return String(asNoDpsTerakhir).padStart(6, "0");
}

$("#asf-simpan").onclick = () => {
  if (!asCekWajib(AS_FORM_WAJIB)) return;

  const p = { ...asKonteksPengajuan() };
  AS_FORM_FIELD.forEach(([id, key]) => { p[key] = $("#" + id).value.trim(); });
  p.nama      = p.nama.toUpperCase();
  p.nrpLama   = p.nrpLama || null;
  p.gajiPokok = +p.gajiPokok.replace(/\D/g, "") || 0;
  p.jumlahDiizinkan = +p.jumlahDiizinkan || 0;
  const berkas = $("#asf-bukti").files[0];

  if (asFormEditId === null) {
    p.buktiBayar = berkas ? berkas.name : null;
    p.kpa = $("#asf-kpa").value.trim().toUpperCase() || null;
    asTambahPeserta([p]);
    toast("Alih status peserta berhasil disimpan.", "ok");
  } else {
    const baris = asRows.find(x => x._id === asFormEditId);
    Object.assign(baris, p, { noDps: asNoDps(p.noDps || baris.noDps) });
    if (berkas) baris.buktiBayar = berkas.name;
    renderAlihStatus();
    alihStatusGotoView("list");
    toast("Data alih status peserta berhasil diperbarui.", "ok");
  }
};

/* Peserta baru masuk paling atas, membawa tanggal pengajuan hari ini. No DPS
   dipakai dari input bila diisi, selain itu diterbitkan otomatis; Tanggal DPS
   selalu terbit otomatis saat data pertama kali disimpan. Daftar diproses dari
   baris terakhir supaya — sama seperti data contoh — baris teratas memegang
   No DPS terbesar dan nomornya menurun ke bawah. */
function asTambahPeserta(daftar) {
  const hariIni = new Date().toISOString().slice(0, 10);
  daftar.slice().reverse().forEach(p => {
    asRows.unshift({
      kta: null, ...p,
      noDps:  asNoDps(p.noDps),
      tglDps: hariIni,
      tglPengajuan: hariIni,
      _id: asRows.length ? Math.max(...asRows.map(x => x._id)) + 1 : 0
    });
  });
  asPage = 1;
  renderAlihStatus();
  alihStatusGotoView("list");
}

/* ------------------------------- langkah 2b & 3: unggah kolektif */
function asResetUnggah() {
  $("#asf-dropzone").classList.remove("has-file");
  $("#asf-file-title").textContent = "Tarik file ke sini atau klik untuk memilih";
  $("#asf-file-sub").textContent   = "Format .xlsx, maksimal 5 MB";
  $("#asf-btn-validasi").disabled  = true;
}

function isiPilihanGolAlihStatus() {
  $("#asf-gol").innerHTML = `<option value="">— Silahkan Pilih Pangkat —</option>`
    + ALIH_STATUS_GOL.map(g => `<option>${esc(g)}</option>`).join("");
}

function asSetTemplate() {
  $("#asf-template-title").textContent = DATA_ALIH_STATUS_KOLEKTIF.templateNama;
  const tombol = $("#asf-btn-template");
  tombol.href = encodeURIComponent(DATA_ALIH_STATUS_KOLEKTIF.templateFile);
  tombol.setAttribute("download", DATA_ALIH_STATUS_KOLEKTIF.templateFile);
}
asSetTemplate();

$("#asf-btn-template").onclick = () => toast(`${DATA_ALIH_STATUS_KOLEKTIF.templateNama} diunduh.`);

$("#asf-dropzone").onclick = () => {
  $("#asf-dropzone").classList.add("has-file");
  $("#asf-file-title").textContent = DATA_ALIH_STATUS_KOLEKTIF.namaBerkas;
  $("#asf-file-sub").textContent   = `${DATA_ALIH_STATUS_KOLEKTIF.rows.length} baris terbaca — siap divalidasi`;
  $("#asf-btn-validasi").disabled  = false;
};

$("#asf-unggah-kembali").onclick = () => asGotoStep(1);

$("#asf-btn-validasi").onclick = () => {
  const data  = DATA_ALIH_STATUS_KOLEKTIF;
  const total = data.rows.length;
  const valid          = data.rows.filter(r => r.status === "valid").length;
  const tanpaPerubahan = data.rows.filter(r => r.status === "tanpa-perubahan").length;
  const ditolak        = data.rows.filter(r => r.status === "ditolak").length;

  $("#asf-metrics").innerHTML = `
    <div class="metric">
      <div class="metric-lbl">TOTAL BARIS</div>
      <div class="metric-val navy">${total}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">VALID</div>
      <div class="metric-val ok">${valid}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">TANPA PERUBAHAN</div>
      <div class="metric-val">${tanpaPerubahan}</div>
    </div>
    <div class="metric">
      <div class="metric-lbl">DITOLAK</div>
      <div class="metric-val bad">${ditolak}</div>
    </div>`;

  $("#asf-alert-warn").style.display = valid === 0 ? "" : "none";

  const rowsDitolak = data.rows.filter(r => r.status === "ditolak");
  if (rowsDitolak.length) {
    $("#asf-error-head").innerHTML =
      `<th>Baris</th>` + data.kolomError.map(k => `<th>${esc(k)}</th>`).join("") + `<th>Alasan Ditolak</th>`;
    $("#asf-error-body").innerHTML = rowsDitolak.map(r => `
      <tr>
        <td>${data.rows.indexOf(r) + 1}</td>
        ${r.nilai.slice(0, data.kolomError.length).map(v => `<td>${esc(v)}</td>`).join("")}
        <td class="bad-txt">${r.alasan.map(a => `• ${esc(a)}`).join("<br>")}</td>
      </tr>`).join("");
    $("#asf-error-body").closest(".tbl-wrap").style.display = "";
    $("#asf-error-empty").style.display = "none";
  } else {
    $("#asf-error-body").innerHTML = "";
    $("#asf-error-body").closest(".tbl-wrap").style.display = "none";
    $("#asf-error-empty").style.display = "";
  }

  $("#asf-submit").disabled = valid === 0;
  asGotoStep(3);
  toast(`Berkas tervalidasi. ${valid} dari ${total} baris siap disubmit.`, valid ? "ok" : "bad");
};

$("#asf-validasi-kembali").onclick = () => asGotoStep(2);
$("#asf-export-validasi").onclick  = () => toast("Rekap hasil validasi diekspor ke Excel.");

/* Baris valid dari berkas kolektif masuk ke daftar sebagai peserta-peserta
   baru. Kolom yang tidak ada di berkas contoh dibiarkan kosong. */
$("#asf-submit").onclick = () => {
  if ($("#asf-submit").disabled) return;
  const konteks = asKonteksPengajuan();
  const peserta = DATA_ALIH_STATUS_KOLEKTIF.rows
    .filter(r => r.status === "valid")
    .map(r => {
      const [nrpBaru, nama, satkerBaru, tglPindah] = r.nilai;
      return { ...konteks, nrpBaru, nrpLama:null, nama, gol:"", satkerBaru, tglPindah, buktiBayar:null };
    });
  asTambahPeserta(peserta);
  toast(`${peserta.length} baris alih status kolektif berhasil disubmit.`, "ok");
};

$("#as-tambah").onclick = () => asShowForm(null);

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-as-page]");
  if (bPage) { asPage = +bPage.dataset.asPage; renderAlihStatus(); return; }

  const th = e.target.closest("[data-as-sort]");
  if (th) {
    const col = th.dataset.asSort;
    asSort = { col, dir: asSort.col === col ? -asSort.dir : 1 };
    asPage = 1;
    renderAlihStatus();
    return;
  }

  const bUbah = e.target.closest("[data-as-ubah]");
  if (bUbah) { asShowForm(asRows.find(x => x._id === +bUbah.dataset.asUbah)); return; }

  const bHapus = e.target.closest("[data-as-hapus]");
  if (bHapus) { asShowHapus(asRows.find(x => x._id === +bHapus.dataset.asHapus)); }
});

/* ============================================== NOTIFIKASI DI NAVBAR (LONCENG)
   Ringkasan 5 notifikasi teratas; sumber datanya sama dengan panel Notifikasi
   di Home supaya jumlahnya tidak pernah berbeda antar layar. */
function renderTopNotif() {
  const list = notifikasiUntukRole();
  const n = list.length;
  const badge = $("#top-bell-count");
  badge.textContent = n > 9 ? "9+" : n;
  badge.hidden = n === 0;
  $("#top-bell").setAttribute("aria-label", `Notifikasi (${n} tugas)`);
  $("#top-notif-count").textContent = `${n} tugas`;
  $("#top-notif-list").innerHTML = list.slice(0, 5).map(x => `
    <button class="notif-item" type="button" data-notif-go="${esc(x.go || "home")}" ${x.ruKpa ? `data-notif-ru-kpa="${esc(x.ruKpa)}"` : ""}>
      <div class="notif-item-top">
        <span class="notif-item-judul">${esc(x.judul)}</span>
        <span class="pill ${HOME_SEVERITY_PILL[x.tingkat] || "pill-info"}" style="flex-shrink:0">${esc(x.tingkat)}</span>
      </div>
      ${x.detail
        ? `<div class="notif-item-meta">${esc(x.detail)}</div><div class="notif-item-meta">${esc(x.tanggal)}</div>`
        : `<div class="notif-item-meta">${esc(x.id)} · ${esc(x.lokasi)}</div><div class="notif-item-meta">${esc(x.modul)} · ${esc(x.tanggal)}</div>`}
    </button>`).join("")
    || `<div class="empty" style="padding:18px 14px">Tidak ada notifikasi.</div>`;
}

function toggleTopNotif(buka) {
  const pop = $("#top-notif");
  const tampil = buka === undefined ? pop.hidden : buka;
  pop.hidden = !tampil;
  $("#top-bell").classList.toggle("open", tampil);
  $("#top-bell").setAttribute("aria-expanded", String(tampil));
}

$("#top-bell").onclick = (e) => { e.stopPropagation(); toggleTopNotif(); };
$("#top-notif").onclick = (e) => {
  e.stopPropagation();
  const item = e.target.closest(".notif-item");
  if (!item) return;
  toggleTopNotif(false);
  go(item.dataset.notifGo || "home");
  if (item.dataset.notifRuKpa) sorotBarisRequestUmum(item.dataset.notifRuKpa);
};
$("#top-notif-all").onclick = () => { toggleTopNotif(false); go("home"); };
document.addEventListener("click", () => toggleTopNotif(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleTopNotif(false); });

/* ============================================ PENGELOLAAN DATA PESERTA */
const DP_PAGE_SIZE = 10;
let dpPage = 1;

/* Satu baris kriteria = { tipe, op, nilai }. Tombol "+ Filter" menambah baris
   baru; semua baris digabung dengan DAN. Indeks di array dipakai sebagai
   data-attribute supaya nilai bisa dibaca balik dari DOM sebelum di-render
   ulang (menambah/menghapus baris tidak boleh menghapus isian yang lain). */
let dpKriteria = [{ tipe:0, op:0, nilai:"" }];
let dpFilter   = { alih:"Semua", status:"AKTIF", valid:"semua" };

function isiPilihanDataPeserta() {
  const opsi = (arr, dipilih) => arr
    .map(v => `<option${v === dipilih ? " selected" : ""}>${esc(v)}</option>`).join("");
  $("#dp-f-alih").innerHTML   = opsi(PESERTA_KELOLA_ALIH_STATUS, "Semua");
  $("#dp-f-status").innerHTML = opsi(PESERTA_KELOLA_STATUS, "AKTIF");
  $("#dp-f-valid").innerHTML  = opsi(PESERTA_KELOLA_VALID, "semua");
  renderKriteriaDataPeserta();
}

/* Simpan isian baris kriteria yang sedang tampil ke dpKriteria. */
function dpBacaKriteria() {
  $$("[data-dp-baris]").forEach(baris => {
    const i = +baris.dataset.dpBaris;
    dpKriteria[i] = {
      tipe:  +baris.querySelector("[data-dp-k-tipe]").value,
      op:    +baris.querySelector("[data-dp-k-op]").value,
      nilai: baris.querySelector("[data-dp-k-nilai]").value.trim()
    };
  });
}

function renderKriteriaDataPeserta() {
  const optTipe = dipilih => PESERTA_KELOLA_TIPE_CARI
    .map((t, i) => `<option value="${i}"${i === dipilih ? " selected" : ""}>${esc(t.label)}</option>`).join("");
  const optOp = dipilih => PESERTA_KELOLA_OPERATOR
    .map((t, i) => `<option value="${i}"${i === dipilih ? " selected" : ""}>${esc(t.label)}</option>`).join("");

  $("#dp-kriteria").innerHTML = dpKriteria.map((k, i) => {
    const terakhir = i === dpKriteria.length - 1;
    const tombol = terakhir
      ? `<button class="btn btn-ghost" id="dp-tambah-filter">+ Filter</button>`
      : `<button class="btn btn-danger" data-dp-hapus="${i}" title="Hapus kriteria ini">⌫</button>`;
    return `
      <div data-dp-baris="${i}" style="display:grid;grid-template-columns:1.5fr 1.1fr 1.8fr auto;gap:10px 20px;align-items:flex-end;margin-bottom:16px">
        <div class="field" style="margin-bottom:0">
          <label class="fl caps">Tipe Pencarian</label>
          <select class="inp" data-dp-k-tipe="${i}">${optTipe(k.tipe)}</select>
        </div>
        <div class="field" style="margin-bottom:0">
          <label class="fl caps">Tipe</label>
          <select class="inp" data-dp-k-op="${i}">${optOp(k.op)}</select>
        </div>
        <div class="field" style="margin-bottom:0">
          <label class="fl caps">Nilai Pencarian</label>
          <input class="inp" data-dp-k-nilai="${i}" value="${esc(k.nilai)}" placeholder="Masukkan kata kunci pencarian...">
        </div>
        <div>${tombol}</div>
      </div>`;
  }).join("");
}

/* "dd-mm-yyyy" -> angka yyyymmdd supaya bisa dibandingkan besar/kecil.
   Mengembalikan null kalau teksnya bukan tanggal berformat itu. */
function dpKunciTanggal(teks) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec((teks || "").trim());
  return m ? +(m[3] + m[2] + m[1]) : null;
}

/* Bandingkan satu sel dengan satu baris kriteria. */
function dpCocokKriteria(p, k) {
  const nilai = (k.nilai || "").trim();
  if (!nilai) return true;
  const field = PESERTA_KELOLA_TIPE_CARI[k.tipe];
  const oper  = PESERTA_KELOLA_OPERATOR[k.op];
  const sel   = String(p[field.key] ?? "");

  if (oper.op === "serupa") return sel.toLowerCase().includes(nilai.toLowerCase());

  let kiri, kanan;
  if (oper.tanggal) {
    kiri  = dpKunciTanggal(sel);
    kanan = dpKunciTanggal(nilai);
    if (kiri === null || kanan === null) return false;   // salah satu bukan tanggal
  } else if (sel !== "" && nilai !== "" && !isNaN(sel) && !isNaN(nilai)) {
    kiri  = +sel;
    kanan = +nilai;
  } else {
    kiri  = sel.toLowerCase();
    kanan = nilai.toLowerCase();
  }

  if (oper.op === "eq")  return kiri === kanan;
  if (oper.op === "gt")  return kiri >   kanan;
  if (oper.op === "lt")  return kiri <   kanan;
  if (oper.op === "gte") return kiri >=  kanan;
  if (oper.op === "lte") return kiri <=  kanan;
  return true;
}

function dpHasil() {
  return DATA_PESERTA_KELOLA.filter(p =>
    dpKriteria.every(k => dpCocokKriteria(p, k)) &&
    (dpFilter.alih   === "Semua"      || p.alihStatus    === dpFilter.alih) &&
    (dpFilter.status === "SEMUA DATA" || p.statusPeserta === dpFilter.status) &&
    (dpFilter.valid  === "semua"      || p.statusValid   === dpFilter.valid));
}

function dpPaginationHtml(totalPages) {
  const navBtn = (p, label, disabled) =>
    `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" data-dp-page="${p}"${disabled ? " disabled" : ""}>${label}</button>`;
  let html = navBtn(dpPage - 1, "‹", dpPage <= 1);
  for (let p = 1; p <= totalPages; p++) {
    html += `<button class="btn ${p === dpPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-dp-page="${p}">${p}</button>`;
  }
  html += navBtn(dpPage + 1, "›", dpPage >= totalPages);
  return html;
}

function renderDataPeserta() {
  const rows       = dpHasil();
  const totalPages = Math.max(1, Math.ceil(rows.length / DP_PAGE_SIZE));
  if (dpPage > totalPages) dpPage = totalPages;
  const start    = (dpPage - 1) * DP_PAGE_SIZE;
  const pageRows = rows.slice(start, start + DP_PAGE_SIZE);

  $("#dp-body").innerHTML = pageRows.length ? pageRows.map((p, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(p.nrp)}</td>
      <td>${esc(p.nopens)}</td>
      <td>${esc(p.ktpa)}</td>
      <td><button class="t-name" data-dp-detail="${esc(p.migrasiId)}">${esc(p.nama)}</button></td>
      <td>${esc(p.tglLahir)}</td>
      <td>${esc(p.tmt)}</td>
      <td>${esc(p.noSkep)}</td>
      <td>${esc(p.tglSkep)}</td>
      <td>${esc(p.pangkatAwal)}</td>
      <td>${esc(p.kesatuan)}</td>
      <td>${esc(p.vip)}</td>
      <td><button class="btn btn-info btn-sm" data-dp-ubah="${esc(p.migrasiId)}">✎ Ubah</button></td>
    </tr>`).join("")
    : `<tr><td colspan="13"><div class="empty"><h4>Data peserta tidak ditemukan</h4><p>Coba ubah kriteria pencarian atau filter status.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + DP_PAGE_SIZE, rows.length);
  $("#dp-count").textContent   = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} peserta`;
  $("#dp-pagination").innerHTML = dpPaginationHtml(totalPages);
}

function dpCari() {
  dpBacaKriteria();
  dpFilter = {
    alih:   $("#dp-f-alih").value,
    status: $("#dp-f-status").value,
    valid:  $("#dp-f-valid").value
  };
  dpPage = 1;
  renderDataPeserta();
}

/* ---------------------------------------------------- Detail Data Peserta */
let dpPesertaAktif = null;
let dpTabAktif     = "profil";

/* "dd-mm-yyyy" → "26 Februari 1965". Nilai "-" dibiarkan apa adanya. */
function dpTglPanjang(teks) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec((teks || "").trim());
  return m ? `${+m[1]} ${BULAN_ID[+m[2] - 1]} ${m[3]}` : (teks || "-");
}

/* Kolom "Angkatan" di ringkasan ditulis "POLRI / Prajurit". Golongan
   personilnya diturunkan dari angkatan + status peserta supaya tidak perlu
   disimpan dua kali di data.js. */
function dpPersonil(p) {
  if (p.angkatan === "KEMHAN")     return "ASN";
  if (p.statusPeserta === "PENSIUN") return "Pensiunan";
  return "Prajurit";
}

function dpBukaDetail(migrasiId, asal) {
  const p = DATA_PESERTA_KELOLA.find(x => x.migrasiId === migrasiId);
  if (!p) return;
  dpPesertaAktif = p;
  dpTabAktif     = "profil";
  dapemCari      = "";
  dapemPager.hal = 1;
  premiPager.hal = 1;
  dpAsalDetail   = asal || "data-peserta";
  $("#dpd-crumb-asal").textContent = dpAsalDetail === "spp-bersih"
    ? "Daftar Nominatif Pemulihan Data Peserta" : "List Peserta";
  renderDetailPeserta();
  go("data-peserta-detail");
}

function renderDetailPeserta() {
  const p = dpPesertaAktif;
  if (!p) return;

  $("#dpd-nama").textContent  = p.nama;
  $("#dpd-crumb").textContent = p.nama;

  const baris = (label, nilai) => `
    <tr>
      <td style="width:230px"><label class="fl" style="margin:0">${esc(label)}</label></td>
      <td class="t-strong">${esc(nilai)}</td>
    </tr>`;
  $("#dpd-ringkas").innerHTML =
    baris("Nomor Unik",     p.migrasiId) +
    baris("Nopens",         p.nopens) +
    baris("NRP",            p.nrp) +
    baris("Nama",           p.nama) +
    baris("Angkatan",       `${p.angkatan} / ${dpPersonil(p)}`) +
    baris("Tanggal Lahir",  dpTglPanjang(p.tglLahir)) +
    baris("Pangkat Akhir",  p.pangkatAkhir) +
    baris("Status Pensiun", p.statusPeserta === "PENSIUN" ? "SUDAH PENSIUN" : "BELUM PENSIUN");

  $("#dpd-tabs").innerHTML = PESERTA_KELOLA_TAB.map(t =>
    `<button class="tab${t.key === dpTabAktif ? " active" : ""}" data-dpd-tab="${esc(t.key)}">${esc(t.label)}</button>`).join("");

  renderPanelDetailPeserta();
}

/* Tabelnya 19 kolom (18 kolom data + Aksi), jadi memakai wide-table dengan kolom Nama Penerima
   menempel di kiri supaya tetap terbaca saat digeser mendatar. */
function renderTabHakPeserta() {
  const rows = dpPesertaAktif.hakProduk || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Hak / Produk</h3>
      <div class="page-sub" style="margin:0 0 14px">Pembayaran hak dan produk peserta beserta jejak pembukuannya di Axapta.</div>
      <div class="tbl-wrap">
        <table class="wide-table" style="min-width:2320px">
          <thead><tr>
            <th class="stick-l">Nama Penerima</th><th>Hubungan Keluarga</th><th>Produk</th><th>Tanggal Kejadian</th>
            <th>Bruto</th><th>Potongan</th><th>Potongan Pajak</th><th>Netto</th>
            <th>Cabang Mitra</th><th>Mitra Bayar</th><th>Nomor SP</th><th>Kode Bayar</th>
            <th>Nomor DPS</th><th>Tanggal DPS</th><th>Status Axapta</th><th>Tanggal Axapta</th>
            <th>ID Axapta</th><th>User Axapta</th><th class="stick-r">Aksi</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td class="stick-l"><button class="t-name" data-dpd-hak-detail="${i}">${esc(r.namaPenerima)}</button></td>
              <td>${esc(r.hubungan)}</td>
              <td><button class="t-name" data-dpd-hak-detail="${i}">${esc(r.produk)}</button></td>
              <td>${esc(r.tglKejadian)}</td>
              <td>${esc(r.bruto.toLocaleString("id-ID"))}</td>
              <td>${esc(r.potongan.toLocaleString("id-ID"))}</td>
              <td>${esc(r.potonganPajak.toLocaleString("id-ID"))}</td>
              <td class="t-strong">${esc(r.netto.toLocaleString("id-ID"))}</td>
              <td>${esc(r.cabangMitra)}</td>
              <td>${esc(r.mitraBayar)}</td>
              <td>${esc(r.nomorSP)}</td>
              <td>${esc(r.kodeBayar)}</td>
              <td>${esc(r.nomorDPS)}</td>
              <td>${esc(r.tglDPS)}</td>
              <td>${esc(r.statusAxapta)}</td>
              <td>${esc(r.tglAxapta)}</td>
              <td>${esc(r.idAxapta)}</td>
              <td>${esc(r.userAxapta)}</td>
              <td class="stick-r"><button class="btn btn-ghost btn-sm" data-dpd-pindah-hak="${i}" style="white-space:nowrap">↪ Pindahkan</button></td>
            </tr>`).join("")
            : `<tr><td colspan="19"><div class="empty"><h4>Belum ada transaksi</h4><p>Peserta ini belum punya pembayaran hak atau produk.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

function dpPillStatusHutang(status) {
  if (status === "Lunas")     return "pill-ok";
  if (status === "Take Over") return "pill-warn";
  return "pill-info";
}

/* Tab Piutang: dua section (Piutang dan Piutang Mitra), masing-masing kartunya sendiri. */
function renderTabHutangPeserta() {
  const hutang = dpPesertaAktif.hutang      || [];
  const mitra  = dpPesertaAktif.hutangMitra || [];

  /* TMT Awal Kredit dan Nomor Piutang membuka halaman Sejarah Hutang Selama Ini. */
  const barisHutang = hutang.length ? hutang.map((h, i) => `
    <tr>
      <td><button class="t-name" data-dpd-hutang="${i}">${esc(h.tmt)}</button></td>
      <td><button class="t-name" data-dpd-hutang="${i}">${esc(h.noPiutang)}</button></td>
      <td>${esc(h.jenis)}</td>
      <td>${esc(rp(h.jumlah))}</td>
      <td>${esc(rp(h.sudahBayar))}</td>
      <td class="t-strong">${esc(rp(h.sisa))}</td>
      <td class="stick-r"><button class="btn btn-ghost btn-sm" data-dpd-pindah-piutang="${i}" style="white-space:nowrap">↪ Pindahkan</button></td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada piutang</h4><p>Peserta ini tidak punya piutang kepada ASABRI.</p></div></td></tr>`;

  const barisMitra = mitra.length ? mitra.map((m, i) => `
    <tr>
      <td class="t-strong">${esc(m.mitraBayar)}</td>
      <td>${esc(m.tglPengajuan)}</td>
      <td>${esc(m.awalKredit)}</td>
      <td>${esc(m.akhirKredit)}</td>
      <td>${esc(rp(m.plafon))}</td>
      <td>${esc(m.noRekTab)}</td>
      <td>${esc(m.noRekKredit)}</td>
      <td>${esc(m.noPinjaman)}</td>
      <td><span class="pill ${dpPillStatusHutang(m.status)}">${esc(m.status)}</span></td>
      <td>${esc(m.tarif)}</td>
      <td class="stick-r"><button class="btn btn-ghost btn-sm" data-dpd-pindah-mitra="${i}" style="white-space:nowrap">↪ Pindahkan</button></td>
    </tr>`).join("")
    : `<tr><td colspan="11"><div class="empty"><h4>Tidak ada piutang mitra</h4><p>Peserta ini tidak punya pinjaman pada bank/mitra penyalur.</p></div></td></tr>`;

  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Piutang</h3>
      <div class="page-sub" style="margin:0 0 14px">Piutang peserta kepada ASABRI beserta sisa angsurannya.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>TMT Awal Kredit</th><th>Nomor Piutang</th><th>Jenis Piutang</th>
            <th>Jumlah</th><th>Jumlah Sudah Bayar</th><th>Jumlah Sisa Piutang</th><th class="stick-r">Aksi</th>
          </tr></thead>
          <tbody>${barisHutang}</tbody>
          ${hutang.length ? `<tfoot><tr>
            <td colspan="3" style="text-align:right">Total Hutang</td>
            <td>${esc(rp(hutang.reduce((s, h) => s + h.jumlah, 0)))}</td>
            <td>${esc(rp(hutang.reduce((s, h) => s + h.sudahBayar, 0)))}</td>
            <td>${esc(rp(hutang.reduce((s, h) => s + h.sisa, 0)))}</td>
            <td class="stick-r"></td>
          </tr></tfoot>` : ""}
        </table>
      </div>
    </div>

    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Piutang Mitra</h3>
      <div class="page-sub" style="margin:0 0 14px">Pinjaman peserta pada bank atau mitra penyalur.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>Mitra Bayar</th><th>Tgl Pengajuan</th><th>Awal Kredit</th><th>Akhir Kredit</th>
            <th>Plafon</th><th>Nomor Rekening Tab</th><th>Nomor Rekening Kredit</th>
            <th>Nomor Pinjaman Kredit</th><th>Status</th><th>Tarif</th><th class="stick-r">Aksi</th>
          </tr></thead>
          <tbody>${barisMitra}</tbody>
        </table>
      </div>
    </div>`;

  $$("[data-dpd-pindah-piutang]").forEach(b => { b.onclick = () => dpPindahPiutang(+b.dataset.dpdPindahPiutang); });
  $$("[data-dpd-pindah-mitra]").forEach(b => { b.onclick = () => dpPindahPiutangMitra(+b.dataset.dpdPindahMitra); });
}

/* Pindahkan piutang ke KPA lain, lewat pop up KPA yang sama dengan tab Keluarga
   dan Hak/Produk (dpModalPindahKpa). Datanya dipindah utuh — nomor, nominal,
   sisa, termasuk riwayat transaksinya di halaman Sejarah Hutang; yang berpindah
   hanya KPA tempat piutang itu tercatat. */
function dpPindahPiutang(idx) {
  const piutang = dpPesertaAktif.hutang[idx];
  dpModalPindahKpa({
    judul: "Pindahkan Piutang",
    sub:   `${piutang.noPiutang} · ${piutang.jenis} — saat ini di KPA ${dpPesertaAktif.ktpa}`,
    pindah: (sumber, tujuan) => {
      sumber.hutang.splice(idx, 1);
      tujuan.hutang = (tujuan.hutang || []).concat(piutang);
      renderTabHutangPeserta();
      toast(`Piutang ${piutang.noPiutang} dipindahkan ke KPA ${tujuan.ktpa} (${tujuan.nama}).`, "ok");
    }
  });
}

function dpPindahPiutangMitra(idx) {
  const kredit = dpPesertaAktif.hutangMitra[idx];
  dpModalPindahKpa({
    judul: "Pindahkan Piutang Mitra",
    sub:   `${kredit.noPinjaman} · ${kredit.mitraBayar} — saat ini di KPA ${dpPesertaAktif.ktpa}`,
    pindah: (sumber, tujuan) => {
      sumber.hutangMitra.splice(idx, 1);
      tujuan.hutangMitra = (tujuan.hutangMitra || []).concat(kredit);
      renderTabHutangPeserta();
      toast(`Piutang mitra ${kredit.noPinjaman} dipindahkan ke KPA ${tujuan.ktpa} (${tujuan.nama}).`, "ok");
    }
  });
}

/* Tabelnya 22 kolom, jadi memakai wide-table: kolom No menempel di kiri dan
   kolom Aksi di kanan supaya tetap terlihat saat digeser mendatar. */
const DPD_KELUARGA_KOLOM = [
  "No", "Tgl Entry", "Nopens", "Penspok", "Nama", "Hubungan Keluarga", "Tempat Lahir", "Tgl Lahir",
  "Tgl Menikah", "Tgl Meninggal", "Tgl Mulai Kuliah", "Tgl Selesai Kuliah",
  "Tgl Mulai Kerja", "Tgl Selesai Kerja", "Pekerjaan",
  "Tgl Berhenti di Tunjang", "Tgl di Tunjang Kembali",
  "Nama Rekening", "Nomor Rekening", "Mitra Bayar", "Cabang Mitra Bayar",
  "Nomor Identitas", "Aksi"
];

/* Nama field per baris keluarga — dipakai saat menambah anggota baru lewat
   form Edit Keluarga, supaya semua kolom terisi "-" dan tidak ada sel kosong. */
const DPD_KELUARGA_FIELD = [
  "tglEntry", "nopens", "nama", "hubungan", "tempatLahir", "tglLahir",
  "tglMenikah", "tglMeninggal", "tglMulaiKuliah", "tglSelesaiKuliah",
  "tglMulaiKerja", "tglSelesaiKerja", "pekerjaan",
  "tglBerhentiTunjang", "tglTunjangKembali",
  "namaRekening", "nomorRekening", "mitraBayar", "cabangMitraBayar",
  "nomorIdentitas"
];

function renderTabKeluargaPeserta() {
  const rows = dpPesertaAktif.keluarga || [];
  const thead = DPD_KELUARGA_KOLOM.map((k, i) => {
    const stick = i === 0 ? " class=\"stick-l\"" : (i === DPD_KELUARGA_KOLOM.length - 1 ? " class=\"stick-r\"" : "");
    return `<th${stick}>${esc(k)}</th>`;
  }).join("");

  $("#dpd-panel").innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 class="section-title" style="margin-bottom:6px">Keluarga</h3>
          <div class="page-sub" style="margin:0">Pasangan dan anak yang terdaftar sebagai ahli waris peserta.</div>
        </div>
        <button class="btn btn-primary" id="dpd-keluarga-edit">✎ Edit Keluarga</button>
      </div>
      <div class="tbl-wrap">
        <table class="wide-table">
          <thead><tr>${thead}</tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td class="stick-l">${i + 1}</td>
              <td>${esc(r.tglEntry)}</td>
              <td>${esc(r.nopens)}</td>
              <td>${r.penspok ? esc(r.penspok.toLocaleString("id-ID")) : "-"}</td>
              <td class="t-strong">${esc(r.nama)}</td>
              <td>${esc(r.hubungan)}</td>
              <td>${esc(r.tempatLahir)}</td>
              <td>${esc(r.tglLahir)}</td>
              <td>${esc(r.tglMenikah)}</td>
              <td>${esc(r.tglMeninggal)}</td>
              <td>${esc(r.tglMulaiKuliah)}</td>
              <td>${esc(r.tglSelesaiKuliah)}</td>
              <td>${esc(r.tglMulaiKerja)}</td>
              <td>${esc(r.tglSelesaiKerja)}</td>
              <td>${esc(r.pekerjaan)}</td>
              <td>${esc(r.tglBerhentiTunjang)}</td>
              <td>${esc(r.tglTunjangKembali)}</td>
              <td>${esc(r.namaRekening)}</td>
              <td>${esc(r.nomorRekening)}</td>
              <td>${esc(r.mitraBayar)}</td>
              <td>${esc(r.cabangMitraBayar)}</td>
              <td>${esc(r.nomorIdentitas)}</td>
              <td class="stick-r"><div style="display:flex;gap:6px">
                <button class="btn btn-info btn-sm" data-dpd-keluarga="${i}">✎ Ubah</button>
                <button class="btn btn-ghost btn-sm" data-dpd-pindah="${i}" style="white-space:nowrap">↪ Pindahkan</button>
              </div></td>
            </tr>`).join("")
            : `<tr><td colspan="${DPD_KELUARGA_KOLOM.length}"><div class="empty"><h4>Data Keluarga Kosong</h4><p>Belum ada anggota keluarga yang terdaftar untuk peserta ini.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  $("#dpd-keluarga-edit").onclick = () => dpFormKeluarga(null);
  $$("[data-dpd-keluarga]").forEach(b => {
    b.onclick = () => dpFormKeluarga(+b.dataset.dpdKeluarga);
  });
}

/* ------------------------------------------- Form Data Keluarga (layar) */
/* Indeks baris keluarga yang sedang diubah; null berarti menambah anggota
   baru. Baris input rekening ditahan di dkfRekening supaya isian tidak hilang
   saat baris ditambah atau dihapus. */
let dkfIdx      = null;
let dkfRekening = [];
/* Form ini dibuka dari tab Keluarga di layar Detail ("detail") atau dari
   section Data Keluarga di form Ubah Data Peserta ("ubah"). */
let dkfAsal     = "detail";

/* Hubungan di data contoh ditulis "ANAK KE-1", "ANAK KE-2", dst; dropdown
   hanya mengenal "ANAK". Yang tidak ada padanannya di daftar (misalnya SUAMI)
   dibiarkan kosong supaya tidak terlihat seolah-olah sudah terisi benar. */
function dpHubunganTerpilih(hubungan) {
  const h = (hubungan || "").replace(/ KE-\d+$/, "");
  return KELUARGA_HUBUNGAN.includes(h) ? h : "";
}

/* ------------------------------------------ Pindahkan ke KPA lain
   Dipakai dua tab di layar Detail: Keluarga (pindah satu anggota keluarga) dan
   Hak/Produk (pindah satu transaksi hak/produk). Keduanya berbagi pop up yang
   sama — satu field KPA tujuan beserta pemeriksaannya — dan hanya berbeda di
   apa yang dipindahkan, yang diserahkan lewat `pindah(sumber, tujuan)`. */
function dpCariPesertaKpa(kpa) {
  const k = (kpa || "").trim().toUpperCase();
  return k ? DATA_PESERTA_KELOLA.find(p => (p.ktpa || "").toUpperCase() === k) : null;
}

function dpModalPindahKpa({ judul, sub, pindah }) {
  const sumber = dpPesertaAktif;
  /* KPA contoh untuk uji coba: pasangan peserta demo di data.js (blok 22d-1). */
  const contoh = sumber.ktpa === DEMO_PINDAH_KELUARGA.tujuan
    ? DEMO_PINDAH_KELUARGA.sumber : DEMO_PINDAH_KELUARGA.tujuan;

  $("#modal-title").textContent = judul;
  $("#modal-sub").textContent   = sub;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl" for="dpd-pindah-kpa">KPA <span class="req">*</span></label>
      <input class="inp" id="dpd-pindah-kpa" placeholder="Masukkan KPA tujuan" autocomplete="off">
      <div class="err-msg" id="dpd-pindah-err" hidden></div>
      <div class="hint" id="dpd-pindah-tujuan"></div>
      <div class="hint">Untuk uji coba, KPA tujuan: ${esc(contoh)}</div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="dpd-pindah-tutup">Tutup</button>
      <button class="btn btn-primary" id="dpd-pindah-ok">↪ Pindahkan</button>
    </div>`;
  openModal();
  $("#dpd-pindah-kpa").focus();

  /* Pesan error baru muncul saat mengetik kalau KPA sudah lengkap (8 karakter),
     supaya tidak berkedip di tengah pengetikan; saat tombol ditekan selalu muncul. */
  const periksa = paksa => {
    const kpa    = $("#dpd-pindah-kpa").value.trim();
    const tujuan = dpCariPesertaKpa(kpa);
    const pesan  = !kpa              ? "KPA tujuan wajib diisi."
                 : tujuan === sumber ? "KPA tujuan sama dengan KPA peserta ini."
                 : !tujuan           ? "KPA tidak ditemukan di List Peserta."
                 : "";
    const tampil = !!pesan && (paksa || kpa.length >= 8);
    $("#dpd-pindah-err").hidden      = !tampil;
    $("#dpd-pindah-err").textContent = tampil ? pesan : "";
    $("#dpd-pindah-kpa").closest(".field").classList.toggle("err", tampil);
    $("#dpd-pindah-tujuan").textContent = pesan ? ""
      : `Tujuan: ${tujuan.nama} · NRP/NIP ${tujuan.nrp} · ${tujuan.kesatuan}`;
    return pesan ? null : tujuan;
  };

  $("#dpd-pindah-kpa").oninput   = () => periksa(false);
  $("#dpd-pindah-kpa").onkeydown = e => { if (e.key === "Enter") $("#dpd-pindah-ok").click(); };
  $("#dpd-pindah-tutup").onclick = closeModal;
  $("#dpd-pindah-ok").onclick = () => {
    const tujuan = periksa(true);
    if (!tujuan) return;
    closeModal();
    pindah(sumber, tujuan);
  };
}

/* Anggota keluarga dipindah utuh, termasuk rekening; yang disesuaikan hanya
   Tgl Entry (tercatat hari ini di KPA tujuan) dan urutan "ANAK KE-n" di kedua
   sisi supaya tetap berurutan tanpa lompatan. */
function dpUrutkanAnak(daftar) {
  let n = 0;
  daftar.forEach(k => { if (/^ANAK KE-\d+$/.test(k.hubungan)) k.hubungan = `ANAK KE-${++n}`; });
}

function dpPindahKeluarga(idx) {
  const anggota = dpPesertaAktif.keluarga[idx];
  dpModalPindahKpa({
    judul: "Pindahkan Anggota Keluarga",
    sub:   `${anggota.nama} (${anggota.hubungan}) — saat ini di KPA ${dpPesertaAktif.ktpa}`,
    pindah: (sumber, tujuan) => {
      sumber.keluarga.splice(idx, 1);
      anggota.tglEntry = dpTglHariIni();
      tujuan.keluarga  = (tujuan.keluarga || []).concat(anggota);
      dpUrutkanAnak(sumber.keluarga);
      dpUrutkanAnak(tujuan.keluarga);
      renderTabKeluargaPeserta();
      toast(`${anggota.nama} dipindahkan ke KPA ${tujuan.ktpa} (${tujuan.nama}).`, "ok");
    }
  });
}

/* Transaksi Hak/Produk dipindah apa adanya — penerima, nominal, dan jejak
   Axapta tidak diubah, karena transaksinya sendiri tetap sama; yang berpindah
   hanya KPA tempat transaksi itu tercatat. */
function dpPindahHak(idx) {
  const hak = dpPesertaAktif.hakProduk[idx];
  dpModalPindahKpa({
    judul: "Pindahkan Hak/Produk",
    sub:   `${hak.produk} · ${hak.namaPenerima} — saat ini di KPA ${dpPesertaAktif.ktpa}`,
    pindah: (sumber, tujuan) => {
      sumber.hakProduk.splice(idx, 1);
      tujuan.hakProduk = (tujuan.hakProduk || []).concat(hak);
      renderTabHakPeserta();
      toast(`${hak.produk} (${hak.namaPenerima}) dipindahkan ke KPA ${tujuan.ktpa} (${tujuan.nama}).`, "ok");
    }
  });
}

/* Tabel Keluarga dan Hak/Produk digambar ulang tiap render, jadi tombol
   Pindahkan ditangkap lewat panel induknya yang tetap. */
$("#dpd-panel").addEventListener("click", e => {
  const bKel = e.target.closest("[data-dpd-pindah]");
  if (bKel) { dpPindahKeluarga(+bKel.dataset.dpdPindah); return; }
  const bHak = e.target.closest("[data-dpd-pindah-hak]");
  if (bHak) dpPindahHak(+bHak.dataset.dpdPindahHak);
});

/* Tanggal hari ini dalam format "dd-mm-yyyy", sama seperti data contoh. */
function dpTglHariIni() {
  const d = new Date();
  const pad = v => String(v).padStart(2, "0");
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
}

/* Data contoh menyimpan tanggal "dd-mm-yyyy", <input type="date"> memakai
   "yyyy-mm-dd"; kolom kosong ditulis "-". Dua helper ini yang menjembatani. */
function dkfKeInput(teks) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(teks || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}
function dkfDariInput(nilai) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nilai || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "-";
}
/* Nilai untuk ditaruh di <input>: "-" dan undefined sama-sama jadi kosong. */
function dkfIsi(nilai) {
  return nilai && nilai !== "-" ? nilai : "";
}

/* Isi semua dropdown di form. Dipanggil sekali saat prototipe dimuat. */
function isiPilihanFormKeluarga() {
  const opsi = (arr, kosong) =>
    `<option value="">${esc(kosong)}</option>` + arr.map(v => `<option>${esc(v)}</option>`).join("");
  $("#dkf-hubungan").innerHTML     = opsi(KELUARGA_HUBUNGAN, "— Pilih hubungan keluarga —");
  $("#dkf-kelamin").innerHTML      = opsi(KELUARGA_JENIS_KELAMIN, "— Pilih jenis kelamin —");
  $("#dkf-status-kawin").innerHTML = opsi(KELUARGA_STATUS_KAWIN, "— Pilih status perkawinan —");
  $("#dkf-pekerjaan").innerHTML    = opsi(KELUARGA_PEKERJAAN, "— Silahkan Pilih Pekerjaan —");
  $("#dkf-tipe-dokumen").innerHTML = opsi(KELUARGA_TIPE_DOKUMEN, "— Pilih Tipe —");
  $("#dkf-tipe-akta").innerHTML     = opsi(KELUARGA_TIPE_DOKUMEN, "— Pilih Tipe —");
  $("#dkf-file-lama").innerHTML     = opsi(KELUARGA_DOKUMEN_TERSEDIA, "— Silahkan Pilih Dokumen —");
  $("#dkf-file-akta-lama").innerHTML = opsi(KELUARGA_DOKUMEN_TERSEDIA, "— Silahkan Pilih Dokumen —");
}

/* Pilihan "Orang Tua" untuk hubungan ANAK: peserta itu sendiri dan
   pasangannya yang sudah terdaftar di tabel Keluarga. */
function dkfIsiOrangTua() {
  const pasangan = (dpPesertaAktif.keluarga || [])
    .filter(k => k.hubungan === "ISTRI" || k.hubungan === "SUAMI")
    .map(k => k.nama);
  $("#dkf-orangtua").innerHTML = `<option value="">— Silahkan Pilih Keluarga —</option>` +
    [dpPesertaAktif.nama, ...pasangan].map(v => `<option>${esc(v)}</option>`).join("");
}

/* Detail anggota keluarga baru muncul setelah hubungannya dipilih. */
/* Field opsional di form → pembungkus .field-nya di layar. */
const DKF_FIELD_OPSIONAL = {
  orangTua:      "#dkf-f-orangtua",
  akta:          "#dkf-f-akta",
  mulaiKerja:    "#dkf-f-mulai-kerja",
  berhentiKerja: "#dkf-f-berhenti-kerja",
  mulaiKuliah:   "#dkf-f-mulai-kuliah",
  selesaiKuliah: "#dkf-f-selesai-kuliah"
};

function dkfToggleDetail() {
  const hubungan = $("#dkf-hubungan").value;
  $("#dkf-detail").hidden = !hubungan;

  /* Tiap hubungan punya rangkaian field sendiri — lihat KELUARGA_FIELD_TAMPIL
     di data.js. Urutan field di markup sudah disusun supaya sisanya mengalir
     benar berapa pun yang disembunyikan. */
  const tampil = KELUARGA_FIELD_TAMPIL[hubungan] || KELUARGA_FIELD_BAWAAN;
  Object.keys(DKF_FIELD_OPSIONAL).forEach(k => {
    $(DKF_FIELD_OPSIONAL[k]).hidden = !tampil.includes(k);
  });

  /* Jenis kelamin sudah pasti untuk sebagian hubungan — isikan saja, tapi
     jangan menimpa pilihan yang sudah dibuat sendiri oleh petugas. */
  const bawaan = KELUARGA_KELAMIN_BAWAAN[hubungan];
  if (bawaan && !$("#dkf-kelamin").value) $("#dkf-kelamin").value = bawaan;

  dkfToggleAkta();   /* File Akta ikut hilang kalau Tipe Akta-nya hilang */
}

/* File Identitas mengikuti Tipe Dokumen Identitas: unggah berkas baru, pilih
   berkas yang sudah ada di E-Dosir, atau belum tampil sama sekali. */
function dkfToggleDokumen() {
  const tipe = $("#dkf-tipe-dokumen").value;
  $("#dkf-file-wrap").hidden = !tipe;
  $("#dkf-file-baru").hidden = tipe !== "Dokumen Baru";
  $("#dkf-file-lama").hidden = tipe !== "Dokumen Yang Sudah Ada";
}

/* File Akta Kelahiran mengikuti pola yang sama, dan hanya ikut tampil kalau
   Tipe Dokumen Akta Kelahiran memang dipakai oleh hubungan yang dipilih. */
function dkfToggleAkta() {
  const tipe = $("#dkf-tipe-akta").value;
  $("#dkf-f-file-akta").hidden   = $("#dkf-f-akta").hidden || !tipe;
  $("#dkf-file-akta-baru").hidden = tipe !== "Dokumen Baru";
  $("#dkf-file-akta-lama").hidden = tipe !== "Dokumen Yang Sudah Ada";
}

/* Buka layar form. `idx` = indeks baris keluarga, atau null untuk menambah;
   `asal` = "detail" atau "ubah", menentukan layar tujuan Kembali/Simpan. */
function dpFormKeluarga(idx, asal = "detail") {
  dkfAsal     = asal;
  dkfIdx      = idx;
  dkfRekening = [{ nama:"", nomor:"", mitra:"", cabang:"" }];

  const row = idx === null ? null : dpPesertaAktif.keluarga[idx];
  const r   = row || {};
  $("#dkf-judul").textContent         = row ? "Ubah Data Keluarga" : "Tambah Data Keluarga";
  $("#dkf-crumb-peserta").textContent = dpPesertaAktif.nama;

  $("#dkf-hubungan").value = dpHubunganTerpilih(row && row.hubungan);
  $("#dkf-hubungan").closest(".field").classList.remove("err");
  $("#dkf-hubungan-err").hidden = true;

  $("#dkf-nama").value         = row ? dkfIsi(r.nama).replace("(belum diisi)", "") : "";
  $("#dkf-tempat-lahir").value = dkfIsi(r.tempatLahir);
  $("#dkf-tgl-lahir").value    = dkfKeInput(r.tglLahir);
  $("#dkf-kelamin").value      = dkfIsi(r.jenisKelamin);
  $("#dkf-status-kawin").value = dkfIsi(r.statusKawin);
  $("#dkf-nik").value          = dkfIsi(r.nomorIdentitas);
  $("#dkf-penspok").value      = r.penspok ? r.penspok.toLocaleString("id-ID") : "";
  $("#dkf-pekerjaan").value    = KELUARGA_PEKERJAAN.includes(r.pekerjaan) ? r.pekerjaan : "";

  $("#dkf-tgl-meninggal").value        = dkfKeInput(r.tglMeninggal);
  $("#dkf-tgl-mulai-kerja").value      = dkfKeInput(r.tglMulaiKerja);
  $("#dkf-tgl-berhenti-kerja").value   = dkfKeInput(r.tglSelesaiKerja);
  $("#dkf-tgl-mulai-kuliah").value     = dkfKeInput(r.tglMulaiKuliah);
  $("#dkf-tgl-selesai-kuliah").value   = dkfKeInput(r.tglSelesaiKuliah);
  $("#dkf-tgl-berhenti-tunjang").value = dkfKeInput(r.tglBerhentiTunjang);
  $("#dkf-tgl-tunjang-kembali").value  = dkfKeInput(r.tglTunjangKembali);

  dkfIsiOrangTua();
  $("#dkf-orangtua").value       = dkfIsi(r.orangTua);
  $("#dkf-tipe-akta").value      = dkfIsi(r.tipeAkta);
  $("#dkf-file-akta-baru").value = "";
  $("#dkf-file-akta-lama").value = dkfIsi(r.fileAkta);

  $("#dkf-tipe-dokumen").value = dkfIsi(r.tipeDokumen);
  $("#dkf-file-baru").value    = "";
  $("#dkf-file-lama").value    = dkfIsi(r.fileIdentitas);

  $("#dkf-alamat").value  = dkfIsi(r.alamat);
  $("#dkf-kodepos").value = dkfIsi(r.kodePos);
  $("#dkf-rt").value      = dkfIsi(r.rt);
  $("#dkf-rw").value      = dkfIsi(r.rw);
  $("#dkf-desa").value    = dkfIsi(r.desa);
  $("#dkf-telepon").value = dkfIsi(r.telepon);
  $("#dkf-hp").value      = dkfIsi(r.handphone);
  $("#dkf-email").value   = dkfIsi(r.email);
  $("#dkf-ibu").value     = dkfIsi(r.namaIbu);
  $("#dkf-domisili-alamat").value  = dkfIsi(r.domisiliAlamat);
  $("#dkf-domisili-kodepos").value = dkfIsi(r.domisiliKodePos);
  $("#dkf-domisili-rt").value      = dkfIsi(r.domisiliRt);
  $("#dkf-domisili-rw").value      = dkfIsi(r.domisiliRw);
  $("#dkf-domisili-desa").value    = dkfIsi(r.domisiliDesa);
  $("#dkf-domisili-hp").value      = dkfIsi(r.domisiliHandphone);
  $("#dkf-domisili-email").value   = dkfIsi(r.domisiliEmail);

  $("#dkf-ahli-waris").checked = !!r.ahliWaris;
  $("#dkf-persen").value       = dkfIsi(r.persenAhliWaris);
  $("#dkf-persen").disabled    = !r.ahliWaris;

  dkfToggleDetail();
  dkfToggleDokumen();
  renderRiwayatRekeningKeluarga();
  renderRekeningKeluarga();
  go("keluarga-form");
}

$("#dkf-hubungan").onchange     = dkfToggleDetail;
$("#dkf-tipe-dokumen").onchange = dkfToggleDokumen;
$("#dkf-tipe-akta").onchange    = dkfToggleAkta;
$("#dkf-ahli-waris").onchange   = () => {
  const aktif = $("#dkf-ahli-waris").checked;
  $("#dkf-persen").disabled = !aktif;
  if (!aktif) $("#dkf-persen").value = "";
};

/* Autocomplete Desa/Kelurahan untuk section "Alamat Domisili" — dipakai baik
   di form Tambah/Ubah Data Keluarga (`dkf-domisili-…`) maupun di Profil
   Peserta pada Ubah Data Peserta (`dup-domisili-…`). Memilih satu opsi juga
   mengisi Kode Pos-nya. Berdiri sendiri (bukan memakai pola "pp-kelurahan-field"
   generik) karena kedua form ini tidak punya field Kantor Cabang yang ikut
   disarankan. */
function dpPasangAutocompleteDesaDomisili(prefix) {
  const input = $(`#${prefix}-desa`);
  const list  = $(`#${prefix}-desa-list`);
  if (!input || !list) return;
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { list.classList.remove("open"); list.innerHTML = ""; return; }
    const hits = DATA_WILAYAH.filter(w => w.kelurahan.toLowerCase().includes(q)).slice(0, 8);
    if (!hits.length) { list.classList.remove("open"); list.innerHTML = ""; return; }
    list.innerHTML = hits.map(w => `
      <div class="autocomplete-item" data-kel="${esc(w.kelurahan)}">
        ${esc(w.kelurahan)}<small>${esc(w.kecamatan)}, ${esc(w.kabupaten)}, ${esc(w.provinsi)}</small>
      </div>`).join("");
    list.classList.add("open");
  });
  list.addEventListener("click", e => {
    const item = e.target.closest(".autocomplete-item");
    if (!item) return;
    const w = DATA_WILAYAH.find(x => x.kelurahan === item.dataset.kel);
    if (w) {
      input.value = `${w.kelurahan}, ${w.kecamatan}, ${w.kabupaten}, ${w.provinsi}`;
      const kodepos = $(`#${prefix}-kodepos`);
      if (w.kodepos && kodepos) kodepos.value = w.kodepos;
    }
    list.classList.remove("open");
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(`#${prefix}-desa`)) list.classList.remove("open");
  });
}
dpPasangAutocompleteDesaDomisili("dkf-domisili");
dpPasangAutocompleteDesaDomisili("dup-domisili");

function renderRiwayatRekeningKeluarga() {
  const rows = dkfIdx === null ? [] : (dpPesertaAktif.keluarga[dkfIdx].rekening || []);
  $("#dkf-riwayat-body").innerHTML = rows.length ? rows.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.nomor)}</td>
      <td>${esc(r.mitra)}</td>
      <td>${esc(r.cabang)}</td>
    </tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><h4>Belum ada rekening</h4><p>Rekening yang ditambahkan di bawah akan muncul di daftar ini.</p></div></td></tr>`;
}

/* Simpan isian baris rekening yang sedang tampil ke dkfRekening. */
function dkfBacaRekening() {
  $$("[data-dkf-baris]").forEach(baris => {
    const i = +baris.dataset.dkfBaris;
    dkfRekening[i] = {
      nama:   baris.querySelector("[data-dkf-nama]").value.trim(),
      nomor:  baris.querySelector("[data-dkf-nomor]").value.trim(),
      mitra:  baris.querySelector("[data-dkf-mitra]").value,
      cabang: baris.querySelector("[data-dkf-cabang]").value.trim()
    };
  });
}

function renderRekeningKeluarga() {
  const optMitra = dipilih => `<option value="">— Pilih mitra bayar —</option>` +
    DATA_MITRA_BAYAR.map(m => `<option${m === dipilih ? " selected" : ""}>${esc(m)}</option>`).join("");

  $("#dkf-rekening").innerHTML = dkfRekening.map((r, i) => {
    const terakhir = i === dkfRekening.length - 1;
    const tombol = terakhir
      ? `<button class="btn btn-ghost" id="dkf-tambah-rekening">+ Rekening</button>`
      : `<button class="btn btn-danger" data-dkf-hapus="${i}" title="Hapus baris rekening ini">⌫</button>`;
    return `
      <div data-dkf-baris="${i}" style="display:grid;grid-template-columns:1.3fr 1.2fr 1.3fr 1.4fr auto;gap:10px 20px;align-items:flex-end;margin-bottom:16px">
        <div class="field" style="margin-bottom:0">
          <label class="fl">Nama Rekening</label>
          <input class="inp" data-dkf-nama="${i}" value="${esc(r.nama)}" placeholder="Nama pemilik rekening">
        </div>
        <div class="field" style="margin-bottom:0">
          <label class="fl">Nomor Rekening</label>
          <input class="inp" data-dkf-nomor="${i}" value="${esc(r.nomor)}" placeholder="0000-00-000000">
        </div>
        <div class="field" style="margin-bottom:0">
          <label class="fl">Mitra Bayar</label>
          <select class="inp" data-dkf-mitra="${i}">${optMitra(r.mitra)}</select>
        </div>
        <div class="field" style="margin-bottom:0">
          <label class="fl">Cabang Mitra Bayar</label>
          <input class="inp" data-dkf-cabang="${i}" value="${esc(r.cabang)}" placeholder="Nama kantor cabang mitra">
        </div>
        <div>${tombol}</div>
      </div>`;
  }).join("");
}

$("#s-keluarga-form").addEventListener("click", e => {
  if (e.target.closest("#dkf-tambah-rekening")) {
    dkfBacaRekening();
    dkfRekening.push({ nama:"", nomor:"", mitra:"", cabang:"" });
    renderRekeningKeluarga();
    return;
  }
  const bHapus = e.target.closest("[data-dkf-hapus]");
  if (bHapus) {
    dkfBacaRekening();
    dkfRekening.splice(+bHapus.dataset.dkfHapus, 1);
    if (!dkfRekening.length) dkfRekening = [{ nama:"", nomor:"", mitra:"", cabang:"" }];
    renderRekeningKeluarga();
  }
});

function dkfKembali() {
  if (dkfAsal === "ubah") {
    go("data-peserta-ubah");
    renderUbahKeluarga();
    return;
  }
  go("data-peserta-detail");
  renderTabKeluargaPeserta();
}
$("#dkf-kembali").onclick = dkfKembali;
$("#dkf-batal").onclick   = dkfKembali;

$("#dkf-simpan").onclick = () => {
  const hubungan = $("#dkf-hubungan").value;
  if (!hubungan) {
    $("#dkf-hubungan").closest(".field").classList.add("err");
    $("#dkf-hubungan-err").hidden = false;
    return;
  }
  dkfBacaRekening();
  /* Baris rekening yang benar-benar diisi saja yang ikut tersimpan. */
  const rekeningBaru = dkfRekening.filter(r => r.nama && r.nomor && r.mitra);

  let row;
  if (dkfIdx === null) {
    row = {};
    DPD_KELUARGA_FIELD.forEach(f => { row[f] = "-"; });
    row.penspok  = 0;   /* angka, bukan "-" — dipakai langsung sebagai Rupiah di tabel & form */
    row.rekening = [];
    row.tglEntry = dpTglHariIni();
    row.nama     = "(belum diisi)";
    dpPesertaAktif.keluarga.push(row);
  } else {
    row = dpPesertaAktif.keluarga[dkfIdx];
  }
  row.hubungan = hubungan;

  /* Profil anggota keluarga. Isian kosong disimpan "-" supaya tabel Keluarga
     tidak pernah punya sel hampa. */
  const teks = id => $(id).value.trim() || "-";
  row.nama            = $("#dkf-nama").value.trim() || "(belum diisi)";
  row.tempatLahir     = teks("#dkf-tempat-lahir");
  row.tglLahir        = dkfDariInput($("#dkf-tgl-lahir").value);
  row.jenisKelamin    = teks("#dkf-kelamin");
  row.statusKawin     = teks("#dkf-status-kawin");
  row.nomorIdentitas  = teks("#dkf-nik");
  row.penspok         = +shAngka($("#dkf-penspok").value) || 0;
  row.pekerjaan       = teks("#dkf-pekerjaan");
  row.tglMeninggal       = dkfDariInput($("#dkf-tgl-meninggal").value);
  row.tglBerhentiTunjang = dkfDariInput($("#dkf-tgl-berhenti-tunjang").value);
  row.tglTunjangKembali  = dkfDariInput($("#dkf-tgl-tunjang-kembali").value);

  /* Field opsional yang sedang disembunyikan tidak ikut disimpan — supaya
     tanggal kuliah tidak menempel di istri, dan sebaliknya. */
  const tampil = k => !$(DKF_FIELD_OPSIONAL[k]).hidden;
  const tglOpsional = (k, id) => tampil(k) ? dkfDariInput($(id).value) : "-";
  row.orangTua = tampil("orangTua") ? teks("#dkf-orangtua")  : "-";
  row.tipeAkta = tampil("akta")     ? teks("#dkf-tipe-akta") : "-";
  row.fileAkta = row.tipeAkta === "Dokumen Baru"
    ? (($("#dkf-file-akta-baru").files[0] || {}).name || "-")
    : (row.tipeAkta === "-" ? "-" : teks("#dkf-file-akta-lama"));
  row.tglMulaiKerja    = tglOpsional("mulaiKerja",    "#dkf-tgl-mulai-kerja");
  row.tglSelesaiKerja  = tglOpsional("berhentiKerja", "#dkf-tgl-berhenti-kerja");
  row.tglMulaiKuliah   = tglOpsional("mulaiKuliah",   "#dkf-tgl-mulai-kuliah");
  row.tglSelesaiKuliah = tglOpsional("selesaiKuliah", "#dkf-tgl-selesai-kuliah");

  row.tipeDokumen   = teks("#dkf-tipe-dokumen");
  row.fileIdentitas = row.tipeDokumen === "Dokumen Baru"
    ? (($("#dkf-file-baru").files[0] || {}).name || "-")
    : teks("#dkf-file-lama");

  row.alamat    = teks("#dkf-alamat");
  row.kodePos   = teks("#dkf-kodepos");
  row.rt        = teks("#dkf-rt");
  row.rw        = teks("#dkf-rw");
  row.desa      = teks("#dkf-desa");
  row.telepon   = teks("#dkf-telepon");
  row.handphone = teks("#dkf-hp");
  row.email     = teks("#dkf-email");
  row.namaIbu   = teks("#dkf-ibu");
  row.domisiliAlamat     = teks("#dkf-domisili-alamat");
  row.domisiliKodePos    = teks("#dkf-domisili-kodepos");
  row.domisiliRt         = teks("#dkf-domisili-rt");
  row.domisiliRw         = teks("#dkf-domisili-rw");
  row.domisiliDesa       = teks("#dkf-domisili-desa");
  row.domisiliHandphone  = teks("#dkf-domisili-hp");
  row.domisiliEmail      = teks("#dkf-domisili-email");

  row.ahliWaris       = $("#dkf-ahli-waris").checked;
  row.persenAhliWaris = row.ahliWaris ? teks("#dkf-persen") : "-";

  row.rekening = (row.rekening || []).concat(rekeningBaru);

  /* Kolom rekening di tabel Keluarga selalu memperlihatkan entri terakhir. */
  const aktif = row.rekening[row.rekening.length - 1];
  if (aktif) {
    row.namaRekening     = aktif.nama;
    row.nomorRekening    = aktif.nomor;
    row.mitraBayar       = aktif.mitra;
    row.cabangMitraBayar = aktif.cabang;
  }

  dkfKembali();
  toast(dkfIdx === null ? "Anggota keluarga ditambahkan." : "Data keluarga diperbarui.", "ok");
};

/* Warna badge Kategori Perubahan di layar Detail Perubahan Data. */
function dpPillKategoriPerubahan(kategori) {
  if (kategori === "Pangkat")  return "pill-info";
  if (kategori === "Keluarga") return "pill-warn";
  return "pill-ok";
}

function renderTabSptbPeserta() {
  const rows = dpPesertaAktif.sptb || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 class="section-title" style="margin-bottom:6px">SPTB</h3>
          <div class="page-sub" style="margin:0">Surat Pernyataan Tanda Bukti Diri yang pernah diajukan peserta.</div>
        </div>
        <button class="btn btn-ghost" id="dpd-sptb-export">⭳ Export Excel</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>No</th><th>Tanggal SPTB</th><th>User Approval</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${esc(dpTglPanjang(r.tglSptb))}</td>
              <td>${esc(r.userApproval)}</td>
            </tr>`).join("")
            : `<tr><td colspan="3"><div class="empty"><h4>Belum ada SPTB</h4><p>Peserta ini belum pernah mengajukan SPTB.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
  $("#dpd-sptb-export").onclick = () =>
    toast(`Riwayat SPTB ${dpPesertaAktif.nama} diekspor ke Excel.`);
}

/* Timestamp perubahan: "9 Juni 2026 09:14:22". */
function dpWaktuPerubahan(r) {
  return `${dpTglPanjang(r.tglApproval)}${r.jam ? ` ${r.jam}` : ""}`;
}

function renderTabPerubahanPeserta() {
  const rows = dpPesertaAktif.perubahan || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title">Riwayat Perubahan Data</h3>
      <div class="page-sub" style="margin:-8px 0 14px">Perubahan data peserta yang sudah disetujui, beserta nilai sebelum dan sesudahnya.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>No</th><th>Tanggal</th><th>Nama User</th><th>Unit Kerja</th><th>IP Action</th>
            <th>Sumber Perubahan Data</th><th>Tipe Perubahan</th><th>Data Lama</th>
            <th>Data Baru</th><th>Aksi</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${esc(dpWaktuPerubahan(r))}</td>
              <td>${esc(r.namaUser)}</td>
              <td>${esc(r.unitKerja)}</td>
              <td>${esc(r.ipAction)}</td>
              <td>${esc(r.sumber)}</td>
              <td class="t-strong">${esc(r.tipe)}</td>
              <td style="color:var(--muted)">${esc(r.lama)}</td>
              <td class="t-strong">${esc(r.baru)}</td>
              <td><button class="btn btn-info btn-sm" data-dp-ubah-detail="${i}">Detail</button></td>
            </tr>`).join("")
            : `<tr><td colspan="10"><div class="empty"><h4>Belum ada perubahan data</h4><p>Belum ada SPTB peserta ini yang disetujui.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* Detail satu baris perubahan: jejak siapa, dari perangkat mana, dan data apa
   yang diubah. Dibuka dari tombol Detail di tab Riwayat Perubahan Data. */
function dpBukaDetailPerubahan(idx) {
  const r = (dpPesertaAktif.perubahan || [])[idx];
  if (!r) return;

  const baris = (label, isi) => `
    <div class="review-row"><div class="fl caps">${esc(label)}</div><div class="val">${isi}</div></div>`;

  $("#modal-title").textContent = "Detail Perubahan Data";
  $("#modal-sub").textContent   = dpPesertaAktif.nama;
  $("#modal-body").innerHTML = `
    <div class="grid2">
      ${baris("Tanggal",            esc(dpWaktuPerubahan(r)))}
      ${baris("IP Action",          esc(r.ipAction))}
      ${baris("Sistem Operasi",     esc(r.os))}
      ${baris("Nama User",          esc(r.namaUser))}
      ${baris("Unit Kerja",         esc(r.unitKerja))}
      ${baris("Kategori Perubahan", `<span class="pill ${dpPillKategoriPerubahan(r.kategori)}">${esc(r.kategori)}</span>`)}
      ${baris("Tipe Perubahan",     esc(r.tipe))}
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="dp-ubah-detail-tutup">Tutup</button>
    </div>`;
  openModal();
  $("#dp-ubah-detail-tutup").onclick = closeModal;
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-dp-ubah-detail]");
  if (b) dpBukaDetailPerubahan(+b.dataset.dpUbahDetail);
});

/* Tab DAPEM: ringkasan + rekening pembayaran (satu kartu) dan riwayat
   pembayaran dapem yang bisa dicari & dipaginasi (kartu kedua). */
let dapemCari  = "";
let dapemPager = { hal: 1, per: 10 };

function renderTabDapemPeserta() {
  const d = dpPesertaAktif.dapem;
  if (!d) {
    $("#dpd-panel").innerHTML = `
      <div class="card">
        <h3 class="section-title">Data DAPEM</h3>
        <div class="empty">
          <h4>Belum ada dapem</h4>
          <p>Peserta berstatus ${esc(dpPesertaAktif.statusPeserta)} belum menerima pembayaran pensiun.</p>
        </div>
      </div>`;
    return;
  }

  const sel = (label, nilai) => `
    <div class="review-row"><div class="fl">${esc(label)}</div><div class="val">${esc(nilai)}</div></div>`;

  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title">Data DAPEM</h3>
      <div class="grid3">
        ${sel("Tanggal Terakhir SPTB", d.info.tglSptb)}
        ${sel("Tanggal Terakhir Pembayaran", d.info.tglBayar)}
        ${sel("Jenis Pembayaran", d.info.jenisBayar)}
        ${sel("Flag Mitra", d.info.flagMitra)}
        ${sel("Data Dapem", d.info.dataDapem)}
      </div>
      <div style="display:flex;justify-content:flex-end;margin:16px 0 10px">
        <button class="btn btn-ghost" id="dpd-dapem-export">⤓ Download Excel</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>Nopens</th><th>Bank (Pembayaran Bulan Depan)</th><th>Jenis Pembayaran</th>
            <th>Tanggal Dapem Berhenti</th><th>Alasan Berhenti</th><th>Tanggal Batas Hak</th>
          </tr></thead>
          <tbody>${d.rekening.map((r, i) => `
            <tr>
              <td class="t-strong">${esc(r.nopens)}</td>
              <td>${esc(r.bank)}</td>
              <td>${esc(r.jenisBayar)}</td>
              <td style="white-space:nowrap">${r.tglBerhenti ? `${esc(r.tglBerhenti)} ` : ""}<button class="btn btn-ghost btn-sm" data-dapem-berhenti="${i}" title="Ubah Tanggal Dapem Berhenti">✎ Edit</button></td>
              <td>${esc(r.alasan)}</td>
              <td>${esc(r.tglBatasHak)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3 class="section-title">Riwayat Pembayaran DAPEM</h3>
      <div class="field" style="position:relative;max-width:360px;margin-bottom:14px">
        <span style="position:absolute;left:14px;top:9px;color:var(--muted)">⌕</span>
        <input class="inp" id="dpd-dapem-cari" style="padding-left:36px" placeholder="Cari riwayat pembayaran..." value="${esc(dapemCari)}">
      </div>
      <div class="tbl-wrap">
        <table class="wide-table" style="min-width:1700px">
          <thead><tr>
            <th>Aksi</th><th>Jenis Pensiun</th><th>Tanggal Dapem</th><th>Jenis Dapem</th><th>No Pensiun</th>
            <th>Nama Penerima</th><th>Kode Jiwa</th><th>Bank</th><th>Nomor Rekening</th><th>Penspok</th>
            <th>Tunj. Total</th><th>Pot. Total</th><th>Nilai Dapem</th><th>Kode Oten</th><th>Tgl Flag</th><th>Status</th>
          </tr></thead>
          <tbody id="dpd-dapem-body"></tbody>
        </table>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:10px">
        <div class="tbl-note" id="dpd-dapem-count" style="margin:0"></div>
        <div id="dpd-dapem-pager" style="display:flex;gap:4px"></div>
      </div>
    </div>`;

  $("#dpd-dapem-export").onclick = () =>
    toast(`Data DAPEM ${dpPesertaAktif.nama} diunduh ke Excel.`);
  renderRiwayatDapem();
}

/* Hanya isi tabel riwayat yang dirender ulang, supaya kolom cari tidak
   kehilangan fokus saat diketik. */
function renderRiwayatDapem() {
  const semua = dpPesertaAktif.dapem.riwayat;
  const angka = v => v.toLocaleString("id-ID");
  const q     = dapemCari.trim().toLowerCase();
  const rows  = q ? semua.filter(r => [
    r.aksi, r.jenisPensiun, r.tglDapem, r.jenisDapem, r.noPensiun, r.namaPenerima, r.kodeJiwa, r.bank,
    r.noRekening, angka(r.penspok), angka(r.tunjTotal), angka(r.potTotal), angka(r.nilaiDapem),
    r.kodeOten, r.tglFlag, r.status
  ].join(" ").toLowerCase().includes(q)) : semua;

  const pg = pagerPotong(rows, dapemPager);
  $("#dpd-dapem-body").innerHTML = pg.hal.length ? pg.hal.map(r => `
    <tr>
      <td style="color:var(--muted)">${esc(r.aksi)}</td>
      <td>${esc(r.jenisPensiun)}</td>
      <td>${esc(r.tglDapem)}</td>
      <td>${esc(r.jenisDapem)}</td>
      <td><button class="t-name" data-dapem-rincian="${semua.indexOf(r)}">${esc(r.noPensiun)}</button></td>
      <td>${esc(r.namaPenerima)}</td>
      <td>${esc(r.kodeJiwa)}</td>
      <td>${esc(r.bank)}</td>
      <td>${esc(r.noRekening)}</td>
      <td>${esc(angka(r.penspok))}</td>
      <td>${esc(angka(r.tunjTotal))}</td>
      <td>${esc(angka(r.potTotal))}</td>
      <td class="t-strong">${esc(angka(r.nilaiDapem))}</td>
      <td>${esc(r.kodeOten)}</td>
      <td style="white-space:nowrap">${esc(r.tglFlag)}</td>
      <td>${esc(r.status)}</td>
    </tr>`).join("")
    : `<tr><td colspan="16"><div class="empty"><h4>Tidak ada data</h4><p>Tidak ada riwayat pembayaran yang cocok dengan pencarian.</p></div></td></tr>`;

  $("#dpd-dapem-count").innerHTML = pagerNote(pg, "pembayaran", "");
  $("#dpd-dapem-pager").innerHTML = pagerHtml(dapemPager, pg, "data-dapem-hal");
}

/* Popup Tanggal Dapem Berhenti dari tombol Edit di tabel rekening dapem. */
function dapemEditBerhenti(i) {
  const r = dpPesertaAktif.dapem.rekening[i];
  const hariIni = new Date();
  const pad = v => String(v).padStart(2, "0");
  const awal = dkfKeInput(r.tglBerhenti)
    || `${hariIni.getFullYear()}-${pad(hariIni.getMonth() + 1)}-${pad(hariIni.getDate())}`;

  hdModal("Tanggal Dapem Berhenti", `Nopens ${r.nopens}`, `
    <div style="display:grid;gap:14px">
      <div class="field">
        <label class="fl" for="dapem-tgl-berhenti">Tanggal Dapem Berhenti <span class="req">*</span></label>
        <input class="inp" type="date" id="dapem-tgl-berhenti" value="${esc(awal)}">
        <div class="err-msg" hidden></div>
      </div>
      <div class="field">
        <label class="fl" for="dapem-alasan">Alasan Berhenti</label>
        <textarea class="inp" id="dapem-alasan" rows="3" placeholder="Tuliskan alasan dapem berhenti">${esc(r.alasan)}</textarea>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="dapem-tutup">Tutup</button>
      <button class="btn btn-primary" id="dapem-simpan">Simpan</button>
    </div>`);

  $("#dapem-tutup").onclick = closeModal;
  $("#dapem-simpan").onclick = () => {
    if (!hdWajib([["#dapem-tgl-berhenti", "Tanggal Dapem Berhenti"]])) return;
    r.tglBerhenti = dkfDariInput($("#dapem-tgl-berhenti").value);
    r.alasan      = $("#dapem-alasan").value.trim();
    closeModal();
    renderTabDapemPeserta();
    toast("Tanggal Dapem Berhenti disimpan.", "ok");
  };
}

/* Tautan No Pensiun: rincian komponen satu bulan dapem. */
function dapemRincian(i) {
  const r = dpPesertaAktif.dapem.riwayat[i];
  const angka = v => v.toLocaleString("id-ID");
  const sel = (label, nilai) => `
    <div class="review-row"><div class="fl">${esc(label)}</div><div class="val">${esc(nilai)}</div></div>`;
  hdModal("Rincian Dapem", `${r.noPensiun} · ${r.jenisDapem} ${r.tglDapem}`, `
    <div class="grid2">
      ${sel("Nama Penerima", r.namaPenerima)}
      ${sel("Jenis Pensiun", r.jenisPensiun)}
      ${sel("Bank", r.bank)}
      ${sel("Nomor Rekening", r.noRekening)}
      ${sel("Penspok", angka(r.penspok))}
      ${sel("Tunj. Total", angka(r.tunjTotal))}
      ${sel("Pot. Total", angka(r.potTotal))}
      ${sel("Nilai Dapem", angka(r.nilaiDapem))}
      ${sel("Kode Oten", r.kodeOten)}
      ${sel("Status", r.status || "-")}
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="dapem-rincian-tutup">Tutup</button>
    </div>`);
  $("#dapem-rincian-tutup").onclick = closeModal;
}

$("#dpd-panel").addEventListener("click", e => {
  const edit = e.target.closest("[data-dapem-berhenti]");
  if (edit) return dapemEditBerhenti(+edit.dataset.dapemBerhenti);
  const rinci = e.target.closest("[data-dapem-rincian]");
  if (rinci) return dapemRincian(+rinci.dataset.dapemRincian);
  const hal = e.target.closest("[data-dapem-hal]");
  if (hal) { dapemPager.hal = +hal.dataset.dapemHal; renderRiwayatDapem(); }
});
$("#dpd-panel").addEventListener("input", e => {
  if (e.target.id !== "dpd-dapem-cari") return;
  dapemCari = e.target.value;
  dapemPager.hal = 1;
  premiPager.hal = 1;
  renderRiwayatDapem();
});

/* ============================================== TAB PANGKAT & EDIT PANGKAT
   Tab Pangkat menampilkan riwayat saja; penambahan, perubahan, dan penghapusan
   dilakukan di halaman Edit Pangkat/Golongan. */
const pgTglUrut = t => dkfKeInput(t) || "9999";

function pgUrutkan(p) {
  p.riwayatPangkat.sort((a, b) => pgTglUrut(a.tmt).localeCompare(pgTglUrut(b.tmt)));
  const akhir = p.riwayatPangkat[p.riwayatPangkat.length - 1];
  if (akhir) p.pangkatAkhir = akhir.pangkat;   /* Pangkat Akhir mengikuti kenaikan terakhir */
}

function renderTabPangkatPeserta() {
  lengkapiRiwayatPangkat(dpPesertaAktif);
  const rows = dpPesertaAktif.riwayatPangkat;
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Pangkat</h3>
      <div class="page-sub" style="margin:0 0 14px">Riwayat kepangkatan peserta dari pangkat awal sampai pangkat akhir.</div>
      <div class="toolbar">
        <button class="btn btn-primary" id="dpd-pangkat-edit">✎ Edit Pangkat/Golongan</button>
        <button class="btn btn-danger-solid" id="dpd-pangkat-generate">⟳ Generate Otomatis</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>No</th><th>Pangkat/Golongan</th><th>TMT Pengangkatan</th><th>No SKEP Pengangkatan</th><th>TMT Pegawai</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td>${i + 1}</td>
              <td class="t-strong">${esc(r.pangkat)}</td>
              <td>${esc(r.tmt)}</td>
              <td>${esc(r.noSkep)}</td>
              <td>${esc(r.tmtPegawai)}</td>
            </tr>`).join("")
            : `<tr><td colspan="5"><div class="empty"><h4>Belum ada riwayat pangkat</h4><p>Tambahkan lewat Edit Pangkat/Golongan atau Generate Otomatis.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  $("#dpd-pangkat-edit").onclick = pgBukaEdit;
  $("#dpd-pangkat-generate").onclick = () => shKonfirmasi(
    "Riwayat pangkat akan dibentuk ulang otomatis dari Pangkat Awal sampai Pangkat Akhir. Perubahan yang sudah dibuat akan tertimpa. Lanjutkan?",
    () => {
      const p = dpPesertaAktif;
      p.riwayatPangkat = buatRiwayatPangkat(p);
      pgUrutkan(p);
      renderTabPangkatPeserta();
      toast("Riwayat pangkat dibentuk ulang otomatis.", "ok");
    }, true);
}

/* ------------------------------------------------ halaman Edit Pangkat/Golongan */
function pgBukaEdit() {
  const p = dpPesertaAktif;
  lengkapiRiwayatPangkat(p);
  $("#pge-crumb-peserta").textContent = p.nama;
  $("#pge-sub").textContent = `${p.nama} · KPA ${p.ktpa} · ${p.angkatan}`;
  renderEditPangkat();
  go("pangkat-edit");
}

function renderEditPangkat() {
  const rows = dpPesertaAktif.riwayatPangkat;
  $("#pge-body").innerHTML = rows.length ? rows.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="t-strong">${esc(r.pangkat)}</td>
      <td>${esc(r.tmt)}</td>
      <td>${esc(r.tglSkep)}</td>
      <td>${esc(r.noSkep)}</td>
      <td>${esc(r.tmtPegawai)}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-info btn-sm" data-pge-ubah="${i}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-pge-hapus="${i}">⌫ Hapus</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Belum ada riwayat pangkat</h4><p>Klik + Tambah Pangkat untuk menambahkan.</p></div></td></tr>`;
}

/* Popup Tambah (idx null) / Ubah Pangkat. */
function pgModalForm(idx) {
  const p    = dpPesertaAktif;
  const r    = idx === null ? null : p.riwayatPangkat[idx];
  const isi  = v => r ? v : "";
  const daftar = tanggaPangkatPeserta(p).slice();
  if (r && r.pangkat && !daftar.includes(r.pangkat)) daftar.unshift(r.pangkat);
  const opsi = (arr, kosong, pilih) => `<option value="">${esc(kosong)}</option>` +
    arr.map(v => `<option${v === pilih ? " selected" : ""}>${esc(v)}</option>`).join("");
  const tipe = r ? r.tipeDokumen : "";

  hdModal(r ? "Ubah Pangkat" : "Tambah Pangkat", `${p.nama} · KPA ${p.ktpa}`, `
    <div style="display:grid;gap:14px">
      <div class="field">
        <label class="fl" for="pgf-pangkat">Pangkat <span class="req">*</span></label>
        <select class="inp" id="pgf-pangkat">${opsi(daftar, "— Silahkan Pilih Pangkat —", isi(r && r.pangkat))}</select>
        <div class="err-msg" hidden></div>
      </div>
      <div class="field">
        <label class="fl" for="pgf-tmt">TMT Pengangkatan <span class="req">*</span></label>
        <input class="inp" type="date" id="pgf-tmt" value="${esc(dkfKeInput(isi(r && r.tmt)))}">
        <div class="err-msg" hidden></div>
      </div>
      <div class="field">
        <label class="fl" for="pgf-tgl-skep">Tanggal SKEP Pengangkatan</label>
        <input class="inp" type="date" id="pgf-tgl-skep" value="${esc(dkfKeInput(isi(r && r.tglSkep)))}">
      </div>
      <div class="field">
        <label class="fl" for="pgf-no-skep">No SKEP Pengangkatan</label>
        <input class="inp" id="pgf-no-skep" placeholder="Contoh: KEP/0412/III/1995" value="${esc(isi(r && r.noSkep))}">
      </div>
      <div class="field">
        <label class="fl" for="pgf-tmt-pegawai">TMT Pegawai</label>
        <input class="inp" type="date" id="pgf-tmt-pegawai" value="${esc(dkfKeInput(r ? r.tmtPegawai : p.tmt))}">
      </div>
      <div class="field">
        <label class="fl" for="pgf-tipe">Tipe Dokumen</label>
        <select class="inp" id="pgf-tipe">${opsi(KELUARGA_TIPE_DOKUMEN, "— Pilih Tipe —", tipe)}</select>
      </div>
      <!-- Isinya berganti mengikuti Tipe Dokumen -->
      <div class="field" id="pgf-file-wrap"${tipe ? "" : " hidden"}>
        <label class="fl">File <span class="req">*</span></label>
        <input class="inp" type="file" id="pgf-file-baru" accept=".pdf,.jpg,.jpeg,.png"${tipe === "Dokumen Baru" ? "" : " hidden"}>
        <select class="inp" id="pgf-file-lama"${tipe === "Dokumen Yang Sudah Ada" ? "" : " hidden"}>${opsi(KELUARGA_DOKUMEN_TERSEDIA, "— Silahkan Pilih Dokumen —", tipe === "Dokumen Yang Sudah Ada" ? r.file : "")}</select>
        <div class="hint" id="pgf-file-kini"${r && tipe === "Dokumen Baru" && r.file ? "" : " hidden"}>Berkas saat ini: ${esc(r && r.file)}</div>
        <div class="err-msg" hidden></div>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="pgf-batal">Batal</button>
      <button class="btn btn-primary" id="pgf-simpan">Simpan</button>
    </div>`);

  $("#pgf-tipe").onchange = () => {
    const t = $("#pgf-tipe").value;
    $("#pgf-file-wrap").hidden = !t;
    $("#pgf-file-baru").hidden = t !== "Dokumen Baru";
    $("#pgf-file-lama").hidden = t !== "Dokumen Yang Sudah Ada";
    $("#pgf-file-kini").hidden = !(r && r.file && t === "Dokumen Baru" && r.tipeDokumen === "Dokumen Baru");
  };
  $("#pgf-batal").onclick = closeModal;
  $("#pgf-simpan").onclick = () => {
    const t = $("#pgf-tipe").value;
    const wajib = [["#pgf-pangkat", "Pangkat"], ["#pgf-tmt", "TMT Pengangkatan"]];
    /* Berkas lama boleh dipertahankan saat mengubah baris yang sudah punya unggahan. */
    const pakaiLama = r && t === "Dokumen Baru" && r.tipeDokumen === "Dokumen Baru" && r.file;
    if (t === "Dokumen Baru" && !pakaiLama) wajib.push(["#pgf-file-baru", "File"]);
    if (t === "Dokumen Yang Sudah Ada") wajib.push(["#pgf-file-lama", "File"]);
    if (!hdWajib(wajib)) return;

    const tgl = v => v ? dkfDariInput(v) : "";
    const berkasBaru = $("#pgf-file-baru").files[0];
    const baru = {
      pangkat:     $("#pgf-pangkat").value,
      tmt:         tgl($("#pgf-tmt").value),
      tglSkep:     tgl($("#pgf-tgl-skep").value),
      noSkep:      $("#pgf-no-skep").value.trim(),
      tmtPegawai:  tgl($("#pgf-tmt-pegawai").value),
      tipeDokumen: t,
      file:        t === "Dokumen Baru" ? (berkasBaru ? berkasBaru.name : r.file)
                 : t === "Dokumen Yang Sudah Ada" ? $("#pgf-file-lama").value : ""
    };
    if (r) Object.assign(r, baru); else p.riwayatPangkat.push(baru);
    pgUrutkan(p);
    closeModal();
    renderEditPangkat();
    toast(r ? "Data pangkat diperbarui." : "Pangkat ditambahkan.", "ok");
  };
}

$("#pge-kembali").onclick = () => {
  renderDetailPeserta();
  go("data-peserta-detail");
};
$("#pge-tambah").onclick = () => pgModalForm(null);
$("#pge-body").addEventListener("click", e => {
  const ubah = e.target.closest("[data-pge-ubah]");
  if (ubah) return pgModalForm(+ubah.dataset.pgeUbah);
  const hapus = e.target.closest("[data-pge-hapus]");
  if (hapus) shKonfirmasi("Apakah Anda yakin ingin menghapusnya?", () => {
    const p = dpPesertaAktif;
    p.riwayatPangkat.splice(+hapus.dataset.pgeHapus, 1);
    pgUrutkan(p);
    renderEditPangkat();
    toast("Data pangkat dihapus.", "ok");
  }, true);
});

/* ================================================================ TAB DATA CACAT */
function renderTabCacatPeserta() {
  const rows  = dpPesertaAktif.dataCacat || [];
  const angka = v => v.toLocaleString("id-ID");
  const nilai = rows.reduce((s, r) => s + r.tunjangan, 0);
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Data Cacat</h3>
      <div class="page-sub" style="margin:0 0 14px">Penetapan tingkat cacat peserta beserta santunan dan tunjangannya.</div>
      <div style="margin:0 0 12px;font-size:13px;color:var(--body)">Nilai Tunjangan Cacat : <b class="t-strong" id="dpd-cacat-nilai">${esc(angka(nilai))}</b></div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>Golongan Cacat</th><th>Kriteria Cacat</th><th>Nomor Skep Cacat</th><th>Tanggal Skep Cacat</th>
            <th>TMT Skep Cacat</th><th>Jumlah Santunan</th><th>Jumlah Tunjangan</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map(r => `
            <tr>
              <td class="t-strong">${esc(r.golongan)}</td>
              <td>${esc(r.kriteria)}</td>
              <td>${esc(r.noSkep)}</td>
              <td>${esc(r.tglSkep)}</td>
              <td>${esc(r.tmtSkep)}</td>
              <td>${esc(angka(r.santunan))}</td>
              <td>${esc(angka(r.tunjangan))}</td>
            </tr>`).join("")
            : `<tr><td colspan="7"><div class="empty"><h4>Data Kosong</h4><p>Peserta ini tidak memiliki penetapan cacat.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ===================================================================== TAB PREMI */
let premiPager = { hal: 1, per: 12 };   /* 12 baris = satu tahun gaji */
const premiRp  = v => v.toLocaleString("id-ID");
const premiDes = v => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function renderTabPremiPeserta() {
  const p = dpPesertaAktif;
  lengkapiPremi(p);
  const k = p.premi.kesimpulan;
  const sel = (label, nilai, catatan) => `
    <div class="review-row" style="display:grid;grid-template-columns:minmax(160px,1fr) 1fr;gap:12px;align-items:start">
      <div class="t-strong" style="font-size:12.5px">${esc(label)}${catatan ? ` <span style="font-weight:600;font-size:11px;color:var(--muted)">${esc(catatan)}</span>` : ""}</div>
      <div style="font-size:12.5px;color:var(--body)">${esc(nilai)}</div>
    </div>`;

  $("#dpd-panel").innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 class="section-title" style="margin-bottom:6px">Riwayat Gaji Perbulan</h3>
          <div class="page-sub" style="margin:0">Gaji, iuran THT, dan hasil pengembangannya per bulan, dari yang terbaru.</div>
        </div>
        <div class="toolbar" style="margin:0">
          <button class="btn btn-ghost" id="dpd-premi-export-gaji">⤓ Export Riwayat Gaji</button>
          <button class="btn btn-ghost" id="dpd-premi-export-gs">⤓ Export Excel (Goal Seek)</button>
          <button class="btn btn-primary" id="dpd-premi-generate">⟳ Generate Premi</button>
        </div>
      </div>
      <div class="tbl-wrap">
        <table class="wide-table" style="min-width:1600px">
          <thead><tr>
            <th>Tahun</th><th>Tanggal</th><th>MKG</th><th>PKT</th><th>Gaji Pokok</th><th>Tunjangan Anak dan Istri</th>
            <th>Gaji Gross (GP+TI+TA)</th><th>Kode Jiwa</th><th>TPP</th><th>Iuran THT</th><th>Akum Iuran</th>
            <th>Akum Hasil</th><th>Saldo Akhir</th>
          </tr></thead>
          <tbody id="dpd-premi-body"></tbody>
        </table>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:10px">
        <div class="tbl-note" id="dpd-premi-count" style="margin:0"></div>
        <div id="dpd-premi-pager" style="display:flex;gap:4px"></div>
      </div>
    </div>

    <div class="card">
      <h3 class="section-title">Kesimpulan</h3>
      <div class="grid2" id="dpd-premi-kesimpulan">
        <div>
          ${sel("M1", `${premiDes(k.m1)} Tahun`)}
          ${sel("M2", `${premiDes(k.m2)} Tahun`)}
          ${sel("Formulasi Manfaat Pasti", premiDes(k.fmp))}
          ${sel("Iuran 2012", premiDes(k.iuran2012))}
          ${sel("Iuran Akhir", premiDes(k.iuranAkhir))}
          ${sel("Selisih Iuran Akhir - Iuran 2012", premiDes(k.selisih))}
          ${sel("Jumlah Manfaat", premiDes(k.jumlahManfaat))}
          ${sel("Perkiraan Goal Seek (GS) Dan Perkiraan Manfaat s/d Pensiun (PSP)", `GS : ${premiDes(k.gs)} PSP : ${premiDes(k.psp)}`)}
          ${sel("Perkiraan Pensiun", k.perkiraanPensiun)}
        </div>
        <div>
          ${sel("P1", premiDes(k.p1), "hasil ini dari mkg di floor, harusnya di round")}
          ${sel("P2", premiDes(k.p2), "hasil ini dari mkg di floor, harusnya di round")}
        </div>
      </div>
      <div class="tbl-wrap" style="margin-top:16px">
        <table>
          <thead><tr><th>TMT Mulai</th><th>Bunga Nominal</th></tr></thead>
          <tbody id="dpd-premi-bunga">${PREMI_BUNGA.map(b => `
            <tr><td>${esc(b.tmt)}</td><td>${esc(String(b.bunga))}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`;

  $("#dpd-premi-export-gaji").onclick = () => toast(`Riwayat gaji ${p.nama} diekspor ke Excel.`);
  $("#dpd-premi-export-gs").onclick   = () => toast(`Perhitungan Goal Seek ${p.nama} diekspor ke Excel.`);
  $("#dpd-premi-generate").onclick    = premiModalGenerate;
  renderRiwayatGaji();
}

function renderRiwayatGaji() {
  const rows = dpPesertaAktif.premi.riwayat;
  const pg   = pagerPotong(rows, premiPager);
  $("#dpd-premi-body").innerHTML = pg.hal.length ? pg.hal.map(r => `
    <tr>
      <td>${esc(String(r.tahun))}</td>
      <td>${esc(r.tanggal)}</td>
      <td>${esc(String(r.mkg))}</td>
      <td>${esc(r.pkt)}</td>
      <td>${esc(premiRp(r.gajiPokok))}</td>
      <td>${esc(premiRp(r.tunjAnakIstri))}</td>
      <td class="t-strong">${esc(premiRp(r.gross))}</td>
      <td>${esc(r.kodeJiwa)}</td>
      <td>${esc(premiRp(r.tpp))}</td>
      <td>${esc(premiRp(r.iuran))}</td>
      <td>${esc(premiRp(r.akumIuran))}</td>
      <td>${esc(premiRp(r.akumHasil))}</td>
      <td class="t-strong">${esc(premiRp(r.saldo))}</td>
    </tr>`).join("")
    : `<tr><td colspan="13"><div class="empty"><h4>Tidak ditemukan data yang sesuai</h4><p>Klik Generate Premi untuk membentuk riwayat gaji.</p></div></td></tr>`;
  $("#dpd-premi-count").innerHTML = pagerNote(pg, "bulan", "");
  $("#dpd-premi-pager").innerHTML = pagerHtml(premiPager, pg, "data-premi-hal");
}

/* ------------------------------------------------------- modal Generate Premi */
function premiModalGenerate() {
  const p   = dpPesertaAktif;
  const pm  = p.premi;
  const mkd = premiMkd(p);

  hdModal("Generate Premi", `${p.nama} · KPA ${p.ktpa}`, `
    <div class="grid2" style="align-items:start;gap:28px">
      <div>
        <h3 class="section-title">Riwayat Pangkat RHS</h3>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Pangkat/Gol</th><th>TMT</th></tr></thead>
            <tbody id="pm-rhs-pangkat"></tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:10px">
          <button class="btn btn-info btn-sm" id="pm-gen-pangkat">⟳ Generate Pangkat RHS berdasarkan riwayat pangkat</button>
        </div>

        <div style="border-top:1px solid var(--line);margin:18px 0"></div>

        <h3 class="section-title">Riwayat Keluarga RHS</h3>
        <div class="tbl-wrap">
          <table>
            <thead><tr>
              <th>Hubungan Keluarga</th><th>Nama</th><th>Tgl Lahir</th><th>Tgl Meninggal</th>
              <th>Tgl Menikah</th><th>Tgl Cerai</th><th>Tgl Kuliah Mulai</th><th>Tgl Kuliah Selesai</th>
            </tr></thead>
            <tbody id="pm-rhs-keluarga"></tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:10px">
          <button class="btn btn-info btn-sm" id="pm-gen-keluarga">⟳ Generate Keluarga RHS berdasarkan riwayat keluarga</button>
        </div>
      </div>

      <div>
        <h3 class="section-title">Generate Premi</h3>
        <div style="display:grid;gap:14px">
          <div class="field">
            <label class="fl" for="pm-mkd">MKD (MKG Normal)</label>
            <input class="inp" id="pm-mkd" value="${esc(`${mkd} (${mkd})`)}" readonly style="color:var(--muted)">
          </div>
          <div class="field">
            <label class="fl" for="pm-sisipan">MKG Sisipan <span class="req">*</span></label>
            <input class="inp" id="pm-sisipan" inputmode="numeric" value="${esc(pm.mkgSisipan)}">
            <div class="hint">Jika tidak ada sisipan isi dengan 0.</div>
            <div class="err-msg" hidden></div>
          </div>
          <div class="field">
            <label class="fl" for="pm-capeg">Capeg</label>
            <input class="inp" id="pm-capeg" inputmode="numeric" placeholder="Jumlah bulan" value="${esc(pm.capeg)}">
            <div class="err-msg" hidden></div>
          </div>
          <!-- hidden dipasang di pembungkus: .alert punya display sendiri yang menimpa atribut hidden -->
          <div id="pm-rhs-err" hidden><div class="alert alert-bad" style="margin:0">Generate Riwayat Pangkat RHS terlebih dahulu.</div></div>
          <div style="display:flex;justify-content:flex-end">
            <button class="btn btn-primary" id="pm-generate">⟳ Generate Premi</button>
          </div>
        </div>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="pm-tutup">Tutup</button>
    </div>`, true);

  const renderRhs = () => {
    $("#pm-rhs-pangkat").innerHTML = pm.rhsPangkat.length ? pm.rhsPangkat.map(r => `
      <tr><td class="t-strong">${esc(r.pangkat)}</td><td>${esc(r.tmt)}</td></tr>`).join("")
      : `<tr><td colspan="2" style="text-align:center;color:var(--muted)">Riwayat Pangkat RHS Kosong</td></tr>`;
    $("#pm-rhs-keluarga").innerHTML = pm.rhsKeluarga.length ? pm.rhsKeluarga.map(r => `
      <tr>
        <td>${esc(r.hubungan)}</td><td class="t-strong">${esc(r.nama)}</td><td>${esc(r.tglLahir)}</td>
        <td>${esc(r.tglMeninggal)}</td><td>${esc(r.tglMenikah)}</td><td>${esc(r.tglCerai)}</td>
        <td>${esc(r.tglKuliahMulai)}</td><td>${esc(r.tglKuliahSelesai)}</td>
      </tr>`).join("")
      : `<tr><td colspan="8" style="text-align:center;color:var(--muted)">Riwayat Keluarga RHS Kosong</td></tr>`;
  };
  renderRhs();

  $("#pm-gen-pangkat").onclick = () => {
    lengkapiRiwayatPangkat(p);
    pm.rhsPangkat = premiPangkatRhs(p);
    $("#pm-rhs-err").hidden = true;
    renderRhs();
  };
  $("#pm-gen-keluarga").onclick = () => {
    pm.rhsKeluarga = premiKeluargaRhs(p);
    renderRhs();
    if (!pm.rhsKeluarga.length) toast(`${p.nama} tidak memiliki riwayat keluarga (status belum kawin).`);
  };
  $("#pm-tutup").onclick = closeModal;
  $("#pm-generate").onclick = () => {
    const cekAngka = (id, label, wajib) => {
      const v = $(id).value.trim();
      const salah = wajib ? !/^\d+$/.test(v) : (v !== "" && !/^\d+$/.test(v));
      const f = $(id).closest(".field");
      f.classList.toggle("err", salah);
      f.querySelector(".err-msg").hidden = !salah;
      f.querySelector(".err-msg").textContent = salah ? `${label} harus berupa angka${wajib ? " (isi 0 jika tidak ada)" : ""}.` : "";
      return !salah;
    };
    const ok = [cekAngka("#pm-sisipan", "MKG Sisipan", true), cekAngka("#pm-capeg", "Capeg", false)].every(Boolean);
    $("#pm-rhs-err").hidden = pm.rhsPangkat.length > 0;
    if (!ok || !pm.rhsPangkat.length) return;

    pm.mkgSisipan = $("#pm-sisipan").value.trim();
    pm.capeg      = $("#pm-capeg").value.trim();
    Object.assign(pm, hitungPremi(p, {
      rhsPangkat: pm.rhsPangkat, rhsKeluarga: pm.rhsKeluarga, mkgSisipan: pm.mkgSisipan, capeg: pm.capeg
    }));
    premiPager.hal = 1;
    closeModal();
    renderTabPremiPeserta();
    toast(`Premi ${p.nama} berhasil digenerate — ${pm.riwayat.length} bulan gaji.`, "ok");
  };
}

$("#dpd-panel").addEventListener("click", e => {
  const hal = e.target.closest("[data-premi-hal]");
  if (hal) { premiPager.hal = +hal.dataset.premiHal; renderRiwayatGaji(); }
});

/* ============================================================= TAB CETAK KPA */
/* Sembunyikan header, kartu ringkasan, dan bar tab saat mencetak — supaya
   yang tercetak hanya kartu KPA-nya, bukan seluruh halaman Detail Peserta. */
function dpdSiapkanCetak(aktif) {
  ["#dpd-head", "#dpd-ringkas-card", "#dpd-tabs-card"].forEach(s => $(s).classList.toggle("no-print", aktif));
}

function dpKeluargaPasangan(p) {
  const k = (p.keluarga || []).find(x => x.hubungan === "ISTRI" || x.hubungan === "SUAMI");
  return k ? k.nama : "";
}

function renderTabCetakKpaPeserta() {
  const p  = dpPesertaAktif;
  const no = kpaNomor(p);
  dpdSiapkanCetak(true);
  $("#dpd-panel").innerHTML = `
    <div class="page-head no-print" style="margin-bottom:14px">
      <div>
        <h3 class="section-title" style="margin-bottom:6px">Cetak KPA</h3>
        <div class="page-sub" style="margin:0">Pratinjau Kartu Peserta ASABRI. Periksa pratinjau, lalu tekan Cetak untuk menyimpan sebagai PDF.</div>
      </div>
      <button class="btn btn-primary" id="dpd-kpa-cetak">🖶 Cetak PDF</button>
    </div>
    <div class="card print-area">
      <div class="kpa-grid">
        <div class="kpa-card">
          <i class="kpa-sudut kpa-sudut-atas" aria-hidden="true"></i>
          <i class="kpa-sudut" aria-hidden="true"></i>
          <div class="kpa-head">
            <div class="kpa-title">Kartu Peserta <b>ASABRI</b></div>
            <div class="kpa-brand">
              <img class="kpa-logo" src="logo-asabri-navy.png" alt="ASABRI">
              <div class="kpa-tagline">Sahabat Perjuangan Anda<br>Sepanjang Masa</div>
            </div>
          </div>
          <div class="kpa-body">
            <div class="kpa-info">
              <div class="kpa-nama">${esc((p.nama || "").toUpperCase())}</div>
              ${kpaBaris("☻", "NRP/NIP", p.nrp)}
              ${kpaBaris("", "Pangkat", p.pangkatAkhir)}
              ${kpaBaris("", "Unor", kpaUnor(p))}
              ${kpaBaris("♥", "Suami/Istri", dpKeluargaPasangan(p))}
            </div>
            <div class="kpa-qr-wrap">
              <div class="kpa-qr">${kpaQr(no)}</div>
              <div class="kpa-kode">${esc(no)}</div>
            </div>
          </div>
          <div class="kpa-foot">
            <span><b class="kpa-fico">✆</b>1500 043</span><i></i>
            <span><b class="kpa-fico">⌂</b>www.asabri.co.id</span>
          </div>
        </div>
      </div>
    </div>`;
  $("#dpd-kpa-cetak").onclick = () => window.print();
}

/* ======================================================== TAB RIWAYAT DOKUMEN */
function renderTabDokumenPeserta() {
  const rows = dpPesertaAktif.riwayatDokumen || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Riwayat Dokumen</h3>
      <div class="page-sub" style="margin:0 0 14px">Dokumen yang pernah diunggah atau diterbitkan untuk peserta ini.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>Tanggal Simpan</th><th>Cabang</th><th>Tipe Dokumen</th><th>Nama Peserta</th>
            <th>Nama Anggota Keluarga</th><th>Aksi</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map(r => `
            <tr>
              <td>${esc(r.tglSimpan)}</td>
              <td>${esc(r.cabang)}</td>
              <td class="t-strong">${esc(r.tipeDokumen)}</td>
              <td>${esc(r.namaPeserta)}</td>
              <td>${esc(r.namaKeluarga)}</td>
              <td><button class="btn btn-info btn-sm" data-dpd-dok-unduh="${esc(r.file)}">⤓ Unduh</button></td>
            </tr>`).join("")
            : `<tr><td colspan="6"><div class="empty"><h4>Data Kosong</h4></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ================================================ TABEL BERGAYA "DATATABLE"
   Dipakai bersama oleh Riwayat Kunjungan dan Riwayat Alih Status: dropdown
   "Tampilkan N entri", kolom Cari, header yang bisa diklik untuk mengurutkan,
   catatan jumlah baris, dan tombol Sebelumnya/Selanjutnya. */
function dtState(per) { return { per, hal: 1, cari: "", sortKey: null, sortDir: 1 }; }

function dtHitung(semua, kolom, st) {
  const q = st.cari.trim().toLowerCase();
  let rows = !q ? semua : semua.filter(r => kolom.some(k => String(k.get(r) ?? "").toLowerCase().includes(q)));
  if (st.sortKey) {
    const k = kolom.find(x => x.key === st.sortKey);
    rows = rows.slice().sort((a, b) => {
      const va = k.sortVal ? k.sortVal(a) : k.get(a), vb = k.sortVal ? k.sortVal(b) : k.get(b);
      return (va > vb ? 1 : va < vb ? -1 : 0) * st.sortDir;
    });
  }
  const total = rows.length;
  const maxHal = Math.max(1, Math.ceil(total / st.per));
  if (st.hal > maxHal) st.hal = maxHal;
  if (st.hal < 1) st.hal = 1;
  const mulai = (st.hal - 1) * st.per;
  return { total, mulai, hal: rows.slice(mulai, mulai + st.per) };
}

function dtThead(kolom, st) {
  return kolom.map(k => {
    if (k.sortable === false) return `<th>${esc(k.label)}</th>`;
    const panah = st.sortKey === k.key ? (st.sortDir === 1 ? "↑" : "↓") : "↑↓";
    return `<th data-dt-sort="${esc(k.key)}" style="cursor:pointer;white-space:nowrap;user-select:none">${esc(k.label)} <span style="opacity:.5;font-size:10px">${panah}</span></th>`;
  }).join("");
}

function dtFoot(st, pg, satuan) {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:10px">
      <div class="tbl-note" style="margin:0">Menampilkan ${pg.total ? pg.mulai + 1 : 0} sampai ${Math.min(pg.mulai + pg.hal.length, pg.total)} dari ${pg.total} ${esc(satuan)}.</div>
      <div style="display:flex;gap:6px;align-items:center">
        <button class="btn btn-ghost btn-sm" data-dt-prev${st.hal <= 1 ? " disabled" : ""}>Sebelumnya</button>
        <span style="font-size:12px;color:var(--body);padding:0 4px">${st.hal}</span>
        <button class="btn btn-ghost btn-sm" data-dt-next${st.hal >= Math.max(1, Math.ceil(pg.total / st.per)) ? " disabled" : ""}>Selanjutnya</button>
      </div>
    </div>`;
}

/* ======================================================= TAB RIWAYAT KUNJUNGAN */
let kunjunganState = dtState(20);
const KUNJUNGAN_KOLOM = [
  { key:"tanggal", label:"Tanggal Kunjungan", get:r => dpTglPanjang(r.tanggal), sortVal:r => dkfKeInput(r.tanggal) },
  { key:"jenis",   label:"Jenis Kunjungan",   get:r => r.jenis },
  { key:"status",  label:"Status Kunjungan",  get:r => r.status },
  { key:"admin",   label:"Admin Kunjungan",   get:r => r.admin },
  { key:"aksi",    label:"Aksi", sortable:false, get:() => "" }
];

function renderTabKunjunganPeserta() {
  kunjunganState = dtState(20);
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Riwayat Kunjungan</h3>
      <div class="page-sub" style="margin:0 0 14px">Catatan kunjungan peserta ke kantor cabang.</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
        <div style="font-size:12.5px;color:var(--body);display:flex;align-items:center;gap:6px">
          Tampilkan
          <select class="inp" id="dpd-kunjungan-per" style="width:70px;padding:5px 8px">
            <option value="10">10</option><option value="20" selected>20</option><option value="50">50</option>
          </select>
          entri
        </div>
        <div style="font-size:12.5px;color:var(--body);display:flex;align-items:center;gap:6px">
          Cari: <input class="inp" id="dpd-kunjungan-cari" style="width:200px;padding:5px 8px">
        </div>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>${dtThead(KUNJUNGAN_KOLOM, kunjunganState)}</tr></thead>
          <tbody id="dpd-kunjungan-body"></tbody>
        </table>
      </div>
      <div id="dpd-kunjungan-foot"></div>
    </div>`;
  renderKunjunganTabel();
}

function renderKunjunganTabel() {
  const semua = dpPesertaAktif.riwayatKunjungan || [];
  const pg = dtHitung(semua, KUNJUNGAN_KOLOM, kunjunganState);
  $("#dpd-kunjungan-body").innerHTML = pg.hal.length ? pg.hal.map(r => `
    <tr>
      <td>${esc(dpTglPanjang(r.tanggal))}</td>
      <td>${esc(r.jenis || "")}</td>
      <td>${esc(r.status)}</td>
      <td>${esc(r.admin)}</td>
      <td><button class="btn btn-info btn-sm" data-dpd-kunjungan-lihat="${semua.indexOf(r)}">👁 Lihat</button></td>
    </tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><h4>Data Kosong</h4></div></td></tr>`;
  $$("#dpd-panel thead th[data-dt-sort]").forEach(th => {
    th.innerHTML = KUNJUNGAN_KOLOM.find(k => k.key === th.dataset.dtSort).label +
      ` <span style="opacity:.5;font-size:10px">${kunjunganState.sortKey === th.dataset.dtSort ? (kunjunganState.sortDir === 1 ? "↑" : "↓") : "↑↓"}</span>`;
  });
  $("#dpd-kunjungan-foot").innerHTML = dtFoot(kunjunganState, pg, "entri");
}

function dpBukaKunjunganDetail(idx) {
  const r = (dpPesertaAktif.riwayatKunjungan || [])[idx];
  if (!r) return;
  hdModal("Sejarah Kunjungan Detail", "", `
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Tanggal</th><th>Status</th></tr></thead>
        <tbody>${r.sejarah.map(s => `
          <tr><td>${esc(dpTglSingkatHari(s.tanggal))}</td><td>${esc(s.status)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="dpd-kunjungan-tutup">Tutup</button>
    </div>`);
  $("#dpd-kunjungan-tutup").onclick = closeModal;
}
/* "Rab, 09-09-2026 20:00" dari "09-09-2026 20:00". */
const DPD_HARI = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
function dpTglSingkatHari(t) {
  const m = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}:\d{2})$/.exec(t || "");
  if (!m) return t;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return `${DPD_HARI[d.getDay()]}, ${m[1]}-${m[2]}-${m[3]} ${m[4]}`;
}

/* ================================================================ TAB E-DOSIR */
function renderTabEdosirPeserta() {
  const rows = dpPesertaAktif.edosir || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">List Dokumen</h3>
      <div class="page-sub" style="margin:0 0 14px">Berkas peserta yang sudah didigitalisasi di E-Dosir.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Nama Dokumen</th><th style="width:160px">Unduh/Lihat</th></tr></thead>
          <tbody>${rows.length ? rows.map(nama => `
            <tr>
              <td>${esc(nama)}</td>
              <td><button class="btn btn-info btn-sm" data-dpd-edosir-unduh="${esc(nama)}">DOKUMEN</button></td>
            </tr>`).join("")
            : `<tr><td colspan="2"><div class="empty"><h4>Belum ada berkas</h4></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ======================================================= TAB RIWAYAT ALIH STATUS */
let alihStatusState = dtState(20);
const ALIHSTATUS_KOLOM = [
  { key:"tanggalAlih",     label:"Tanggal Alih",      get:r => r.tanggalAlih, sortVal:r => dkfKeInput(r.tanggalAlih) },
  { key:"tipeAlih",        label:"Tipe Alih",         get:r => r.tipeAlih },
  { key:"noSkepPindah",    label:"No Skep Pindah",    get:r => r.noSkepPindah },
  { key:"tglSkepPindah",   label:"Tanggal Skep Pindah", get:r => r.tglSkepPindah, sortVal:r => dkfKeInput(r.tglSkepPindah) },
  { key:"tanggalPindah",   label:"Tanggal Pindah",    get:r => r.tanggalPindah, sortVal:r => dkfKeInput(r.tanggalPindah) },
  { key:"satuanKerjaBaru", label:"Satuan Kerja Baru", get:r => r.satuanKerjaBaru },
  { key:"nomorDps",        label:"Nomor Dps",         get:r => r.nomorDps }
];

function renderTabAlihStatusPeserta() {
  alihStatusState = dtState(20);
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Riwayat Alih Status</h3>
      <div class="page-sub" style="margin:0 0 14px">Perpindahan peserta antara ASABRI dan TASPEN.</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
        <div style="font-size:12.5px;color:var(--body);display:flex;align-items:center;gap:6px">
          Tampilkan
          <select class="inp" id="dpd-alihstatus-per" style="width:70px;padding:5px 8px">
            <option value="10">10</option><option value="20" selected>20</option><option value="50">50</option>
          </select>
          entri
        </div>
        <div style="font-size:12.5px;color:var(--body);display:flex;align-items:center;gap:6px">
          Cari: <input class="inp" id="dpd-alihstatus-cari" style="width:200px;padding:5px 8px">
        </div>
      </div>
      <div class="tbl-wrap">
        <table class="wide-table" style="min-width:1300px">
          <thead><tr>${dtThead(ALIHSTATUS_KOLOM, alihStatusState)}</tr></thead>
          <tbody id="dpd-alihstatus-body"></tbody>
        </table>
      </div>
      <div id="dpd-alihstatus-foot"></div>
    </div>`;
  renderAlihStatusTabel();
}

function renderAlihStatusTabel() {
  const semua = dpPesertaAktif.riwayatAlihStatus || [];
  const pg = dtHitung(semua, ALIHSTATUS_KOLOM, alihStatusState);
  $("#dpd-alihstatus-body").innerHTML = pg.hal.length ? pg.hal.map(r => `
    <tr>
      <td>${esc(r.tanggalAlih)}</td><td>${esc(r.tipeAlih)}</td><td>${esc(r.noSkepPindah)}</td>
      <td>${esc(r.tglSkepPindah)}</td><td>${esc(r.tanggalPindah)}</td><td>${esc(r.satuanKerjaBaru)}</td><td>${esc(r.nomorDps)}</td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Data Kosong</h4></div></td></tr>`;
  $$("#dpd-panel thead th[data-dt-sort]").forEach(th => {
    th.innerHTML = ALIHSTATUS_KOLOM.find(k => k.key === th.dataset.dtSort).label +
      ` <span style="opacity:.5;font-size:10px">${alihStatusState.sortKey === th.dataset.dtSort ? (alihStatusState.sortDir === 1 ? "↑" : "↓") : "↑↓"}</span>`;
  });
  $("#dpd-alihstatus-foot").innerHTML = dtFoot(alihStatusState, pg, "entri");
}

/* ========================================================= TAB DAFTAR REKENING */
function renderTabRekeningPeserta() {
  const rows = dpPesertaAktif.daftarRekening || [];
  const dp   = dpPesertaAktif.dapem;
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Daftar Rekening</h3>
      <div class="page-sub" style="margin:0 0 14px">Rekening bank untuk penyaluran manfaat peserta.</div>
      <div class="tbl-wrap">
        <table class="wide-table" style="min-width:1400px">
          <thead><tr>
            <th>Nopens</th><th>Nama Penerima Pensiun</th><th>Hubungan Keluarga</th><th>Nama Rekening</th>
            <th>Nomor Rekening</th><th>Mitra Bayar</th><th>Cabang Mitra Bayar</th><th>Dapem</th><th>Aksi</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map((r, i) => `
            <tr>
              <td>${esc(dp ? dp.rekening[0].nopens : "-")}</td>
              <td>${esc(dp ? dp.riwayat[0].namaPenerima : "-")}</td>
              <td>${esc(r.hubungan)}</td>
              <td class="t-strong">${esc(r.nama)}</td>
              <td>${esc(r.norek)}</td>
              <td>${esc(r.mitra)}</td>
              <td>${esc(r.cabang || "-")}</td>
              <td>${r.dapem ? `<span class="pill pill-ok">Dapem</span>` : "-"}</td>
              <td><button class="btn btn-ghost btn-sm" data-dpd-rek-dapem="${i}"${!dp || r.dapem ? " disabled" : ""} style="white-space:nowrap">✎ Set Rekening Dapem</button></td>
            </tr>`).join("")
            : `<tr><td colspan="9"><div class="empty"><h4>Belum ada rekening</h4></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ================================================================= TAB SP3R */
function renderTabSp3rPeserta() {
  const rows = dpPesertaAktif.sp3r || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 class="section-title" style="margin-bottom:6px">SP3R</h3>
          <div class="page-sub" style="margin:0">Surat Perintah Pembayaran Pengembalian Refund.</div>
        </div>
        <button class="btn btn-primary" id="dpd-sp3r-upload">⬆ Upload</button>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Dokumen</th><th style="width:120px">Aksi</th></tr></thead>
          <tbody>${rows.length ? rows.map(r => `
            <tr>
              <td>${esc(r.nama)}</td>
              <td><button class="btn btn-info btn-sm" data-dpd-sp3r-unduh="${esc(r.nama)}">⤓ Unduh</button></td>
            </tr>`).join("")
            : `<tr><td colspan="2"><div class="empty"><h4>Belum ada SP3R</h4></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
  $("#dpd-sp3r-upload").onclick = dpSp3rModalUpload;
}

function dpSp3rModalUpload() {
  hdModal("Upload SP3R", dpPesertaAktif.nama, `
    <div style="display:grid;gap:14px">
      <div class="field">
        <label class="fl" for="dpd-sp3r-file">File Dokumen <span class="req">*</span></label>
        <input class="inp" type="file" id="dpd-sp3r-file" accept=".pdf,.jpg,.jpeg,.png">
        <div class="err-msg" hidden></div>
      </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="dpd-sp3r-batal">Batal</button>
      <button class="btn btn-primary" id="dpd-sp3r-simpan">Simpan</button>
    </div>`);
  $("#dpd-sp3r-batal").onclick = closeModal;
  $("#dpd-sp3r-simpan").onclick = () => {
    if (!hdWajib([["#dpd-sp3r-file", "File Dokumen"]])) return;
    const f = $("#dpd-sp3r-file").files[0];
    dpPesertaAktif.sp3r.push({ nama: f.name });
    closeModal();
    renderTabSp3rPeserta();
    toast("Dokumen SP3R diunggah.", "ok");
  };
}

/* ============================================================= TAB CALL CENTER */
function renderTabCallCenterPeserta() {
  const rows = dpPesertaAktif.callCenter || [];
  $("#dpd-panel").innerHTML = `
    <div class="card">
      <h3 class="section-title" style="margin-bottom:6px">Call Center</h3>
      <div class="page-sub" style="margin:0 0 14px">Riwayat interaksi peserta dengan call center.</div>
      <div class="tbl-wrap">
        <table>
          <thead><tr>
            <th>Tanggal</th><th>Kanal</th><th>Nama Peserta</th><th>NRP/NIP</th><th>Pertanyaan</th>
          </tr></thead>
          <tbody>${rows.length ? rows.map(r => `
            <tr>
              <td>${esc(r.tanggal)}</td>
              <td>${esc(r.kanal)}</td>
              <td class="t-strong">${esc(r.nama)}</td>
              <td>${esc(r.nrp)}</td>
              <td>${esc(r.pertanyaan)}</td>
            </tr>`).join("")
            : `<tr><td colspan="5"><div class="empty"><h4>Belum ada interaksi</h4><p>Peserta ini belum pernah menghubungi call center.</p></div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ================================================================ EVENT WIRING */
$("#dpd-panel").addEventListener("click", e => {
  const unduhDok = e.target.closest("[data-dpd-dok-unduh]");
  if (unduhDok) return toast(`${unduhDok.dataset.dpdDokUnduh} diunduh.`, "ok");

  const lihatKunjungan = e.target.closest("[data-dpd-kunjungan-lihat]");
  if (lihatKunjungan) return dpBukaKunjunganDetail(+lihatKunjungan.dataset.dpdKunjunganLihat);

  const unduhEdosir = e.target.closest("[data-dpd-edosir-unduh]");
  if (unduhEdosir) return toast(`${unduhEdosir.dataset.dpdEdosirUnduh} diunduh.`, "ok");

  const unduhSp3r = e.target.closest("[data-dpd-sp3r-unduh]");
  if (unduhSp3r) return toast(`${unduhSp3r.dataset.dpdSp3rUnduh} diunduh.`, "ok");

  const setDapem = e.target.closest("[data-dpd-rek-dapem]");
  if (setDapem && !setDapem.disabled) {
    const r = dpPesertaAktif.daftarRekening[+setDapem.dataset.dpdRekDapem];
    if (dpPesertaAktif.dapem) {
      Object.assign(dpPesertaAktif.dapem.rekening[0], { norek: r.norek, bank: `${r.mitra}, Cabang : ${r.cabang || "-"}` });
      renderTabRekeningPeserta();
      toast(`Rekening ${r.norek} dijadikan rekening Dapem.`, "ok");
    }
    return;
  }

  const sort = e.target.closest("[data-dt-sort]");
  if (sort) {
    const key = sort.dataset.dtSort;
    if ($("#dpd-kunjungan-body")) {
      if (kunjunganState.sortKey === key) kunjunganState.sortDir *= -1; else { kunjunganState.sortKey = key; kunjunganState.sortDir = 1; }
      return renderKunjunganTabel();
    }
    if ($("#dpd-alihstatus-body")) {
      if (alihStatusState.sortKey === key) alihStatusState.sortDir *= -1; else { alihStatusState.sortKey = key; alihStatusState.sortDir = 1; }
      return renderAlihStatusTabel();
    }
  }

  const prev = e.target.closest("[data-dt-prev]");
  if (prev && !prev.disabled) {
    if ($("#dpd-kunjungan-body")) { kunjunganState.hal--; return renderKunjunganTabel(); }
    if ($("#dpd-alihstatus-body")) { alihStatusState.hal--; return renderAlihStatusTabel(); }
  }
  const next = e.target.closest("[data-dt-next]");
  if (next && !next.disabled) {
    if ($("#dpd-kunjungan-body")) { kunjunganState.hal++; return renderKunjunganTabel(); }
    if ($("#dpd-alihstatus-body")) { alihStatusState.hal++; return renderAlihStatusTabel(); }
  }
});

$("#dpd-panel").addEventListener("input", e => {
  if (e.target.id === "dpd-kunjungan-cari") { kunjunganState.cari = e.target.value; kunjunganState.hal = 1; renderKunjunganTabel(); }
  if (e.target.id === "dpd-alihstatus-cari") { alihStatusState.cari = e.target.value; alihStatusState.hal = 1; renderAlihStatusTabel(); }
});
$("#dpd-panel").addEventListener("change", e => {
  if (e.target.id === "dpd-kunjungan-per") { kunjunganState.per = +e.target.value; kunjunganState.hal = 1; renderKunjunganTabel(); }
  if (e.target.id === "dpd-alihstatus-per") { alihStatusState.per = +e.target.value; alihStatusState.hal = 1; renderAlihStatusTabel(); }
});

function renderPanelDetailPeserta() {
  const p   = dpPesertaAktif;
  const tab = PESERTA_KELOLA_TAB.find(t => t.key === dpTabAktif);

  /* Header, kartu ringkasan, dan bar tab hanya disembunyikan saat mencetak
     kalau tabnya memang Cetak KPA — direset di setiap render supaya tidak
     ikut hilang kalau peserta pindah ke tab lain lalu cetak dari sana. */
  dpdSiapkanCetak(dpTabAktif === "cetak-kpa");

  if (dpTabAktif === "keluarga")   return renderTabKeluargaPeserta();
  if (dpTabAktif === "hutang")     return renderTabHutangPeserta();
  if (dpTabAktif === "hak")        return renderTabHakPeserta();
  if (dpTabAktif === "dapem")      return renderTabDapemPeserta();
  if (dpTabAktif === "pangkat")    return renderTabPangkatPeserta();
  if (dpTabAktif === "cacat")      return renderTabCacatPeserta();
  if (dpTabAktif === "premi")      return renderTabPremiPeserta();
  if (dpTabAktif === "cetak-kpa")  return renderTabCetakKpaPeserta();
  if (dpTabAktif === "dokumen")    return renderTabDokumenPeserta();
  if (dpTabAktif === "kunjungan")  return renderTabKunjunganPeserta();
  if (dpTabAktif === "edosir")     return renderTabEdosirPeserta();
  if (dpTabAktif === "alihstatus") return renderTabAlihStatusPeserta();
  if (dpTabAktif === "rekening")   return renderTabRekeningPeserta();
  if (dpTabAktif === "callcenter") return renderTabCallCenterPeserta();
  if (dpTabAktif === "sp3r")       return renderTabSp3rPeserta();
  if (dpTabAktif === "sptb")       return renderTabSptbPeserta();
  if (dpTabAktif === "perubahan")  return renderTabPerubahanPeserta();

  if (dpTabAktif !== "profil") {
    $("#dpd-panel").innerHTML = `
      <div class="card">
        <div class="empty">
          <h4>${esc(tab.label)} belum tersedia</h4>
          <p>${esc(tab.sub)} Isinya akan menyusul sesuai referensi FSD.</p>
        </div>
      </div>`;
    return;
  }

  const pr = p.profil;
  /* Satu sel label + nilai. Nominal 0 ditulis "-" supaya tidak terbaca
     seolah-olah peserta menerima Rp 0. */
  const sel  = (label, nilai) => `
    <div class="review-row"><div class="fl">${esc(label)}</div><div class="val">${esc(nilai)}</div></div>`;
  const rupiah = v => v ? rp(v) : "-";
  const seksi = (judul, isi) => `
    <div class="card">
      <h3 class="section-title">${esc(judul)}</h3>
      <div class="grid3">${isi}</div>
    </div>`;

  $("#dpd-panel").innerHTML =
    seksi("Data Administrasi Pengajuan",
      sel("Nomor Batch", pr.nomorBatch) +
      sel("Nomor Agenda", pr.nomorAgenda) +
      sel("UNOR", pr.unor) +
      sel("Kantor Cabang Asabri", pr.kancab)) +

    seksi("Data Kepangkatan / Riwayat Dinas",
      sel("TMT Pengangkatan", dpTglPanjang(p.tmt)) +
      sel("Nomor SKEP Pengangkatan", p.noSkep) +
      sel("Tanggal SKEP Pengangkatan", dpTglPanjang(p.tglSkep)) +
      sel("Pangkat Awal", p.pangkatAwal) +
      sel("Bintang Jasa", pr.bintangJasa) +
      sel("Kesatuan Awal", pr.kesatuanAwal) +
      sel("Kesatuan", p.kesatuan) +
      sel("Kesatuan Akhir", pr.kesatuanAkhir) +
      sel("UNOR Akhir", pr.unorAkhir) +
      sel("PDW", pr.pdw) +
      sel("Perkiraan MKD", pr.perkiraanMkd) +
      sel("Masa Kerja Gaji", pr.masaKerjaGaji)) +

    seksi("Data Identitas Peserta",
      sel("Tempat Lahir", p.tempatLahir) +
      sel("Jenis Kelamin", pr.jenisKelamin) +
      sel("Status Kawin", pr.statusKawin) +
      sel("Nomor Identitas", pr.nomorIdentitas) +
      sel("NPWP", pr.npwp) +
      sel("Nama Ibu Kandung", pr.namaIbu) +
      sel("Alamat", pr.alamat) +
      sel("RT", pr.rt) +
      sel("RW", pr.rw) +
      sel("Kode Pos", pr.kodePos) +
      sel("Desa / Kelurahan", pr.desa) +
      sel("Kecamatan", pr.kecamatan) +
      sel("Kota", pr.kota) +
      sel("Provinsi", pr.provinsi) +
      sel("No Telepon", pr.telepon) +
      sel("No Handphone", pr.handphone)) +

    seksi("Data Status & Monitoring Kepesertaan",
      sel("Status Valid", p.statusValid) +
      sel("Tanggal SPTB Terakhir", dpTglPanjang(pr.tglSptbTerakhir)) +
      sel("Tanggal Hilang TMT", dpTglPanjang(pr.tglHilangTmt)) +
      sel("Tanggal Di Ketemukan", dpTglPanjang(pr.tglDitemukan)) +
      sel("Tanggal Meninggal", dpTglPanjang(pr.tglMeninggal))) +

    seksi("Data Pensiun",
      sel("NOPENS", p.nopens) +
      sel("Nomor SKEP Pensiun", p.noSkepPensiun) +
      sel("Tanggal SKEP Pensiun", dpTglPanjang(p.tglSkepPensiun)) +
      sel("Gaji Pokok Terakhir (Perkiraan)", rupiah(pr.gajiPokokTerakhir)) +
      sel("Penspok", rupiah(pr.penspok)) +
      sel("Batas Hak", dpTglPanjang(pr.batasHak)) +
      sel("Tunjangan Cacat", rupiah(pr.tunjanganCacat)) +
      sel("TMT SKPP", dpTglPanjang(pr.tmtSkpp))) +

    seksi("Data DAPEM",
      sel("Tanggal DAPEM Terakhir", dpTglPanjang(pr.tglDapemTerakhir)) +
      sel("Tanggal Pengambilan Uang Terakhir", dpTglPanjang(pr.tglAmbilUangTerakhir))) +

    `<div class="card">
      <div class="form-actions" style="border-top:0;padding-top:0;margin-top:0">
        <button class="btn btn-primary" id="dpd-mutakhir">✎ Ubah Data</button>
      </div>
    </div>`;

  $("#dpd-mutakhir").onclick = () => dupBuka(dpPesertaAktif.migrasiId, "data-peserta-detail");
}

/* Layar detail dipakai dua pintu masuk — List Peserta dan Daftar Nominatif
   Pemulihan Data Peserta — jadi tombol Kembali mengingat asalnya. */
let dpAsalDetail = "data-peserta";
$("#dpd-kembali").onclick = () => go(dpAsalDetail);
$("#dpd-tabs").addEventListener("click", e => {
  const b = e.target.closest("[data-dpd-tab]");
  if (!b) return;
  dpTabAktif = b.dataset.dpdTab;
  $$("#dpd-tabs .tab").forEach(t => t.classList.toggle("active", t.dataset.dpdTab === dpTabAktif));
  renderPanelDetailPeserta();
});

$("#dp-cari").onclick             = dpCari;
$("#dp-export-nominatif").onclick = () => toast("Daftar nominatif hasil pencarian diekspor ke Excel.");

$("#s-data-peserta").addEventListener("click", e => {
  if (e.target.closest("#dp-tambah-filter")) {
    dpBacaKriteria();
    dpKriteria.push({ tipe:0, op:0, nilai:"" });
    renderKriteriaDataPeserta();
    return;
  }
  const bHapus = e.target.closest("[data-dp-hapus]");
  if (bHapus) {
    dpBacaKriteria();
    dpKriteria.splice(+bHapus.dataset.dpHapus, 1);
    if (!dpKriteria.length) dpKriteria = [{ tipe:0, op:0, nilai:"" }];
    renderKriteriaDataPeserta();
    return;
  }
  const bPage = e.target.closest("[data-dp-page]");
  if (bPage && !bPage.disabled) { dpPage = +bPage.dataset.dpPage; renderDataPeserta(); return; }
  /* Nama peserta di tabel hasil membuka layar detail. */
  const bDetail = e.target.closest("[data-dp-detail]");
  if (bDetail) { dpBukaDetail(bDetail.dataset.dpDetail); return; }
  /* Kolom Aksi membuka form Ubah Data Peserta. */
  const bUbah = e.target.closest("[data-dp-ubah]");
  if (bUbah) dupBuka(bUbah.dataset.dpUbah, "data-peserta");
});

$("#s-data-peserta").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("[data-dp-k-nilai]")) dpCari();
});

/* ============================================ UBAH DATA PESERTA
   Form ubah untuk satu peserta, dibuka dari kolom Aksi di tabel List Peserta
   atau tombol "Ubah Data" di tab Profil. Semua isian ditampung di salinan
   kerja (dupDraft) dan baru ditulis ke DATA_PESERTA_KELOLA saat Simpan —
   Batal membuang semuanya, termasuk anggota keluarga dan rekening yang
   ditambah atau dihapus di section Data Keluarga.
   Selama form terbuka, dpPesertaAktif menunjuk ke salinan kerja supaya form
   Data Keluarga (dpFormKeluarga) ikut menulis ke salinan itu. */
let dupAsli  = null;
let dupDraft = null;
let dupAsal  = "data-peserta";
/* TMT Iuran Masuk ikut TMT Pengangkatan Pertama sampai petugas mengubahnya sendiri. */
let dupIuranMasukManual = false;
/* Isian baris tambah rekening, ditahan supaya tidak hilang saat tabel digambar ulang. */
let dupRekBaru = { anggota:"", nomor:"", mitra:"", cabang:"" };

const DUP_PDW = [...new Set(PROFIL_PDW)];

const dupOpsi = (arr, kosong, terpilih) =>
  `<option value="">${esc(kosong)}</option>` +
  arr.map(v => `<option${v === terpilih ? " selected" : ""}>${esc(v)}</option>`).join("");

/* Data contoh menyimpan kode ("LAKI-LAKI", "KAWIN", "MENINGGAL AKTIF"), form
   memakai label dropdown; keduanya diterima supaya form yang dibuka ulang
   setelah disimpan tetap terisi. */
function dupKelaminLabel(v) {
  const u = (v || "").toUpperCase();
  return SPP_JENIS_KELAMIN.find(o => o.toUpperCase() === u) || "";
}
function dupStatusKawinLabel(v) {
  if (KELUARGA_STATUS_KAWIN.includes(v)) return v;
  return { "KAWIN":"Menikah", "BELUM KAWIN":"Belum menikah",
           "JANDA":"Janda/Duda Meninggal", "DUDA":"Janda/Duda Meninggal" }[v] || "";
}
function dupStatusPesertaLabel(v) {
  return UBAH_PESERTA_STATUS.find(o => o.toUpperCase() === (v || "").toUpperCase())
      || { "MENINGGAL AKTIF":"Meninggal Dunia Aktif" }[v] || "";
}

function dupBuka(migrasiId, asal) {
  const p = DATA_PESERTA_KELOLA.find(x => x.migrasiId === migrasiId);
  if (!p) return;
  dupAsli  = p;
  dupDraft = JSON.parse(JSON.stringify(p));
  dupAsal  = asal;
  dpPesertaAktif = dupDraft;
  dupRekBaru = { anggota:"", nomor:"", mitra:"", cabang:"" };

  const d = dupDraft, pr = d.profil;
  $("#dup-crumb-peserta").textContent = d.nama;
  $$("#s-data-peserta-ubah .field.err").forEach(f => f.classList.remove("err"));
  $("#dup-nrp-err").hidden = true;

  /* ---- Data Personil ---- */
  $("#dup-kpa").value = d.ktpa;
  $("#dup-nrp").value = dkfIsi(d.nrp);
  /* Unit Organisasi diambil dari referensi UNOR yang sedang berlaku,
     termasuk entri yang baru ditambah di layar UNOR. */
  $("#dup-unor").innerHTML = `<option value="">— Silahkan Pilih Unit Organisasi —</option>` +
    unorRows.map(u => `<option value="${esc(u.kode)}">${esc(u.nama)}</option>`).join("");
  $("#dup-unor").value = pr.unorKode || UBAH_PESERTA_UNOR_ANGKATAN[d.angkatan] || "";
  $("#dup-status-personil").innerHTML = dupOpsi(SPP_STATUS_PERSONIL, "— Silahkan Pilih Status Personil —",
    pr.statusPersonil || (d.angkatan === "KEMHAN" ? "PNS" : "Prajurit"));
  $("#dup-unit-kerja").value = dkfIsi(d.kesatuan);
  $("#dup-pdw").value        = dkfIsi(pr.pdw);
  $("#dup-tmt").value        = dkfKeInput(d.tmt);
  $("#dup-tmt-iuran-masuk").value = dkfKeInput(pr.tmtIuranMasuk) || dkfKeInput(d.tmt);
  dupIuranMasukManual = !!pr.tmtIuranMasuk && pr.tmtIuranMasuk !== "-" && pr.tmtIuranMasuk !== d.tmt;
  $("#dup-tmt-iuran-akhir").value = dkfKeInput(pr.tglIuranTerakhir);
  $("#dup-status-peserta").innerHTML = dupOpsi(UBAH_PESERTA_STATUS, "— Silahkan Pilih Status Peserta —",
    dupStatusPesertaLabel(d.statusPeserta));
  $("#dup-tmt-capeg").value = dkfKeInput(pr.tmtCapeg);

  /* ---- Profil Peserta ---- */
  $("#dup-nama").value          = dkfIsi(d.nama);
  $("#dup-nama-ktp").value      = dkfIsi(pr.namaKtp);
  $("#dup-tempat-lahir").value  = dkfIsi(d.tempatLahir);
  $("#dup-tgl-lahir").value     = dkfKeInput(d.tglLahir);
  $("#dup-tgl-meninggal").value = dkfKeInput(pr.tglMeninggal);
  $("#dup-kelamin").innerHTML   = dupOpsi(SPP_JENIS_KELAMIN, "— Silahkan Pilih Jenis Kelamin —",
    dupKelaminLabel(pr.jenisKelamin));
  $("#dup-status-kawin").innerHTML = dupOpsi(KELUARGA_STATUS_KAWIN, "— Silahkan Pilih Status Kawin —",
    dupStatusKawinLabel(pr.statusKawin));
  $("#dup-nik").value        = dkfIsi(pr.nomorIdentitas);
  $("#dup-npwp").value       = dkfIsi(pr.npwp);
  $("#dup-alamat").value     = dkfIsi(pr.alamat);
  $("#dup-rt").value         = dkfIsi(pr.rt);
  $("#dup-rw").value         = dkfIsi(pr.rw);
  $("#dup-desa").value       = dkfIsi(pr.desa);
  $("#dup-kodepos").value    = dkfIsi(pr.kodePos);
  $("#dup-alamat-ktp").value = dkfIsi(pr.alamatKtp);
  $("#dup-telepon").value    = dkfIsi(pr.telepon);
  $("#dup-email").value      = dkfIsi(pr.email);
  $("#dup-hp").value         = dkfIsi(pr.handphone);
  $("#dup-flag").innerHTML   = dupOpsi(UBAH_PESERTA_FLAG, "— Silahkan Pilih Flag —", pr.flag);
  $("#dup-domisili-alamat").value  = dkfIsi(pr.domisiliAlamat);
  $("#dup-domisili-kodepos").value = dkfIsi(pr.domisiliKodePos);
  $("#dup-domisili-rt").value      = dkfIsi(pr.domisiliRt);
  $("#dup-domisili-rw").value      = dkfIsi(pr.domisiliRw);
  $("#dup-domisili-desa").value    = dkfIsi(pr.domisiliDesa);
  $("#dup-domisili-hp").value      = dkfIsi(pr.domisiliHandphone);
  $("#dup-domisili-email").value   = dkfIsi(pr.domisiliEmail);

  renderUbahKeluarga();
  go("data-peserta-ubah");
}

/* ------------------------------------------------ section Data Keluarga */
function renderUbahKeluarga() {
  const kel = dupDraft.keluarga || [];
  const t = v => esc(dkfIsi(v) || "-");

  $("#dup-keluarga-body").innerHTML = kel.length ? kel.map((k, i) => `
    <tr>
      <td>${t(k.nopens)}</td>
      <td class="t-strong">${t(k.nama)}</td>
      <td>${t(k.hubungan)}</td>
      <td>${t(k.tempatLahir)}</td>
      <td>${t(k.tglLahir)}</td>
      <td>${t(k.tglMenikah)}</td>
      <td>${t(k.tglMulaiKuliah)}</td>
      <td>${t(k.tglSelesaiKuliah)}</td>
      <td>${t(k.tglMeninggal)}</td>
      <td>${t(k.tglMulaiKerja)}</td>
      <td>${t(k.tglSelesaiKerja)}</td>
      <td>${t(k.tglBerhentiTunjang)}</td>
      <td>${t(k.tglTunjangKembali)}</td>
      <td>${t(k.pekerjaan)}</td>
      <td>${t(k.nomorIdentitas)}</td>
      <td class="stick-r"><button class="btn btn-danger btn-sm" data-dup-hapus="${i}">⌫ Hapus</button></td>
    </tr>`).join("")
    : `<tr><td colspan="16"><div class="empty"><h4>Data Keluarga Kosong</h4><p>Tambahkan anggota keluarga lewat tombol di atas.</p></div></td></tr>`;

  /* Rekening disimpan per anggota keluarga; tabel ini menjejerkan semuanya.
     Baris tambah di paling bawah memilih anggotanya lebih dulu, jadi rekening
     baru langsung menempel ke anggota yang bersangkutan dan ikut tampil di
     tab Keluarga setelah disimpan. */
  const rek = kel.flatMap(k => k.rekening || []);
  const tanpaAnggota = !kel.length;
  const mati = tanpaAnggota ? " disabled" : "";

  const baris = rek.map(r => `
    <tr>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.nomor)}</td>
      <td>${esc(r.mitra)}</td>
      <td>${esc(r.cabang)}</td>
      <td></td>
    </tr>`).join("");
  const kosong = rek.length ? "" : `
    <tr><td colspan="5"><div class="empty"><h4>Belum ada rekening keluarga</h4><p>${tanpaAnggota
      ? "Tambahkan anggota keluarga dulu, lalu rekeningnya."
      : "Tambahkan lewat baris isian di bawah."}</p></div></td></tr>`;

  const optAnggota = `<option value="">— Pilih anggota keluarga —</option>` +
    kel.map((k, i) => `<option value="${i}"${String(i) === dupRekBaru.anggota ? " selected" : ""}>${esc(k.nama)} (${esc(k.hubungan)})</option>`).join("");

  $("#dup-rekening-body").innerHTML = baris + kosong + `
    <tr>
      <td><select class="inp" id="dup-rek-anggota"${mati}>${optAnggota}</select></td>
      <td><input class="inp" id="dup-rek-nomor" value="${esc(dupRekBaru.nomor)}" placeholder="0000-00-000000"${mati}></td>
      <td><select class="inp" id="dup-rek-mitra"${mati}>${dupOpsi(DATA_MITRA_BAYAR, "— Pilih mitra bayar —", dupRekBaru.mitra)}</select></td>
      <td><input class="inp" id="dup-rek-cabang" value="${esc(dupRekBaru.cabang)}" placeholder="Nama kantor cabang mitra"${mati}></td>
      <td><button class="btn btn-primary btn-sm" id="dup-rek-tambah" style="white-space:nowrap"${mati}>+ Tambah Rekening Keluarga</button></td>
    </tr>`;
}

/* Simpan isian baris tambah rekening sebelum tabel digambar ulang. */
function dupBacaRekBaru() {
  if (!$("#dup-rek-anggota")) return;
  dupRekBaru = {
    anggota: $("#dup-rek-anggota").value,
    nomor:   $("#dup-rek-nomor").value.trim(),
    mitra:   $("#dup-rek-mitra").value,
    cabang:  $("#dup-rek-cabang").value.trim()
  };
}

function dupTambahRekening() {
  dupBacaRekBaru();
  const r = dupRekBaru;
  if (r.anggota === "" || !r.nomor || !r.mitra) {
    toast("Pilih anggota keluarga, isi Nomor Rekening, dan pilih Mitra Bayar.", "bad");
    return;
  }
  const k    = dupDraft.keluarga[+r.anggota];
  const baru = { nama: k.nama, nomor: r.nomor, mitra: r.mitra, cabang: r.cabang || "-" };
  k.rekening = (k.rekening || []).concat(baru);
  /* Kolom rekening di tab Keluarga selalu memperlihatkan entri terakhir. */
  k.namaRekening     = baru.nama;
  k.nomorRekening    = baru.nomor;
  k.mitraBayar       = baru.mitra;
  k.cabangMitraBayar = baru.cabang;
  dupRekBaru = { anggota:"", nomor:"", mitra:"", cabang:"" };
  renderUbahKeluarga();
  toast(`Rekening ${baru.nomor} ditambahkan untuk ${k.nama}.`, "ok");
}

$("#dup-tambah-keluarga").onclick = () => { dupBacaRekBaru(); dpFormKeluarga(null, "ubah"); };

$("#s-data-peserta-ubah").addEventListener("click", e => {
  const bHapus = e.target.closest("[data-dup-hapus]");
  if (bHapus) {
    dupBacaRekBaru();
    const [dihapus] = dupDraft.keluarga.splice(+bHapus.dataset.dupHapus, 1);
    dupRekBaru.anggota = "";
    renderUbahKeluarga();
    toast(`${dihapus.nama} dihapus dari daftar — tersimpan setelah menekan Simpan.`);
    return;
  }
  if (e.target.closest("#dup-rek-tambah")) dupTambahRekening();
});

/* Isian yang diperbaiki langsung melepas tanda error-nya. NRP/NIP punya
   pemeriksaan sendiri, jadi tidak ikut dilepas di sini. */
$("#s-data-peserta-ubah").addEventListener("input", e => {
  const f = e.target.closest(".field");
  if (f && e.target.id !== "dup-nrp") f.classList.remove("err");
});

/* ------------------------------------------------- field Data Personil */
/* NRP/NIP tidak boleh sama dengan milik peserta lain di List Peserta. */
function dupCekNrp() {
  const nrp  = $("#dup-nrp").value.trim();
  const lain = nrp && DATA_PESERTA_KELOLA.find(x => x !== dupAsli && x.nrp === nrp);
  $("#dup-nrp-err").hidden      = !lain;
  $("#dup-nrp-err").textContent = lain ? `NRP/NIP ini sudah terdaftar atas nama ${lain.nama}.` : "";
  $("#dup-nrp").closest(".field").classList.toggle("err", !!lain);
  return !lain;
}
$("#dup-nrp").oninput = dupCekNrp;

$("#dup-tmt").oninput = () => {
  if (!dupIuranMasukManual) $("#dup-tmt-iuran-masuk").value = $("#dup-tmt").value;
};
$("#dup-tmt-iuran-masuk").oninput = () => { dupIuranMasukManual = true; };

/* PDW: pencarian dari daftar PDW yang dikenal; isian bebas tetap diterima. */
function dupRenderPdw() {
  const q    = $("#dup-pdw").value.trim().toLowerCase();
  const hits = DUP_PDW.filter(v => !q || v.toLowerCase().includes(q));
  $("#dup-pdw-list").innerHTML = hits.map(v =>
    `<div class="autocomplete-item" data-pdw="${esc(v)}">${esc(v)}</div>`).join("");
  $("#dup-pdw-list").classList.toggle("open", hits.length > 0);
}
$("#dup-pdw").oninput = dupRenderPdw;
$("#dup-pdw").onfocus = dupRenderPdw;
$("#dup-pdw").onblur  = () => $("#dup-pdw-list").classList.remove("open");
/* mousedown + preventDefault: input tidak kehilangan fokus sebelum item terpilih */
$("#dup-pdw-list").onmousedown = e => {
  const item = e.target.closest(".autocomplete-item");
  if (!item) return;
  e.preventDefault();
  $("#dup-pdw").value = item.dataset.pdw;
  $("#dup-pdw-list").classList.remove("open");
};

/* ------------------------------------------------------- Batal & Simpan */
function dupBatal() {
  dpPesertaAktif = dupAsli;
  go(dupAsal);
}
$("#dup-kembali").onclick = dupBatal;
$("#dup-batal").onclick   = dupBatal;

$("#dup-simpan").onclick = () => {
  const wajib = [
    ["#dup-status-personil", "Status Personil"], ["#dup-unit-kerja", "Unit Kerja"],
    ["#dup-tmt", "TMT Pengangkatan Pertama"],     ["#dup-nama", "Nama"],
    ["#dup-tempat-lahir", "Tempat Lahir"],       ["#dup-tgl-lahir", "Tanggal Lahir"],
    ["#dup-kelamin", "Jenis Kelamin"]
  ];
  const kurang = wajib.filter(([id]) => !$(id).value.trim());
  wajib.forEach(([id]) => $(id).closest(".field").classList.toggle("err", !$(id).value.trim()));
  if (kurang.length) {
    toast(`Lengkapi field wajib: ${kurang.map(w => w[1]).join(", ")}.`, "bad");
    $(kurang[0][0]).focus();
    return;
  }
  if (!dupCekNrp()) {
    toast("NRP/NIP sudah terdaftar atas nama peserta lain.", "bad");
    $("#dup-nrp").focus();
    return;
  }

  const d = dupDraft, pr = d.profil;
  const teks = id => $(id).value.trim() || "-";

  /* ---- Data Personil ---- */
  d.nrp = teks("#dup-nrp");
  const unor = unorRows.find(u => u.kode === $("#dup-unor").value);
  if (unor) { pr.unorKode = unor.kode; pr.unor = unor.nama; }
  pr.statusPersonil   = $("#dup-status-personil").value;
  d.kesatuan          = teks("#dup-unit-kerja");
  pr.pdw              = teks("#dup-pdw");
  d.tmt               = dkfDariInput($("#dup-tmt").value);
  pr.tmtIuranMasuk    = dkfDariInput($("#dup-tmt-iuran-masuk").value);
  pr.tglIuranTerakhir = dkfDariInput($("#dup-tmt-iuran-akhir").value);
  /* Status Peserta disimpan sebagai kode huruf besar, sama seperti yang dipakai
     filter Status Peserta di layar pencarian. */
  const status = $("#dup-status-peserta").value;
  if (status) d.statusPeserta = { "Meninggal Dunia Aktif":"MENINGGAL AKTIF" }[status] || status.toUpperCase();
  pr.tmtCapeg = dkfDariInput($("#dup-tmt-capeg").value);

  /* ---- Profil Peserta ---- */
  d.nama            = teks("#dup-nama");
  pr.namaKtp        = teks("#dup-nama-ktp");
  d.tempatLahir     = teks("#dup-tempat-lahir");
  d.tglLahir        = dkfDariInput($("#dup-tgl-lahir").value);
  pr.tglMeninggal   = dkfDariInput($("#dup-tgl-meninggal").value);
  pr.jenisKelamin   = $("#dup-kelamin").value.toUpperCase();
  pr.statusKawin    = teks("#dup-status-kawin");
  pr.nomorIdentitas = teks("#dup-nik");
  pr.npwp      = teks("#dup-npwp");
  pr.alamat    = teks("#dup-alamat");
  pr.rt        = teks("#dup-rt");
  pr.rw        = teks("#dup-rw");
  pr.desa      = teks("#dup-desa");
  pr.kodePos   = teks("#dup-kodepos");
  pr.alamatKtp = teks("#dup-alamat-ktp");
  pr.telepon   = teks("#dup-telepon");
  pr.email     = teks("#dup-email");
  pr.handphone = teks("#dup-hp");
  if ($("#dup-flag").value) pr.flag = $("#dup-flag").value;
  pr.domisiliAlamat    = teks("#dup-domisili-alamat");
  pr.domisiliKodePos   = teks("#dup-domisili-kodepos");
  pr.domisiliRt        = teks("#dup-domisili-rt");
  pr.domisiliRw        = teks("#dup-domisili-rw");
  pr.domisiliDesa      = teks("#dup-domisili-desa");
  pr.domisiliHandphone = teks("#dup-domisili-hp");
  pr.domisiliEmail     = teks("#dup-domisili-email");

  /* Tulis balik ke baris aslinya. Objeknya tetap sama, jadi layar lain yang
     memegang referensi ke peserta ini ikut melihat perubahannya. */
  Object.assign(dupAsli, dupDraft);
  dpPesertaAktif = dupAsli;
  renderDataPeserta();
  if (dupAsal === "data-peserta-detail") renderDetailPeserta();
  go(dupAsal);
  toast(`Data peserta ${dupAsli.nama} diperbarui.`, "ok");
};

/* ============================================ SEJARAH HUTANG SELAMA INI
   Dibuka dari tautan TMT Awal Kredit / Nomor Piutang di tab Piutang layar
   Detail Peserta. Menampilkan semua pinjaman peserta kepada ASABRI (p.hutang)
   beserta rinciannya, dengan tiga aksi per baris:
     Detail — pindah ke halaman Riwayat Transaksi pinjaman itu
     Ubah   — konfirmasi, lalu pindah ke halaman Ubah Data Pinjaman
     Hapus  — konfirmasi, lalu pinjaman dibatalkan dan keluar dari daftar
              (ikut hilang dari tab Piutang karena datanya sama). */
const SH_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
let shSorot  = null;   /* baris yang diklik dari tab Piutang, disorot */
let shDetail = null;   /* pinjaman yang riwayat transaksinya sedang dibuka */
let shUbah   = null;   /* pinjaman yang sedang diubah */

/* "18-12-2007" → "Selasa, 18 Des 2007" */
function shTglHari(t) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(t || "");
  if (!m) return t || "-";
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return `${SH_HARI[d.getDay()]}, ${+m[1]} ${BULAN_ID_SHORT[+m[2] - 1]} ${m[3]}`;
}

const shAngka = v => String(v || "").replace(/\D/g, "");

/* Kolom Total di riwayat transaksi = saldo berjalan. */
function shHitungSaldo(h) {
  let saldo = 0;
  (h.transaksi || []).forEach(t => { saldo += t.pokok; t.total = saldo; });
}

function shBuka(idx) {
  lengkapiSejarahHutang(dpPesertaAktif);
  shSorot  = (dpPesertaAktif.hutang || [])[idx] || null;
  shDetail = null;
  shUbah   = null;
  /* Nama peserta di remah roti ketiga halaman Sejarah Hutang. */
  $("#sh-crumb-peserta").textContent = dpPesertaAktif.nama;
  $$(".sh-crumb-nama").forEach(el => { el.textContent = dpPesertaAktif.nama; });
  $("#sh-sub").textContent = `${dpPesertaAktif.nama} · KPA ${dpPesertaAktif.ktpa}`;
  renderSejarahHutang();
  go("sejarah-hutang");
}

function renderSejarahHutang() {
  const rows = dpPesertaAktif.hutang || [];
  $("#sh-body").innerHTML = rows.length ? rows.map((h, i) => `
    <tr${h === shSorot ? ' class="row-sorot"' : ""}>
      <td>${esc(h.tmt)}</td>
      <td class="t-strong">${esc(h.noPiutang)}</td>
      <td>${esc(h.jenis)}</td>
      <td>${esc(h.kategori || "-")}</td>
      <td>${esc(rp(h.angsuranPerbulan || 0))}</td>
      <td>${esc(rp(h.jumlah))}</td>
      <td>${esc(rp(h.sudahBayar))}</td>
      <td>${esc(rp(h.jumlahDps || 0))}</td>
      <td class="stick-r"><div style="display:flex;gap:6px">
        <button class="btn btn-info btn-sm" data-sh-detail="${i}" style="white-space:nowrap">👁 Detail</button>
        <button class="btn btn-ghost btn-sm" data-sh-ubah="${i}" style="white-space:nowrap">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-sh-hapus="${i}" style="white-space:nowrap">⌫ Hapus</button>
      </div></td>
    </tr>`).join("")
    : `<tr><td colspan="9"><div class="empty"><h4>Tidak ada pinjaman</h4><p>Peserta ini tidak punya pinjaman kepada ASABRI.</p></div></td></tr>`;

  const jml = k => rows.reduce((s, h) => s + (h[k] || 0), 0);
  $("#sh-foot").innerHTML = rows.length ? `<tr>
      <td colspan="5" style="text-align:right">Total Hutang</td>
      <td>${esc(rp(jml("jumlah")))}</td>
      <td>${esc(rp(jml("sudahBayar")))}</td>
      <td>${esc(rp(jml("jumlahDps")))}</td>
      <td class="stick-r"></td>
    </tr>` : "";
}

function renderDetailSejarahHutang() {
  if (!shDetail) return;
  const h  = shDetail;
  const tr = h.transaksi || [];
  $("#sh-detail-sub").textContent = `No Permohonan ${h.noPiutang} · ${h.jenis}`;
  /* Tanggal Rekonsiliasi hanya dimiliki transaksi piutang BUM KPR YKPP PROGSUS;
     transaksi jenis lain tidak punya nilainya dan ditulis "-". */
  $("#sh-detail-body").innerHTML = tr.length ? tr.map(t => `
    <tr>
      <td>${esc(shTglHari(t.tgl))}</td>
      <td>${esc(t.tglRekonsiliasi && t.tglRekonsiliasi !== "-" ? shTglHari(t.tglRekonsiliasi) : "-")}</td>
      <td>${esc(t.tipe)}</td>
      <td>${esc(t.keterangan)}</td>
      <td>${esc(t.tglSurat)}</td>
      <td>${esc(t.noSurat)}</td>
      <td>${esc(rp(t.bunga))}</td>
      <td>${esc(rp(t.pokok))}</td>
      <td>${esc(rp(t.total))}</td>
      <td>${esc(t.dokumen)}</td>
    </tr>`).join("")
    : `<tr><td colspan="10"><div class="empty"><h4>Belum ada transaksi</h4><p>Pinjaman ini belum punya riwayat transaksi.</p></div></td></tr>`;
  $("#sh-detail-foot").innerHTML = tr.length ? `<tr>
      <td colspan="8" style="text-align:right">Total Hutang</td>
      <td>${esc(rp(tr[tr.length - 1].total))}</td>
      <td></td>
    </tr>` : "";
}

/* Pop up konfirmasi Ya / Batal di modal bersama. */
function shKonfirmasi(pesan, lanjut, bahaya) {
  $("#modal-title").textContent = "Konfirmasi";
  $("#modal-sub").textContent   = "";
  $("#modal-body").innerHTML = `
    <div style="font-size:13px;font-weight:600;color:var(--body)">${esc(pesan)}</div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="sh-konf-batal">Batal</button>
      <button class="btn ${bahaya ? "btn-danger-solid" : "btn-primary"}" id="sh-konf-ya">Ya</button>
    </div>`;
  openModal();
  $("#sh-konf-batal").onclick = closeModal;
  $("#sh-konf-ya").onclick    = () => { closeModal(); lanjut(); };
}

function shBukaForm(h) {
  shUbah = h;
  $("#sh-form-sub").textContent = `No Permohonan ${h.noPiutang}`;
  $$("#sh-form .field.err").forEach(f => f.classList.remove("err"));
  $$("#sh-form .err-msg").forEach(e => { e.hidden = true; });

  const opsi = (arr, kosong, pilih) => `<option value="">${esc(kosong)}</option>` +
    arr.map(v => `<option${v === pilih ? " selected" : ""}>${esc(v)}</option>`).join("");
  $("#sh-f-objek").value       = dkfIsi(h.objekPensiun);
  $("#sh-f-nomor").value       = dkfIsi(h.noPiutang);
  $("#sh-f-jenis").innerHTML   = opsi(HUTANG_JENIS_PINJAMAN, "— Silahkan Pilih Jenis Pinjaman —", h.jenis);
  /* Jenis pinjaman lama (mis. "PUM KPR") belum tentu ada di pilihan — tampilkan
     sebagai keterangan supaya petugas tahu nilai sebelumnya. */
  $("#sh-f-jenis-hint").textContent = HUTANG_JENIS_PINJAMAN.includes(h.jenis) ? "" : `Jenis saat ini: ${h.jenis}`;
  $("#sh-f-kategori").innerHTML = opsi(HUTANG_KATEGORI, "— Silahkan Pilih Kategori Pinjaman —", h.kategori);
  $("#sh-f-jumlah").value      = h.jumlah ? h.jumlah.toLocaleString("id-ID") : "";
  $("#sh-f-bunga").value       = dkfIsi(h.bungaPerbulan);
  $("#sh-f-angsuran").value    = h.angsuranPerbulan ? h.angsuranPerbulan.toLocaleString("id-ID") : "";
  $("#sh-f-tmt").value         = dkfKeInput(h.tmt);
  $("#sh-f-jatuh-tempo").value = dkfKeInput(h.jatuhTempo);
  $("#sh-f-tipe").innerHTML    = opsi(HUTANG_TIPE_TRANSAKSI, "— Silahkan Pilih Type Transaksi —", h.tipeTransaksi);
  go("sejarah-hutang-ubah");
}

$("#s-sejarah-hutang").addEventListener("click", e => {
  const rows = dpPesertaAktif.hutang || [];
  const bDetail = e.target.closest("[data-sh-detail]");
  if (bDetail) {
    shDetail = rows[+bDetail.dataset.shDetail];
    renderDetailSejarahHutang();
    go("sejarah-hutang-detail");
    return;
  }
  const bUbah = e.target.closest("[data-sh-ubah]");
  if (bUbah) {
    const h = rows[+bUbah.dataset.shUbah];
    shKonfirmasi("Apakah Anda yakin ingin mengubah?", () => shBukaForm(h));
    return;
  }
  const bHapus = e.target.closest("[data-sh-hapus]");
  if (bHapus) {
    const h = rows[+bHapus.dataset.shHapus];
    shKonfirmasi("Apakah Anda yakin ingin membatalkan?", () => {
      rows.splice(rows.indexOf(h), 1);
      if (shSorot === h) shSorot = null;
      renderSejarahHutang();
      toast(`Pinjaman ${h.noPiutang} dibatalkan.`, "ok");
    }, true);
  }
});

/* Halaman Riwayat Transaksi dan Ubah Data Pinjaman sama-sama kembali ke daftar
   pinjaman; Kembali dan Batal di halaman Ubah tidak menyimpan apa pun. */
$("#shd-kembali").onclick = () => { shDetail = null; go("sejarah-hutang"); };
function shTutupForm() {
  shUbah = null;
  go("sejarah-hutang");
}
$("#shu-kembali").onclick   = shTutupForm;
$("#sh-form-batal").onclick = shTutupForm;

$("#sh-form-simpan").onclick = () => {
  const h = shUbah;
  if (!h) return;
  const tandai = (id, pesan) => {
    const f = $(id).closest(".field");
    const e = f.querySelector(".err-msg");
    f.classList.toggle("err", !!pesan);
    e.hidden = !pesan;
    e.textContent = pesan || "";
    return !!pesan;
  };
  const nomor  = $("#sh-f-nomor").value.trim();
  const jumlah = +shAngka($("#sh-f-jumlah").value);
  const tmt    = $("#sh-f-tmt").value;
  const gagal = [
    tandai("#sh-f-nomor",  nomor ? "" : "Nomer Pinjaman wajib diisi."),
    tandai("#sh-f-jumlah", !jumlah ? "Jumlah Pinjaman wajib diisi."
                         : jumlah < h.sudahBayar ? `Tidak boleh lebih kecil dari yang sudah dibayar (${rp(h.sudahBayar)}).`
                         : ""),
    tandai("#sh-f-tmt",    tmt ? "" : "TMT Pinjaman wajib diisi.")
  ].some(Boolean);
  if (gagal) { toast("Periksa kembali isian yang ditandai.", "bad"); return; }

  const teks = id => $(id).value.trim() || "-";
  h.objekPensiun     = teks("#sh-f-objek");
  h.noPiutang        = nomor;
  if ($("#sh-f-jenis").value)    h.jenis    = $("#sh-f-jenis").value;
  if ($("#sh-f-kategori").value) h.kategori = $("#sh-f-kategori").value;
  h.jumlah           = jumlah;
  h.sisa             = jumlah - h.sudahBayar;
  h.bungaPerbulan    = teks("#sh-f-bunga");
  h.angsuranPerbulan = +shAngka($("#sh-f-angsuran").value) || 0;
  h.tmt              = dkfDariInput(tmt);
  h.jatuhTempo       = dkfDariInput($("#sh-f-jatuh-tempo").value);
  if ($("#sh-f-tipe").value) h.tipeTransaksi = $("#sh-f-tipe").value;

  /* Transaksi Pengambilan mengikuti Jumlah, TMT, dan Jenis yang baru, lalu
     saldo berjalan dihitung ulang supaya tetap sama dengan Jumlah Sisa Piutang. */
  const ambil = (h.transaksi || []).find(t => t.tipe === "Pengambilan");
  if (ambil) { ambil.pokok = h.jumlah; ambil.tgl = h.tmt; ambil.keterangan = h.jenis; }
  shHitungSaldo(h);

  shUbah = null;
  renderSejarahHutang();
  go("sejarah-hutang");
  toast(`Data pinjaman ${h.noPiutang} diperbarui.`, "ok");
};

/* Kembali ke tab Piutang — digambar ulang karena isinya bisa berubah lewat Ubah/Hapus. */
$("#sh-kembali").onclick = () => {
  renderDetailPeserta();
  go("data-peserta-detail");
};

/* Tautan TMT Awal Kredit / Nomor Piutang di tab Piutang. */
$("#dpd-panel").addEventListener("click", e => {
  const b = e.target.closest("[data-dpd-hutang]");
  if (b) shBuka(+b.dataset.dpdHutang);
});

/* ============================================ DETAIL HAK/PRODUK
   Dibuka dari tautan Nama Penerima / Produk di tab Hak/Produk layar Detail
   Peserta. Empat kartu:
     Peserta Hak/Produk   — identitas penerima dan produknya
     Data Pengambilan     — kartu lipat "Pengambilan - mitra - total"
     Dokumen              — Hapus (konfirmasi) dan Edit (pop up)
     Daftar Surat Perintah — tambah surat perintah bayar; tiap surat perintah
                            punya pop up Riwayat DPS yang bisa menambah DPS baru. */
let hdHak = null;   /* transaksi Hak/Produk yang sedang dibuka */

function hdBuka(idx) {
  lengkapiDetailHak(dpPesertaAktif);
  hdHak = dpPesertaAktif.hakProduk[idx];
  $("#hd-crumb-peserta").textContent = dpPesertaAktif.nama;
  renderDetailHak();
  go("hak-detail");
}

const hdAngka = v => Number(v || 0).toLocaleString("id-ID");

function renderDetailHak() {
  const r = hdHak;
  if (!r) return;
  const sel = (label, nilai) => `
    <div class="review-row"><div class="fl">${esc(label)}</div><div class="val">${esc(nilai)}</div></div>`;
  $("#hd-sub").textContent = `${r.produk} · ${r.namaPenerima}`;

  /* 1. Peserta Hak/Produk */
  $("#hd-peserta").innerHTML =
    sel("Nama Penerima", r.namaPenerima) +
    sel("Jenis Produk/Klaim", r.produk) +
    sel("Tanggal Kejadian", shTglHari(r.tglKejadian)) +
    sel("No Identitas", r.noIdentitas) +
    sel("Hubungan Keluarga", r.hubungan) +
    sel("Besar Produk", hdAngka(r.besarProduk)) +
    sel("Mitra Bayar (Default)", r.mitraBayar);

  /* 2. Data Pengambilan — terbuka saat halaman dibuka, bisa dilipat lewat kepalanya.
     Status diambil apa adanya dari data (statusPengambilan); aturan penentunya
     belum ditetapkan, jadi sementara mengikuti contoh dari user. */
  $("#hd-pengambilan").innerHTML = `
    <div class="review-card" id="hd-pengambilan-kartu">
      <div class="review-card-head is-toggle" data-hd-toggle>
        <span>Pengambilan - ${esc(r.mitraBayar)} - ${esc(hdAngka(r.besarProduk))}</span>
        <span class="review-card-caret">⌄</span>
      </div>
      <div class="review-card-body">
        <div class="grid2" style="gap:0 24px">
          ${sel("Tanggal Pengambilan", shTglHari(r.tglPengambilan))}
          ${sel("Cabang Mitra Bayar (Default Transaksi)", r.cabangMitra)}
          ${sel("Mitra Bayar (Default Transaksi)", r.mitraBayar)}
          ${sel("Total", hdAngka(r.besarProduk))}
          ${sel("Status", r.statusPengambilan || "Belum Di Proses")}
        </div>
      </div>
    </div>`;

  /* 3. Dokumen */
  const dok = r.dokumen || [];
  $("#hd-dokumen-body").innerHTML = dok.length ? dok.map((d, i) => `
    <tr>
      <td>${esc(shTglHari(d.tgl))}</td>
      <td class="t-strong">${esc(d.nama)}</td>
      <td><div style="display:flex;gap:6px">
        <button class="btn btn-danger btn-sm" data-hd-dok-hapus="${i}">⌫ Hapus</button>
        <button class="btn btn-ghost btn-sm" data-hd-dok-edit="${i}">✎ Edit</button>
      </div></td>
    </tr>`).join("")
    : `<tr><td colspan="3"><div class="empty"><h4>Data Kosong</h4><p>Belum ada dokumen untuk transaksi ini.</p></div></td></tr>`;

  /* 4. Daftar Surat Perintah */
  const sp = r.suratPerintah || [];
  $("#hd-sp-body").innerHTML = sp.length ? sp.map((s, i) => `
    <tr>
      <td class="t-strong">${esc(s.noSP)}</td>
      <td>${esc(s.kodeBayar)}</td>
      <td>${esc(shTglHari(s.tglSP))}</td>
      <td>${esc(s.mitraBayar)}</td>
      <td>${esc(s.cabangMitra)}</td>
      <td>${esc(s.noRekAsabri)}</td>
      <td>${esc(s.namaRekening)}</td>
      <td>${esc(s.nomorRekening)}</td>
      <td>${esc(hdAngka(s.jumlahBayar))}</td>
      <td class="stick-r"><button class="btn btn-info btn-sm" data-hd-dps="${i}" style="white-space:nowrap">👁 Lihat Riwayat DPS</button></td>
    </tr>`).join("")
    : `<tr><td colspan="10"><div class="empty"><h4>Data Kosong</h4><p>Belum ada surat perintah bayar.</p></div></td></tr>`;
}

/* Isi modal bersama; `lebar` = pop up lebar untuk tabel (closeModal melepasnya). */
function hdModal(judul, sub, isi, lebar) {
  $("#modal-title").textContent = judul;
  $("#modal-sub").textContent   = sub || "";
  $("#modal-bg .modal").classList.toggle("modal-lg", !!lebar);
  $("#modal-body").innerHTML = isi;
  openModal();
}

/* Tandai isian wajib yang kosong; isian = [[selector, label, apakahAngka]]. */
function hdWajib(isian) {
  let lengkap = true;
  isian.forEach(([id, label, angka]) => {
    const v      = $(id).value.trim();
    const kosong = !v || (angka && !+shAngka(v));
    const f = $(id).closest(".field");
    const e = f.querySelector(".err-msg");
    f.classList.toggle("err", kosong);
    if (e) { e.hidden = !kosong; e.textContent = kosong ? `${label} wajib diisi.` : ""; }
    if (kosong) lengkap = false;
  });
  return lengkap;
}

/* ------------------------------------------------------------ Dokumen */
function hdEditDokumen(i) {
  const d = hdHak.dokumen[i];
  hdModal("Edit Dokumen", d.nama, `
    <div style="display:grid;gap:14px">
    <div class="field">
      <label class="fl" for="hd-dok-tgl">Tanggal</label>
      <input class="inp" type="date" id="hd-dok-tgl" value="${esc(dkfKeInput(d.tgl))}">
    </div>
    <div class="field">
      <label class="fl" for="hd-dok-nama">Nama Dokumen <span class="req">*</span></label>
      <input class="inp" id="hd-dok-nama" value="${esc(d.nama)}">
      <div class="err-msg" hidden></div>
    </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="hd-dok-batal">Batal</button>
      <button class="btn btn-primary" id="hd-dok-simpan">Simpan</button>
    </div>`);
  $("#hd-dok-batal").onclick  = closeModal;
  $("#hd-dok-simpan").onclick = () => {
    if (!hdWajib([["#hd-dok-nama", "Nama Dokumen"]])) return;
    d.nama = $("#hd-dok-nama").value.trim();
    if ($("#hd-dok-tgl").value) d.tgl = dkfDariInput($("#hd-dok-tgl").value);
    closeModal();
    renderDetailHak();
    toast(`Dokumen ${d.nama} diperbarui.`, "ok");
  };
}

/* ---------------------------------------------------- Riwayat DPS No. SP */
function hdRiwayatDps(idx) {
  const s   = hdHak.suratPerintah[idx];
  const dps = s.dps || (s.dps = []);
  hdModal("Riwayat DPS No. SP", s.noSP, `
    <div class="tbl-wrap">
      <table class="wide-table" style="min-width:1080px">
        <thead><tr>
          <th>ID DPS</th><th>Nomor DPS</th><th>Nomor Reff</th><th>Nomor Retur</th><th>Tanggal Retur</th>
          <th>Tanggal DPS</th><th>Nama Pemilik Rekening</th><th>Nomor Rekening</th><th>Jumlah</th>
        </tr></thead>
        <tbody>${dps.length ? dps.map(d => `
          <tr>
            <td>${esc(d.idDps)}</td>
            <td class="t-strong">${esc(d.nomorDps)}</td>
            <td>${esc(d.nomorReff)}</td>
            <td>${esc(d.nomorRetur)}</td>
            <td>${esc(d.tglRetur === "-" ? "-" : shTglHari(d.tglRetur))}</td>
            <td>${esc(shTglHari(d.tglDps))}</td>
            <td>${esc(d.namaPemilik)}</td>
            <td>${esc(d.nomorRekening)}</td>
            <td>${esc(hdAngka(d.jumlah))}</td>
          </tr>`).join("")
          : `<tr><td colspan="9"><div class="empty"><h4>Belum ada DPS</h4><p>Surat perintah ini belum punya DPS.</p></div></td></tr>`}
        </tbody>
      </table>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="hd-dps-tutup">Tutup</button>
      <button class="btn btn-primary" id="hd-dps-baru">+ Buat DPS Baru</button>
    </div>`, true);
  $("#hd-dps-tutup").onclick = closeModal;
  $("#hd-dps-baru").onclick  = () => hdBuatDps(idx);
}

function hdBuatDps(idx) {
  const s = hdHak.suratPerintah[idx];
  hdModal("Buat DPS Baru", `No. SP ${s.noSP}`, `
    <div style="display:grid;gap:14px">
    <div class="field">
      <label class="fl" for="hd-f-nomor">Nomor DPS <span class="req">*</span></label>
      <input class="inp" id="hd-f-nomor" placeholder="Nomor DPS">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-f-tgl">Tanggal DPS <span class="req">*</span></label>
      <input class="inp" type="date" id="hd-f-tgl">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-f-nama">Nama Rekening <span class="req">*</span></label>
      <input class="inp" id="hd-f-nama" placeholder="Nama pemilik rekening">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-f-norek">Nomor Rekening <span class="req">*</span></label>
      <input class="inp" id="hd-f-norek" placeholder="Nomor rekening">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-f-jumlah">Jumlah Bayar <span class="req">*</span></label>
      <div class="money"><span>Rp</span><input id="hd-f-jumlah" inputmode="numeric" placeholder="0"></div>
      <div class="err-msg" hidden></div>
    </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="hd-f-tutup">Tutup</button>
      <button class="btn btn-primary" id="hd-f-buat">Buat DPS</button>
    </div>`);
  /* Tutup kembali ke daftar Riwayat DPS surat perintah yang sama. */
  $("#hd-f-tutup").onclick = () => hdRiwayatDps(idx);
  $("#hd-f-buat").onclick  = () => {
    if (!hdWajib([["#hd-f-nomor", "Nomor DPS"], ["#hd-f-tgl", "Tanggal DPS"], ["#hd-f-nama", "Nama Rekening"],
                  ["#hd-f-norek", "Nomor Rekening"], ["#hd-f-jumlah", "Jumlah Bayar", true]])) return;
    /* ID DPS melanjutkan ID terbesar yang sudah ada di seluruh data. */
    const semuaId = DATA_PESERTA_KELOLA.flatMap(p => (p.hakProduk || [])
      .flatMap(h => (h.suratPerintah || []).flatMap(x => (x.dps || []).map(d => +d.idDps || 0))));
    const dps = {
      idDps:         String(Math.max(2000000, ...semuaId) + 1),
      nomorDps:      $("#hd-f-nomor").value.trim(),
      nomorReff:     `2110${String(Date.now()).slice(-10)}`,
      nomorRetur:    "-",
      tglRetur:      "-",
      tglDps:        dkfDariInput($("#hd-f-tgl").value),
      namaPemilik:   $("#hd-f-nama").value.trim(),
      nomorRekening: $("#hd-f-norek").value.trim(),
      jumlah:        +shAngka($("#hd-f-jumlah").value)
    };
    s.dps.push(dps);
    hdRiwayatDps(idx);
    toast(`DPS ${dps.nomorDps} ditambahkan ke SP ${s.noSP}.`, "ok");
  };
}

/* ------------------------------------------------- Surat Perintah Bayar */
function hdSuratPerintahBaru() {
  const r      = hdHak;
  const daftar = r.suratPerintah || (r.suratPerintah = []);
  const akhir  = daftar[daftar.length - 1] || {};
  const [, bln, thn] = dpTglHariIni().split("-");
  /* Nomor SP dan Kode Bayar dibentuk otomatis mengikuti pola data yang ada;
     Kode Bayar melanjutkan nomor urut terbesar milik peserta ini. */
  const urut = Math.max(0, ...(dpPesertaAktif.hakProduk || [])
    .flatMap(h => [h.kodeBayar, ...(h.suratPerintah || []).map(x => x.kodeBayar)])
    .map(kode => +((String(kode).match(/THT(\d+)$/) || [])[1] || 0))) + 1;
  const noSP      = `B/${String(Date.now()).slice(-6)}-AS/THT/${HAK_BULAN_ROMAWI[+bln - 1]}/${thn}`;
  const kodeBayar = `${dpPesertaAktif.ktpa}THT${urut}`;
  const mitraAwal = akhir.mitraBayar || r.mitraBayar;

  hdModal("Surat Perintah Bayar", `${r.produk} · ${r.namaPenerima}`, `
    <div style="display:grid;gap:14px">
    <div class="field">
      <label class="fl">No Surat Perintah</label>
      <input class="inp" id="hd-sp-no" value="${esc(noSP)}" disabled>
    </div>
    <div class="field">
      <label class="fl">Kode Bayar</label>
      <input class="inp" id="hd-sp-kode" value="${esc(kodeBayar)}" disabled>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-tgl">Tanggal Surat Perintah <span class="req">*</span></label>
      <input class="inp" type="date" id="hd-sp-tgl" value="${esc(dkfKeInput(dpTglHariIni()))}">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-mitra">Mitra Bayar</label>
      <select class="inp" id="hd-sp-mitra">${HAK_MITRA.map(m =>
        `<option${m.mitra === mitraAwal ? " selected" : ""}>${esc(m.mitra)}</option>`).join("")}</select>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-cabang">Cabang Mitra Bayar <span class="req">*</span></label>
      <input class="inp" id="hd-sp-cabang" value="${esc(akhir.cabangMitra || r.cabangMitra)}">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-rek-asabri">No Rekening Asabri <span class="req">*</span></label>
      <input class="inp" id="hd-sp-rek-asabri" value="${esc(akhir.noRekAsabri || HAK_REKENING_ASABRI[mitraAwal] || "")}">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-nama">Nama Rekening <span class="req">*</span></label>
      <input class="inp" id="hd-sp-nama" value="${esc(akhir.namaRekening || r.namaPenerima)}">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-norek">Nomor Rekening <span class="req">*</span></label>
      <input class="inp" id="hd-sp-norek" value="${esc(akhir.nomorRekening || "")}">
      <div class="err-msg" hidden></div>
    </div>
    <div class="field">
      <label class="fl" for="hd-sp-jumlah">Jumlah Bayar <span class="req">*</span></label>
      <div class="money"><span>Rp</span><input id="hd-sp-jumlah" inputmode="numeric" value="${esc(hdAngka(r.netto))}"></div>
      <div class="err-msg" hidden></div>
    </div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="hd-sp-batal">Batal</button>
      <button class="btn btn-primary" id="hd-sp-simpan">Simpan</button>
    </div>`);

  /* Ganti mitra → cabang dan rekening penampung ASABRI ikut menyesuaikan. */
  $("#hd-sp-mitra").onchange = () => {
    const m = HAK_MITRA.find(x => x.mitra === $("#hd-sp-mitra").value);
    if (!m) return;
    $("#hd-sp-cabang").value     = m.cabang;
    $("#hd-sp-rek-asabri").value = HAK_REKENING_ASABRI[m.mitra] || "";
  };
  $("#hd-sp-batal").onclick  = closeModal;
  $("#hd-sp-simpan").onclick = () => {
    if (!hdWajib([["#hd-sp-tgl", "Tanggal Surat Perintah"], ["#hd-sp-cabang", "Cabang Mitra Bayar"],
                  ["#hd-sp-rek-asabri", "No Rekening Asabri"], ["#hd-sp-nama", "Nama Rekening"],
                  ["#hd-sp-norek", "Nomor Rekening"], ["#hd-sp-jumlah", "Jumlah Bayar", true]])) return;
    daftar.push({
      noSP, kodeBayar,
      tglSP:         dkfDariInput($("#hd-sp-tgl").value),
      mitraBayar:    $("#hd-sp-mitra").value,
      cabangMitra:   $("#hd-sp-cabang").value.trim(),
      noRekAsabri:   $("#hd-sp-rek-asabri").value.trim(),
      namaRekening:  $("#hd-sp-nama").value.trim(),
      nomorRekening: $("#hd-sp-norek").value.trim(),
      jumlahBayar:   +shAngka($("#hd-sp-jumlah").value),
      dps: []
    });
    closeModal();
    renderDetailHak();
    toast(`Surat perintah ${noSP} ditambahkan.`, "ok");
  };
}

$("#s-hak-detail").addEventListener("click", e => {
  if (e.target.closest("[data-hd-toggle]")) {
    $("#hd-pengambilan-kartu").classList.toggle("collapsed");
    return;
  }
  const bHapus = e.target.closest("[data-hd-dok-hapus]");
  if (bHapus) {
    const d = hdHak.dokumen[+bHapus.dataset.hdDokHapus];
    shKonfirmasi(`Apakah Anda yakin ingin menghapus dokumen ${d.nama}?`, () => {
      hdHak.dokumen.splice(hdHak.dokumen.indexOf(d), 1);
      renderDetailHak();
      toast(`Dokumen ${d.nama} dihapus.`, "ok");
    }, true);
    return;
  }
  const bEdit = e.target.closest("[data-hd-dok-edit]");
  if (bEdit) { hdEditDokumen(+bEdit.dataset.hdDokEdit); return; }
  const bDps = e.target.closest("[data-hd-dps]");
  if (bDps) { hdRiwayatDps(+bDps.dataset.hdDps); return; }
  if (e.target.closest("#hd-sp-baru")) hdSuratPerintahBaru();
});

/* Kembali ke tab Hak/Produk — digambar ulang karena isinya bisa berubah. */
$("#hd-kembali").onclick = () => {
  renderDetailPeserta();
  go("data-peserta-detail");
};

/* Tautan Nama Penerima / Produk di tab Hak/Produk. */
$("#dpd-panel").addEventListener("click", e => {
  const b = e.target.closest("[data-dpd-hak-detail]");
  if (b) hdBuka(+b.dataset.dpdHakDetail);
});

/* ====================================================================== INIT */
/* Ganti role = ganti kewenangan, jadi layar yang tombolnya dibatasi role
   (UNOR, Status Peserta, Batas Usia Pensiun, Pemulihan Data
   Peserta, Daftar Nominatif, Satuan Kerja, Daerah) digambar ulang. */
$("#top-role").onchange = () => {
  toast(`Role diubah ke: ${roleSaatIni()}.`);
  renderHome();
  renderTopNotif();
  renderUnor();
  renderStatusPeserta();
  renderBup();
  renderSatuanKerja();
  renderDaerah();
  renderRuKategori();
  renderSppApproval();
  renderSppBersih();
  renderNominatif();
  nominatifTerapkanHakCetak();
};
$("#top-avatar").textContent = PENGATURAN.inisialUser;

isiPilihanKesatuan();
renderDashboard();
renderDirtyRekap();
renderClean();
renderBum();
renderBumPelunasan();
renderDistHead();
renderDist();
renderUploadRiwayat();
renderVerifikasiList();
renderApprovalList();
renderPeroranganRiwayat();
renderNominatif();
nominatifTerapkanHakCetak();
renderPremiList();
renderKpaCabang();
renderEdosirDashboard();
renderEdosirKlaim();
eduRenderDaftar();
eduRenderValidasi();
isiPilihanSptb();
renderSptb();
isiPilihanGolAlihStatus();
renderAlihStatus();
isiPilihanDataPeserta();
isiPilihanFormKeluarga();
renderDataPeserta();
renderHome();
renderTopNotif();
go("home");

/* ============================================================ PEMBENTUKAN DAPEM
   Model kerja: Periode → Run → Tahap → Temuan → Koreksi.
   Langkah tanpa keputusan dijalankan sistem (tidak diberi tombol); yang
   diberi tombol hanya temuan yang butuh keputusan manusia.                  */

/* salinan hidup — data.js dibiarkan utuh */
let dapemTahap  = DAPEM_TAHAP.map(t => ({ ...t }));
let dapemGate   = DAPEM_GATE.map(g => ({ ...g, sisa: g.temuan, catatan: "" }));
let dapemTemuan = JSON.parse(JSON.stringify(DAPEM_TEMUAN));
let dapemAktif  = { periode: DAPEM_PARAM.blnbyr, jenis: DAPEM_PARAM.jenis };
let dapemTab    = "generate";
let dapemGateAktif = null;

const PILL_STATUS = {
  "Berjalan": "pill-warn", "Draft": "pill-info", "Selesai": "pill-ok",
  "Menunggu": "pill-warn", "Siap": "pill-ok"
};
const miliar = n => n >= 1e12 ? (n / 1e12).toFixed(2).replace(".", ",") + " T"
              : n >= 1e9  ? (n / 1e9 ).toFixed(2).replace(".", ",") + " M"
              : n >= 1e6  ? (n / 1e6 ).toFixed(2).replace(".", ",") + " Jt"
              : rp(n);

/* status sebuah pemeriksaan selalu punya tiga keadaan yang dibedakan tegas —
   "bersih" TIDAK BOLEH terlihat sama dengan "belum dijalankan". */
function statusGate(g) {
  const t = dapemTahap.find(x => x.kode === g.tahap);
  if (t && t.status === "terkunci")             return { pill: "pill-info", teks: "● Belum dijalankan" };
  if (g.catatan)                                return { pill: "pill-info", teks: "Diabaikan" };
  if (g.sisa > 0)                               return { pill: "pill-warn", teks: "⚠ Perlu tindakan" };
  return                                             { pill: "pill-ok",   teks: "✓ Bersih" };
}

/* ---------------------------------------------------- daftar periode dapem */
function renderDapemList() {
  const jenis  = $("#dapem-f-jenis").value;
  const status = $("#dapem-f-status").value;
  const cari   = $("#dapem-f-cari").value.trim().toLowerCase();

  const rows = DAPEM_PERIODE.filter(d =>
    (!jenis  || d.jenis  === jenis) &&
    (!status || d.status === status) &&
    (!cari   || d.periode.includes(cari)));

  $("#dapem-body").innerHTML = rows.length ? rows.map(d => {
    const buka = d.status === "Draft"   ? `<button class="btn btn-ghost btn-sm" data-dapem-buka="${esc(d.periode)}|${esc(d.jenis)}">Mulai</button>`
               : d.status === "Selesai" ? `<button class="btn btn-info btn-sm"  data-dapem-buka="${esc(d.periode)}|${esc(d.jenis)}">Lihat</button>`
               :                          `<button class="btn btn-info btn-sm"  data-dapem-buka="${esc(d.periode)}|${esc(d.jenis)}">Buka</button>`;
    /* periode yang sudah punya baris bisa langsung dibuka datanya */
    const adaData = DAPEM_DATA.some(r => r.periode === d.periode && r.jenis === d.jenis);
    const aksi = `<div style="display:flex;gap:6px">${buka}${adaData
      ? `<button class="btn btn-ghost btn-sm" data-dapem-data="${esc(d.periode)}|${esc(d.jenis)}">Peserta</button>` : ""}</div>`;
    return `<tr>
      <td><b>${esc(d.periode)}</b></td>
      <td>${esc(d.jenis)}</td>
      <td>${esc(d.tahap)}${d.tahapNo ? ` <span style="color:var(--faint)">(${d.tahapNo}/6)</span>` : ""}</td>
      <td><span class="pill ${PILL_STATUS[d.status] || "pill-info"}">${esc(d.status)}</span></td>
      <td>${esc(d.menunggu)}</td>
      <td>${d.nopens ? d.nopens.toLocaleString("id-ID") : "—"}</td>
      <td>${d.bruto ? miliar(d.bruto) : "—"}</td>
      <td>${d.netto ? miliar(d.netto) : "—"}</td>
      <td>${d.temuan ? `<b style="color:var(--amber-ink)">${d.temuan}</b>` : "—"}</td>
      <td>${esc(d.cutoff)}</td>
      <td>${aksi}</td>
    </tr>`;
  }).join("") : `<tr><td colspan="11"><div class="empty"><h4>Tidak ada periode</h4><p>Ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  $("#dapem-note").textContent = `${rows.length} periode ditampilkan`;
}

function renderDapemMetrics() {
  const aktif  = DAPEM_PERIODE.find(d => d.status === "Berjalan");
  const temuan = dapemGate.reduce((a, g) => {
    const t = dapemTahap.find(x => x.kode === g.tahap);
    return a + (t && t.status !== "terkunci" ? g.sisa : 0);
  }, 0);
  const items = [
    { l: "Periode Berjalan", v: aktif ? `${aktif.periode} · ${aktif.jenis}` : "—", c: "navy" },
    { l: "Tahap Saat Ini",   v: aktif ? `${aktif.tahapNo} dari 6` : "—",           c: "" },
    { l: "Temuan Terbuka",   v: temuan,                                            c: temuan ? "bad" : "ok" },
    { l: "Batas Cut-off",    v: aktif ? aktif.cutoff : "—",                        c: "" }
  ];
  $("#dapem-metrics").innerHTML = items.map(m => `
    <div class="metric">
      <div class="metric-lbl">${esc(m.l)}</div>
      <div class="metric-val ${m.c}">${esc(m.v)}</div>
    </div>`).join("");
}

/* ------------------------------------------------------------ ruang kerja */
function renderDapemProses() {
  $("#dp-judul").textContent = `Pembentukan DAPEM · ${dapemAktif.jenis} · ${dapemAktif.periode}`;
  const t = dapemTahap.find(x => x.status === "aktif") || dapemTahap[dapemTahap.length - 1];
  $("#dp-sub").innerHTML = `Tahap ${t.no} dari 6 — ${esc(t.nama)} · <span class="pill pill-warn">Menunggu: ${esc(t.aktor)}</span>`;

  /* Parameter run: di proses manual nilai-nilai ini diketik ulang di ratusan
     tempat. Di sini ditetapkan sekali dan dipakai seluruh pemeriksaan. */
  const p = DAPEM_PARAM;
  const param = [
    ["Bulan Bayar Dapem", p.blnbyr], ["Bulan Pembanding", p.blnbyrPrev],
    ["Jenis Bayar", `${p.jnsbyr} — ${p.jenis}`], ["Tanggal Cut-off", p.tglCutoff],
    ["Tanggal Dapem", p.tglDapem], ["Rentang Otentikasi", `${p.otenDari} – ${p.otenSampai}`],
    ["Awal Tahun Pajak", p.tahunPajakAwal], ["Dijalankan Oleh", PENGATURAN.namaUser || "TI Manajemen Data"]
  ];
  $("#dp-param").innerHTML = param.map(([l, v]) => `
    <div class="review-row"><div class="fl">${esc(l)}</div><div class="val">${esc(v)}</div></div>`).join("");

  renderDemo();
  renderBannerTahap();

  $("#dp-tabs").innerHTML = dapemTahap.map(t => `
    <button class="tab ${t.kode === dapemTab ? "active" : ""}" data-dp-tab="${t.kode}" title="${esc(t.aktor)}">
      ${t.no} · ${esc(t.nama)}${t.status === "terkunci" ? " 🔒" : t.status === "selesai" ? " ✓" : ""}
    </button>`).join("");

  renderDapemTahap();
}

function renderDapemTahap() {
  const t = dapemTahap.find(x => x.kode === dapemTab);
  const r = DAPEM_RINGKAS[dapemTab];
  const gates = dapemGate.filter(g => g.tahap === dapemTab);
  const perlu = t.status === "terkunci" ? [] : gates.filter(g => g.sisa > 0 && !g.catatan);
  /* keputusan hanya milik lajur TI; tahap lain sekadar dilihat dari sini */
  const milikKita = laneTahap(dapemTab) === "ti";
  const sisa  = gates.filter(g => !perlu.includes(g));
  const html = [];

  if (t.status === "terkunci") html.push(`
    <div class="alert alert-info"><span>🔒</span><span>Tahap ini terkunci sampai tahap sebelumnya ditandai selesai. Isinya ditampilkan sebagai pratinjau — pemeriksaan belum dijalankan.</span></div>`);

  /* angka kontrol — menggantikan catatan jumlah baris di komentar SQL */
  html.push(`
    <div class="metrics m4">
      <div class="metric"><div class="metric-lbl">Jumlah Nopens</div>
        <div class="metric-val navy">${r.nopens.toLocaleString("id-ID")}
          ${r.delta ? `<span style="font-size:12px;color:${r.delta > 0 ? "var(--green)" : "var(--red)"}"> ${r.delta > 0 ? "+" : ""}${r.delta}</span>` : ""}
        </div></div>
      <div class="metric"><div class="metric-lbl">Bruto</div><div class="metric-val">${miliar(r.bruto)}</div></div>
      <div class="metric"><div class="metric-lbl">Netto</div><div class="metric-val">${miliar(r.netto)}</div></div>
      <div class="metric"><div class="metric-lbl">Penanggung Jawab</div><div class="metric-val" style="font-size:14px">${esc(t.aktor)}</div></div>
    </div>`);

  /* langkah otomatis — tanpa tombol, tapi tetap bisa diaudit */
  const oto = DAPEM_OTOMATIS[dapemTab] || [];
  const totalBaris = oto.reduce((a, o) => a + o.baris, 0);
  html.push(`
    <div class="card" style="margin-bottom:18px">
      <div class="head-row" style="margin-bottom:12px">
        <h3 class="card-title" style="margin:0">Dikerjakan sistem</h3>
        <div class="head-divider"></div>
        <span class="pill pill-ok">${oto.length} langkah${t.status === "terkunci" ? " (belum dijalankan)" : ` · ${totalBaris.toLocaleString("id-ID")} baris disesuaikan`}</span>
        <button class="btn btn-ghost btn-sm" style="margin-left:auto" data-dp-log="${esc(dapemTab)}">▤ Lihat Log</button>
      </div>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Langkah</th><th>Parameter</th><th>Baris Terpengaruh</th></tr></thead>
        <tbody>${oto.length ? oto.map(o => `
          <tr><td>${esc(o.nama)}</td><td style="color:var(--muted)">${esc(o.param)}</td>
              <td>${t.status === "terkunci" ? "—" : o.baris.toLocaleString("id-ID")}</td></tr>`).join("")
          : `<tr><td colspan="3"><div class="empty"><h4>Tidak ada langkah otomatis</h4><p>Seluruh pekerjaan di tahap ini butuh keputusan.</p></div></td></tr>`}
        </tbody>
      </table></div>
    </div>`);

  /* yang butuh keputusan — fokus layar */
  html.push(`
    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title">${milikKita
        ? `Perlu keputusan Anda — ${perlu.length} dari ${gates.length} pemeriksaan`
        : `Menunggu keputusan ${esc(t.aktor)} — ${perlu.length} dari ${gates.length} pemeriksaan`}</h3>
      ${!milikKita && perlu.length ? `<div class="alert alert-info"><span>ⓘ</span><span>Keputusan atas temuan ini ada di ${esc(t.aktor)}. Dari layar ini Anda hanya dapat melihat daftarnya.</span></div>` : ""}
      <div class="tbl-wrap"><table>
        <thead><tr><th style="width:76px">Kode</th><th>Pemeriksaan</th><th style="width:82px">Temuan</th><th style="width:168px">Status</th><th style="width:96px">Aksi</th></tr></thead>
        <tbody>${perlu.length ? perlu.map(g => baris_gate(g, t)).join("")
          : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada yang perlu diputuskan</h4><p>${t.status === "terkunci" ? "Pemeriksaan tahap ini belum dijalankan." : "Seluruh pemeriksaan tahap ini bersih."}</p></div></td></tr>`}
        </tbody>
      </table></div>
    </div>`);

  if (sisa.length) html.push(`
    <div class="card" style="margin-bottom:18px">
      <div class="head-row" style="margin-bottom:12px">
        <h3 class="card-title" style="margin:0">Pemeriksaan lain</h3>
        <div class="head-divider"></div>
        <span class="pill pill-info">${sisa.length} pemeriksaan</span>
      </div>
      <div class="tbl-wrap"><table>
        <thead><tr><th style="width:76px">Kode</th><th>Pemeriksaan</th><th style="width:82px">Temuan</th><th style="width:168px">Status</th><th style="width:96px">Aksi</th></tr></thead>
        <tbody>${sisa.map(g => baris_gate(g, t)).join("")}</tbody>
      </table></div>
    </div>`);

  if (dapemTab === "pajak" || dapemTab === "sipp") html.push(kartu_putaran(dapemTab));
  if (dapemTab === "sipp") html.push(kartu_berkas());
  if (dapemTab === "sipp") html.push(kartuSippDok());
  if (dapemTab === "yar")  html.push(kartuYarBaru());

  const bisa = t.status === "aktif" && perlu.length === 0;
  html.push(`
    <div class="form-actions">
      <button class="btn btn-ghost" data-dp-log="${esc(dapemTab)}">Ekspor Ringkasan Tahap</button>
      <button class="btn btn-primary" id="dp-selesai" ${bisa ? "" : "disabled"}>Tandai Tahap ${t.no} Selesai →</button>
    </div>
    ${t.status === "aktif" && perlu.length
      ? `<div class="tbl-note">${milikKita
          ? `Masih ada ${perlu.length} pemeriksaan yang perlu diputuskan sebelum tahap ini bisa ditutup.`
          : `Tahap ini baru dapat ditutup setelah ${esc(t.aktor)} mengirim hasil validasinya.`}</div>`
      : ""}`);

  $("#dp-isi").innerHTML = html.join("");
}

function baris_gate(g, t) {
  const st = statusGate(g);
  const bisaTinjau = t.status !== "terkunci" && g.sisa > 0 && dapemTemuan[g.kode];
  const label = laneTahap(g.tahap) === "ti" ? "Tinjau" : "Lihat";
  return `<tr>
    <td><b>${esc(g.kode)}</b></td>
    <td>
      <div>${esc(g.nama)}
        <span class="pill ${g.sev === "tinggi" ? "pill-bad" : "pill-info"}" style="margin-left:6px">${esc(g.sev)}</span>
      </div>
      <div style="color:var(--muted);font-size:11px;margin-top:3px">${esc(g.param)}</div>
    </td>
    <td>${t.status === "terkunci" ? "—" : `<b>${g.sisa || 0}</b>`}</td>
    <td><span class="pill ${st.pill}">${esc(st.teks)}</span></td>
    <td>${bisaTinjau
      ? `<button class="btn btn-info btn-sm" data-dp-tinjau="${esc(g.kode)}">${label}</button>`
      : `<button class="btn btn-ghost btn-sm" disabled>${label}</button>`}</td>
  </tr>`;
}

/* putaran kirim–terima dengan pihak luar — di proses manual hanya ada di email */
function kartu_putaran(kode) {
  const judul = kode === "pajak" ? "Putaran Validasi Bagian Pajak" : "Putaran Validasi SIPP";
  const rows  = DAPEM_PUTARAN[kode] || [];
  return `
    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title">${esc(judul)}</h3>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Putaran</th><th>Dikirim</th><th>Oleh</th><th>Berkas</th><th>Dibalas</th><th>Hasil</th><th>Status</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td><b>${r.putaran}</b></td><td>${esc(r.kirim)}</td><td>${esc(r.oleh)}</td>
          <td>${esc(r.berkas)}</td><td>${esc(r.balas)}</td><td>${esc(r.hasil)}</td>
          <td><span class="pill ${PILL_STATUS[r.status] || "pill-info"}">${esc(r.status)}</span></td>
        </tr>`).join("")}</tbody>
      </table></div>
      <div class="tbl-note">Hanya berkas yang datanya berubah yang dikirim ulang pada putaran berikutnya.</div>
    </div>`;
}

/* nama berkas dibentuk sistem — di proses manual diketik dan mudah salah tanggal */
function kartu_berkas() {
  return `
    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title">Berkas ADK untuk SIPP</h3>
      <div class="alert alert-info"><span>ⓘ</span><span>Penamaan berkas dibentuk otomatis dari bulan bayar dan tanggal pembentukan, sehingga tidak perlu diketik manual.</span></div>
      <div class="tbl-wrap"><table>
        <thead><tr><th>No</th><th>Jenis</th><th>Nama Berkas</th><th>Jumlah Baris</th><th>Status</th></tr></thead>
        <tbody>${DAPEM_BERKAS_SIPP.map(b => `<tr>
          <td>${b.urut}</td><td>${esc(b.jenis)}</td>
          <td style="font-family:ui-monospace,monospace;font-size:11.5px">${esc(b.nama)}</td>
          <td>${b.baris.toLocaleString("id-ID")}</td>
          <td><span class="pill ${PILL_STATUS[b.status] || "pill-info"}">${esc(b.status)}</span></td>
        </tr>`).join("")}</tbody>
      </table></div>
    </div>`;
}

/* dua langkah yang di dokumen proses tidak punya kotaknya sendiri, padahal
   menentukan peserta dibayar atau tidak */
function kartu_yar() {
  return `
    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title">Langkah Wajib Sebelum & Sesudah Unggah</h3>
      <div class="alert alert-info"><span>⚠</span><span>Kedua langkah ini tidak tercantum di bagan proses, tetapi wajib dikerjakan dan berpengaruh langsung pada pembayaran peserta.</span></div>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Urutan</th><th>Langkah</th><th>Keterangan</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>Aktifkan mode pemeliharaan</td><td>Mencegah transaksi lain masuk saat data dipindahkan ke tabel pembayaran</td><td><span class="pill pill-info">Belum</span></td></tr>
          <tr><td>2</td><td>Unggah data dapem ke tabel pembayaran</td><td>Beserta proses potong hutang dapem</td><td><span class="pill pill-info">Belum</span></td></tr>
          <tr><td>3</td><td>Tetapkan kode otentikasi</td><td>Dijamin / bayar langsung / blokir sampai peserta melakukan otentikasi</td><td><span class="pill pill-info">Belum</span></td></tr>
          <tr><td>4</td><td>Nonaktifkan mode pemeliharaan</td><td>Dikembalikan setelah seluruh proses selesai</td><td><span class="pill pill-info">Belum</span></td></tr>
        </tbody>
      </table></div>
    </div>`;
}

/* ------------------------------------------------------------ tinjau temuan */
function bukaTemuan(kode) {
  dapemGateAktif = kode;
  const g = dapemGate.find(x => x.kode === kode);
  const d = dapemTemuan[kode];
  $("#dtm-judul").textContent = `${g.kode} · ${g.nama}`;
  $("#dtm-sub").textContent   = `${dapemAktif.jenis} · ${dapemAktif.periode} — ${d.baris.length} temuan`;
  $("#dtm-aturan").lastElementChild.textContent = d.aturan;
  $("#dtm-param").textContent = "Parameter: " + g.param;
  const punyaWewenang = laneTahap(g.tahap) === "ti";
  ["#dtm-terapkan", "#dtm-abaikan", "#dtm-all", "#dtm-none"]
    .forEach(sel => $(sel).style.display = punyaWewenang ? "" : "none");
  $("#dtm-terapkan").textContent = d.aksi;
  $("#dtm-head").innerHTML = `<th style="width:34px"></th>` +
    d.kolom.map(k => `<th>${esc(k)}</th>`).join("");
  renderTemuanBody();
  go("dapem-temuan");
}

function renderTemuanBody() {
  const d = dapemTemuan[dapemGateAktif];
  $("#dtm-body").innerHTML = d.baris.map((b, i) => `
    <tr>
      <td><input type="checkbox" data-dtm-row="${i}" ${b.pilih ? "checked" : ""}></td>
      ${b.sel.map((v, j) => `<td>${j === 0 ? `<b>${esc(v)}</b>` : esc(v)}</td>`).join("")}
    </tr>`).join("");
  const n = d.baris.filter(b => b.pilih).length;
  $("#dtm-note").innerHTML = `<b>${n}</b> dari ${d.baris.length} baris terpilih. Baris yang tidak dicentang dianggap sudah benar dan tidak akan diubah.`;
  $("#dtm-terapkan").disabled = n === 0;
}

/* pratinjau dampak — rumus dapem berantai, satu perubahan merambat ke tujuh
   kolom, jadi hasilnya diperlihatkan sebelum disimpan */
function pratinjauDampak() {
  const d = dapemTemuan[dapemGateAktif];
  const g = dapemGate.find(x => x.kode === dapemGateAktif);
  const n = d.baris.filter(b => b.pilih).length;
  const contoh = d.baris.find(b => b.pilih);
  const dampak = [
    ["Pensiun pokok",   "1.058.700", "794.000"],
    ["Tunjangan anak",     "21.174",       "0"],
    ["Tunjangan beras",   "144.840",  "72.420"],
    ["Tunjangan lain",     "68.320",  "34.160"],
    ["Jumlah bruto",    "1.293.034", "900.580"],
    ["Jumlah potongan",    "21.597",  "15.880"],
    ["Jumlah netto",    "1.271.500", "884.700"]
  ];
  $("#modal-title").textContent = d.aksi;
  $("#modal-sub").textContent   = `${g.kode} · ${n} baris akan diubah pada dapem ${dapemAktif.periode}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Perubahan pada satu kolom merambat ke bruto, potongan, netto, pembulatan, dan kembali ke bruto. Berikut dampaknya pada baris pertama yang terpilih.</span></div>
    <div class="subsection-title">CONTOH DAMPAK — ${esc(contoh.sel[0])} · ${esc(contoh.sel[1])}</div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Kolom</th><th>Sebelum</th><th>Sesudah</th></tr></thead>
      <tbody>${dampak.map(([k, a, b]) => `<tr><td>${esc(k)}</td>
        <td style="color:var(--muted)">${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join("")}</tbody>
    </table></div>
    <div class="field" style="margin-top:16px">
      <label class="fl" for="dtm-alasan">Alasan / nomor tiket <span class="req">*</span></label>
      <input class="inp" id="dtm-alasan" placeholder="Contoh: hasil validasi Kepesertaan 20 Jun 2026 / #23817">
      <div class="hint">Alasan tersimpan bersama nilai lama, sehingga koreksi bisa ditelusuri kembali.</div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="dtm-batal">Batal</button>
      <button class="btn btn-primary" id="dtm-konfirm">Terapkan ke ${n} baris</button>
    </div>`;
  openModal();
  $("#dtm-batal").onclick = closeModal;
  $("#dtm-konfirm").onclick = () => {
    const alasan = $("#dtm-alasan").value.trim();
    if (!alasan) { toast("Alasan wajib diisi.", "bad"); $("#dtm-alasan").focus(); return; }
    d.baris = d.baris.filter(b => !b.pilih);
    g.sisa  = d.baris.length;
    closeModal();
    toast(`${n} baris diperbaiki pada ${g.kode}.`, "ok");
    if (!d.baris.length) { renderDapemProses(); go("dapem-proses"); }
    else renderTemuanBody();
  };
}

function abaikanTemuan() {
  const d = dapemTemuan[dapemGateAktif];
  const g = dapemGate.find(x => x.kode === dapemGateAktif);
  const n = d.baris.filter(b => b.pilih).length;
  if (!n) { toast("Belum ada baris yang dipilih.", "bad"); return; }
  $("#modal-title").textContent = "Abaikan temuan";
  $("#modal-sub").textContent   = `${g.kode} · ${n} baris akan ditandai sudah benar`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Temuan yang diabaikan tetap tercatat beserta alasannya, dan akan muncul kembali pada periode berikutnya bila kondisinya masih sama.</span></div>
    <div class="field">
      <label class="fl" for="dtm-alasan2">Alasan diabaikan <span class="req">*</span></label>
      <input class="inp" id="dtm-alasan2" placeholder="Contoh: sudah sesuai, kelebihan potong periode lalu">
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="dtm-batal2">Batal</button>
      <button class="btn btn-primary" id="dtm-konfirm2">Abaikan ${n} baris</button>
    </div>`;
  openModal();
  $("#dtm-batal2").onclick = closeModal;
  $("#dtm-konfirm2").onclick = () => {
    const alasan = $("#dtm-alasan2").value.trim();
    if (!alasan) { toast("Alasan wajib diisi.", "bad"); $("#dtm-alasan2").focus(); return; }
    d.baris = d.baris.filter(b => !b.pilih);
    g.sisa  = d.baris.length;
    closeModal();
    toast(`${n} baris diabaikan dengan alasan tercatat.`);
    if (!d.baris.length) { renderDapemProses(); go("dapem-proses"); }
    else renderTemuanBody();
  };
}

function logEksekusi(tahapKode) {
  const t = dapemTahap.find(x => x.kode === tahapKode);
  const oto = DAPEM_OTOMATIS[tahapKode] || [];
  $("#modal-title").textContent = "Log Eksekusi";
  $("#modal-sub").textContent   = `Tahap ${t.no} · ${t.nama} — dapem ${dapemAktif.periode}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Seluruh langkah otomatis tercatat lengkap dengan parameter dan jumlah baris terpengaruh, sehingga hasilnya tetap bisa diperiksa tanpa membuka basis data.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Waktu</th><th>Langkah</th><th>Parameter</th><th>Baris</th><th>Oleh</th></tr></thead>
      <tbody>${oto.map((o, i) => `<tr>
        <td>16 Jun 2026 ${String(8 + i).padStart(2, "0")}:${String(12 + i * 7).padStart(2, "0")}</td>
        <td>${esc(o.nama)}</td><td style="color:var(--muted)">${esc(o.param)}</td>
        <td>${o.baris.toLocaleString("id-ID")}</td><td>Sistem</td></tr>`).join("")}</tbody>
    </table></div>`;
  openModal();
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  const buka = e.target.closest("[data-dapem-buka]");
  if (buka) {
    const [periode, jenis] = buka.dataset.dapemBuka.split("|");
    dapemAktif = { periode, jenis };
    dapemTab = (dapemTahap.find(t => t.status === "aktif") || dapemTahap[0]).kode;
    renderDapemProses();
    go("dapem-proses");
    return;
  }
  const tab = e.target.closest("[data-dp-tab]");
  if (tab) { dapemTab = tab.dataset.dpTab; renderDapemProses(); return; }

  const tinjau = e.target.closest("[data-dp-tinjau]");
  if (tinjau) { bukaTemuan(tinjau.dataset.dpTinjau); return; }

  const log = e.target.closest("[data-dp-log]");
  if (log) { logEksekusi(log.dataset.dpLog); return; }

  if (e.target.id === "dp-selesai") {
    const t = dapemTahap.find(x => x.kode === dapemTab);
    t.status = "selesai";
    const next = dapemTahap.find(x => x.no === t.no + 1);
    if (next) { next.status = "aktif"; dapemTab = next.kode; toast(`Tahap ${t.no} selesai. Tahap ${next.no} dibuka.`, "ok"); }
    else toast("Seluruh tahap selesai. Rekap III siap dicek Keuangan.", "ok");
    renderDapemProses();
    renderDapemMetrics();
    return;
  }
  if (e.target.id === "dapem-baru") { toast("Periode baru dibuat sebagai draft."); return; }
});

document.addEventListener("change", e => {
  const row = e.target.closest("[data-dtm-row]");
  if (row) {
    dapemTemuan[dapemGateAktif].baris[+row.dataset.dtmRow].pilih = row.checked;
    renderTemuanBody();
  }
});

["dapem-f-jenis", "dapem-f-status", "dapem-f-cari"].forEach(id => {
  const el = $("#" + id);
  if (el) el.addEventListener("input", renderDapemList);
});

/* ======================================================== PEMBENTUKAN NON DAPEM
   Sepuluh langkah F1.2.1–F1.2.10 dikelompokkan menjadi lima kartu berurutan.
   Kartu berikutnya baru terbuka setelah kartu sebelumnya bersih — di dokumen
   proses syarat ini tertulis tegas: "jika tidak ada selisih maka melanjutkan".
   Beda mendasar dengan dapem: di sini Pajak MENARIK sendiri datanya, bukan
   dikirimi berkas, sehingga TI hanya bisa menginformasikan lalu menunggu.     */

let nd = {
  selisih:      NONDAPEM_SELISIH.map(r => ({ ...r })),
  gate:         NONDAPEM_GATE.map(g => ({ ...g, sisa: g.temuan, catatan: "" })),
  temuan:       JSON.parse(JSON.stringify(NONDAPEM_TEMUAN)),
  hitung:       NONDAPEM_HITUNG.map(h => ({ ...h, selesai: false })),
  backup:       false,
  infoPajak:    false,
  balikan:      false,
  infoKeuangan: false
};
let ndGateAktif = null;

/* tone lajur ditulis lokal — JENIS_TONE baru dibuat di blok setelah ini */
const ND_TONE = {
  "dalam sistem":    "pill-info",
  "luar sistem":     "pill-warn",
  "luar organisasi": "pill-bad"
};

/* angka temuan disamakan dengan jumlah baris contoh yang tersedia, supaya
   kolom Temuan tidak pernah berbeda dengan isi tabelnya */
nd.gate.forEach(g => {
  if (g.kode === "N-01") { g.temuan = nd.selisih.length; g.sisa = nd.selisih.length; return; }
  const d = nd.temuan[g.kode];
  if (d) { g.temuan = d.baris.length; g.sisa = d.baris.length; }
});

/* ------------------------------------------------- keadaan tiap langkah */
const ndBersih = () => nd.gate.filter(g => g.kode !== "N-01").every(g => g.sisa === 0);

function ndLangkah() {
  if (nd.selisih.length)                                    return 1;  /* F1.2.1 · F1.2.2 */
  if (!ndBersih())                                          return 2;  /* F1.2.3          */
  if (!nd.backup || !nd.infoPajak)                          return 3;  /* F1.2.4 · F1.2.5 */
  if (!nd.balikan)                                          return 4;  /* F1.2.6 · F1.2.7 */
  if (!nd.hitung.every(h => h.selesai) || !nd.infoKeuangan)  return 5;  /* F1.2.8 · F1.2.9 */
  return 6;                                                            /* F1.2.10        */
}

const ND_JUDUL = ["", "Rekonsiliasi Ringkasan vs Rincian", "Kelengkapan Data",
                  "Backup & Penyerahan ke Bagian Pajak", "Validasi Bagian Pajak",
                  "Perhitungan Ulang & Penyerahan ke Keuangan"];

/* bola sedang di tangan siapa */
const ndLane = () => {
  const l = ndLangkah();
  return l <= 3 ? "ti" : l === 4 ? "pajak" : l === 5 ? "ti" : "keuangan";
};

/* ------------------------------------------------------------ layar utama */
function renderNondapem() {
  const p = NONDAPEM_PARAM;
  $("#nd-param").innerHTML = [
    ["Bulan Bayar Non Dapem",  p.blnbyr],
    ["Dibentuk Bersama Dapem", p.blnbyrDapem],
    ["Jenis Bayar",            p.jnsbyr]
  ].map(([l, v]) => `<div class="review-row"><div class="fl">${esc(l)}</div><div class="val">${esc(v)}</div></div>`).join("");
  $("#nd-param-note").textContent =
    `Bulan bayar non dapem selalu satu bulan di belakang dapem yang sedang dikerjakan — ${p.blnbyr} ditarik saat dapem ${p.blnbyrDapem} dibentuk. Hanya bulan bayar yang berubah tiap periode.`;

  const r = NONDAPEM_RINGKAS;
  $("#nd-metrics").innerHTML = [
    { l: "Jumlah Nopens",           v: r.nopens.toLocaleString("id-ID"),  c: "navy" },
    { l: "Pensiun Pertama (10)",    v: r.jenis10.toLocaleString("id-ID"), c: "" },
    { l: "Kekurangan Pensiun (11)", v: r.jenis11.toLocaleString("id-ID"), c: "" },
    { l: "Uang Duka Wafat (12)",    v: r.jenis12.toLocaleString("id-ID"), c: "" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  renderNdDemo();
  renderNdBanner();
  renderNdIsi();
}

/* kerangka kartu — nomor langkah + indeks proses supaya mudah dicocokkan
   dengan dokumen Business Process Non Dapem */
function ndKartu(no, judul, fidx, isi, terkunci) {
  return `<div class="card" style="margin-bottom:18px">
    <div class="head-row" style="margin-bottom:12px">
      <h3 class="card-title" style="margin:0">${no}. ${esc(judul)}</h3>
      <div class="head-divider"></div>
      <span class="pill pill-info">${esc(fidx)}</span>
      ${terkunci ? `<span class="pill pill-info" style="margin-left:auto">🔒 Terkunci</span>` : ""}
    </div>
    ${terkunci ? `<div class="alert alert-info"><span>🔒</span><span>Langkah ini terbuka setelah langkah sebelumnya bersih. Isinya ditampilkan sebagai pratinjau — belum dijalankan.</span></div>` : ""}
    ${isi}
  </div>`;
}

function renderNdIsi() {
  $("#nd-isi").innerHTML = [ndKartu1(), ndKartu2(), ndKartu3(), ndKartu4(), ndKartu5()].join("");
}

/* ------------------------------------------- 1. rekonsiliasi (F1.2.1 · F1.2.2) */
function ndKartu1() {
  const n = nd.selisih.filter(r => r.pilih).length;
  const isi = `
    <div class="alert alert-info"><span>ⓘ</span><span>Membandingkan <b>AP3_TBL_YAR_ALL</b> (ringkasan) dengan <b>yan_yar_all_detil</b> (rincian) untuk jenis bayar 11. Hanya baris yang berselisih yang ditampilkan — sebelumnya dua tabel ini ditarik lalu dicocokkan di Excel.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th style="width:34px"></th><th>Nopens</th><th>Nama</th><th>Jenis Bayar</th>
        <th>Bruto Ringkasan</th><th>Bruto Rincian</th><th>Selisih</th><th>Dugaan Sebab</th></tr></thead>
      <tbody>${nd.selisih.length ? nd.selisih.map((r, i) => `<tr>
        <td><input type="checkbox" data-nd-row="${i}" ${r.pilih ? "checked" : ""}></td>
        <td><b>${esc(r.nopens)}</b></td><td>${esc(r.nama)}</td><td>${esc(r.jenis)}</td>
        <td>${esc(r.ringkasan)}</td>
        <td>${r.rincianKosong ? `<span style="color:var(--red)">tidak ada rincian</span>` : esc(r.rincian)}</td>
        <td>${esc(r.selisih ?? "—")}</td>
        <td style="color:var(--muted)">${esc(r.sebab)}</td></tr>`).join("")
      : `<tr><td colspan="8"><div class="empty"><h4>Tidak ada selisih</h4><p>Ringkasan dan rincian sudah sama untuk seluruh nopens.</p></div></td></tr>`}
      </tbody>
    </table></div>
    ${nd.selisih.length ? `
      <div class="tbl-note"><b>${n}</b> dari ${nd.selisih.length} baris terpilih. Baris yang tidak dicentang dianggap sudah benar.</div>
      <div class="form-actions">
        <button class="btn btn-ghost" id="nd-abaikan" ${n ? "" : "disabled"}>Abaikan terpilih…</button>
        <button class="btn btn-primary" id="nd-samakan" ${n ? "" : "disabled"}>Samakan nomor pengajuan</button>
      </div>` : ""}`;
  return ndKartu(1, ND_JUDUL[1], "F1.2.1 · F1.2.2", isi, false);
}

/* ---------------------------------------- 2. kelengkapan data (F1.2.3) */
function ndKartu2() {
  const kunci = nd.selisih.length > 0;
  const isi = `
    <div class="tbl-wrap"><table>
      <thead><tr><th style="width:76px">Kode</th><th>Pemeriksaan</th><th style="width:82px">Temuan</th>
        <th style="width:168px">Status</th><th style="width:96px">Aksi</th></tr></thead>
      <tbody>${nd.gate.map(g => ndBarisGate(g, kunci)).join("")}</tbody>
    </table></div>
    <div class="tbl-note" style="text-align:left">N-01 mengikuti sisa selisih pada langkah 1. N-02 dan N-03 bersih pada periode ini, jadi tidak punya rincian untuk ditinjau.</div>`;
  return ndKartu(2, ND_JUDUL[2], "F1.2.3", isi, kunci);
}

function ndBarisGate(g, kunci) {
  const st = kunci      ? { pill: "pill-info", teks: "● Belum dijalankan" }
           : g.catatan  ? { pill: "pill-info", teks: "Diabaikan" }
           : g.sisa > 0 ? { pill: "pill-warn", teks: "⚠ Perlu tindakan" }
                        : { pill: "pill-ok",   teks: "✓ Bersih" };
  const bisa = !kunci && g.sisa > 0 && nd.temuan[g.kode];
  return `<tr>
    <td><b>${esc(g.kode)}</b></td>
    <td>
      <div>${esc(g.nama)}
        <span class="pill ${g.sev === "tinggi" ? "pill-bad" : "pill-info"}" style="margin-left:6px">${esc(g.sev)}</span>
      </div>
      <div style="color:var(--muted);font-size:11px;margin-top:3px">${esc(g.param)}</div>
    </td>
    <td>${kunci ? "—" : `<b>${g.sisa || 0}</b>`}</td>
    <td><span class="pill ${st.pill}">${esc(st.teks)}</span></td>
    <td>${bisa ? `<button class="btn btn-info btn-sm" data-nd-gate="${esc(g.kode)}">Tinjau</button>`
               : `<button class="btn btn-ghost btn-sm" disabled>Tinjau</button>`}</td>
  </tr>`;
}

/* -------------------------------- 3. backup & serah ke pajak (F1.2.4 · F1.2.5) */
function ndKartu3() {
  const kunci = nd.selisih.length > 0 || !ndBersih();
  const b = NONDAPEM_BACKUP;
  const isi = `
    <div class="alert alert-warn"><span>⚠</span><span>Backup tidak tercantum sebagai kotak keputusan di bagan proses, tetapi wajib dikerjakan sebelum data diserahkan ke Pajak — begitu PPh diperbarui, nilai lamanya hanya ada di salinan ini.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th style="width:64px">Urutan</th><th>Langkah</th><th>Keterangan</th>
        <th style="width:110px">Baris</th><th style="width:120px">Status</th><th style="width:130px">Aksi</th></tr></thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>Backup data non dapem ke DB Dev</td>
          <td style="color:var(--muted)">${esc(b.sumber)} → ${esc(b.tujuan)}
            <div style="font-family:ui-monospace,monospace;font-size:11px;margin-top:3px">${esc(b.param)}</div></td>
          <td>${nd.backup ? b.baris.toLocaleString("id-ID") : "—"}</td>
          <td><span class="pill ${nd.backup ? "pill-ok" : "pill-info"}">${nd.backup ? "✓ Selesai" : "Belum"}</span></td>
          <td>${nd.backup ? `<button class="btn btn-ghost btn-sm" disabled>Selesai</button>`
                          : `<button class="btn btn-info btn-sm" id="nd-backup" ${kunci ? "disabled" : ""}>Jalankan</button>`}</td>
        </tr>
        <tr>
          <td>2</td>
          <td>Informasikan ke Bagian Pajak</td>
          <td style="color:var(--muted)">Pajak menarik sendiri datanya dari ${esc(NONDAPEM_PUTARAN.sumber)}</td>
          <td>—</td>
          <td><span class="pill ${nd.infoPajak ? "pill-ok" : "pill-info"}">${nd.infoPajak ? "✓ Sudah" : "Belum"}</span></td>
          <td>${nd.infoPajak ? `<button class="btn btn-ghost btn-sm" disabled>Sudah</button>`
                             : `<button class="btn btn-info btn-sm" id="nd-info-pajak" ${nd.backup && !kunci ? "" : "disabled"}>Informasikan</button>`}</td>
        </tr>
      </tbody>
    </table></div>`;
  return ndKartu(3, ND_JUDUL[3], "F1.2.4 · F1.2.5", isi, kunci);
}

/* ------------------------------------ 4. validasi pajak (F1.2.6 · F1.2.7) */
function ndKartu4() {
  const kunci = !nd.infoPajak;
  const P = NONDAPEM_PUTARAN;
  const isi = `
    <div class="alert alert-info"><span>ⓘ</span><span>Pada non dapem, Bagian Pajak <b>menarik sendiri</b> datanya — tidak ada berkas yang dikirim dari sini. Yang bisa dilakukan hanya menginformasikan lalu menunggu balikan, dan itu berjalan di luar sistem.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Putaran</th><th>Diinfokan</th><th>Oleh</th><th>Sumber Tarikan Pajak</th>
        <th>Balikan Diterima</th><th>Berkas Balikan</th><th>Hasil</th><th>Status</th></tr></thead>
      <tbody>${kunci
        ? `<tr><td colspan="8"><div class="empty"><h4>Belum ada putaran</h4><p>Putaran tercatat setelah Bagian Pajak diinformasikan pada langkah 3.</p></div></td></tr>`
        : `<tr>
            <td><b>${P.putaran}</b></td><td>${esc(P.info)}</td><td>${esc(P.oleh)}</td>
            <td style="color:var(--muted)">${esc(P.sumber)}</td>
            <td>${nd.balikan ? esc(P.balas) : "—"}</td>
            <td>${nd.balikan ? `<span style="font-family:ui-monospace,monospace;font-size:11.5px">${esc(P.berkas)}</span>` : "—"}</td>
            <td>${nd.balikan ? esc(P.hasil) : "Menunggu balasan"}</td>
            <td><span class="pill ${nd.balikan ? "pill-ok" : "pill-warn"}">${nd.balikan ? "Selesai" : "Menunggu"}</span></td>
          </tr>`}
      </tbody>
    </table></div>
    ${nd.balikan ? `<div class="tbl-note" style="text-align:left">Balikan diunggah ke tabel <b>${esc(P.tabel)}</b> — nama tabel ikut berubah tiap periode. Nama kolom pada berkas balikan sering berbeda, jadi dicocokkan ulang setiap putaran.</div>` : ""}
    <div class="form-actions">
      <button class="btn btn-primary" data-nd-unggah="1" ${!kunci && !nd.balikan ? "" : "disabled"}>⬆ Unggah Balikan Pajak</button>
    </div>`;
  return ndKartu(4, ND_JUDUL[4], "F1.2.6 · F1.2.7", isi, kunci);
}

/* --------------------------- 5. perhitungan ulang & keuangan (F1.2.8 · F1.2.9) */
function ndKartu5() {
  const kunci = !nd.balikan;
  const semua = nd.hitung.every(h => h.selesai);
  const isi = `
    <div class="alert alert-info"><span>ⓘ</span><span>Lima perhitungan berurutan — satu perubahan PPh merambat ke potongan, tunjangan lain, bruto, lalu pembulatan. Langkah 1–3 hanya jenis bayar 10 dan 11; uang duka wafat (12) tidak dikenakan PPh, tetapi tetap ikut pada langkah 4 dan 5.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th style="width:64px">Urutan</th><th>Langkah</th><th>Rumus</th>
        <th style="width:130px">Parameter</th><th style="width:100px">Baris</th>
        <th style="width:120px">Status</th><th style="width:110px">Aksi</th></tr></thead>
      <tbody>${nd.hitung.map((h, i) => {
        const siap = i === 0 || nd.hitung[i - 1].selesai;
        return `<tr>
          <td>${h.urut}</td><td>${esc(h.nama)}</td>
          <td style="font-family:ui-monospace,monospace;font-size:11px;color:var(--muted)">${esc(h.rumus)}</td>
          <td style="color:var(--muted)">${esc(h.param)}</td>
          <td>${h.selesai ? h.baris.toLocaleString("id-ID") : "—"}</td>
          <td><span class="pill ${h.selesai ? "pill-ok" : "pill-info"}">${h.selesai ? "✓ Selesai" : "Belum"}</span></td>
          <td>${h.selesai ? `<button class="btn btn-ghost btn-sm" disabled>Selesai</button>`
                          : `<button class="btn btn-info btn-sm" data-nd-hitung="${i}" ${siap && !kunci ? "" : "disabled"}>Jalankan</button>`}</td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>
    <div class="form-actions">
      <button class="btn btn-primary" id="nd-rekap" ${semua && !nd.infoKeuangan && !kunci ? "" : "disabled"}>
        Informasikan ke Keuangan bahwa Rekap III Non Dapem siap
      </button>
    </div>
    ${nd.infoKeuangan ? `<div class="tbl-note">Keuangan sudah diberi tahu — Rekap III dapat dicetak dari menu <b>Rekap III Non Dapem</b>.</div>` : ""}`;
  return ndKartu(5, ND_JUDUL[5], "F1.2.8 · F1.2.9", isi, kunci);
}

/* -------------------------------------------------------------- banner lajur */
function renderNdBanner() {
  const slot = $("#nd-banner");
  if (!slot) return;
  const l = ndLangkah(), lane = ndLane();
  const selesai = lane === "keuangan" ? ["ti", "pajak"] : nd.balikan ? ["pajak"] : [];
  const info  = NONDAPEM_LANE.find(x => x.kode === lane);
  const strip = stripLane(lane, selesai, NONDAPEM_LANE);
  const P = NONDAPEM_PUTARAN;

  if (l === 6) {
    slot.innerHTML = strip + `<div class="alert alert-ok" style="margin-bottom:18px"><span>✓</span><span>Seluruh langkah selesai. Rekap III Non Dapem siap dicetak Div. Keuangan.</span></div>`;
    return;
  }
  if (lane === "ti") {
    slot.innerHTML = strip + `
      <div class="alert alert-ok" style="margin-bottom:18px">
        <span>⚑</span><span><b>Giliran Anda</b> — Langkah ${l} dari 5: ${esc(ND_JUDUL[l])}.</span>
      </div>`;
    return;
  }
  slot.innerHTML = strip + `
    <div class="card" style="margin-bottom:18px;border-left:3px solid var(--amber)">
      <div class="head-row" style="margin-bottom:0">
        <div>
          <div style="font-size:14px;font-weight:800;color:var(--ink)">
            ⏳ Menunggu Bagian Pajak — ${esc(P.lama)}
            <span class="pill ${ND_TONE[info.jenis]}" style="margin-left:8px">${esc(info.jenis)}</span>
          </div>
          <div class="page-sub" style="margin-top:4px">
            Diinfokan ${esc(P.info)} oleh ${esc(P.oleh)} · Pajak menarik sendiri dari ${esc(P.sumber)}
          </div>
          <div class="tbl-note" style="text-align:left;margin-top:6px">Penyerahan dan balikan berjalan lewat email, di luar sistem.</div>
        </div>
        <div style="margin-left:auto;display:flex;gap:9px">
          <button class="btn btn-ghost btn-sm" id="nd-ingatkan">Ingatkan</button>
          <button class="btn btn-primary btn-sm" data-nd-unggah="1">⬆ Unggah Balikan Pajak</button>
        </div>
      </div>
    </div>`;
}

/* ------------------------------------------------------------ tinjau temuan */
function bukaTemuanNd(kode) {
  const d = nd.temuan[kode];
  if (!d) { toast(`Rincian ${kode} tidak tersedia pada periode ini.`, "bad"); return; }
  ndGateAktif = kode;
  const g = nd.gate.find(x => x.kode === kode);
  $("#ndt-judul").textContent = `${g.kode} · ${g.nama}`;
  $("#ndt-sub").textContent   = `Non Dapem ${NONDAPEM_PARAM.blnbyr} — ${d.baris.length} temuan`;
  $("#ndt-aturan").lastElementChild.textContent = d.aturan;
  $("#ndt-param").textContent = "Parameter: " + g.param;
  $("#ndt-terapkan").textContent = d.aksi;
  $("#ndt-head").innerHTML = `<th style="width:34px"></th>` + d.kolom.map(k => `<th>${esc(k)}</th>`).join("");
  renderNdTemuanBody();
  go("non-dapem-temuan");
}

function renderNdTemuanBody() {
  const d = nd.temuan[ndGateAktif];
  $("#ndt-body").innerHTML = d.baris.map((b, i) => `
    <tr>
      <td><input type="checkbox" data-ndt-row="${i}" ${b.pilih ? "checked" : ""}></td>
      ${b.sel.map((v, j) => `<td>${j === 0 ? `<b>${esc(v)}</b>` : esc(v)}</td>`).join("")}
    </tr>`).join("");
  const n = d.baris.filter(b => b.pilih).length;
  $("#ndt-note").innerHTML = `<b>${n}</b> dari ${d.baris.length} baris terpilih. Baris yang tidak dicentang dianggap sudah benar dan tidak akan diubah.`;
  $("#ndt-terapkan").disabled = n === 0;
}

/* dampaknya dihitung dari angka baris itu sendiri, bukan contoh tetap */
const ndAngka = t => +String(t).replace(/\./g, "") || 0;

function ndPratinjauDampak() {
  const d = nd.temuan[ndGateAktif];
  const g = nd.gate.find(x => x.kode === ndGateAktif);
  const n = d.baris.filter(b => b.pilih).length;
  const c = d.baris.find(b => b.pilih);
  const bruto = ndAngka(c.sel[3]), pph = ndAngka(c.sel[4]);
  const f = v => v.toLocaleString("id-ID");
  const dampak = [
    ["POT_PPH21",       f(pph),         "0"],
    ["Jumlah potongan", f(pph),         "0"],
    ["Jumlah bruto",    f(bruto),       f(bruto)],
    ["Jumlah netto",    f(bruto - pph), f(bruto)]
  ];
  $("#modal-title").textContent = d.aksi;
  $("#modal-sub").textContent   = `${g.kode} · ${n} baris akan diubah pada non dapem ${NONDAPEM_PARAM.blnbyr}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Menolkan PPh ikut mengubah jumlah potongan dan netto. Berikut dampaknya pada baris pertama yang terpilih.</span></div>
    <div class="subsection-title">CONTOH DAMPAK — ${esc(c.sel[0])} · ${esc(c.sel[1])}</div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Kolom</th><th>Sebelum</th><th>Sesudah</th></tr></thead>
      <tbody>${dampak.map(([k, a, b]) => `<tr><td>${esc(k)}</td>
        <td style="color:var(--muted)">${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join("")}</tbody>
    </table></div>
    <div class="field" style="margin-top:16px">
      <label class="fl" for="ndt-alasan">Alasan / nomor tiket <span class="req">*</span></label>
      <input class="inp" id="ndt-alasan" placeholder="Contoh: konfirmasi Bagian Pajak 03 Jul 2026 / #24019">
      <div class="hint">Alasan tersimpan bersama nilai lama, sehingga koreksi bisa ditelusuri kembali.</div>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="ndt-batal">Batal</button>
      <button class="btn btn-primary" id="ndt-konfirm">Terapkan ke ${n} baris</button>
    </div>`;
  openModal();
  $("#ndt-batal").onclick = closeModal;
  $("#ndt-konfirm").onclick = () => {
    if (!$("#ndt-alasan").value.trim()) { toast("Alasan wajib diisi.", "bad"); $("#ndt-alasan").focus(); return; }
    d.baris = d.baris.filter(b => !b.pilih);
    g.sisa  = d.baris.length;
    closeModal();
    toast(`${n} baris diperbaiki pada ${g.kode}.`, "ok");
    if (!d.baris.length) { renderNondapem(); go("non-dapem"); } else renderNdTemuanBody();
  };
}

function ndAbaikanTemuan() {
  const d = nd.temuan[ndGateAktif];
  const g = nd.gate.find(x => x.kode === ndGateAktif);
  const n = d.baris.filter(b => b.pilih).length;
  if (!n) { toast("Belum ada baris yang dipilih.", "bad"); return; }
  $("#modal-title").textContent = "Abaikan temuan";
  $("#modal-sub").textContent   = `${g.kode} · ${n} baris akan ditandai sudah benar`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Temuan yang diabaikan tetap tercatat beserta alasannya, dan akan muncul kembali pada periode berikutnya bila kondisinya masih sama.</span></div>
    <div class="field">
      <label class="fl" for="ndt-alasan2">Alasan diabaikan <span class="req">*</span></label>
      <input class="inp" id="ndt-alasan2" placeholder="Contoh: sudah dikoreksi lewat pengajuan terpisah">
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="ndt-batal2">Batal</button>
      <button class="btn btn-primary" id="ndt-konfirm2">Abaikan ${n} baris</button>
    </div>`;
  openModal();
  $("#ndt-batal2").onclick = closeModal;
  $("#ndt-konfirm2").onclick = () => {
    if (!$("#ndt-alasan2").value.trim()) { toast("Alasan wajib diisi.", "bad"); $("#ndt-alasan2").focus(); return; }
    d.baris = d.baris.filter(b => !b.pilih);
    g.sisa  = d.baris.length;
    closeModal();
    toast(`${n} baris diabaikan dengan alasan tercatat.`);
    if (!d.baris.length) { renderNondapem(); go("non-dapem"); } else renderNdTemuanBody();
  };
}

/* rekonsiliasi langkah 1 — pola sama, tapi datanya baris selisih */
function ndAbaikanSelisih() {
  const n = nd.selisih.filter(r => r.pilih).length;
  $("#modal-title").textContent = "Abaikan selisih";
  $("#modal-sub").textContent   = `${n} baris akan ditandai sudah benar`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Selisih yang diabaikan tetap tercatat beserta alasannya, dan akan muncul kembali bulan berikutnya bila kondisinya masih sama.</span></div>
    <div class="field">
      <label class="fl" for="nd-alasan">Alasan diabaikan <span class="req">*</span></label>
      <input class="inp" id="nd-alasan" placeholder="Contoh: PP dan UKP diajukan bersamaan, sudah diverifikasi lewat KPA">
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="nd-alasan-batal">Batal</button>
      <button class="btn btn-primary" id="nd-alasan-ok">Abaikan ${n} baris</button>
    </div>`;
  openModal();
  $("#nd-alasan-batal").onclick = closeModal;
  $("#nd-alasan-ok").onclick = () => {
    if (!$("#nd-alasan").value.trim()) { toast("Alasan wajib diisi.", "bad"); $("#nd-alasan").focus(); return; }
    nd.selisih = nd.selisih.filter(r => !r.pilih);
    nd.gate[0].sisa = nd.selisih.length;
    closeModal();
    renderNondapem();
    toast(`${n} baris diabaikan dengan alasan tercatat.`);
  };
}

/* ---------------------------------------------------------------- log eksekusi */
function ndLog() {
  const baris = [];
  if (nd.backup) baris.push(["Backup data non dapem ke DB Dev", NONDAPEM_BACKUP.param, NONDAPEM_BACKUP.baris]);
  nd.hitung.filter(h => h.selesai).forEach(h => baris.push([h.nama, h.param, h.baris]));
  $("#modal-title").textContent = "Log Eksekusi";
  $("#modal-sub").textContent   = `Non Dapem ${NONDAPEM_PARAM.blnbyr} — langkah yang dijalankan sistem`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Hanya langkah tanpa keputusan yang tercatat di sini, lengkap dengan parameter dan jumlah baris terpengaruh, sehingga hasilnya tetap bisa diperiksa tanpa membuka basis data.</span></div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Waktu</th><th>Langkah</th><th>Parameter</th><th>Baris</th><th>Oleh</th></tr></thead>
      <tbody>${baris.length ? baris.map(([n, pr, b], i) => `<tr>
        <td>03 Jul 2026 ${String(9 + i).padStart(2, "0")}:${String(15 + i * 6).padStart(2, "0")}</td>
        <td>${esc(n)}</td><td style="color:var(--muted)">${esc(pr)}</td>
        <td>${b.toLocaleString("id-ID")}</td><td>Sistem</td></tr>`).join("")
      : `<tr><td colspan="5"><div class="empty"><h4>Belum ada langkah otomatis</h4><p>Log terisi setelah backup dan perhitungan ulang dijalankan.</p></div></td></tr>`}
      </tbody>
    </table></div>`;
  openModal();
}

/* --------------------------------------------------- Rekap III — sisi Keuangan */
function renderNdKeuangan() {
  if (!$("#ndk-body")) return;
  const p = NONDAPEM_PARAM;
  $("#ndk-sub").textContent =
    `Non Dapem ${p.blnbyr} · jenis bayar ${p.jnsbyr} — dibentuk bersama dapem ${p.blnbyrDapem}.`;
  $("#ndk-banner").innerHTML = nd.infoKeuangan
    ? `<div class="alert alert-ok" style="margin-bottom:18px"><span>⚑</span><span><b>Giliran Anda</b> — TI Manajemen Data menyatakan Rekap III Non Dapem ${esc(p.blnbyr)} sudah bisa dicek dan dicetak.</span></div>`
    : `<div class="alert alert-info" style="margin-bottom:18px"><span>⏳</span><span>Rekap III Non Dapem belum tersedia. Menunggu TI Manajemen Data menyelesaikan perhitungan ulang setelah balikan Bagian Pajak.</span></div>`;

  const tot = NONDAPEM_REKAP_MAK.reduce((a, r) => ({
    bruto: a.bruto + r.bruto, netto: a.netto + r.netto
  }), { bruto: 0, netto: 0 });

  $("#ndk-metrics").innerHTML = [
    { l: "Bulan Bayar",   v: p.blnbyr,                    c: "navy" },
    { l: "Mata Anggaran", v: NONDAPEM_REKAP_MAK.length,   c: "" },
    { l: "Total Bruto",   v: miliar(tot.bruto),           c: "" },
    { l: "Total Netto",   v: miliar(tot.netto),           c: nd.infoKeuangan ? "ok" : "" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  $("#ndk-body").innerHTML = NONDAPEM_REKAP_MAK.map(r => `<tr>
    <td><b>${esc(r.mak)}</b></td><td>${esc(r.uraian)}</td>
    <td>${r.jumlah.toLocaleString("id-ID")}</td>
    <td>${miliar(r.bruto)}</td><td>${miliar(r.netto)}</td>
  </tr>`).join("");
  /* jumlah nopens TIDAK dijumlahkan antar mata anggaran — satu peserta bisa
     muncul di beberapa MAK sekaligus, sehingga totalnya akan menyesatkan */
  $("#ndk-total").innerHTML = `<td colspan="2">TOTAL</td>
    <td style="color:var(--muted);font-weight:600">—</td>
    <td>${miliar(tot.bruto)}</td><td>${miliar(tot.netto)}</td>`;
  $("#ndk-cetak").disabled = !nd.infoKeuangan;
}

/* ------------------------------------------------------- bar kendali peragaan */
function renderNdDemo() {
  const slot = $("#nd-demo");
  if (!slot) return;
  const l = ndLangkah();
  slot.innerHTML = `
    <div style="border:1.5px dashed var(--line); border-radius:12px; padding:12px 16px;
                margin-bottom:18px; background:var(--field); display:flex; align-items:center;
                gap:12px; flex-wrap:wrap">
      <span class="pill pill-info">PERAGAAN</span>
      <span style="font-size:11.5px;font-weight:700;color:var(--muted)">Lompat ke langkah</span>
      ${[1, 2, 3, 4, 5].map(n => `
        <button class="btn btn-sm ${n === l ? "btn-primary" : "btn-ghost"}" data-nd-demo="${n}">${n}</button>`).join("")}
      <button class="btn btn-sm ${l === 6 ? "btn-primary" : "btn-ghost"}" data-nd-demo="6">Selesai</button>
      <span style="margin-left:auto">
        <button class="btn btn-ghost btn-sm" data-nd-demo="0">Ulang dari awal</button>
      </span>
    </div>`;
}

/* pindahkan run ke langkah tertentu: langkah sebelumnya dianggap beres */
function ndKeLangkah(n) {
  nd.selisih = n > 1 ? [] : NONDAPEM_SELISIH.map(r => ({ ...r }));
  nd.temuan  = JSON.parse(JSON.stringify(NONDAPEM_TEMUAN));
  nd.gate.forEach(g => {
    g.catatan = "";
    if (g.kode === "N-01") { g.sisa = nd.selisih.length; return; }
    const d = nd.temuan[g.kode];
    if (n > 2) { if (d) d.baris = []; g.sisa = 0; }
    else       { g.sisa = d ? d.baris.length : 0; }
  });
  nd.backup       = n > 3;
  nd.infoPajak    = n > 3;
  nd.balikan      = n > 4;
  nd.hitung.forEach(h => h.selesai = n > 5);
  nd.infoKeuangan = n > 5;
  renderNondapem();
  renderNdKeuangan();
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  if (e.target.id === "nd-samakan") {
    const n = nd.selisih.filter(r => r.pilih).length;
    nd.selisih = nd.selisih.filter(r => !r.pilih);
    nd.gate[0].sisa = nd.selisih.length;
    renderNondapem();
    toast(`${n} baris disamakan nomor pengajuannya (yya_id).`, "ok");
    return;
  }
  if (e.target.id === "nd-abaikan")    { ndAbaikanSelisih(); return; }
  if (e.target.id === "nd-backup") {
    nd.backup = true; renderNondapem();
    toast(`Backup selesai — ${NONDAPEM_BACKUP.baris.toLocaleString("id-ID")} baris disalin ke DB Dev.`, "ok");
    return;
  }
  if (e.target.id === "nd-info-pajak") {
    nd.infoPajak = true; renderNondapem();
    toast("Bagian Pajak diberi tahu bahwa Non Dapem sudah bisa ditarik.", "ok");
    return;
  }
  if (e.target.id === "nd-ingatkan")   { toast("Pengingat dikirim ke Bagian Pajak."); return; }
  if (e.target.id === "nd-rekap") {
    nd.infoKeuangan = true; renderNondapem(); renderNdKeuangan();
    toast("Div. Keuangan diberi tahu bahwa Rekap III Non Dapem sudah bisa dicek.", "ok");
    return;
  }
  if (e.target.id === "nd-log")   { ndLog(); return; }
  if (e.target.id === "ndk-cetak") { toast("Rekap III Non Dapem dicetak.", "ok"); return; }

  const unggah = e.target.closest("[data-nd-unggah]");
  if (unggah) {
    nd.balikan = true; renderNondapem();
    toast(`Balikan ${NONDAPEM_PUTARAN.berkas} diunggah ke ${NONDAPEM_PUTARAN.tabel}.`, "ok");
    return;
  }
  const g = e.target.closest("[data-nd-gate]");
  if (g) { bukaTemuanNd(g.dataset.ndGate); return; }

  const h = e.target.closest("[data-nd-hitung]");
  if (h) {
    const l = nd.hitung[+h.dataset.ndHitung];
    l.selesai = true;
    renderNondapem();
    toast(`${l.nama} — ${l.baris.toLocaleString("id-ID")} baris disesuaikan.`, "ok");
    return;
  }
  const demo = e.target.closest("[data-nd-demo]");
  if (demo) {
    const n = +demo.dataset.ndDemo;
    ndKeLangkah(n === 0 ? 1 : n);
    toast(n === 0 ? "Peragaan dikembalikan ke kondisi awal."
                  : n === 6 ? "Peragaan dipindahkan ke kondisi selesai."
                            : `Peragaan dipindahkan ke Langkah ${n}.`);
    return;
  }
});

document.addEventListener("change", e => {
  const row = e.target.closest("[data-nd-row]");
  if (row) { nd.selisih[+row.dataset.ndRow].pilih = row.checked; renderNdIsi(); return; }
  const trow = e.target.closest("[data-ndt-row]");
  if (trow) { nd.temuan[ndGateAktif].baris[+trow.dataset.ndtRow].pilih = trow.checked; renderNdTemuanBody(); }
});

$("#ndt-all").onclick  = () => { nd.temuan[ndGateAktif].baris.forEach(b => b.pilih = true);  renderNdTemuanBody(); };
$("#ndt-none").onclick = () => { nd.temuan[ndGateAktif].baris.forEach(b => b.pilih = false); renderNdTemuanBody(); };
$("#ndt-terapkan").onclick = ndPratinjauDampak;
$("#ndt-abaikan").onclick  = ndAbaikanTemuan;

$("#dtm-all").onclick  = () => { dapemTemuan[dapemGateAktif].baris.forEach(b => b.pilih = true);  renderTemuanBody(); };
$("#dtm-none").onclick = () => { dapemTemuan[dapemGateAktif].baris.forEach(b => b.pilih = false); renderTemuanBody(); };
$("#dtm-terapkan").onclick = pratinjauDampak;
$("#dtm-abaikan").onclick  = abaikanTemuan;

renderDapemMetrics();
renderDapemList();
renderNondapem();

/* ==================================================== LINTAS UNIT & VALIDASI
   Menjawab satu pertanyaan tanpa perlu diklik: bola sedang di tangan siapa. */

/* jumlah temuan disamakan dengan contoh baris yang tersedia, supaya angka di
   daftar pemeriksaan tidak berbeda dengan isi tabelnya */
dapemGate.forEach(g => {
  const d = dapemTemuan[g.kode];
  if (d) { g.temuan = d.baris.length; g.sisa = d.baris.length; }
});

let validasiKep = {};          // "K-01:0" → { putusan, catatan }
let validasiKepTerkirim = false;

let laneTahap = kode => DAPEM_TAHAP_LANE[kode];
const JENIS_TONE = {
  "dalam sistem":    "pill-info",
  "luar sistem":     "pill-warn",
  "luar organisasi": "pill-bad"
};

/* strip lajur aktor — versi hidup dari bagan proses yang sudah mereka kenal */
function stripLane(laneAktif, selesai, lanes = DAPEM_LANE) {
  return `<div class="stepper stepper-pill" style="margin-bottom:14px">
    ${lanes.map(l => {
      const kelas = l.kode === laneAktif ? "step active"
                  : selesai.includes(l.kode) ? "step done" : "step";
      return `<div class="${kelas}" style="cursor:default">
        <div>${esc(l.nama)}${l.kode === laneAktif ? " ◉" : selesai.includes(l.kode) ? " ✓" : ""}</div>
        <div style="font-size:9.5px;font-weight:700;opacity:.75;margin-top:2px">${esc(l.jenis)}</div>
      </div>`;
    }).join("")}
  </div>`;
}

function renderBannerTahap() {
  const t    = dapemTahap.find(x => x.status === "aktif");
  const slot = $("#dp-banner");
  if (!slot) return;
  if (!t) { slot.innerHTML = `<div class="alert alert-ok"><span>✓</span><span>Seluruh tahap selesai. Rekap III siap dicek Keuangan.</span></div>`; return; }

  const lane    = laneTahap(t.kode);
  const info    = DAPEM_LANE.find(l => l.kode === lane);
  const selesai = dapemTahap.filter(x => x.status === "selesai").map(x => laneTahap(x.kode));
  const tunggu  = DAPEM_MENUNGGU[t.kode];
  const perlu   = dapemGate.filter(g => g.tahap === t.kode && g.sisa > 0).length;

  /* giliran sendiri — pekerjaan ada di tangan pengguna layar ini */
  if (lane === "ti") {
    slot.innerHTML = stripLane(lane, selesai) + `
      <div class="alert alert-ok" style="margin-bottom:18px">
        <span>⚑</span>
        <span><b>Giliran Anda</b> — Tahap ${t.no} ${esc(t.nama)}.
        ${perlu ? `${perlu} pemeriksaan perlu diputuskan sebelum tahap ini bisa ditutup.`
                : "Seluruh pemeriksaan bersih, tahap siap ditutup."}</span>
      </div>`;
    return;
  }

  /* menunggu pihak lain — yang menunggu manusia, bukan sistem */
  const aksi = tunggu && tunggu.aksi === "buka"
    ? `<button class="btn btn-primary btn-sm" data-go="${esc(tunggu.tujuan)}">${esc(tunggu.aksiLabel)}</button>`
    : tunggu ? `<button class="btn btn-primary btn-sm" data-dp-unggah="${esc(t.kode)}">${esc(tunggu.aksiLabel)}</button>` : "";

  slot.innerHTML = stripLane(lane, selesai) + `
    <div class="card" style="margin-bottom:18px;border-left:3px solid var(--amber)">
      <div class="head-row" style="margin-bottom:0">
        <div>
          <div style="font-size:14px;font-weight:800;color:var(--ink)">
            ⏳ Menunggu ${esc(t.aktor)} — ${esc(tunggu ? tunggu.lama : "—")}
            <span class="pill ${JENIS_TONE[info.jenis]}" style="margin-left:8px">${esc(info.jenis)}</span>
          </div>
          <div class="page-sub" style="margin-top:4px">
            ${tunggu ? `Dikirim ${esc(tunggu.sejak)} oleh ${esc(tunggu.oleh)} · ${esc(tunggu.rincian)}` : ""}
          </div>
          ${info.jenis === "luar organisasi"
            ? `<div class="tbl-note" style="text-align:left;margin-top:6px">Pengiriman dan balasan dilakukan di luar sistem melalui SharePoint Validasi SIPP.</div>` : ""}
        </div>
        <div style="margin-left:auto;display:flex;gap:9px">
          <button class="btn btn-ghost btn-sm" data-dp-ingatkan="${esc(t.kode)}">Ingatkan</button>
          ${aksi}
        </div>
      </div>
    </div>`;
}

/* ------------------------------------------- layar validasi sisi Kepesertaan */
function renderValidasiKep() {
  const v = DAPEM_VALIDASI_KEP;
  const gates = dapemGate.filter(g => g.tahap === "kepesertaan" && dapemTemuan[g.kode]);
  const total = gates.reduce((a, g) => a + dapemTemuan[g.kode].baris.length, 0);
  const sudah = Object.keys(validasiKep).length;

  $("#dv-sub").textContent = `Dapem ${v.jenis} · ${v.periode} — dikirim ${v.dikirim} oleh ${v.oleh}`;
  $("#dv-pengantar").lastElementChild.textContent = v.pengantar;

  $("#dv-banner").innerHTML = validasiKepTerkirim
    ? `<div class="alert alert-ok" style="margin-bottom:18px"><span>✓</span><span><b>Hasil validasi sudah dikirim</b> ke TI Manajemen Data. Menunggu perbaikan dari sisi TI.</span></div>`
    : `<div class="alert alert-warn" style="margin-bottom:18px"><span>⚑</span><span><b>Giliran Anda</b> — ${total} baris perlu diperiksa. Batas waktu ${esc(v.batas)}.</span></div>`;

  $("#dv-metrics").innerHTML = [
    { l: "Periode", v: `${v.periode} · ${v.jenis}`, c: "navy" },
    { l: "Perlu Diperiksa", v: `${sudah} / ${total}`, c: sudah === total ? "ok" : "" },
    { l: "Batas Waktu", v: v.batas, c: "" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  $("#dv-isi").innerHTML = gates.map(g => {
    const d = dapemTemuan[g.kode];
    return `<div class="card" style="margin-bottom:18px">
      <h3 class="card-title">${esc(g.kode)} · ${esc(g.nama)}</h3>
      <div class="alert alert-info"><span>ⓘ</span><span>${esc(d.aturan)}</span></div>
      <div class="tbl-wrap"><table>
        <thead><tr>${d.kolom.map(k => `<th>${esc(k)}</th>`).join("")}<th style="width:210px">Putusan</th></tr></thead>
        <tbody>${d.baris.map((b, i) => {
          const key = `${g.kode}:${i}`, p = validasiKep[key];
          return `<tr>
            ${b.sel.map((val, j) => `<td>${j === 0 ? `<b>${esc(val)}</b>` : esc(val)}</td>`).join("")}
            <td>
              <div style="display:flex;gap:6px">
                <button class="btn btn-sm ${p && p.putusan === "sesuai" ? "btn-success" : "btn-ghost"}"
                        data-dv-putus="${esc(key)}|sesuai">Sesuai</button>
                <button class="btn btn-sm ${p && p.putusan === "tidak" ? "btn-danger" : "btn-ghost"}"
                        data-dv-putus="${esc(key)}|tidak">Tidak</button>
              </div>
              ${p && p.putusan === "tidak"
                ? `<input class="inp" style="margin-top:6px" placeholder="Catatan untuk TI…"
                          data-dv-catatan="${esc(key)}" value="${esc(p.catatan || "")}">` : ""}
            </td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>
    </div>`;
  }).join("");

  const tidak = Object.values(validasiKep).filter(p => p.putusan === "tidak").length;
  $("#dv-progres").textContent = validasiKepTerkirim
    ? "Hasil validasi sudah dikirim."
    : `${sudah} dari ${total} baris sudah diputuskan${tidak ? ` · ${tidak} ditandai tidak sesuai` : ""}.`;
  $("#dv-kirim").disabled = validasiKepTerkirim || sudah < total;
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  const putus = e.target.closest("[data-dv-putus]");
  if (putus) {
    const [key, nilai] = putus.dataset.dvPutus.split("|");
    const lama = validasiKep[key];
    validasiKep[key] = { putusan: nilai, catatan: lama ? lama.catatan : "" };
    renderValidasiKep();
    return;
  }
  const ingat = e.target.closest("[data-dp-ingatkan]");
  if (ingat) {
    const t = dapemTahap.find(x => x.kode === ingat.dataset.dpIngatkan);
    toast(`Pengingat dikirim ke ${t.aktor}.`);
    return;
  }
  const unggah = e.target.closest("[data-dp-unggah]");
  if (unggah) {
    if (unggah.dataset.dpUnggah === "sipp") { modalUnggahSipp(); return; }
    toast("Pilih berkas balikan untuk diunggah.");
    return;
  }

  if (e.target.id === "dv-simpan") { toast("Hasil sementara disimpan."); return; }
  if (e.target.id === "dv-kirim") {
    const tidak = Object.values(validasiKep).filter(p => p.putusan === "tidak").length;
    validasiKepTerkirim = true;
    renderValidasiKep();
    toast(tidak ? `Hasil validasi dikirim — ${tidak} baris dikembalikan ke TI.` : "Hasil validasi dikirim — seluruh baris dinyatakan sesuai.", "ok");
    return;
  }
});

document.addEventListener("input", e => {
  const c = e.target.closest("[data-dv-catatan]");
  if (c) { const key = c.dataset.dvCatatan; if (validasiKep[key]) validasiKep[key].catatan = c.value; }
});

renderValidasiKep();
renderDapemMetrics();

/* ============================================== JALUR BALIK, PERAGAAN, KEUANGAN */

/* F1.1.6 — begitu Kepesertaan mengirim hasil, temuan yang ditandai tidak sesuai
   berpindah menjadi pekerjaan TI. Tanpa ini alur berhenti di Tahap 2. */
laneTahap = kode =>
  (kode === "kepesertaan" && validasiKepTerkirim) ? "ti" : DAPEM_TAHAP_LANE[kode];

let langkahYar = DAPEM_LANGKAH_YAR.map(l => ({ ...l, selesai: false }));
let rekapSiap  = false;

function serahkanKembaliKeTI() {
  dapemGate.filter(g => g.tahap === "kepesertaan").forEach(g => {
    const d = dapemTemuan[g.kode];
    if (!d) return;
    d.baris = d.baris.filter((b, i) => {
      const p = validasiKep[`${g.kode}:${i}`];
      return p && p.putusan === "tidak";
    });
    d.baris.forEach(b => b.pilih = true);
    g.sisa = d.baris.length;
  });
}

/* --------------------------------------------------------- bar kendali peragaan
   Sengaja dibedakan tampilannya supaya jelas ini alat bantu demo, bukan
   bagian dari aplikasi yang akan dibangun. */
function renderDemo() {
  const slot = $("#dp-demo");
  if (!slot) return;
  const aktif = dapemTahap.find(t => t.status === "aktif");
  slot.innerHTML = `
    <div style="border:1.5px dashed var(--line); border-radius:12px; padding:12px 16px;
                margin-bottom:18px; background:var(--field); display:flex; align-items:center;
                gap:12px; flex-wrap:wrap">
      <span class="pill pill-info">PERAGAAN</span>
      <span style="font-size:11.5px;font-weight:700;color:var(--muted)">Lompat ke tahap</span>
      ${dapemTahap.map(t => `
        <button class="btn btn-sm ${aktif && t.kode === aktif.kode ? "btn-primary" : "btn-ghost"}"
                data-demo-tahap="${t.no}">${t.no}</button>`).join("")}
      <span style="margin-left:auto;display:flex;gap:8px">
        <button class="btn btn-ghost btn-sm" data-demo="isi">Isi ulang temuan</button>
        <button class="btn btn-ghost btn-sm" data-demo="ulang">Ulang dari awal</button>
      </span>
    </div>`;
}

/* kembalikan seluruh temuan ke kondisi awal */
function demoIsiUlang() {
  dapemTemuan = JSON.parse(JSON.stringify(DAPEM_TEMUAN));
  dapemGate.forEach(g => {
    const d = dapemTemuan[g.kode];
    if (d) { g.temuan = d.baris.length; g.sisa = d.baris.length; }
    g.catatan = "";
  });
}

/* pindahkan run ke tahap tertentu: tahap sebelumnya dianggap beres */
function demoKeTahap(no) {
  demoIsiUlang();
  validasiKep = {};
  validasiKepTerkirim = no > 2;
  dapemTahap.forEach(t => {
    t.status = t.no < no ? "selesai" : t.no === no ? "aktif" : "terkunci";
    if (t.no < no) dapemGate.filter(g => g.tahap === t.kode).forEach(g => {
      const d = dapemTemuan[g.kode]; if (d) d.baris = [];
      g.sisa = 0;
    });
  });
  langkahYar.forEach(l => l.selesai = no > 6);
  rekapSiap = no > 6;
  dapemTab = dapemTahap.find(t => t.no === no).kode;
  renderDapemProses(); renderDapemMetrics(); renderValidasiKep(); renderKeuangan();
}

function demoUlang() {
  dapemTahap = DAPEM_TAHAP.map(t => ({ ...t }));
  langkahYar = DAPEM_LANGKAH_YAR.map(l => ({ ...l, selesai: false }));
  validasiKep = {}; validasiKepTerkirim = false; rekapSiap = false;
  demoIsiUlang();
  dapemTab = "generate";
  renderDapemProses(); renderDapemMetrics(); renderValidasiKep(); renderKeuangan();
  toast("Peragaan dikembalikan ke kondisi awal.");
}

/* ------------------------------------------------------------ sisi Keuangan */
function renderKeuangan() {
  if (!$("#dk-body")) return;
  const p = DAPEM_PERIODE[0];
  $("#dk-sub").textContent = `Dapem ${p.jenis} · ${p.periode} — rekapitulasi belanja pensiun per mata anggaran.`;
  $("#dk-banner").innerHTML = rekapSiap
    ? `<div class="alert alert-ok" style="margin-bottom:18px"><span>⚑</span><span><b>Giliran Anda</b> — TI Manajemen Data menyatakan Rekap III dapem ${esc(p.periode)} sudah bisa dicek dan dicetak.</span></div>`
    : `<div class="alert alert-info" style="margin-bottom:18px"><span>⏳</span><span>Rekap III belum tersedia. Menunggu TI Manajemen Data menyelesaikan unggah data dapem ke tabel pembayaran.</span></div>`;

  const tot = DAPEM_REKAP_MAK.reduce((a, r) => ({
    jumlah: a.jumlah + r.jumlah, bruto: a.bruto + r.bruto, netto: a.netto + r.netto
  }), { jumlah: 0, bruto: 0, netto: 0 });

  $("#dk-metrics").innerHTML = [
    { l: "Periode",       v: `${p.periode} · ${p.jenis}`,            c: "navy" },
    { l: "Mata Anggaran", v: DAPEM_REKAP_MAK.length,                 c: "" },
    { l: "Total Bruto",   v: miliar(tot.bruto),                      c: "" },
    { l: "Total Netto",   v: miliar(tot.netto),                      c: rekapSiap ? "ok" : "" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  $("#dk-body").innerHTML = DAPEM_REKAP_MAK.map(r => `<tr>
    <td><b>${esc(r.mak)}</b></td><td>${esc(r.uraian)}</td>
    <td>${r.jumlah.toLocaleString("id-ID")}</td>
    <td>${miliar(r.bruto)}</td><td>${miliar(r.netto)}</td>
  </tr>`).join("");
  /* jumlah nopens TIDAK dijumlahkan antar mata anggaran — satu peserta bisa
     muncul di beberapa MAK sekaligus, sehingga totalnya akan menyesatkan */
  $("#dk-total").innerHTML = `<td colspan="2">TOTAL</td>
    <td style="color:var(--muted);font-weight:600">—</td>
    <td>${miliar(tot.bruto)}</td><td>${miliar(tot.netto)}</td>`;
  $("#dk-cetak").disabled  = !rekapSiap;
  $("#dk-export").disabled = !rekapSiap;
}

/* ------------------------------------------------- daftar langkah wajib tahap 6 */
function kartuYarBaru() {
  const semua = langkahYar.every(l => l.selesai);
  return `
    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title">Langkah Wajib Sebelum & Sesudah Unggah</h3>
      <div class="alert alert-warn"><span>⚠</span><span>Kedua langkah mode pemeliharaan tidak tercantum di bagan proses, tetapi wajib dikerjakan dan berpengaruh langsung pada pembayaran peserta.</span></div>
      <div class="tbl-wrap"><table>
        <thead><tr><th style="width:64px">Urutan</th><th>Langkah</th><th>Keterangan</th><th style="width:120px">Status</th><th style="width:110px">Aksi</th></tr></thead>
        <tbody>${langkahYar.map((l, i) => {
          const sebelumnya = i === 0 || langkahYar[i - 1].selesai;
          return `<tr>
            <td>${l.urut}</td><td>${esc(l.nama)}</td>
            <td style="color:var(--muted)">${esc(l.ket)}</td>
            <td><span class="pill ${l.selesai ? "pill-ok" : "pill-info"}">${l.selesai ? "✓ Selesai" : "Belum"}</span></td>
            <td>${l.selesai
              ? `<button class="btn btn-ghost btn-sm" disabled>Selesai</button>`
              : `<button class="btn btn-info btn-sm" data-yar-langkah="${i}" ${sebelumnya ? "" : "disabled"}>Jalankan</button>`}</td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>
      <div class="form-actions">
        <button class="btn btn-primary" id="yar-info" ${semua && !rekapSiap ? "" : "disabled"}>
          Informasikan ke Keuangan bahwa Rekap III siap
        </button>
      </div>
      ${rekapSiap ? `<div class="tbl-note">Keuangan sudah diberi tahu — Rekap III dapat dicetak dari menu Rekap III Dapem.</div>` : ""}
    </div>`;
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  const lompat = e.target.closest("[data-demo-tahap]");
  if (lompat) { demoKeTahap(+lompat.dataset.demoTahap); toast(`Peragaan dipindahkan ke Tahap ${lompat.dataset.demoTahap}.`); return; }
  const demo = e.target.closest("[data-demo]");
  if (demo) {
    if (demo.dataset.demo === "isi") { demoIsiUlang(); renderDapemProses(); renderValidasiKep(); toast("Temuan contoh diisi ulang."); }
    else demoUlang();
    return;
  }
  const lang = e.target.closest("[data-yar-langkah]");
  if (lang) {
    langkahYar[+lang.dataset.yarLangkah].selesai = true;
    renderDapemTahap();
    toast(`${langkahYar[+lang.dataset.yarLangkah].nama} — selesai.`, "ok");
    return;
  }
  if (e.target.id === "yar-info") {
    rekapSiap = true; renderDapemTahap(); renderKeuangan();
    toast("Div. Keuangan diberi tahu bahwa Rekap III sudah bisa dicek.", "ok");
    return;
  }
  if (e.target.id === "dk-cetak") { toast("Rekap III (KU 000) dicetak.", "ok"); return; }
});

/* Jalur balik F1.1.6. Didaftarkan setelah handler asli, sehingga berjalan
   ketika pengiriman sudah benar-benar ditandai. */
document.addEventListener("click", e => {
  if (e.target.id !== "dv-kirim" || !validasiKepTerkirim) return;
  serahkanKembaliKeTI();
  renderDapemProses(); renderDapemMetrics();
});

renderKeuangan();
renderNdKeuangan();

/* ============================================ DATA DAPEM, DOKUMEN SIPP, EXPORT
   Tiga penutup alur dapem:
     · Data DAPEM   — seluruh baris yang terbentuk, bisa dilihat & diekspor
     · Dokumen SIPP — balikan dari luar organisasi, terlacak per putaran
     · Export Rekap III — hasil akhir yang dipakai Div. Keuangan               */

/* ------------------------------------------------------- pagination bersama
   Dipakai dua daftar peserta (dapem & non dapem). Bentuk tombolnya mengikuti
   pager yang sudah ada di modul Pendaftaran dan Request Umum. */
function pagerPotong(rows, st) {
  const maxHal = Math.max(1, Math.ceil(rows.length / st.per));
  if (st.hal > maxHal) st.hal = maxHal;      /* filter menyusut → jangan nyangkut */
  if (st.hal < 1) st.hal = 1;
  const mulai = (st.hal - 1) * st.per;
  return { total: rows.length, maxHal, mulai, hal: rows.slice(mulai, mulai + st.per) };
}

/* halaman dipangkas dengan elipsis supaya tidak melebar saat datanya banyak */
function pagerHtml(st, p, attr) {
  const tbl = (isi, aktif, hal, mati) =>
    `<button class="btn ${aktif ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0"` +
    `${mati ? " disabled" : ` ${attr}="${hal}"`}>${isi}</button>`;
  const nomor = [];
  for (let i = 1; i <= p.maxHal; i++) {
    if (i === 1 || i === p.maxHal || Math.abs(i - st.hal) <= 1) nomor.push(i);
    else if (nomor[nomor.length - 1] !== "…") nomor.push("…");
  }
  return tbl("‹", false, st.hal - 1, st.hal <= 1)
       + nomor.map(i => i === "…"
           ? `<span style="padding:0 3px;color:var(--faint);font-size:11px;align-self:center">…</span>`
           : tbl(i, i === st.hal, i, false)).join("")
       + tbl("›", false, st.hal + 1, st.hal >= p.maxHal);
}

function pagerNote(p, satuan, ekor) {
  const dari = p.total ? p.mulai + 1 : 0;
  return `Menampilkan <b>${dari}–${Math.min(p.mulai + p.hal.length, p.total)}</b> dari ${p.total.toLocaleString("id-ID")} ${satuan}. ${ekor}`;
}

/* satu tempat untuk memasang selektor jumlah baris */
function pasangPer(id, st, render) {
  const el = $("#" + id);
  if (!el) return;
  el.value = String(st.per);
  el.onchange = () => { st.per = +el.value; st.hal = 1; render(); };
}

/* salinan hidup — data.js dibiarkan utuh */
let sippDok = DAPEM_SIPP_DOK.map(d => ({ ...d }));

/* rumus dapem dipakai satu kali di sini, supaya tidak ada versi kedua */
function hitungBaris(r) {
  const sub   = r.pokok + r.istri + r.anak + r.beras + r.lain;
  const bruto = sub + r.bulat;
  return { sub, bruto, netto: bruto - r.pot };
}

/* -------------------------------------------------------------- Data DAPEM */
let ddPeriode = { periode: DAPEM_PARAM.blnbyr, jenis: DAPEM_PARAM.jenis };
let ddFilter  = { jiwa: "", bank: "", oten: "", cari: "" };
let ddPager   = { hal: 1, per: 10 };

function ddOpsi(sel, kosong, nilai) {
  const el = $(sel);
  if (!el) return;
  el.innerHTML = `<option value="">${kosong}</option>` +
    nilai.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
}

function initDataDapem() {
  if (!$("#dd-body")) return;
  const uniq = f => [...new Set(DAPEM_DATA.map(f))].sort();
  ddOpsi("#dd-f-jiwa",    "Semua kode jiwa",   uniq(r => r.jiwa));
  ddOpsi("#dd-f-bank",    "Semua kantor bayar", uniq(r => r.bank));
  ["jiwa", "bank", "oten", "cari"].forEach(k => {
    const el = $("#dd-f-" + k);
    if (el) el.addEventListener("input", () => { ddFilter[k] = el.value; ddPager.hal = 1; renderDataDapem(); });
  });
  pasangPer("dd-per", ddPager, renderDataDapem);
  renderDataDapem();
}

function ddBaris() {
  const c = ddFilter.cari.trim().toLowerCase();
  return DAPEM_DATA.filter(r =>
    r.periode === ddPeriode.periode && r.jenis === ddPeriode.jenis &&
    (!ddFilter.jiwa    || r.jiwa === ddFilter.jiwa) &&
    (!ddFilter.bank    || r.bank === ddFilter.bank) &&
    (!ddFilter.oten    || r.oten === ddFilter.oten) &&
    (!c || r.nopens.toLowerCase().includes(c) || r.nama.toLowerCase().includes(c)
        || r.nik.toLowerCase().includes(c)));
}

function renderDataDapem() {
  if (!$("#dd-body")) return;
  const rows = ddBaris();
  const P = DAPEM_PERIODE.find(d => d.periode === ddPeriode.periode && d.jenis === ddPeriode.jenis)
            || { nopens: 0, bruto: 0, netto: 0 };

  $("#dd-sub").innerHTML = `Dapem ${esc(ddPeriode.jenis)} · ${esc(ddPeriode.periode)} — ` +
    `peserta yang terbit pada bulan bayar ini`;

  /* angka ringkasan diambil dari periodenya, BUKAN dijumlah dari baris contoh —
     kalau dijumlah dari sampel, totalnya akan berbeda dari Daftar Periode */
  $("#dd-metrics").innerHTML = [
    { l: "Bulan Bayar",   v: `${ddPeriode.periode} · ${ddPeriode.jenis}`, c: "navy" },
    { l: "Jumlah Nopens", v: P.nopens ? P.nopens.toLocaleString("id-ID") : "—", c: "" },
    { l: "Jumlah Bruto",  v: P.bruto ? miliar(P.bruto) : "—",                  c: "" },
    { l: "Jumlah Netto",  v: P.netto ? miliar(P.netto) : "—",                  c: "ok" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  const pg = pagerPotong(rows, ddPager);
  const n  = v => v.toLocaleString("id-ID");
  $("#dd-body").innerHTML = pg.hal.length ? pg.hal.map((r, i) => {
    const h = hitungBaris(r);
    return `<tr>
      <td class="stick-l"><b>${esc(r.nopens)}</b></td>
      <td>${esc(r.nama)}</td><td>${esc(r.jiwa)}</td><td>${esc(r.nik)}</td>
      <td>${esc(r.mak)}</td><td>${esc(r.bank)}</td><td>${esc(r.cab)}</td>
      <td style="font-family:ui-monospace,monospace">${esc(r.norek)}</td>
      <td>${n(r.pokok)}</td><td>${n(r.istri)}</td><td>${n(r.anak)}</td><td>${n(r.beras)}</td>
      <td>${n(r.lain)}</td><td>${n(r.bulat)}</td>
      <td><b>${n(h.bruto)}</b></td><td>${n(r.pot)}</td><td><b>${n(h.netto)}</b></td>
      <td><span class="pill ${r.oten === "00" ? "pill-ok" : "pill-info"}">${esc(r.oten)}</span></td>
      <td class="stick-r"><button class="btn btn-info btn-sm" data-dd-detail="${pg.mulai + i}">Detail</button></td>
    </tr>`;
  }).join("")
  : `<tr><td colspan="19"><div class="empty"><h4>Tidak ada baris</h4><p>Ubah filter atau kata kunci pencarian. Periode berstatus Draft belum punya baris apa pun.</p></div></td></tr>`;

  $("#dd-note").innerHTML = pagerNote(pg, "peserta",
    P.nopens ? `Pada data sebenarnya periode ini berisi ${P.nopens.toLocaleString("id-ID")} nopens.` : "");
  $("#dd-pager").innerHTML = pagerHtml(ddPager, pg, "data-dd-hal");
}

function ddDetail(i) {
  const r = ddBaris()[i];
  const h = hitungBaris(r);
  const n = v => v.toLocaleString("id-ID");
  const grup = (judul, isi) => `
    <div class="subsection-title">${esc(judul)}</div>
    <div class="tbl-wrap"><table><tbody>${isi.map(([k, v]) => `
      <tr><td style="width:44%;color:var(--muted)">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("")}
    </tbody></table></div>`;
  $("#modal-title").textContent = `${r.nopens} · ${r.nama}`;
  $("#modal-sub").textContent   = `Dapem ${r.jenis} · ${r.periode}`;
  $("#modal-body").innerHTML =
    grup("IDENTITAS", [["Nomor Pensiun", r.nopens], ["Nama", r.nama],
                       ["Kode Jiwa", r.jiwa], ["NIK", r.nik]]) +
    grup("PEMBAYARAN", [["Mata Anggaran", r.mak], ["Kantor Bayar", r.bank],
                        ["Kode Cabang", r.cab], ["Nomor Rekening", r.norek],
                        ["Kode Otentikasi", r.oten === "00" ? "00 — dijamin" : "31 — bayar langsung"]]) +
    grup("PERHITUNGAN", [["Pensiun Pokok", n(r.pokok)], ["Tunjangan Istri", n(r.istri)],
                         ["Tunjangan Anak", n(r.anak)], ["Tunjangan Beras", n(r.beras)],
                         ["Tunjangan Lain", n(r.lain)],
                         ["Subtotal", n(h.sub)], ["Pembulatan", n(r.bulat)],
                         ["Jumlah Bruto", n(h.bruto)], ["Jumlah Potongan", n(r.pot)],
                         ["Jumlah Netto", n(h.netto)]]) +
    `<div class="tbl-note" style="text-align:left">Netto selalu kelipatan 100 — pembulatan dihitung dari selisihnya, bukan diisi manual.</div>`;
  openModal();
}

/* ------------------------------------------------- dokumen balikan dari SIPP */
function kartuSippDok() {
  const t = dapemTahap.find(x => x.kode === "sipp");
  const terkunci = t.status === "terkunci";
  return `
    <div class="card" style="margin-bottom:18px">
      <div class="head-row" style="margin-bottom:12px">
        <h3 class="card-title" style="margin:0">Dokumen Balikan dari SIPP</h3>
        <div class="head-divider"></div>
        <span class="pill ${sippDok.length ? "pill-ok" : "pill-info"}">${sippDok.length} dokumen</span>
      </div>
      <div class="alert alert-info"><span>ⓘ</span><span>SIPP berada di luar organisasi — berkas ADK dikirim dan hasil validasinya diterima lewat SharePoint Validasi SIPP. Dokumen yang diunggah di sini tercatat per putaran, sehingga tidak lagi hanya tersimpan di folder pribadi.</span></div>

      <div class="dropzone ${sippDok.length ? "has-file" : ""}" id="dp-sipp-drop" ${terkunci ? 'style="opacity:.55;pointer-events:none"' : ""}>
        <div style="font-size:26px;color:var(--slate);margin-bottom:10px">☁⬆</div>
        <div style="font-weight:600;margin-bottom:4px">Tarik dokumen balikan SIPP ke sini atau klik untuk memilih</div>
        <div class="hint" style="margin:0">Format .xlsx, .csv, .pdf, atau .zip — maksimal 25 MB per berkas</div>
      </div>

      <div class="tbl-wrap" style="margin-top:16px"><table>
        <thead><tr><th style="width:74px">Putaran</th><th>Jenis Dokumen</th><th>Nama Berkas</th>
          <th style="width:88px">Ukuran</th><th>Diunggah</th><th>Catatan</th><th style="width:96px">Aksi</th></tr></thead>
        <tbody>${sippDok.length ? sippDok.map((d, i) => `<tr>
          <td><b>${d.putaran}</b></td>
          <td>${esc(d.jenis)}</td>
          <td style="font-family:ui-monospace,monospace;font-size:11.5px">${esc(d.nama)}</td>
          <td>${esc(d.ukuran)}</td>
          <td>${esc(d.tgl)}<div style="color:var(--muted);font-size:11px">${esc(d.oleh)}</div></td>
          <td style="color:var(--muted)">${esc(d.catatan)}</td>
          <td><button class="btn btn-danger btn-sm" data-dp-sipp-hapus="${i}">Hapus</button></td>
        </tr>`).join("")
        : `<tr><td colspan="7"><div class="empty"><h4>Belum ada dokumen</h4><p>Unggah hasil validasi setelah SIPP mengirim balikannya.</p></div></td></tr>`}
        </tbody>
      </table></div>
      <div class="tbl-note" style="text-align:left">Nama berkas disimpan apa adanya untuk penelusuran, tetapi pada aplikasi sebenarnya berkas fisiknya dinamai ulang dan disimpan di luar webroot.</div>
    </div>`;
}

function modalUnggahSipp() {
  const putaran = (DAPEM_PUTARAN.sipp || []).length || 1;
  $("#modal-title").textContent = "Unggah Balikan SIPP";
  $("#modal-sub").textContent   = `Dapem ${dapemAktif.jenis} · ${dapemAktif.periode} — putaran ${putaran}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info"><span>ⓘ</span><span>Satu dokumen per unggahan. Jenis dokumen dipilih agar balikan bisa dicocokkan dengan berkas ADK yang dikirim.</span></div>
    <div class="grid2">
      <div class="field">
        <label class="fl" for="ds-jenis">Jenis dokumen <span class="req">*</span></label>
        <select class="inp" id="ds-jenis">${DAPEM_SIPP_JENIS.map(j => `<option>${esc(j)}</option>`).join("")}</select>
      </div>
      <div class="field">
        <label class="fl" for="ds-putaran">Putaran</label>
        <input class="inp" id="ds-putaran" value="${putaran}" readonly>
        <div class="hint">Mengikuti putaran validasi SIPP yang sedang berjalan.</div>
      </div>
    </div>
    <div class="field">
      <label class="fl" for="ds-nama">Nama berkas <span class="req">*</span></label>
      <input class="inp" id="ds-nama" value="Hasil_Validasi_SIPP_${esc(DAPEM_PARAM.blnbyr)}_p${putaran}.xlsx">
      <div class="hint">Format .xlsx, .csv, .pdf, atau .zip — maksimal 25 MB.</div>
    </div>
    <div class="field">
      <label class="fl" for="ds-catatan">Catatan</label>
      <input class="inp" id="ds-catatan" placeholder="Contoh: penspok tidak sama pada 8 nopens">
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="ds-batal">Batal</button>
      <button class="btn btn-primary" id="ds-ok">⬆ Unggah</button>
    </div>`;
  openModal();
  $("#ds-batal").onclick = closeModal;
  $("#ds-ok").onclick = () => {
    const nama = $("#ds-nama").value.trim();
    if (!nama) { toast("Nama berkas wajib diisi.", "bad"); $("#ds-nama").focus(); return; }
    if (!/\.(xlsx|csv|pdf|zip)$/i.test(nama)) {
      toast("Format berkas tidak diizinkan — pakai .xlsx, .csv, .pdf, atau .zip.", "bad"); return;
    }
    sippDok.push({
      putaran, jenis: $("#ds-jenis").value, nama,
      ukuran: "1,2 MB", oleh: PENGATURAN.namaUser || "Menda",
      tgl: "26 Jun 2026 09:40",
      catatan: $("#ds-catatan").value.trim() || "—"
    });
    closeModal();
    if (dapemTab === "sipp") renderDapemTahap();
    toast(`${nama} diunggah sebagai balikan SIPP putaran ${putaran}.`, "ok");
  };
}

/* ------------------------------------------------------------------- export */
function modalExport(cfg) {
  $("#modal-title").textContent = cfg.judul;
  $("#modal-sub").textContent   = cfg.sub;
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl" for="ex-format">Format berkas</label>
        <select class="inp" id="ex-format">
          <option value="xlsx">Excel (.xlsx)</option>
          <option value="csv">CSV (.csv)</option>
          <option value="pdf">PDF (.pdf)</option>
        </select>
      </div>
      <div class="field">
        <label class="fl" for="ex-lingkup">Cakupan data</label>
        <select class="inp" id="ex-lingkup">
          ${cfg.lingkup.map((l, i) => `<option value="${i}">${esc(l)}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="review-card" style="margin-bottom:16px">
      <div class="review-card-head">Akan diekspor</div>
      <div class="review-card-body">
        <div class="grid2">${cfg.ringkas.map(([k, v]) => `
          <div class="review-row"><div class="fl">${esc(k)}</div><div class="val">${esc(v)}</div></div>`).join("")}
        </div>
      </div>
    </div>
    <div class="alert alert-info"><span>ⓘ</span><span>Sel yang diawali <b>=</b>, <b>+</b>, <b>-</b>, atau <b>@</b> di-escape lebih dulu, supaya berkas hasil export tidak dieksekusi sebagai formula saat dibuka.</span></div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="ex-batal">Batal</button>
      <button class="btn btn-primary" id="ex-ok">⬇ Export</button>
    </div>`;
  openModal();
  $("#ex-batal").onclick = closeModal;
  $("#ex-ok").onclick = () => {
    const fmt = $("#ex-format").value;
    closeModal();
    toast(`${cfg.nama}.${fmt} dibentuk dan diunduh.`, "ok");
  };
}

function exportRekapIII() {
  const p = DAPEM_PERIODE[0];
  const tot = DAPEM_REKAP_MAK.reduce((a, r) => ({ bruto: a.bruto + r.bruto, netto: a.netto + r.netto }),
                                     { bruto: 0, netto: 0 });
  modalExport({
    judul: "Export Rekap III DAPEM",
    sub:   `Dapem ${p.jenis} · ${p.periode} — hasil akhir pembentukan dapem`,
    lingkup: ["Rekap per mata anggaran", "Rekap + rincian per nomor pensiun"],
    ringkas: [["Periode", `${p.periode} · ${p.jenis}`],
              ["Mata Anggaran", `${DAPEM_REKAP_MAK.length} baris`],
              ["Total Bruto", miliar(tot.bruto)],
              ["Total Netto", miliar(tot.netto)]],
    nama: `Rekap-III-DAPEM-${p.periode}-${p.jenis}`
  });
}

function exportDataDapem() {
  const rows = ddBaris();
  const tot = rows.reduce((a, r) => a + hitungBaris(r).netto, 0);
  const P = DAPEM_PERIODE.find(d => d.periode === ddPeriode.periode && d.jenis === ddPeriode.jenis) || {};
  modalExport({
    judul: "Export Daftar Peserta DAPEM",
    sub:   `Dapem ${ddPeriode.jenis} · ${ddPeriode.periode}`,
    lingkup: ["Baris sesuai filter aktif", "Seluruh peserta pada periode ini"],
    ringkas: [["Periode", `${ddPeriode.periode} · ${ddPeriode.jenis}`],
              ["Sesuai Filter", `${rows.length} baris`],
              ["Seluruh Periode", P.nopens ? `${P.nopens.toLocaleString("id-ID")} nopens` : "—"],
              ["Kolom", "18 kolom sesuai tampilan"]],
    nama: `Daftar-Peserta-DAPEM-${ddPeriode.periode}-${ddPeriode.jenis}`
  });
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  const lihat = e.target.closest("[data-dapem-data]");
  if (lihat) {
    const [periode, jenis] = lihat.dataset.dapemData.split("|");
    ddPeriode = { periode, jenis };
    ddFilter  = { jiwa: "", bank: "", oten: "", cari: "" };
    ddPager.hal = 1;
    ["jiwa", "bank", "oten", "cari"].forEach(k => {
      const el = $("#dd-f-" + k); if (el) el.value = "";
    });
    renderDataDapem();
    go("dapem-data");
    return;
  }
  const det = e.target.closest("[data-dd-detail]");
  if (det) { ddDetail(+det.dataset.ddDetail); return; }

  if (e.target.id === "dd-reset") {
    ddFilter = { jiwa: "", bank: "", oten: "", cari: "" };
    ddPager.hal = 1;
    ["jiwa", "bank", "oten", "cari"].forEach(k => {
      const el = $("#dd-f-" + k); if (el) el.value = "";
    });
    renderDataDapem();
    return;
  }
  const ddHal = e.target.closest("[data-dd-hal]");
  if (ddHal) { ddPager.hal = +ddHal.dataset.ddHal; renderDataDapem(); return; }
  if (e.target.id === "dd-export") { exportDataDapem(); return; }
  if (e.target.id === "dk-export") { exportRekapIII();  return; }
  if (e.target.id === "dp-sipp-drop" || e.target.closest("#dp-sipp-drop")) { modalUnggahSipp(); return; }

  const hapus = e.target.closest("[data-dp-sipp-hapus]");
  if (hapus) {
    const d = sippDok[+hapus.dataset.dpSippHapus];
    sippDok.splice(+hapus.dataset.dpSippHapus, 1);
    if (dapemTab === "sipp") renderDapemTahap();
    toast(`${d.nama} dihapus.`);
    return;
  }
});

initDataDapem();

/* ================================ DAFTAR PESERTA NON DAPEM
   Sama seperti dapem, tapi dimensi utamanya jenis bayar (10/11/12) — bukan
   bulan bayar, karena non dapem hanya punya satu bulan bayar per run.       */

let nnFilter = { jenis: "", bank: "", pph: "", cari: "" };
let nnPager  = { hal: 1, per: 10 };

/* rumus non dapem — satu tempat, sama dengan SQL-nya */
function hitungNd(r) {
  const tunjLain = r.cacat + r.pph + r.irja;
  const sub      = r.pokok + r.istri + r.anak + r.beras + tunjLain;
  const potong   = r.potLain + r.pph;
  const bruto    = sub + r.bulat;
  return { tunjLain, sub, potong, bruto, netto: bruto - potong };
}

function initPesertaNd() {
  if (!$("#nn-body")) return;
  ddOpsi("#nn-f-bank", "Semua kantor bayar",
         [...new Set(NONDAPEM_DATA.map(r => r.bank))].sort());
  ["jenis", "bank", "pph", "cari"].forEach(k => {
    const el = $("#nn-f-" + k);
    if (el) el.addEventListener("input", () => { nnFilter[k] = el.value; nnPager.hal = 1; renderPesertaNd(); });
  });
  pasangPer("nn-per", nnPager, renderPesertaNd);
  renderPesertaNd();
}

function nnBaris() {
  const c = nnFilter.cari.trim().toLowerCase();
  return NONDAPEM_DATA.filter(r =>
    (!nnFilter.jenis || r.jenis === nnFilter.jenis) &&
    (!nnFilter.bank  || r.bank  === nnFilter.bank) &&
    (!nnFilter.pph   || (nnFilter.pph === "ada" ? r.pph > 0 : r.pph === 0)) &&
    (!c || r.nopens.toLowerCase().includes(c) || r.nama.toLowerCase().includes(c)
        || r.nik.toLowerCase().includes(c)));
}

function renderPesertaNd() {
  if (!$("#nn-body")) return;
  const p = NONDAPEM_PARAM, R = NONDAPEM_RINGKAS;
  const rows = nnBaris();
  const pg   = pagerPotong(rows, nnPager);
  const n    = v => v.toLocaleString("id-ID");

  $("#nn-sub").textContent =
    `Non Dapem ${p.blnbyr} · jenis bayar ${p.jnsbyr} — peserta yang dibayar di luar dapem`;

  /* angka ringkasan dari run-nya, bukan dijumlah dari baris contoh */
  $("#nn-metrics").innerHTML = [
    { l: "Bulan Bayar",   v: p.blnbyr,               c: "navy" },
    { l: "Jumlah Nopens", v: n(R.nopens),            c: "" },
    { l: "Jumlah Bruto",  v: miliar(R.bruto),        c: "" },
    { l: "Jumlah Netto",  v: miliar(R.netto),        c: "ok" }
  ].map(m => `<div class="metric"><div class="metric-lbl">${esc(m.l)}</div><div class="metric-val ${m.c}">${esc(m.v)}</div></div>`).join("");

  $("#nn-body").innerHTML = pg.hal.length ? pg.hal.map((r, i) => {
    const h = hitungNd(r);
    return `<tr>
      <td class="stick-l"><b>${esc(r.nopens)}</b></td>
      <td>${esc(r.nama)}</td>
      <td><span class="pill ${r.jenis === "12" ? "pill-warn" : "pill-info"}">${esc(r.jenis)}</span></td>
      <td>${esc(r.nik)}</td><td>${esc(r.mak)}</td><td>${esc(r.bank)}</td><td>${esc(r.cab)}</td>
      <td style="font-family:ui-monospace,monospace">${esc(r.norek)}</td>
      <td>${n(r.pokok)}</td><td>${n(r.istri)}</td><td>${n(r.anak)}</td><td>${n(r.beras)}</td>
      <td>${n(h.tunjLain)}</td>
      <td>${r.pph ? (r.jenis === "12"
            ? `<b style="color:var(--red)">${n(r.pph)}</b>` : n(r.pph)) : "0"}</td>
      <td>${n(r.bulat)}</td>
      <td><b>${n(h.bruto)}</b></td><td>${n(h.potong)}</td><td><b>${n(h.netto)}</b></td>
      <td class="stick-r"><button class="btn btn-info btn-sm" data-nn-detail="${pg.mulai + i}">Detail</button></td>
    </tr>`;
  }).join("")
  : `<tr><td colspan="19"><div class="empty"><h4>Tidak ada peserta</h4><p>Ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  $("#nn-note").innerHTML = pagerNote(pg, "peserta",
    `Pada data sebenarnya run ini berisi ${n(R.nopens)} nopens. PPh merah = uang duka wafat yang masih terkena potongan (temuan N-04).`);
  $("#nn-pager").innerHTML = pagerHtml(nnPager, pg, "data-nn-hal");
}

function nnDetail(i) {
  const r = nnBaris()[i];
  const h = hitungNd(r);
  const n = v => v.toLocaleString("id-ID");
  const grup = (judul, isi) => `
    <div class="subsection-title">${esc(judul)}</div>
    <div class="tbl-wrap"><table><tbody>${isi.map(([k, v]) => `
      <tr><td style="width:44%;color:var(--muted)">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("")}
    </tbody></table></div>`;
  $("#modal-title").textContent = `${r.nopens} · ${r.nama}`;
  $("#modal-sub").textContent   =
    `Non Dapem ${NONDAPEM_PARAM.blnbyr} — jenis bayar ${r.jenis} · ${NONDAPEM_JENIS_LABEL[r.jenis]}`;
  $("#modal-body").innerHTML =
    (r.jenis === "12" && r.pph
      ? `<div class="alert alert-bad"><span>⚠</span><span>Uang duka wafat tidak dikenakan PPh 21, tetapi baris ini masih memiliki potongan ${n(r.pph)}. Perbaikannya ada di temuan <b>N-04</b>.</span></div>` : "") +
    grup("IDENTITAS", [["Nomor Pensiun", r.nopens], ["Nama Penerima", r.nama],
                       ["Jenis Bayar", `${r.jenis} — ${NONDAPEM_JENIS_LABEL[r.jenis]}`], ["NIK", r.nik]]) +
    grup("PEMBAYARAN", [["Mata Anggaran", r.mak], ["Kantor Bayar", r.bank],
                        ["Kode Cabang", r.cab], ["Nomor Rekening", r.norek]]) +
    grup("PERHITUNGAN", [["Pensiun Pokok", n(r.pokok)], ["Tunjangan Istri", n(r.istri)],
                         ["Tunjangan Anak", n(r.anak)], ["Tunjangan Beras", n(r.beras)],
                         ["Tunjangan Cacat", n(r.cacat)], ["Tunjangan IRJA", n(r.irja)],
                         ["PPh 21", n(r.pph)],
                         ["Tunjangan Lain (cacat + PPh + IRJA)", n(h.tunjLain)],
                         ["Subtotal", n(h.sub)], ["Pembulatan", n(r.bulat)],
                         ["Jumlah Bruto", n(h.bruto)],
                         ["Potongan Lain", n(r.potLain)],
                         ["Jumlah Potongan", n(h.potong)], ["Jumlah Netto", n(h.netto)]]) +
    `<div class="tbl-note" style="text-align:left">Netto selalu kelipatan 100 — pembulatan dihitung dari selisihnya, bukan diisi manual.</div>`;
  openModal();
}

function exportPesertaNd() {
  const rows = nnBaris();
  modalExport({
    judul: "Export Daftar Peserta NON DAPEM",
    sub:   `Non Dapem ${NONDAPEM_PARAM.blnbyr} · jenis bayar ${NONDAPEM_PARAM.jnsbyr}`,
    lingkup: ["Baris sesuai filter aktif", "Seluruh peserta pada run ini"],
    ringkas: [["Bulan Bayar", NONDAPEM_PARAM.blnbyr],
              ["Sesuai Filter", `${rows.length} baris`],
              ["Seluruh Run", `${NONDAPEM_RINGKAS.nopens.toLocaleString("id-ID")} nopens`],
              ["Kolom", "18 kolom sesuai tampilan"]],
    nama: `Daftar-Peserta-NON-DAPEM-${NONDAPEM_PARAM.blnbyr}`
  });
}

/* --------------------------------------------------------------- interaksi */
document.addEventListener("click", e => {
  const det = e.target.closest("[data-nn-detail]");
  if (det) { nnDetail(+det.dataset.nnDetail); return; }

  const hal = e.target.closest("[data-nn-hal]");
  if (hal) { nnPager.hal = +hal.dataset.nnHal; renderPesertaNd(); return; }

  if (e.target.id === "nn-reset") {
    nnFilter = { jenis: "", bank: "", pph: "", cari: "" };
    nnPager.hal = 1;
    ["jenis", "bank", "pph", "cari"].forEach(k => {
      const el = $("#nn-f-" + k); if (el) el.value = "";
    });
    renderPesertaNd();
    return;
  }
  if (e.target.id === "nn-export") { exportPesertaNd(); return; }
});

initPesertaNd();

/* ====================================== KODE ACUAN REFERENSI KEPESERTAAN
   Layar "Daftar Kode Referensi" sudah tidak ada, tetapi daftar kodenya masih
   dibaca layar lain (mis. Pemulihan Data Peserta) untuk mengisi pilihan Pangkat dan
   Satker/Kesatuan agar konsisten dengan tabel referensi ASABRI. */
const refRows = DATA_REFERENSI;

/* ========================= PENGELOLAAN REFERENSI DATA KEPESERTAAN » UNOR
   Pemeliharaan daftar Unit Organisasi. Pencarian memakai Kode dan Nama Unit
   Organisasi secara terpisah, ditambah rentang Tanggal Buat.
   Kode UNOR harus unik — dicek saat tambah maupun ubah. */
let unorRows = DATA_UNOR.map((u, i) => ({ ...u, _id: i }));

const UNOR_PAGE_SIZE = 10;
const UNOR_HARI  = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const UNOR_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
let unorPage = 1;

/* "04/07/2026" → { d: Date, panjang: "Sabtu, 4 Juli 2026" } */
function unorTanggal(dmy) {
  const [d, m, y] = (dmy || "").split("/").map(Number);
  const tgl = new Date(y, m - 1, d);
  return { d: tgl, panjang: `${UNOR_HARI[tgl.getDay()]}, ${d} ${UNOR_BULAN[m - 1]} ${y}` };
}
function unorTglHariIni() {
  const d = new Date(), pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
/* Nilai <input type="date"> ("2026-07-04") → Date lokal, supaya perbandingan
   rentang tidak meleset satu hari karena new Date("…") dibaca sebagai UTC. */
function unorTglInput(v) {
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d);
}
/* Tanggal Buat (dd/mm/yyyy) ada di rentang filter Tanggal Buat (Dari)–(Sampai);
   batas yang dikosongkan diabaikan. Dipakai UNOR, Status Peserta, dan Batas
   Usia Pensiun. */
function refDalamRentang(dmy, dari, sampai) {
  const t = unorTanggal(dmy).d;
  return !(dari && t < unorTglInput(dari)) && !(sampai && t > unorTglInput(sampai));
}
function unorKodeTerpakai(kode, kecualiId) {
  return unorRows.some(u => u._id !== kecualiId && u.kode.toUpperCase() === kode.toUpperCase());
}

function unorBarisTersaring() {
  const kode   = ($("#unor-f-kode").value || "").trim().toLowerCase();
  const nama   = ($("#unor-f-nama").value || "").trim().toLowerCase();
  const dari   = $("#unor-f-dari").value;
  const sampai = $("#unor-f-sampai").value;

  return unorRows.filter(u =>
    (!kode || u.kode.toLowerCase().includes(kode)) &&
    (!nama || u.nama.toLowerCase().includes(nama)) &&
    refDalamRentang(u.tgl, dari, sampai));
}

function unorPaginationHtml(totalPages) {
  const nav = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-unor-page="${p}"`}>${label}</button>`;
  let html = nav(unorPage - 1, "‹", unorPage <= 1);
  for (let p = 1; p <= totalPages; p++) {
    html += `<button class="btn ${p === unorPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-unor-page="${p}">${p}</button>`;
  }
  return html + nav(unorPage + 1, "›", unorPage >= totalPages);
}

/* Pemeliharaan kode referensi adalah kewenangan Bidang Lojita di Divisi
   Kepesertaan; Kantor Cabang dan PIC UNOR/Kesatuan hanya melihat daftarnya. */
function unorBolehKelola() { return roleOfficer(); }

function renderUnor() {
  const boleh      = unorBolehKelola();
  const rows       = unorBarisTersaring();
  const totalPages = Math.max(1, Math.ceil(rows.length / UNOR_PAGE_SIZE));
  if (unorPage > totalPages) unorPage = totalPages;
  const start    = (unorPage - 1) * UNOR_PAGE_SIZE;
  const pageRows = rows.slice(start, start + UNOR_PAGE_SIZE);

  $("#unor-body").innerHTML = pageRows.length ? pageRows.map((u, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(unorTanggal(u.tgl).panjang)}</td>
      <td class="t-name">${esc(u.kode)}</td>
      <td class="t-strong">${esc(u.nama)}</td>
      <td class="truncate-cell" title="${esc(u.deskripsi)}">${esc(u.deskripsi)}</td>
      <td style="white-space:nowrap">${boleh ? `
        <button class="btn btn-info btn-sm" data-unor-ubah="${u._id}" title="Ubah UNOR">✎</button>
        <button class="btn btn-danger btn-sm" data-unor-hapus="${u._id}" title="Hapus UNOR">⌫</button>` : "—"}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="6"><div class="empty"><h4>Tidak ada unit organisasi</h4><p>Coba ubah kata kunci atau rentang Tanggal Buat.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + UNOR_PAGE_SIZE, rows.length);
  $("#unor-tambah").style.display = boleh ? "" : "none";
  $("#unor-count").textContent    = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} unit organisasi`;
  $("#unor-pagination").innerHTML = unorPaginationHtml(totalPages);
}

/* ------------------------------------------------------- Tambah / Ubah UNOR */
function unorForm(judul, awal, simpan) {
  $("#modal-title").textContent = judul;
  $("#modal-sub").textContent   = "Kode Unit Organisasi harus unik.";
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl" for="unor-m-kode">Kode Unit Organisasi <span class="req">*</span></label>
        <input class="inp" id="unor-m-kode" value="${esc(awal.kode || "")}" placeholder="Contoh: UNOR-AD-046">
        <div class="hint">Pola kode: UNOR-&lt;matra&gt;-&lt;nomor urut&gt;.</div>
      </div>
      <div class="field">
        <label class="fl" for="unor-m-nama">Nama Unit Organisasi <span class="req">*</span></label>
        <input class="inp" id="unor-m-nama" value="${esc(awal.nama || "")}" placeholder="Contoh: Markas Besar TNI Angkatan Darat (MABESAD)">
      </div>
    </div>
    <div class="grid2">
      <div class="field">
        <label class="fl" for="unor-m-singkatan">Nama Singkatan Unit Organisasi <span class="req">*</span></label>
        <input class="inp" id="unor-m-singkatan" value="${esc(awal.singkatan || "")}" placeholder="Contoh: MABESAD">
      </div>
      <div class="field">
        <label class="fl" for="unor-m-deskripsi">Deskripsi Unit Organisasi</label>
        <input class="inp" id="unor-m-deskripsi" value="${esc(awal.deskripsi || "")}" placeholder="Keterangan singkat unit organisasi">
      </div>
    </div>
    <div class="grid2">
      <div class="field">
        <label class="fl" for="unor-m-telepon">Telepon Unit Organisasi</label>
        <input class="inp" id="unor-m-telepon" value="${esc(awal.telepon || "")}" placeholder="Contoh: 021-8459123">
      </div>
      <div class="field">
        <label class="fl" for="unor-m-status">Default Status Personil</label>
        <select class="inp" id="unor-m-status">
          <option value="">— Pilih Status Personil —</option>
          ${SPP_STATUS_PERSONIL.map(s => `<option${s === awal.statusPersonil ? " selected" : ""}>${esc(s)}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="grid2">
      <div class="field" style="margin-bottom:0">
        <label class="fl" for="unor-m-angkatan">Angkatan</label>
        <select class="inp" id="unor-m-angkatan">
          <option value="">— Pilih Angkatan —</option>
          ${UNOR_ANGKATAN.map(a => `<option${a === awal.angkatan ? " selected" : ""}>${esc(a)}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="unor-m-batal">Batal</button>
      <button class="btn btn-primary" id="unor-m-simpan">Simpan</button>
    </div>`;
  openModal();
  $("#unor-m-batal").onclick  = closeModal;
  $("#unor-m-simpan").onclick = () => {
    const nilai = {
      kode:           $("#unor-m-kode").value.trim().toUpperCase(),
      nama:           $("#unor-m-nama").value.trim(),
      singkatan:      $("#unor-m-singkatan").value.trim().toUpperCase(),
      deskripsi:      $("#unor-m-deskripsi").value.trim(),
      telepon:        $("#unor-m-telepon").value.trim(),
      statusPersonil: $("#unor-m-status").value,
      angkatan:       $("#unor-m-angkatan").value
    };
    if (!nilai.kode || !nilai.nama || !nilai.singkatan) {
      toast("Kode, Nama, dan Nama Singkatan Unit Organisasi wajib diisi.", "bad");
      return;
    }
    simpan(nilai);
  };
}

$("#unor-tambah").onclick = () => unorForm("Tambah UNOR", {}, nilai => {
  if (unorKodeTerpakai(nilai.kode, null)) {
    toast(`Kode ${nilai.kode} sudah terdaftar pada daftar UNOR.`, "bad");
    return;
  }
  unorRows.unshift({
    ...nilai, tgl: unorTglHariIni(),
    _id: unorRows.length ? Math.max(...unorRows.map(u => u._id)) + 1 : 0
  });
  unorPage = 1;
  renderUnor();
  closeModal();
  toast("Unit organisasi baru berhasil disimpan.", "ok");
});

function unorUbah(u) {
  unorForm("Ubah UNOR", u, nilai => {
    if (unorKodeTerpakai(nilai.kode, u._id)) {
      toast(`Kode ${nilai.kode} sudah terdaftar pada daftar UNOR.`, "bad");
      return;
    }
    Object.assign(u, nilai);
    renderUnor();
    closeModal();
    toast("Perubahan unit organisasi berhasil disimpan.", "ok");
  });
}

function unorHapus(u) {
  $("#modal-title").textContent = "Hapus Unit Organisasi";
  $("#modal-sub").textContent   = `${u.kode} · ${u.nama}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Unit organisasi yang dihapus tidak lagi tersedia sebagai pilihan pada pengisian data peserta. Pastikan tidak ada peserta aktif yang masih terhubung ke unit ini.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="unor-hapus-batal">Batal</button>
      <button class="btn btn-danger-solid" id="unor-hapus-ya">Hapus</button>
    </div>`;
  openModal();
  $("#unor-hapus-batal").onclick = closeModal;
  $("#unor-hapus-ya").onclick    = () => {
    unorRows = unorRows.filter(x => x._id !== u._id);
    renderUnor();
    closeModal();
    toast(`Unit organisasi ${u.kode} berhasil dihapus.`, "ok");
  };
}

$("#unor-cari").onclick   = () => { unorPage = 1; renderUnor(); };
$("#unor-export").onclick = () => toast("Daftar unit organisasi diekspor ke Excel.");

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-unor-page]");
  if (bPage) { unorPage = +bPage.dataset.unorPage; renderUnor(); return; }

  const bUbah = e.target.closest("[data-unor-ubah]");
  if (bUbah) { unorUbah(unorRows.find(u => u._id === +bUbah.dataset.unorUbah)); return; }

  const bHapus = e.target.closest("[data-unor-hapus]");
  if (bHapus) { unorHapus(unorRows.find(u => u._id === +bHapus.dataset.unorHapus)); return; }
});

/* ============ PENGELOLAAN REFERENSI DATA KEPESERTAAN » STATUS PESERTA
   Daftar nilai Status Peserta yang boleh dipakai layar lain. Tanggal Buat
   diisi sistem saat entri dibuat dan tidak berubah saat entri diubah. Format
   tanggalnya sama dengan layar UNOR — helper unorTanggal()/unorTglHariIni()
   di atas dipakai ulang supaya tampilannya seragam satu sub modul. */
let stpRows = DATA_STATUS_PESERTA.map((s, i) => ({ ...s, _id: i }));

function stpBolehKelola() { return roleOfficer(); }

/* Pilihan filter mengikuti isi daftar supaya status baru ikut muncul; nilai
   yang sedang dipilih dipertahankan selama masih ada di daftar. */
function stpIsiFilter() {
  const sel = $("#stp-f-status");
  const dipilih = sel.value || "all";
  sel.innerHTML = `<option value="all">Semua Status Peserta</option>`
    + stpRows.map(s => `<option>${esc(s.status)}</option>`).join("");
  sel.value = stpRows.some(s => s.status === dipilih) ? dipilih : "all";
}

function stpBarisTersaring() {
  const status = $("#stp-f-status").value;
  const dari   = $("#stp-f-dari").value;
  const sampai = $("#stp-f-sampai").value;
  return stpRows.filter(s =>
    (status === "all" || s.status === status) &&
    refDalamRentang(s.tgl, dari, sampai));
}

function renderStatusPeserta() {
  stpIsiFilter();
  const boleh = stpBolehKelola();
  const rows  = stpBarisTersaring();

  $("#stp-body").innerHTML = rows.length ? rows.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(unorTanggal(s.tgl).panjang)}</td>
      <td class="t-strong">${esc(s.status)}</td>
      <td style="white-space:nowrap">${boleh ? `
        <button class="btn btn-info btn-sm" data-stp-ubah="${s._id}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-stp-hapus="${s._id}" title="Hapus Status Peserta">⌫</button>` : "—"}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="4"><div class="empty"><h4>Tidak ada status peserta</h4><p>Ubah filter Status Peserta, atau tambahkan lewat tombol Tambah Status Peserta.</p></div></td></tr>`;

  $("#stp-tambah").style.display = boleh ? "" : "none";
  $("#stp-count").textContent    = `Menampilkan ${rows.length} dari ${stpRows.length} status peserta.`;
}

/* Modal Tambah dan Ubah memakai form yang sama (pola unorForm). Entri yang
   sedang diubah dikecualikan dari cek duplikat. */
function stpForm(judul, sub, awal, simpan) {
  $("#modal-title").textContent = judul;
  $("#modal-sub").textContent   = sub;
  $("#modal-body").innerHTML = `
    <div class="field" style="margin-bottom:0">
      <label class="fl">Status Peserta <span class="req">*</span></label>
      <input class="inp" id="stp-m-status" value="${esc(awal.status || "")}" placeholder="Contoh: Cuti di Luar Tanggungan Negara">
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="stp-m-batal">Batal</button>
      <button class="btn btn-primary" id="stp-m-simpan">Simpan</button>
    </div>`;
  openModal();
  $("#stp-m-batal").onclick  = closeModal;
  $("#stp-m-simpan").onclick = () => {
    const status = $("#stp-m-status").value.trim();
    if (!status) { toast("Status Peserta wajib diisi.", "bad"); return; }
    if (stpRows.some(s => s._id !== awal._id && s.status.toLowerCase() === status.toLowerCase())) {
      toast(`Status Peserta ${status} sudah terdaftar.`, "bad");
      return;
    }
    simpan(status);
  };
}

$("#stp-tambah").onclick = () => stpForm("Tambah Status Peserta",
  "Status Peserta yang ditambahkan langsung tersedia sebagai pilihan di layar lain.", {}, status => {
    stpRows.unshift({
      tgl: unorTglHariIni(), status, oleh: PENGATURAN.namaUser,
      keterangan: "Belum ada keterangan.",
      _id: stpRows.length ? Math.max(...stpRows.map(s => s._id)) + 1 : 0
    });
    renderStatusPeserta();
    closeModal();
    toast("Status peserta baru berhasil disimpan.", "ok");
  });

function stpUbah(s) {
  stpForm("Ubah Status Peserta", "Tanggal Buat tidak berubah saat status peserta diubah.", s, status => {
    s.status = status;
    renderStatusPeserta();
    closeModal();
    toast(`Perubahan status peserta ${status} berhasil disimpan.`, "ok");
  });
}

function stpHapus(s) {
  $("#modal-title").textContent = "Hapus Status Peserta";
  $("#modal-sub").textContent   = s.status;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Status peserta yang dihapus tidak lagi tersedia sebagai pilihan pada pengisian data peserta. Pastikan tidak ada peserta yang masih memakai status ini.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="stp-h-batal">Batal</button>
      <button class="btn btn-danger-solid" id="stp-h-ya">Hapus</button>
    </div>`;
  openModal();
  $("#stp-h-batal").onclick = closeModal;
  $("#stp-h-ya").onclick    = () => {
    stpRows = stpRows.filter(x => x._id !== s._id);
    renderStatusPeserta();
    closeModal();
    toast(`Status peserta ${s.status} berhasil dihapus.`, "ok");
  };
}

$("#stp-cari").onclick   = () => renderStatusPeserta();
$("#stp-export").onclick = () => toast("Daftar status peserta diekspor ke Excel.");

document.addEventListener("click", e => {
  const bUbah = e.target.closest("[data-stp-ubah]");
  if (bUbah) { stpUbah(stpRows.find(s => s._id === +bUbah.dataset.stpUbah)); return; }

  const bHapus = e.target.closest("[data-stp-hapus]");
  if (bHapus) { stpHapus(stpRows.find(s => s._id === +bHapus.dataset.stpHapus)); return; }
});

/* ====== PENGELOLAAN REFERENSI DATA KEPESERTAAN » BATAS USIA PENSIUN
   Bentuknya sama dengan layar Status Peserta di atas: daftar nilai referensi
   dengan Tanggal Buat dari sistem, ditambah/diubah/dihapus lewat modal. */
let bupRows = DATA_BUP.map((b, i) => ({ ...b, _id: i }));

function bupBolehKelola() { return roleOfficer(); }

/* Filter Angkatan dan Pangkat/Golongan. Pilihan Pangkat/Golongan mengikuti
   Angkatan yang dipilih dan hanya menampilkan yang ada di daftar, berurutan
   sesuai BUP_GOLONGAN (pangkat terendah lebih dulu). */
function bupIsiFilter() {
  const sel = $("#bup-f-angkatan");
  const dipilih = sel.value || "all";
  sel.innerHTML = `<option value="all">Semua Angkatan</option>`
    + BUP_ANGKATAN.map(a => `<option>${esc(a)}</option>`).join("");
  sel.value = BUP_ANGKATAN.includes(dipilih) ? dipilih : "all";
  bupIsiFilterGol();
}

function bupIsiFilterGol() {
  const angkatan = $("#bup-f-angkatan").value;
  const sel      = $("#bup-f-gol");
  const dipilih  = sel.value || "all";
  const urutan   = angkatan === "all" ? BUP_ANGKATAN.flatMap(a => BUP_GOLONGAN[a]) : BUP_GOLONGAN[angkatan];
  const terpakai = new Set(bupRows.filter(b => angkatan === "all" || b.angkatan === angkatan).map(b => b.golongan));
  const daftar   = [...new Set(urutan)].filter(g => terpakai.has(g));
  sel.innerHTML = `<option value="all">Semua Pangkat/Golongan</option>`
    + daftar.map(g => `<option>${esc(g)}</option>`).join("");
  sel.value = daftar.includes(dipilih) ? dipilih : "all";
}

function bupBarisTersaring() {
  const angkatan = $("#bup-f-angkatan").value;
  const golongan = $("#bup-f-gol").value;
  const dari     = $("#bup-f-dari").value;
  const sampai   = $("#bup-f-sampai").value;
  return bupRows.filter(b =>
    (angkatan === "all" || b.angkatan === angkatan) &&
    (golongan === "all" || b.golongan === golongan) &&
    refDalamRentang(b.tgl, dari, sampai));
}

function renderBup() {
  bupIsiFilter();
  const boleh = bupBolehKelola();
  const rows  = bupBarisTersaring();

  $("#bup-body").innerHTML = rows.length ? rows.map((b, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(unorTanggal(b.tgl).panjang)}</td>
      <td>${esc(b.angkatan || "-")}</td>
      <td>${esc(b.golongan || "-")}</td>
      <td class="t-strong">${esc(b.bup)}</td>
      <td style="white-space:nowrap">${boleh ? `
        <button class="btn btn-info btn-sm" data-bup-ubah="${b._id}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-bup-hapus="${b._id}" title="Hapus Batas Usia Pensiun">⌫</button>` : "—"}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="6"><div class="empty"><h4>Tidak ada batas usia pensiun</h4><p>Ubah filter pencarian, atau tambahkan lewat tombol Tambah Batas Usia Pensiun.</p></div></td></tr>`;

  $("#bup-tambah").style.display = boleh ? "" : "none";
  $("#bup-count").textContent    = `Menampilkan ${rows.length} dari ${bupRows.length} batas usia pensiun.`;
}

$("#bup-f-angkatan").onchange = () => bupIsiFilterGol();

/* Modal Tambah dan Ubah memakai form yang sama. Field Pangkat/Golongan baru
   tampil setelah Angkatan dipilih, dan pilihannya mengikuti Angkatan tersebut
   (BUP_GOLONGAN). Satu Angkatan + Pangkat/Golongan hanya boleh punya satu
   batas usia pensiun. */
function bupForm(judul, sub, awal, simpan) {
  const usiaAwal = ((awal.bup || "").match(/(\d+)\s*Tahun/) || [])[1] || "";

  $("#modal-title").textContent = judul;
  $("#modal-sub").textContent   = sub;
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl" for="bup-m-angkatan">Angkatan <span class="req">*</span></label>
        <select class="inp" id="bup-m-angkatan">
          <option value="">Pilih Angkatan</option>
          ${BUP_ANGKATAN.map(a => `<option${a === awal.angkatan ? " selected" : ""}>${esc(a)}</option>`).join("")}
        </select>
      </div>
      <div class="field" id="bup-m-gol-field" style="display:none">
        <label class="fl" for="bup-m-gol">Pangkat/Golongan <span class="req">*</span></label>
        <select class="inp" id="bup-m-gol"></select>
      </div>
    </div>
    <div class="field" style="margin-bottom:0">
      <label class="fl" for="bup-m-nilai">Batas Usia Pensiun <span class="req">*</span></label>
      <div style="display:flex;align-items:center;gap:8px">
        <input class="inp" type="number" id="bup-m-nilai" min="1" max="99" value="${esc(usiaAwal)}" placeholder="Contoh: 58">
        <span style="color:var(--muted)">Tahun</span>
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bup-m-batal">Batal</button>
      <button class="btn btn-primary" id="bup-m-simpan">Simpan</button>
    </div>`;
  openModal();

  const isiGolongan = (angkatan, dipilih) => {
    const daftar = BUP_GOLONGAN[angkatan] || [];
    $("#bup-m-gol-field").style.display = angkatan ? "" : "none";
    $("#bup-m-gol").innerHTML = `<option value="">Pilih Pangkat/Golongan</option>`
      + daftar.map(g => `<option${g === dipilih ? " selected" : ""}>${esc(g)}</option>`).join("");
  };
  isiGolongan(awal.angkatan || "", awal.golongan || "");
  $("#bup-m-angkatan").onchange = () => isiGolongan($("#bup-m-angkatan").value, "");

  $("#bup-m-batal").onclick  = closeModal;
  $("#bup-m-simpan").onclick = () => {
    const angkatan = $("#bup-m-angkatan").value;
    const golongan = $("#bup-m-gol").value;
    const usia     = $("#bup-m-nilai").value.trim();
    if (!angkatan) { toast("Angkatan wajib dipilih.", "bad"); return; }
    if (!golongan) { toast("Pangkat/Golongan wajib dipilih.", "bad"); return; }
    if (!usia) { toast("Batas Usia Pensiun wajib diisi.", "bad"); return; }
    if (!/^\d+$/.test(usia) || +usia < 1) { toast("Batas Usia Pensiun harus berupa angka tahun.", "bad"); return; }
    if (bupRows.some(b => b._id !== awal._id && b.angkatan === angkatan && b.golongan === golongan)) {
      toast(`Batas usia pensiun untuk ${angkatan} ${golongan} sudah terdaftar.`, "bad");
      return;
    }
    simpan({ angkatan, golongan, bup: `${+usia} Tahun` });
  };
}

$("#bup-tambah").onclick = () => bupForm("Tambah Batas Usia Pensiun",
  "Batas usia pensiun dipakai sebagai acuan perhitungan hak peserta.", {}, nilai => {
    bupRows.unshift({
      tgl: unorTglHariIni(), ...nilai, oleh: PENGATURAN.namaUser,
      keterangan: "Belum ada keterangan.",
      _id: bupRows.length ? Math.max(...bupRows.map(b => b._id)) + 1 : 0
    });
    renderBup();
    closeModal();
    toast("Batas usia pensiun baru berhasil disimpan.", "ok");
  });

function bupUbah(b) {
  bupForm("Ubah Batas Usia Pensiun", "Tanggal Buat tidak berubah saat batas usia pensiun diubah.", b, nilai => {
    Object.assign(b, nilai);
    renderBup();
    closeModal();
    toast("Perubahan batas usia pensiun berhasil disimpan.", "ok");
  });
}

function bupHapus(b) {
  $("#modal-title").textContent = "Hapus Batas Usia Pensiun";
  $("#modal-sub").textContent   = b.bup;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Batas usia pensiun yang dihapus tidak lagi dipakai sebagai acuan perhitungan hak peserta. Pastikan tidak ada perhitungan berjalan yang masih merujuk entri ini.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bup-h-batal">Batal</button>
      <button class="btn btn-danger-solid" id="bup-h-ya">Hapus</button>
    </div>`;
  openModal();
  $("#bup-h-batal").onclick = closeModal;
  $("#bup-h-ya").onclick    = () => {
    bupRows = bupRows.filter(x => x._id !== b._id);
    renderBup();
    closeModal();
    toast("Batas usia pensiun berhasil dihapus.", "ok");
  };
}

$("#bup-cari").onclick   = () => renderBup();
$("#bup-export").onclick = () => toast("Daftar batas usia pensiun diekspor ke Excel.");

document.addEventListener("click", e => {
  const bUbah = e.target.closest("[data-bup-ubah]");
  if (bUbah) { bupUbah(bupRows.find(b => b._id === +bUbah.dataset.bupUbah)); return; }

  const bHapus = e.target.closest("[data-bup-hapus]");
  if (bHapus) { bupHapus(bupRows.find(b => b._id === +bHapus.dataset.bupHapus)); return; }
});

/* ========== PENGELOLAAN REFERENSI DATA KEPESERTAAN » SATUAN KERJA
   Tambah Satuan Kerja berupa halaman dengan dua mekanisme: Satuan (Kode,
   Nama, Alamat) dan Kolektif (unggah template Excel). Tanggal Buat diisi
   sistem saat disimpan. Unit Organisasi dan KPPN hanya ada pada data lama —
   entri baru belum merekamnya, jadi tampil "-". Kode Satuan Kerja unik. */
let skrRows = DATA_SATUAN_KERJA.map((s, i) => ({ ...s, _id: i }));

let skrForm = { mekanisme:"", berkas:false };

function skrBolehKelola() { return roleOfficer(); }

function skrKodeTerpakai(kode) { return skrRows.some(s => s.kode.toUpperCase() === kode.toUpperCase()); }

/* Entri baru tanpa Unit Organisasi tidak ikut jadi pilihan filter. */
function skrIsiFilter() {
  const sel = $("#skr-f-unor");
  const dipilih = sel.value || "all";
  const daftar = [...new Set(skrRows.map(s => s.unor).filter(Boolean))].sort();
  sel.innerHTML = `<option value="all">Semua Unit Organisasi</option>`
    + daftar.map(u => `<option>${esc(u)}</option>`).join("");
  sel.value = daftar.includes(dipilih) ? dipilih : "all";
}

function skrBarisTersaring() {
  const cari = ($("#skr-f-cari").value || "").trim().toLowerCase();
  const unor = $("#skr-f-unor").value;
  const mekanisme = $("#skr-f-mekanisme").value;
  return skrRows.filter(s =>
    (unor === "all" || s.unor === unor) &&
    (mekanisme === "all" || s.mekanisme === mekanisme) &&
    (!cari || s.kode.toLowerCase().includes(cari) || s.nama.toLowerCase().includes(cari)));
}

function renderSatuanKerja() {
  skrIsiFilter();
  const boleh = skrBolehKelola();
  const rows  = skrBarisTersaring();

  $("#skr-body").innerHTML = rows.length ? rows.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="t-name">${esc(s.kode)}</td>
      <td class="t-strong">${esc(s.nama)}</td>
      <td class="truncate-cell" title="${esc(s.unor || "")}">${esc(s.unor || "-")}</td>
      <td>${esc(s.mekanisme || "-")}</td>
      <td style="white-space:nowrap">${esc(unorTanggal(s.tgl).panjang)}</td>
      <td style="white-space:nowrap">${boleh ? `
        <button class="btn btn-info btn-sm" data-skr-ubah="${s._id}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-skr-hapus="${s._id}" title="Hapus Satuan Kerja">⌫</button>` : "—"}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada satuan kerja</h4><p>Ubah kata kunci atau filter pencarian, atau tambahkan lewat tombol Tambah Satuan Kerja.</p></div></td></tr>`;

  $("#skr-tambah").style.display = boleh ? "" : "none";
  $("#skr-count").textContent    = `Menampilkan ${rows.length} dari ${skrRows.length} satuan kerja.`;
}

function skrGotoView(view) {
  $("#skr-list-view").style.display = view === "list" ? "" : "none";
  $("#skr-form-view").style.display = view === "form" ? "" : "none";
  $("#skr-crumb").innerHTML =
    `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pengelolaan Referensi Data Kepesertaan</span>`
    + (view === "form" ? `<span>›</span><span>Satuan Kerja</span><span>›</span><b>Tambah Satuan Kerja</b>`
                       : `<span>›</span><b>Satuan Kerja</b>`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ------------------------------------------------ Tambah Satuan Kerja */
function skrResetUnggah() {
  skrForm.berkas = false;
  $("#skrf-dropzone").classList.remove("has-file");
  $("#skrf-file-title").textContent = "Tarik file ke sini atau klik untuk memilih";
  $("#skrf-file-sub").textContent   = "Format .xlsx, maksimal 5 MB";
}

/* Ganti mekanisme = kosongkan isian mekanisme sebelumnya. Tombol Batal/Simpan
   baru muncul setelah mekanisme dipilih. */
function skrTerapkanMekanisme() {
  const m = skrForm.mekanisme;
  $("#skrf-satuan").style.display   = m === "Satuan"   ? "" : "none";
  $("#skrf-kolektif").style.display = m === "Kolektif" ? "" : "none";
  $("#skrf-aksi").style.display     = m ? "" : "none";
  ["#skrf-kode-uker", "#skrf-kode", "#skrf-nama", "#skrf-deskripsi", "#skrf-telepon",
   "#skrf-kancab", "#skrf-kelurahan", "#skrf-kodepos", "#skrf-alamat"].forEach(id => { $(id).value = ""; });
  $("#skrf-kodepos-saran").style.display = "none";
  $("#skrf-kelurahan-list").classList.remove("open");
  skrResetUnggah();
}

function skrShowForm() {
  skrForm = { mekanisme:"", berkas:false };
  $("#skrf-mekanisme").value = "";
  skrTerapkanMekanisme();
  skrGotoView("form");
}

$("#skr-tambah").onclick   = skrShowForm;
$("#skrf-kembali").onclick = () => skrGotoView("list");
$("#skrf-batal").onclick   = () => skrGotoView("list");

$("#skrf-mekanisme").onchange = () => {
  skrForm.mekanisme = $("#skrf-mekanisme").value;
  skrTerapkanMekanisme();
};

/* Tombol template mengunduh berkas aslinya di folder ini lewat href + download. */
$("#skrf-template").href = encodeURIComponent(SATUAN_KERJA_KOLEKTIF_CONTOH.templateFile);
$("#skrf-template").setAttribute("download", SATUAN_KERJA_KOLEKTIF_CONTOH.templateFile);

$("#skrf-dropzone").onclick = () => {
  skrForm.berkas = true;
  $("#skrf-dropzone").classList.add("has-file");
  $("#skrf-file-title").textContent = SATUAN_KERJA_KOLEKTIF_CONTOH.namaBerkas;
  $("#skrf-file-sub").textContent   = `${SATUAN_KERJA_KOLEKTIF_CONTOH.rows.length} baris terbaca — siap disimpan`;
};

/* Entri baru selalu di atas; filter dikosongkan supaya baris yang baru
   disimpan pasti terlihat di tabel. */
function skrTambahBaris(b) {
  skrRows.unshift({
    unor:"", kppn:"", keterangan:"Belum ada keterangan.", ...b,
    tgl: unorTglHariIni(), oleh: PENGATURAN.namaUser,
    _id: skrRows.length ? Math.max(...skrRows.map(s => s._id)) + 1 : 0
  });
}
function skrSelesaiSimpan(pesan) {
  $("#skr-f-cari").value = "";
  $("#skr-f-unor").value = "all";
  $("#skr-f-mekanisme").value = "all";
  renderSatuanKerja();
  skrGotoView("list");
  toast(pesan, "ok");
}

$("#skrf-kancab").innerHTML += SATKER_KANTOR_CABANG.map(k => `<option>${esc(k)}</option>`).join("");

/* Autocomplete Desa/Kelurahan khusus form Satuan Kerja. Memakai tampilan yang
   sama dengan autocomplete Data Peserta (.autocomplete-list/.autocomplete-item),
   tetapi handler sendiri karena form ini tidak punya field Kantor Cabang
   bergaya "Kanca ..." yang dipakai pola .pp-scope. Memilih kelurahan mengisi
   Kode Pos; nilainya tetap boleh diubah manual. */
$("#skrf-kelurahan").oninput = () => {
  const q    = $("#skrf-kelurahan").value.trim().toLowerCase();
  const list = $("#skrf-kelurahan-list");
  const hits = q ? DATA_WILAYAH.filter(w => w.kelurahan.toLowerCase().includes(q)).slice(0, 8) : [];
  list.innerHTML = hits.map(w => `
    <div class="autocomplete-item" data-skrf-kel="${esc(w.kelurahan)}">
      ${esc(w.kelurahan)}<small>${esc(w.kecamatan)}, ${esc(w.kabupaten)}, ${esc(w.provinsi)}</small>
    </div>`).join("");
  list.classList.toggle("open", hits.length > 0);
};

$("#skrf-kodepos").oninput = () => { $("#skrf-kodepos-saran").style.display = "none"; };

document.addEventListener("click", e => {
  const item = e.target.closest("[data-skrf-kel]");
  if (item) {
    const w = DATA_WILAYAH.find(x => x.kelurahan === item.dataset.skrfKel);
    $("#skrf-kelurahan").value = `${w.kelurahan}, ${w.kecamatan}, ${w.kabupaten}, ${w.provinsi}`;
    if (w.kodepos) {
      $("#skrf-kodepos").value = w.kodepos;
      $("#skrf-kodepos-saran").textContent = "💡 Terisi otomatis dari desa/kelurahan — bisa diubah jika perlu.";
      $("#skrf-kodepos-saran").style.display = "";
    }
    $("#skrf-kelurahan-list").classList.remove("open");
    return;
  }
  if (!e.target.closest("#skrf-kelurahan")) $("#skrf-kelurahan-list").classList.remove("open");
});

function skrSimpanSatuan() {
  const kodeUker = $("#skrf-kode-uker").value.trim().toUpperCase();
  const kode     = $("#skrf-kode").value.trim().toUpperCase();
  const nama     = $("#skrf-nama").value.trim().toUpperCase();
  const alamat   = $("#skrf-alamat").value.trim();
  const kodePos  = $("#skrf-kodepos").value.trim();
  if (!kodeUker || !kode || !nama || !alamat || !kodePos) {
    toast("Seluruh field bertanda * wajib diisi.", "bad");
    return;
  }
  if (skrKodeTerpakai(kode)) { toast(`Kode ${kode} sudah terdaftar pada daftar Satuan Kerja.`, "bad"); return; }

  skrTambahBaris({
    kodeUker, kode, nama, alamat, kodePos,
    keterangan:    $("#skrf-deskripsi").value.trim() || "Belum ada keterangan.",
    telepon:       $("#skrf-telepon").value.trim(),
    kantorCabang:  $("#skrf-kancab").value,
    kelurahan:     $("#skrf-kelurahan").value.trim(),
    mekanisme:     "Satuan"
  });
  skrSelesaiSimpan(`Satuan kerja ${nama} berhasil disimpan.`);
}

/* Baris berkas contoh yang kodenya sudah terdaftar dilewati. Dimasukkan dari
   baris terakhir supaya urutan berkas tetap terjaga di bagian atas tabel. */
function skrSimpanKolektif() {
  if (!skrForm.berkas) { toast("Unggah berkas Satuan Kerja lebih dulu.", "bad"); return; }
  const rows  = SATUAN_KERJA_KOLEKTIF_CONTOH.rows;
  const masuk = rows.filter(r => !skrKodeTerpakai(r.kode));
  if (!masuk.length) { toast("Tidak ada satuan kerja baru — seluruh kode di berkas sudah terdaftar.", "bad"); return; }
  masuk.slice().reverse().forEach(r => skrTambahBaris({ ...r, mekanisme: "Kolektif" }));
  const dilewati = rows.length - masuk.length;
  skrSelesaiSimpan(`${masuk.length} satuan kerja berhasil disimpan`
    + (dilewati ? `, ${dilewati} dilewati karena kode sudah terdaftar.` : "."));
}

$("#skrf-simpan").onclick = () => {
  if (!skrForm.mekanisme) { toast("Pilih Mekanisme Tambah Satuan Kerja lebih dulu.", "bad"); return; }
  if (skrForm.mekanisme === "Satuan") skrSimpanSatuan(); else skrSimpanKolektif();
};

/* ----------------------------------------------------- Ubah & Hapus */
/* Ubah memakai field yang sama dengan mekanisme Satuan. Tanggal Buat dan
   Mekanisme Tambah Referensi tidak berubah. */
function skrUbah(s) {
  $("#modal-title").textContent = "Ubah Satuan Kerja";
  $("#modal-sub").textContent   = "Kode Satuan harus unik. Tanggal Buat tidak berubah.";
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl" for="skr-u-kode">Kode Satuan <span class="req">*</span></label>
        <input class="inp" id="skr-u-kode" value="${esc(s.kode)}">
      </div>
      <div class="field">
        <label class="fl" for="skr-u-nama">Nama Satuan <span class="req">*</span></label>
        <input class="inp" id="skr-u-nama" value="${esc(s.nama)}">
      </div>
    </div>
    <div class="field" style="margin-bottom:0">
      <label class="fl" for="skr-u-alamat">Alamat Satuan <span class="req">*</span></label>
      <textarea class="inp" id="skr-u-alamat" rows="3">${esc(s.alamat || "")}</textarea>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="skr-u-batal">Batal</button>
      <button class="btn btn-primary" id="skr-u-simpan">Simpan</button>
    </div>`;
  openModal();
  $("#skr-u-batal").onclick  = closeModal;
  $("#skr-u-simpan").onclick = () => {
    const kode   = $("#skr-u-kode").value.trim().toUpperCase();
    const nama   = $("#skr-u-nama").value.trim().toUpperCase();
    const alamat = $("#skr-u-alamat").value.trim();
    if (!kode || !nama || !alamat) { toast("Seluruh field bertanda * wajib diisi.", "bad"); return; }
    if (skrRows.some(x => x._id !== s._id && x.kode.toUpperCase() === kode)) {
      toast(`Kode ${kode} sudah terdaftar pada daftar Satuan Kerja.`, "bad");
      return;
    }
    Object.assign(s, { kode, nama, alamat });
    renderSatuanKerja();
    closeModal();
    toast(`Perubahan satuan kerja ${nama} berhasil disimpan.`, "ok");
  };
}

function skrHapus(s) {
  $("#modal-title").textContent = "Hapus Satuan Kerja";
  $("#modal-sub").textContent   = `${s.kode} · ${s.nama}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad"><span>⚠</span><span>Satuan kerja yang dihapus tidak lagi tersedia sebagai pilihan pada pengisian data peserta. Pastikan tidak ada peserta aktif yang masih terhubung ke satuan kerja ini.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="skr-h-batal">Batal</button>
      <button class="btn btn-danger-solid" id="skr-h-ya">Hapus</button>
    </div>`;
  openModal();
  $("#skr-h-batal").onclick = closeModal;
  $("#skr-h-ya").onclick    = () => {
    skrRows = skrRows.filter(x => x._id !== s._id);
    renderSatuanKerja();
    closeModal();
    toast(`Satuan kerja ${s.kode} berhasil dihapus.`, "ok");
  };
}

$("#skr-cari").onclick   = () => renderSatuanKerja();
$("#skr-export").onclick = () => toast("Daftar satuan kerja diekspor ke Excel.");

document.addEventListener("click", e => {
  const bUbah = e.target.closest("[data-skr-ubah]");
  if (bUbah) { skrUbah(skrRows.find(s => s._id === +bUbah.dataset.skrUbah)); return; }

  const bHapus = e.target.closest("[data-skr-hapus]");
  if (bHapus) { skrHapus(skrRows.find(s => s._id === +bHapus.dataset.skrHapus)); return; }
});

/* ================= PENGELOLAAN REFERENSI DATA KEPESERTAAN » DAERAH
   Daerah bertingkat Provinsi → Kota → Kecamatan → Kelurahan; induk tiap
   tingkat ada di DAERAH_INDUK. Kode anak wajib diawali kode induk + "."
   (pola BPS) supaya struktur pohonnya tidak rusak; kode semua tingkat wajib
   diisi. Daerah yang masih punya turunan tidak bisa dihapus.
   Tambah Daerah berupa halaman dengan dua mekanisme: Satuan (form yang
   fieldnya menyesuaikan Tingkat) dan Kolektif (unggah template Excel yang
   berkas & kolomnya berbeda per tingkat, lihat DAERAH_KOLEKTIF_CONTOH). */
let drhRows = DATA_DAERAH.map((d, i) => ({ ...d, _id: i }));

/* Placeholder field form Satuan per tingkat. Kode semua tingkat wajib. */
const DRH_FORM = {
  Provinsi:  { kodeWajib:true, contohNama:"DI YOGYAKARTA",     contohKode:"34" },
  Kota:      { kodeWajib:true, contohNama:"KOTA MALANG",       contohKode:"35.73" },
  Kecamatan: { kodeWajib:true, contohNama:"KEC. BENOWO",       contohKode:"35.78.13" },
  Kelurahan: { kodeWajib:true, contohNama:"KEL. SONOKWIJENAN", contohKode:"35.78.09.1002" }
};

let drhForm = { mekanisme:"", tingkat:"", berkas:false };

function drhBolehKelola() { return roleOfficer(); }

function drhCariKode(kode) { return kode ? drhRows.find(d => d.kode === kode) : null; }
/* Kelurahan tanpa kode tidak mungkin punya turunan — tanpa penjaga ini,
   kode kosong akan "mencocokkan" seluruh Provinsi yang induknya juga kosong. */
function drhJumlahTurunan(d) { return d.kode ? drhRows.filter(x => x.induk === d.kode).length : 0; }

/* Urut kode supaya anak tampil tepat di bawah induknya; Kelurahan tanpa kode
   memakai kode induknya dan diletakkan setelah induk tersebut. */
function drhBandingkan(a, b) {
  const ka = a.kode || a.induk, kb = b.kode || b.induk;
  return ka.localeCompare(kb, "id", { numeric: true }) || (a.kode ? 0 : 1) - (b.kode ? 0 : 1);
}

/* Provinsi = angka saja; tingkat lain = kode induk + "." + angka (boleh
   bertitik lagi, mis. kelurahan 35.78.09.1001 di bawah kota 35.78). */
function drhKodeSah(kode, induk) {
  if (!induk) return /^\d+$/.test(kode);
  return kode.startsWith(induk + ".") && /^\d+(\.\d+)*$/.test(kode.slice(induk.length + 1));
}

function drhIsiFilter() {
  const sel = $("#drh-f-tingkat");
  const dipilih = sel.value || "all";
  sel.innerHTML = `<option value="all">Semua Tingkat</option>`
    + DAERAH_TINGKAT.map(t => `<option>${esc(t)}</option>`).join("");
  sel.value = DAERAH_TINGKAT.includes(dipilih) ? dipilih : "all";
}

function drhBarisTersaring() {
  const cari    = ($("#drh-f-cari").value || "").trim().toLowerCase();
  const tingkat = $("#drh-f-tingkat").value;
  const mekanisme = $("#drh-f-mekanisme").value;
  return drhRows
    .filter(d =>
      (tingkat === "all" || d.tingkat === tingkat) &&
      (mekanisme === "all" || d.mekanisme === mekanisme) &&
      (!cari || d.kode.toLowerCase().includes(cari) || d.nama.toLowerCase().includes(cari)))
    .sort(drhBandingkan);
}

/* Dipanggil setelah simpan supaya baris yang baru disimpan pasti terlihat. */
function drhResetFilter() {
  $("#drh-f-cari").value      = "";
  $("#drh-f-tingkat").value   = "all";
  $("#drh-f-mekanisme").value = "all";
}

function renderDaerah() {
  drhIsiFilter();
  const boleh = drhBolehKelola();
  const rows  = drhBarisTersaring();

  $("#drh-body").innerHTML = rows.length ? rows.map((d, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="t-name">${esc(d.kode || "-")}</td>
      <td class="t-strong">${esc(d.nama)}</td>
      <td><span class="pill pill-info">${esc(d.tingkat)}</span></td>
      <td>${esc(d.mekanisme || "-")}</td>
      <td style="white-space:nowrap">${esc(unorTanggal(d.tgl).panjang)}</td>
      <td style="white-space:nowrap">${boleh ? `
        <button class="btn btn-info btn-sm" data-drh-ubah="${d._id}">✎ Ubah</button>
        <button class="btn btn-danger btn-sm" data-drh-hapus="${d._id}" title="Hapus Daerah">⌫</button>` : "—"}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada daerah</h4><p>Ubah kata kunci atau filter pencarian, atau tambahkan lewat tombol Tambah Daerah.</p></div></td></tr>`;

  $("#drh-tambah").style.display = boleh ? "" : "none";
  $("#drh-count").textContent    = `Menampilkan ${rows.length} dari ${drhRows.length} daerah.`;
}

function daerahGotoView(view) {
  $("#drh-list-view").style.display = view === "list" ? "" : "none";
  $("#drh-form-view").style.display = view === "form" ? "" : "none";
  $("#drh-crumb").innerHTML =
    `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pengelolaan Referensi Data Kepesertaan</span>`
    + (view === "form" ? `<span>›</span><span>Daerah</span><span>›</span><b>Tambah Daerah</b>`
                       : `<span>›</span><b>Daerah</b>`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ------------------------------------------------------ Tambah Daerah */
function drhResetUnggah() {
  drhForm.berkas = false;
  $("#drhf-dropzone").classList.remove("has-file");
  $("#drhf-file-title").textContent = "Tarik file ke sini atau klik untuk memilih";
  $("#drhf-file-sub").textContent   = "Format .xlsx, maksimal 5 MB";
}

/* Bagian di bawah Mekanisme + Tingkat digambar ulang setiap salah satunya
   berubah: form Satuan, atau tombol template + unggah untuk Kolektif. Tombol
   Batal/Simpan baru muncul setelah Tingkat dipilih. */
function drhTerapkanPilihan() {
  const { mekanisme, tingkat } = drhForm;
  const satuan   = mekanisme === "Satuan"   && !!tingkat;
  const kolektif = mekanisme === "Kolektif" && !!tingkat;
  $("#drhf-satuan").style.display   = satuan   ? "" : "none";
  $("#drhf-kolektif").style.display = kolektif ? "" : "none";
  $("#drhf-template").style.display = kolektif ? "" : "none";
  $("#drhf-aksi").style.display     = tingkat  ? "" : "none";
  if (satuan) drhRenderSatuan(); else $("#drhf-satuan").innerHTML = "";
  drhSetTemplate(kolektif ? tingkat : "");
  drhResetUnggah();
}

/* Tombol template mengunduh berkas milik tingkat terpilih lewat atribut
   href + download (berkas aslinya ada di folder ini), dan susunan kolom
   templatenya ditampilkan di bawah area unggah. */
function drhSetTemplate(tingkat) {
  const tpl    = DAERAH_KOLEKTIF_CONTOH[tingkat];
  const tombol = $("#drhf-template");
  if (tpl) {
    tombol.href = encodeURIComponent(tpl.templateFile);
    tombol.setAttribute("download", tpl.templateFile);
  } else {
    tombol.removeAttribute("href");
  }
  $("#drhf-kolom").textContent = tpl ? `Kolom template: ${tpl.kolom.join(", ")}.` : "";
}

function drhRenderSatuan() {
  const t      = drhForm.tingkat;
  const cfg    = DRH_FORM[t];
  const tInduk = DAERAH_INDUK[t];
  const calon  = tInduk ? drhRows.filter(d => d.tingkat === tInduk).sort(drhBandingkan) : [];
  const hintAwal = tInduk ? `Pilih Nama ${tInduk} lebih dulu untuk melihat awalan kodenya.` : "Kode Provinsi berupa angka.";

  $("#drhf-satuan").innerHTML = `
    <div class="grid3">
      ${tInduk ? `
      <div class="field">
        <label class="fl" for="drhf-induk">Nama ${esc(tInduk)} <span class="req">*</span></label>
        <select class="inp" id="drhf-induk">
          <option value="">— Pilih ${esc(tInduk)} —</option>
          ${calon.map(d => `<option value="${esc(d.kode)}">${esc(d.nama)} (${esc(d.kode)})</option>`).join("")}
        </select>
      </div>` : ""}
      <div class="field">
        <label class="fl" for="drhf-nama">Nama ${esc(t)} <span class="req">*</span></label>
        <input class="inp" id="drhf-nama" placeholder="Contoh: ${esc(cfg.contohNama)}">
      </div>
      <div class="field">
        <label class="fl" for="drhf-kode">Kode ${esc(t)}${cfg.kodeWajib ? ` <span class="req">*</span>` : ""}</label>
        <input class="inp" id="drhf-kode" placeholder="Contoh: ${esc(cfg.contohKode)}">
        <div class="hint" id="drhf-kode-hint">${esc(hintAwal)}</div>
      </div>
    </div>`;

  if (tInduk) {
    $("#drhf-induk").onchange = () => {
      const k = $("#drhf-induk").value;
      $("#drhf-kode-hint").textContent = k ? `Kode harus diawali ${k}.` : hintAwal;
    };
  }
}

function drhShowForm() {
  drhForm = { mekanisme:"", tingkat:"", berkas:false };
  $("#drhf-mekanisme").value = "";
  $("#drhf-tingkat").disabled  = true;
  $("#drhf-tingkat").innerHTML = `<option value="">Pilih Mekanisme lebih dulu</option>`;
  drhTerapkanPilihan();
  daerahGotoView("form");
}

$("#drh-tambah").onclick   = drhShowForm;
$("#drhf-kembali").onclick = () => daerahGotoView("list");
$("#drhf-batal").onclick   = () => daerahGotoView("list");

/* Ganti mekanisme = mulai ulang dari pilihan Tingkat. */
$("#drhf-mekanisme").onchange = () => {
  drhForm.mekanisme = $("#drhf-mekanisme").value;
  drhForm.tingkat   = "";
  $("#drhf-tingkat").disabled  = !drhForm.mekanisme;
  $("#drhf-tingkat").innerHTML = drhForm.mekanisme
    ? `<option value="">— Pilih Tingkat —</option>` + DAERAH_TINGKAT.map(t => `<option>${esc(t)}</option>`).join("")
    : `<option value="">Pilih Mekanisme lebih dulu</option>`;
  drhTerapkanPilihan();
};

$("#drhf-tingkat").onchange = () => {
  drhForm.tingkat = $("#drhf-tingkat").value;
  drhTerapkanPilihan();
};

$("#drhf-template").onclick = () => {
  if (drhForm.tingkat) toast(`Template Daerah ${drhForm.tingkat} diunduh.`);
};

$("#drhf-dropzone").onclick = () => {
  const contoh = DAERAH_KOLEKTIF_CONTOH[drhForm.tingkat];
  if (!contoh) { toast("Pilih Tingkat lebih dulu.", "bad"); return; }
  drhForm.berkas = true;
  $("#drhf-dropzone").classList.add("has-file");
  $("#drhf-file-title").textContent = contoh.namaBerkas;
  $("#drhf-file-sub").textContent   = `${contoh.rows.length} baris terbaca — siap disimpan`;
};

function drhTambahBaris(baris) {
  drhRows.push({
    ...baris, tgl: unorTglHariIni(), oleh: PENGATURAN.namaUser,
    _id: drhRows.length ? Math.max(...drhRows.map(d => d._id)) + 1 : 0
  });
}

function drhSimpanSatuan() {
  const t      = drhForm.tingkat;
  const tInduk = DAERAH_INDUK[t];
  const induk  = tInduk ? $("#drhf-induk").value : "";
  const nama   = $("#drhf-nama").value.trim().toUpperCase();
  const kode   = $("#drhf-kode").value.trim();

  if ((tInduk && !induk) || !nama || (DRH_FORM[t].kodeWajib && !kode)) {
    toast("Seluruh field bertanda * wajib diisi.", "bad");
    return;
  }
  if (kode && drhCariKode(kode)) { toast(`Kode ${kode} sudah terdaftar pada daftar Daerah.`, "bad"); return; }
  if (kode && !drhKodeSah(kode, induk)) {
    toast(induk ? `Kode ${t} harus diawali ${induk}. lalu angka, mis. ${induk}.01.` : "Kode Provinsi harus berupa angka.", "bad");
    return;
  }
  if (drhRows.some(d => d.tingkat === t && d.induk === induk && d.nama === nama)) {
    toast(`${t} ${nama} sudah terdaftar.`, "bad");
    return;
  }

  drhTambahBaris({ kode, nama, tingkat: t, induk, mekanisme: "Satuan" });
  drhResetFilter();
  renderDaerah();
  daerahGotoView("list");
  toast(`${t} ${nama} berhasil disimpan.`, "ok");
}

/* Baris berkas contoh yang kodenya sudah terdaftar, atau induknya sudah
   tidak ada, dilewati — sisanya masuk ke daftar. */
function drhSimpanKolektif() {
  const t = drhForm.tingkat;
  if (!drhForm.berkas) { toast("Unggah berkas daerah lebih dulu.", "bad"); return; }

  const rows  = DAERAH_KOLEKTIF_CONTOH[t].rows;
  const masuk = rows.filter(r => !drhCariKode(r.kode) && (!r.induk || drhCariKode(r.induk)));
  if (!masuk.length) {
    toast("Tidak ada daerah baru — seluruh kode di berkas sudah terdaftar.", "bad");
    return;
  }

  masuk.forEach(r => drhTambahBaris({ ...r, tingkat: t, mekanisme: "Kolektif" }));
  const dilewati = rows.length - masuk.length;
  drhResetFilter();
  renderDaerah();
  daerahGotoView("list");
  toast(`${masuk.length} daerah ${t} berhasil disimpan`
    + (dilewati ? `, ${dilewati} dilewati karena kode sudah terdaftar.` : "."), "ok");
}

$("#drhf-simpan").onclick = () => {
  if (!drhForm.mekanisme || !drhForm.tingkat) { toast("Pilih Mekanisme dan Tingkat lebih dulu.", "bad"); return; }
  if (drhForm.mekanisme === "Satuan") drhSimpanSatuan(); else drhSimpanKolektif();
};

/* ----------------------------------------------------- Ubah & Hapus */
/* Ubah memakai field yang sama dengan mekanisme Satuan untuk tingkatnya.
   Tingkat, Tanggal Buat, dan Mekanisme Tambah Referensi tidak berubah.
   Daerah yang masih punya turunan dikunci Kode dan Induknya, supaya kode
   anak-anaknya tetap diawali kode induk yang benar. */
function drhUbah(d) {
  const t       = d.tingkat;
  const cfg     = DRH_FORM[t];
  const tInduk  = DAERAH_INDUK[t];
  const turunan = drhJumlahTurunan(d);
  const kunci   = turunan > 0;
  const calon   = tInduk ? drhRows.filter(x => x.tingkat === tInduk).sort(drhBandingkan) : [];
  const hintAwal = d.induk ? `Kode harus diawali ${d.induk}.` : "Kode Provinsi berupa angka.";

  $("#modal-title").textContent = `Ubah ${t}`;
  $("#modal-sub").textContent   = `${d.kode || "-"} · ${d.nama}`;
  $("#modal-body").innerHTML = `
    ${kunci ? `<div class="alert alert-info"><span>ⓘ</span><span>${esc(t)} ini masih memiliki ${turunan} daerah turunan, jadi Kode${tInduk ? ` dan Nama ${esc(tInduk)}` : ""} tidak bisa diubah.</span></div>` : ""}
    <div class="grid2">
      <div class="field">
        <label class="fl">Tingkat</label>
        <input class="inp" value="${esc(t)}" readonly>
      </div>
      ${tInduk ? `
      <div class="field">
        <label class="fl" for="drh-u-induk">Nama ${esc(tInduk)} <span class="req">*</span></label>
        <select class="inp" id="drh-u-induk"${kunci ? " disabled" : ""}>
          <option value="">— Pilih ${esc(tInduk)} —</option>
          ${calon.map(x => `<option value="${esc(x.kode)}"${x.kode === d.induk ? " selected" : ""}>${esc(x.nama)} (${esc(x.kode)})</option>`).join("")}
        </select>
      </div>` : ""}
    </div>
    <div class="grid2">
      <div class="field" style="margin-bottom:0">
        <label class="fl" for="drh-u-nama">Nama ${esc(t)} <span class="req">*</span></label>
        <input class="inp" id="drh-u-nama" value="${esc(d.nama)}">
      </div>
      <div class="field" style="margin-bottom:0">
        <label class="fl" for="drh-u-kode">Kode ${esc(t)}${cfg.kodeWajib ? ` <span class="req">*</span>` : ""}</label>
        <input class="inp" id="drh-u-kode" value="${esc(d.kode)}"${kunci ? " readonly" : ""} placeholder="Contoh: ${esc(cfg.contohKode)}">
        <div class="hint" id="drh-u-kode-hint">${esc(hintAwal)}</div>
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="drh-u-batal">Batal</button>
      <button class="btn btn-primary" id="drh-u-simpan">Simpan</button>
    </div>`;
  openModal();

  if (tInduk && !kunci) {
    $("#drh-u-induk").onchange = () => {
      const k = $("#drh-u-induk").value;
      $("#drh-u-kode-hint").textContent = k ? `Kode harus diawali ${k}.` : `Pilih Nama ${tInduk} lebih dulu untuk melihat awalan kodenya.`;
    };
  }

  $("#drh-u-batal").onclick  = closeModal;
  $("#drh-u-simpan").onclick = () => {
    const induk = tInduk ? $("#drh-u-induk").value : "";
    const nama  = $("#drh-u-nama").value.trim().toUpperCase();
    const kode  = $("#drh-u-kode").value.trim();

    if ((tInduk && !induk) || !nama || (cfg.kodeWajib && !kode)) {
      toast("Seluruh field bertanda * wajib diisi.", "bad");
      return;
    }
    if (kode && drhRows.some(x => x._id !== d._id && x.kode === kode)) {
      toast(`Kode ${kode} sudah terdaftar pada daftar Daerah.`, "bad");
      return;
    }
    if (kode && !drhKodeSah(kode, induk)) {
      toast(induk ? `Kode ${t} harus diawali ${induk}. lalu angka, mis. ${induk}.01.` : "Kode Provinsi harus berupa angka.", "bad");
      return;
    }
    if (drhRows.some(x => x._id !== d._id && x.tingkat === t && x.induk === induk && x.nama === nama)) {
      toast(`${t} ${nama} sudah terdaftar.`, "bad");
      return;
    }

    Object.assign(d, { induk, nama, kode });
    renderDaerah();
    closeModal();
    toast(`Perubahan ${t} ${nama} berhasil disimpan.`, "ok");
  };
}

function drhHapus(d) {
  const turunan = drhJumlahTurunan(d);
  $("#modal-title").textContent = "Hapus Daerah";
  $("#modal-sub").textContent   = `${d.kode || "-"} · ${d.nama}`;
  $("#modal-body").innerHTML = turunan ? `
    <div class="alert alert-bad"><span>⚠</span><span>Daerah ini masih memiliki ${turunan} daerah turunan. Hapus seluruh daerah turunannya lebih dulu.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="drh-h-batal">Tutup</button>
    </div>` : `
    <div class="alert alert-bad"><span>⚠</span><span>Daerah yang dihapus tidak lagi tersedia sebagai pilihan alamat peserta. Pastikan tidak ada peserta yang masih memakai daerah ini.</span></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="drh-h-batal">Batal</button>
      <button class="btn btn-danger-solid" id="drh-h-ya">Hapus</button>
    </div>`;
  openModal();
  $("#drh-h-batal").onclick = closeModal;
  if (turunan) return;
  $("#drh-h-ya").onclick = () => {
    drhRows = drhRows.filter(x => x._id !== d._id);
    renderDaerah();
    closeModal();
    toast(`Daerah ${d.nama} berhasil dihapus.`, "ok");
  };
}

$("#drh-cari").onclick   = () => renderDaerah();
$("#drh-export").onclick = () => toast("Daftar daerah diekspor ke Excel.");

document.addEventListener("click", e => {
  const bUbah = e.target.closest("[data-drh-ubah]");
  if (bUbah) { drhUbah(drhRows.find(d => d._id === +bUbah.dataset.drhUbah)); return; }

  const bHapus = e.target.closest("[data-drh-hapus]");
  if (bHapus) { drhHapus(drhRows.find(d => d._id === +bHapus.dataset.drhHapus)); return; }
});

/* ======================================================= PEMULIHAN DATA PESERTA
   Tiga layar berbagi satu daftar `sppRows`:
     Pemulihan        — officer merekam data peserta lewat form tambah.
     Approval         — pengajuan berstatus "Tertunda" disetujui atau ditolak.
     Daftar Nominatif — pengajuan yang sudah disetujui, datanya siap dipakai.
   Begitu disetujui, barisnya juga dibentuk menjadi satu peserta lengkap di
   DATA_PESERTA_KELOLA supaya tombol Detail membuka halaman Detail Peserta
   yang sama persis dengan List Peserta. */
let sppRows = DATA_SPP.map((r, i) => ({ ...r, _id: i, rekomendasi: r.rekomendasi.map(k => ({ ...k })) }));

/* Nomor permohonan meneruskan deret terakhir pada data contoh, jadi nomor
   pengajuan baru tidak pernah bentrok saat data dummy ditambah. */
let sppSeq = Math.max(0, ...sppRows.map(r => +String(r.no).slice(-5) || 0));

function sppPillStatus(s) {
  return s === "Disetujui" ? "pill-ok" : s === "Ditolak" ? "pill-bad" : "pill-warn";
}

/* DATA_SPP memakai "dd/mm/yyyy", DATA_PESERTA_KELOLA memakai "dd-mm-yyyy". */
function sppTglStrip(t) { return (t || "").replace(/\//g, "-") || "-"; }

/* Bentuk satu baris peserta lengkap dari pengajuan yang disetujui, memakai
   pembangun data yang sama dengan List Peserta, lalu simpan
   nomor uniknya di baris SPP sebagai penghubung ke layar detail. */
function sppDaftarkanPeserta(r) {
  if (r.migrasiId) return r.migrasiId;

  const n = DATA_PESERTA_KELOLA.length;
  const p = {
    migrasiId:      `MG-${String(9000001 + n).padStart(10, "0")}`,
    nrp:            r.nrp,
    nopens:         "-",
    ktpa:           r.kpa,
    nama:           r.nama,
    tempatLahir:    r.tempatLahir || "-",
    tglLahir:       sppTglStrip(r.tglLahir),
    tmt:            sppTglStrip(r.tmt),
    noSkep:         r.noSkep || "-",
    tglSkep:        sppTglStrip(r.tglSkep),
    noSkepPensiun:  r.noSkepPensiun || "-",
    tglSkepPensiun: sppTglStrip(r.tglSkepPensiun),
    pangkatAwal:    r.pangkatAwal || "-",
    pangkatAkhir:   r.pangkat || r.pangkatAwal || "-",
    kesatuan:       r.kesatuan,
    angkatan:       r.angkatan || "TNI-AD",
    vip:            "TIDAK",
    statusPeserta:  "AKTIF",
    alihStatus:     "-",
    statusValid:    "Valid"
  };
  p.profil    = lengkapiProfilPeserta(p, n);
  p.keluarga  = buatKeluargaPeserta(p, n);
  p.hakProduk = buatHakProdukPeserta(p, n);
  lengkapiDetailHak(p);
  const h = buatHutangPeserta(p, n);
  p.hutang      = h.hutang;
  p.hutangMitra = h.hutangMitra;
  lengkapiSejarahHutang(p);
  const s = buatRiwayatSptbPeserta(p, n);
  p.sptb      = s.sptb;
  p.perubahan = s.perubahan;
  p.dapem     = buatDapemPeserta(p, n);
  p.dataCacat = buatDataCacat(p, n);

  DATA_PESERTA_KELOLA.push(p);
  r.migrasiId = p.migrasiId;
  return p.migrasiId;
}

/* Data contoh yang sudah berstatus "Disetujui" ikut didaftarkan saat muat
   supaya Daftar Nominatif tidak kosong sejak awal. */
sppRows.filter(r => r.status === "Disetujui").forEach(sppDaftarkanPeserta);


renderUnor();
renderStatusPeserta();
renderBup();
renderSatuanKerja();
renderDaerah();

/* -------------------- Layar Pemulihan + form "+ Tambah Pemulihan Data Peserta"
   Officer Kantor Cabang merekam data peserta lewat form lima section, lalu
   hasil simpan masuk ke `sppRows` berstatus "Tertunda" dan layar langsung
   berpindah ke Approval Pemulihan Data Peserta. */

let sptKeluarga    = [];
let sptPangkat     = [];
let sptBerkasTetap = {};
let sptBerkasLain  = [];
let sptNextId      = 1;
let sptUker        = null;   // Satuan Kerja yang dipilih untuk field UKER

function sptOpsi(list, kosong, terpilih) {
  return `<option value="">${esc(kosong)}</option>`
    + list.map(v => `<option ${v === terpilih ? "selected" : ""}>${esc(v)}</option>`).join("");
}

function isiPilihanSptForm() {
  $("#spt-angkatan").innerHTML        = sptOpsi(SPP_ANGKATAN, "— Silahkan Pilih Angkatan —");
  $("#spt-status-personil").innerHTML = sptOpsi(SPP_STATUS_PERSONIL, "— Silahkan Pilih Status Personil —");
  $("#spt-unor").innerHTML            = sptOpsi(SPP_UNOR, "— Silahkan Pilih Unit Organisasi —");
  $("#spt-pangkat-awal").innerHTML    = sptOpsi(SPP_PANGKAT, "— Silahkan Pilih Pangkat —");
  $("#spt-pangkat-akhir").innerHTML   = sptOpsi(SPP_PANGKAT, "— Silahkan Pilih Pangkat —");
  $("#spt-bintang-jasa").innerHTML    = sptOpsi(SPP_BINTANG_JASA, "— Silahkan Pilih Bintang Jasa —");
  $("#spt-jk").innerHTML              = sptOpsi(SPP_JENIS_KELAMIN, "— Silahkan Pilih Jenis Kelamin —");
  $("#spt-status-kawin").innerHTML    = sptOpsi(SPP_STATUS_KAWIN, "— Silahkan Pilih Status Kawin —");
}

/* ------------------------------------------ UKER: pencarian Satuan Kerja
   Pilihannya diambil dari referensi Satuan Kerja (`skrRows`, termasuk entri
   yang baru ditambah). Memilih satu UKER langsung mengisi Kancab ASABRI sesuai
   lokasinya — kabupaten/kota di ujung alamat satuan, dipetakan lewat
   SPP_KANCAB_LOKASI di data.js. */
function sptLokasiUker(s) {
  const bagian = (s.alamat || "").split(",");
  return bagian[bagian.length - 1].trim();
}

function sptRenderDaftarUker() {
  const q = $("#spt-uker").value.trim().toLowerCase();
  const hits = skrRows
    .filter(s => !q || s.nama.toLowerCase().includes(q) || s.kode.toLowerCase().includes(q))
    .slice(0, 8);
  $("#spt-uker-list").innerHTML = hits.map(s => `
    <div class="autocomplete-item" data-uker="${esc(s.kode)}">${esc(s.nama)}
      <small>${esc(s.kode)} · ${esc(sptLokasiUker(s) || "-")}</small>
    </div>`).join("");
  $("#spt-uker-list").classList.toggle("open", hits.length > 0);
}

/* Mengetik ulang membatalkan pilihan sebelumnya, jadi Kancab ikut dikosongkan. */
$("#spt-uker").oninput = () => { sptUker = null; $("#spt-kancab").value = ""; sptRenderDaftarUker(); };
$("#spt-uker").onfocus = sptRenderDaftarUker;
$("#spt-uker").onblur  = () => $("#spt-uker-list").classList.remove("open");
/* mousedown + preventDefault: input tidak kehilangan fokus sebelum item terpilih */
$("#spt-uker-list").onmousedown = e => {
  const item = e.target.closest(".autocomplete-item");
  if (!item) return;
  e.preventDefault();
  sptUker = skrRows.find(s => s.kode === item.dataset.uker);
  $("#spt-uker").value = sptUker.nama;
  $("#spt-uker-list").classList.remove("open");
  const lokasi = sptLokasiUker(sptUker);
  $("#spt-kancab").value = SPP_KANCAB_LOKASI[lokasi] || "";
  if (!$("#spt-kancab").value) {
    toast(`Lokasi ${lokasi || sptUker.nama} belum terpetakan ke Kantor Cabang — isi Kancab ASABRI secara manual.`, "bad");
  }
};

/* --------------------------------------------------- section Data Keluarga */
function renderSptKeluarga() {
  $("#spt-keluarga-body").innerHTML = sptKeluarga.length ? sptKeluarga.map((k, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><select class="inp" data-spt-kel="${k.id}" data-spt-kel-field="hubungan">${sptOpsi(SPP_HUBUNGAN_KELUARGA, "— Pilih —", k.hubungan)}</select></td>
      <td><input class="inp" data-spt-kel="${k.id}" data-spt-kel-field="nama" value="${esc(k.nama)}" placeholder="Nama lengkap"></td>
      <td><input class="inp" data-spt-kel="${k.id}" data-spt-kel-field="nik" value="${esc(k.nik)}" placeholder="16 digit"></td>
      <td><input class="inp" data-spt-kel="${k.id}" data-spt-kel-field="tempatLahir" value="${esc(k.tempatLahir)}" placeholder="Kota"></td>
      <td><input class="inp" type="date" data-spt-kel="${k.id}" data-spt-kel-field="tglLahir" value="${esc(k.tglLahir)}"></td>
      <td><select class="inp" data-spt-kel="${k.id}" data-spt-kel-field="jk">${sptOpsi(SPP_JENIS_KELAMIN, "— Pilih —", k.jk)}</select></td>
      <td><button class="btn btn-ghost btn-sm" data-spt-kel-hapus="${k.id}" title="Hapus baris">🗑</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Belum ada data keluarga</h4><p>Klik "+ Tambah Anggota Keluarga" untuk menambahkan baris.</p></div></td></tr>`;
}

/* ---------------------------------------------------- section Data Pangkat
   Pangkat Awal dan Pangkat Akhir yang dipilih di Data Personil langsung tampil
   di sini sebagai baris baca-saja: Pangkat Awal di urutan pertama beserta TMT
   dan SKEP pengangkatan awalnya, Pangkat Akhir di urutan terakhir. Riwayat
   pangkat di antaranya ditambah lewat tombol "+ Tambah Riwayat Pangkat". */
function sptPangkatDariPersonil() {
  const awal  = $("#spt-pangkat-awal").value;
  const akhir = $("#spt-pangkat-akhir").value;
  return {
    awal: awal ? {
      pangkat: awal,
      tmt:     sptTanggal($("#spt-tmt").value),
      noSkep:  $("#spt-no-skep").value.trim(),
      tglSkep: sptTanggal($("#spt-tgl-skep").value)
    } : null,
    /* Pangkat Akhir yang sama dengan Pangkat Awal tidak dibuat baris kedua. */
    akhir: akhir && akhir !== awal ? { pangkat: akhir, tmt: "", noSkep: "", tglSkep: "" } : null
  };
}

function renderSptPangkat() {
  const { awal, akhir } = sptPangkatDariPersonil();
  const barisPersonil = (p, no, label) => `
    <tr>
      <td>${no}</td>
      <td class="t-strong">${esc(p.pangkat)}</td>
      <td>${esc(p.tmt || "—")}</td>
      <td>${esc(p.noSkep || "—")}</td>
      <td>${esc(p.tglSkep || "—")}</td>
      <td><span class="pill pill-info">${esc(label)}</span></td>
    </tr>`;
  let no = 0;
  const html = [
    awal ? barisPersonil(awal, ++no, "Pangkat Awal") : "",
    ...sptPangkat.map(p => `
    <tr>
      <td>${++no}</td>
      <td><select class="inp" data-spt-pkt="${p.id}" data-spt-pkt-field="pangkat">${sptOpsi(SPP_PANGKAT, "— Pilih Pangkat —", p.pangkat)}</select></td>
      <td><input class="inp" type="date" data-spt-pkt="${p.id}" data-spt-pkt-field="tmt" value="${esc(p.tmt)}"></td>
      <td><input class="inp" data-spt-pkt="${p.id}" data-spt-pkt-field="noSkep" value="${esc(p.noSkep)}" placeholder="KEP/xxx/…"></td>
      <td><input class="inp" type="date" data-spt-pkt="${p.id}" data-spt-pkt-field="tglSkep" value="${esc(p.tglSkep)}"></td>
      <td><button class="btn btn-ghost btn-sm" data-spt-pkt-hapus="${p.id}" title="Hapus baris">🗑</button></td>
    </tr>`),
    akhir ? barisPersonil(akhir, ++no, "Pangkat Akhir") : ""
  ].join("");
  $("#spt-pangkat-body").innerHTML = html ||
    `<tr><td colspan="6"><div class="empty"><h4>Belum ada riwayat pangkat</h4><p>Pilih Pangkat Awal dan Pangkat Akhir di Data Personil, atau klik "+ Tambah Riwayat Pangkat".</p></div></td></tr>`;
}

/* --------------------------------------------------- section Berkas Peserta
   Memakai komponen doc-row yang sama dengan Berkas Persyaratan pada
   Pendaftaran Peserta Baru: tiga berkas tetap, sisanya dipilih sendiri. */
const SPT_ICON = `<span class="doc-ico" style="width:34px;height:34px;border-radius:8px;background:var(--blue-soft);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">📄</span>`;

function renderSptBerkasTetap() {
  $("#spt-berkas-tetap").innerHTML = SPP_BERKAS_TETAP.map(d => `
    <div class="doc-row">
      <div class="doc-info">
        ${SPT_ICON}
        <div>
          <div class="doc-label">${esc(d.label)}</div>
          <div class="hint" style="margin:1px 0 0">${d.wajib ? "Wajib" : "Opsional"} — ${esc(d.note)}</div>
        </div>
      </div>
      <div class="doc-actions">
        ${sptBerkasTetap[d.key]
          ? `<span class="pill pill-ok">${esc(sptBerkasTetap[d.key])}</span>
             <button class="btn btn-ghost btn-sm" data-spt-berkas-tetap-hapus="${d.key}">✕ Hapus</button>`
          : `<label class="btn btn-ghost btn-sm">⬆ Pilih File
               <input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" data-spt-berkas-tetap-file="${d.key}">
             </label>`}
      </div>
    </div>`).join("");
}

function renderSptBerkasLain() {
  $("#spt-berkas-tambahan").innerHTML = sptBerkasLain.map(row => `
    <div class="doc-row">
      <div class="doc-info" style="flex:1;min-width:240px">
        ${SPT_ICON}
        <select class="inp" style="max-width:340px" data-spt-berkas-nama="${row.id}">
          <option value="">— Pilih dokumen —</option>
          ${DATA_BERKAS_SARAN.map(d => `<option ${d === row.nama ? "selected" : ""}>${esc(d)}</option>`).join("")}
        </select>
      </div>
      <div class="doc-actions">
        ${row.file
          ? `<span class="pill pill-ok">${esc(row.file)}</span>
             <button class="btn btn-ghost btn-sm" data-spt-berkas-hapus-file="${row.id}">✕ Hapus</button>`
          : `<label class="btn btn-ghost btn-sm">⬆ Pilih File
               <input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" data-spt-berkas-file="${row.id}">
             </label>`}
        <button class="btn btn-ghost btn-sm" data-spt-berkas-hapus-row="${row.id}" title="Hapus baris">🗑</button>
      </div>
    </div>`).join("");
}

/* ---------------------------------------------------------- buka / tutup */
function sptReset() {
  $$("#spp-tambah-view .inp").forEach(el => {
    if (el.tagName === "SELECT") el.selectedIndex = 0; else el.value = "";
  });
  $("#spt-tanpa-dokumen").checked = false;
  $("#spt-uker-list").classList.remove("open");
  sptUker     = null;
  sptKeluarga = [];
  sptPangkat  = [];
  sptBerkasTetap = {};
  sptBerkasLain  = [];
  renderSptKeluarga();
  renderSptPangkat();
  renderSptBerkasTetap();
  renderSptBerkasLain();
}

function sppPengajuanIntro() {
  $("#sppp-intro-view").style.display  = "";
  $("#spp-tambah-view").style.display  = "none";
  $("#sppp-detail-view").style.display = "none";
  $("#sppp-crumb").innerHTML = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><b>Pemulihan Data Peserta</b>`;
  renderSppPengajuan();
}

function sptBukaForm() {
  sptReset();
  $("#sppp-intro-view").style.display  = "none";
  $("#sppp-detail-view").style.display = "none";
  $("#spp-tambah-view").style.display = "";
  $("#sppp-crumb").innerHTML = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pemulihan Data Peserta</span><span>›</span><b>Tambah Pemulihan Data Peserta</b>`;
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* Tanggal form bertipe date (yyyy-mm-dd) sementara data contoh memakai
   dd/mm/yyyy — samakan supaya tampil konsisten di tabel. */
function sptTanggal(nilai) {
  if (!nilai) return "";
  const [th, bl, hr] = nilai.split("-");
  return `${hr}/${bl}/${th}`;
}

function sptSimpan() {
  const wajib = [
    ["#spt-kpa", "KPA"], ["#spt-angkatan", "Angkatan"], ["#spt-status-personil", "Status Personil"],
    ["#spt-pangkat-awal", "Pangkat Awal"], ["#spt-pangkat-akhir", "Pangkat Akhir"],
    ["#spt-nrp", "NRP / NIP"], ["#spt-uker", "UKER"], ["#spt-tmt", "TMT Pengangkatan Awal"],
    ["#spt-nama", "Nama Peserta"], ["#spt-nik", "NIK"]
  ];
  const kosong = wajib.find(([sel]) => !$(sel).value.trim());
  if (kosong) { toast(`${kosong[1]} wajib diisi.`, "bad"); return; }

  /* UKER wajib dipilih dari daftar supaya nama kesatuan dan Kantor Cabang yang
     tersimpan konsisten dengan referensi Satuan Kerja. */
  if (!sptUker || sptUker.nama !== $("#spt-uker").value.trim()) {
    toast("Pilih UKER dari daftar Satuan Kerja.", "bad"); return;
  }

  const berkas = [
    ...SPP_BERKAS_TETAP.filter(d => sptBerkasTetap[d.key]).map(d => `${d.label} — ${sptBerkasTetap[d.key]}`),
    ...sptBerkasLain.filter(r => r.nama && r.file).map(r => `${r.nama} — ${r.file}`)
  ];
  if (!berkas.length && !$("#spt-tanpa-dokumen").checked) {
    toast("Unggah minimal satu berkas, atau centang \"Tidak Ada Dokumen\".", "bad"); return;
  }

  const { awal: pangkatAwalRow, akhir: pangkatAkhirRow } = sptPangkatDariPersonil();
  const baris = {
    _id:        sppRows.length ? Math.max(...sppRows.map(r => r._id)) + 1 : 0,
    no:         `SPP-2026-${String(++sppSeq).padStart(5, "0")}`,
    tgl:        new Date().toLocaleDateString("id-ID", { day:"2-digit", month:"2-digit", year:"numeric" }),
    kpa:        $("#spt-kpa").value.trim(),
    nama:       $("#spt-nama").value.trim(),
    nrp:        $("#spt-nrp").value.trim(),
    nik:        $("#spt-nik").value.trim(),
    tglLahir:   sptTanggal($("#spt-tgl-lahir").value),
    pangkat:    $("#spt-pangkat-akhir").value,
    pangkatAwal: $("#spt-pangkat-awal").value,
    kesatuan:   $("#spt-uker").value.trim(),
    tmt:        sptTanggal($("#spt-tmt").value),
    noSkep:     $("#spt-no-skep").value.trim(),
    tglSkep:    sptTanggal($("#spt-tgl-skep").value),
    /* Sisa isian form disimpan apa adanya supaya tidak hilang saat verifikasi. */
    angkatan:       $("#spt-angkatan").value,
    statusPersonil: $("#spt-status-personil").value,
    unor:           $("#spt-unor").value,
    bintangJasa:    $("#spt-bintang-jasa").value,
    nrpLama:        $("#spt-nrp-lama").value.trim(),
    noSkepPensiun:  $("#spt-no-skep-pensiun").value.trim(),
    tglSkepPensiun: sptTanggal($("#spt-tgl-skep-pensiun").value),
    tempatLahir:    $("#spt-tempat-lahir").value.trim(),
    jk:             $("#spt-jk").value,
    statusKawin:    $("#spt-status-kawin").value,
    npwp:           $("#spt-npwp").value.trim(),
    alamat:         $("#spt-alamat").value.trim(),
    rt:             $("#spt-rt").value.trim(),
    rw:             $("#spt-rw").value.trim(),
    kelurahan:      $("#spt-kelurahan").value.trim(),
    kodepos:        $("#spt-kodepos").value.trim(),
    telp:           $("#spt-telp").value.trim(),
    email:          $("#spt-email").value.trim(),
    hp:             $("#spt-hp").value.trim(),
    tanpaDokumen:   $("#spt-tanpa-dokumen").checked,
    cabang:     $("#spt-kancab").value.trim() || "—",
    pengaju:    `Officer KC — ${PENGATURAN.username}`,
    noRequest:  "—",
    dokumen:    berkas,
    keluarga:   sptKeluarga.map(k => ({ ...k })),
    riwayatPangkat: [
      ...(pangkatAwalRow ? [pangkatAwalRow] : []),
      ...sptPangkat.map(p => ({ pangkat: p.pangkat, tmt: sptTanggal(p.tmt), noSkep: p.noSkep, tglSkep: sptTanggal(p.tglSkep) })),
      ...(pangkatAkhirRow ? [pangkatAkhirRow] : [])
    ],
    status:     "Tertunda",
    tindakan:   "",
    catatan:    "",
    rekomendasi: []
  };
  sppRows.unshift(baris);

  /* Pengajuan yang tersimpan langsung dibawa ke layar Approval, tempat
     statusnya menunggu keputusan sebagai "Tertunda". */
  sppPengajuanIntro();
  $("#sppa-f-status").value = "Tertunda";
  sppaPage = 1;
  go("spp-approval");
  toast(`Pengajuan ${baris.no} tersimpan dengan status Tertunda.`, "ok");
}

$("#spp-tambah").onclick = sptBukaForm;
$("#spt-kembali").onclick = sppPengajuanIntro;
$("#spt-batal").onclick   = sppPengajuanIntro;
$("#spt-simpan").onclick  = sptSimpan;

$("#spt-keluarga-tambah").onclick = () => {
  sptKeluarga.push({ id: sptNextId++, hubungan:"", nama:"", nik:"", tempatLahir:"", tglLahir:"", jk:"" });
  renderSptKeluarga();
};
$("#spt-pangkat-tambah").onclick = () => {
  sptPangkat.push({ id: sptNextId++, pangkat:"", tmt:"", noSkep:"", tglSkep:"" });
  renderSptPangkat();
};
$("#spt-berkas-tambah").onclick = () => {
  sptBerkasLain.push({ id: sptNextId++, nama:"", file:null });
  renderSptBerkasLain();
};

/* Nilai baris tabel disimpan saat diubah supaya tidak hilang ketika baris
   lain ditambah atau dihapus (kedua tabel digambar ulang seutuhnya). */
$("#spp-tambah-view").addEventListener("input", e => {
  /* Isian pangkat & pengangkatan di Data Personil langsung tercermin di tabel
     Data Pangkat. */
  if (["spt-pangkat-awal", "spt-pangkat-akhir", "spt-tmt", "spt-no-skep", "spt-tgl-skep"].includes(e.target.id)) {
    renderSptPangkat();
    return;
  }
  const kel = e.target.closest("[data-spt-kel]");
  if (kel) {
    const row = sptKeluarga.find(k => k.id === +kel.dataset.sptKel);
    if (row) row[kel.dataset.sptKelField] = e.target.value;
    return;
  }
  const pkt = e.target.closest("[data-spt-pkt]");
  if (pkt) {
    const row = sptPangkat.find(p => p.id === +pkt.dataset.sptPkt);
    if (row) row[pkt.dataset.sptPktField] = e.target.value;
  }
});

$("#spp-tambah-view").addEventListener("change", e => {
  const namaBerkas = e.target.closest("[data-spt-berkas-nama]");
  if (namaBerkas) {
    const row = sptBerkasLain.find(r => r.id === +namaBerkas.dataset.sptBerkasNama);
    if (row) row.nama = namaBerkas.value;
    return;
  }
  const fileTetap = e.target.closest("[data-spt-berkas-tetap-file]");
  if (fileTetap && fileTetap.files[0]) {
    sptBerkasTetap[fileTetap.dataset.sptBerkasTetapFile] = fileTetap.files[0].name;
    renderSptBerkasTetap();
    return;
  }
  const file = e.target.closest("[data-spt-berkas-file]");
  if (file && file.files[0]) {
    const row = sptBerkasLain.find(r => r.id === +file.dataset.sptBerkasFile);
    if (row) { row.file = file.files[0].name; renderSptBerkasLain(); }
  }
});

$("#spp-tambah-view").addEventListener("click", e => {
  const kelHapus = e.target.closest("[data-spt-kel-hapus]");
  if (kelHapus) { sptKeluarga = sptKeluarga.filter(k => k.id !== +kelHapus.dataset.sptKelHapus); renderSptKeluarga(); return; }

  const pktHapus = e.target.closest("[data-spt-pkt-hapus]");
  if (pktHapus) { sptPangkat = sptPangkat.filter(p => p.id !== +pktHapus.dataset.sptPktHapus); renderSptPangkat(); return; }

  const tetapHapus = e.target.closest("[data-spt-berkas-tetap-hapus]");
  if (tetapHapus) { delete sptBerkasTetap[tetapHapus.dataset.sptBerkasTetapHapus]; renderSptBerkasTetap(); return; }

  const fileHapus = e.target.closest("[data-spt-berkas-hapus-file]");
  if (fileHapus) {
    const row = sptBerkasLain.find(r => r.id === +fileHapus.dataset.sptBerkasHapusFile);
    if (row) { row.file = null; renderSptBerkasLain(); }
    return;
  }

  const rowHapus = e.target.closest("[data-spt-berkas-hapus-row]");
  if (rowHapus) { sptBerkasLain = sptBerkasLain.filter(r => r.id !== +rowHapus.dataset.sptBerkasHapusRow); renderSptBerkasLain(); }
});

isiPilihanSptForm();
sptReset();

/* ====================================== APPROVAL PEMULIHAN DATA PESERTA
   Pengajuan masuk berstatus "Tertunda"; officer Divisi menyetujui atau
   menolaknya di sini. Yang disetujui langsung dibentuk jadi peserta lengkap
   dan muncul di Daftar Nominatif Pemulihan Data Peserta. */

const SPPA_PAGE_SIZE = 10;
const SPPA_STATUS    = ["Tertunda", "Disetujui", "Ditolak"];
let sppaPage    = 1;
let sppaCurrent = null;

function isiPilihanSppApproval() {
  const cabang = [...new Set(sppRows.map(r => r.cabang))].sort();
  $("#sppa-f-cabang").innerHTML = `<option value="all">Semua Kantor Cabang</option>`
    + cabang.map(c => `<option>${esc(c)}</option>`).join("");
}

function sppaBarisTersaring() {
  const fCari   = ($("#sppa-f-cari").value || "").toLowerCase();
  const fCabang = $("#sppa-f-cabang").value;
  const fStatus = $("#sppa-f-status").value;
  return sppRows.filter(r =>
    SPPA_STATUS.includes(r.status) &&
    (fStatus === "all" || r.status === fStatus) &&
    (fCabang === "all" || r.cabang === fCabang) &&
    (!fCari || [r.no, r.kpa, r.nama, r.nrp].some(v => (v || "").toLowerCase().includes(fCari)))
  );
}

function sppaPaginationHtml(totalPages) {
  const nav = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-sppa-page="${p}"`}>${label}</button>`;
  let html = nav(sppaPage - 1, "‹", sppaPage <= 1);
  for (let p = 1; p <= totalPages; p++)
    html += `<button class="btn ${p === sppaPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-sppa-page="${p}">${p}</button>`;
  return html + nav(sppaPage + 1, "›", sppaPage >= totalPages);
}

function sppaBolehPutuskan() { return roleOfficer(); }

/* Keputusan setuju/tolak hanya tersedia di halaman detail, supaya officer
   selalu membaca isi pengajuan lebih dulu. */
function sppaAksiHtml(r) {
  return `<button class="btn btn-info btn-sm" data-sppa-detail="${r._id}">👁 Detail</button>`;
}

function renderSppApproval() {
  const rows       = sppaBarisTersaring();
  const totalPages = Math.max(1, Math.ceil(rows.length / SPPA_PAGE_SIZE));
  if (sppaPage > totalPages) sppaPage = totalPages;
  const start    = (sppaPage - 1) * SPPA_PAGE_SIZE;
  const pageRows = rows.slice(start, start + SPPA_PAGE_SIZE);

  const fStatus = $("#sppa-f-status").value;
  $("#sppa-tbl-title").textContent = fStatus === "all" ? "Seluruh Permohonan" : fStatus;

  $("#sppa-body").innerHTML = pageRows.length ? pageRows.map(r => `
    <tr>
      <td class="t-strong">${esc(r.no)}</td>
      <td>${esc(r.tgl)}</td>
      <td>${esc(r.kpa)}</td>
      <td><div class="t-strong">${esc(r.nama)}</div><div class="hint" style="margin:1px 0 0">${esc(r.kesatuan)}</div></td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.cabang)}</td>
      <td><span class="pill ${sppPillStatus(r.status)}">${esc(r.status)}</span></td>
      <td style="white-space:nowrap">${sppaAksiHtml(r)}</td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Tidak ada permohonan</h4><p>Belum ada pengajuan pemulihan data peserta yang cocok dengan filter persetujuan ini.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + SPPA_PAGE_SIZE, rows.length);
  $("#sppa-count").textContent    = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} permohonan`;
  $("#sppa-pagination").innerHTML = sppaPaginationHtml(totalPages);
}

function sppaTampilkanDaftar() {
  $("#sppa-list-view").style.display   = "";
  $("#sppa-detail-view").style.display = "none";
  $("#sppa-crumb").innerHTML = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pemulihan Data Peserta</span><span>›</span><b>Approval Pemulihan Data Peserta</b>`;
  sppaCurrent = null;
  renderSppApproval();
}

function sppaBuka(r) {
  sppaCurrent = r;
  $("#sppa-list-view").style.display   = "none";
  $("#sppa-detail-view").style.display = "";
  $("#sppa-crumb").innerHTML = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Approval Pemulihan Data Peserta</span><span>›</span><b>${esc(r.no)}</b>`;
  $("#sppa-d-title").textContent = `Persetujuan Pengajuan ${r.no}`;
  $("#sppa-d-sub").textContent   = `${r.nama} · ${r.nrp} · ${r.cabang}`;

  /* Isi kartunya sama persis dengan halaman detail di layar Pengajuan. */
  sppIsiDetail(r, "sppa-d");

  /* Status dan catatan sudah tampil di kartu Informasi Pengajuan, jadi di
     sini tinggal tombol keputusannya saja. */
  $("#sppa-d-aksi").style.display = r.status === "Tertunda" && sppaBolehPutuskan() ? "" : "none";
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* Disetujui = data peserta dibentuk di DATA_PESERTA_KELOLA, sehingga baris
   ini ikut muncul di Daftar Nominatif beserta halaman Detail Peserta-nya. */
function sppaSetujui(r, alasan) {
  r.status  = "Disetujui";
  r.catatan = alasan || "Disetujui — data peserta tersedia di YANDU NextGen dan siap dipakai Kantor Cabang.";
  sppDaftarkanPeserta(r);
  sppaTampilkanDaftar();
  renderSppPengajuan();
  renderSppBersih();
  toast(`Pengajuan ${r.no} disetujui — data peserta kini tersedia di sistem.`, "ok");
}

function sppaTolak(r, alasan) {
  r.status   = "Ditolak";
  r.tindakan = "";
  r.catatan  = alasan;
  sppaTampilkanDaftar();
  renderSppPengajuan();
  toast(`Pengajuan ${r.no} ditolak dan dikembalikan ke Kantor Cabang.`, "ok");
}

/* Dua modal keputusan: alasan persetujuan opsional, alasan penolakan wajib. */
function sppaSetujuModal(r) {
  $("#modal-title").textContent = "Konfirmasi Persetujuan Pemulihan Data Peserta";
  $("#modal-sub").textContent   = `${r.no} · ${r.nama} · ${r.cabang}`;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Alasan / Catatan Persetujuan (Opsional)</label>
      <textarea class="inp" id="sppa-setuju-alasan" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan alasan persetujuan (opsional)"></textarea>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="sppa-setuju-batal">Batal</button>
      <button class="btn btn-success" id="sppa-setuju-kirim">✓ Setujui</button>
    </div>`;
  openModal();
  $("#sppa-setuju-batal").onclick = closeModal;
  $("#sppa-setuju-kirim").onclick = () => {
    const alasan = $("#sppa-setuju-alasan").value.trim();
    closeModal();
    sppaSetujui(r, alasan);
  };
}

function sppaTolakModal(r) {
  $("#modal-title").textContent = "Konfirmasi Penolakan Pemulihan Data Peserta";
  $("#modal-sub").textContent   = `${r.no} · ${r.nama} · ${r.cabang}`;
  $("#modal-body").innerHTML = `
    <div class="field">
      <label class="fl">Alasan Penolakan <span class="req">*</span></label>
      <textarea class="inp" id="sppa-tolak-alasan" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan alasan penolakan pengajuan ini..."></textarea>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="sppa-tolak-batal">Batal</button>
      <button class="btn btn-danger-solid" id="sppa-tolak-kirim">✕ Tolak</button>
    </div>`;
  openModal();
  $("#sppa-tolak-batal").onclick = closeModal;
  $("#sppa-tolak-kirim").onclick = () => {
    const alasan = $("#sppa-tolak-alasan").value.trim();
    if (!alasan) { toast("Alasan penolakan wajib diisi.", "bad"); return; }
    closeModal();
    sppaTolak(r, alasan);
  };
}

$("#sppa-kembali").onclick    = sppaTampilkanDaftar;
$("#sppa-cari").onclick       = () => { sppaPage = 1; renderSppApproval(); };
$("#sppa-export").onclick     = () => toast("Daftar approval pemulihan data peserta diekspor ke Excel.");
$("#sppa-f-status").onchange  = () => { sppaPage = 1; renderSppApproval(); };
$("#sppa-setuju").onclick     = () => sppaSetujuModal(sppaCurrent);
$("#sppa-tolak").onclick      = () => sppaTolakModal(sppaCurrent);

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-sppa-page]");
  if (bPage) { sppaPage = +bPage.dataset.sppaPage; renderSppApproval(); return; }

  const bDetail = e.target.closest("[data-sppa-detail]");
  if (bDetail) { sppaBuka(sppRows.find(r => r._id === +bDetail.dataset.sppaDetail)); return; }

  const bUnduh = e.target.closest("[data-spp-unduh]");
  if (bUnduh) { toast(`Dokumen diunduh: ${bUnduh.dataset.sppUnduh}`); return; }
});

isiPilihanSppApproval();
renderSppApproval();

/* ========================= DAFTAR NOMINATIF PEMULIHAN DATA PESERTA
   Pengajuan yang sudah disetujui — datanya sudah bersih dan tersedia di
   YANDU NextGen. Tombol Detail memakai halaman Detail Peserta yang sama
   dengan List Peserta lewat nomor unik hasil
   sppDaftarkanPeserta(). */

const SPPB_PAGE_SIZE = 10;

/* Kriteria pencarian mengikuti kolom yang ditampilkan di tabel. */
const SPPB_TIPE_CARI = [
  { key:"nrp",      label:"NRP" },
  { key:"kpa",      label:"KPA" },
  { key:"nama",     label:"NAMA" },
  { key:"noSkep",   label:"NO.SKEP" },
  { key:"kesatuan", label:"KESATUAN" }
];

let sppbPage = 1;

function isiPilihanSppBersih() {
  $("#sppb-f-tipe").innerHTML = SPPB_TIPE_CARI.map(t =>
    `<option value="${esc(t.key)}">${esc(t.label)}</option>`).join("");
}

function sppbBarisTersaring() {
  const key   = $("#sppb-f-tipe").value;
  const nilai = ($("#sppb-f-nilai").value || "").trim().toLowerCase();
  return sppRows.filter(r =>
    r.status === "Disetujui" &&
    (!nilai || String(r[key] ?? "").toLowerCase().includes(nilai))
  );
}

function sppbPaginationHtml(totalPages) {
  const nav = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-sppb-page="${p}"`}>${label}</button>`;
  let html = nav(sppbPage - 1, "‹", sppbPage <= 1);
  for (let p = 1; p <= totalPages; p++)
    html += `<button class="btn ${p === sppbPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-sppb-page="${p}">${p}</button>`;
  return html + nav(sppbPage + 1, "›", sppbPage >= totalPages);
}

function renderSppBersih() {
  const rows       = sppbBarisTersaring();
  const totalPages = Math.max(1, Math.ceil(rows.length / SPPB_PAGE_SIZE));
  if (sppbPage > totalPages) sppbPage = totalPages;
  const start    = (sppbPage - 1) * SPPB_PAGE_SIZE;
  const pageRows = rows.slice(start, start + SPPB_PAGE_SIZE);

  $("#sppb-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td>${start + i + 1}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.kpa)}</td>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.tglLahir || "—")}</td>
      <td>${esc(r.tmt || "—")}</td>
      <td>${esc(r.noSkep || "—")}</td>
      <td>${esc(r.tglSkep || "—")}</td>
      <td>${esc(r.pangkatAwal || "—")}</td>
      <td>${esc(r.kesatuan)}</td>
      <td><button class="btn btn-info btn-sm" data-sppb-detail="${r._id}">👁 Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="11"><div class="empty"><h4>Belum ada data bersih</h4><p>Data muncul di sini setelah pengajuan pemulihan data peserta disetujui pada layar Approval.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + SPPB_PAGE_SIZE, rows.length);
  $("#sppb-count").textContent    = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} peserta`;
  $("#sppb-pagination").innerHTML = sppbPaginationHtml(totalPages);
}

$("#sppb-cari").onclick   = () => { sppbPage = 1; renderSppBersih(); };
$("#sppb-export").onclick = () => toast("Daftar nominatif pemulihan data peserta diekspor ke Excel.");
$("#sppb-reset").onclick  = () => {
  $("#sppb-f-tipe").selectedIndex = 0;
  $("#sppb-f-nilai").value = "";
  sppbPage = 1;
  renderSppBersih();
};
$("#s-spp-bersih").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "sppb-f-nilai") { sppbPage = 1; renderSppBersih(); }
});

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-sppb-page]");
  if (bPage) { sppbPage = +bPage.dataset.sppbPage; renderSppBersih(); return; }

  const bDetail = e.target.closest("[data-sppb-detail]");
  if (bDetail) {
    const r = sppRows.find(x => x._id === +bDetail.dataset.sppbDetail);
    dpBukaDetail(sppDaftarkanPeserta(r), "spp-bersih");
  }
});

isiPilihanSppBersih();
renderSppBersih();

/* --------------------------------------- Daftar pengajuan di layar Pengajuan
   Menampilkan seluruh pengajuan yang pernah direkam beserta statusnya, dan
   satu halaman detail baca-saja berisi informasi pengajuan selengkapnya. */

const SPPP_PAGE_SIZE = 10;
let spppPage = 1;

function spppBarisTersaring() {
  const fCari   = ($("#sppp-f-cari").value || "").toLowerCase();
  const fStatus = $("#sppp-f-status").value;
  return sppRows.filter(r =>
    (fStatus === "all" || r.status === fStatus) &&
    (!fCari || [r.no, r.kpa, r.nama, r.nrp].some(v => (v || "").toLowerCase().includes(fCari)))
  );
}

function spppPaginationHtml(totalPages) {
  const nav = (p, label, disabled) => `<button class="btn btn-ghost btn-sm" style="min-width:30px;padding:0" ${disabled ? "disabled" : `data-sppp-page="${p}"`}>${label}</button>`;
  let html = nav(spppPage - 1, "‹", spppPage <= 1);
  for (let p = 1; p <= totalPages; p++)
    html += `<button class="btn ${p === spppPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-sppp-page="${p}">${p}</button>`;
  return html + nav(spppPage + 1, "›", spppPage >= totalPages);
}

function renderSppPengajuan() {
  const rows       = spppBarisTersaring();
  const totalPages = Math.max(1, Math.ceil(rows.length / SPPP_PAGE_SIZE));
  if (spppPage > totalPages) spppPage = totalPages;
  const start    = (spppPage - 1) * SPPP_PAGE_SIZE;
  const pageRows = rows.slice(start, start + SPPP_PAGE_SIZE);

  $("#sppp-body").innerHTML = pageRows.length ? pageRows.map(r => `
    <tr>
      <td class="t-strong">${esc(r.no)}</td>
      <td>${esc(r.tgl)}</td>
      <td>${esc(r.kpa)}</td>
      <td><div class="t-strong">${esc(r.nama)}</div><div class="hint" style="margin:1px 0 0">${esc(r.kesatuan)}</div></td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.cabang)}</td>
      <td><span class="pill ${sppPillStatus(r.status)}">${esc(r.status)}</span></td>
      <td><button class="btn btn-info btn-sm" data-sppp-detail="${r._id}">👁 Detail</button></td>
    </tr>`).join("")
    : `<tr><td colspan="8"><div class="empty"><h4>Belum ada pengajuan</h4><p>Klik "+ Tambah Pemulihan Data Peserta" untuk merekam pengajuan baru.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + SPPP_PAGE_SIZE, rows.length);
  $("#sppp-count").textContent    = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} pengajuan`;
  $("#sppp-pagination").innerHTML = spppPaginationHtml(totalPages);
}

function spppBaris(label, nilai) {
  return `<div class="review-row">
    <div class="fl">${esc(label)}</div>
    <div class="val">${esc(nilai || "—")}</div>
  </div>`;
}

/* Isi halaman detail pengajuan. Dipakai dua layar dengan susunan kartu yang
   sama — Pengajuan (prefix "sppp-d") dan Approval (prefix "sppa-d") — jadi
   officer membaca informasi yang persis sama di kedua tempat. */
function sppIsiDetail(r, pre) {
  $(`#${pre}-pengajuan`).innerHTML =
    spppBaris("Nomor Permohonan", r.no) +
    spppBaris("Tanggal Pengajuan", r.tgl) +
    spppBaris("Status", r.status) +
    spppBaris("Kantor Cabang", r.cabang) +
    spppBaris("Diajukan Oleh", r.pengaju) +
    spppBaris("No. Request Umum", r.noRequest) +
    spppBaris("Jumlah Berkas", `${r.dokumen.length} berkas`) +
    spppBaris("Catatan", r.catatan);

  $(`#${pre}-peserta`).innerHTML =
    spppBaris("Nomor KPA", r.kpa) +
    spppBaris("Nama Peserta", r.nama) +
    spppBaris("NRP / NIP", r.nrp) +
    spppBaris("NRP Lama", r.nrpLama) +
    spppBaris("NIK", r.nik) +
    spppBaris("NPWP", r.npwp) +
    spppBaris("Tempat / Tanggal Lahir", [r.tempatLahir, r.tglLahir].filter(Boolean).join(", ")) +
    spppBaris("Jenis Kelamin", r.jk) +
    spppBaris("Status Kawin", r.statusKawin) +
    spppBaris("Angkatan", r.angkatan) +
    spppBaris("Status Personil", r.statusPersonil) +
    spppBaris("Unor", r.unor) +
    spppBaris("UKER / Kesatuan", r.kesatuan) +
    spppBaris("Pangkat Awal", r.pangkatAwal) +
    spppBaris("Pangkat Akhir", r.pangkat) +
    spppBaris("TMT Pengangkatan Awal", r.tmt) +
    spppBaris("No. SKEP Pengangkatan Awal", r.noSkep) +
    spppBaris("Tanggal SKEP Pengangkatan Awal", r.tglSkep) +
    spppBaris("No. SKEP Pensiun", r.noSkepPensiun) +
    spppBaris("Tanggal SKEP Pensiun", r.tglSkepPensiun) +
    spppBaris("Bintang Jasa", r.bintangJasa) +
    spppBaris("Alamat", [r.alamat, r.rt && `RT ${r.rt}`, r.rw && `RW ${r.rw}`, r.kelurahan, r.kodepos].filter(Boolean).join(", ")) +
    spppBaris("No. Telepon", r.telp) +
    spppBaris("No. Handphone", r.hp) +
    spppBaris("Email", r.email);

  const keluarga = r.keluarga || [];
  $(`#${pre}-keluarga`).innerHTML = keluarga.length ? keluarga.map((k, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(k.hubungan || "—")}</td>
      <td>${esc(k.nama || "—")}</td>
      <td>${esc(k.nik || "—")}</td>
      <td>${esc(k.tempatLahir || "—")}</td>
      <td>${esc(k.tglLahir || "—")}</td>
      <td>${esc(k.jk || "—")}</td>
    </tr>`).join("")
    : `<tr><td colspan="7"><div class="empty"><h4>Tidak ada data keluarga</h4><p>Pengajuan ini direkam tanpa data anggota keluarga.</p></div></td></tr>`;

  const pangkat = r.riwayatPangkat || [];
  $(`#${pre}-pangkat`).innerHTML = pangkat.length ? pangkat.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(p.pangkat || "—")}</td>
      <td>${esc(p.tmt || "—")}</td>
      <td>${esc(p.noSkep || "—")}</td>
      <td>${esc(p.tglSkep || "—")}</td>
    </tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><h4>Tidak ada riwayat pangkat</h4><p>Pengajuan ini direkam tanpa riwayat kepangkatan.</p></div></td></tr>`;

  $(`#${pre}-dokumen`).innerHTML = r.dokumen.length ? r.dokumen.map((d, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="t-strong">${esc(d)}</td>
      <td><button class="btn btn-ghost btn-sm" data-spp-unduh="${esc(d)}">⭳ Unduh</button></td>
    </tr>`).join("")
    : `<tr><td colspan="3"><div class="empty"><h4>Tidak ada berkas</h4><p>Pengajuan ini ditandai "Tidak Ada Dokumen".</p></div></td></tr>`;
}

function spppBukaDetail(r) {
  $("#sppp-intro-view").style.display  = "none";
  $("#spp-tambah-view").style.display  = "none";
  $("#sppp-detail-view").style.display = "";
  $("#sppp-crumb").innerHTML = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Pemulihan Data Peserta</span><span>›</span><b>${esc(r.no)}</b>`;
  $("#sppp-d-title").textContent = `Detail Pengajuan ${r.no}`;
  $("#sppp-d-sub").textContent   = `${r.nama} · ${r.nrp} · ${r.cabang}`;
  sppIsiDetail(r, "sppp-d");
  window.scrollTo({ top: 0, behavior: "instant" });
}

$("#sppp-kembali").onclick   = sppPengajuanIntro;
$("#sppp-cari").onclick      = () => { spppPage = 1; renderSppPengajuan(); };
$("#sppp-export").onclick    = () => toast("Daftar pemulihan data peserta diekspor ke Excel.");
$("#sppp-f-status").onchange = () => { spppPage = 1; renderSppPengajuan(); };
$("#s-spp-pengajuan").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "sppp-f-cari") { spppPage = 1; renderSppPengajuan(); }
});

document.addEventListener("click", e => {
  const bPage = e.target.closest("[data-sppp-page]");
  if (bPage) { spppPage = +bPage.dataset.spppPage; renderSppPengajuan(); return; }

  const bDetail = e.target.closest("[data-sppp-detail]");
  if (bDetail) { spppBukaDetail(sppRows.find(r => r._id === +bDetail.dataset.spppDetail)); return; }
});

renderSppPengajuan();


/* ================================================== PEMBATALAN KPR (BUM)
   Satu daftar untuk semua pembatalan; cara prosesnya dibedakan oleh
   `statusPeserta` saat surat pembatalan YPPSDP masuk (lihat
   BUM_STATUS_PESERTA di data.js):

   "Aktif"   — surat langsung dari YPPSDP ke ASABRI, Div. Kepesertaan tinggal
     merekam empat data pembatalan, lalu bisa diekspor.
   "Pensiun" — sudah proses klaim THT / sudah pensiun. Pengajuan masuk lewat
     Request Umum Kantor Cabang beserta kelengkapan dokumen, dan baru selesai
     setelah Divisi Keuangan menerbitkan SP pembayaran pemotongan (No SP,
     Tanggal DPS, No DPS) — tiga kolom itu yang hanya terisi di sini. */

let bumPembatalanRows = DATA_BUM_PEMBATALAN.map((r, i) => ({ ...r, _id: i }));
let bpbPage = 1;

const BPB_PILL_STATUS  = { "Tercatat":"pill-info", "Menunggu SP":"pill-warn", "Selesai":"pill-ok" };
const BPB_PILL_PESERTA = { "Aktif":"pill-info", "Pensiun":"pill-warn" };

function renderBumPembatalan() {
  const fDari       = $("#bpb-f-dari").value;
  const fSampai     = $("#bpb-f-sampai").value;
  const fCabang     = ($("#bpb-f-cabang").value || "").toLowerCase();
  const fKtpa       = ($("#bpb-f-ktpa").value   || "").toLowerCase();
  const fNrp        = ($("#bpb-f-nrp").value    || "").toLowerCase();
  const fNama       = ($("#bpb-f-nama").value   || "").toLowerCase();
  const fPeserta    = $("#bpb-f-peserta").value;
  const fStatus     = $("#bpb-f-status").value;

  const rows = bumPembatalanRows.filter(r =>
    (fPeserta === "all" || r.statusPeserta === fPeserta) &&
    (fStatus  === "all" || r.status        === fStatus) &&
    (!fCabang || r.cabang.toLowerCase().includes(fCabang)) &&
    (!fKtpa   || r.kpa.toLowerCase().includes(fKtpa)) &&
    (!fNrp    || r.nrp.includes(fNrp)) &&
    (!fNama   || r.nama.toLowerCase().includes(fNama)) &&
    (!fDari   || r.tglSurat >= fDari) &&
    (!fSampai || r.tglSurat <= fSampai));

  const pageSize   = +$("#bpb-page-size").value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (bpbPage > totalPages) bpbPage = totalPages;
  const start    = (bpbPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  $("#bpb-body").innerHTML = pageRows.length ? pageRows.map((r, i) => `
    <tr>
      <td class="stick-l">${start + i + 1}</td>
      <td class="t-strong">${esc(r.nama)}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.kpa)}</td>
      <td><span class="pill ${BPB_PILL_PESERTA[r.statusPeserta]}">${esc(r.statusPeserta)}</span></td>
      <td>${esc(r.nomorPinjaman)}</td>
      <td>${esc(r.jenisPinjaman)}</td>
      <td>${rp(r.nominal)}</td>
      <td>${esc(r.noSurat)}</td>
      <td>${esc(fmtTgl(r.tglSurat))}</td>
      <td>${esc(r.cabang)}</td>
      <td class="stick-r" style="white-space:nowrap">
        <button class="btn btn-ghost btn-sm" data-bpb-detail="${r._id}">👁 Detail</button>
        ${r.status === "Menunggu SP"
            ? `<button class="btn btn-info btn-sm" data-bpb-sp="${r._id}">🧾 Terbitkan SP</button>` : ""}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="12"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;

  const shownFrom = rows.length ? start + 1 : 0;
  const shownTo   = Math.min(start + pageSize, rows.length);
  $("#bpb-count").textContent = `Menampilkan ${shownFrom}-${shownTo} dari ${rows.length} pembatalan`;

  $("#bpb-pagination").innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
    <button class="btn ${p === bpbPage ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-bpb-page="${p}">${p}</button>
  `).join("");
}

$("#bpb-cari").onclick       = () => { bpbPage = 1; renderBumPembatalan(); };
$("#bpb-page-size").onchange = () => { bpbPage = 1; renderBumPembatalan(); };
$("#bpb-export-excel").onclick = () => toast(
  "Data pembatalan diekspor ke Excel: Nama, NRP, KPA, Nomor & Jenis Pinjaman, Nominal, " +
  "Nomor & Tanggal Surat, beserta Keterangan pembatalan.");

/* ------------------------------------------------------------ Halaman Detail
   Field mengikuti kolom tabel dan dikunci — halaman ini hanya untuk melihat.
   Blok "Pengajuan Kantor Cabang" dan "Penerbitan SP Pembayaran" hanya muncul
   untuk peserta pensiun, karena keduanya tidak ada pada peserta aktif. */
let bpbDetailRow = null;

function renderBumPembatalanDetail() {
  const r = bpbDetailRow;
  if (!r) return;

  $("#bpbd-title").textContent   = r.nama;
  $("#bpbd-sub").textContent     = `${r.kpa} · ${r.nrp} · ${r.nomorPinjaman}`;
  $("#bpbd-peserta").className   = "pill " + BPB_PILL_PESERTA[r.statusPeserta];
  $("#bpbd-peserta").textContent = "Peserta " + r.statusPeserta;
  $("#bpbd-status").className    = "pill " + BPB_PILL_STATUS[r.status];
  $("#bpbd-status").textContent  = r.status;
  $("#bpbd-sp").style.display    = r.status === "Menunggu SP" ? "" : "none";

  const dokumen = r.dokumen || [];
  $("#bpbd-body").innerHTML = `
    <div class="subsection-title">Data Peserta</div>
    <div class="grid2">
      ${bplDetailField("Nama", r.nama, true)}
      ${bplDetailField("NRP/NIP", r.nrp)}
      ${bplDetailField("KPA", r.kpa)}
      ${bplDetailField("Status Peserta", r.statusPeserta)}
      ${bplDetailField("Kantor Cabang", r.cabang)}
      ${bplDetailField("Nomor Pinjaman", r.nomorPinjaman)}
      ${bplDetailField("Jenis Pinjaman", r.jenisPinjaman)}
    </div>

    <div class="subsection-title">Data Pembatalan</div>
    <div class="grid2">
      ${bplDetailField("Nomor Surat", r.noSurat)}
      ${bplDetailField("Tanggal Surat", fmtTgl(r.tglSurat))}
      ${bplDetailField("Nominal Pembatalan", rp(r.nominal), true)}
      ${bplDetailField("Keterangan", r.keterangan || "—", true)}
    </div>

    ${r.statusPeserta === "Pensiun" ? `
      <div class="subsection-title">Pengajuan Kantor Cabang</div>
      <div class="grid2">
        ${bplDetailField("Nomor Request Umum", r.noRequest)}
        ${bplDetailField("Diajukan Oleh", r.cabang)}
      </div>
      <div style="margin-top:6px">
        ${BUM_PEMBATALAN_DOKUMEN.map(d => `
          <div class="doc-row">
            <div class="doc-info"><span class="doc-ico">📄</span><div class="doc-label">${esc(d)}</div></div>
            <div class="doc-actions">
              <span class="pill ${dokumen.includes(d) ? "pill-ok" : "pill-bad"}">${dokumen.includes(d) ? "✓ Lengkap" : "Belum diunggah"}</span>
            </div>
          </div>`).join("")}
      </div>

      <div class="subsection-title">Penerbitan SP Pembayaran — Divisi Keuangan</div>
      <div class="grid2">
        ${bplDetailField("Nomor SP Pembatalan", r.noSp)}
        ${bplDetailField("Nomor DPS", r.noDps)}
        ${bplDetailField("Tanggal DPS", fmtTgl(r.tglDps), true)}
      </div>
      ${r.status === "Menunggu SP"
        ? `<div class="alert alert-warn" style="margin-top:14px"><span>⚠</span><span>SP pembayaran pemotongan BUM KPR belum diterbitkan Divisi Keuangan, sehingga Nomor SP, Tanggal DPS, dan Nomor DPS belum terisi pada data pembatalan.</span></div>`
        : `<div class="alert alert-ok" style="margin-top:14px"><span>✓</span><span>SP pembayaran pemotongan BUM KPR sudah terbit. Seluruh kolom data pembatalan untuk peserta pensiun sudah lengkap.</span></div>`}
    ` : `<div class="alert alert-info" style="margin-top:18px"><span>ⓘ</span><span>Peserta masih aktif saat surat pembatalan diterima, sehingga pembatalan tidak melalui Request Umum dan tidak memerlukan SP pembayaran pemotongan.</span></div>`}`;
}
function bpbShowDetail(r) {
  if (!r) return;
  bpbDetailRow = r;
  renderBumPembatalanDetail();
  go("bum-pembatalan-detail");
}
$("#bpbd-kembali").onclick      = () => go("bum-pembatalan");
$("#bpbd-kembali-atas").onclick = () => go("bum-pembatalan");
$("#bpbd-sp").onclick           = () => bpbShowSp(bpbDetailRow);

/* --------------------------------------------- Proses Pembatalan BUM KPR
   KPA diketik lebih dulu; data peserta dan pinjamannya terisi dari
   DATA_BUM, sedangkan Status Peserta diambil dari BUM_STATUS_PESERTA. Blok
   "Pengajuan Kantor Cabang" muncul otomatis hanya untuk peserta pensiun. */
function bpbAutofillFromKtpa() {
  const kpa = ($("#bpp-ktpa").value || "").trim().toUpperCase();
  $("#bpp-ktpa").value = kpa;

  const src           = DATA_BUM.find(x => x.kpa === kpa);
  const statusPeserta = src ? (BUM_STATUS_PESERTA[kpa] || "") : "";

  $("#bpp-nrp").value      = src ? src.nrp : "";
  $("#bpp-nama").value     = src ? src.nama : "";
  $("#bpp-cabang").value   = src ? src.cabang : "";
  $("#bpp-pinjaman").value = src ? src.nomorPinjaman : "";
  $("#bpp-jenis").value    = src ? src.jenisPinjaman : "";
  $("#bpp-status").value   = statusPeserta;

  $("#bpp-blok-pensiun").style.display = statusPeserta === "Pensiun" ? "" : "none";

  const nota = $("#bpp-nota");
  if (!kpa) {
    nota.className = "alert alert-info";
    nota.innerHTML = `<span>ⓘ</span><span>Masukkan KPA peserta — status peserta dan kelengkapan yang diperlukan akan menyesuaikan otomatis.</span>`;
  } else if (!statusPeserta) {
    nota.className = "alert alert-bad";
    nota.innerHTML = `<span>⚠</span><span>KPA tidak ditemukan pada data pinjaman BUM KPR.</span>`;
  } else if (statusPeserta === "Aktif") {
    nota.className = "alert alert-info";
    nota.innerHTML = `<span>ⓘ</span><span>Peserta masih aktif — surat pembatalan diterima langsung dari YPPSDP, tanpa Request Umum dan tanpa SP pembayaran pemotongan.</span>`;
  } else {
    nota.className = "alert alert-warn";
    nota.innerHTML = `<span>⚠</span><span>Peserta sudah proses klaim THT / pensiun — pembatalan wajib melalui Request Umum Kantor Cabang, lalu ditutup SP pembayaran pemotongan dari Divisi Keuangan.</span>`;
  }
}

function bpbShowProses() {
  $("#modal-title").textContent = "Proses Pembatalan BUM KPR";
  $("#modal-sub").textContent   = "Perekaman surat pembatalan BUM KPR dari YPPSDP.";
  $("#modal-body").innerHTML = `
    <div class="alert alert-info" id="bpp-nota"><span>ⓘ</span><span>Masukkan KPA peserta — status peserta dan kelengkapan yang diperlukan akan menyesuaikan otomatis.</span></div>

    <div class="subsection-title">Data Peserta</div>
    <div class="grid2">
      <div class="field">
        <label class="fl">KPA <span class="req">*</span></label>
        <input class="inp" id="bpp-ktpa" placeholder="-- Masukkan KPA --">
      </div>
      <div class="field">
        <label class="fl">NRP/NIP <span class="req">*</span></label>
        <input class="inp" id="bpp-nrp" readonly placeholder="Otomatis terisi dari KPA">
      </div>
      <div class="field">
        <label class="fl">Nama <span class="req">*</span></label>
        <input class="inp" id="bpp-nama" readonly placeholder="Otomatis terisi dari KPA">
      </div>
      <div class="field">
        <label class="fl">Kantor Cabang <span class="req">*</span></label>
        <input class="inp" id="bpp-cabang" readonly placeholder="Otomatis terisi dari KPA">
      </div>
      <div class="field">
        <label class="fl">Nomor Pinjaman <span class="req">*</span></label>
        <input class="inp" id="bpp-pinjaman" readonly placeholder="Otomatis terisi dari KPA">
      </div>
      <div class="field">
        <label class="fl">Jenis Pinjaman <span class="req">*</span></label>
        <input class="inp" id="bpp-jenis" readonly placeholder="Otomatis terisi dari KPA">
      </div>
      <div class="field span2">
        <label class="fl">Status Peserta <span class="req">*</span></label>
        <input class="inp" id="bpp-status" readonly placeholder="Otomatis terisi dari KPA">
      </div>
    </div>

    <div id="bpp-blok-pensiun" style="display:none">
      <div class="subsection-title">Pengajuan Kantor Cabang</div>
      <div class="grid2">
        <div class="field span2">
          <label class="fl">Nomor Request Umum <span class="req">*</span></label>
          <input class="inp" id="bpp-request" placeholder="Contoh: RU-2026-00251">
          <div class="hint">Nomor Request Umum pembatalan BUM KPR yang diajukan Kantor Cabang.</div>
        </div>
        <div class="field">
          <label class="fl">Surat Permohonan Pembatalan BUM KPR <span class="req">*</span></label>
          <input class="inp" type="file" id="bpp-dok-1" accept=".pdf,.jpg,.jpeg,.png">
          <div class="hint" id="bpp-dok-1-nama">Belum ada berkas terunggah.</div>
        </div>
        <div class="field">
          <label class="fl">Surat Pembatalan BUM KPR dari YPPSDP <span class="req">*</span></label>
          <input class="inp" type="file" id="bpp-dok-2" accept=".pdf,.jpg,.jpeg,.png">
          <div class="hint" id="bpp-dok-2-nama">Belum ada berkas terunggah.</div>
        </div>
      </div>
    </div>

    <div class="subsection-title">Data Pembatalan</div>
    <div class="grid2">
      <div class="field">
        <label class="fl">Nomor Surat <span class="req">*</span></label>
        <input class="inp" id="bpp-no-surat" placeholder="Contoh: B/440/YPPSDP/VII/2026">
      </div>
      <div class="field">
        <label class="fl">Tanggal Surat <span class="req">*</span></label>
        <input class="inp" type="date" id="bpp-tgl-surat">
      </div>
      <div class="field span2">
        <label class="fl">Nominal Pembatalan <span class="req">*</span></label>
        <div class="money"><span>Rp</span><input id="bpp-nominal" inputmode="numeric" placeholder="0" aria-label="Nominal pembatalan"></div>
      </div>
      <div class="field span2" style="margin-bottom:0">
        <label class="fl">Keterangan</label>
        <input class="inp" id="bpp-keterangan" placeholder="Contoh: Pembatalan sebagian atas permintaan YPPSDP">
        <div class="hint">Opsional — catatan singkat mengenai pembatalan ini.</div>
      </div>
    </div>

    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bpp-tutup">Tutup</button>
      <button class="btn btn-primary" id="bpp-simpan">💾 Simpan Pembatalan</button>
    </div>`;
  openModal();

  $("#bpp-tutup").onclick = closeModal;
  $("#bpp-ktpa").onblur   = bpbAutofillFromKtpa;
  $("#bpp-ktpa").onchange = bpbAutofillFromKtpa;
  [1, 2].forEach(n => $(`#bpp-dok-${n}`).onchange = e => {
    const f = e.target.files[0];
    $(`#bpp-dok-${n}-nama`).textContent = f ? `${f.name} · ${ukuranBerkas(f.size)}` : "Belum ada berkas terunggah.";
  });
  $("#bpp-nominal").oninput = e => {
    const n = angkaSaja(e.target.value);
    e.target.value = n ? Number(n).toLocaleString("id-ID") : "";
  };

  $("#bpp-simpan").onclick = () => {
    const kpa           = $("#bpp-ktpa").value.trim().toUpperCase();
    const src           = DATA_BUM.find(x => x.kpa === kpa);
    const statusPeserta = src ? (BUM_STATUS_PESERTA[kpa] || "") : "";
    const noSurat       = $("#bpp-no-surat").value.trim();
    const tglSurat      = $("#bpp-tgl-surat").value;
    const nominal       = parseNum($("#bpp-nominal").value);
    const keterangan    = $("#bpp-keterangan").value.trim();

    if (!statusPeserta) { toast("KPA tidak ditemukan pada data pinjaman BUM KPR.", "bad"); return; }
    if (!noSurat || !tglSurat || !nominal) {
      toast("Nomor & tanggal surat, serta nominal pembatalan wajib diisi.", "bad");
      return;
    }

    const dokumen = [];
    let noRequest = "";
    if (statusPeserta === "Pensiun") {
      noRequest = $("#bpp-request").value.trim();
      if ($("#bpp-dok-1").files[0]) dokumen.push(BUM_PEMBATALAN_DOKUMEN[0]);
      if ($("#bpp-dok-2").files[0]) dokumen.push(BUM_PEMBATALAN_DOKUMEN[1]);
      if (!noRequest || dokumen.length < 2) {
        toast("Peserta pensiun wajib melampirkan Nomor Request Umum beserta kedua dokumen kelengkapan.", "bad");
        return;
      }
    }

    bumPembatalanRows.unshift({
      _id: bumPembatalanRows.length ? Math.max(...bumPembatalanRows.map(r => r._id)) + 1 : 0,
      kpa, nrp: src.nrp, nama: src.nama, cabang: src.cabang,
      nomorPinjaman: src.nomorPinjaman, jenisPinjaman: src.jenisPinjaman,
      statusPeserta, keterangan, noSurat, tglSurat, nominal,
      status: statusPeserta === "Aktif" ? "Tercatat" : "Menunggu SP",
      noRequest, noSp: "", tglDps: "", noDps: "", dokumen
    });
    bpbPage = 1;
    renderBumPembatalan();
    closeModal();
    toast(statusPeserta === "Aktif"
      ? `Pembatalan BUM KPR ${src.nama} tercatat dan siap diekspor.`
      : `Pembatalan BUM KPR ${src.nama} tercatat, menunggu SP pembayaran dari Divisi Keuangan.`, "ok");
  };
}
$("#bpb-proses-btn").onclick = bpbShowProses;

/* ------------------- SP Pembayaran Pemotongan BUM KPR (Divisi Keuangan)
   Langkah penutup untuk peserta pensiun. Begitu SP terbit, Nomor SP, Tanggal DPS, dan
   Nomor DPS ikut tertarik bersama data pembatalan lainnya. */
function bpbShowSp(r) {
  if (!r) return;
  $("#modal-title").textContent = "Terbitkan SP Pembatalan KPR (BUM)";
  $("#modal-sub").textContent   = `${r.nama} · ${r.kpa} · ${r.cabang}`;
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl">Nomor Surat Pembatalan</label>
        <input class="inp" readonly value="${esc(r.noSurat)}">
      </div>
      <div class="field">
        <label class="fl">Nomor Request Umum</label>
        <input class="inp" readonly value="${esc(r.noRequest || "-")}">
      </div>
      <div class="field span2">
        <label class="fl">Nominal Pembatalan</label>
        <input class="inp" readonly value="${esc(rp(r.nominal))}">
      </div>
      <div class="field">
        <label class="fl">Nomor SP Pembatalan <span class="req">*</span></label>
        <input class="inp" id="bps-no-sp" placeholder="Contoh: SP/1205/KEU/VIII/2026">
      </div>
      <div class="field">
        <label class="fl">Nomor DPS <span class="req">*</span></label>
        <input class="inp" id="bps-no-dps" placeholder="Contoh: DPS-2026-08-0071">
      </div>
      <div class="field span2" style="margin-bottom:0">
        <label class="fl">Tanggal DPS <span class="req">*</span></label>
        <input class="inp" type="date" id="bps-tgl-dps">
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bps-tutup">Tutup</button>
      <button class="btn btn-primary" id="bps-simpan">🧾 Terbitkan SP</button>
    </div>`;
  openModal();

  $("#bps-tutup").onclick = closeModal;
  $("#bps-simpan").onclick = () => {
    const noSp   = $("#bps-no-sp").value.trim();
    const noDps  = $("#bps-no-dps").value.trim();
    const tglDps = $("#bps-tgl-dps").value;
    if (!noSp || !noDps || !tglDps) { toast("Nomor SP, Nomor DPS, dan Tanggal DPS wajib diisi.", "bad"); return; }

    r.noSp   = noSp;
    r.noDps  = noDps;
    r.tglDps = tglDps;
    r.status = "Selesai";
    renderBumPembatalan();
    if (bpbDetailRow === r) renderBumPembatalanDetail();
    closeModal();
    toast(`SP pembayaran pemotongan BUM KPR untuk ${r.nama} berhasil diterbitkan.`, "ok");
  };
}

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-bpb-detail]");
  if (bDetail) { bpbShowDetail(bumPembatalanRows.find(x => x._id === +bDetail.dataset.bpbDetail)); return; }

  const bSp = e.target.closest("[data-bpb-sp]");
  if (bSp) { bpbShowSp(bumPembatalanRows.find(x => x._id === +bSp.dataset.bpbSp)); return; }

  const bPage = e.target.closest("[data-bpb-page]");
  if (bPage) { bpbPage = +bPage.dataset.bpbPage; renderBumPembatalan(); }
});

renderBumPembatalan();

/* ======================================= BUKTI ANGSURAN KPR (BUM)
   Hutang BUM yang tidak terpotong dari hak asuransi dibayar angsur oleh
   peserta. Dua layar memakai satu daftar yang sama:

   "Upload Bukti Angsuran"     — sisi Kantor Cabang. Merekam setoran peserta
     beserta bukti setornya; baris baru selalu lahir "Menunggu Verifikasi"
     dan masih boleh diunggah ulang selama belum diputus.
   "Verifikasi Bukti Angsuran" — sisi Div. Kepesertaan. Memutus setiap
     setoran menjadi "Terverifikasi" atau "Ditolak"; penolakan wajib
     menyertakan catatan supaya Kantor Cabang tahu apa yang harus diperbaiki. */

let bumAngsuranRows = DATA_BUM_ANGSURAN.map((r, i) => ({ ...r, _id: i }));
let bagPage = 1;
let bvaPage = 1;

const BAG_PILL_STATUS = {
  "Menunggu Verifikasi": "pill-warn",
  "Terverifikasi"      : "pill-ok",
  "Ditolak"            : "pill-bad"
};

function isiPilihanAngsuran() {
  const opsiJenis  = `<option value="all">Semua</option>` +
    BUM_JENIS.map(j => `<option value="${esc(j.nama)}">${esc(j.nama)}</option>`).join("");
  const opsiStatus = `<option value="all">Semua</option>` +
    BUM_ANGSURAN_STATUS.map(s => `<option>${esc(s)}</option>`).join("");
  $("#bag-f-jenis").innerHTML  = opsiJenis;
  $("#bva-f-jenis").innerHTML  = opsiJenis;
  $("#bag-f-status").innerHTML = opsiStatus;
  $("#bva-f-status").innerHTML = opsiStatus;
}

/* Filter yang dipakai kedua layar sama persis, hanya berbeda prefix id dan
   tanggal yang disaring: layar upload memakai Tanggal Bayar, layar verifikasi
   memakai Tanggal Unggah. */
function angsuranTersaring(p, kolomTanggal) {
  const fDari   = $(`#${p}-f-dari`).value;
  const fSampai = $(`#${p}-f-sampai`).value;
  const fCabang = ($(`#${p}-f-cabang`).value || "").toLowerCase();
  const fKpa    = ($(`#${p}-f-kpa`).value    || "").toLowerCase();
  const fNama   = ($(`#${p}-f-nama`).value   || "").toLowerCase();
  const fJenis  = $(`#${p}-f-jenis`).value;
  const fStatus = $(`#${p}-f-status`).value;

  return bumAngsuranRows.filter(r =>
    (fJenis  === "all" || r.jenisPinjaman === fJenis) &&
    (fStatus === "all" || r.status        === fStatus) &&
    (!fCabang || r.cabang.toLowerCase().includes(fCabang)) &&
    (!fKpa    || r.kpa.toLowerCase().includes(fKpa)) &&
    (!fNama   || r.nama.toLowerCase().includes(fNama)) &&
    (!fDari   || r[kolomTanggal] >= fDari) &&
    (!fSampai || r[kolomTanggal] <= fSampai));
}

function angsuranPaginasi(p, rows, halaman) {
  const pageSize   = +$(`#${p}-page-size`).value;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const aman       = Math.min(halaman, totalPages);
  const start      = (aman - 1) * pageSize;
  const shownFrom  = rows.length ? start + 1 : 0;

  $(`#${p}-count`).textContent =
    `Menampilkan ${shownFrom}-${Math.min(start + pageSize, rows.length)} dari ${rows.length} bukti angsuran`;
  $(`#${p}-pagination`).innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map(n => `
    <button class="btn ${n === aman ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" data-${p}-page="${n}">${n}</button>
  `).join("");

  return { halaman: aman, pageRows: rows.slice(start, start + pageSize) };
}

const angsuranPill = r => `<span class="pill ${BAG_PILL_STATUS[r.status]}">${esc(r.status)}</span>`;
const angsuranJenis = r => `<span class="pill ${bumJenisTone(r.jenisPinjaman)}">${esc(r.jenisPinjaman)}</span>`;

/* ------------------------------------------- Layar Upload Bukti Angsuran */
function renderBumAngsuran() {
  const rows = angsuranTersaring("bag", "tglBayar");
  const { halaman, pageRows } = angsuranPaginasi("bag", rows, bagPage);
  bagPage = halaman;

  $("#bag-body").innerHTML = pageRows.length ? pageRows.map(r => `
    <tr>
      <td class="stick-l t-strong">${esc(r.kpa)}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.cabang)}</td>
      <td>${esc(r.nomorPinjaman)}</td>
      <td>${angsuranJenis(r)}</td>
      <td>${r.angsuranKe}</td>
      <td>${esc(fmtTgl(r.tglBayar))}</td>
      <td>${rp(r.nominal)}</td>
      <td>${rp(r.sisaHutang)}</td>
      <td>${esc(r.buktiSetor)}</td>
      <td>${angsuranPill(r)}</td>
      <td class="stick-r">
        <button class="btn btn-info btn-sm" data-bag-detail="${r._id}">👁 Detail</button>
        ${r.status === "Menunggu Verifikasi"
            ? `<button class="btn btn-ghost btn-sm" data-bag-hapus="${r._id}">⌫ Hapus</button>` : ""}
      </td>
    </tr>`).join("")
    : `<tr><td colspan="13"><div class="empty"><h4>Belum ada bukti angsuran</h4><p>Unggah bukti setor peserta atau ubah filter pencarian.</p></div></td></tr>`;
}

/* Peserta yang boleh diangsur diambil dari daftar klaim BUM, jadi KPA cukup
   diketik sekali dan sisanya terisi sendiri serta dikunci. */
function bagCariPeserta(kpa) {
  return DATA_BUM.find(r => r.kpa.toUpperCase() === (kpa || "").trim().toUpperCase());
}
function bagAngsuranBerikutnya(nomorPinjaman) {
  const terakhir = bumAngsuranRows
    .filter(r => r.nomorPinjaman === nomorPinjaman)
    .reduce((maks, r) => Math.max(maks, r.angsuranKe), 0);
  return terakhir + 1;
}
function bagNomorBuktiBaru() {
  const urut = bumAngsuranRows.reduce((maks, r) => Math.max(maks, +r.noBukti.slice(-4) || 0), 0) + 1;
  return `ANG-${new Date().getFullYear()}-${String(urut).padStart(4, "0")}`;
}

function bagAutofillDariKpa() {
  const p = bagCariPeserta($("#bag-kpa").value);
  const isi = (id, nilai) => { $(`#${id}`).value = nilai; };
  if (!p) {
    ["bag-nrp", "bag-nama", "bag-cabang", "bag-pinjaman", "bag-jenis", "bag-sisa"].forEach(id => isi(id, ""));
    $("#bag-angsuran-ke").value = "";
    $("#bag-status-angsuran").value = "";
    if ($("#bag-kpa").value.trim()) toast("KPA tidak ditemukan pada daftar klaim KPR (BUM).", "bad");
    return;
  }
  isi("bag-nrp",      p.nrp);
  isi("bag-nama",     p.nama);
  isi("bag-cabang",   p.cabang);
  isi("bag-pinjaman", p.nomorPinjaman);
  isi("bag-jenis",    p.jenisPinjaman);
  isi("bag-sisa",     rp(p.sisaHutang));
  $("#bag-angsuran-ke").value = bagAngsuranBerikutnya(p.nomorPinjaman);
  $("#bag-status-angsuran").value = p.sisaHutang > 0 ? "Dalam Angsuran Pinjaman" : "Lunas";
}

function bagShowUpload() {
  $("#modal-title").textContent = "Upload Bukti Angsuran KPR (BUM)";
  $("#modal-sub").textContent   = "KPA diisi lebih dahulu — data peserta dan pinjaman terisi otomatis.";
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <div class="field">
        <label class="fl">KPA <span class="req">*</span></label>
        <input class="inp" id="bag-kpa" placeholder="-- Masukkan KPA --">
        <div class="hint">Contoh: TB920234</div>
      </div>
      <div class="field">
        <label class="fl">NRP/NIP</label>
        <input class="inp" id="bag-nrp" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Nama</label>
        <input class="inp" id="bag-nama" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Kantor Cabang</label>
        <input class="inp" id="bag-cabang" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Nomor Pinjaman</label>
        <input class="inp" id="bag-pinjaman" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Jenis Pinjaman</label>
        <input class="inp" id="bag-jenis" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Sisa Hutang</label>
        <input class="inp" id="bag-sisa" disabled placeholder="Otomatis terisi dari Nomor KPA">
      </div>
      <div class="field">
        <label class="fl">Angsuran Ke- <span class="req">*</span></label>
        <input class="inp" type="number" min="1" id="bag-angsuran-ke" placeholder="Otomatis terisi dari Nomor KPA">
        <div class="hint">Terisi dari setoran terakhir peserta; boleh diubah.</div>
      </div>
      <div class="field">
        <label class="fl">Status Angsuran <span class="req">*</span></label>
        <input class="inp" id="bag-status-angsuran" placeholder="Dalam Angsuran Pinjaman atau Lunas">
        <div class="hint">Isi "Lunas" bila setoran ini melunasi sisa hutang peserta.</div>
      </div>
      <div class="field">
        <label class="fl">Tanggal Bayar <span class="req">*</span></label>
        <input class="inp" type="date" id="bag-tgl-bayar">
      </div>
      <div class="field">
        <label class="fl">Nominal Setor <span class="req">*</span></label>
        <div class="money"><span>Rp</span><input id="bag-nominal" inputmode="numeric" placeholder="0" aria-label="Nominal setor"></div>
      </div>
      <div class="field span2" style="margin-bottom:0">
        <label class="fl">Upload Bukti Angsuran <span class="req">*</span></label>
        <input class="inp" type="file" id="bag-bukti" accept=".pdf,.jpg,.jpeg,.png">
        <div class="hint" id="bag-bukti-nama">Belum ada berkas terunggah. PDF, JPG, PNG — maks. 5 MB.</div>
      </div>
    </div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="bag-tutup">Batal</button>
      <button class="btn btn-primary" id="bag-simpan">💾 Simpan & Kirim Verifikasi</button>
    </div>`;
  openModal();

  $("#bag-tutup").onclick   = closeModal;
  $("#bag-kpa").onblur      = bagAutofillDariKpa;
  $("#bag-kpa").onchange    = bagAutofillDariKpa;
  $("#bag-nominal").oninput = e => {
    const n = angkaSaja(e.target.value);
    e.target.value = n ? Number(n).toLocaleString("id-ID") : "";
  };
  $("#bag-bukti").onchange = e => {
    const f = e.target.files[0];
    $("#bag-bukti-nama").textContent = f
      ? `${f.name} · ${ukuranBerkas(f.size)}`
      : "Belum ada berkas terunggah. PDF, JPG, PNG — maks. 5 MB.";
  };

  $("#bag-simpan").onclick = () => {
    const peserta    = bagCariPeserta($("#bag-kpa").value);
    const angsuranKe = +$("#bag-angsuran-ke").value;
    const statusAng  = $("#bag-status-angsuran").value.trim();
    const tglBayar   = $("#bag-tgl-bayar").value;
    const nominal    = parseNum($("#bag-nominal").value);
    const bukti      = $("#bag-bukti").files[0];

    if (!peserta || !angsuranKe || !statusAng || !tglBayar || !nominal || !bukti) {
      toast("KPA, Angsuran Ke-, Status Angsuran, Tanggal Bayar, Nominal Setor, dan Bukti Angsuran wajib diisi.", "bad");
      return;
    }
    if (nominal > peserta.sisaHutang) {
      toast("Nominal setor melebihi sisa hutang peserta.", "bad");
      return;
    }
    bumAngsuranRows.unshift({
      _id: Math.max(-1, ...bumAngsuranRows.map(r => r._id)) + 1,
      noBukti: bagNomorBuktiBaru(),
      kpa: peserta.kpa, nrp: peserta.nrp, nama: peserta.nama, cabang: peserta.cabang,
      nomorPinjaman: peserta.nomorPinjaman, jenisPinjaman: peserta.jenisPinjaman,
      angsuranKe, statusAngsuran: statusAng, tglBayar, nominal, sisaHutang: peserta.sisaHutang,
      buktiSetor: bukti.name, buktiFileId: registerFile(bukti),
      tglUnggah: new Date().toISOString().slice(0, 10),
      status: "Menunggu Verifikasi", tglVerifikasi: "", catatan: ""
    });
    bagPage = 1;
    renderBumAngsuran();
    renderBumVerifAngsuran();
    closeModal();
    toast(`Bukti angsuran ke-${angsuranKe} untuk ${peserta.nama} dikirim ke verifikasi.`, "ok");
  };
}

/* Detail bukti angsuran tampil sebagai halaman sendiri (bukan modal) supaya
   preview berkas bukti angsuran muat ditampilkan utuh di bawah datanya. */
let bagDetailRow  = null;
let bagDetailAsal = "bum-angsuran";

/* Berkas yang diunggah pada sesi ini punya isi asli (filePreviewRegistry);
   data contoh hanya menyimpan nama berkas, jadi ditampilkan sebagai plakat. */
function bagPreviewBukti(r) {
  const file = r.buktiFileId ? filePreviewRegistry[r.buktiFileId] : null;
  if (!file) {
    return `
      <div style="text-align:center;background:var(--field);border:1px solid var(--line);border-radius:9px;padding:36px 16px">
        <div style="font-size:32px;margin-bottom:10px">📄</div>
        <div class="t-strong">${esc(r.buktiSetor)}</div>
        <div class="hint" style="margin-top:4px">Isi dokumen tidak tersedia untuk data contoh — hanya nama berkas yang tersimpan.</div>
      </div>`;
  }
  const url     = URL.createObjectURL(file);
  const isImage = file.type.startsWith("image/");
  const isPdf   = file.type === "application/pdf";
  return `
    <div style="background:var(--field);border:1px solid var(--line);border-radius:9px;overflow:hidden;${isImage || isPdf ? "" : "padding:36px 16px;text-align:center"}">
      ${isImage
        ? `<img src="${url}" alt="${esc(file.name)}" style="max-width:100%;max-height:62vh;display:block;margin:0 auto">`
        : isPdf
        ? `<iframe src="${url}" title="${esc(file.name)}" style="width:100%;height:62vh;border:0;display:block"></iframe>`
        : `<div style="color:var(--muted)"><div style="font-size:32px;margin-bottom:10px">📄</div>Preview tidak tersedia untuk tipe berkas ini.</div>`}
    </div>
    <div class="form-actions" style="justify-content:flex-start">
      <a class="btn btn-ghost" href="${url}" download="${esc(file.name)}">⤓ Unduh Bukti Angsuran</a>
    </div>`;
}

/* Satu halaman detail dipakai dua layar. Dibuka dari layar verifikasi,
   halaman ini sekaligus menjadi tempat memutus — judul, remah, dan tombol
   aksinya menyesuaikan asal navigasi. */
const bagdDariVerifikasi = () => bagDetailAsal === "bum-verifikasi-angsuran";

function renderBagDetailPage() {
  const r = bagDetailRow;
  if (!r) return;
  const verif     = bagdDariVerifikasi();
  const bisaPutus = verif && r.status === "Menunggu Verifikasi";
  $("#bagd-page-title").textContent = verif
    ? "Detail Verifikasi Bukti Angsuran KPR (BUM)"
    : "Detail Bukti Angsuran KPR (BUM)";
  $("#bagd-crumb-asal").textContent = verif ? "Verifikasi Bukti Angsuran" : "Bukti Angsuran";
  $("#bagd-actions").innerHTML = bisaPutus ? `
    <button class="btn btn-danger" id="bagd-tolak">✕ Tolak Verifikasi</button>
    <button class="btn btn-success" id="bagd-setujui">✓ Setujui Verifikasi</button>` : "";
  if (bisaPutus) {
    $("#bagd-setujui").onclick = () => bagdConfirmSetujui(r);
    $("#bagd-tolak").onclick   = () => bagdConfirmTolak(r);
  }

  $("#bagd-title").textContent = r.nama;
  $("#bagd-sub").textContent   = `${r.noBukti} · ${r.kpa} · ${r.cabang}`;
  const badge = $("#bagd-status");
  badge.className   = `pill ${BAG_PILL_STATUS[r.status]}`;
  badge.textContent = r.status;

  $("#bagd-body").innerHTML = `
    <div class="grid2">
      ${reviewField("KPA", r.kpa)}
      ${reviewField("NRP/NIP", r.nrp)}
      ${reviewField("Nama", r.nama)}
      ${reviewField("Kantor Cabang", r.cabang)}
      ${reviewField("Nomor Pinjaman", r.nomorPinjaman)}
      ${reviewField("Jenis Pinjaman", r.jenisPinjaman)}
      ${reviewField("Angsuran Ke-", String(r.angsuranKe))}
      ${reviewField("Status Angsuran", r.statusAngsuran || "Dalam Angsuran Pinjaman")}
      ${reviewField("Tanggal Bayar", fmtTgl(r.tglBayar))}
      ${reviewField("Nominal Setor", rp(r.nominal))}
      ${reviewField("Sisa Hutang", rp(r.sisaHutang))}
      ${reviewField("Bukti Angsuran", r.buktiSetor)}
      ${reviewField("Tanggal Unggah", fmtTgl(r.tglUnggah))}
      ${reviewField("Status", r.status)}
      ${reviewField("Tanggal Verifikasi", r.tglVerifikasi ? fmtTgl(r.tglVerifikasi) : "—")}
      ${reviewField("Catatan Pemeriksa", r.catatan || "—", true)}
    </div>`;

  $("#bagd-preview").innerHTML = bagPreviewBukti(r);
}

function bagShowDetail(r, asal) {
  if (!r) return;
  bagDetailRow  = r;
  bagDetailAsal = asal || "bum-angsuran";
  renderBagDetailPage();
  go("bum-angsuran-detail");
}
$("#bagd-kembali").onclick      = () => go(bagDetailAsal);
$("#bagd-kembali-atas").onclick = () => go(bagDetailAsal);

/* --------------------------------------- Layar Verifikasi Bukti Angsuran */
function renderBumVerifAngsuran() {
  const rows = angsuranTersaring("bva", "tglUnggah");
  const { halaman, pageRows } = angsuranPaginasi("bva", rows, bvaPage);
  bvaPage = halaman;

  $("#bva-body").innerHTML = pageRows.length ? pageRows.map(r => `
    <tr>
      <td class="stick-l t-strong">${esc(r.kpa)}</td>
      <td>${esc(r.nrp)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.cabang)}</td>
      <td>${esc(r.nomorPinjaman)}</td>
      <td>${angsuranJenis(r)}</td>
      <td>${r.angsuranKe}</td>
      <td>${esc(fmtTgl(r.tglBayar))}</td>
      <td>${rp(r.nominal)}</td>
      <td>${esc(r.buktiSetor)}</td>
      <td>${esc(fmtTgl(r.tglUnggah))}</td>
      <td>${angsuranPill(r)}</td>
      <td class="stick-r">
        <button class="btn btn-info btn-sm" data-bag-detail="${r._id}">👁 Detail</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="13"><div class="empty"><h4>Tidak ada data</h4><p>Coba ubah filter atau kata kunci pencarian.</p></div></td></tr>`;
}

function bvaPutusan(r, status, catatan, pesan, kind) {
  r.status        = status;
  r.catatan       = catatan;
  r.tglVerifikasi = new Date().toISOString().slice(0, 10);
  renderBumAngsuran();
  renderBumVerifAngsuran();
  renderBagDetailPage();
  go("bum-verifikasi-angsuran");
  toast(pesan, kind);
}

/* Putusan diambil di halaman detail; modal di bawah hanya meminta konfirmasi
   terakhir sekaligus catatan pemeriksa. */
function bagdConfirmSetujui(r) {
  $("#modal-title").textContent = "Konfirmasi Persetujuan Verifikasi";
  $("#modal-sub").textContent   = `${r.noBukti} · ${r.nama} · ${r.cabang}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-info">
      <span>ⓘ</span><span>Setoran <b>${rp(r.nominal)}</b> untuk angsuran ke-${r.angsuranKe} akan ditandai <b>Terverifikasi</b> dan tidak dapat diubah lagi oleh Kantor Cabang.</span>
    </div>
    <div class="field" style="margin-top:14px">
      <label class="fl" for="bagd-catatan-setuju">Catatan Pemeriksa (Opsional)</label>
      <textarea class="inp" id="bagd-catatan-setuju" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Tuliskan catatan persetujuan (opsional)"></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="bagd-setuju-batal">Batal</button>
      <button class="btn btn-success" id="bagd-setuju-konfirmasi">✓ Setujui Verifikasi</button>
    </div>`;
  openModal();
  $("#bagd-setuju-batal").onclick      = closeModal;
  $("#bagd-setuju-konfirmasi").onclick = () => {
    const catatan = $("#bagd-catatan-setuju").value.trim();
    closeModal();
    bvaPutusan(r, "Terverifikasi", catatan,
      `Bukti angsuran ${r.noBukti} atas nama ${r.nama} terverifikasi.`, "ok");
  };
}

function bagdConfirmTolak(r) {
  $("#modal-title").textContent = "Konfirmasi Penolakan Verifikasi";
  $("#modal-sub").textContent   = `${r.noBukti} · ${r.nama} · ${r.cabang}`;
  $("#modal-body").innerHTML = `
    <div class="alert alert-bad">
      <span>⚠</span><span>Setoran ini akan dikembalikan ke ${esc(r.cabang)} untuk diperbaiki dan diunggah ulang.</span>
    </div>
    <div class="field" style="margin-top:14px">
      <label class="fl" for="bagd-catatan-tolak">Alasan Penolakan <span class="req">*</span></label>
      <textarea class="inp" id="bagd-catatan-tolak" style="height:90px;padding:9px 10px;resize:vertical" placeholder="Contoh: nominal pada bukti setor tidak sesuai dengan data yang diinput."></textarea>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" id="bagd-tolak-batal">Batal</button>
      <button class="btn btn-danger-solid" id="bagd-tolak-konfirmasi">✕ Tolak Verifikasi</button>
    </div>`;
  openModal();
  $("#bagd-tolak-batal").onclick      = closeModal;
  $("#bagd-tolak-konfirmasi").onclick = () => {
    const catatan = $("#bagd-catatan-tolak").value.trim();
    if (!catatan) { toast("Alasan penolakan wajib diisi saat menolak setoran.", "bad"); return; }
    closeModal();
    bvaPutusan(r, "Ditolak", catatan,
      `Bukti angsuran ${r.noBukti} ditolak dan dikembalikan ke ${r.cabang}.`, "bad");
  };
}

/* ------------------------------------------------------------- Peristiwa */
$("#bag-cari").onclick         = () => { bagPage = 1; renderBumAngsuran(); };
$("#bag-page-size").onchange   = () => { bagPage = 1; renderBumAngsuran(); };
$("#bag-upload-btn").onclick   = bagShowUpload;
$("#bag-export-excel").onclick = () => toast("Daftar bukti angsuran KPR (BUM) diekspor ke Excel.");

$("#bva-cari").onclick         = () => { bvaPage = 1; renderBumVerifAngsuran(); };
$("#bva-page-size").onchange   = () => { bvaPage = 1; renderBumVerifAngsuran(); };
$("#bva-export-excel").onclick = () => toast("Hasil verifikasi bukti angsuran diekspor ke Excel.");

document.addEventListener("click", e => {
  const bDetail = e.target.closest("[data-bag-detail]");
  if (bDetail) {
    const asal = bDetail.closest(".screen")?.id.replace(/^s-/, "") || "bum-angsuran";
    bagShowDetail(bumAngsuranRows.find(x => x._id === +bDetail.dataset.bagDetail), asal);
    return;
  }

  const bHapus = e.target.closest("[data-bag-hapus]");
  if (bHapus) {
    const r = bumAngsuranRows.find(x => x._id === +bHapus.dataset.bagHapus);
    if (!r) return;
    bumAngsuranRows = bumAngsuranRows.filter(x => x._id !== r._id);
    renderBumAngsuran();
    renderBumVerifAngsuran();
    toast(`Bukti angsuran ${r.noBukti} dihapus.`, "ok");
    return;
  }

  const bBagPage = e.target.closest("[data-bag-page]");
  if (bBagPage) { bagPage = +bBagPage.dataset.bagPage; renderBumAngsuran(); return; }

  const bBvaPage = e.target.closest("[data-bva-page]");
  if (bBvaPage) { bvaPage = +bBvaPage.dataset.bvaPage; renderBumVerifAngsuran(); }
});

isiPilihanAngsuran();
renderBumAngsuran();
renderBumVerifAngsuran();

/* ===========================================================================
   UPLOAD REKENING
   Upload Rekening merekam nomor rekening peserta secara kolektif lewat
   unggah template Excel (Section 1) lalu memeriksa hasilnya di Preview
   sebelum disimpan (Section 2). Baris yang disimpan langsung masuk ke
   daftar rekening peserta.
   =========================================================================== */
let uploadRekeningRows = DATA_UPLOAD_REKENING.map((r, i) => ({ ...r, _id: i }));

/* --------------------------------------------------------- Layar Upload Rekening */
function renderUploadRekening() {
  $("#ur-body").innerHTML = uploadRekeningRows.length ? uploadRekeningRows.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(r.nopens)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.nomorRekening)}</td>
      <td>${esc(r.mitraBayar)}</td>
    </tr>`).join("")
    : `<tr><td colspan="5"><div class="empty"><h4>Belum ada data rekening</h4><p>Unggah berkas melalui tombol Upload Rekening.</p></div></td></tr>`;
  $("#ur-count").textContent = `Menampilkan ${uploadRekeningRows.length} data rekening`;
}

function urGotoList() {
  $("#ur-list-view").style.display   = "";
  $("#ur-wizard-view").style.display = "none";
}

function urGotoStep(n) {
  [1, 2].forEach(i => {
    $("#ur-step-" + i).style.display = i === n ? "" : "none";
    const b = $(`.step[data-ur-step="${i}"]`);
    b.classList.toggle("active", i === n);
    b.classList.toggle("done",   i <  n);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$$("[data-ur-step]").forEach(b => {
  b.onclick = () => { if (!b.disabled) urGotoStep(+b.dataset.urStep); };
  if (b.dataset.urStep !== "1") b.disabled = true;
});

function urResetWizard() {
  $("#ur-dropzone").classList.remove("has-file");
  $("#ur-file-title").textContent = "Tarik file ke sini atau klik untuk memilih";
  $("#ur-file-sub").textContent   = "Format .xlsx, maksimal 5 MB";
  $("#ur-lanjutkan").disabled     = true;
  $(`.step[data-ur-step="2"]`).disabled = true;
  urGotoStep(1);
}

$("#ur-btn-template").onclick = () => toast("Template Upload Rekening diunduh.");

$("#ur-upload-btn").onclick = () => {
  urResetWizard();
  $("#ur-list-view").style.display   = "none";
  $("#ur-wizard-view").style.display = "";
};
$("#ur-batal").onclick = urGotoList;

/* Berkas dipilih lewat klik pada dropzone; isinya tidak benar-benar dibaca —
   prototipe ini selalu memakai DATA_UPLOAD_REKENING_PREVIEW sebagai hasil
   baca berkas, konsisten dengan pola unggah berkas kolektif lainnya. */
$("#ur-dropzone").onclick = () => {
  $("#ur-dropzone").classList.add("has-file");
  $("#ur-file-title").textContent = "Template Upload Rekening.xlsx";
  $("#ur-file-sub").textContent   = `${DATA_UPLOAD_REKENING_PREVIEW.length} baris terbaca — siap dilanjutkan`;
  $("#ur-lanjutkan").disabled     = false;
};

function renderUrPreview() {
  $("#ur-preview-msg").textContent = `${DATA_UPLOAD_REKENING_PREVIEW.length} baris terbaca dari berkas dan siap disimpan.`;
  $("#ur-preview-body").innerHTML = DATA_UPLOAD_REKENING_PREVIEW.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${esc(r.nopens)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.nomorRekening)}</td>
      <td>${esc(r.mitraBayar)}</td>
    </tr>`).join("");
}

$("#ur-lanjutkan").onclick = () => {
  $(`.step[data-ur-step="2"]`).disabled = false;
  renderUrPreview();
  urGotoStep(2);
};
$("#ur-preview-kembali").onclick = () => urGotoStep(1);

$("#ur-simpan").onclick = () => {
  const iso = new Date().toISOString().slice(0, 10);
  const n   = DATA_UPLOAD_REKENING_PREVIEW.length;
  DATA_UPLOAD_REKENING_PREVIEW.forEach(r => {
    uploadRekeningRows.push({
      _id: uploadRekeningRows.length ? Math.max(...uploadRekeningRows.map(x => x._id)) + 1 : 0,
      nopens: r.nopens, nama: r.nama, nomorRekening: r.nomorRekening, mitraBayar: r.mitraBayar,
      tglUnggah: iso
    });
  });
  renderUploadRekening();
  urGotoList();
  toast(`${n} data rekening tersimpan.`, "ok");
};

renderUploadRekening();

/* ===========================================================================
   LAPORAN KEPESERTAAN — 10 sub laporan
   ---------------------------------------------------------------------------
   Semua laporan dihitung dari LAPORAN_PESERTA_BARU (data.js), kecuali Mutasi
   Peserta dari LAPORAN_MUTASI_PESERTA. Tiap layar
   punya id "lap-…"; filter berid "<layar>-f-<nama>" dan hasil dirender ke
   "<layar>-head" / "-body" / "-metrics" / "-note". Laporan diringkas menjadi
   satu spesifikasi tabel: { head, rows, total, angka, metrics, judul }
   — kolom mulai indeks `angka` rata kanan dan diformat sebagai bilangan.
   =========================================================================== */
const LAP_PAGE_SIZE = 15;
let lapPage = 1;

const lapNilai = (scr, n) => { const el = $(`#${scr}-f-${n}`); return el ? el.value : ""; };
const lapAngka = n => Number(n).toLocaleString("id-ID");
const lapUnik  = (kolom, potong) =>
  [...new Set(LAPORAN_PESERTA_BARU.map(r => r[kolom].slice(0, potong)))].sort();

/* Pilihan dropdown filter, diisi sekali saat aplikasi dimuat. Varian "-x"
   (pembanding A/B) tidak punya pilihan "Semua". */
const LAP_OPSI = {
  "angkatan":       () => [["", "Semua Angkatan"],      ...LAPORAN_ANGKATAN.map(a => [a, a])],
  "unor":           () => [["", "Semua UNOR/Satker"], ...["TNI AD", "TNI AL", "TNI AU", "POLRI", "MABES TNI", "KEMHAN"].map(u => [u, u])],
  "tahun-daftar-x": () => lapUnik("tglDaftar", 4).map(t => [t, t]),
  "tahun-daftar":   () => [["", "Semua"], ...lapUnik("tglDaftar", 4).map(t => [t, t])],
  "tahun-tmt":      () => [["", "Semua"], ...lapUnik("tmt", 4).map(t => [t, t])],
  "tahun-tmt-x":    () => lapUnik("tmt", 4).map(t => [t, t]),
  "gol-pangkat":    () => [["", "Semua Golongan Pangkat"], ...LAPORAN_GOL_PANGKAT.map(g => [g, g])],
  "unor-mutasi":    () => [["", "Semua UNOR"], ...[...new Set(LAPORAN_MUTASI_PESERTA.map(r => r.unor))].sort().map(u => [u, u])],
  "jenis-mutasi":   () => [["", "Semua Jenis Mutasi"], ...LAPORAN_JENIS_MUTASI.map(j => [j, j])],
  "status-klaim":   () => [["", "Semua"], ["Sudah", "Sudah"], ["Belum", "Belum"]],
  "ya-tidak":       () => [["", "Semua"], ["Ya", "Ya"], ["Tidak", "Tidak"]]
};
$$("select[data-opt]").forEach(sel => {
  sel.innerHTML = LAP_OPSI[sel.dataset.opt]().map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
});

/* Nilai awal filter: rentang tanggal peserta baru = tahun berjalan; pembanding
   A/B = dua tahun terakhir; tahun penomoran = tahun terakhir. Tombol Reset
   mengembalikan ke nilai ini. */
function lapNilaiAwal(scr) {
  $$(`[id^="${scr}-f-"]`).forEach(el => { if (el.tagName === "SELECT") el.selectedIndex = 0; else el.value = ""; });
  if (scr === "lap-peserta-baru") {
    $("#lap-peserta-baru-f-dari").value   = "2026-01-01";
    $("#lap-peserta-baru-f-sampai").value = "2026-09-29";
  }
  ["a", "b"].forEach((k, i) => {
    const el = $(`#${scr}-f-${k}`);
    if (el) el.selectedIndex = Math.max(0, el.options.length - 2 + i);
  });
  /* Laporan per Kantor Cabang: pendaftaran = tahun terakhir; TMT = seluruh tahun yang ada. */
  if (scr === "lap-kpa-cabang") {
    ["daftar-dari", "daftar-sampai", "tmt-sampai"].forEach(k => { const el = $(`#${scr}-f-${k}`); el.selectedIndex = el.options.length - 1; });
  }
  /* Filter tahun tanpa pilihan "Semua" (Laporan Periode Tahun) mulai dari tahun terakhir. */
  if (scr === "lap-peserta-tahun" || scr === "lap-kpa-tmt" || scr === "lap-kpa-pangkat-awal" || scr === "lap-kpa-golongan" || scr === "lap-kpa-banding-golongan" || scr === "lap-kpa-banding-tmt")
    ["th-dari", "th-sampai"].forEach((k, i) => {
      const el = $(`#${scr}-f-${k}`);
      el.selectedIndex = Math.max(0, el.options.length - (scr === "lap-kpa-tmt" || scr === "lap-kpa-banding-tmt" || scr === "lap-kpa-banding-golongan" ? 2 - i : 1));
    });
}

/* Baris peserta yang lolos semua filter layar; `kolom` = kolom tanggal yang
   dipakai untuk filter rentang tanggal / rentang tahun. */
function lapRows(scr, kolom) {
  const v = n => lapNilai(scr, n);
  return LAPORAN_PESERTA_BARU.filter(r => {
    const t = r[kolom];
    return (!v("dari") || t >= v("dari")) && (!v("sampai") || t <= v("sampai"))
      && (!v("th-dari") || t.slice(0, 4) >= v("th-dari")) && (!v("th-sampai") || t.slice(0, 4) <= v("th-sampai"))
      && (!v("angkatan") || r.angkatan === v("angkatan")) && (!v("cabang") || r.cabang === v("cabang"));
  });
}

/* Daftar tahun untuk baris tabel, dipangkas mengikuti filter Tahun Dari/Sampai. */
function lapTahunBaris(scr, kolom) {
  const dari = lapNilai(scr, "th-dari"), sampai = lapNilai(scr, "th-sampai");
  return lapUnik(kolom, 4).filter(t => (!dari || t >= dari) && (!sampai || t <= sampai));
}

/* Tabel silang: satu baris per kunci, satu kolom per angkatan, plus Total. */
function lapPivot(rows, labelKolom, kunciFn, urutan, judul) {
  const isi = urutan.map(k => {
    const c = LAPORAN_ANGKATAN.map(a => rows.filter(r => kunciFn(r) === k && r.angkatan === a).length);
    return [k, ...c, c.reduce((x, y) => x + y, 0)];
  });
  const total = ["Total", ...LAPORAN_ANGKATAN.map((_, i) => isi.reduce((s, r) => s + r[i + 1], 0)), rows.length];
  const puncak = isi.reduce((m, r) => (r.at(-1) > (m ? m.at(-1) : 0) ? r : m), null);
  return {
    judul, head: [labelKolom, ...LAPORAN_ANGKATAN, "Total"], rows: isi, total, angka: 1,
    metrics: [
      { l: "Total KPA", v: lapAngka(rows.length), c: "navy" },
      { l: `${labelKolom} Terbanyak`, v: puncak ? `${puncak[0]} (${lapAngka(puncak.at(-1))})` : "—", c: "" },
      { l: `${labelKolom} Terisi`, v: lapAngka(isi.filter(r => r.at(-1) > 0).length), c: "" }
    ]
  };
}

const LAP_UNOR_BARIS = [["Angkatan Darat", "TNI AD"], ["Angkatan Laut", "TNI AL"], ["Angkatan Udara", "TNI AU"],
  ["Kepolisian", "POLRI"], ["Mabes TNI", "MABES TNI"], ["Kemhan", "KEMHAN"]];

/* Laporan yang angkanya bisa diklik (drill-down ke Daftar Nominatif Peserta Baru).
   peserta(scr, u, k) → baris peserta untuk UNOR ke-u (-1 = semua) dan kolom ke-k
   (-1 = semua); kolom(scr, k) → teks kriteria kolom; kolomList(scr) → daftar kolom. */
const LAP_DRILL = {
  /* Periode Tahun: peserta terdaftar pada rentang tahun, dipisah menurut TMT
     pengangkatan sebelum (kolom 0) atau pada (kolom 1) tahun "Sampai". */
  "lap-peserta-tahun": {
    kolomList: scr => { const y = lapNilai(scr, "th-sampai"); return [`TMT Pengangkatan < ${y}`, `TMT Pengangkatan ${y}`]; },
    dasar: scr => lapRows(scr, "tglDaftar"),
    masuk: (scr, r, k) => (r.tmt.slice(0, 4) < lapNilai(scr, "th-sampai") ? 0 : 1) === k,
    periode: scr => `Terdaftar ${lapNilai(scr, "th-dari")}–${lapNilai(scr, "th-sampai")}`
  },
  /* Pangkat Awal: peserta terdaftar pada rentang tahun, dipisah menurut TMT
     pengangkatan sebelum (kolom 0) atau pada (kolom 1) tahun "Sampai". */
  "lap-kpa-pangkat-awal": {
    tanpaUnor: true,
    kolomList: scr => { const y = lapNilai(scr, "th-sampai"); return [`TMT Pengangkatan < ${y}`, `TMT Pengangkatan ${y}`]; },
    dasar: scr => lapRows(scr, "tglDaftar"),
    masuk: (scr, r, k) => (r.tmt.slice(0, 4) < lapNilai(scr, "th-sampai") ? 0 : 1) === k,
    periode: scr => `Terdaftar ${lapNilai(scr, "th-dari")}–${lapNilai(scr, "th-sampai")}`
  },
  /* Pangkat/Golongan memakai definisi yang sama dengan Pangkat Awal. */
  get "lap-kpa-golongan"() { return this["lap-kpa-pangkat-awal"]; },
  /* Perbandingan Pangkat/Golongan: satu kolom per tahun TMT dalam rentang filter. */
  get "lap-kpa-banding-golongan"() { return this["lap-kpa-banding-tmt"]; },
  /* Perbandingan TMT Pengangkatan: satu kolom per tahun TMT dalam rentang filter. */
  "lap-kpa-banding-tmt": {
    kolomList: scr => lapTahunBaris(scr, "tmt").map(t => `TMT Pengangkatan ${t}`),
    dasar: () => LAPORAN_PESERTA_BARU,
    masuk: (scr, r, k) => r.tmt.slice(0, 4) === lapTahunBaris(scr, "tmt")[k],
    periode: () => ""
  },
  /* TMT Pengangkatan Pertama: satu kolom per tahun TMT dalam rentang filter. */
  "lap-kpa-tmt": {
    kolomList: scr => lapTahunBaris(scr, "tmt").map(t => `TMT Pengangkatan ${t}`),
    dasar: scr => lapRows(scr, "tmt"),
    masuk: (scr, r, k) => r.tmt.slice(0, 4) === lapTahunBaris(scr, "tmt")[k],
    periode: () => ""
  }
};
function lapDrillPeserta(scr, u, k, p = "") {
  const d = LAP_DRILL[scr];
  return d.dasar(scr).filter(r => (u < 0 || r.unor === LAP_UNOR_BARIS[u][1]) && (!p || p.split("|").includes(r.pangkat)) && (k < 0 || d.masuk(scr, r, k)));
}
/* Sel angka berhubungan: klik membuka pilihan unduh Excel / PDF. */
const lapLink = (scr, n, u, k, p = "") => n
  ? { html: `<a href="#" data-lap-unduh="${scr},${u},${k},${p}" style="color:var(--navy);font-weight:700;text-decoration:underline">${lapAngka(n)}</a>` }
  : "-";

/* Tabel Unit Organisasi × kolom (dipakai laporan yang bisa diklik). */
function lapTabelUnor(scr, judul, grandTotal) {
  const d = LAP_DRILL[scr], kolom = d.kolomList(scr);
  const hitung = (u, k) => lapDrillPeserta(scr, u, k).length;
  const spec = {
    judul, angka: 1,
    head: ["Unit Organisasi", ...kolom],
    rows: LAP_UNOR_BARIS.map(([nama], u) => [nama, ...kolom.map((_, k) => lapLink(scr, hitung(u, k), u, k))]),
    total: ["JUMLAH", ...kolom.map((_, k) => lapLink(scr, hitung(-1, k), -1, k))]
  };
  if (grandTotal) spec.footHtml = `<tr><td></td><td colspan="${kolom.length}" style="text-align:right" class="t-strong">${lapLink(scr, hitung(-1, -1), -1, -1).html || "-"}</td></tr>`;
  return spec;
}

function lapTabelPangkat(scr, judul, kolomTotal) {
  const d = LAP_DRILL[scr], kolom = d.kolomList(scr), nk = kolom.length;
  const dasar = d.dasar(scr);
  const th = "text-align:center;background:var(--navy);color:var(--surface)";
  const angka = (u, p) => {
    const c = kolom.map((_, k) => lapDrillPeserta(scr, u, k, p).length);
    return kolomTotal ? [...c, c.reduce((x, y) => x + y, 0)] : c;
  };
  const tdAngka = (n, u, k, p) => `<td style="text-align:right">${lapLink(scr, n, u, k, p).html || "-"}</td>`;
  let body = "";
  LAP_UNOR_BARIS.forEach(([nama, kode], u) => {
    const punya = new Set(dasar.filter(r => r.unor === kode).map(r => r.pangkat));
    const g = angka(u, "");
    body += `<tr class="t-strong" style="background:var(--line-soft)"><td class="t-strong">${esc(nama)}</td>${g.map((n, k) => tdAngka(n, u, k === nk ? -1 : k, "")).join("")}</tr>`;
    LAP_PANGKAT_TINGGI.filter(p => punya.has(p) && angka(u, p).some(n => n > 0)).forEach(p => {
      body += `<tr><td style="padding-left:28px">${esc(p)}</td>${angka(u, p).map((n, k) => tdAngka(n, u, k === nk ? -1 : k, p)).join("")}</tr>`;
    });
  });
  const t = angka(-1, "");
  body += `<tr style="background:var(--amber-soft)"><td class="t-strong">TOTAL</td>${t.map((n, k) => `<td style="text-align:right" class="t-strong">${lapLink(scr, n, -1, k === nk ? -1 : k, "").html || "-"}</td>`).join("")}</tr>`;
  return {
    judul, angka: 1, rows: [], bodyHtml: body,
    catatan: `${LAP_UNOR_BARIS.length} Unit Organisasi ditampilkan`,
    headHtml: `<tr><th colspan="${nk + (kolomTotal ? 2 : 1)}" style="${th}">${esc(judul.toUpperCase())}</th></tr>
      <tr><th rowspan="2" style="${th};vertical-align:middle">UNOR / PANGKAT AWAL</th>
        <th colspan="${nk}" style="${th}">TMT PENGANGKATAN</th>
        ${kolomTotal ? `<th rowspan="2" style="${th};vertical-align:middle">TOTAL</th>` : ""}</tr>
      <tr>${kolom.map(k => `<th style="${th}">${esc(k.replace("TMT Pengangkatan ", ""))}</th>`).join("")}</tr>`
  };
}

/* Pengelompokan baris Laporan Pangkat Awal: golongan → baris (label, pangkat yang
   digabung; pangkat antar angkatan yang setara ditulis dalam satu baris). */
const LAP_PANGKAT_GRUP = [
  { gol: "Tamtama", baris: [["PRADA/BHARADA/KELASI II", ["PRADA", "BHARADA", "KLD"]], ["PRATU/BHARATU/KELASI I", ["PRATU", "BHARATU", "KLS"]], ["KOPDA", ["KOPDA"]]] },
  { gol: "Bintara", baris: [["SERDA/BRIPDA", ["SERDA", "BRIPDA"]], ["SERTU/BRIPTU", ["SERTU", "BRIPTU"]]] },
  { gol: "Perwira", baris: [["LETDA/IPDA", ["LETDA", "IPDA"]], ["IPTU", ["IPTU"]]] },
  { gol: "PNS Gol. II", baris: [["GOL.II/A", ["GOL.II/A"]], ["GOL.II/B", ["GOL.II/B"]]] },
  { gol: "PNS Gol. III", baris: [["GOL.III/A", ["GOL.III/A"]], ["GOL.III/B", ["GOL.III/B"]]] },
  { gol: "PNS Gol. IV", baris: [["GOL.IV/A", ["GOL.IV/A"]]] }
];

/* Tabel Golongan × Pangkat Awal × TMT (Laporan Pangkat Awal dan Pangkat/Golongan). */
/* Tabel Golongan × Pangkat Awal × TMT (Laporan Pangkat Awal dan Pangkat/Golongan). */
function lapTabelGolongan(scr, judul) {
  const d = LAP_DRILL[scr], kolom = d.kolomList(scr), nk = kolom.length;
  const th = "text-align:center;background:var(--navy);color:var(--surface);vertical-align:middle";
  const angka = p => { const c = kolom.map((_, k) => lapDrillPeserta(scr, -1, k, p).length); return [...c, c.reduce((x, y) => x + y, 0)]; };
  const td = (n, p, k, tebal) => `<td style="text-align:right"${tebal ? ' class="t-strong"' : ""}>${lapLink(scr, n, -1, k, p).html || "-"}</td>`;
  const sel = (p, v) => v.map((n, k) => td(n, p, k === nk ? -1 : k)).join("");
  let body = "";
  LAP_PANGKAT_GRUP.forEach(g => {
    const baris = g.baris.map(([label, isi]) => ({ label, p: isi.join("|"), v: angka(isi.join("|")) })).filter(r => r.v[nk] > 0);
    baris.forEach((r, i) => {
      body += `<tr>${i ? "" : `<td rowspan="${baris.length}" style="vertical-align:top">${esc(g.gol)}</td>`}<td>${esc(r.label)}</td>${sel(r.p, r.v)}</tr>`;
    });
  });
  const t = angka("");
  body += `<tr style="background:var(--amber-soft)"><td colspan="2" class="t-strong" style="text-align:center">JUMLAH</td>${t.map((n, k) => td(n, "", k === nk ? -1 : k, true)).join("")}</tr>`;
  return {
    judul, angka: 2, rows: [], bodyHtml: body, catatan: "",
    headHtml: `<tr><th rowspan="2" style="${th}">GOLONGAN</th><th rowspan="2" style="${th}">PANGKAT AWAL</th>
        <th colspan="${nk}" style="${th}">TMT PENGANGKATAN</th><th rowspan="2" style="${th}">TOTAL</th></tr>
      <tr>${kolom.map(k => `<th style="${th}">${esc(k.replace("TMT Pengangkatan ", ""))}</th>`).join("")}</tr>`
  };
}

/* Urutan pangkat dari tertinggi ke terendah untuk baris rincian Pangkat Awal. */
const LAP_PANGKAT_TINGGI = ["GOL.IV/A", "GOL.III/B", "GOL.III/A", "GOL.II/B", "GOL.II/A", "IPTU", "IPDA", "LETDA",
  "SERTU", "SERDA", "BRIPTU", "BRIPDA", "KOPDA", "PRATU", "PRADA", "KLS", "KLD", "BHARATU", "BHARADA"];

const LAP_PANGKAT_URUT = [...new Set(Object.values(LAPORAN_PANGKAT_AWAL).flat().map(p => p[0]))];

/* Kolom Laporan Peserta Baru Per Periode — mengikuti Format Daftar Nominatif.
   `urut` = nilai untuk mengurutkan (tanggal memakai ISO, bukan teks tampilan). */
const LAP_PB_KOLOM = [
  { key:"batch",     label:"Nomor Batch",        get:r => r.batch },
  { key:"tglInsert", label:"Tanggal Insert Data", get:r => r.tglInsert },
  { key:"kpa",       label:"KPA",                get:r => r.kpa },
  { key:"nrp",       label:"NRP/NIP",            get:r => r.nrp },
  { key:"nama",      label:"Nama Peserta",       get:r => r.nama },
  { key:"status",    label:"Status Personil",    get:r => r.statusPersonil },
  { key:"unor",      label:"UNOR",               get:r => r.unor },
  { key:"angkatan",  label:"Angkatan",           get:r => r.angkatan === "PNS" ? "KEMHAN" : r.angkatan.replace("-", " ") },
  { key:"pangkat",   label:"Pangkat/Golongan",   get:r => r.pangkat },
  { key:"tglLahir",  label:"Tgl. Lahir",         get:r => fmtTgl(r.tglLahir),  urut:r => r.tglLahir },
  { key:"tmt",       label:"TMT Pengangkatan",   get:r => fmtTgl(r.tmt),       urut:r => r.tmt },
  { key:"skep",      label:"SKEP Pertama",       get:r => r.skep },
  { key:"tglSkep",   label:"Tgl. SKEP",          get:r => fmtTgl(r.tglSkep),   urut:r => r.tglSkep },
  { key:"kesatuan",  label:"Kesatuan",           get:r => r.kesatuan },
  { key:"cabang",    label:"Kantor Cabang",      get:r => r.cabang.replace("Kanca", "KANCAB").toUpperCase() },
  { key:"hp",        label:"No. HP",             get:r => r.hp },
  { key:"nik",       label:"NIK",                get:r => r.nik }
];
let lapSort = { key: null, dir: 1 };

/* Saran untuk kolom "UNOR / Satker": gabungan nama UNOR dan Kesatuan. */
const LAP_UNOR_SATKER = [...new Set(LAPORAN_PESERTA_BARU.flatMap(r => [r.unor, r.kesatuan]))].sort();

function lapPesertaBaruRows(scr) {
  const v = n => lapNilai(scr, n).trim().toLowerCase();
  const dari = lapNilai(scr, "dari"), sampai = lapNilai(scr, "sampai");
  return LAPORAN_PESERTA_BARU.filter(r =>
    (!v("batch") || r.batch.toLowerCase().includes(v("batch")))
    && (!v("nrp") || r.nrp.includes(v("nrp")))
    && (!v("unor") || r.unor.toLowerCase().includes(v("unor")) || r.kesatuan.toLowerCase().includes(v("unor")))
    && (!lapNilai(scr, "golongan") || r.golPangkat === lapNilai(scr, "golongan"))
    && (!dari || r.tglDaftar >= dari) && (!sampai || r.tglDaftar <= sampai));
}

/* Kunci = id layar. Tiap fungsi mengembalikan spesifikasi tabel. */
const LAP_LAPORAN = {
  "lap-peserta-baru": scr => {
    const k = LAP_PB_KOLOM.find(x => x.key === lapSort.key);
    let rows = lapPesertaBaruRows(scr);
    if (k) {
      const nilai = k.urut || k.get;
      rows = rows.slice().sort((a, b) => (nilai(a) > nilai(b) ? 1 : nilai(a) < nilai(b) ? -1 : 0) * lapSort.dir);
    }
    return {
      judul: "Daftar Nominatif Peserta Baru", halaman: true, angka: 99, kolom: LAP_PB_KOLOM,
      head: ["No", ...LAP_PB_KOLOM.map(c => c.label)],
      rows: rows.map((r, i) => [i + 1, ...LAP_PB_KOLOM.map(c => c.get(r))])
    };
  },

  "lap-mutasi-peserta": scr => {
    const v = n => lapNilai(scr, n), q = v("cari").trim().toLowerCase();
    const rows = LAPORAN_MUTASI_PESERTA.filter(r =>
      (!q || r.nrp.includes(q) || r.nama.toLowerCase().includes(q))
      && ["unor", "jenis", "klaim", "pum", "flagging"].every(k => !v(k) || r[k] === v(k))
      && (!v("dari") || r.tanggal >= v("dari")) && (!v("sampai") || r.tanggal <= v("sampai")));
    const pill = (teks, tone) => ({ html: `<span class="pill pill-${tone}">${esc(teks)}</span>` });
    return {
      judul: "Daftar Mutasi Peserta", halaman: true, angka: 99,
      head: ["No", "NRP/NIP", "Nama", "UNOR", "Jenis Mutasi", "Tanggal Mutasi", "Dasar Mutasi", "Status Klaim", "Status PUM KPR", "Status Flagging"],
      rows: rows.map((r, i) => [i + 1, r.nrp, r.nama, r.unor, r.jenis, r.tanggal.split("-").reverse().join("/"), r.dasar,
        pill(r.klaim, r.klaim === "Sudah" ? "ok" : "warn"), pill(r.pum, r.pum === "Ya" ? "info" : ""), pill(r.flagging, r.flagging === "Ya" ? "info" : "")])
    };
  },

  "lap-kontrol-kpa": () => ({
    judul: "Kontrol Penomoran Terakhir KPA", angka: 99, pusat: true,
    headHtml: `<tr><th rowspan="2" style="text-align:center;vertical-align:middle;background:var(--navy);color:var(--surface)">UNOR</th>
      <th colspan="${LAPORAN_KONTROL_KPA.kolom.length}" style="text-align:center;background:var(--navy);color:var(--surface)">PANGKAT</th></tr>
      <tr>${LAPORAN_KONTROL_KPA.kolom.map(k => `<th style="text-align:center;background:var(--navy);color:var(--surface)">${esc(k)}</th>`).join("")}</tr>`,
    rows: LAPORAN_KONTROL_KPA.baris.map(r => [r.unor, ...r.nilai.map(n => n || "-")])
  }),

  "lap-peserta-tahun": scr => lapTabelUnor(scr, "Jumlah Peserta Baru per Unit Organisasi", true),

  "lap-kpa-tmt": scr => lapTabelUnor(scr, "Penerbitan KPA per Unit Organisasi", false),

  "lap-kpa-pangkat-awal": scr => lapTabelGolongan(scr, "Penerbitan KPA Berdasarkan Pangkat Awal"),

  "lap-kpa-banding-tmt": scr => lapTabelPangkat(scr, "Perbandingan Penerbitan KPA Berdasarkan TMT Pengangkatan", false),

  "lap-kpa-golongan": scr => lapTabelGolongan(scr, "Penerbitan KPA Berdasarkan Pangkat/Golongan"),

  "lap-kpa-banding-golongan": scr => lapTabelGolongan(scr, "Perbandingan Penerbitan KPA Berdasarkan Pangkat/Golongan"),

  "lap-kpa-cabang": scr => {
    const v = n => lapNilai(scr, n);
    const th = (r, k) => r[k].slice(0, 4);
    const rows = LAPORAN_PESERTA_BARU.filter(r =>
      th(r, "tglDaftar") >= v("daftar-dari") && th(r, "tglDaftar") <= v("daftar-sampai")
      && th(r, "tmt") >= v("tmt-dari") && th(r, "tmt") <= v("tmt-sampai")
      && (!v("unor") || r.unor === v("unor")));
    const isi = LAPORAN_KANTOR_CABANG.map((c, i) => {
      const n = rows.filter(r => r.cabang === c).length;
      return [i + 1, c, n ? lapAngka(n) : "-"];
    });
    return {
      judul: "Penerbitan KPA Berdasarkan Kantor Cabang", angka: 2,
      head: ["NO", "KANTOR CABANG", "JUMLAH"], rows: isi,
      total: ["", "JUMLAH", lapAngka(rows.length)]
    };
  }
};

function renderLaporan(scr) {
  const spec = LAP_LAPORAN[scr](scr);
  const ukuran = Number(($(`#${scr}-page-size`) || {}).value) || LAP_PAGE_SIZE;
  const totalHal = spec.halaman ? Math.max(1, Math.ceil(spec.rows.length / ukuran)) : 1;
  if (lapPage > totalHal) lapPage = totalHal;
  const awal   = spec.halaman ? (lapPage - 1) * ukuran : 0;
  const tampil = spec.halaman ? spec.rows.slice(awal, awal + ukuran) : spec.rows;
  const kanan  = i => (i >= spec.angka ? ' style="text-align:right"' : "");
  const sel = (v, i, tebal) =>
    `<td${kanan(i)}${spec.pusat ? (i ? ' style="text-align:center"' : ' style="background:var(--amber-soft)"') : ""}${tebal || (spec.pusat && !i) ? ' class="t-strong"' : ""}>${v && v.html ? v.html : esc(typeof v === "number" && i >= spec.angka ? lapAngka(v) : v)}</td>`;

  $(`#${scr}-judul`).textContent = spec.judul;
  if (spec.metrics) $(`#${scr}-metrics`).innerHTML = spec.metrics.map(m => `
    <div class="metric">
      <div class="metric-lbl">${esc(m.l)}</div>
      <div class="metric-val ${m.c}">${esc(m.v)}</div>
    </div>`).join("");
  $(`#${scr}-head`).innerHTML = spec.headHtml || `<tr>${spec.head.map((h, i) => {
    const c = spec.kolom && spec.kolom[i - 1];
    if (!c) return `<th${kanan(i)}>${esc(h)}</th>`;
    const panah = lapSort.key === c.key ? (lapSort.dir === 1 ? "↑" : "↓") : "↑↓";
    return `<th data-lap-sort="${c.key}" style="cursor:pointer;white-space:nowrap;user-select:none">${esc(h)} <span style="opacity:.5;font-size:10px">${panah}</span></th>`;
  }).join("")}</tr>`;
  $(`#${scr}-body`).innerHTML = spec.bodyHtml || (tampil.length
    ? tampil.map(r => `<tr>${r.map((v, i) => sel(v, i, i === 0 && !spec.halaman)).join("")}</tr>`).join("")
    : `<tr><td colspan="${spec.head.length}"><div class="empty"><h4>Tidak ada data</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`)
    + (spec.total ? `<tr>${spec.total.map((v, i) => sel(v, i, true)).join("")}</tr>` : "");
  $(`#${scr}-body`).insertAdjacentHTML("beforeend", spec.footHtml || "");
  $(`#${scr}-note`).textContent = spec.halaman
    ? `Menampilkan ${spec.rows.length ? awal + 1 : 0} sampai ${Math.min(awal + ukuran, spec.rows.length)} dari ${lapAngka(spec.rows.length)} peserta`
    : (spec.catatan || `${spec.rows.length} baris ditampilkan`);

  const pag = $(`#${scr}-pagination`);
  if (!spec.halaman || totalHal < 2) { pag.innerHTML = ""; return; }
  const tombol = (p, label, mati) => `<button class="btn ${p === lapPage && !mati ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" ${mati ? "disabled" : `data-lap-page="${p}"`}>${label}</button>`;
  let html = tombol(lapPage - 1, "‹", lapPage === 1);
  for (let p = 1; p <= totalHal; p++) {
    if (p === 1 || p === totalHal || Math.abs(p - lapPage) <= 1) html += tombol(p, p);
    else if (Math.abs(p - lapPage) === 2) html += `<span style="padding:0 4px;color:var(--faint)">…</span>`;
  }
  pag.innerHTML = html + tombol(lapPage + 1, "›", lapPage === totalHal);
}

document.addEventListener("click", e => {
  const cari = e.target.closest("[data-lap-cari]");
  if (cari) { lapPage = 1; renderLaporan(cari.dataset.lapCari); return; }
  const reset = e.target.closest("[data-lap-reset]");
  if (reset) { lapNilaiAwal(reset.dataset.lapReset); lapPage = 1; renderLaporan(reset.dataset.lapReset); return; }
  const exp = e.target.closest("[data-lap-export]");
  if (exp) { toast(`${$(`#${exp.dataset.lapExport}-judul`).textContent} diunduh sebagai Excel.`, "ok"); return; }
  const unduh = e.target.closest("[data-lap-unduh]");
  if (unduh) {
    e.preventDefault();
    const [scr, uS, kS, p] = unduh.dataset.lapUnduh.split(",");
    const u = Number(uS), k = Number(kS), d = LAP_DRILL[scr];
    const n = lapDrillPeserta(scr, u, k, p).length;
    const kriteria = [
      u < 0 ? (d.tanpaUnor ? "" : "Semua Unit Organisasi") : `UNOR ${LAP_UNOR_BARIS[u][0]}`,
      p && `Pangkat Awal ${p.replaceAll("|", "/")}`,
      k < 0 ? "Semua TMT Pengangkatan" : d.kolomList(scr)[k],
      d.periode(scr)
    ].filter(Boolean).join(" · ");
    $("#modal-title").textContent = "Unduh Daftar Nominatif Peserta Baru";
    $("#modal-sub").textContent   = `${kriteria} — ${lapAngka(n)} peserta`;
    $("#modal-body").innerHTML = `
      <div style="font-size:13px;color:var(--body);line-height:1.5;margin-bottom:18px">Pilih format berkas yang akan diunduh.</div>
      <div class="form-actions" style="justify-content:flex-end">
        <button class="btn btn-ghost" id="lap-unduh-batal">Batal</button>
        <button class="btn btn-ghost" id="lap-unduh-pdf">⭳ Download PDF</button>
        <button class="btn btn-primary" id="lap-unduh-xls">⭳ Download Excel</button>
      </div>`;
    openModal();
    $("#lap-unduh-batal").onclick = closeModal;
    $("#lap-unduh-xls").onclick = () => { closeModal(); toast(`Daftar Nominatif Peserta Baru (${kriteria}) diunduh sebagai Excel.`, "ok"); };
    $("#lap-unduh-pdf").onclick = () => { closeModal(); toast(`Daftar Nominatif Peserta Baru (${kriteria}) diunduh sebagai PDF.`, "ok"); };
    return;
  }
  const pdf = e.target.closest("[data-lap-pdf]");
  if (pdf) { toast(`${$(`#${pdf.dataset.lapPdf}-judul`).textContent} diunduh sebagai PDF.`, "ok"); return; }
  const urut = e.target.closest("[data-lap-sort]");
  if (urut) {
    lapSort = { key: urut.dataset.lapSort, dir: lapSort.key === urut.dataset.lapSort ? -lapSort.dir : 1 };
    lapPage = 1;
    renderLaporan("lap-peserta-baru");
    return;
  }
  const hal = e.target.closest("[data-lap-page]");
  if (hal) { lapPage = Number(hal.dataset.lapPage); renderLaporan($(".screen.active").id.slice(2)); }
});

$("#lap-peserta-baru-page-size").onchange = () => { lapPage = 1; renderLaporan("lap-peserta-baru"); };
$("#s-lap-peserta-baru").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") { lapPage = 1; renderLaporan("lap-peserta-baru"); }
});

$("#lap-mutasi-peserta-page-size").onchange = () => { lapPage = 1; renderLaporan("lap-mutasi-peserta"); };
$("#lap-mutasi-peserta-f-cari").onkeydown = e => { if (e.key === "Enter") { lapPage = 1; renderLaporan("lap-mutasi-peserta"); } };

/* Kolom "UNOR / Satker": ketik untuk menyaring, atau pilih dari saran. */
function lapRenderSaranUnor() {
  const q = $("#lap-peserta-baru-f-unor").value.trim().toLowerCase();
  const hits = LAP_UNOR_SATKER.filter(u => !q || u.toLowerCase().includes(q)).slice(0, 8);
  $("#lap-peserta-baru-unor-list").innerHTML = hits.map(u => `<div class="autocomplete-item" data-unor="${esc(u)}">${esc(u)}</div>`).join("");
  $("#lap-peserta-baru-unor-list").classList.toggle("open", hits.length > 0);
}
$("#lap-peserta-baru-f-unor").oninput = lapRenderSaranUnor;
$("#lap-peserta-baru-f-unor").onfocus = lapRenderSaranUnor;
$("#lap-peserta-baru-f-unor").onblur  = () => $("#lap-peserta-baru-unor-list").classList.remove("open");
$("#lap-peserta-baru-unor-list").onmousedown = e => {
  const item = e.target.closest("[data-unor]");
  if (!item) return;
  e.preventDefault();
  $("#lap-peserta-baru-f-unor").value = item.dataset.unor;
  $("#lap-peserta-baru-unor-list").classList.remove("open");
};

Object.keys(LAP_LAPORAN).forEach(lapNilaiAwal);

/* ============================================ REKAP PERKIRAAN IURAN PREMI JKK DAN JKm
   Dua layar dengan pola daftar + detail yang sama:
     rv = Verifikasi Rekap Premi JKK dan JKm   (semua periode; Generate Ulang & Verifikasi)
     rp = Rekap Perkiraan Iuran Premi JKK dan JKm (hanya yang sudah terverifikasi;
          Generate Ulang dinonaktifkan)
   Hasil rekap disimulasikan sebagai data dari API Simulasi Premi. Angka dasar ada
   di data.js (blok 30); bulan lain diskalakan. Hanya peserta aktif.            */
const RP_BASE_IDX = REKAP_PREMI_BULAN_DASAR.tahun * 12 + REKAP_PREMI_BULAN_DASAR.bulan;
const RP_STATUS = {
  belum:         { pill: "pill-warn", label: "Belum Terverifikasi" },
  terverifikasi: { pill: "pill-ok",   label: "Terverifikasi" }
};
const rpPad = n => String(n).padStart(2, "0");
const rpIdx = (t, b) => t * 12 + b;
const rpWaktu = (d = new Date()) => `${rpPad(d.getDate())}/${rpPad(d.getMonth() + 1)}/${d.getFullYear()} ${rpPad(d.getHours())}.${rpPad(d.getMinutes())}`;
const rpTglLabel = iso => { const [y, m, d] = iso.split("-"); return `${+d} ${BULAN_ID[+m - 1]} ${y}`; };
const rpBulanTahun = iso => { const [y, m] = iso.split("-"); return `${BULAN_ID[+m - 1]} ${y}`.toUpperCase(); };

/* Dua periode terbaru belum terverifikasi; sisanya sudah. */
const rpPeriode = REKAP_PREMI_PERIODE.map((tgl, i) => {
  const [y, m] = tgl.split("-");
  return { tgl, status: i < 2 ? "belum" : "terverifikasi", versi: 1, waktu: `01/${m}/${y} 00.05`,
           verifWaktu: i < 2 ? "" : `02/${m}/${y} 09.00` };
});

function rpBaris(t, b) {
  const f = 1 - (RP_BASE_IDX - rpIdx(t, b)) * 0.004;
  const T = REKAP_PREMI_TARIF, out = [];
  const tambah = (unor, jenis, daftar) => daftar.forEach(([gol, p, g]) => {
    const peserta = Math.round(p * f), gapok = Math.round(g * f);
    out.push({ unor, jenis, gol, peserta, gapok,
      jkk: Math.round(gapok * T.jkk / 10000), jkm: Math.round(gapok * T.jkm / 10000) });
  });
  Object.entries(REKAP_PREMI_PRAJURIT).forEach(([u, d]) => tambah(u, "PRAJURIT", d));
  Object.entries(REKAP_PREMI_PNS_KEMHAN).forEach(([u, d]) => tambah(u, "PNS KEMHAN", d));
  Object.entries(REKAP_PREMI_PPPK_KEMHAN).forEach(([u, d]) => tambah(u, "PPPK KEMHAN", d));
  tambah("POLRI", "ANGGOTA POLRI", REKAP_PREMI_POLRI.anggota);
  tambah("POLRI", "PNS POLRI", REKAP_PREMI_POLRI.pnsPolri);
  tambah("POLRI", "PPPK POLRI", REKAP_PREMI_POLRI.pppkPolri);
  return out;
}
const rpAgg = rows => {
  const a = rows.reduce((s, r) => ({ peserta: s.peserta + r.peserta, gapok: s.gapok + r.gapok, jkk: s.jkk + r.jkk, jkm: s.jkm + r.jkm }),
    { peserta: 0, gapok: 0, jkk: 0, jkm: 0 });
  a.total = a.jkk + a.jkm;
  return a;
};
const rpPerGol = rows => [...new Set(rows.map(r => r.gol))].map(g => [g, rpAgg(rows.filter(r => r.gol === g))]);
const rpNum = n => (n ? lapAngka(n) : "-");

const RV_TAB = [
  { k: "tagihan", tab: "Rekap Tagihan",               judul: p => `REKAP PERKIRAAN TAGIHAN JKK DAN JKM PRAJURIT TNI, ANGGOTA POLRI SERTA ASN KEMHAN DAN ASN POLRI BULAN ${p}` },
  { k: "tni",     tab: "Prajurit",                    judul: p => `REKAP PERKIRAAN IURAN JKK DAN JKM PRAJURIT TNI BULAN ${p}` },
  { k: "pns",     tab: "ASN PNS Kemhan",              judul: p => `REKAP PERKIRAAN IURAN JKK DAN JKM ASN PNS KEMHAN BULAN ${p}` },
  { k: "pppk",    tab: "ASN PPPK Kemhan",             judul: p => `REKAP PERKIRAAN IURAN JKK DAN JKM ASN PPPK KEMHAN BULAN ${p}` },
  { k: "polri",   tab: "Anggota Polri dan ASN Polri", judul: p => `REKAP PERKIRAAN IURAN JKK DAN JKM ANGGOTA POLRI DAN ASN POLRI BULAN ${p}` }
];
let rvTabAktif = "tagihan";
const RV_KANAN = 'style="text-align:right"';
const RV_KOLOM_ANGKA = ["peserta", "gapok", "jkk", "jkm", "total"];

/* Satu blok = label kiri (rowspan) + baris golongan + baris subtotal. */
function rvBlokHtml(label, daftar, subLabel) {
  const sub = rpAgg(daftar.map(([, a]) => a));
  const sel = (a, tebal) => RV_KOLOM_ANGKA.map(k => `<td ${RV_KANAN}${tebal ? ' class="t-strong"' : ""}>${rpNum(a[k])}</td>`).join("");
  const span = daftar.length + (subLabel ? 0 : 1);
  const awal = i => (i === 0 ? `<td rowspan="${span}" class="t-strong" style="background:var(--surface);text-align:center">${esc(label)}</td>` : "");
  return daftar.map(([g, a], i) => `<tr>${awal(i)}<td>${esc(g)}</td>${sel(a)}</tr>`).join("")
    + `<tr style="background:var(--field)">${subLabel ? `<td colspan="2" class="t-strong" style="text-align:center">${esc(subLabel)}</td>` : "<td></td>"}${sel(sub, true)}</tr>`;
}
const rvBarisTotal = (label, a) => `<tr style="background:var(--field)"><td colspan="2" class="t-strong" style="text-align:center">${esc(label)}</td>${
  RV_KOLOM_ANGKA.map(k => `<td ${RV_KANAN} class="t-strong">${rpNum(a[k])}</td>`).join("")}</tr>`;
const rvTabelIuran = (kolom1, isi) => `<div class="tbl-wrap"><table>
  <thead><tr><th>${kolom1}</th><th>GOLONGAN</th><th ${RV_KANAN}>PESERTA</th><th ${RV_KANAN}>GAPOK</th><th ${RV_KANAN}>JKK</th><th ${RV_KANAN}>JKM</th><th ${RV_KANAN}>TOTAL</th></tr></thead>
  <tbody>${isi}</tbody></table></div>`;

function rvPerUnor(baris, jenis, unorList) {
  const r = baris.filter(x => jenis.includes(x.jenis));
  return unorList.map(u => rvBlokHtml(u, rpPerGol(r.filter(x => x.unor === u)))).join("")
    + rvBlokHtml("TOTAL", rpPerGol(r));
}

function rvIsiTab(k, baris) {
  const unorTni = ["TNI AD", "TNI AL", "TNI AU", "MABES TNI", "KEMHAN"];
  const jenisIn = j => baris.filter(x => j.includes(x.jenis));
  if (k === "tni") return rvTabelIuran("UNOR", rvPerUnor(baris, ["PRAJURIT"], unorTni));
  if (k === "pns") return rvTabelIuran("UNOR", rvPerUnor(baris, ["PNS KEMHAN"], unorTni));
  if (k === "pppk") {
    return rvTabelIuran("UNOR", rvPerUnor(baris, ["PPPK KEMHAN"], unorTni)
      + rvBarisTotal("TOTAL ASN KEMHAN", rpAgg(jenisIn(["PNS KEMHAN", "PPPK KEMHAN"]))));
  }
  if (k === "polri") {
    return rvTabelIuran("JENIS PESERTA",
      rvBlokHtml("ANGGOTA POLRI", rpPerGol(jenisIn(["ANGGOTA POLRI"])), "TOTAL ANGGOTA POLRI")
      + rvBlokHtml("PNS POLRI", rpPerGol(jenisIn(["PNS POLRI"])))
      + rvBlokHtml("PPPK POLRI", rpPerGol(jenisIn(["PPPK POLRI"])))
      + rvBarisTotal("TOTAL ASN POLRI", rpAgg(jenisIn(["PNS POLRI", "PPPK POLRI"])))
      + rvBarisTotal("TOTAL", rpAgg(jenisIn(["ANGGOTA POLRI", "PNS POLRI", "PPPK POLRI"]))));
  }
  /* Rekap Tagihan: dua tabel, JKK lalu JKm */
  const grup = [
    ["PRAJURIT TNI", ["PRAJURIT"]], ["ANGGOTA POLRI", ["ANGGOTA POLRI"]],
    ["ASN KEMHAN", ["PNS KEMHAN", "PPPK KEMHAN"]], ["ASN POLRI", ["PNS POLRI", "PPPK POLRI"]]
  ].map(([n, j]) => [n, rpAgg(jenisIn(j))]);
  const tot = rpAgg(baris);
  const tabel = (kunci, judulKolom) => `<div class="tbl-wrap" style="margin-bottom:18px"><table>
    <thead><tr><th>UNOR</th><th ${RV_KANAN}>PESERTA</th><th ${RV_KANAN}>GAPOK</th><th ${RV_KANAN}>${judulKolom}</th></tr></thead><tbody>
    ${grup.map(([n, a]) => `<tr><td class="t-strong">${n}</td><td ${RV_KANAN}>${lapAngka(a.peserta)}</td><td ${RV_KANAN}>${lapAngka(a.gapok)}</td><td ${RV_KANAN}>${lapAngka(a[kunci])}</td></tr>`).join("")}
    <tr style="background:var(--field)"><td class="t-strong">TOTAL</td><td ${RV_KANAN} class="t-strong">${lapAngka(tot.peserta)}</td><td ${RV_KANAN} class="t-strong">${lapAngka(tot.gapok)}</td><td ${RV_KANAN} class="t-strong">${lapAngka(tot[kunci])}</td></tr>
    </tbody></table></div>`;
  return tabel("jkk", "JKK") + tabel("jkm", "JKM");
}


const RP_MODUL = {
  rv: { screen: "rekap-premi-verifikasi", nama: "Verifikasi Rekap Premi JKK dan JKm",       tab: "tagihan", aktif: null },
  rp: { screen: "rekap-premi",            nama: "Rekap Perkiraan Iuran Premi JKK dan JKm", tab: "tagihan", aktif: null }
};
const rpCari = (tgl) => rpPeriode.find(r => r.tgl === tgl);

function rpGotoView(p, view) {
  $(`#${p}-list-view`).style.display   = view === "list" ? "" : "none";
  $(`#${p}-detail-view`).style.display = view === "detail" ? "" : "none";
  const awal = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Rekap Premi JKK dan JKm</span><span>›</span>`;
  $(`#${p}-crumb`).innerHTML = view === "detail"
    ? `${awal}<span>${esc(RP_MODUL[p].nama)}</span><span>›</span><b>Detail</b>`
    : `${awal}<b>${esc(RP_MODUL[p].nama)}</b>`;
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* ------------------------------------------------------------- daftar */
function rpRenderDaftar(p) {
  const tgl = $(`#${p}-f-periode`).value;
  const st  = p === "rv" ? $(`#${p}-f-status`).value : "terverifikasi";
  const rows = rpPeriode.filter(r => (p === "rv" || r.status === "terverifikasi")
    && (!tgl || r.tgl === tgl) && (!st || r.status === st));
  $(`#${p}-body`).innerHTML = rows.length ? rows.map(r => `<tr>
      <td class="t-strong">${esc(rpTglLabel(r.tgl))}</td>
      <td><span class="pill ${RP_STATUS[r.status].pill}">${RP_STATUS[r.status].label}</span></td>
      <td><button class="btn btn-info btn-sm" data-rp-detail="${p}:${r.tgl}">Detail</button></td></tr>`).join("")
    : `<tr><td colspan="3"><div class="empty"><h4>Tidak ada data</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`;
  $(`#${p}-note`).textContent = `${rows.length} periode ditampilkan`;
}

/* ------------------------------------------------------------- detail */
function rpRenderDetail(p) {
  const m = RP_MODUL[p], r = rpCari(m.aktif);
  if (!r) return;
  const [t, b] = r.tgl.split("-").map(Number);
  const officer = roleOfficer(), s = RP_STATUS[r.status], sudah = r.status === "terverifikasi";
  const btn = (aksi, cls, teks, mati, judul) =>
    `<button class="btn ${cls}" data-rp-aksi="${p}:${aksi}"${mati ? " disabled" : ""}${judul ? ` title="${esc(judul)}"` : ""}>${teks}</button>`;
  const tombol = p === "rv"
    ? btn("generate", "btn-ghost", "↻ Generate Ulang", !officer || sudah, sudah ? "Rekap sudah terverifikasi" : "")
      + btn("verifikasi", "btn-success", "✓ Verifikasi", !officer || sudah)
    : "";
  const catatan = p === "rv"
    ? (sudah ? `Rekap diverifikasi pada ${esc(r.verifWaktu)} dan dapat dilihat di halaman Rekap Perkiraan Iuran Premi JKK dan JKm.`
             : "Jika premi belum sesuai, ubah data peserta lewat Peremajaan Data. Data peserta dikirim ke Simulasi Premi melalui API dan hasil perhitungannya diterima kembali. Setelah data peserta dipadankan, klik Generate Ulang.")
    : `Rekap diverifikasi pada ${esc(r.verifWaktu)} oleh Divisi Kepesertaan.`;
  $(`#${p}-d-head`).innerHTML = `
    <div class="toolbar" style="justify-content:space-between;align-items:flex-start;margin-bottom:10px">
      <div>
        <h3 class="card-title" style="margin:0 0 6px">Rekap Premi JKK dan JKm</h3>
        <div style="font-size:12.5px;color:var(--body)">Periode: <b class="t-strong">${esc(rpTglLabel(r.tgl))}</b>
          <span class="pill ${s.pill}" style="margin-left:8px">${s.label}</span></div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px">Versi rekap v${r.versi} · diperbarui ${esc(r.waktu)}</div>
      </div>
      ${tombol ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${tombol}</div>` : ""}
    </div>
    <div class="hint" style="margin:0"><span>ⓘ</span> ${catatan}</div>
    ${officer || p === "rp" ? "" : `<div class="hint" style="margin-top:6px"><span>ⓘ</span> Aksi hanya untuk Officer Bidang. Role ini hanya dapat melihat rekap.</div>`}`;

  const tab = RV_TAB.find(x => x.k === m.tab);
  $(`#${p}-tabs`).innerHTML = RV_TAB.map(x => `<button class="tab ${x.k === m.tab ? "active" : ""}" data-rp-tab="${p}:${x.k}">${esc(x.tab)}</button>`).join("");
  $(`#${p}-judul`).textContent = tab.judul(rpBulanTahun(r.tgl));
  $(`#${p}-isi`).innerHTML = rvIsiTab(m.tab, rpBaris(t, b));
}

function rpBukaDetail(p, tgl) {
  RP_MODUL[p].aktif = tgl;
  RP_MODUL[p].tab = "tagihan";
  rpRenderDetail(p);
  rpGotoView(p, "detail");
}

function rpGenerate(r) {
  r.versi++; r.waktu = rpWaktu();
  toast(`Data peserta dikirim ke Simulasi Premi dan hasil perhitungan diterima. Rekap ${rpTglLabel(r.tgl)} dibentuk ulang (v${r.versi}).`, "ok");
  rpRenderDetail("rv");
}
function rpVerifikasi(r) {
  r.status = "terverifikasi"; r.verifWaktu = rpWaktu();
  toast(`Rekap ${rpTglLabel(r.tgl)} terverifikasi dan masuk ke Rekap Perkiraan Iuran Premi JKK dan JKm.`, "ok");
  rpRenderDaftar("rv"); rpRenderDaftar("rp");
  rpGotoView("rv", "list");
}
document.addEventListener("click", e => {
  const det = e.target.closest("[data-rp-detail]");
  if (det) { const [p, tgl] = det.dataset.rpDetail.split(":"); rpBukaDetail(p, tgl); return; }
  const tab = e.target.closest("[data-rp-tab]");
  if (tab) { const [p, k] = tab.dataset.rpTab.split(":"); RP_MODUL[p].tab = k; rpRenderDetail(p); return; }
  const aksi = e.target.closest("[data-rp-aksi]");
  if (!aksi || aksi.disabled) return;
  const [p, a] = aksi.dataset.rpAksi.split(":"), r = rpCari(RP_MODUL[p].aktif), label = rpTglLabel(r.tgl);
  if (a === "generate") {
    confirmModal(`Data peserta terkini periode ${label} akan dikirim ke Simulasi Premi melalui API, lalu hasil perhitungannya diterima untuk membentuk ulang rekap. Lanjutkan?`,
      () => rpGenerate(r), { title: "Generate Ulang Rekap Premi", icon: "↻", okLabel: "Generate Ulang", okClass: "btn-primary" });
  } else if (a === "verifikasi") {
    confirmModal(`Setelah diverifikasi, rekap periode ${label} tidak dapat digenerate ulang dan masuk ke halaman Rekap Perkiraan Iuran Premi JKK dan JKm. Lanjutkan verifikasi?`,
      () => rpVerifikasi(r), { title: "Verifikasi Rekap Premi", icon: "✓", okLabel: "Ya, Verifikasi", okClass: "btn-success" });
  }
});

["rv", "rp"].forEach(p => {
  $(`#${p}-btn-cari`).onclick = () => rpRenderDaftar(p);
  $(`#${p}-btn-reset`).onclick = () => { $(`#${p}-f-periode`).value = ""; if (p === "rv") $("#rv-f-status").value = ""; rpRenderDaftar(p); };
  $(`#${p}-btn-kembali`).onclick = () => rpGotoView(p, "list");
  rpRenderDaftar(p);
  rpGotoView(p, "list");
});
$("#top-role").addEventListener("change", () => {
  ["rv", "rp"].forEach(p => { if (RP_MODUL[p].aktif && $(`#${p}-detail-view`).style.display !== "none") rpRenderDetail(p); });
});

/* Sistem membentuk rekap periode 15 Oktober 2026 dan memberi tahu Bidang Lojita. */
ruNotifRequestUmum.unshift({ untuk: ROLE_OFFICER_LOJITA, tingkat: "High", tanggal: "01/10/2026", go: "rekap-premi-verifikasi",
  judul: "Rekap Perkiraan Premi JKK dan JKm Periode 15 Oktober 2026 Terbentuk",
  detail: "Rekap perkiraan iuran premi JKK dan JKm periode 15 Oktober 2026 sudah terbentuk dan dapat diverifikasi di halaman Verifikasi Rekap Premi JKK dan JKm." });
renderTopNotif();

/* ===========================================================================
   REKAP MOVEMENT — 8 sub laporan (layar "rm-…")
   ---------------------------------------------------------------------------
   Data dari RM (data.js). Filter berid "<layar>-f-<nama>"; hasil dirender ke
   "<layar>-metrics / -head / -body / -note / -pagination". Enam layar berisi
   daftar nominatif per peserta (berhalaman); dua layar (KPPN, Satuan Kerja)
   berisi rekap saldo yang dihitung dari mutasi + saldo awal + baru/berhenti.
   =========================================================================== */
const rmAngka = n => Number(n).toLocaleString("id-ID");
const rmTgl = s => s.split("-").reverse().join("/");
const rmPeriodeLabel = p => `${RM_BULAN[+p.slice(5) - 1]} ${p.slice(0, 4)}`;
const rmHalaman = {};
const rmUnik = (rows, f) => new Set(rows.map(f)).size;
const rmHitung = (rows, f) => rows.filter(f).length;

const RM_LAYAR = {
  "rm-gaji": { matriks: "perubahan", data: () => RM_GAJI_MATRIKS, nama: "Gaji Pokok", objek: "gaji pokok", kosongKet: "peserta tanpa gaji pokok" },
  "rm-pangkat": { matriks: "perubahan", data: () => RM_PANGKAT_MATRIKS, nama: "Pangkat", objek: "pangkat", kosongKet: "peserta tanpa data pangkat" },
  "rm-mkg": { matriks: "perubahan", data: () => RM_MKG_MATRIKS, nama: "MKG", objek: "MKG", kosongKet: "peserta tanpa data MKG" },
  "rm-status-kawin": {
    sumber: () => RM.statusKawin, jenis: r => `${r.lama} → ${r.baru}`,
    jenisOpsi: ["Belum Kawin → Kawin", "Kawin → Cerai Hidup", "Kawin → Cerai Mati", "Cerai Hidup → Kawin", "Cerai Mati → Kawin"],
    head: ["NO", "NRP/NIP", "NAMA", "UNOR", "SATUAN KERJA", "STATUS LAMA", "STATUS BARU", "TANGGAL PERISTIWA", "ALASAN", "DOKUMEN"], angka: [],
    baris: r => [r.nrp, r.nama, r.unor, r.satker, r.lama, r.baru, rmTgl(r.tanggal), r.alasan, r.dokumen],
    metrics: rows => [
      ["Total Perubahan Status", rmAngka(rows.length) + " peserta"],
      ["Menikah", rmAngka(rmHitung(rows, r => r.baru === "Kawin"))],
      ["Cerai Hidup", rmAngka(rmHitung(rows, r => r.baru === "Cerai Hidup"))],
      ["Cerai Mati", rmAngka(rmHitung(rows, r => r.baru === "Cerai Mati"))]]
  },
  "rm-anak": {
    sumber: () => RM.anak, jenis: r => r.jenis,
    jenisOpsi: ["Kelahiran Anak", "Adopsi / Pengesahan Anak", "Usia Melewati Batas (21 Tahun)", "Usia Melewati Batas (25 Tahun, Kuliah)", "Anak Menikah", "Anak Bekerja", "Anak Meninggal Dunia"],
    head: ["NO", "NRP/NIP", "NAMA", "UNOR", "SATUAN KERJA", "JUMLAH ANAK LAMA", "JUMLAH ANAK BARU", "NAMA ANAK", "TANGGAL PERISTIWA", "JENIS"], angka: [5, 6],
    baris: r => [r.nrp, r.nama, r.unor, r.satker, r.lama, r.baru, r.namaAnak, rmTgl(r.tanggal), r.jenis],
    metrics: rows => [
      ["Total Perubahan", rmAngka(rows.length) + " peserta"],
      ["Penambahan Anak", rmAngka(rmHitung(rows, r => r.baru > r.lama))],
      ["Pengurangan Anak", rmAngka(rmHitung(rows, r => r.baru < r.lama))],
      ["Selisih Bersih", rows.reduce((a, r) => a + r.baru - r.lama, 0).toLocaleString("id-ID")]]
  },
  "rm-peserta-kppn": { matriks: "kppn" },
  "rm-kppn": {
    rekap: true, kunci: "Kppn", daftar: () => RM_KPPN.slice(), mutasi: () => RM.mutasiKppn, label: "KPPN"
  },
  "rm-satker": {
    rekap: true, kunci: "Satker", daftar: scr => RM_SATKER.filter(s => !lapNilai(scr, "unor") || s[1] === lapNilai(scr, "unor")).map(s => s[0]),
    mutasi: () => RM.mutasiSatker, label: "SATUAN KERJA", kolomExtra: s => RM_SATKER.find(x => x[0] === s)[1]
  }
};

/* Isi dropdown & nilai awal filter: periode = Januari s.d. bulan terakhir (Oktober 2026). */
$$("select[data-rm-periode]").forEach(sel => {
  sel.innerHTML = RM_PERIODE.map(p => `<option value="${p}">${esc(rmPeriodeLabel(p))}</option>`).join("");
});
$$("select[data-rm-unor]").forEach(sel => {
  sel.innerHTML = `<option value="">Semua Unit Organisasi</option>` + RM_UNOR.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join("");
});
Object.entries(RM_LAYAR).forEach(([scr, c]) => {
  const sel = $(`#${scr}-f-jenis`);
  if (sel) sel.innerHTML = `<option value="">Semua</option>` + c.jenisOpsi.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
});

function rmNilaiAwal(scr) {
  $$(`[id^="${scr}-f-"]`).forEach(el => { if (el.tagName === "SELECT") el.selectedIndex = 0; else el.value = ""; });
  const s = $(`#${scr}-f-sampai`); if (s) s.selectedIndex = s.options.length - 1;
}

/* Matriks perubahan (Gaji Pokok, Pangkat): per UNOR × status personil, lima baris (Total, Naik, Turun, Berubah, Kosong) × bulan Jan–Des. */
function rmRenderPerubahan(scr, c) {
  const unor = lapNilai(scr, "unor"), st = lapNilai(scr, "stpers"), tahun = lapNilai(scr, "tahun");
  const grup = c.data().filter(g => (!unor || g.unor === unor) && (!st || g.stpers === st));
  const bulan = RM_BULAN.map(b => b.slice(0, 3).toUpperCase());
  const akhir = RM_PERIODE.length - 1;
  const sel = (g, f, i) => f === "berubah" ? g.naik[i] + g.turun[i] : g[f][i];
  const jml = (f, i) => grup.reduce((a, g) => a + sel(g, f, i), 0);
  const BARIS = [["total", "Total", ""], ["naik", "Naik", "tr-naik"], ["turun", "Turun", "tr-turun"], ["berubah", "Berubah", ""], ["kosong", "Kosong", "tr-kosong"]];
  const angka = v => (v ? rmAngka(v) : "-");

  $(`#${scr}-judul`).textContent = `Rekap Movement ${c.nama} — ${tahun}`;
  $(`#${scr}-metrics`).innerHTML = [
    ["Total Peserta Okt", rmAngka(jml("total", akhir))],
    [`${c.nama} Naik Jan–Sep`, rmAngka(RM_PERIODE.slice(0, akhir).reduce((a, _, i) => a + jml("naik", i), 0))],
    [`${c.nama} Turun Jan–Sep`, rmAngka(RM_PERIODE.slice(0, akhir).reduce((a, _, i) => a + jml("turun", i), 0))],
    [`${c.nama} Kosong Okt`, rmAngka(jml("kosong", akhir))]
  ].map(([l, v]) => `
    <div class="metric">
      <div class="metric-lbl">${esc(l)}</div>
      <div class="metric-val">${esc(v)}</div>
    </div>`).join("");
  $(`#${scr}-head`).innerHTML = `<tr><th>UNOR</th><th>ST PERS</th><th>PERUBAHAN</th>${bulan.map(b => `<th>${b}</th>`).join("")}</tr>`;
  $(`#${scr}-body`).innerHTML = grup.length ? grup.map((g, gi) => {
    const barisUnor = grup.filter(x => x.unor === g.unor).length * BARIS.length;
    const pertama = gi === 0 || grup[gi - 1].unor !== g.unor;
    return BARIS.map(([f, label, kelas], bi) => `<tr${kelas ? ` class="${kelas}"` : ""}>`
      + (bi === 0 && pertama ? `<td rowspan="${barisUnor}" class="t-strong" style="text-align:center;background:var(--surface)">${esc(g.unor)}</td>` : "")
      + (bi === 0 ? `<td rowspan="${BARIS.length}" class="t-strong" style="text-align:center;background:var(--surface)">${esc(g.stpers)}</td>` : "")
      + `<td class="t-strong" style="text-align:right">${label}</td>`
      + bulan.map((_, i) => `<td style="text-align:right">${i > akhir ? "-" : (i === 0 && f !== "total" && f !== "kosong") || (i === akhir && (f === "naik" || f === "turun" || f === "berubah")) ? "-" : angka(sel(g, f, i))}</td>`).join("")
      + `</tr>`).join("");
  }).join("") : `<tr><td colspan="${3 + bulan.length}"><div class="empty"><h4>Tidak ada data</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`;
  $(`#${scr}-note`).textContent = `${grup.length} kelompok ditampilkan · Berubah = Naik + Turun · Kosong = ${c.kosongKet} · Okt belum selesai, naik/turun ditampilkan "-"`;
}

/* Matriks jumlah peserta per KPPN (baris) × bulan Jan–Des (kolom), baris TOTAL di bawah. */
function rmRenderMatriks(scr) {
  const q = lapNilai(scr, "cari").trim().toLowerCase(), tahun = lapNilai(scr, "tahun");
  const rows = RM_KPPN_PESERTA.filter(r => !q || r[0].includes(q) || r[1].toLowerCase().includes(q));
  const bulan = RM_BULAN.map(b => b.slice(0, 3).toUpperCase());
  const nilai = (r, i) => r[2][i];
  const total = i => rows.reduce((a, r) => a + nilai(r, i), 0);
  const tdAngka = v => `<td style="text-align:right">${v === undefined ? "-" : rmAngka(v)}</td>`;
  const terisi = RM_PERIODE.length, akhir = terisi - 1;
  const selisih = rows.length ? total(akhir) - total(0) : 0;

  $(`#${scr}-judul`).textContent = `Rekap Movement Peserta Per KPPN — ${tahun}`;
  $(`#${scr}-metrics`).innerHTML = [
    ["Jumlah KPPN", rmAngka(rows.length)],
    [`Peserta ${bulan[0]}`, rmAngka(rows.length ? total(0) : 0)],
    [`Peserta ${bulan[akhir]}`, rmAngka(rows.length ? total(akhir) : 0)],
    ["Perubahan Jan–Okt", (selisih < 0 ? "−" : "+") + rmAngka(Math.abs(selisih))]
  ].map(([l, v]) => `
    <div class="metric">
      <div class="metric-lbl">${esc(l)}</div>
      <div class="metric-val">${esc(v)}</div>
    </div>`).join("");
  $(`#${scr}-head`).innerHTML = `<tr><th>NO</th><th>KODE</th><th>KPPN</th>${bulan.map(b => `<th style="text-align:right">${b}</th>`).join("")}</tr>`;
  $(`#${scr}-body`).innerHTML = rows.length
    ? rows.map((r, n) => `<tr><td>${n + 1}</td><td class="t-strong">${esc(r[0])}</td><td class="t-strong">${esc(r[1])}</td>${bulan.map((_, i) => tdAngka(nilai(r, i))).join("")}</tr>`).join("")
      + `<tr class="tr-total"><td colspan="3" class="t-strong" style="text-align:center">TOTAL</td>${bulan.map((_, i) => `<td class="t-strong" style="text-align:right">${i < terisi ? rmAngka(total(i)) : 0}</td>`).join("")}</tr>`
    : `<tr><td colspan="${3 + bulan.length}"><div class="empty"><h4>Tidak ada data</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`;
  $(`#${scr}-note`).textContent = `${rows.length} KPPN ditampilkan · jumlah peserta per akhir bulan; bulan yang belum berjalan ditampilkan "-"`;
}

/* Rekap saldo per KPPN / Satuan Kerja. Saldo awal periode = saldo 1 Jan 2026
   + mutasi bersih dan peserta baru − berhenti pada bulan sebelum "Periode Dari". */
function rmRekap(scr, c) {
  const dari = lapNilai(scr, "dari"), sampai = lapNilai(scr, "sampai");
  const saldo = RM["saldo" + c.kunci], bb = RM["baruBerhenti" + c.kunci], mutasi = c.mutasi();
  const rows = c.daftar(scr).map(k => {
    let awal = saldo[k], masuk = 0, keluar = 0, baru = 0, berhenti = 0;
    RM_PERIODE.forEach(p => {
      const [b, h] = bb[k + "|" + p];
      const mi = mutasi.filter(m => m.periode === p && m.tujuan === k).length, mo = mutasi.filter(m => m.periode === p && m.asal === k).length;
      if (p < dari) awal += b - h + mi - mo;
      else if (p <= sampai) { baru += b; berhenti += h; masuk += mi; keluar += mo; }
    });
    return { k, awal, masuk, keluar, baru, berhenti, akhir: awal + masuk - keluar + baru - berhenti };
  });
  const jml = f => rows.reduce((a, r) => a + r[f], 0);
  return { rows, jml };
}

function rmRender(scr) {
  const c = RM_LAYAR[scr];
  if (c.matriks === "kppn") return rmRenderMatriks(scr);
  if (c.matriks === "perubahan") return rmRenderPerubahan(scr, c);
  const dari = lapNilai(scr, "dari"), sampai = lapNilai(scr, "sampai");
  const periode = dari === sampai ? rmPeriodeLabel(dari) : `${rmPeriodeLabel(dari)} s.d. ${rmPeriodeLabel(sampai)}`;
  const kosong = n => `<tr><td colspan="${n}"><div class="empty"><h4>Tidak ada data</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`;
  const metrics = items => {
    $(`#${scr}-metrics`).innerHTML = items.map(([l, v]) => `
    <div class="metric">
      <div class="metric-lbl">${esc(l)}</div>
      <div class="metric-val">${esc(v)}</div>
    </div>`).join("");
  };

  if (dari > sampai) {
    $(`#${scr}-head`).innerHTML = ""; $(`#${scr}-body`).innerHTML = kosong(5); metrics([]);
    $(`#${scr}-note`).textContent = "Periode Dari tidak boleh melebihi Periode Sampai.";
    $(`#${scr}-pagination`).innerHTML = "";
    toast("Periode Dari tidak boleh melebihi Periode Sampai.", "bad");
    return;
  }
  $(`#${scr}-judul`).textContent = `${$(`#s-${scr} .page-title`).textContent} — ${periode}`;

  /* ---- rekap saldo (KPPN, Satuan Kerja) ---- */
  if (c.rekap) {
    const { rows, jml } = rmRekap(scr, c);
    const extra = !!c.kolomExtra;
    const head = ["NO", c.label, ...(extra ? ["UNOR"] : []), "SALDO AWAL", "MUTASI MASUK", "MUTASI KELUAR", "PESERTA BARU", "BERHENTI", "SALDO AKHIR", "PERUBAHAN"];
    const aw = extra ? 3 : 2;
    const sel = (v, i, t) => `<td${i >= aw ? ' style="text-align:right"' : ""}${t ? ' class="t-strong"' : ""}>${v}</td>`;
    const perub = (a, b) => { const d = b - a; return `<span style="color:${d < 0 ? "var(--red-ink)" : "var(--green-ink)"};font-weight:700">${d < 0 ? "−" : "+"}${rmAngka(Math.abs(d))}</span>`; };
    metrics([["Saldo Awal", rmAngka(jml("awal"))], ["Mutasi Masuk", rmAngka(jml("masuk"))], ["Mutasi Keluar", rmAngka(jml("keluar"))], ["Saldo Akhir", rmAngka(jml("akhir"))]]);
    $(`#${scr}-head`).innerHTML = `<tr>${head.map((h, i) => `<th${i >= aw ? ' style="text-align:right"' : ""}>${h}</th>`).join("")}</tr>`;
    $(`#${scr}-body`).innerHTML = rows.length
      ? rows.map((r, n) => `<tr>${[n + 1, esc(r.k), ...(extra ? [esc(c.kolomExtra(r.k))] : []), rmAngka(r.awal), rmAngka(r.masuk), rmAngka(r.keluar), rmAngka(r.baru), rmAngka(r.berhenti), rmAngka(r.akhir), perub(r.awal, r.akhir)]
        .map((v, i) => sel(v, i, i === aw + 5)).join("")}</tr>`).join("")
        + `<tr>${["", "JUMLAH", ...(extra ? [""] : []), rmAngka(jml("awal")), rmAngka(jml("masuk")), rmAngka(jml("keluar")), rmAngka(jml("baru")), rmAngka(jml("berhenti")), rmAngka(jml("akhir")), perub(jml("awal"), jml("akhir"))]
          .map((v, i) => sel(v, i, true)).join("")}</tr>`
      : kosong(head.length);
    $(`#${scr}-note`).textContent = `${rows.length} baris ditampilkan · Saldo Akhir = Saldo Awal + Mutasi Masuk − Mutasi Keluar + Peserta Baru − Berhenti`;
    $(`#${scr}-pagination`).innerHTML = "";
    return;
  }

  /* ---- daftar nominatif per peserta ---- */
  const unor = lapNilai(scr, "unor"), jenis = lapNilai(scr, "jenis"), q = lapNilai(scr, "cari").trim().toLowerCase();
  const rows = c.sumber().filter(r => r.periode >= dari && r.periode <= sampai
    && (!unor || r.unor === unor)
    && (!jenis || [].concat(c.jenis(r)).includes(jenis))
    && (!q || r.nrp.includes(q) || r.nama.toLowerCase().includes(q)));
  const ukuran = Number($(`#${scr}-page-size`).value) || 20;
  const totalHal = Math.max(1, Math.ceil(rows.length / ukuran));
  const hal = Math.min(rmHalaman[scr] || 1, totalHal);
  rmHalaman[scr] = hal;
  const awal = (hal - 1) * ukuran;

  metrics(c.metrics(rows));
  $(`#${scr}-head`).innerHTML = `<tr>${c.head.map((h, i) => `<th${c.angka.includes(i) ? ' style="text-align:right"' : ""}>${esc(h)}</th>`).join("")}</tr>`;
  $(`#${scr}-body`).innerHTML = rows.length
    ? rows.slice(awal, awal + ukuran).map((r, n) => `<tr><td>${awal + n + 1}</td>${c.baris(r).map((v, i) =>
        `<td${c.angka.includes(i + 1) ? ' style="text-align:right"' : ""}>${v && v.html ? v.html : esc(v)}</td>`).join("")}</tr>`).join("")
    : kosong(c.head.length);
  $(`#${scr}-note`).textContent = `Menampilkan ${rows.length ? awal + 1 : 0} sampai ${Math.min(awal + ukuran, rows.length)} dari ${rmAngka(rows.length)} perubahan`;

  const pag = $(`#${scr}-pagination`);
  if (totalHal < 2) { pag.innerHTML = ""; return; }
  const tombol = (p, label, mati) => `<button class="btn ${p === hal && !mati ? "btn-primary" : "btn-ghost"} btn-sm" style="min-width:30px;padding:0" ${mati ? "disabled" : `data-rm-page="${p}"`}>${label}</button>`;
  let html = tombol(hal - 1, "‹", hal === 1);
  for (let p = 1; p <= totalHal; p++) {
    if (p === 1 || p === totalHal || Math.abs(p - hal) <= 1) html += tombol(p, p);
    else if (Math.abs(p - hal) === 2) html += `<span style="padding:0 4px;color:var(--faint)">…</span>`;
  }
  pag.innerHTML = html + tombol(hal + 1, "›", hal === totalHal);
}

document.addEventListener("click", e => {
  const cari = e.target.closest("[data-rm-cari]");
  if (cari) { rmHalaman[cari.dataset.rmCari] = 1; rmRender(cari.dataset.rmCari); return; }
  const reset = e.target.closest("[data-rm-reset]");
  if (reset) { rmNilaiAwal(reset.dataset.rmReset); rmHalaman[reset.dataset.rmReset] = 1; rmRender(reset.dataset.rmReset); return; }
  const exp = e.target.closest("[data-rm-export]");
  if (exp) { toast(`${$(`#${exp.dataset.rmExport}-judul`).textContent} diunduh sebagai Excel.`, "ok"); return; }
  const pdf = e.target.closest("[data-rm-pdf]");
  if (pdf) { toast(`${$(`#${pdf.dataset.rmPdf}-judul`).textContent} diunduh sebagai PDF.`, "ok"); return; }
  const hal = e.target.closest("[data-rm-page]");
  if (hal) { const scr = $(".screen.active").id.slice(2); rmHalaman[scr] = Number(hal.dataset.rmPage); rmRender(scr); }
});
Object.keys(RM_LAYAR).forEach(scr => {
  rmNilaiAwal(scr);
  const ps = $(`#${scr}-page-size`);
  if (ps) ps.onchange = () => { rmHalaman[scr] = 1; rmRender(scr); };
  $(`#s-${scr}`).addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.tagName === "INPUT") { rmHalaman[scr] = 1; rmRender(scr); }
  });
});

/* ===========================================================================
   IURAN PREMI — 5 sub modul (layar "ip-…")
   ---------------------------------------------------------------------------
   ip-daftar  Daftar Iuran Premi             (per peserta; Detail = riwayat iuran)
   ip-hitung  Perhitungan Iuran Premi        (otomatis; Generate Ulang)
   ip-ba      BA Rekonsiliasi                (unggah; per jenis iuran)
   ip-tht     Daftar BNBA Premi THT dan AIP  (unggah; Detail = data per peserta)
   ip-skp     SKP PFK                        (unggah; Detail = data per satker)
   Premi dihitung dari rpBaris() (rekap premi di atas) — hanya peserta aktif.
   =========================================================================== */
const ipPeriodeKey = (t, b) => `${t}-${b}`;
const ipLabel = (t, b) => `${BULAN_ID[b - 1]} ${t}`;
const ipRp = n => "Rp " + lapAngka(n);
const ipAgg = (t, b) => rpAgg(rpBaris(t, b));
const ipKanan = 'style="text-align:right"';

/* Salinan berkas yang dapat diubah (data hanya di memori). */
const ipData = {
  ba:  IURAN_PREMI_BA.map(r => ({ ...r })),
  tht: IURAN_PREMI_THT.map(r => ({ ...r })),
  skp: IURAN_PREMI_SKP.map(r => ({ ...r }))
};
const ipHitungState = {};
IURAN_PREMI_PERIODE.forEach(([t, b]) => { ipHitungState[ipPeriodeKey(t, b)] = { versi: 1, waktu: `01/${rpPad(b)}/${t} 00.05` }; });

/* ------------------------------------------------------------- filter bersama */
function ipIsiFilter(p) {
  $(`#ip-${p}-f-tahun`).innerHTML = `<option value="">Semua Tahun</option>` + IURAN_PREMI_TAHUN.map(t => `<option>${t}</option>`).join("");
  $(`#ip-${p}-f-bulan`).innerHTML = `<option value="">Semua Bulan</option>` + BULAN_ID.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");
  const no = $(`#ip-${p}-f-nomor`);
  if (no) no.value = "";
  const jn = $(`#ip-${p}-f-jenis`);   /* hanya BA Rekonsiliasi */
  if (jn) jn.innerHTML = `<option value="">Semua Jenis</option>` + ipOpsiJenis();
}
const ipTriwulan = b => Math.ceil(b / 3);
const ipNamaTriwulan = q => `Triwulan ${["I", "II", "III", "IV"][q - 1]}`;
function ipFilter(p, rows) {
  const t = $(`#ip-${p}-f-tahun`).value, b = $(`#ip-${p}-f-bulan`).value;
  const no = $(`#ip-${p}-f-nomor`), cari = no ? no.value.trim().toLowerCase() : "";   /* hanya BA Rekonsiliasi */
  const jn = $(`#ip-${p}-f-jenis`), jenis = jn ? jn.value : "";
  return rows.filter(r => (!t || r.tahun === +t) && (!b || r.bulan === +b)
    &&(!jenis || r.jenis === jenis) && (!cari || r.nomorBa.toLowerCase().includes(cari)));
}
const ipOpsiJenis = () => IP_TAB.map(x => `<option value="${x.k}">${x.tab}</option>`).join("");
const ipJenisLabel = k => IP_TAB.find(x => x.k === k).tab;
const ipKosong = (kolom, teks) => `<tr><td colspan="${kolom}"><div class="empty"><h4>${teks || "Tidak ada data"}</h4><p>Ubah filter lalu tampilkan kembali.</p></div></td></tr>`;
const ipPeriodeRows = () => IURAN_PREMI_PERIODE.map(([tahun, bulan]) => ({ tahun, bulan }));
const ipUrut = rows => rows.sort((a, b) => b.tahun - a.tahun || b.bulan - a.bulan || (a.jenis || "").localeCompare(b.jenis || ""));
/* Satu berkas per periode; khusus BA Rekonsiliasi per periode dan jenis iuran. */
const ipKunci = (t, b, jenis) => `${ipPeriodeKey(t, b)}-${jenis || ""}`;

/* ------------------------------------------------------------- 1. Daftar Iuran Premi */
const ipPager = { hal: 1, per: 10 };
const IP_TAB = [
  { k: "jkk", tab: "JKK" },
  { k: "jkm", tab: "JKm" }
];
/* Riwayat iuran satu peserta, satu baris per periode (terbaru di atas). */
function ipRiwayat(p) {
  const T = IURAN_PREMI_TARIF_THT_AIP, persen = (n, per10rb) => Math.round(n * per10rb / 10000);
  return IURAN_PREMI_PERIODE.map(([tahun, bulan]) => {
    let { pangkat, gapok } = p;
    p.ubah.filter(u => u.bulan <= bulan).forEach(u => { pangkat = u.pangkat || pangkat; gapok = u.gapok || gapok; });
    const mkg = p.mkg + (tahun - 2026) * 12 + bulan - 1;
    const tIstri = p.istri ? persen(gapok, 1000) : 0, tAnak = persen(gapok, 200 * Math.min(p.anak, 2));
    const gross = gapok + tIstri + tAnak;
    return { p, tahun, bulan, pangkat, mkg: `${Math.floor(mkg / 12)} th ${mkg % 12} bl`, gapok, tIstri, tAnak,
      jkk: persen(gapok, REKAP_PREMI_TARIF.jkk), jkm: persen(gapok, REKAP_PREMI_TARIF.jkm),
      tht: persen(gross, T.tht), aip: persen(gross, T.aip) };
  });
}
const ipTgl = iso => iso.split("-").reverse().join("/");
const ipAngkaSel = r => ["gapok", "tIstri", "tAnak", "jkk", "jkm", "tht", "aip"]
  .map(k => `<td ${ipKanan}>${lapAngka(r[k])}</td>`).join("");

function ipDaftarView(view) {
  $("#ip-daftar-list-view").style.display   = view === "list" ? "" : "none";
  $("#ip-daftar-detail-view").style.display = view === "detail" ? "" : "none";
  const awal = `<span>Beranda</span><span>›</span><span>Kepesertaan</span><span>›</span><span>Iuran Premi</span><span>›</span>`;
  $("#ip-daftar-crumb").innerHTML = view === "detail"
    ? `${awal}<span>Daftar Iuran Premi</span><span>›</span><b>Detail</b>`
    : `${awal}<b>Daftar Iuran Premi</b>`;
  window.scrollTo({ top: 0, behavior: "instant" });
}
/* Filter bergaya "Daftar Peserta": tiap baris = { f: kunci filter, v: nilai }.
   Semua baris digabung dengan DAN. Baris berpilihan (opsi) dicocokkan persis,
   sisanya dicari sebagian teks. */
const IP_KRITERIA = [
  { k: "nama",    label: "Nama Peserta", ambil: r => r.p.nama },
  { k: "nik",     label: "NIK",          ambil: r => r.p.nik },
  { k: "nrp",     label: "NIP_NRP",      ambil: r => r.p.nrp },
  { k: "unor",    label: "UNOR",         ambil: r => r.p.unor, opsi: () => [...new Set(IURAN_PREMI_PESERTA.map(p => p.unor))].map(u => [u, u]) },
  { k: "satker",  label: "Satuan Kerja", ambil: r => r.p.satker },
  { k: "pangkat", label: "Pangkat",      ambil: r => r.pangkat },
  { k: "periode", label: "Periode",      ambil: r => ipTriwulan(r.bulan), opsi: () => [1, 2, 3, 4].map(q => [q, ipNamaTriwulan(q)]) },
  { k: "bulan",   label: "Bulan",        ambil: r => r.bulan, opsi: () => BULAN_ID.map((n, i) => [i + 1, n]) },
  { k: "tahun",   label: "Tahun",        ambil: r => r.tahun, opsi: () => IURAN_PREMI_TAHUN.map(t => [t, t]) }
];
const ipKriteriaAwal = () => [{ f: "nama", v: "" }];
const ipKriteriaDef = k => IP_KRITERIA.find(x => x.k === k);
let ipKriteria = ipKriteriaAwal();   /* isian di layar */
let ipTerapan = ipKriteriaAwal();    /* yang dipakai tabel; berubah saat Cari */

function ipRenderKriteria() {
  $("#ip-daftar-kriteria").innerHTML = ipKriteria.map((k, i) => {
    const d = ipKriteriaDef(k.f);
    const isian = d.opsi
      ? `<select class="inp" data-ip-k-v="${i}" aria-label="${d.label}" style="flex:1;width:auto"><option value="">Semua ${d.label}</option>${
          d.opsi().map(([v, l]) => `<option value="${esc(String(v))}"${String(v) === k.v ? " selected" : ""}>${esc(String(l))}</option>`).join("")}</select>`
      : `<div class="search-box" style="max-width:none"><span>⌕</span><input data-ip-k-v="${i}" aria-label="${d.label}" value="${esc(k.v)}" placeholder="Cari ${d.label}..."></div>`;
    return `<div class="filter-row">
      <select class="inp" data-ip-k-f="${i}" aria-label="Jenis filter" style="width:220px">${IP_KRITERIA.map(x => `<option value="${x.k}"${x.k === k.f ? " selected" : ""}>${x.label}</option>`).join("")}</select>
      ${isian}
      <button class="btn btn-ghost btn-sm" data-ip-k-hapus="${i}" title="Hapus filter"${ipKriteria.length === 1 ? " disabled" : ""}>×</button>
    </div>`;
  }).join("");
  $("#ip-daftar-tambah").disabled = ipKriteria.length >= IP_KRITERIA.length;
}
function ipBacaKriteria() {
  $$("[data-ip-k-v]").forEach(el => { ipKriteria[+el.dataset.ipKV].v = el.value.trim(); });
}
function ipCari() {
  ipBacaKriteria();
  ipTerapan = ipKriteria.map(k => ({ ...k }));
  ipPager.hal = 1;
  ipRenderDaftar();
}
const ipCocok = r => ipTerapan.every(k => {
  if (!k.v) return true;
  const d = ipKriteriaDef(k.f), nilai = String(d.ambil(r));
  return d.opsi ? nilai === k.v : nilai.toLowerCase().includes(k.v.toLowerCase());
});

function ipRenderDaftar() {
  const semua = IURAN_PREMI_PESERTA.flatMap(ipRiwayat).sort((a, b) => b.tahun - a.tahun || b.bulan - a.bulan || a.p.id - b.p.id);
  const pg = pagerPotong(semua.filter(ipCocok), ipPager);
  $("#ip-daftar-body").innerHTML = pg.hal.length ? pg.hal.map(r => `<tr>
      <td class="stick-l"><button class="btn btn-info btn-sm" data-ip-detail="${r.p.id}">Detail</button></td>
      <td>${r.tahun}</td><td>${BULAN_ID[r.bulan - 1]}</td><td class="t-strong">${esc(r.p.nama)}</td>
      <td>${esc(r.p.nik)}</td><td>${esc(r.p.unor)}</td><td>${esc(r.p.nrp)}</td><td>${esc(r.p.satker)}</td>
      <td>${ipTgl(r.p.tglLahir)}</td><td>${esc(r.pangkat)}</td><td>${r.mkg}</td>${ipAngkaSel(r)}</tr>`).join("") : ipKosong(18);
  $("#ip-daftar-note").innerHTML = pagerNote(pg, "baris", "");
  $("#ip-daftar-pager").innerHTML = pagerHtml(ipPager, pg, "data-ip-hal");
}
function ipRenderDetail(id) {
  const p = IURAN_PREMI_PESERTA.find(x => x.id === id), rows = ipRiwayat(p);
  $("#ip-daftar-d-head").innerHTML = `
    <h3 class="card-title">Data Peserta</h3>
    <div class="grid3">${[["Nama Peserta", p.nama], ["NIK", p.nik], ["NIP_NRP", p.nrp], ["UNOR", p.unor], ["Satuan Kerja", p.satker], ["Tgl Lahir", ipTgl(p.tglLahir)], ["Pangkat", rows[0].pangkat]]
      .map(([l, v]) => `<div style="margin-bottom:12px"><div class="metric-lbl">${esc(l)}</div><div class="t-strong">${esc(v)}</div></div>`).join("")}</div>`;
  $("#ip-daftar-riwayat-body").innerHTML = rows.map(r => `<tr>
      <td>${r.tahun}</td><td class="t-strong">${BULAN_ID[r.bulan - 1]}</td><td>${esc(r.pangkat)}</td><td>${r.mkg}</td>${ipAngkaSel(r)}</tr>`).join("");
  $("#ip-daftar-riwayat-note").textContent = `${rows.length} bulan ditampilkan`;
}

/* ------------------------------------------------------------- 2. Perhitungan */
function ipRenderHitung() {
  const rows = ipFilter("hitung", ipPeriodeRows());
  $("#ip-hitung-body").innerHTML = rows.length ? rows.map(r => {
    const st = ipHitungState[ipPeriodeKey(r.tahun, r.bulan)];
    return `<tr>
      <td><button class="btn btn-ghost btn-sm" data-ip-generate="${r.tahun}-${r.bulan}">↻ Generate Ulang</button></td>
      <td>${r.tahun}</td><td class="t-strong">${BULAN_ID[r.bulan - 1]}</td>
      <td>${esc(st.waktu)}</td></tr>`;
  }).join("") : ipKosong(4);
  $("#ip-hitung-note").textContent = `${rows.length} periode ditampilkan`;
}
/* Hasil tiap tahap disimulasikan dari jumlah peserta aktif periode itu. */
function ipHasilGenerate(t, b) {
  const a = ipAgg(t, b), n = a.peserta, per = f => lapAngka(Math.round(n * f));
  return [
    ["Peserta aktif YANDU NextGen", `${lapAngka(n)} peserta dihitung; ${per(0.031)} peserta berstatus non-aktif (pensiun, BUP, alih status, tewas, gugur, PTDH, hilang, PDH, mengundurkan diri, meninggal aktif, desersi) dikeluarkan.`, "ok"],
    ["Validasi NIK — API Dukcapil", `${per(0.0012)} NIK tidak ditemukan atau tidak sesuai; perlu pemutakhiran data.`, "warn"],
    ["Validasi status perkawinan — API Kemenag", `${per(0.0004)} peserta berbeda dengan data Kemenag; perlu pemutakhiran data.`, "warn"],
    ["Pencocokan gaji pokok — API Kemenkeu", `${per(0.0021)} peserta selisih gaji pokok dengan data Kemenkeu.`, "warn"],
    ["Perhitungan premi", `JKK ${ipRp(a.jkk)} dan JKm ${ipRp(a.jkm)} dari total gaji pokok ${ipRp(a.gapok)}.`, "ok"]
  ];
}
function ipGenerate(t, b) {
  const st = ipHitungState[ipPeriodeKey(t, b)];
  st.versi++; st.waktu = rpWaktu();
  ipRenderHitung();
  $("#modal-title").textContent = "Hasil Generate Ulang";
  $("#modal-sub").textContent = `${ipLabel(t, b)} · versi v${st.versi}`;
  $("#modal-ico").style.display = "";
  $("#modal-ico").textContent = "✓";
  $("#modal-body").innerHTML = `
    <div class="tbl-wrap"><table>
      <thead><tr><th>Tahap</th><th>Hasil</th></tr></thead>
      <tbody>${ipHasilGenerate(t, b).map(([n, h, tone]) => `<tr><td class="t-strong">${esc(n)}</td><td><span class="pill pill-${tone}" style="margin-right:6px">${tone === "ok" ? "Selesai" : "Perlu Tindak Lanjut"}</span>${esc(h)}</td></tr>`).join("")}</tbody>
    </table></div>
    <div class="hint" style="margin:10px 0 14px"><span>ⓘ</span> Data yang belum sesuai diperbaiki lewat Peremajaan Data, lalu Generate Ulang kembali.</div>
    <div class="form-actions" style="justify-content:flex-end"><button class="btn btn-primary" id="ip-hasil-tutup">Tutup</button></div>`;
  openModal();
  $("#ip-hasil-tutup").onclick = closeModal;
}

/* ------------------------------------------------------------- 3-5. Daftar unggahan */
function ipUnduhBtn(berkas) { return `<button class="btn btn-info btn-sm" data-ip-unduh="${esc(berkas)}">⤓ Unduh</button>`; }
function ipRenderBa() {
  const rows = ipFilter("ba", ipData.ba);
  $("#ip-ba-body").innerHTML = rows.length ? rows.map(r => `<tr>
      <td class="t-strong">${ipJenisLabel(r.jenis)}</td><td>${BULAN_ID[r.bulan - 1]}</td><td>${r.tahun}</td><td>${esc(r.nomorBa)}</td>
      <td>${ipUnduhBtn(r.berkas)}</td></tr>`).join("")
    : ipKosong(5, "Belum ada BA Rekonsiliasi");
  $("#ip-ba-note").textContent = `${rows.length} BA Rekonsiliasi ditampilkan`;
}
function ipRenderSkp() {
  const rows = ipFilter("skp", ipData.skp);
  $("#ip-skp-body").innerHTML = rows.length ? rows.map(r => `<tr>
      <td><button class="btn btn-info btn-sm" data-ip-skp="${r.tahun}-${r.bulan}">Detail</button></td>
      <td>${r.tahun}</td><td class="t-strong">${BULAN_ID[r.bulan - 1]}</td>
      <td>${esc(r.berkas)}</td><td>${esc(r.diunggah)}</td></tr>`).join("")
    : ipKosong(5, "Belum ada berkas");
  $("#ip-skp-note").textContent = `${rows.length} periode ditampilkan`;
}
function ipSkpView(view) {
  ["list", "detail"].forEach(v => { $(`#ip-skp-${v}-view`).style.display = v === view ? "" : "none"; });
  const jalur = ["Beranda", "Kepesertaan", "Iuran Premi", "SKP PFK"];
  if (view === "detail") jalur.push("Detail");
  $("#ip-skp-crumb").innerHTML = jalur.map((n, i) => (i === jalur.length - 1 ? `<b>${n}</b>` : `<span>${n}</span>`)).join("<span>›</span>");
  window.scrollTo({ top: 0, behavior: "instant" });
}
/* Isi berkas tidak benar-benar dibaca: baris contoh dibentuk dari satker rekaan.
   Nilai negatif mengikuti berkas PFK dari DIGIT Kemenkeu. */
function ipBarisSkp(t, b) {
  const T = IURAN_PREMI_TARIF_THT_AIP, tgl = `01/${rpPad(b)}/${t}`;
  return IURAN_PREMI_SKP_SATKER.map((s, i) => {
    const dasar = s.dasar * (1000 + (b % 4) * 3) / 1000;
    const tht = -Math.round(dasar * T.tht / 10000), pensiun = -Math.round(dasar * T.aip / 10000);
    return { ...s, tgl, tht, pensiun, rupiah: tht + pensiun,
      ntpn: `99${s.kppn}${String(t).slice(2)}${rpPad(b)}${String(i + 1).padStart(6, "0")}`,
      kodeSkp: `SKP${t}${rpPad(b)}01` };
  });
}
function ipBukaSkpDetail(t, b) {
  const berkas = ipData.skp.find(r => r.tahun === t && r.bulan === b), rows = ipBarisSkp(t, b);
  const uang = n => `<td ${ipKanan}>${lapAngka(n)}</td>`;
  $("#ip-skp-d-sub").textContent = `${ipLabel(t, b)} · ${berkas.berkas}`;
  $("#ip-skp-isi-body").innerHTML = rows.map(r => `<tr>
      <td class="t-strong">${r.satker}</td><td>${r.kppn}</td><td>${r.tgl}</td><td>${r.tgl}</td><td>${r.npwp}</td><td>${r.ntpn}</td>
      <td>-</td><td>${r.akun}</td>${uang(r.rupiah)}<td>${r.satker}--${r.npwp}</td><td>-</td><td>${r.lokasi}</td><td>-</td>
      <td>${r.kodeSkp}</td><td>ASABRI</td>${uang(r.tht)}${uang(r.pensiun)}</tr>`).join("");
  $("#ip-skp-isi-note").textContent = `${rows.length} baris contoh ditampilkan`;
  ipSkpView("detail");
}
const ipRenderBerkasAtauBa = p => (p === "ba" ? ipRenderBa() : p === "tht" ? ipRenderBnba() : ipRenderSkp());

/* ------------------------------------------------------------- 4. Daftar BNBA Premi THT dan AIP
   Dua tampilan: daftar per bulan → Detail (data BNBA per peserta). */
const ipBerkasPeriode = (t, b) => ipData.tht.filter(r => r.tahun === t && r.bulan === b);

function ipBnbaView(view) {
  ["list", "detail"].forEach(v => { $(`#ip-tht-${v}-view`).style.display = v === view ? "" : "none"; });
  const jalur = ["Beranda", "Kepesertaan", "Iuran Premi", "Daftar BNBA Premi THT dan AIP"];
  if (view === "detail") jalur.push("Detail");
  $("#ip-tht-crumb").innerHTML = jalur.map((n, i) => (i === jalur.length - 1 ? `<b>${n}</b>` : `<span>${n}</span>`)).join("<span>›</span>");
  window.scrollTo({ top: 0, behavior: "instant" });
}
function ipRenderBnba() {
  /* satu baris per bulan yang sudah ada berkasnya, terbaru di atas */
  const bulan = ipData.tht.filter(r => ipBerkasPeriode(r.tahun, r.bulan)[0] === r);
  const rows = ipUrut(ipFilter("tht", bulan));
  $("#ip-tht-body").innerHTML = rows.length ? rows.map(r => `<tr>
      <td><button class="btn btn-info btn-sm" data-ip-bnba="${r.tahun}-${r.bulan}">Detail</button></td>
      <td class="t-strong">${BULAN_ID[r.bulan - 1]}</td><td>${r.tahun}</td></tr>`).join("") : ipKosong(3, "Belum ada berkas");
  $("#ip-tht-note").textContent = `${rows.length} bulan ditampilkan`;
}
/* Isi berkas tidak benar-benar dibaca: baris contoh dibentuk dari peserta rekaan.
   Berkas tanpa "unor" (unggahan baru) dianggap memuat semua UNOR. */
function ipBarisBnba(t, b) {
  const berkas = ipBerkasPeriode(t, b);
  return IURAN_PREMI_PESERTA.filter(p => berkas.some(f => !f.unor || f.unor.includes(p.unor))).flatMap(p => {
    const r = ipRiwayat(p).find(x => x.tahun === t && x.bulan === b);
    if (!r) return [];   /* periode di luar data contoh */
    const sipil = p.unor === "KEMHAN", polri = p.unor === "POLRI";
    const urut = `${t}${rpPad(b)}${String(p.id).padStart(9, "0")}`;
    return [{ ...r, kdGol: sipil ? "3C00" : "3B00", iwp: Math.round((r.gapok + r.tIstri + r.tAnak) * 0.08),
      status: sipil ? "PNS KEMHAN" : polri ? "Anggota POLRI" : "Prajurit TNI", sp2d: `SP2D${urut}`, ntpn: `NTPN${urut}` }];
  });
}
function ipBukaBnbaDetail(t, b) {
  const rows = ipBarisBnba(t, b);
  $("#ip-tht-d-sub").textContent = `${ipLabel(t, b)} · ${ipBerkasPeriode(t, b).length} berkas diunggah`;
  $("#ip-tht-isi-body").innerHTML = rows.length ? rows.map(r => `<tr>
      <td>${r.tahun}</td><td>${BULAN_ID[r.bulan - 1]}</td><td>${esc(r.p.nrp)}</td><td>${esc(r.p.satker)}</td>
      <td class="t-strong">${esc(r.p.nama)}</td><td>${ipTgl(r.p.tglLahir)}</td><td>${r.kdGol}</td>
      ${["gapok", "tIstri", "tAnak", "iwp"].map(k => `<td ${ipKanan}>${lapAngka(r[k])}</td>`).join("")}
      <td>${esc(r.status)}</td><td>${esc(r.p.unor)}</td><td>${r.sp2d}</td><td>${esc(r.p.nik)}</td><td>${r.ntpn}</td></tr>`).join("") : ipKosong(16, "Belum ada data BNBA");
  $("#ip-tht-isi-note").textContent = `${rows.length} baris contoh ditampilkan`;
  ipBnbaView("detail");
}

/* ------------------------------------------------------------- unggah (modal) */
const IP_UNGGAH = {
  ba:  { judul: "Unggah Rekonsiliasi",           berkas: "Kertas Kerja Asabri.xlsx", format: "Format .xlsx, maksimal 10 MB",
         susunan: () => "Berkas Kertas Kerja Asabri berisi lembar BAR dan lembar Perhitungan (Pencairan Iuran, Realisasi Kepesertaan, Selisih per UNOR)." },
  tht: { judul: "Unggah BNBA Premi THT dan AIP", berkas: "BNBA THT AIP.csv",         format: "Format .xlsx atau .csv (unduhan DIGIT Kemenkeu), maksimal 10 MB",
         susunan: () => `Susunan kolom: ${IURAN_PREMI_KOLOM_BNBA.join(", ")}.` },
  skp: { judul: "Unggah SKP PFK",                berkas: "datapfk-ASABRI.csv",       format: "Format .xlsx atau .csv (unduhan DIGIT Kemenkeu), maksimal 50 MB",
         susunan: () => `Susunan kolom: ${IURAN_PREMI_KOLOM_PFK.join(", ")}.` }
};
function ipBukaUnggah(p) {
  const c = IP_UNGGAH[p], terisi = new Set(ipData[p].map(r => ipKunci(r.tahun, r.bulan, r.jenis)));
  const adaPeriode = new Set(ipData[p].map(r => ipPeriodeKey(r.tahun, r.bulan)));
  const usul = ipPeriodeRows().find(r => !adaPeriode.has(ipPeriodeKey(r.tahun, r.bulan))) || ipPeriodeRows()[0];
  const jenisPilihan = () => (p === "ba" ? $("#ip-u-jenis").value : "");
  let file = false;
  $("#modal-title").textContent = c.judul;
  $("#modal-sub").textContent = "";
  $("#modal-ico").style.display = "none";
  $("#modal-body").innerHTML = `
    ${p === "ba" ? `<div class="field" style="margin-bottom:12px"><label class="fl" for="ip-u-jenis">Jenis Iuran Premi <span class="req">*</span></label>
      <select class="inp" id="ip-u-jenis"><option value="">Pilih jenis iuran premi</option>${ipOpsiJenis()}</select></div>` : ""}
    <div class="grid2" style="margin-bottom:12px">
      <div class="field"><label class="fl" for="ip-u-tahun">Tahun <span class="req">*</span></label>
        <select class="inp" id="ip-u-tahun">${IURAN_PREMI_TAHUN.map(t => `<option ${t === usul.tahun ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="field"><label class="fl" for="ip-u-bulan">Bulan <span class="req">*</span></label>
        <select class="inp" id="ip-u-bulan">${BULAN_ID.map((n, i) => `<option value="${i + 1}" ${i + 1 === usul.bulan ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    </div>
    ${p === "ba" ? `<div class="grid2" style="margin-bottom:12px">
      <div class="field"><label class="fl" for="ip-u-nomor">Nomor BA <span class="req">*</span></label><input class="inp" id="ip-u-nomor" placeholder="BA/REK/…/2026"></div>
      <div class="field"><label class="fl" for="ip-u-tgl">Tanggal BA <span class="req">*</span></label><input class="inp" type="date" id="ip-u-tgl"></div>
    </div>` : ""}
    <div class="dropzone" id="ip-u-drop" style="margin-bottom:6px">
      <div style="font-size:26px;color:var(--slate);margin-bottom:10px">☁⬆</div>
      <div style="font-weight:600;margin-bottom:4px" id="ip-u-file">Tarik file ke sini atau klik untuk memilih</div>
      <div class="hint" style="margin:0">${esc(c.format)}</div>
    </div>
    <div class="hint" style="margin:0 0 6px;overflow-wrap:anywhere">${esc(c.susunan())}</div>
    <div class="hint" id="ip-u-info" style="margin:0 0 14px"></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="ip-u-batal">Batal</button>
      <button class="btn btn-primary" id="ip-u-simpan">Simpan</button>
    </div>`;
  openModal();
  const info = () => {
    const t = +$("#ip-u-tahun").value, b = +$("#ip-u-bulan").value;
    const j = jenisPilihan(), nama = (j ? `${ipJenisLabel(j)} periode ` : "Periode ") + ipLabel(t, b);
    const akibat = p === "tht" ? `sudah berisi ${ipBerkasPeriode(t, b).length} berkas; berkas ini akan ditambahkan.` : "sudah ada; berkas lama akan diganti.";
    $("#ip-u-info").innerHTML = terisi.has(ipKunci(t, b, j)) ? `<span>⚠</span> ${esc(nama)} ${akibat}` : "";
  };
  $("#ip-u-tahun").onchange = $("#ip-u-bulan").onchange = info; info();
  if (p === "ba") $("#ip-u-jenis").onchange = info;
  $("#ip-u-drop").onclick = () => {
    file = true;
    $("#ip-u-drop").classList.add("has-file");
    $("#ip-u-file").textContent = c.berkas;
  };
  $("#ip-u-batal").onclick = closeModal;
  $("#ip-u-simpan").onclick = () => {
    const t = +$("#ip-u-tahun").value, b = +$("#ip-u-bulan").value, jenis = jenisPilihan();
    if (p === "ba" && !jenis) return toast("Pilih Jenis Iuran Premi.", "bad");
    if (!file) return toast("Pilih berkas yang akan diunggah.", "bad");
    const akhiran = `${jenis ? ` ${ipJenisLabel(jenis)}` : ""} ${t}-${rpPad(b)}`;
    const baru = { tahun: t, bulan: b, berkas: c.berkas.replace(/(\.\w+)$/, `${akhiran}$1`), diunggah: rpWaktu() };
    if (p === "ba") {
      baru.jenis = jenis;
      const nomor = $("#ip-u-nomor").value.trim(), tgl = $("#ip-u-tgl").value;
      if (!nomor || !tgl) return toast("Lengkapi Nomor BA dan Tanggal BA.", "bad");
      Object.assign(baru, { nomorBa: nomor, tglBa: tgl });
    }
    /* BNBA: satu periode boleh banyak berkas, jadi selalu ditambahkan. */
    const idx = p === "tht" ? -1 : ipData[p].findIndex(r => ipKunci(r.tahun, r.bulan, r.jenis) === ipKunci(t, b, jenis));
    if (p === "tht") {
      const ke = ipBerkasPeriode(t, b).length + 1;
      if (ke > 1) baru.berkas = baru.berkas.replace(/(\.\w+)$/, ` (${ke})$1`);
    }
    if (idx >= 0) ipData[p][idx] = baru; else ipData[p].push(baru);
    ipUrut(ipData[p]);
    closeModal();
    ipRenderBerkasAtauBa(p);
    toast(`${c.judul.replace("Unggah ", "")}${jenis ? ` ${ipJenisLabel(jenis)}` : ""} periode ${ipLabel(t, b)} ${idx >= 0 ? "diperbarui" : "tersimpan"}.`, "ok");
  };
}

/* ------------------------------------------------------------- pengikatan */
document.addEventListener("click", e => {
  const det = e.target.closest("[data-ip-detail]");
  if (det) { ipRenderDetail(+det.dataset.ipDetail); ipDaftarView("detail"); return; }
  const hal = e.target.closest("[data-ip-hal]");
  if (hal) { ipPager.hal = +hal.dataset.ipHal; ipRenderDaftar(); return; }
  const gen = e.target.closest("[data-ip-generate]");
  if (gen) {
    const [t, b] = gen.dataset.ipGenerate.split("-").map(Number);
    confirmModal(`Peserta aktif periode ${ipLabel(t, b)} akan ditarik ulang dari YANDU NextGen, divalidasi ke Dukcapil, Kemenag, dan Kemenkeu, lalu premi JKK dan JKm dihitung ulang. Lanjutkan?`,
      () => ipGenerate(t, b), { title: "Generate Ulang Perhitungan Iuran Premi", icon: "↻", okLabel: "Generate Ulang", okClass: "btn-primary" });
    return;
  }
  const bnba = e.target.closest("[data-ip-bnba]");
  if (bnba) { ipBukaBnbaDetail(...bnba.dataset.ipBnba.split("-").map(Number)); return; }
  const skp = e.target.closest("[data-ip-skp]");
  if (skp) { ipBukaSkpDetail(...skp.dataset.ipSkp.split("-").map(Number)); return; }
  const unduh = e.target.closest("[data-ip-unduh]");
  if (unduh) toast(`${unduh.dataset.ipUnduh} diunduh.`);
});
["hitung", "ba", "tht", "skp"].forEach(p => {
  ipIsiFilter(p);
  const render = { hitung: ipRenderHitung, ba: ipRenderBa, tht: ipRenderBnba, skp: ipRenderSkp }[p];
  $(`#ip-${p}-btn-cari`).onclick = render;
  $(`#ip-${p}-btn-reset`).onclick = () => { ipIsiFilter(p); render(); };
  render();
});
["ba", "tht", "skp"].forEach(p => { $(`#ip-${p}-btn-unggah`).onclick = () => ipBukaUnggah(p); });
pasangPer("ip-daftar-per", ipPager, ipRenderDaftar);
$("#ip-daftar-btn-kembali").onclick = () => ipDaftarView("list");
$("#ip-tht-btn-kembali").onclick = () => { ipRenderBnba(); ipBnbaView("list"); };
ipBnbaView("list");
$("#ip-skp-btn-kembali").onclick = () => ipSkpView("list");
ipSkpView("list");

/* Filter Daftar Iuran Premi */
$("#ip-daftar-tambah").onclick = () => {
  ipBacaKriteria();
  const belum = IP_KRITERIA.find(x => !ipKriteria.some(k => k.f === x.k));
  ipKriteria.push({ f: belum.k, v: "" });
  ipRenderKriteria();
};
$("#ip-daftar-btn-cari").onclick = ipCari;
$("#ip-daftar-btn-reset").onclick = () => { ipKriteria = ipKriteriaAwal(); ipRenderKriteria(); ipCari(); };
$("#ip-daftar-kriteria").addEventListener("click", e => {
  const hapus = e.target.closest("[data-ip-k-hapus]");
  if (!hapus) return;
  ipBacaKriteria();
  ipKriteria.splice(+hapus.dataset.ipKHapus, 1);
  ipRenderKriteria();
});
$("#ip-daftar-kriteria").addEventListener("change", e => {
  const jenis = e.target.closest("[data-ip-k-f]");
  if (!jenis) return;
  ipBacaKriteria();
  ipKriteria[+jenis.dataset.ipKF] = { f: jenis.value, v: "" };   /* ganti jenis → isian dikosongkan */
  ipRenderKriteria();
});
$("#ip-daftar-kriteria").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("input[data-ip-k-v]")) ipCari();
});
ipRenderKriteria();
ipRenderDaftar();
ipDaftarView("list");

/* ------------------------------------------------------------- unggah Perhitungan Iuran Premi */
const ipUnggahHitung = {};   /* "tahun-bulan" → berkas yang diunggah (hanya di memori) */
function ipBukaUnggahHitung() {
  let file = false;
  $("#modal-title").textContent = "Unggah Perhitungan Iuran Premi";
  $("#modal-sub").textContent = "";
  $("#modal-ico").style.display = "none";
  $("#modal-body").innerHTML = `
    <div class="grid2" style="margin-bottom:12px">
      <div class="field"><label class="fl" for="ip-uh-bulan">Bulan <span class="req">*</span></label>
        <select class="inp" id="ip-uh-bulan"><option value="">Pilih bulan</option>${BULAN_ID.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("")}</select></div>
      <div class="field"><label class="fl" for="ip-uh-tahun">Tahun <span class="req">*</span></label>
        <select class="inp" id="ip-uh-tahun"><option value="">Pilih tahun</option>${IURAN_PREMI_TAHUN.map(t => `<option>${t}</option>`).join("")}</select></div>
    </div>
    <div class="field" style="margin-bottom:6px"><label class="fl">Unggah File <span class="req">*</span></label>
      <div class="dropzone" id="ip-uh-drop">
        <div style="font-size:26px;color:var(--slate);margin-bottom:10px">☁⬆</div>
        <div style="font-weight:600;margin-bottom:4px" id="ip-uh-file">Tarik file ke sini atau klik untuk memilih</div>
        <div class="hint" style="margin:0">Format .xlsx atau .csv, maksimal 10 MB</div>
      </div></div>
    <div class="hint" id="ip-uh-info" style="margin:0 0 14px"></div>
    <div class="form-actions" style="justify-content:flex-end">
      <button class="btn btn-ghost" id="ip-uh-batal">Batal</button>
      <button class="btn btn-primary" id="ip-uh-submit">Submit</button>
    </div>`;
  openModal();
  const bulan = () => +$("#ip-uh-bulan").value, tahun = () => +$("#ip-uh-tahun").value;
  const kunci = () => ipPeriodeKey(tahun(), bulan());
  $("#ip-uh-bulan").onchange = $("#ip-uh-tahun").onchange = () => {
    $("#ip-uh-info").innerHTML = ipUnggahHitung[kunci()] ? `<span>⚠</span> ${esc(ipLabel(tahun(), bulan()))} sudah pernah diunggah; berkas lama akan diganti.` : "";
  };
  $("#ip-uh-drop").onclick = () => {
    file = true;
    $("#ip-uh-drop").classList.add("has-file");
    $("#ip-uh-file").textContent = "Perhitungan Iuran Premi.xlsx";
  };
  $("#ip-uh-batal").onclick = closeModal;
  $("#ip-uh-submit").onclick = () => {
    if (!bulan() || !tahun()) return toast("Pilih Bulan dan Tahun.", "bad");
    if (!file) return toast("Pilih berkas yang akan diunggah.", "bad");
    ipUnggahHitung[kunci()] = { berkas: "Perhitungan Iuran Premi.xlsx", diunggah: rpWaktu() };
    closeModal();
    toast(`Perhitungan Iuran Premi ${ipLabel(tahun(), bulan())} berhasil diunggah.`, "ok");
  };
}
$("#ip-hitung-btn-unggah").onclick = ipBukaUnggahHitung;
