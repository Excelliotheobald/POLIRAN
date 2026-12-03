"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartColumnIncreasing,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserRoundSearch,
  UsersRound,
  X,
} from "lucide-react";
import type {
  AnalyticsRange,
  DashboardApplicant,
  DashboardData,
  DashboardStat,
  JobStatus,
} from "@/types/dashboard";

type MenuId = "dashboard" | "lowongan" | "pelamar" | "statistik" | "notifikasi" | "bantuan";

interface MenuItem {
  id: MenuId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  countKey?: "lowongan" | "pelamar" | "notifikasi";
  available: boolean;
}

const MENU_ITEMS: MenuItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, available: true },
  { id: "lowongan", label: "Lowongan Pekerjaan", icon: BriefcaseBusiness, countKey: "lowongan", available: true },
  { id: "pelamar", label: "Pelamar", icon: UsersRound, countKey: "pelamar", available: true },
  { id: "statistik", label: "Statistik", icon: ChartColumnIncreasing, available: true },
  { id: "notifikasi", label: "Notifikasi", icon: Bell, countKey: "notifikasi", available: true },
  { id: "bantuan", label: "Bantuan & Sumber Daya", icon: HelpCircle, available: true },
];

const SECONDARY_MENU: MenuItem[] = [
  { id: "dashboard", label: "Pengaturan", icon: Settings, available: false },
];

const ANALYTICS_RANGES: AnalyticsRange[] = ["7 Bulan", "30 Hari", "12 Bulan"];
const JOB_FILTERS: Array<"Semua" | JobStatus> = ["Semua", "Aktif", "Draf"];

const TONE: Record<string, { tile: string; soft: string; text: string; bar: string }> = {
  navy: { tile: "bg-[#142540] text-white", soft: "bg-slate-100 text-[#142540]", text: "text-[#142540]", bar: "bg-[#142540]" },
  gold: { tile: "bg-[#fbbf24] text-[#142540]", soft: "bg-amber-50 text-[#b45309]", text: "text-[#b45309]", bar: "bg-[#fbbf24]" },
  green: { tile: "bg-emerald-500 text-white", soft: "bg-emerald-50 text-emerald-700", text: "text-emerald-700", bar: "bg-emerald-500" },
  blue: { tile: "bg-blue-500 text-white", soft: "bg-blue-50 text-blue-700", text: "text-blue-700", bar: "bg-blue-500" },
};

function tone(key: string) {
  return TONE[key] ?? TONE.navy;
}

function badge(status: string) {
  if (status === "Aktif" || status === "Diterima") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (status === "Draf" || status === "Ditinjau") return "bg-amber-50 text-amber-700 border-amber-200";
  if (status === "Wawancara" || status === "Naik") return "bg-blue-50 text-blue-700 border-blue-200";
  if (status === "Ditolak" || status === "Ditutup" || status === "Perlu Perhatian") return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-slate-50 text-slate-700 border-slate-200";
}

function useOutside<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open, close]);
  return ref;
}

function Empty({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
      <p className="text-[13px] font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-[11px] text-slate-500">{description}</p>
    </div>
  );
}

