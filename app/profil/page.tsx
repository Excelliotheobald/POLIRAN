"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Edit,
  ChevronLeft,
  AlertCircle,
  X,
  ChevronDown,
  ShieldCheck,
  MapPin,
  BriefcaseBusiness,
  Sparkles,
  Camera,
  Trash2,
  FileText,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import PoliranStrip from "@/components/PoliranStrip";
import { INTEREST_OPTIONS } from "@/lib/profile-options";
import InterestPicker, { InterestChip } from "@/components/InterestPicker";
import { compressProfilePhoto, fileToDocumentDataUrl } from "@/lib/image-compress";

interface PelamarProfile {
  id: string;
  nik: string;
  provinsi: string;
  kota: string;
  district: string;
  village: string;
  rt: string;
  rw: string;
  address: string;
  educationLevel: string | null;
  educationMajor: string | null;
  skills: string[];
  interests: string[];
  desiredWorkField: string | null;
  employmentStatus: string | null;
  jobSeekingStatus: string | null;
  photoUrl: string | null;
  ktpFileName: string | null;
  ktpFileUrl: string | null;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  hasProfile: boolean;
  profileComplete: boolean;
  profile: PelamarProfile | null;
}

type ProfileEditData = Partial<PelamarProfile> & { name?: string; email?: string; phone?: string };

interface ProfileField {
  key: string;
  label: string;
  type?: "text" | "textarea";
  colSpan?: 2;
  options?: readonly string[];
  readonly?: boolean;
}

interface ProfileSection {
  id: string;
  label: string;
  fields: ProfileField[];
}

const SECTIONS: ProfileSection[] = [
  {
    id: "identitas",
    label: "Identitas",
    fields: [
      { key: "name", label: "Nama Lengkap" },
      { key: "nik", label: "NIK", readonly: true },
      { key: "email", label: "Email", type: "text", readonly: true },
      { key: "phone", label: "Telepon", readonly: true },
    ],
  },
  {
    id: "domisili",
    label: "Domisili",
    fields: [
      { key: "address", label: "Alamat Lengkap", type: "textarea", colSpan: 2 },
      { key: "provinsi", label: "Provinsi" },
      { key: "kota", label: "Kota / Kabupaten" },
      { key: "district", label: "Kecamatan" },
      { key: "village", label: "Kelurahan" },
      { key: "rt", label: "RT" },
      { key: "rw", label: "RW" },
    ],
  },
];

