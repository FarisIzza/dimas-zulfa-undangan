/**
 * PUSAT KONFIGURASI UNDANGAN
 * Ubah seluruh data acara, mempelai, bank, QRIS, foto asli, dan template WA di file ini saja.
 */
window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.CONFIG = {
  eventCode: "DZ2027",

  // Identitas Mempelai
  couple: {
    groomShort: "Dimas",
    brideShort: "Zulfa",
    monogram: "D&Z",
    groomFull: "Dimas Pratama Putra, S.T.",
    groomParents: "Putra pertama dari Bpk. H. Hendra Gunawan & Ibu Hj. Ratna Dewi",
    brideFull: "Zulfa Amalia Putri, S.Psi.",
    brideParents: "Putri kedua dari Bpk. H. Ahmad Fauzi & Ibu Hj. Siti Rahmawati"
  },

  // Kutipan Pembuka
  quote: {
    text: "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    source: "QS. Ar-Rum: 21"
  },

  // Waktu & Lokasi Acara
  event: {
    dateDisplay: "Minggu, 14 Februari 2027",
    dateShort: "14 . 02 . 2027",
    targetIso: "2027-02-14T08:00:00+07:00",
    endIso: "2027-02-14T16:00:00+07:00",
    venueName: "Gedung Heritage Pendopo Bandung",
    venueAddress: "Jl. Braga No. 88, Sumur Bandung, Kota Bandung, Jawa Barat 40111",
    venueLandmark: "Seberang Taman Sejarah, tersedia layanan parkir valet",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Gedung+Heritage+Pendopo+Bandung+Jl+Braga+88",
    akadTitle: "Akad Nikah",
    akadTime: "08.00 – 10.00 WIB",
    akadNote: "Dihadiri keluarga inti & tamu undangan Sesi 1",
    sessions: {
      1: { id: 1, label: "Sesi 1 • Akad & Resepsi", shortLabel: "Sesi 1", time: "08.00 – 12.00 WIB", note: "Akad nikah dilanjutkan resepsi pagi" },
      2: { id: 2, label: "Sesi 2 • Resepsi Siang", shortLabel: "Sesi 2", time: "13.00 – 15.30 WIB", note: "Resepsi siang & ramah tamah" }
    },
    dressCode: [
      { name: "Ivory", color: "#F5F1E8" },
      { name: "Sage", color: "#7E917E" },
      { name: "Antique Gold", color: "#B89B5E" },
      { name: "Warm Taupe", color: "#A69686" }
    ]
  },

  // Amplop Digital, QRIS & Kado Fisik
  gifts: {
    enabled: true,
    banks: [
      {
        bank: "BCA",
        badge: "BCA",
        number: "1234567890",
        holder: "Dimas Pratama Putra"
      },
      {
        bank: "Mandiri",
        badge: "MDR",
        number: "1320098765432",
        holder: "Zulfa Amalia Putri"
      }
    ],
    qris: {
      name: "Dimas & Zulfa Wedding",
      nmid: "ID1027000140227",
      // Ganti dengan payload QRIS asli atau isi assets.qrisImage dengan path/URL gambar QRIS asli
      payload: "00020101021126590014ID.CO.QRIS.WWW01189360000000000000000215ID10270001402275204000053033605802ID5918DIMAS DAN ZULFA WD6007BANDUNG6105401116304D280",
      isSample: true
    },
    physicalGift: {
      recipient: "Dimas Pratama & Zulfa Amalia",
      phone: "0812-3456-7890",
      address: "Jl. Ciumbuleuit No. 42, Cidadap, Kota Bandung, Jawa Barat 40142"
    }
  },

  // Slot Foto Asli (kosongkan string "" untuk memakai ilustrasi SVG bawaan)
  // Contoh: coverPhoto: "assets/img/cover.webp" atau "https://domain.id/cover.webp"
  assets: {
    coverPhoto: "",
    groomPhoto: "",
    bridePhoto: "",
    qrisImage: "",
    galleryPhotos: [
      { url: "", fallback: "assets/svg/gallery-1.svg", caption: "The Promise — Awal kisah kami" },
      { url: "", fallback: "assets/svg/gallery-2.svg", caption: "Heritage Venue — Gedung Pendopo Bandung" },
      { url: "", fallback: "assets/svg/gallery-3.svg", caption: "Save the Date — Minggu, 14 Februari 2027" },
      { url: "", fallback: "assets/svg/gallery-4.svg", caption: "Botanical Garden — Tenang & hangat" },
      { url: "", fallback: "assets/svg/gallery-5.svg", caption: "Two Hearts — Satu langkah bersama" },
      { url: "", fallback: "assets/svg/gallery-6.svg", caption: "Forever Begins — Menuju hari bahagia" }
    ]
  },

  // Pengaturan Tampilan & Link Admin
  ui: {
    // Ubah ke false saat sudah live bila ingin menyembunyikan tautan "Kelola Link WA" di footer.
    // Halaman admin.html tetap selalu bisa dibuka langsung atau lewat ?admin=1.
    showHostFooterButton: true,
    defaultGuestName: "Bapak/Ibu/Saudara/i",
    defaultQuota: 2,
    maxQuota: 10,
    wishesPerPage: 5,
    // Kosongkan agar otomatis mendeteksi URL domain tempat folder ini di-hosting
    defaultBaseUrl: ""
  },

  // Template Pesan WhatsApp untuk admin.html
  // Placeholder tersedia: {sapaan}, {nama}, {sesi}, {kuota}, {link}
  waTemplates: {
    formal:
`Assalamu'alaikum Wr. Wb.

Kepada Yth. {sapaan} {nama}

Tanpa mengurangi rasa hormat, perkenankan kami mengundang {sapaan} untuk hadir dan memberikan doa restu pada acara pernikahan kami:

*Dimas Pratama Putra & Zulfa Amalia Putri*
Minggu, 14 Februari 2027
Gedung Heritage Pendopo Bandung
({sesi} • Kuota {kuota} Tamu)

Informasi lengkap acara, peta lokasi, serta E-Pass QR Code kehadiran dapat diakses melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila {sapaan} berkenan hadir.

Wassalamu'alaikum Wr. Wb.
Kami yang berbahagia,
*Dimas & Zulfa*`,

    santai:
`Halo {sapaan} {nama}!

Kami mau berbagi kabar bahagia nih. InsyaAllah kami akan menikah pada:
Minggu, 14 Februari 2027 di Gedung Heritage Pendopo Bandung ({sesi}, kuota {kuota} orang).

Cek undangan, lokasi, dan konfirmasi kehadiran (RSVP untuk dapat QR Pass) di link ini ya:
{link}

Kehadiran dan doa restumu bakal berarti banget buat kami. Sampai ketemu di Bandung!

Salam hangat,
*Dimas & Zulfa*`,

    keluarga:
`Assalamu'alaikum Wr. Wb.
Salam sejahtera untuk {sapaan} {nama}.

Dengan penuh syukur, kami mengundang {sapaan} untuk menghadiri resepsi pernikahan Dimas & Zulfa pada Minggu, 14 Februari 2027 di Gedung Heritage Pendopo Bandung.

Detail jadwal ({sesi} • Kuota {kuota} Tamu), navigasi lokasi, serta tiket QR check-in dapat dilihat di:
{link}

Mohon doa restu agar langkah baru kami selalu diberkahi. Terima kasih banyak atas perhatian dan kehadirannya.

Hormat kami,
*Keluarga Besar Dimas & Zulfa*`
  }
};
