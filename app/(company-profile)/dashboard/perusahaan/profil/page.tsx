"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Edit3, ExternalLink, Globe2, Mail, MapPin, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import EditProfileSheet from "./_components/EditProfileSheet";
import { EMPTY_COMPANY_PROFILE, formatPhoneNumber, formatProfileDate, getCompanyInitials, getProfileCompleteness, normalizeCompanyProfile, normalizeWebsiteUrl, readCompanyProfile, writeCompanyProfile, type CompanyProfileDraft } from "./_components/profile-data";

interface AccountUser { id: string; name: string; email: string; phone: string; role: string; }

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 truncate text-sm font-semibold text-[#142540]">{value || <span className="font-normal text-slate-400">Belum diisi</span>}</dd></div>;
}

function ContactLine({ icon: Icon, children }: { icon: typeof Mail; children: ReactNode }) {
  return <li className="flex min-w-0 items-start gap-2.5 text-sm text-slate-600"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /><span className="min-w-0 break-words">{children}</span></li>;
}

export default function CompanyProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [profile, setProfile] = useState<CompanyProfileDraft>(EMPTY_COMPANY_PROFILE);
  const [profileComplete, setProfileComplete] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" }).then((response) => response.json()).then((data: { user: AccountUser | null }) => {
      if (cancelled) return;
      if (!data.user) { router.replace("/login/perusahaan"); return; }
      if (data.user.role !== "COMPANY") { setAccessDenied(true); return; }
      setUser(data.user);
      setProfile(readCompanyProfile(data.user.id));
    }).catch(() => { if (!cancelled) setLoadError(true); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/company/profile", { cache: "no-store" }).then((response) => response.json()).then((data: { profile: Partial<CompanyProfileDraft> | null; isComplete?: boolean }) => {
      if (data.profile) setProfile(normalizeCompanyProfile(data.profile));
      setProfileComplete(data.isComplete === true);
    }).catch(() => undefined);
  }, [user]);

  const handleSave = useCallback(async (nextProfile: CompanyProfileDraft) => {
    if (!user) return false;
    try {
      const response = await fetch("/api/company/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextProfile) });
      const data = (await response.json().catch(() => null)) as { profile?: Partial<CompanyProfileDraft>; error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "save failed");
      const savedProfile = normalizeCompanyProfile(data?.profile ?? nextProfile);
      writeCompanyProfile(user.id, savedProfile);
      setProfile(savedProfile);
      const currentResponse = await fetch("/api/company/profile", { cache: "no-store" });
      if (currentResponse.ok) {
        const currentData = (await currentResponse.json()) as { profile: Partial<CompanyProfileDraft> | null; isComplete?: boolean };
        if (currentData.profile) setProfile(normalizeCompanyProfile(currentData.profile));
        setProfileComplete(currentData.isComplete === true);
      }
      setSheetOpen(false);
      window.dispatchEvent(new Event("poliran-profile-updated"));
      toast.success("Profil perusahaan berhasil diperbarui.");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error && error.message !== "save failed"
          ? error.message
          : "Profil belum tersimpan ke server. Silakan coba lagi.",
      );
      return false;
    }
  }, [user]);

  if (loading) return <div className="flex min-h-[calc(100vh-68px)] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" /></div>;
  if (loadError) return <div className="flex min-h-[calc(100vh-68px)] flex-col items-center justify-center px-4 text-center"><h1 className="text-xl font-extrabold text-[#142540]">Profil belum bisa dimuat</h1><p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">Koneksi ke akun mitra terputus. Muat ulang halaman untuk mencoba lagi.</p><button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-[#142540] px-5 py-3 text-xs font-bold text-white">Muat ulang</button></div>;
  if (accessDenied || !user) return <div className="flex min-h-[calc(100vh-68px)] flex-col items-center justify-center px-4 text-center"><h1 className="text-xl font-extrabold text-[#142540]">Akses mitra diperlukan</h1><p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">Halaman profil perusahaan hanya dapat dibuka dengan akun mitra perusahaan POLIRAN.</p><Link href="/dashboard" className="mt-5 rounded-xl bg-[#142540] px-5 py-3 text-xs font-bold text-white">Kembali ke dashboard</Link></div>;

  const displayName = profile.displayName.trim() || user.name;
  const initials = getCompanyInitials(displayName);
  const location = [profile.city, profile.province].filter(Boolean).join(", ");
  const normalizedWebsite = normalizeWebsiteUrl(profile.websiteUrl);
  const completeness = getProfileCompleteness(profile);
  const requiredItems = completeness.items.filter((item) => item.required !== false);
  const optionalItems = completeness.items.filter((item) => item.required === false);
  const completenessPercent = profileComplete === true ? 100 : completeness.percent;
  const formattedPhone = formatPhoneNumber(user.phone);
  const cultureValues = profile.cultureValues.filter(Boolean);
  const updatedAtLabel = formatProfileDate(profile.updatedAt);

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f8fafc] text-[#142540]">
      <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Profil Perusahaan</h1><p className="mt-1.5 max-w-xl text-sm text-slate-500">Kelola identitas, informasi, dan kesiapan perusahaan untuk membuka lowongan.</p></div>
          <button type="button" onClick={() => setSheetOpen(true)} className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl bg-[#142540] px-4 text-xs font-bold text-white transition hover:bg-[#203858] sm:self-auto"><Edit3 className="h-4 w-4" /> Edit Profil</button>
        </header>

        <section className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4"><div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-lg font-black text-[#142540]">{profile.logoImage ? <Image src={profile.logoImage} alt="" fill unoptimized className="object-contain p-2" /> : initials}</div><div className="min-w-0"><h2 className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">{displayName}</h2><div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{location || "Lokasi belum diisi"}</span>{profile.employeeCount ? <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{profile.employeeCount}</span> : null}</div></div></div>
          <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${profileComplete === true ? "bg-emerald-50 text-emerald-700" : profileComplete === false ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-500"}`}><span className={`h-1.5 w-1.5 rounded-full ${profileComplete === true ? "bg-emerald-500" : profileComplete === false ? "bg-amber-500" : "bg-slate-400"}`} />{profileComplete === true ? "Profil lengkap" : profileComplete === false ? "Profil perlu dilengkapi" : "Memeriksa profil"}</span>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
          <main className="min-w-0">
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-extrabold">Informasi perusahaan</h2><dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4"><Detail label="Nama resmi" value={profile.officialName} /><Detail label="Badan usaha" value={profile.legalEntity} /><Detail label="Sektor industri" value={profile.sector} /><Detail label="Tahun berdiri" value={profile.foundedYear} /><div className="sm:col-span-2 xl:col-span-4"><Detail label="Alamat kantor" value={profile.fullAddress || location} /></div></dl><div className="mt-6 border-t border-slate-100 pt-5"><p className="text-xs font-semibold text-slate-500">Kontak resmi</p><ul className="mt-3 grid gap-3 sm:grid-cols-2"><ContactLine icon={Mail}><a href={`mailto:${user.email}`} className="hover:text-amber-700">{user.email}</a></ContactLine><ContactLine icon={Phone}><a href={`tel:${user.phone}`} className="hover:text-amber-700">{formattedPhone || user.phone}</a></ContactLine>{normalizedWebsite ? <ContactLine icon={Globe2}><a href={normalizedWebsite} target="_blank" rel="noreferrer" className="hover:text-amber-700">{normalizedWebsite.replace(/^https?:\/\//, "")} <ExternalLink className="inline h-3 w-3" /></a></ContactLine> : null}</ul></div></section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-extrabold">Tentang perusahaan</h2><p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-slate-600">{profile.companyDescription.trim() || <span className="text-slate-400">Belum ada deskripsi perusahaan.</span>}</p>{!profile.companyDescription.trim() ? <button type="button" onClick={() => setSheetOpen(true)} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900">Lengkapi informasi <ArrowRight className="h-3.5 w-3.5" /></button> : null}</section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-extrabold">Budaya kerja</h2>{profile.cultureDescription.trim() || cultureValues.length > 0 ? <><p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-slate-600">{profile.cultureDescription}</p>{cultureValues.length > 0 ? <div className="mt-4 flex flex-wrap gap-2">{cultureValues.map((value) => <span key={value} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">{value}</span>)}</div> : null}</> : <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-400">Belum ada budaya kerja yang ditambahkan.</p><button type="button" onClick={() => setSheetOpen(true)} className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900">Tambahkan budaya kerja <ArrowRight className="h-3.5 w-3.5" /></button></div>}</section>

            <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><h2 className="text-lg font-extrabold">Manajemen lowongan</h2><p className="mt-1 text-sm text-slate-500">Buat dan pantau lowongan perusahaan dari ruang kerja Anda.</p></div><Link href="/dashboard/perusahaan/lowongan" className="inline-flex w-fit items-center gap-2 text-xs font-bold text-[#142540] hover:text-amber-700">Buka lowongan <ArrowRight className="h-4 w-4" /></Link></section>
          </main>

          <aside className="space-y-5"><section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-end justify-between gap-3"><div><h2 className="text-lg font-extrabold">Kelengkapan profil</h2><p className="mt-1 text-xs text-slate-500">Syarat untuk membuat lowongan</p></div><span className="text-2xl font-black tracking-tight">{completenessPercent}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${completenessPercent}%` }} /></div><ul className="mt-5 space-y-2.5">{requiredItems.map((item) => <li key={item.label} className="flex items-center gap-2 text-xs"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${item.done ? "bg-emerald-100 text-emerald-700" : "border border-slate-300 text-transparent"}`}><Check className="h-3 w-3" /></span><span className={item.done ? "text-slate-700" : "font-semibold text-slate-500"}>{item.label}</span></li>)}</ul><ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">{optionalItems.map((item) => <li key={item.label} className="flex items-center gap-2 text-xs text-slate-400"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${item.done ? "bg-emerald-100 text-emerald-700" : "border border-slate-200 text-transparent"}`}><Check className="h-3 w-3" /></span><span>{item.label} <span className="text-slate-300">(Opsional)</span></span></li>)}</ul>{profileComplete !== true ? <Link href="#edit-profile" onClick={(event) => { event.preventDefault(); setSheetOpen(true); }} className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900">Lengkapi profil <ArrowRight className="h-3.5 w-3.5" /></Link> : null}</section><section className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold text-slate-500">Status akun</p><p className="mt-2 text-sm font-semibold text-[#142540]">Mitra perusahaan POLIRAN</p><p className="mt-1 text-xs leading-5 text-slate-400">{updatedAtLabel ? `Profil diperbarui ${updatedAtLabel}` : "Profil belum diperbarui"}</p></section></aside>
        </div>
      </div>
      {sheetOpen ? <EditProfileSheet initialProfile={profile} accountName={user.name} accountEmail={user.email} accountPhone={user.phone} onClose={() => setSheetOpen(false)} onSave={handleSave} /> : null}
    </div>
  );
}
