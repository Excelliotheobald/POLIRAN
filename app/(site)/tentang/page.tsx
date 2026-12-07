"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  GraduationCap,
  Handshake,
  Headphones,
  MapPin,
  Phone,
  Shield,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

export default function TentangKami() {
  return (
    <main className="flex-1 bg-[#FBFBFA]">
      {/* SECTION 1: HERO SECTION - ASYMMETRIC & DIAGONAL THREE-PHOTO COLLAGE */}
      <section className="relative pb-16 md:pb-24 overflow-hidden bg-[#FBFBFA] border-b border-sand-border pt-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Center Heading & Subtext */}
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
              Mengenal <span className="text-amber-500">POLIRAN</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Sinergi nyata Polri bersama balai latihan dan industri membuka akses pelatihan vokasi serta penyaluran kerja produktif bebas biaya.
            </p>
          </div>

          {/* Asymmetric 3-Photo Collage */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center max-w-6xl mx-auto">
            {/* Left Photo (Medium Height ~340px, angled corner) */}
            <div className="md:col-span-3 rounded-3xl overflow-hidden border border-sand-border bg-slate-900 shadow-md relative group h-64 sm:h-80 md:h-[340px] transform md:-rotate-1 hover:rotate-0 transition-transform duration-500">
              <img
                alt="Bhabinkamtibmas Menyapa Warga"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6OqwNHXkRxvGesoZtyRVperlZsjp1P-VCi_-_QtaiW82kKwKMR2NXRjeDsa3l2P20jw6z6CGEyQANeTxIWLlx4ky2S32qW_sZ8HHQqbwvhkrrqLsE4EHMbZ1tfqb-BNbePMOcIfNbcFNfdsoZ_cg9XMNFNYHsMhDNedLdowL0hHFkPVveqGFzY2fIG1titu8FXDyQKfDEL5xZFptY28fI8dgGqtBmADoOsCo396I"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-5">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider inline-block mb-1">
                    Aparatur Presisi
                  </span>
                  <p className="text-white text-xs font-bold">
                    Pusat Layanan Warga Bhabinkamtibmas
                  </p>
                </div>
              </div>
            </div>

            {/* Center Photo (Taller 420px with subtle geometric framing) */}
            <div className="md:col-span-6 rounded-3xl overflow-hidden border-2 border-amber-500/30 bg-slate-900 shadow-xl relative group h-80 sm:h-96 md:h-[420px] z-10">
              <img
                alt="Pelatihan Industri dan Manufaktur Bersertifikasi"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCniBrNZJBtZm-cjSR76iunMMLE1ID6ARnB6EC6m9CRXU0bi5JuLc2wmJbyaA-fYqabZ6qXfRe5MlzTHECqqYP24tSV4c-R549KbH7uLKrtcsoUxwNJQIvlA640TAHWFpvKAAtDXd7gwfH3hUZP_45AaRJk12IRJ_ipSaQj3cx-NmfrAeLpvDaIkP9xe0qszaZMnz_EPX-dQIgIdkZapoB9o3CEs769ZPfjEcvBh6M"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex items-end p-6 sm:p-8">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider mb-2 shadow-sm">
                    <span className="material-symbols-outlined text-sm font-bold">verified</span>
                    Program Unggulan
                  </div>
                  <h3 className="text-white text-lg sm:text-2xl font-extrabold leading-snug">
                    Pelatihan Keterampilan Siap Kerja Bersama BLK & Mitra Industri
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm">
                    Kurikulum vokasi terpadu disesuaikan langsung dengan kriteria perusahaan rekanan.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Photo (Medium Height ~340px, angled corner) */}
            <div className="md:col-span-3 rounded-3xl overflow-hidden border border-sand-border bg-slate-900 shadow-md relative group h-64 sm:h-80 md:h-[340px] transform md:rotate-1 hover:rotate-0 transition-transform duration-500">
              <img
                alt="Penyaluran Kerja dan Kontrak Resmi"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMmlyNRijVL1R49vS8rSMMyWjLfFcAq0zjHfgQ555lrJXX42R3AA_MS2qDz-5qi7ksej9EDUhb-F7ljUtK-Zyas8sRv9XkwcuzN4qCPOk6lvz9cDoMa_uzv9lnR8WvRFIUTBf6a70MiZofDIsyEFdkMcd_ePjnbc70L32WmFYnkHyl1N55GjZav3XVn8Dnxupk3IH_A-tryfCbk-NgeNbNBYSLzoBkJVoz4auWSTg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-5">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider inline-block mb-1">
                    Mitra BUMN & Swasta
                  </span>
                  <p className="text-white text-xs font-bold">
                    Penyaluran Resmi Tanpa Biaya Calo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: DATA & EKOSISTEM PROGRAM */}
      <section className="py-16 md:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-slate-200/80 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-700">
                Data &amp; Ekosistem Program
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-2">
                Capaian &amp; Pilar Ekosistem POLIRAN
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              Validasi penyerapan kerja dan akuntabilitas program secara nyata, terukur, dan berkelanjutan.
            </p>
          </div>

          {/* Balanced Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {/* Kartu 1: Statistik Utama (Kiri) */}
            <div className="lg:col-span-3 lg:row-span-2 rounded-2xl p-6 sm:p-7 bg-[#0F1E36] text-white border border-slate-800/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 text-amber-400 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-400/90">
                    Statistik Utama
                  </span>
                </div>
                <div className="mt-6">
                  <div className="text-4xl font-bold text-white tracking-tight tabular-nums">
                    14.800<span className="text-amber-400">+</span>
                  </div>
                  <h3 className="text-base font-semibold text-white mt-2">
                    Warga Terserap Kerja
                  </h3>
                  <p className="text-sm text-slate-300/90 mt-3 leading-relaxed">
                    Masyarakat pencari kerja telah ditempatkan di sektor manufaktur, logistik, ritel modern, hingga mitra BUMN berbadan hukum resmi.
                  </p>
                </div>
              </div>
              <div className="pt-5 mt-6 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400">Terdata Sistem SIPP</span>
                <span className="text-amber-400 font-medium inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terverifikasi
                </span>
              </div>
            </div>

            {/* Kartu 2: Sentra Layanan Terpadu (Tengah Atas) */}
            <div className="lg:col-span-6 rounded-2xl p-6 sm:p-7 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300/90 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.1)] transition-all duration-300 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-amber-700" />
                    Sentra Layanan Terpadu
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 tracking-tight mt-2">
                    Pendampingan Bhabinkamtibmas di 24 Polsek
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    Petugas Bhabinkamtibmas mendampingi pendaftaran akun, validasi data, hingga bantuan fisik ke kantor RT/RW agar calon tenaga kerja tidak kebingungan.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Jangkauan 24 Jam Bebas Antre</span>
                <span className="text-slate-800 font-medium inline-flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-amber-700" />
                  Hotline 110
                </span>
              </div>
            </div>

            {/* Kartu 4: Jaminan Integritas (Kanan) */}
            <div className="lg:col-span-3 lg:row-span-2 rounded-2xl p-6 sm:p-7 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300/90 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.1)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-amber-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700">
                    Jaminan Integritas
                  </span>
                </div>
                <div className="mt-6">
                  <div className="text-4xl font-bold text-slate-900 tracking-tight tabular-nums">
                    Rp 0
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-2">
                    Nol Pungutan Sepenuhnya
                  </h3>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    Seluruh tahapan dari pendaftaran, pelatihan, psikotes, hingga penempatan dijamin bebas biaya dan diawasi ketat Satgas Saber Pungli.
                  </p>
                </div>
              </div>
              <div className="pt-5 mt-6 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Integritas Mutlak</span>
                <span className="text-slate-800 font-medium inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-700" />
                  Presisi Polri
                </span>
              </div>
            </div>

            {/* Kartu 3: Kemitraan Terverifikasi (Tengah Bawah) */}
            <div className="lg:col-span-6 rounded-2xl p-6 sm:p-7 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300/90 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.1)] transition-all duration-300 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <BadgeCheck className="w-3.5 h-3.5 text-amber-700" />
                    Kemitraan Terverifikasi
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 tracking-tight mt-2">
                    Sinergi 185+ Perusahaan Rekanan &amp; BUMN
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    Lowongan pekerjaan terintegrasi langsung dengan standar kompetensi kerja nasional, menjamin kontrak kerja resmi serta perlindungan ketenagakerjaan berjangka panjang.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                  <Handshake className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Sertifikasi Standar BNSP</span>
                <span className="text-slate-800 font-medium inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                  100% Legal &amp; Resmi
                </span>
              </div>
            </div>

            {/* Kartu 5: Sertifikasi Vokasi (Bawah Memanjang) */}
            <div className="md:col-span-2 lg:col-span-12 rounded-2xl p-6 sm:px-7 sm:py-6 bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#0F1E36] text-amber-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900">
                    Layanan Sertifikasi Vokasi &amp; Akselerasi Pelamar Siap Kerja
                  </h4>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Materi kejuruan mencakup manufaktur otomotif, administrasi logistik digital, perhotelan, hingga keahlian teknik kelistrikan.
                  </p>
                </div>
              </div>
              <Link
                href="/lowongan-pekerjaan"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1E36] hover:bg-[#1a2f52] text-white text-sm font-medium shrink-0 transition-colors"
              >
                <span>Lihat Lowongan</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: DOKUMENTASI PROGRAM */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-slate-200/80 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-700">
                Dokumentasi Program
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-2">
                Aksi Nyata di Lapangan
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              Potret pendampingan humanis kepolisian bersama mitra industri dan balai vokasi di berbagai penjuru.
            </p>
          </div>

          {/* Balanced Editorial Photo Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Large Main Photo */}
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 relative group h-80 sm:h-96 lg:h-[440px]">
              <img
                alt="Pendampingan Bhabinkamtibmas dan Pembekalan Pelatihan"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvCiXojwOm1Fj74AKSeoo9CC3jaDsohRh_WYqTAtBbBiKoGeGsfAj1dBNRp1FKSO2bxn03KxD3gIAWfQ7Sx-3P9R_ppCvqF6nVXSTeuvjJnYJJdROr3ArZo39txgrXvDWY5COd_9ujO9cgD13xp6BO1PxrsRCvtMLj7YgnVDwFxHha616fXpBbXNgvZRAq55Rlp5Z2VXGcgnapZDuiuUoQGuDIru1qCZIHg5KoWTg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex items-end p-6 sm:p-8">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/60 backdrop-blur-md border border-white/15 text-[11px] font-medium tracking-wide text-slate-100 mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Pendampingan Langsung
                  </span>
                  <h3 className="text-white text-lg sm:text-xl font-semibold leading-snug tracking-tight">
                    Penyuluhan &amp; Pelatihan Vokasi di Sentra Balai Latihan Kerja
                  </h3>
                  <p className="text-slate-200/90 text-sm mt-1.5 max-w-xl leading-relaxed">
                    Pendampingan intensif bersama instruktur berlisensi untuk mempersiapkan calon pekerja siap adaptasi.
                  </p>
                </div>
              </div>
            </div>

            {/* 2 Stacked Smaller Photos */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              {/* Top Photo */}
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 relative group h-56 sm:h-60 lg:h-[210px]">
                <img
                  alt="Pembekalan Materi Teknis dan Digital"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXPfILx39wXNGrsHJWVEoYO0zezzKVZI7zOYAC-nh7LuCVwgR6gMWxbsFoeiqEd2671V5DJxDknOBbNyPaii8zBR22WRfR---y5Y43KNKm1TIPSt7czhtoGUUyZCFEeVI3rPP-z34ywewo2Q_HQEzSGvowdPmDretwdtgMiufYmjAv5Rgg_EiWUtr-c4nIWM1Jmk8JqPLGUQ3D3i-FfnW_B02Xx1y-9xmmSbwOCvA"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end p-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/60 backdrop-blur-md border border-white/15 text-[11px] font-medium tracking-wide text-slate-100 mb-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      Sertifikasi Vokasi
                    </span>
                    <h4 className="text-white text-base font-semibold leading-snug tracking-tight">
                      Kelas Pembekalan Keterampilan Teknis
                    </h4>
                  </div>
                </div>
              </div>

              {/* Bottom Photo */}
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 relative group h-56 sm:h-60 lg:h-[210px]">
                <img
                  alt="Penandatanganan Kontrak Kerja Mitra Resmi"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVlPCw-teEjXJuknpAynCghHuWWpaUUsmk13Fnd-0zm860PB-orjBRUWX_Z4b5alsWtr6CBg6cvSc68cVHE-BHfuz41h1NzISyHdcsLapdgwu6lmeuS4LSYvZ0dXymTmWUBviAH1l-8GXXBFlq_dxBHmMVMix-bcDmClkuhYoPy6h_y4_4laZ4zIYBY9pIifqcz9vv69zujgZyR2t9KLsTBR1bHG1L1lFR-lhbn7w"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end p-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/60 backdrop-blur-md border border-white/15 text-[11px] font-medium tracking-wide text-slate-100 mb-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      Penempatan Kerja
                    </span>
                    <h4 className="text-white text-base font-semibold leading-snug tracking-tight">
                      Serah Terima &amp; Penandatanganan Kontrak
                    </h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CLOSING INSTITUTIONAL CTA */}
      <section className="py-12 md:py-16 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                Siap Terhubung dengan Ekosistem POLIRAN?
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Telusuri lowongan terverifikasi atau pantau transparansi data penyerapan tenaga kerja secara langsung.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/data-ketenagakerjaan"
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
              >
                Data Ketenagakerjaan
              </Link>
              <Link
                href="/lowongan-pekerjaan"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1E36] hover:bg-[#1a2f52] text-white text-sm font-medium transition-colors"
              >
                <span>Jelajahi Lowongan</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}