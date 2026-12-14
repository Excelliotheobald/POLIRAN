"use client";

import { useState, useMemo, useCallback } from "react";
import { Search, ChevronDown, X, Mail, Phone } from "lucide-react";

type FAQCategory = "akun" | "lowongan" | "lamaran" | "perusahaan";

interface FAQItem {
  id: string;
  category: FAQCategory;
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: "akun-1",
    category: "akun",
    question: "Bagaimana cara membuat akun POLIRAN?",
    answer: "Klik tombol Daftar di halaman utama, pilih kategori Pelamar Kerja, lalu isi formulir pendaftaran dengan data diri lengkap. Verifikasi akun melalui OTP yang dikirim ke nomor WhatsApp atau email.",
  },
  {
    id: "akun-2",
    category: "akun",
    question: "Apakah pendaftaran akun berbayar?",
    answer: "Tidak. Pendaftaran akun POLIRAN sepenuhnya gratis. Seluruh layanan pelatihan, sertifikasi, dan penyaluran kerja tidak memungut biaya apapun.",
  },
  {
    id: "akun-3",
    category: "akun",
    question: "Bagaimana cara mengubah data profil?",
    answer: "Masuk ke akun, buka menu Profil, klik tombol Edit pada bagian yang ingin diubah, lalu simpan perubahan. Data tertentu seperti NIK memerlukan verifikasi ulang.",
  },
  {
    id: "akun-4",
    category: "akun",
    question: "Lupa kata sandi, bagaimana cara reset?",
    answer: "Di halaman login, klik Lupa Kata Sandi, masukkan email atau nomor telepon terdaftar, lalu ikuti tautan reset yang dikirim ke perangkat Anda.",
  },
  {
    id: "akun-5",
    category: "akun",
    question: "Bisakah saya memiliki lebih dari satu akun?",
    answer: "Tidak. Setiap warga hanya diperbolehkan memiliki satu akun POLIRAN yang terverifikasi dengan NIK dan nomor telepon unik.",
  },
  {
    id: "lowongan-1",
    category: "lowongan",
    question: "Bagaimana cara mencari lowongan pekerjaan?",
    answer: "Gunakan kolom pencarian di halaman Lowongan Pekerjaan dengan kata kunci posisi, perusahaan, atau lokasi. Gunakan filter Jenis Pekerjaan, Pengalaman, dan Lokasi untuk menyaring hasil.",
  },
  {
    id: "lowongan-2",
    category: "lowongan",
    question: "Apakah lowongan di POLIRAN sudah diverifikasi?",
    answer: "Ya. Semua lowongan berasal dari perusahaan mitra resmi yang telah diverifikasi oleh tim POLIRAN dan memiliki kontrak kerja yang sah sesuai ketentuan ketenagakerjaan.",
  },
  {
    id: "lowongan-3",
    category: "lowongan",
    question: "Bagaimana cara mengetahui lowongan terbaru?",
    answer: "Lowongan terbaru ditampilkan di bagian atas daftar. Anda juga dapat mengaktifkan notifikasi di pengaturan akun untuk menerima update lowongan sesuai preferensi.",
  },
  {
    id: "lowongan-4",
    category: "lowongan",
    question: "Apakah ada lowongan untuk fresh graduate?",
    answer: "Ya. Banyak perusahaan mitra menyediakan lowongan untuk Fresh Graduate. Gunakan filter Pengalaman > Fresh Graduate untuk melihat daftarnya.",
  },
  {
    id: "lowongan-5",
    category: "lowongan",
    question: "Bagaimana cara melamar lowongan di luar kota domisili?",
    answer: "Anda dapat melamar lowongan di mana saja. Pastikan siap untuk proses wawancara daring dan mempertimbangkan biaya transportasi serta akomodasi jika diterima.",
  },
  {
    id: "lamaran-1",
    category: "lamaran",
    question: "Bagaimana cara melamar pekerjaan?",
    answer: "Pilih lowongan yang diminati, klik tombol Lamar, lengkapi data lamaran (CV, surat lamaran, dokumen pendukung), lalu kirim. Status lamaran bisa dicek di dashboard akun.",
  },
  {
    id: "lamaran-2",
    category: "lamaran",
    question: "Dokumen apa yang wajib dilampirkan saat melamar?",
    answer: "Minimal: CV terbaru, surat lamaran, KTP, ijazah/sertifikat, dan SKCK yang masih berlaku. Beberapa lowongan menambahkan syarat portofolio atau sertifikat keahlian khusus.",
  },
  {
    id: "lamaran-3",
    category: "lamaran",
    question: "Bagaimana cara mengecek status lamaran?",
    answer: "Masuk ke dashboard akun, pilih menu Lamaran Saya. Status ditampilkan secara real-time: Dikirim, Ditinjau, Wawancara, Diterima, atau Ditolak.",
  },
  {
    id: "lamaran-4",
    category: "lamaran",
    question: "Bisakah melamar lebih dari satu lowongan sekaligus?",
    answer: "Ya. Anda dapat melamar beberapa lowongan secara bersamaan. Setiap lamaran diproses terpisah oleh perusahaan masing-masing.",
  },
  {
    id: "lamaran-5",
    category: "lamaran",
    question: "Berapa lama proses seleksi biasanya berlangsung?",
    answer: "Bervariasi per perusahaan, biasanya 1–3 minggu. Anda akan diberitahu melalui notifikasi aplikasi dan email pada setiap tahap seleksi.",
  },
  {
    id: "perusahaan-1",
    category: "perusahaan",
    question: "Bagaimana cara mendaftarkan perusahaan sebagai mitra POLIRAN?",
    answer: "Pilih Daftar > Perusahaan Mitra, isi formulir pendaftaran dengan data lengkap badan usaha (Akta Pendirian, NPWP, NIB, SIUP), lalu submit untuk verifikasi tim POLIRAN.",
  },
  {
    id: "perusahaan-2",
    category: "perusahaan",
    question: "Dokumen apa yang diperlukan untuk verifikasi perusahaan?",
    answer: "Verifikasi mitra belum dibuka. Pada tahap verifikasi yang sedang disiapkan, dokumen yang akan diminta meliputi Akta Pendirian, NPWP, NIB/Izin Usaha, dan KTP pengurus. Saat ini perusahaan dapat langsung melengkapi profil dan menerbitkan lowongan.",
  },
  {
    id: "perusahaan-3",
    category: "perusahaan",
    question: "Berapa lama proses verifikasi perusahaan?",
    answer: "Verifikasi mitra belum dibuka, jadi belum ada durasi proses yang berlaku. Perusahaan tetap dapat melengkapi profil dan menerbitkan lowongan sekarang; alur verifikasi akan diumumkan setelah siap.",
  },
  {
    id: "perusahaan-4",
    category: "perusahaan",
    question: "Apakah perusahaan wajib membayar untuk memasang lowongan?",
    answer: "Tidak. Pemasangan lowongan kerja bagi perusahaan mitra POLIRAN bebas biaya. Seluruh biaya administrasi ditanggung oleh program POLIRAN.",
  },
  {
    id: "perusahaan-5",
    category: "perusahaan",
    question: "Bagaimana cara mengelola lowongan yang sudah dipasang?",
    answer: "Perusahaan mendapat akses dashboard mitra untuk menambah, mengedit, menutup, atau memperpanjang lowongan. Statistik pelamar dan status seleksi tersedia secara real-time.",
  },
];

