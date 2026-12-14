import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan | POLIRAN",
  description: "Syarat dan ketentuan penggunaan platform POLIRAN untuk pelamar dan mitra perusahaan.",
};

const sections: { title: string; body: string[] }[] = [
  {
    title: "Akun pengguna",
    body: [
      "Anda wajib memberikan data yang benar dan dapat dipertanggungjawabkan saat mendaftar, termasuk nama, kontak, dan data profil. Satu orang hanya boleh memiliki satu akun pelamar.",
      "Anda bertanggung jawab menjaga kerahasiaan kata sandi akun Anda. Beritahu admin POLIRAN apabila menemukan penggunaan akun yang tidak sah.",
    ],
  },
  {
    title: "Profil pelamar",
    body: [
      "Data profil seperti NIK, domisili, pendidikan, keahlian, dan minat pekerjaan digunakan untuk pencocokan dengan lowongan serta keperluan verifikasi program.",
      "POLIRAN dapat menandai atau menonaktifkan akun yang terbukti menggunakan data palsu.",
    ],
  },
  {
    title: "Lowongan dan lamaran",
    body: [
      "Mitra perusahaan bertanggung jawab atas kebenaran isi lowongan yang diterbitkan, termasuk deskripsi pekerjaan, kualifikasi, dan kompensasi.",
      "Melamar melalui POLIRAN berarti Anda menyetujui data profil Anda dibagikan kepada perusahaan pemilik lowongan untuk keperluan seleksi. Keputusan penerimaan sepenuhnya wewenang perusahaan.",
      "POLIRAN berhak menurunkan atau menutup lowongan yang tidak sesuai ketentuan tanpa pemberitahuan sebelumnya.",
    ],
  },
  {
    title: "Larangan penggunaan",
    body: [
      "Dilarang menggunakan platform untuk penipuan, pemalsuan dokumen, spam, atau aktivitas lain yang melanggar hukum.",
      "Dilarang mencoba mengakses akun, data, atau sistem milik pengguna lain tanpa izin.",
    ],
  },
  {
    title: "Perubahan ketentuan",
    body: [
      "Ketentuan ini dapat berubah sewaktu-waktu. Perubahan berlaku sejak halaman ini diperbarui. Penggunaan berkelanjutan atas POLIRAN setelah perubahan berarti Anda menyetujui ketentuan terbaru.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-3 py-10 sm:px-4 sm:py-14 lg:px-5">
      <h1 className="text-2xl font-extrabold tracking-tight text-[#132238] sm:text-3xl">
        Syarat dan Ketentuan
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Ketentuan ini mengatur penggunaan platform POLIRAN oleh pelamar kerja dan mitra perusahaan.
      </p>
      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-base font-bold text-[#132238]">{section.title}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-sm leading-7 text-slate-600">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
