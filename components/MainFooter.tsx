import Image from "next/image";
import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/lowongan-pekerjaan", label: "Lowongan Kerja" },
  { href: "/data-ketenagakerjaan", label: "Data Ketenagakerjaan" },
  { href: "/tentang", label: "Tentang Kami" },
];

const HELP_LINKS = [
  { href: "/faq", label: "Tanya Jawab (FAQ)" },
  { href: "/login", label: "Masuk" },
  { href: "/register", label: "Registrasi" },
];

const linkClass =
  "text-sm text-slate-300 transition-colors hover:text-amber-400 focus-visible:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#091526] rounded-sm";

function FooterLinkList({ title, links }: { title: string; links: typeof NAV_LINKS }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MainFooter() {
  return (
    <footer data-purpose="site-footer" className="border-t border-slate-800 bg-[#091526] text-slate-300">
      <div className="mx-auto max-w-[1440px] px-3 py-12 sm:px-4 lg:px-5">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/polri.png"
                alt="Lambang Polri"
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 object-contain"
              />
              <div>
                <p className="text-lg font-extrabold leading-tight tracking-[0.14em] text-white">
                  POLIRAN
                </p>
                <p className="text-xs leading-tight text-slate-400">Program Polrestabes</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Program Polri untuk menekan angka pengangguran melalui pembinaan,
              pelatihan keterampilan, dan penyaluran kerja.
            </p>
          </div>

          <div className="md:col-span-2">
            <FooterLinkList title="Navigasi" links={NAV_LINKS} />
          </div>

          <div className="md:col-span-2">
            <FooterLinkList title="Bantuan" links={HELP_LINKS} />
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white">Sekretariat POLIRAN</h3>
            <address className="mt-4 text-sm not-italic leading-relaxed text-slate-400">
              Gedung Pelayanan Terpadu Polrestabes
              <br />
              Hotline Bantuan:{" "}
              <span className="font-semibold text-white">110</span>
            </address>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 POLIRAN. Polisi Peduli Pengangguran.</p>
          <p>Hak Cipta Dilindungi Undang-Undang.</p>
        </div>
      </div>
    </footer>
  );
}

export default MainFooter;
