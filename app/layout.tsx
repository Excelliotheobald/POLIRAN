import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
});

function resolveMetadataBase(): URL {
  const raw = process.env.APP_URL?.trim() || "http://localhost:3000";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: "POLIRAN - Polisi Peduli Pengangguran",
  description:
    "Bersama Polri, wujudkan kesempatan kerja untuk masa depan yang lebih baik.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "POLIRAN",
    title: "POLIRAN - Polisi Peduli Pengangguran",
    description:
      "Bersama Polri, wujudkan kesempatan kerja untuk masa depan yang lebih baik.",
    images: [
      {
        url: "/polri.png",
        width: 740,
        height: 724,
        alt: "Lambang Polri",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "POLIRAN - Polisi Peduli Pengangguran",
    description:
      "Bersama Polri, wujudkan kesempatan kerja untuk masa depan yang lebih baik.",
    images: ["/polri.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={jakarta.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-[#f8fafc] text-slate-800 font-sans antialiased overflow-x-hidden min-h-screen flex flex-col">
        <Toaster position="top-center" richColors />
        {children}
      </body>
    </html>
  );
}