function Section({
  id,
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  id?: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-24 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#142540]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-foreground">{title}</h2>
          {subtitle ? <p className="text-[11px] text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  briefcase: BriefcaseBusiness,
  users: UsersRound,
  chart: ChartColumnIncreasing,
  bell: Bell,
  check: CheckCircle2,
  award: Award,
  target: Target,
  book: BookOpen,
  calendar: CalendarDays,
  message: MessageSquareText,
  sparkles: Sparkles,
  search: UserRoundSearch,
  building: Building2,
  file: FileText,
};

function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? BriefcaseBusiness;
  return <Icon className={className} />;
}

function Progress({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      <div className="h-full rounded-full bg-gradient-to-r from-[#142540] to-[#fbbf24]" style={{ width: `${safe}%` }} />
    </div>
  );
}

function MiniBars({ toneKey }: { toneKey: string }) {
  const c = tone(toneKey).bar;
  const hs = [35, 52, 44, 68, 58, 82];
  return (
    <div className="mt-3 flex h-10 items-end gap-1.5" aria-hidden="true">
      {hs.map((h, i) => (
        <span key={i} className={`w-full rounded-sm ${i === hs.length - 1 ? "bg-[#fbbf24]" : `${c} opacity-30`}`} style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("") || "P";
}

function StatCard({ stat, onClick }: { stat: DashboardStat; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card-float transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-nav-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone(stat.tone).soft}`}>
          <DynamicIcon name={stat.icon} className="h-5 w-5" />
        </div>
        {stat.change ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
            <TrendingUp className="h-3 w-3" /> {stat.change}
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-[11px] font-medium text-slate-500">{stat.label}</p>
      <p className="mt-1 text-[26px] font-extrabold tracking-tight text-foreground">{stat.value}</p>
      <p className="text-[11px] text-slate-500">{stat.detail}</p>
      <MiniBars toneKey={stat.tone} />
    </button>
  );
}
function AnalyticsChart({ data }: { data: { label: string; applicants: number; hired: number }[] }) {
  const w = 760;
  const h = 280;
  const pad = { t: 20, r: 20, b: 34, l: 42 };
  const max = Math.max(1, ...data.flatMap((d) => [d.applicants, d.hired]));
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const x = (i: number) => pad.l + (i / Math.max(1, data.length - 1)) * innerW;
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;
  const line = (key: "applicants" | "hired") =>
    data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(" ");
  const area = (key: "applicants" | "hired") => {
    if (data.length === 0) return "";
    const top = data.map((d, i) => `${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(" L ");
    return `M ${x(0).toFixed(1)} ${y(0).toFixed(1)} L ${top} L ${x(data.length - 1).toFixed(1)} ${y(0).toFixed(1)} Z`;
  };
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  return (
    <div className="mt-5">
      {data.length === 0 ? (
        <Empty title="Belum ada data statistik" description="Data analitik akan muncul saat tersedia dari API." />
      ) : (
        <>
          <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Grafik statistik pelamar bulanan">
            <defs>
              <linearGradient id="gNavy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#142540" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#142540" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((t) => {
              const yy = y(t);
              return (
                <g key={t}>
                  <line x1={pad.l} x2={w - pad.r} y1={yy} y2={yy} stroke="#e2e8f0" strokeDasharray="4 6" />
                  <text x={pad.l - 10} y={yy + 4} textAnchor="end" fontSize="10" fill="#64748b">{t}</text>
                </g>
              );
            })}
            <path d={area("applicants")} fill="url(#gNavy)" />
            <path d={area("hired")} fill="url(#gGold)" />
            <path d={line("applicants")} fill="none" stroke="#142540" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d={line("hired")} fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {data.map((d, i) => (
              <g key={d.label}>
                <circle cx={x(i)} cy={y(d.applicants)} r="4" fill="#fff" stroke="#142540" strokeWidth="2" />
                <circle cx={x(i)} cy={y(d.hired)} r="4" fill="#fff" stroke="#fbbf24" strokeWidth="2" />
                <text x={x(i)} y={h - 12} textAnchor="middle" fontSize="10" fill="#64748b">{d.label}</text>
              </g>
            ))}
          </svg>
          <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#142540]" /> Pelamar</span>
            <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" /> Diproses/Diterima</span>
          </div>
        </>
      )}
    </div>
  );
}

function ApplicantModal({ applicant, onClose }: { applicant: DashboardApplicant | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!applicant) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [applicant, onClose]);
  if (!applicant) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Detail pelamar ${applicant.name}`}>
      <div className="absolute inset-0 bg-[#142540]/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#142540] text-xl font-bold text-white">{initials(applicant.name)}</div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-foreground">{applicant.name}</h3>
              <p className="text-[12px] text-slate-500">{applicant.position}</p>
              <span className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${badge(applicant.status)}`}>{applicant.status}</span>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup detail pelamar" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid grid-cols-1 gap-3 px-5 py-5 sm:grid-cols-2 sm:px-6">
          {[
            ["Email", applicant.email || "-"],
            ["Telepon", applicant.phone || "-"],
            ["Lokasi", applicant.city || "-"],
            ["Pendidikan", applicant.education || "-"],
            ["Pengalaman", applicant.experience || "-"],
            ["Dilamar", applicant.appliedAt || "-"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
              <p className="mt-1 text-[12px] font-medium text-slate-700 break-words">{value}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Tutup</button>
          <button type="button" onClick={() => { toast.success(`Jadwal wawancara untuk ${applicant.name} disiapkan.`); onClose(); }} className="rounded-xl bg-[#fbbf24] px-4 py-2.5 text-[12px] font-bold text-[#142540] hover:bg-[#f59e0b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142540]">Jadwalkan Wawancara</button>
        </div>
      </div>
    </div>
  );
}
export default function CompanyDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<MenuId>("dashboard");
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState<"Semua" | JobStatus>("Semua");
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>("7 Bulan");
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState<DashboardApplicant | null>(null);

  const notifRef = useOutside<HTMLDivElement>(notifOpen, () => setNotifOpen(false));
  const profileRef = useOutside<HTMLDivElement>(profileOpen, () => setProfileOpen(false));

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/dashboard", { cache: "no-store" });
        if (!res.ok) throw new Error("Gagal memuat data dashboard.");
        const json = (await res.json()) as DashboardData;
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!mobileSidebar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileSidebar(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileSidebar]);

  const company = useMemo(() => {
    const c = data?.company;
    return {
      name: c?.name || process.env.NEXT_PUBLIC_COMPANY_NAME || "Perusahaan",
      shortName: c?.shortName || process.env.NEXT_PUBLIC_COMPANY_SHORT_NAME || c?.name || process.env.NEXT_PUBLIC_COMPANY_NAME || "Perusahaan",
      tagline: c?.tagline || process.env.NEXT_PUBLIC_COMPANY_TAGLINE || "Kelola rekrutmen dan talenta Anda bersama POLIRAN.",
      industry: c?.industry || process.env.NEXT_PUBLIC_COMPANY_INDUSTRY || "Industri belum diatur",
      location: c?.location || process.env.NEXT_PUBLIC_COMPANY_LOCATION || "Lokasi belum diatur",
      logo: c?.logo || process.env.NEXT_PUBLIC_COMPANY_LOGO || "",
    };
  }, [data]);

  const q = search.trim().toLowerCase();
  const matches = useCallback((...values: Array<string | number | undefined>) => !q || values.some((v) => String(v ?? "").toLowerCase().includes(q)), [q]);

  const filteredJobs = useMemo(() => (data?.jobs ?? []).filter((j) => (jobFilter === "Semua" || j.status === jobFilter) && matches(j.title, j.location, j.employmentType, j.status, j.salary)), [data, jobFilter, matches]);
  const filteredApplicants = useMemo(() => (data?.applicants ?? []).filter((a) => matches(a.name, a.position, a.status, a.city, a.email)), [data, matches]);
  const filteredCandidates = useMemo(() => (data?.candidates ?? []).filter((c) => matches(c.name, c.education, c.matchedPosition, c.location, c.skills.join(" "))), [data, matches]);
  const filteredEvents = useMemo(() => (data?.events ?? []).filter((e) => matches(e.title, e.detail, e.time)), [data, matches]);
  const filteredPerformance = useMemo(() => (data?.performance ?? []).filter((p) => matches(p.title, p.status, p.trend)), [data, matches]);
  const filteredAchievements = useMemo(() => (data?.achievements ?? []).filter((a) => matches(a.label, a.value, a.description)), [data, matches]);
  const filteredTeam = useMemo(() => (data?.team ?? []).filter((t) => matches(t.name, t.role, t.status)), [data, matches]);
  const filteredResources = useMemo(() => (data?.resources ?? []).filter((r) => matches(r.title, r.description, r.category)), [data, matches]);
  const filteredActivities = useMemo(() => (data?.activities ?? []).filter((a) => matches(a.title, a.date, a.month, a.time, a.type)), [data, matches]);

  const searchCount = filteredJobs.length + filteredApplicants.length + filteredCandidates.length + filteredEvents.length + filteredPerformance.length + filteredAchievements.length + filteredTeam.length + filteredResources.length + filteredActivities.length;

  const scrollToId = (id: string) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onMenu = (item: MenuItem) => {
    if (!item.available) {
      toast.info(`${item.label} belum tersedia pada implementasi awal ini.`);
      setMobileSidebar(false);
      return;
    }
    setActiveMenu(item.id);
    setMobileSidebar(false);
    if (item.id === "dashboard") scrollToId("top");
    if (item.id === "lowongan") scrollToId("lowongan");
    if (item.id === "pelamar") scrollToId("pelamar-terbaru");
    if (item.id === "statistik") scrollToId("statistik");
    if (item.id === "bantuan") scrollToId("bantuan");
    if (item.id === "notifikasi") {
      setNotifOpen(true);
      scrollToId("top");
    }
  };

  const activeLabel = MENU_ITEMS.find((m) => m.id === activeMenu)?.label ?? "Dashboard";
  const navCounts = data?.navCounts ?? { lowongan: 0, pelamar: 0, notifikasi: 0 };
  const notificationCount = data?.notificationCount ?? 0;
  const analytics = useMemo(() => data?.analytics?.[analyticsRange] ?? [], [data, analyticsRange]);
  const analyticsSummary = useMemo(() => {
    const total = analytics.reduce((a, p) => a + p.applicants, 0);
    const hired = analytics.reduce((a, p) => a + p.hired, 0);
    const rate = total ? Math.round((hired / total) * 100) : 0;
    return { total, hired, rate };
  }, [analytics]);

  const unavailable = (label: string) => toast.info(`${label} belum tersedia pada implementasi awal ini.`);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-[#fbbf24] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#142540]">Lewati ke konten utama</a>

      {mobileSidebar ? <div className="fixed inset-0 z-40 bg-[#142540]/35 backdrop-blur-[1px] lg:hidden" onClick={() => setMobileSidebar(false)} /> : null}

      <aside className={`fixed inset-y-0 left-0 z-50 w-[256px] border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${mobileSidebar ? "translate-x-0" : "-translate-x-full"}`} aria-label="Sidebar navigasi dashboard perusahaan">
        <div className="relative flex h-[76px] items-center gap-3 overflow-hidden bg-gradient-to-br from-[#142540] to-[#0f1e36] px-5 text-white">
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10" />
          <div className="absolute -left-6 bottom-0 h-16 w-16 rounded-full bg-[#fbbf24]/10" />
          {company.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={company.logo} alt={company.name} className="relative h-10 w-10 rounded-xl bg-white/10 object-contain p-1" />
          ) : <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><ShieldCheck className="h-6 w-6 text-[#fbbf24]" /></div>}
          <div className="relative min-w-0">
            <p className="text-sm font-bold tracking-[0.16em]">POLIRAN</p>
            <p className="truncate text-[10px] text-slate-300">Dashboard Perusahaan</p>
          </div>
          <button type="button" className="ml-auto rounded-lg p-1.5 text-slate-200 hover:bg-white/10 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]" aria-label="Tutup sidebar" onClick={() => setMobileSidebar(false)}><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex h-[calc(100vh-76px)] flex-col px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu Utama</p>
          <div className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeMenu === item.id;
              const count = item.countKey ? navCounts[item.countKey] : undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMenu(item)}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] ${active ? "bg-slate-50 text-[#142540]" : "text-slate-600 hover:bg-slate-50 hover:text-[#142540]"}`}
                >
                  {active ? <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#fbbf24]" /> : null}
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${active ? "bg-[#142540] text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-[#142540]"}`}><Icon className="h-4 w-4" /></span>
                  <span className="flex-1">{item.label}</span>
                  {typeof count === "number" ? <span className="rounded-full bg-[#fbbf24] px-2 py-0.5 text-[10px] font-bold text-[#142540]">{count}</span> : null}
                </button>
              );
            })}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Lainnya</p>
            {SECONDARY_MENU.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.label} type="button" onClick={() => onMenu(item)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-[#142540] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon className="h-4 w-4" /></span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142540] text-xs font-bold text-white">{initials(company.shortName)}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-foreground">{company.shortName}</p>
                <p className="text-[11px] text-slate-500">Akun Perusahaan</p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" title="Online" />
            </div>
          </div>
        </nav>
      </aside>
      <div className="lg:pl-[256px]">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-[76px] max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-7">
            <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]" aria-label="Buka sidebar" onClick={() => setMobileSidebar(true)}><Menu className="h-5 w-5" /></button>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400">Ruang Kerja <span className="mx-1">›</span> <span className="text-slate-600">{activeLabel}</span></p>
              <h1 className="truncate text-[17px] font-bold tracking-tight text-foreground">Dashboard Perusahaan</h1>
            </div>

            <div className="mx-auto hidden w-full max-w-[380px] md:block">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari lowongan, pelamar, kandidat..." aria-label="Pencarian global dashboard" className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-[12px] text-slate-700 placeholder:text-slate-400 focus:border-[#fbbf24] focus:outline-none focus:ring-2 focus:ring-[#fbbf24]/30" />
                {search ? <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><X className="h-4 w-4" /></button> : null}
              </div>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <div className="relative" ref={notifRef}>
                <button type="button" aria-label="Buka notifikasi" aria-haspopup="menu" aria-expanded={notifOpen} onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                  <Bell className="h-5 w-5" />
                  {notificationCount > 0 ? <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#fbbf24] px-1 py-0.5 text-center text-[10px] font-bold text-[#142540]">{notificationCount}</span> : null}
                </button>
                {notifOpen ? (
                  <div role="menu" className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-nav-shadow">
                    <p className="px-1 pb-2 text-[12px] font-semibold text-foreground">Notifikasi</p>
                    {notificationCount === 0 ? <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-[11px] text-slate-500">Belum ada notifikasi baru.</p> : <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-[11px] text-slate-500">{notificationCount} notifikasi tersedia.</p>}
                  </div>
                ) : null}
              </div>

              <div className="relative" ref={profileRef}>
                <button type="button" aria-label="Buka menu profil" aria-haspopup="menu" aria-expanded={profileOpen} onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                  {company.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo} alt="" className="h-8 w-8 rounded-lg object-contain" />
                  ) : <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#142540]"><Building2 className="h-4 w-4" /></div>}
                  <span className="hidden max-w-[120px] truncate text-[12px] font-semibold text-slate-700 sm:block">{company.shortName}</span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {profileOpen ? (
                  <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-nav-shadow">
                    <div className="px-3 py-2">
                      <p className="truncate text-[12px] font-semibold text-foreground">{company.name}</p>
                      <p className="text-[11px] text-slate-500">{company.industry}</p>
                    </div>
                    <button type="button" onClick={() => unavailable("Pengaturan akun")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><Settings className="h-4 w-4" /> Pengaturan</button>
                    <button type="button" onClick={() => unavailable("Keluar")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><LogOut className="h-4 w-4" /> Keluar</button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 px-4 py-3 md:hidden sm:px-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari data dashboard..." aria-label="Pencarian global dashboard mobile" className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-[12px] focus:border-[#fbbf24] focus:outline-none focus:ring-2 focus:ring-[#fbbf24]/30" />
              {search ? <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button> : null}
            </div>
          </div>
        </header>

        <main id="main-content" className="mx-auto max-w-[1600px] px-4 pb-12 pt-6 sm:px-6 lg:px-7">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card-float" role="status" aria-live="polite">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#142540]" />
              <p className="mt-4 text-[13px] font-semibold text-slate-700">Memuat dashboard perusahaan...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center" role="status" aria-live="polite">
              <p className="text-[13px] font-semibold text-rose-700">Gagal memuat dashboard</p>
              <p className="mt-1 text-[11px] text-rose-600">{error}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {q ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card-float" role="status" aria-live="polite">
                  <p className="text-[12px] text-slate-600"><span className="font-semibold text-foreground">{searchCount}</span> item ditemukan untuk &quot;{search}&quot;</p>
                  <button type="button" onClick={() => setSearch("")} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Hapus pencarian</button>
                </div>
              ) : null}
              <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f1e36] via-[#142540] to-[#274a7b] p-5 text-white shadow-nav-shadow sm:p-7 lg:min-h-[218px]">
                <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-white/5" />
                <div className="absolute -right-16 top-0 h-52 w-52 rounded-full bg-[#fbbf24]/10" />
                <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
                  <div>
                    <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200">Dashboard Perusahaan</span>
                    <h2 className="mt-4 max-w-2xl text-2xl font-bold tracking-tight sm:text-[30px] sm:leading-[1.15]">Selamat Datang, {company.name}!</h2>
                    <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-slate-200/90 sm:text-[12px]">{company.tagline}</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button type="button" onClick={() => unavailable("Buat Lowongan Baru")} className="inline-flex items-center gap-2 rounded-xl bg-[#fbbf24] px-4 py-2.5 text-[12px] font-bold text-[#142540] hover:bg-[#f59e0b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><BriefcaseBusiness className="h-4 w-4" /> Buat Lowongan Baru</button>
                      <button type="button" onClick={() => scrollToId("lowongan")} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Lihat Lowongan Saya <ArrowUpRight className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <div className="relative hidden lg:block">
                    <div className="relative ml-auto h-[170px] w-full max-w-[320px] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/0 p-4">
                      <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-[#fbbf24]/20" />
                      <div className="absolute left-4 top-4 rounded-full bg-[#fbbf24] px-3 py-1 text-[10px] font-bold text-[#142540]">{data?.applicants.length ?? 0} pelamar</div>
                      <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-slate-200 bg-white p-4 text-slate-800 shadow-card-float">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Lowongan aktif</p>
                        <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#142540]">{data?.jobs.filter((j) => j.status === "Aktif").length ?? 0}</p>
                        <p className="text-[11px] text-slate-500">Posisi sedang tayang</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {(data?.stats ?? []).length === 0 ? <div className="col-span-full"><Empty title="Belum ada ringkasan statistik" description="Kartu ringkasan akan muncul saat data tersedia." /></div> : (data?.stats ?? []).map((stat) => <StatCard key={stat.id} stat={stat} onClick={() => toast.info(`${stat.label}: ${stat.value}`)} />)}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                <Section icon={Sparkles} title="Aksi Cepat" subtitle="Pintasan operasional harian perusahaan." />
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {(data?.quickActions ?? []).length === 0 ? <div className="col-span-full"><Empty title="Belum ada aksi cepat" description="Aksi cepat akan ditampilkan dari konfigurasi dashboard." /></div> : (data?.quickActions ?? []).map((a) => {
                    return (
                      <button key={a.id} type="button" onClick={() => toast.info(a.label)} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-nav-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone(a.tone).soft}`}><DynamicIcon name={a.icon} className="h-5 w-5" /></div>
                        <div className="min-w-0 flex-1"><p className="text-[12px] font-bold text-foreground">{a.label}</p><p className="truncate text-[11px] text-slate-500">{a.description}</p></div>
                        <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#142540]" />
                      </button>
                    );
                  })}
                </div>
              </section>
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-6">
                  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                    <Section id="lowongan" icon={BriefcaseBusiness} title="Lowongan Pekerjaan Saya" subtitle="Kelola lowongan aktif dan draf perusahaan." action={
                      <div className="flex flex-wrap gap-2">
                        {JOB_FILTERS.map((f) => (
                          <button key={f} type="button" aria-pressed={jobFilter === f} onClick={() => setJobFilter(f)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] ${jobFilter === f ? "bg-[#142540] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{f}</button>
                        ))}
                      </div>
                    } />
                    <div className="mt-4 space-y-3">
                      {filteredJobs.length === 0 ? <Empty title="Tidak ada lowongan" description={q || jobFilter !== "Semua" ? "Coba ubah filter atau kata kunci pencarian." : "Belum ada lowongan yang tersedia."} /> : filteredJobs.map((job) => (
                        <div key={job.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:shadow-sm sm:flex-row sm:items-center">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#142540]"><BriefcaseBusiness className="h-5 w-5" /></div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[13px] font-bold text-foreground">{job.title}</p>
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge(job.status)}`}>{job.status}</span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location || "-"}</span>
                              <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{job.employmentType || "-"}</span>
                              <span className="inline-flex items-center gap-1"><UsersRound className="h-3.5 w-3.5" />{job.applicants} pelamar</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => toast.info(`Kelola lowongan: ${job.title}`)} className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Kelola</button>
                            <button type="button" aria-label={`Menu lowongan ${job.title}`} onClick={() => unavailable(`Menu ${job.title}`)} className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"><Settings className="h-4 w-4" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                    <Section icon={UserRoundSearch} title="Rekomendasi Talenta Siap Salur" subtitle="Kandidat yang cocok dengan kebutuhan perusahaan." action={<span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[10px] font-semibold text-amber-700"><Sparkles className="h-3.5 w-3.5" /> Prioritas POLIRAN</span>} />
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {filteredCandidates.length === 0 ? <div className="col-span-full"><Empty title="Belum ada rekomendasi talenta" description={q ? "Tidak ada kandidat yang cocok dengan pencarian." : "Rekomendasi akan tampil saat data kandidat tersedia."} /></div> : filteredCandidates.map((c) => (
                        <div key={c.id} className="rounded-2xl border border-slate-200 p-4">
                          <div className="flex items-start gap-3">
                            <div className="relative flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-[#142540]">
                              {initials(c.name)}
                              <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 text-emerald-500"><BadgeCheck className="h-5 w-5 fill-emerald-500 text-white" /></span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="truncate text-[13px] font-bold text-foreground">{c.name}</p>
                                  <p className="truncate text-[11px] text-slate-500">{c.matchedPosition || c.education}</p>
                                </div>
                                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-[#142540]">{c.compatibility}% cocok</span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-500">{c.location}{c.experience ? ` • ${c.experience}` : ""}</p>
                            </div>
                          </div>
                          <div className="mt-3"><Progress value={c.compatibility} /></div>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {c.skills.slice(0, 4).map((s) => <span key={s} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">{s}</span>)}
                          </div>
                          <button type="button" onClick={() => toast.info(`Profil ${c.name}`)} className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Lihat Profil</button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                    <Section id="statistik" icon={ChartColumnIncreasing} title="Statistik Pelamar Bulanan" subtitle="Pantau tren pelamar dan proses rekrutmen." action={
                      <div className="flex flex-wrap gap-2">
                        {ANALYTICS_RANGES.map((r) => (
                          <button key={r} type="button" aria-pressed={analyticsRange === r} onClick={() => setAnalyticsRange(r)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24] ${analyticsRange === r ? "bg-[#142540] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{r}</button>
                        ))}
                      </div>
                    } />
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {[
                        { label: "Total Pelamar", value: analyticsSummary.total },
                        { label: "Diproses", value: analyticsSummary.hired },
                        { label: "Tingkat Proses", value: `${analyticsSummary.rate}%` },
                      ].map((item) => (
                        <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{item.label}</p>
                          <p className="mt-1 text-lg font-bold tracking-tight text-foreground">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <AnalyticsChart data={analytics} />
                  </section>
                </div>
                <div className="space-y-6">
                  <section id="pelamar-terbaru" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Aktivitas terbaru</p>
                        <h2 className="mt-1 text-[15px] font-bold tracking-tight text-foreground">Pelamar Terbaru</h2>
                      </div>
                      <span className="rounded-full bg-[#fbbf24] px-2.5 py-1 text-[10px] font-bold text-[#142540]">{filteredApplicants.filter((a) => a.status === "Baru").length} baru</span>
                    </div>
                    <div className="mt-4 space-y-2">
                      {filteredApplicants.length === 0 ? <Empty title="Belum ada pelamar" description={q ? "Tidak ada pelamar cocok dengan pencarian." : "Pelamar baru akan muncul di sini."} /> : filteredApplicants.slice(0, 6).map((a) => (
                        <button key={a.id} type="button" onClick={() => setSelectedApplicant(a)} className="flex w-full items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                          <div className="relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-[#142540]">
                            {initials(a.name)}
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-[11px] font-bold text-foreground">{a.name}</p>
                              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge(a.status)}`}>{a.status}</span>
                            </div>
                            <p className="truncate text-[11px] text-slate-500">{a.position}</p>
                            <p className="text-[10px] text-slate-400">{a.appliedAt}</p>
                          </div>
                          <ChevronDown className="h-4 w-4 -rotate-90 text-slate-300" />
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl bg-gradient-to-br from-[#142540] to-[#1d355c] p-5 text-white shadow-nav-shadow">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]"><Target className="h-5 w-5" /></div>
                    <h3 className="mt-4 text-[15px] font-bold tracking-tight">Pendampingan Presisi</h3>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-200">Dapatkan dukungan tim POLIRAN untuk mempercepat proses penyaluran talenta yang tepat.</p>
                    <div className="mt-4 space-y-2 text-[11px] text-slate-100">
                      <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fbbf24]" /> Kurasi kandidat sesuai kebutuhan posisi.</p>
                      <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fbbf24]" /> Pendampingan proses rekrutmen dan verifikasi.</p>
                    </div>
                    <button type="button" onClick={() => unavailable("Pendampingan Presisi")} className="mt-4 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Hubungi Pendamping</button>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                    <Section icon={CalendarDays} title="Agenda Terdekat" subtitle="Jadwal kegiatan rekrutmen." />
                    <div className="mt-4 space-y-3">
                      {filteredEvents.length === 0 ? <Empty title="Belum ada agenda" description={q ? "Tidak ada agenda cocok dengan pencarian." : "Agenda terdekat akan tampil di sini."} /> : filteredEvents.slice(0, 4).map((ev) => (
                        <button key={ev.id} type="button" onClick={() => toast.info(ev.title)} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-blue-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                          <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-100 text-[#142540]"><CalendarDays className="h-4 w-4" /><span className="text-[9px] font-bold">{ev.time.split(" ")[0] || "—"}</span></div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-semibold text-foreground">{ev.title}</p>
                            <p className="truncate text-[11px] text-slate-500">{ev.detail}</p>
                            <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge(ev.tone === "gold" ? "Draf" : ev.tone === "green" ? "Aktif" : "Ditinjau")}`}>{ev.time}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-amber-50 p-5 shadow-card-float">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold text-amber-700"><Sparkles className="h-3.5 w-3.5" /> Program POLIRAN</span>
                    <h3 className="mt-3 text-[14px] font-bold tracking-tight text-foreground">Perluas Jangkauan Rekrutmen Anda</h3>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600">Manfaatkan jaringan POLIRAN untuk menemukan talenta siap kerja yang telah terkurasi.</p>
                    <button type="button" onClick={() => unavailable("Program POLIRAN")} className="mt-4 rounded-xl bg-[#142540] px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-[#0f1e36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Pelajari Program</button>
                  </section>
                </div>
              </div>
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                <Section icon={Clock3} title="Aktivitas Rekrutmen" subtitle="Riwayat aktivitas terbaru tim dan sistem." />
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {filteredActivities.length === 0 ? <div className="col-span-full"><Empty title="Belum ada aktivitas" description={q ? "Tidak ada aktivitas cocok dengan pencarian." : "Aktivitas rekrutmen akan tercatat di sini."} /></div> : filteredActivities.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#142540]"><CheckCircle2 className="h-5 w-5" /></div>
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-foreground">{a.title}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{a.type}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{a.date} {a.month} • {a.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                <Section icon={Award} title="Pencapaian Bulan Ini" subtitle="Target dan capaian rekrutmen perusahaan." />
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {filteredAchievements.length === 0 ? <div className="col-span-full"><Empty title="Belum ada pencapaian" description={q ? "Tidak ada pencapaian cocok dengan pencarian." : "Pencapaian akan tampil saat data tersedia."} /></div> : filteredAchievements.map((a) => {
                    return (
                      <button key={a.id} type="button" onClick={() => toast.info(a.label)} className="rounded-2xl border border-slate-200 p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-nav-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone(a.tone).soft}`}><DynamicIcon name={a.icon} className="h-5 w-5" /></div>
                        <p className="mt-3 text-[11px] font-medium text-slate-500">{a.label}</p>
                        <p className="mt-1 text-xl font-bold tracking-tight text-foreground">{a.value}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{a.description}</p>
                        <div className="mt-3"><Progress value={a.progress} /></div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                <Section icon={ChartColumnIncreasing} title="Kinerja Lowongan" subtitle="Performa tayangan, pelamar, dan wawancara." action={<button type="button" onClick={() => unavailable("Ekspor CSV")} className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Ekspor CSV</button>} />
                <div className="mt-4 overflow-x-auto">
                  <div className="min-w-[720px]">
                    <div className="grid grid-cols-[1.4fr_.7fr_.7fr_.7fr_1fr] gap-3 border-b border-slate-200 px-2 pb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      <span>Posisi</span><span>Tayangan</span><span>Pelamar</span><span>Wawancara</span><span>Progres</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {filteredPerformance.length === 0 ? <div className="py-4"><Empty title="Belum ada data kinerja" description={q ? "Tidak ada kinerja lowongan cocok dengan pencarian." : "Data kinerja akan tampil saat tersedia."} /></div> : filteredPerformance.map((p) => (
                        <button key={p.id} type="button" onClick={() => toast.info(`Kinerja: ${p.title}`)} className="grid w-full grid-cols-[1.4fr_.7fr_.7fr_.7fr_1fr] gap-3 px-2 py-3 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#fbbf24]">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold text-foreground">{p.title}</p>
                            <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge(p.status)}`}>{p.status}</span>
                          </div>
                          <span className="text-[12px] text-slate-600">{p.views}</span>
                          <span className="text-[12px] text-slate-600">{p.applicants}</span>
                          <span className="text-[12px] text-slate-600">{p.interviews}</span>
                          <div>
                            <div className="mb-1 flex items-center justify-between text-[10px] text-slate-500"><span>{p.trend}</span><span>{p.progress}%</span></div>
                            <Progress value={p.progress} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <div className="grid gap-6 xl:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                  <Section icon={UsersRound} title="Tim Rekrutmen" subtitle="Anggota tim yang terlibat dalam proses." />
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredTeam.length === 0 ? <div className="col-span-full"><Empty title="Belum ada anggota tim" description={q ? "Tidak ada anggota tim cocok dengan pencarian." : "Data tim rekrutmen akan tampil di sini."} /></div> : filteredTeam.map((t) => (
                      <div key={t.id} className="rounded-2xl border border-slate-200 p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[12px] font-bold text-[#142540]">
                            {initials(t.name)}
                            <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${t.status.toLowerCase().includes("aktif") || t.status.toLowerCase().includes("online") ? "bg-emerald-500" : "bg-slate-300"}`} />
                          </div>
                          <div className="min-w-0"><p className="truncate text-[12px] font-semibold text-foreground">{t.name}</p><p className="truncate text-[11px] text-slate-500">{t.role}</p></div>
                        </div>
                        <p className="mt-3 text-[11px] text-slate-500">{t.tasks} tugas aktif</p>
                        <button type="button" onClick={() => toast.info(`Pesan untuk ${t.name}`)} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Pesan</button>
                      </div>
                    ))}
                  </div>
                </section>

                <section id="bantuan" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-card-float sm:p-5">
                  <Section icon={BookOpen} title="Sumber Daya POLIRAN" subtitle="Panduan dan materi untuk perusahaan mitra." />
                  <div className="mt-4 space-y-3">
                    {filteredResources.length === 0 ? <Empty title="Belum ada sumber daya" description={q ? "Tidak ada sumber daya cocok dengan pencarian." : "Panduan POLIRAN akan tampil di sini."} /> : filteredResources.map((r) => {
                      return (
                        <div key={r.id} className="rounded-2xl border border-slate-200 p-4">
                          <div className="flex items-start gap-3">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone(r.tone).soft}`}><DynamicIcon name={r.icon} className="h-5 w-5" /></div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{r.category}</span>
                                <span className="text-[10px] text-slate-400">{r.readTime}</span>
                              </div>
                              <p className="mt-1 text-[13px] font-bold text-foreground">{r.title}</p>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{r.description}</p>
                              <button type="button" onClick={() => toast.info(`Membuka: ${r.title}`)} className="mt-3 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Baca Panduan</button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
              <footer className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-card-float">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142540] text-[#fbbf24]"><ShieldCheck className="h-5 w-5" /></div>
                    <div>
                      <p className="text-sm font-bold tracking-[0.12em] text-[#142540]">POLIRAN</p>
                      <p className="text-[11px] text-slate-500">Polisi Peduli Pengangguran</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-500">
                    <button type="button" onClick={() => unavailable("Kebijakan Privasi")} className="hover:text-[#142540] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Kebijakan Privasi</button>
                    <button type="button" onClick={() => unavailable("Syarat Layanan")} className="hover:text-[#142540] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Syarat Layanan</button>
                    <button type="button" onClick={() => scrollToId("bantuan")} className="hover:text-[#142540] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]">Pusat Bantuan</button>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-4 text-[11px] text-slate-400">© {new Date().getFullYear()} POLIRAN. Dashboard perusahaan.</div>
              </footer>
            </div>
          )}
        </main>
      </div>

      <ApplicantModal applicant={selectedApplicant} onClose={() => setSelectedApplicant(null)} />

      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] space-y-2" aria-live="polite" role="status" />
    </div>
  );
}