export default function ProfilPelamarPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<ProfileEditData>({});
  const [saving, setSaving] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [ktpUploading, setKtpUploading] = useState(false);
  const ktpInputRef = useRef<HTMLInputElement>(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    identitas: true,
    domisili: true,
    "keahlian-minat": true,
  });

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user && data.user.role === "JOB_SEEKER") {
          setUser(data.user);
        } else {
          router.replace(data.user ? "/dashboard/perusahaan/profil" : "/login");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (!user?.id) return;

    const serverPhoto = user.profile?.photoUrl ?? null;
    const syncPhoto = () => {
      if (serverPhoto) {
        setProfilePhoto(serverPhoto);
        return;
      }
      // Legacy photos saved only in this browser before server storage existed.
      try {
        setProfilePhoto(window.localStorage.getItem(`poliran-profile-photo-${user.id}`));
      } catch {
        setProfilePhoto(null);
      }
    };
    const frame = window.requestAnimationFrame(syncPhoto);

    return () => window.cancelAnimationFrame(frame);
  }, [user?.id, user?.profile?.photoUrl]);

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || photoUploading) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Pilih file gambar yang valid.");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 30 MB.");
      return;
    }

    setPhotoUploading(true);
    try {
      // Oversized photos are downscaled/re-encoded here instead of rejected.
      const dataUrl = await compressProfilePhoto(file);
      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: dataUrl }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        toast.error(data?.error || "Foto profil gagal disimpan.");
        return;
      }
      setProfilePhoto(dataUrl);
      try {
        if (user?.id) window.localStorage.setItem(`poliran-profile-photo-${user.id}`, dataUrl);
      } catch {
        // Cache mirror only; the server copy is authoritative.
      }
      window.dispatchEvent(new Event("profile-photo-updated"));
      toast.success(
        file.size > 2 * 1024 * 1024
          ? "Foto profil berhasil diperbarui (otomatis dikompresi)."
          : "Foto profil berhasil diperbarui.",
      );
    } catch {
      toast.error("Foto belum bisa diproses. Coba gambar lain.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const handlePhotoDelete = async () => {
    if (!user?.id || photoUploading) return;
    setPhotoUploading(true);
    try {
      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: null }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        toast.error(data?.error || "Gagal menghapus foto profil.");
        return;
      }
      try {
        window.localStorage.removeItem(`poliran-profile-photo-${user.id}`);
      } catch {
        // Ignore cache cleanup failures; server state already updated.
      }
      setProfilePhoto(null);
      window.dispatchEvent(new Event("profile-photo-updated"));
      toast.success("Foto profil berhasil dihapus.");
    } catch {
      toast.error("Gagal menghapus foto profil.");
    } finally {
      setPhotoUploading(false);
      setPhotoModalOpen(false);
    }
  };

  const handleEdit = (field: string, value: string | string[]) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const refreshCurrentUser = async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = (await meRes.json().catch(() => null)) as { user?: UserData | null } | null;
      if (meData?.user?.role === "JOB_SEEKER") setUser(meData.user);
    } catch {
      // Keep the current view; a refresh will sync it.
    }
  };

  const handleKtpChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || ktpUploading) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type);
    if (!allowed) {
      toast.error("Berkas e-KTP harus JPG, PNG, WebP, atau PDF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran berkas e-KTP maksimal 5 MB.");
      return;
    }

    setKtpUploading(true);
    try {
      const dataUrl = await fileToDocumentDataUrl(file);
      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ktpFile: { name: file.name, dataUrl } }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        toast.error(data?.error || "Berkas e-KTP gagal disimpan.");
        return;
      }
      await refreshCurrentUser();
      toast.success("Berkas e-KTP berhasil diperbarui.");
    } catch {
      toast.error("Berkas e-KTP belum bisa diproses. Coba berkas lain.");
    } finally {
      setKtpUploading(false);
    }
  };

  const handleKtpDelete = async () => {
    if (ktpUploading) return;
    setKtpUploading(true);
    try {
      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ktpFile: null }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        toast.error(data?.error || "Berkas e-KTP gagal dihapus.");
        return;
      }
      await refreshCurrentUser();
      toast.success("Berkas e-KTP berhasil dihapus.");
    } catch {
      toast.error("Berkas e-KTP gagal dihapus.");
    } finally {
      setKtpUploading(false);
    }
  };

  const saveProfile = async () => {
    if (!user?.profile) return;

    setSaving(true);
    try {
      // Partial update: only send fields the user actually edited, mapped to
      // the update endpoint's field names.
      const payload: Record<string, unknown> = {};
      if (editData.name !== undefined) payload.name = editData.name;
      if (editData.nik !== undefined) payload.nik = editData.nik.replace(/\D/g, "");
      if (editData.provinsi !== undefined) payload.provinsi = editData.provinsi;
      if (editData.kota !== undefined) payload.kota = editData.kota;
      if (editData.district !== undefined) payload.kecamatan = editData.district;
      if (editData.village !== undefined) payload.kelurahan = editData.village;
      if (editData.rt !== undefined) payload.rt = editData.rt;
      if (editData.rw !== undefined) payload.rw = editData.rw;
      if (editData.address !== undefined) payload.alamat = editData.address;
      if (editData.educationLevel !== undefined) payload.educationLevel = editData.educationLevel;
      if (editData.educationMajor !== undefined) payload.educationMajor = editData.educationMajor;
      if (editData.desiredWorkField !== undefined) payload.desiredWorkField = editData.desiredWorkField;
      if (editData.employmentStatus !== undefined) payload.employmentStatus = editData.employmentStatus;
      if (editData.jobSeekingStatus !== undefined) payload.jobSeekingStatus = editData.jobSeekingStatus;
      if (editData.skills !== undefined) payload.skills = editData.skills;
      if (editData.interests !== undefined) payload.interests = editData.interests;

      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan profil");
        return;
      }

      toast.success("Profil berhasil diperbarui");
      setEditing(false);
      setEditData({});
      // Refetch into local state: router.refresh() alone does not re-run the
      // mount effect, so the page kept showing the pre-edit values.
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meData = (await meRes.json().catch(() => null)) as { user?: UserData | null } | null;
        if (meData?.user?.role === "JOB_SEEKER") setUser(meData.user);
      } catch {
        // Keep the current view; a refresh will sync it.
      }
      window.dispatchEvent(new Event("poliran-profile-updated"));
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditData({});
    setEditing(false);
  };

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col bg-[#f8fafc] relative overflow-x-hidden">
        <PoliranStrip />
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-8 h-8 border-4 border-[#132238] border-t-transparent rounded-full animate-spin" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex flex-col bg-[#f8fafc] relative overflow-x-hidden">
        <PoliranStrip />
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-slate-300" />
            <h1 className="mt-4 text-xl font-bold text-slate-700">Akses Ditolak</h1>
            <p className="mt-2 text-slate-500">Halaman ini hanya untuk pelamar kerja.</p>
            <Link href="/" className="mt-4 inline-block text-[#132238] hover:underline">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const profile = user.profile;

  const getValue = (key: string) => {
    if (key === "name") return user.name;
    if (key === "email") return user.email;
    if (key === "phone") return user.phone;
    return profile?.[key as keyof PelamarProfile] as string | undefined;
  };

  const getEditValue = (key: string): string | undefined => {
    const value = (editData as Record<string, string | string[] | undefined>)[key];
    return typeof value === "string" ? value : undefined;
  };

  const getArrayValue = (key: "skills" | "interests") => {
    const value = editData[key];
    return Array.isArray(value) ? value : profile?.[key] ?? [];
  };

  const interestIds = getArrayValue("interests").filter((id) =>
    INTEREST_OPTIONS.some((option) => option.id === id),
  );

  const initials = user.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#f4f7fb] relative overflow-x-hidden">
      <PoliranStrip />

      <div className="flex-1 flex flex-col relative">
        <Image
          src="/gel-atas.png"
          alt=""
          width={1536}
          height={681}
          priority
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 z-0 h-auto w-[min(30rem,60vw)] object-contain object-right-top opacity-90"
        />
        

<div className="w-full px-4 sm:px-6 py-4">
  <button
            type="button"
            aria-label="Kembali ke halaman sebelumnya"
            className="inline-flex min-h-11 w-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-0 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:w-auto sm:px-4"
            onClick={handleBack}
  >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
            <span className="hidden sm:inline">Kembali</span>
  </button>
</div>



        <div className="relative z-10 flex-1 px-4 sm:px-6 pb-10 w-full">
          <div className="w-full max-w-6xl mx-auto">
            <div className="relative isolate mb-6 min-h-[200px] overflow-hidden rounded-[18px] bg-[linear-gradient(112deg,#0e1d35_0%,#152b4c_62%,#10213d_100%)] shadow-[0_18px_45px_-28px_rgba(19,34,56,0.8)] md:min-h-[204px]">
              <Image
                src="/tas-biru.png"
                alt=""
                width={1434}
                height={1097}
                aria-hidden="true"
                className="pointer-events-none absolute -right-5 bottom-[-60px] z-0 h-auto w-[19rem] object-contain opacity-45 sm:-right-2 sm:bottom-[-88px] sm:w-[27rem] md:right-[8.5rem] md:bottom-[-155px] md:w-[31rem]"
              />
              <Image
                src="/gel-bawah.png"
                alt=""
                width={1536}
                height={396}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 -right-10 z-0 h-auto w-[28rem] max-w-none object-contain object-right-bottom opacity-95 sm:w-[34rem] md:-right-4 md:w-[38rem]"
              />

              <div className="relative z-10 flex min-h-[200px] flex-col items-start gap-5 p-5 sm:p-7 md:min-h-[204px] md:flex-row md:items-center md:gap-6 md:px-9">
                <div className="flex w-full min-w-0 items-center gap-4 md:w-auto md:shrink-0 md:gap-6">
                  <div className="relative h-[92px] w-[92px] shrink-0 sm:h-[112px] sm:w-[112px] md:h-[128px] md:w-[128px]">
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-black bg-black text-3xl font-extrabold text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)] sm:text-4xl">
                      {profilePhoto ? (
                        <Image
                          src={profilePhoto}
                          alt={`Foto profil ${user.name}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : initials}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPhotoModalOpen(true)}
                      aria-label={profilePhoto ? "Ubah foto profil" : "Tambah foto profil"}
                      className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#132238] bg-white text-[#132238] shadow-md transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#132238]"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      disabled={photoUploading}
                      className="sr-only"
                      aria-label="Pilih foto profil"
                    />
                  </div>

                  <div className="min-w-0 text-left md:hidden">
                    <h1 className="truncate text-xl font-extrabold tracking-tight text-white">{user.name}</h1>
                    <p className="mt-2 text-sm text-slate-300">Pelamar Kerja</p>
                  </div>
                </div>

                <div className="hidden min-w-0 flex-1 pr-0 text-left md:block md:pr-44">
                  <h1 className="truncate text-2xl font-extrabold tracking-tight text-white lg:text-[30px]">{user.name}</h1>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white">
                      <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
                      Pelamar Kerja
                    </span>
                  </div>
                </div>

                <div className="w-full shrink-0 md:absolute md:right-9 md:top-7 md:z-20 md:w-auto">
                    {editing ? (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="min-h-11 px-5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={saveProfile}
                          disabled={saving}
                          className="min-h-11 px-5 text-sm font-semibold text-white bg-[#132238] hover:bg-[#0f1a2e] active:bg-[#0a1424] disabled:cursor-not-allowed disabled:opacity-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-white shadow-sm"
                        >
                          {saving ? "Menyimpan…" : "Simpan perubahan"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="min-h-11 w-full rounded-full border border-white/75 bg-transparent px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-white hover:text-[#132238] active:bg-white/85 md:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#132238]"
                      >
                        <span className="inline-flex items-center gap-2"><Edit className="h-4 w-4" aria-hidden="true" />Edit Profil</span>
                      </button>
                    )}
                </div>

                <div className="w-full text-left md:hidden">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white">
                      <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
                      Pelamar Kerja
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full">
              <div className="space-y-5" role="region" aria-label="Informasi Profil">
                <div className="space-y-5">
                  {SECTIONS.map((section) => {
                    const isOpen = openSections[section.id];
                    return (
                      <div key={section.id} className="bg-white rounded-lg border border-slate-200 shadow-sm">
                        <button
                          type="button"
                          onClick={() => toggleSection(section.id)}
                          className="w-full min-h-14 px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
                          aria-expanded={isOpen}
                          aria-controls={`section-${section.id}`}
                        >
                          <div className="flex items-center gap-3 text-left">
                            {section.id === "identitas" && <ShieldCheck className="w-5 h-5 text-amber-600" aria-hidden="true" />}
                            {section.id === "domisili" && <MapPin className="w-5 h-5 text-amber-600" aria-hidden="true" />}
                            <h3 className="font-bold text-slate-900 text-sm">{section.label}</h3>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ease-out ${isOpen ? "rotate-180" : ""}`}
                            aria-hidden="true"
                          />
                        </button>

                        <div id={`section-${section.id}`} className={`overflow-hidden transition-all duration-200 ease-out ${isOpen ? "max-h-[900px] opacity-100" : "max-h-0 opacity-0"}`}>
                          <div className="px-5 pb-5 pt-3 border-t border-slate-100">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                              {section.fields.map((field: ProfileField) => (
                                <div key={field.key} className={field.colSpan === 2 ? "md:col-span-2" : ""}>
                                  <div className="py-2 last:pb-0">
                                    {editing && !field.readonly ? (
                                      <>
                                        {field.type === "textarea" ? (
                                          <textarea
                                            value={getEditValue(field.key) || getValue(field.key) || ""}
                                            onChange={(e) => handleEdit(field.key, e.target.value)}
                                            rows={3}
                                            aria-label={field.label}
                                            className="w-full min-h-11 bg-white text-slate-900 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-100 transition-colors"
                                          />
                                        ) : (
                                          <input
                                            type="text"
                                            value={getEditValue(field.key) || getValue(field.key) || ""}
                                            onChange={(e) => handleEdit(field.key, e.target.value)}
                                            aria-label={field.label}
                                            className="w-full min-h-11 bg-white text-slate-900 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-100 transition-colors"
                                          />
                                        )}
                                      </>
                                    ) : (
                                      <>
                                        <p className="text-xs font-semibold text-slate-500">{field.label}</p>
                                        <p className={`mt-1 text-sm font-medium leading-relaxed ${getValue(field.key) ? "text-slate-900" : "text-slate-400"}`}>
                                          {getValue(field.key) || "Belum diisi"}
                                        </p>
                                        {editing && field.readonly && (
                                          <p className="mt-1 text-xs text-slate-400">Tidak dapat diubah</p>
                                        )}
                                      </>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Dokumen e-KTP */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-amber-600" aria-hidden="true" />
                      <h3 className="font-bold text-slate-900 text-sm">Dokumen e-KTP</h3>
                    </div>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      {user.profile?.ktpFileUrl ? (
                        user.profile.ktpFileUrl.startsWith("data:image/") ? (
                          <span className="relative block h-28 w-44 shrink-0 overflow-hidden rounded-lg border border-slate-200">
                            <Image
                              src={user.profile.ktpFileUrl}
                              alt="Foto e-KTP yang terunggah"
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </span>
                        ) : (
                          <a
                            href={user.profile.ktpFileUrl}
                            download={user.profile.ktpFileName ?? "e-ktp.pdf"}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-[#132238] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          >
                            <FileText className="h-4 w-4" aria-hidden="true" />
                            {user.profile.ktpFileName || "Unduh berkas e-KTP"}
                          </a>
                        )
                      ) : (
                        <p className="text-sm text-slate-400">Belum ada berkas e-KTP yang diunggah.</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => ktpInputRef.current?.click()}
                          disabled={ktpUploading}
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        >
                          <Upload className="h-4 w-4" aria-hidden="true" />
                          {ktpUploading
                            ? "Memproses..."
                            : user.profile?.ktpFileUrl
                              ? "Ganti e-KTP"
                              : "Unggah e-KTP"}
                        </button>
                        {user.profile?.ktpFileUrl ? (
                          <button
                            type="button"
                            onClick={handleKtpDelete}
                            disabled={ktpUploading}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Hapus
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <input
                      ref={ktpInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleKtpChange}
                      disabled={ktpUploading}
                      className="sr-only"
                      aria-label="Pilih berkas e-KTP"
                    />
                    <p className="mt-2 text-xs text-slate-400">JPG, PNG, WebP, atau PDF · Maks. 5 MB. Foto yang besar otomatis dikompresi.</p>
                  </div>

                  {/* Keahlian & Minat */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection("keahlian-minat")}
                      className="w-full min-h-14 px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
                      aria-expanded={openSections["keahlian-minat"]}
                    >
                      <div className="flex items-center gap-3"><Sparkles className="w-5 h-5 text-amber-600" aria-hidden="true" /><h3 className="font-bold text-slate-900 text-sm">Keahlian & Minat</h3></div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ease-out ${openSections["keahlian-minat"] ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    <div className={`overflow-hidden transition-all duration-200 ease-out ${openSections["keahlian-minat"] ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
                      <div className="px-5 pb-5 pt-4 border-t border-slate-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
                          <div>
                            <h4 className="font-semibold text-slate-900 text-xs leading-none mb-3 tracking-wide uppercase">Keahlian</h4>
                            {editing && <input aria-label="Keahlian, pisahkan dengan koma" value={getArrayValue("skills").join(", ")} onChange={(e) => handleEdit("skills", e.target.value.split(",").map((item) => item.trim()).filter(Boolean))} placeholder="Contoh: Microsoft Office, komunikasi" className="mb-3 w-full min-h-11 rounded-lg border border-slate-300 px-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-100" />}
                            {(getArrayValue("skills").length ?? 0) > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {getArrayValue("skills").map((skill: string, i: number) => (
                                  <span key={`${skill}-${i}`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium">
                                    {skill}
                                    {editing && (
                                      <button
                                        type="button"
                                        onClick={() => handleEdit("skills", getArrayValue("skills").filter((_, idx) => idx !== i))}
                                        className="ml-0.5 min-h-6 min-w-6 text-slate-400 hover:text-slate-700 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                        aria-label={`Hapus ${skill}`}
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">Belum ada keahlian</p>
                            )}
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-900 text-xs leading-none mb-3 tracking-wide uppercase">Minat Pekerjaan</h4>
                            {editing && (
                              <div className="mb-3">
                                <InterestPicker selected={interestIds} onChange={(ids) => handleEdit("interests", ids)} />
                              </div>
                            )}
                            {(getArrayValue("interests").length ?? 0) > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {getArrayValue("interests").map((interest: string, i: number) => (
                                  <span key={`${interest}-${i}`} className="inline-flex items-center gap-1">
                                    <InterestChip id={interest} />
                                    {editing && (
                                      <button
                                        type="button"
                                        onClick={() => handleEdit("interests", getArrayValue("interests").filter((_, idx) => idx !== i))}
                                        className="ml-0.5 min-h-6 min-w-6 text-slate-400 hover:text-slate-700 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                        aria-label={`Hapus ${interest}`}
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">Belum ada minat pekerjaan</p>
                            )}
                          </div>
                        </div>
                      </div>
</div>
                      </div>
                    </div>
                  </div>
              </div>
            </div>
          </div>
        </div>

      {photoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-modal-title"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl animate-in zoom-in-95 fade-in duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 id="photo-modal-title" className="text-lg font-semibold text-slate-900">
                Foto Profil
              </h2>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <button
                type="button"
                onClick={() => {
                  photoInputRef.current?.click();
                  setPhotoModalOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-lg transition-colors min-h-[48px]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 flex-shrink-0">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-medium">
                  {photoUploading ? "Memproses foto..." : profilePhoto ? "Ganti Foto" : "Tambah Foto"}
                </span>
              </button>
              {profilePhoto && (
                <button
                  type="button"
                  onClick={handlePhotoDelete}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors min-h-[48px]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600 flex-shrink-0">
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-medium">Hapus Foto</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