export default function FAQPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FAQCategory | "all">("all");
  const [openItems, setOpenItems] = useState<string[]>([]);

  const filteredFAQs = useMemo(() => {
    let result = FAQ_DATA;

    if (activeCategory !== "all") {
      result = result.filter((item) => item.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.question.toLowerCase().includes(query) ||
          item.answer.toLowerCase().includes(query),
      );
    }

    return result;
  }, [activeCategory, searchQuery]);

  const toggleItem = useCallback((id: string) => {
    setOpenItems((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    );
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setActiveCategory("all");
  }, []);

  return (
    <main className="min-h-screen flex flex-col pt-20">
      <section className="px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 lg:pb-20 pt-6 sm:pt-10 lg:pt-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Left column */}
            <div className="min-w-0 space-y-5 sm:space-y-6 lg:space-y-7">
              <div className="space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0f172a] leading-[1.15] max-w-[46ch]">
                  Pertanyaan yang Sering Diajukan
                </h1>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[48ch]">
                  Temukan jawaban seputar akun, profil, pencarian lowongan, lamaran kerja, dan mitra perusahaan.
                </p>
              </div>

              {/* Search bar */}
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#132238]/40 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="faq-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari pertanyaan..."
                  className="w-full h-12 pl-11 sm:pl-12 pr-11 rounded-xl bg-white border border-slate-200/80 text-[#0f172a] placeholder-[#132238]/35 text-base outline-none shadow-sm focus:border-[#132238] focus:ring-2 focus:ring-[#132238]/20 transition-all duration-200"
                  aria-describedby="search-hint"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center text-[#132238]/50 hover:text-[#132238] hover:bg-[#132238]/10 rounded-full transition-colors"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
                <p id="search-hint" className="sr-only">
                  Ketik kata kunci untuk memfilter daftar pertanyaan
                </p>
              </div>

              {/* FAQ Accordion */}
              <div>
                {filteredFAQs.length > 0 ? (
                  <dl className="divide-y divide-slate-200/60">
                    {filteredFAQs.map((item) => {
                      const isOpen = openItems.includes(item.id);
                      return (
                        <div key={item.id} className="group">
                          <dt>
                            <button
                              type="button"
                              onClick={() => toggleItem(item.id)}
                              aria-expanded={isOpen}
                              aria-controls={`faq-answer-${item.id}`}
                              id={`faq-question-${item.id}`}
                              className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]/20 focus-visible:ring-inset hover:bg-[#F1F5F9] transition-colors"
                            >
                              <span className="text-[15px] sm:text-base font-medium text-[#0f172a] leading-relaxed pr-2">
                                {item.question}
                              </span>
                              <ChevronDown
                                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                                aria-hidden="true"
                              />
                            </button>
                          </dt>
                          <dd
                            id={`faq-answer-${item.id}`}
                            role="region"
                            aria-labelledby={`faq-question-${item.id}`}
                            className={`overflow-hidden transition-all duration-300 ease-out ${
                              isOpen ? "max-h-[40rem] opacity-100" : "max-h-0 opacity-0"
                            }`}
                          >
                            <div className="px-4 sm:px-5 pb-4 pt-3 text-[#64748B] text-sm sm:text-base leading-relaxed border-t border-slate-100/60">
                              {item.answer}
                            </div>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                ) : (
                  <div className="px-4 sm:px-5 py-12 sm:py-16 text-center">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <Search className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm sm:text-base text-[#64748B]">
                      {searchQuery
                        ? `Tidak ada pertanyaan yang cocok dengan "${searchQuery}"`
                        : "Tidak ada pertanyaan pada kategori ini"}
                    </p>
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={clearSearch}
                        className="mt-3 sm:mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#132238] text-white text-sm sm:text-base font-semibold hover:bg-[#243B53] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#132238]"
                      >
                        <X className="w-4 h-4" />
                        Hapus filter pencarian
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="hidden lg:flex lg:sticky lg:top-28 self-start flex-col items-center justify-start space-y-5 sm:space-y-6">
              <div className="relative w-full max-w-md">
                <FaqIllustration />
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-full max-w-xs sm:max-w-sm px-4 pt-4 pb-2 sm:pb-3">
                  <div className="bg-[#132238] rounded-2xl px-5 sm:px-6 py-4 sm:py-5 text-white shadow-xl">
                    <p className="text-sm sm:text-base font-semibold leading-relaxed mb-2 sm:mb-3">
                      Butuh bantuan lebih lanjut?
                    </p>
                    <div className="space-y-2 sm:space-y-2.5">
                      <a
                        href="mailto:poliran@polri.go.id"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#F59E0B] text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                      >
                        <Mail className="w-4 h-4 sm:h-5 sm:w-5" /> Hubungi via email
                      </a>
                      <a
                        href="tel:110"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#F59E0B] text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                      >
                        <Phone className="w-4 h-4 sm:h-5 sm:w-5" /> Hubungi 110
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile contact strip */}
      <section className="lg:hidden px-4 sm:px-6 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#132238] rounded-2xl p-5 sm:p-7 text-white">
            <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider mb-4">
              Butuh bantuan lebih lanjut?
            </h3>
            <div className="space-y-3">
              <a
                href="mailto:poliran@polri.go.id"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F59E0B] text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> Hubungi via email
              </a>
              <a
                href="tel:110"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F59E0B] text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> Hubungi 110
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function FaqIllustration() {
  return (
    <svg
      width="640"
      height="520"
      viewBox="0 0 640 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      role="img"
    >
      <defs>
        <linearGradient id="faqCardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
      </defs>

      {/* Large document/card on left */}
      <rect x="60" y="40" width="260" height="340" rx="24" fill="url(#faqCardGrad)" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="60" y="40" width="260" height="56" rx="24" fill="#132238" />
      <rect x="60" y="40" width="260" height="56" rx="24" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.4" />
      {/* Header line in navy bar */}
      <rect x="90" y="62" width="34" height="4" rx="2" fill="#F59E0B" opacity="0.9" />
      <rect x="134" y="62" width="20" height="4" rx="2" fill="#FFFFFF" opacity="0.5" />

      {/* Document content lines */}
      <rect x="90" y="116" width="150" height="8" rx="2" fill="#E2E8F0" />
      <rect x="90" y="136" width="110" height="8" rx="2" fill="#E2E8F0" />
      <rect x="90" y="156" width="170" height="8" rx="2" fill="#E2E8F0" />
      <rect x="90" y="176" width="100" height="8" rx="2" fill="#E2E8F0" />

      {/* Question mark badge on card */}
      <circle cx="270" cy="104" r="16" fill="#F59E0B" />
      <path d="M270 92c-1.5 0-2.7 1.2-2.7 2.7v1c0 1.5 1.2 2.7 2.7 2.7s2.7-1.2 2.7-2.7v-1c0-1.5-1.2-2.7-2.7-2.7zM274 108l-2.8 2.8c-1.1 1.1-1.1 2.8 0 3.9s2.8 1.1 3.9 0l5.5-5.5c1.1-1.1 1.1-2.8 0-3.9s-2.8-1.1-3.9-0l-2.8 2.8z" fill="#FFFFFF" />

      {/* User avatar floating */}
      <circle cx="230" cy="200" r="24" fill="#132238" />
      <circle cx="230" cy="200" r="24" fill="none" stroke="#F1F5F9" strokeWidth="2" />
      <path d="M206 200c0 6 5 11 11 11s11-5 11-11 5-11 11-11-11 11-11 11z" fill="#FFFFFF" opacity="0.9" />

      {/* Answer card on right (floating) */}
      <rect x="330" y="120" width="250" height="160" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="330" y="120" width="250" height="44" rx="20" fill="#132238" />
      <rect x="330" y="120" width="250" height="44" rx="20" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.4" />
      <path d="M360 142c-1.5 0-2.7 1.2-2.7 2.7v1c0 1.5 1.2 2.7 2.7 2.7s2.7-1.2 2.7-2.7v-1c0-1.5-1.2-2.7-2.7-2.7zM364 158l-2.8 2.8c-1.1 1.1-1.1 2.8 0 3.9s2.8 1.1 3.9 0l5.5-5.5c1.1-1.1 1.1-2.8 0-3.9s-2.8-1.1-3.9-0l-2.8 2.8z" fill="#FFFFFF" />
      <rect x="360" y="184" width="140" height="8" rx="2" fill="#E2E8F0" />
      <rect x="360" y="204" width="100" height="8" rx="2" fill="#E2E8F0" />
      <rect x="360" y="224" width="160" height="8" rx="2" fill="#E2E8F0" />

      {/* Smaller note card bottom right */}
      <rect x="380" y="310" width="180" height="96" rx="16" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="380" y="310" width="180" height="36" rx="16" fill="#132238" />
      <path d="M410 332c-1.5 0-2.7 1.2-2.7 2.7v1c0 1.5 1.2 2.7 2.7 2.7s2.7-1.2 2.7-2.7v-1c0-1.5-1.2-2.7-2.7-2.7zM414 348l-2.8 2.8c-1.1 1.1-1.1 2.8 0 3.9s2.8 1.1 3.9 0l5.5-5.5c1.1-1.1 1.1-2.8 0-3.9s-2.8-1.1-3.9-0l-2.8 2.8z" fill="#FFFFFF" />
      <rect x="410" y="362" width="100" height="7" rx="2" fill="#E2E8F0" />
      <rect x="410" y="380" width="70" height="7" rx="2" fill="#E2E8F0" />

      {/* Decorative accent dots */}
      <circle cx="580" cy="160" r="7" fill="#F59E0B" opacity="0.9" />
      <circle cx="560" cy="230" r="4" fill="#132238" opacity="0.12" />
      <circle cx="600" cy="300" r="5" fill="#132238" opacity="0.12" />
      <circle cx="500" cy="440" r="6" fill="#F59E0B" opacity="0.7" />
    </svg>
  );
}
