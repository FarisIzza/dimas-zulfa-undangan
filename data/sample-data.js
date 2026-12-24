/**
 * DATA AWAL (SEED DATA)
 * Berisi contoh ucapan buku tamu & contoh daftar tamu untuk Generator Link WA.
 */
window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.SAMPLE_WISHES = [
  {
    id: "w-1",
    name: "Nadia Putri & Raka",
    status: "Hadir",
    message: "Selamat menempuh hidup baru Dimas & Zulfa! Semoga selalu sakinah, mawaddah, warahmah dan langgeng sampai menua bersama.",
    createdAt: "2026-12-20T09:15:00+07:00"
  },
  {
    id: "w-2",
    name: "Bapak Irfan Hakim",
    status: "Hadir",
    message: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair. InsyaAllah hadir sekeluarga.",
    createdAt: "2026-12-19T19:40:00+07:00"
  },
  {
    id: "w-3",
    name: "Aulia Rahma",
    status: "Hadir",
    message: "Akhirnya ya Zulfa & Dimas! Lancar terus persiapannya sampai hari-H di Pendopo Bandung.",
    createdAt: "2026-12-18T14:22:00+07:00"
  },
  {
    id: "w-4",
    name: "Rizky Saputra",
    status: "Berhalangan",
    message: "Mohon maaf belum bisa hadir langsung karena tugas luar kota. Doa terbaik selalu untuk Dimas & Zulfa.",
    createdAt: "2026-12-17T21:05:00+07:00"
  },
  {
    id: "w-5",
    name: "Dr. Santi Wijaya",
    status: "Hadir",
    message: "Selamat berbahagia untuk Dimas dan Zulfa. Semoga menjadi keluarga yang hangat, penuh berkah, dan saling menguatkan.",
    createdAt: "2026-12-16T11:10:00+07:00"
  },
  {
    id: "w-6",
    name: "Fajar Nugroho & Keluarga",
    status: "Doa",
    message: "Semoga segala rangkaian acara akad dan resepsi berjalan lancar, penuh sukacita, dan diridai Allah SWT.",
    createdAt: "2026-12-15T16:45:00+07:00"
  },
  {
    id: "w-7",
    name: "Siti Nurhaliza",
    status: "Hadir",
    message: "Tidak sabar merayakan hari spesial kalian berdua! Sehat-sehat ya Dimas & Zulfa.",
    createdAt: "2026-12-14T08:30:00+07:00"
  }
];

window.WeddingApp.SAMPLE_GUESTS = [
  { greeting: "Bapak/Ibu", name: "Budi Santoso", session: 2, quota: 2, phone: "081234567890", sent: false },
  { greeting: "Keluarga Besar", name: "Hendra Wijaya", session: 1, quota: 4, phone: "081398765432", sent: false },
  { greeting: "Mas/Mbak", name: "Dina Kartika & Partner", session: 2, quota: 2, phone: "+62 857-2211-8899", sent: true },
  { greeting: "Bapak/Ibu/Saudara/i", name: "Divisi Produk Studio", session: 2, quota: 3, phone: "", sent: false }
];
