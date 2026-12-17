"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User, ChevronDown, LayoutDashboard, Menu, X, ChevronRight } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/lowongan-pekerjaan", label: "Lowongan Kerja" },
  { href: "/data-ketenagakerjaan", label: "Data Ketenagakerjaan" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/faq", label: "FAQ" },
];

function MainHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: string;
    hasProfile: boolean;
    profileComplete: boolean;
    displayName?: string | null;
    companyName?: string | null;
    picName?: string | null;
    profileImage?: string | null;
  } | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const router = useRouter();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const dropdownTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadUser = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (cancelled || !data.user) return;
          setUser({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            hasProfile: data.user.hasProfile,
            profileComplete: data.user.profileComplete,
            displayName: data.user.displayName ?? null,
            companyName: data.user.companyName ?? null,
            picName: data.user.picName ?? null,
            profileImage: data.user.profileImage ?? null,
          });
        })
        .catch(() => {});
    };

    loadUser();
    window.addEventListener("poliran-profile-updated", loadUser);
    return () => {
      cancelled = true;
      window.removeEventListener("poliran-profile-updated", loadUser);
    };
  }, [pathname]);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const photoKey = `poliran-profile-photo-${user.id}`;
    const serverPhoto = user?.profileImage ?? null;
    const syncPhoto = () => {
      if (serverPhoto) {
        setProfilePhoto(serverPhoto);
        return;
      }
      try {
        setProfilePhoto(window.localStorage.getItem(photoKey));
      } catch {
        setProfilePhoto(null);
      }
    };

    syncPhoto();
    window.addEventListener("storage", syncPhoto);
    window.addEventListener("profile-photo-updated", syncPhoto);
    return () => {
      window.removeEventListener("storage", syncPhoto);
      window.removeEventListener("profile-photo-updated", syncPhoto);
    };
  }, [user?.id, user?.profileImage]);

  const handleLogout = async () => {
    const res = await fetch("/api/logout", { method: "POST" });
    if (res.ok) {
      setUser(null);
      setProfilePhoto(null);
      router.push("/");
      router.refresh();
    }
  };

  const handleProfileClick = () => {
    if (user?.role === "JOB_SEEKER") {
      router.push("/profil");
    } else if (user?.role === "COMPANY") {
      router.push("/dashboard/perusahaan/profil");
    }
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleDashboardClick = () => {
    if (user?.role === "JOB_SEEKER") {
      router.push("/dashboard/pelamar");
    } else if (user?.role === "COMPANY") {
      router.push("/dashboard/perusahaan");
    }
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const closeDropdown = useCallback(() => {
    setDropdownOpen(false);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    mobileMenuTriggerRef.current?.focus();
  }, []);

  const toggleDropdown = useCallback(() => {
    setDropdownOpen((prev) => !prev);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    const nextOpen = !mobileMenuOpen;
    setMobileMenuOpen(nextOpen);
    if (nextOpen) {
      lastFocusedElementRef.current = document.activeElement as HTMLElement;
    } else if (lastFocusedElementRef.current) {
      lastFocusedElementRef.current.focus();
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        !dropdownTriggerRef.current?.contains(target)
      ) {
        closeDropdown();
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        !mobileMenuTriggerRef.current?.contains(target)
      ) {
        closeMobileMenu();
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [closeDropdown, closeMobileMenu]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dropdownOpen) closeDropdown();
        if (mobileMenuOpen) closeMobileMenu();
      }
      if (e.key === "Tab" && dropdownOpen && dropdownRef.current) {
        const focusableElements = dropdownRef.current.querySelectorAll<
          HTMLElement
        >('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
      if (e.key === "Tab" && mobileMenuOpen && mobileMenuRef.current) {
        const focusableElements = mobileMenuRef.current.querySelectorAll<
          HTMLElement
        >('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [dropdownOpen, mobileMenuOpen, closeDropdown, closeMobileMenu]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    if (desktopQuery.matches) return;

    const previousOverflow = document.body.style.overflow;
    const closeMenuOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    desktopQuery.addEventListener("change", closeMenuOnDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      desktopQuery.removeEventListener("change", closeMenuOnDesktop);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const headerBg = isHomePage
    ? mobileMenuOpen
      ? "bg-[#0f1f38] border-b border-slate-700/40"
      : scrolled
        ? "bg-[#0f1f38]/95 backdrop-blur-lg border-b border-slate-700/40"
        : "bg-transparent backdrop-blur-0 border-b border-transparent"
    : "bg-[#0A192F] border-b border-slate-800";

  const navLinkClass = (isActive: boolean) =>
    `relative min-h-11 whitespace-nowrap rounded-lg px-2 py-2.5 text-sm font-medium transition-colors xl:px-3 ${
      isActive
        ? "text-white font-semibold"
        : isHomePage
        ? "text-slate-200 hover:text-amber-400"
        : "text-slate-200 hover:text-amber-400"
    }`;

  const mobileNavLinkClass = (isActive: boolean) =>
    `block w-full py-3 px-4 text-base font-medium rounded-lg transition-colors ${
      isActive
        ? "bg-amber-500/10 text-amber-400 font-semibold"
        : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
    }`;

  const userMenuButtonClass =
    "flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-150 bg-white hover:bg-slate-50 border border-slate-100 text-slate-950 shadow-sm min-h-[44px]";

  const userRoleBadgeClass = user?.role === "JOB_SEEKER"
    ? "bg-amber-50 text-amber-700"
    : "bg-blue-50 text-blue-700";

  const userRoleLabel = user?.role === "JOB_SEEKER" ? "Pelamar" : "Perusahaan";
  const primaryAccountName = user?.role === "COMPANY"
    ? (user.displayName || user.companyName || user.name)
    : (user?.name ?? "");

  const loginLinkClass =
    "bg-[#132238] text-white border border-[#243B53] hover:bg-[#243B53] hover:border-[#243B53] shadow-sm hover:shadow-md";

  const registerLinkClass =
    "bg-amber-400 text-[#132238] hover:bg-amber-300 border border-amber-300 shadow-sm hover:shadow-md";

  return (
    <header
      data-purpose="site-navigation"
      suppressHydrationWarning
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ease-out ${headerBg}`}
      role="banner"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 h-20 flex items-center justify-between">
        {/* Brand Logo & Identity */}
        <Link
          className="flex flex-shrink-0 items-center gap-3"
          href="/"
          aria-label="POLIRAN - Kembali ke beranda"
        >
          <div className="flex-shrink-0">
            <img
              src="/polri.png"
              alt=""
              className="w-10 h-10"
              aria-hidden="true"
            />
          </div>
          <div
            className={`w-px h-10 mx-2 aria-hidden ${
              isHomePage ? "bg-white/40" : "bg-white/20"
            } hidden sm:block`}
          />
          <div className="flex h-10 min-w-0 flex-col justify-center">
            <span className="text-base font-extrabold leading-none tracking-wider text-white sm:text-lg">
              POLIRAN
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium tracking-wide text-slate-300 sm:block">
              Polisi Peduli Pengangguran
            </span>
          </div>
        </Link>

        {/* Center Navigation Links - Desktop */}
        <nav
          className="hidden lg:flex items-center gap-1 xl:gap-2"
          aria-label="Navigasi utama"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.label}
                className={navLinkClass(isActive)}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action CTA Buttons - Desktop */}
        <div className="hidden lg:flex items-center gap-6">
          {user ? (
            <div className="relative user-menu" ref={dropdownRef}>
              <button
                ref={dropdownTriggerRef}
                onClick={toggleDropdown}
                className={userMenuButtonClass}
                aria-label={`Menu pengguna, ${user.name}`}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 font-bold flex-shrink-0 overflow-hidden">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="" className="h-full w-full object-cover" />
                  ) : user.hasProfile ? (
                    <User className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <span className="text-sm">{getInitials(primaryAccountName)}</span>
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium truncate max-w-[120px]">
                  {primaryAccountName}
                </span>
                <ChevronDown
                  className={`w-4 h-4 flex-shrink-0 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50 animate-in fade-in-0 zoom-in-95"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {primaryAccountName}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {user.email}
                    </p>
                    {user.role === "COMPANY" && user.picName ? (
                      <p className="text-xs text-slate-500 truncate mt-0.5">PIC: {user.picName}</p>
                    ) : null}
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-2 ${userRoleBadgeClass}`}>
                      {userRoleLabel}
                    </span>
                  </div>
                  {user.role === "JOB_SEEKER" && (
                    <button
                      onClick={handleProfileClick}
                      className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 min-h-[44px]"
                      role="menuitem"
                    >
                      <User className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                      Profil
                    </button>
                  )}
                  {(user.role === "JOB_SEEKER" || user.role === "COMPANY") && (
                    <button
                      onClick={handleDashboardClick}
                      className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 min-h-[44px]"
                      role="menuitem"
                    >
                      <LayoutDashboard className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                      {user.role === "COMPANY" ? "Dashboard Perusahaan" : "Dashboard Pelamar"}
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 min-h-[44px]"
                    role="menuitem"
                  >
                    <LogOut className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                className={`px-5 py-2.5 text-xs font-semibold rounded-full transition-all duration-150 min-h-[44px] flex items-center justify-center ${loginLinkClass}`}
                href="/login"
              >
                Masuk
              </Link>
              <Link
                className={`px-6 py-2.5 text-xs font-semibold rounded-full flex items-center space-x-2 transition-all duration-150 min-h-[44px] ${registerLinkClass}`}
                href="/register"
              >
                <i className="fa-solid fa-user-plus text-[11px]" aria-hidden="true" />
                <span>Daftar</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          ref={mobileMenuTriggerRef}
          onClick={toggleMobileMenu}
          className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors min-h-[44px] min-w-[44px]"
          aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          type="button"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Menu className="w-6 h-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Menu - Always rendered, animated with transform */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        className="lg:hidden fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#091526] transition-transform duration-300 ease-out"
        role="navigation"
        aria-label="Menu navigasi mobile"
        style={{
          transform: mobileMenuOpen ? "translateX(0)" : "translateX(100%)",
        }}
      >
        <div className="flex h-full flex-col">
          {/* Mobile Menu Header with Back Button */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <img
                src="/polri.png"
                alt=""
                className="w-8 h-8"
                aria-hidden="true"
              />
              <span className="text-lg font-extrabold tracking-wider text-white leading-none">
                POLIRAN
              </span>
            </div>
            <button
              onClick={closeMobileMenu}
              className="flex items-center justify-center w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors min-h-[44px] min-w-[44px]"
              aria-label="Tutup menu navigasi"
              type="button"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Menu Content */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <nav aria-label="Navigasi utama mobile">
              <ul className="space-y-1" role="list">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <li key={link.label}>
                      <Link
                        className={mobileNavLinkClass(isActive)}
                        href={link.href}
                        onClick={closeMobileMenu}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
              {user ? (
                <div className="space-y-3">
                  <div className="px-2">
                    <p className="text-sm font-semibold text-white">{primaryAccountName}</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{user.email}</p>
                    {user.role === "COMPANY" && user.picName ? (
                      <p className="text-xs text-slate-400 truncate mt-0.5">PIC: {user.picName}</p>
                    ) : null}
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-2 ${userRoleBadgeClass}`}>
                      {userRoleLabel}
                    </span>
                  </div>
                  {user.role === "JOB_SEEKER" && (
                    <button
                      onClick={handleProfileClick}
                      className="w-full px-4 py-3 text-left text-base text-slate-300 hover:bg-slate-800/50 hover:text-white rounded-lg flex items-center gap-3 transition-colors min-h-[48px]"
                    >
                      <User className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      Profil
                    </button>
                  )}
                  {(user.role === "JOB_SEEKER" || user.role === "COMPANY") && (
                    <button
                      onClick={handleDashboardClick}
                      className="w-full px-4 py-3 text-left text-base text-slate-300 hover:bg-slate-800/50 hover:text-white rounded-lg flex items-center gap-3 transition-colors min-h-[48px]"
                    >
                      <LayoutDashboard className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      {user.role === "COMPANY" ? "Dashboard Perusahaan" : "Dashboard Pelamar"}
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left text-base text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg flex items-center gap-3 transition-colors min-h-[48px]"
                  >
                    <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link
                    className={`flex w-full min-h-[48px] items-center justify-center rounded-lg px-4 py-3 text-base font-semibold transition-colors ${loginLinkClass}`}
                    href="/login"
                    onClick={closeMobileMenu}
                  >
                    Masuk
                  </Link>
                  <Link
                    className={`w-full px-4 py-3 text-base font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all min-h-[48px] ${registerLinkClass}`}
                    href="/register"
                    onClick={closeMobileMenu}
                  >
                    <i className="fa-solid fa-user-plus text-sm" aria-hidden="true" />
                    <span>Daftar</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div
        className="lg:hidden fixed inset-0 z-40 bg-black/50 transition-opacity duration-200"
          style={{ opacity: 1 }}
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}
    </header>
  );
}

export default MainHeader;
