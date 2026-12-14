import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | POLIRAN",
  description: "Kebijakan privasi POLIRAN: data apa yang dikumpulkan, bagaimana digunakan, dan hak pengguna.",
};

const sections: { title: string; body: string[] }[] = [
  {
    title: "Data yang kami kumpulkan",
    body: [
      "Data pendaftaran: nama, email, dan nomor telepon.",
      "Data profil pelamar: NIK, tanggal lahir, domisili (provinsi, kota/kabupaten, kecamatan, kelurahan/desa, RT/RW, alamat), pendidikan, keahlian, dan minat pekerjaan.",
      "Data profil perusahaan: nama perusahaan, kontak penanggung jawab, alamat, dan informasi lowongan yang diterbitkan.",
      "Data aktivitas: lamaran yang dikirim, lowongan yang disimpan, dan cookie sesi untuk menjaga Anda tetap masuk.",
    ],
  },
  {
    title: "Penggunaan data",
    body: [
      "Data digunakan untuk menampilkan lowongan yang relevan, meneruskan lamaran Anda ke perusahaan tujuan, menghubungi Anda terkait akun dan lamaran, serta menjalankan program pembinaan POLIRAN.",
      "Data profil Anda dibagikan hanya kepada perusahaan pemilik lowongan yang Anda lamar. POLIRAN tidak menjual data pribadi pengguna.",
    ],
  },
  {
    title: "Keamanan data",
    body: [
      "Akses ke data dibatasi berdasarkan peran akun. Kata sandi disimpan dalam bentuk hash dan sesi login dilindungi cookie yang ditandai httpOnly.",
      "Tidak ada sistem yang sepenuhnya aman. Apabila terjadi insiden keamanan yang berdampak pada data Anda, kami akan mengupayakan pemberitahuan sesuai ketentuan yang berlaku.",
    ],
  },
  {
    title: "Hak Anda",
    body: [
      "Anda dapat memperbarui data profil kapan saja dari halaman profil. Untuk permintaan penghapusan atau penarikan persetujuan, hubungi Sekretariat POLIRAN melalui hotline 110.",
    ],
  },
  {
    title: "Perubahan kebijakan",
    body: [
      "Kebijakan ini dapat berubah sewaktu-waktu. Perubahan berlaku sejak halaman ini diperbarui.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-3 py-10 sm:px-4 sm:py-14 lg:px-5">
      <h1 className="text-2xl font-extrabold tracking-tight text-[#132238] sm:text-3xl">
        Kebijakan Privasi
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Kebijakan ini menjelaskan data apa yang POLIRAN kumpulkan dan bagaimana data tersebut digunakan.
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
