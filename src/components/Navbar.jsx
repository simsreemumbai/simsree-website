import { useEffect, useState } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { mainNav as fallbackMainNav, utilityLinks as fallbackUtilityLinks } from '../data/sitemap';
import { useSiteSettings } from '../lib/useSiteSettings';
import { urlFor } from '../lib/sanity';

// Pages with a full-bleed photo hero get a transparent header that turns solid on scroll.
const TRANSPARENT_HERO_ROUTES = ['/', '/about', '/about/history', '/about/directors-message', '/about/rankings', '/about/campus-life', '/about/alumni', '/about/student-driven-system', '/alumni-portal', '/about/simarthan', '/placements', '/placements/why-recruit', '/placements/reports', '/placements/msc-reports', '/placements/partners', '/placements/contact', '/placements/recruiter-engagement', '/academics', '/academics/mms', '/academics/msc-finance', '/academics/mfm', '/academics/mmm', '/academics/phd', '/academics/faculty', '/admissions', '/admissions/mms', '/admissions/msc-finance', '/admissions/mfm', '/admissions/mmm', '/admissions/phd', '/admissions/downloads', '/students', '/students/achievements', '/students/batch-profile', '/students/leadership', '/students/body-structure', '/students/life', '/contact', '/events', '/events/simerations', '/events/development-programmes', '/events/career-catalyst', '/events/industry-events'];

// A dropdown entry. Plain links render as one row; an entry with sub-links is a
// group (Figma "NEW Tabs"): a heading row with a chevron that unfolds its smaller,
// indented sub-links (folded until clicked). A group without a path ("Courses
// Offered") only opens and closes. Inside a group, a sub-link without a path
// ("Full Time") is a small label over the links that follow it.
function DropdownEntry({ entry, onNavigate, mobile = false }) {
  const [open, setOpen] = useState(false);
  const row = mobile ? 'px-10 py-2 text-sm text-ink-600' : 'px-4 py-2 text-sm text-ink-600 hover:bg-gray-50 hover:text-navy-800';
  const subRow = mobile
    ? 'block pl-14 pr-10 py-1.5 text-xs leading-[150%] text-ink-600'
    : 'block pl-6 pr-4 py-1.5 text-xs leading-[150%] text-ink-600 hover:bg-gray-50 hover:text-navy-800';
  // A link marked `outdent` lines up with the labels instead of sitting under one.
  const subOutdent = mobile
    ? 'block pl-12 pr-10 pt-2.5 pb-1.5 text-xs leading-[150%] text-ink-600'
    : 'block pl-4 pr-4 pt-2.5 pb-1.5 text-xs leading-[150%] text-ink-600 hover:bg-gray-50 hover:text-navy-800';
  const subLabel = mobile
    ? 'block pl-12 pr-10 pt-2.5 pb-1 text-[11px] leading-[150%] font-semibold uppercase tracking-wide text-ink-400'
    : 'block pl-4 pr-4 pt-2.5 pb-1 text-[11px] leading-[150%] font-semibold uppercase tracking-wide text-ink-400';

  if (!entry.children?.length) {
    return (
      <Link to={entry.path} onClick={onNavigate} className={`block ${row}`}>
        {entry.label}
      </Link>
    );
  }

  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <div>
      <div className={`flex items-center justify-between gap-3 ${row}`}>
        {entry.path ? (
          <Link to={entry.path} onClick={onNavigate} className="flex-1">
            {entry.label}
          </Link>
        ) : (
          <button type="button" onClick={() => setOpen(!open)} className="flex-1 text-left">
            {entry.label}
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={`${open ? 'Collapse' : 'Expand'} ${entry.label}`}
          className="shrink-0 text-ink-900"
        >
          <Chevron size={14} />
        </button>
      </div>
      {open &&
        entry.children.map((sub, i) =>
          sub.path ? (
            <Link key={i} to={sub.path} onClick={onNavigate} className={sub.outdent ? subOutdent : subRow}>
              {sub.label}
            </Link>
          ) : (
            <span key={i} className={subLabel}>
              {sub.label}
            </span>
          ),
        )}
    </div>
  );
}

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const settings = useSiteSettings();
  const location = useLocation();

  const utilityLinks = settings?.utilityLinks?.length ? settings.utilityLinks : fallbackUtilityLinks;
  const mainNav = settings?.mainNav?.length ? settings.mainNav : fallbackMainNav;
  // Slug-driven sections share one layout, so match their prefix rather than
  // listing every slug.
  const TRANSPARENT_PREFIXES = ['/students/committees/'];
  const isTransparentRoute =
    TRANSPARENT_HERO_ROUTES.includes(location.pathname) ||
    TRANSPARENT_PREFIXES.some((p) => location.pathname.startsWith(p));
  const isTransparent = isTransparentRoute && !scrolled && !mobileOpen;

  // Over a photo hero the navbar is transparent, so use the light logo there when one exists.
  const logoSource =
    (isTransparent && settings?.headerLogoLight) || settings?.headerLogo || null;
  // Request 2x the rendered height so the logo stays sharp on retina screens.
  const logoUrl = logoSource ? urlFor(logoSource).height(96).auto('format').url() : null;
  // The uploaded logo is white, so it needs opposite treatment in each state
  // until a proper dark/light pair is supplied: keep it white over the photo
  // hero, and darken it on the white scrolled navbar where it would vanish.
  const onlyOneLogo = !settings?.headerLogoLight;
  const lightenLogo = onlyOneLogo && isTransparent;
  const darkenLogo = onlyOneLogo && !isTransparent;

  useEffect(() => {
    if (!isTransparentRoute) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [isTransparentRoute]);

  useEffect(() => {
    setScrolled(false);
  }, [location.pathname]);

  // While the mobile menu is open, the page behind it must not scroll; only the
  // menu panel scrolls. Released on close, on navigation and on unmount.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const els = [document.documentElement, document.body];
    const prev = els.map((el) => el.style.overflow);
    els.forEach((el) => (el.style.overflow = 'hidden'));
    return () => els.forEach((el, i) => (el.style.overflow = prev[i]));
  }, [mobileOpen]);

  // Close the mobile menu on navigation (incl. back/forward) and when the window
  // grows to the desktop layout, so the scroll lock never outlives the menu.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const onChange = (e) => e.matches && setMobileOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <header
      className={`${isTransparentRoute ? 'fixed' : 'sticky'} top-0 left-0 right-0 z-50`}
    >
      {/* Utility bar — Figma "Navbar / 1 /": 48 tall on every screen. Desktop: Inter 14/150,
          24 gap, right-aligned, 14px arrows. Mobile: 12/150, 16 gap, scrolls sideways. */}
      <div className="bg-navy-900 text-white">
        <div className="max-w-[1440px] mx-auto px-5 min-[1024px]:px-8 min-[1440px]:px-16 h-12 flex items-center gap-4 lg:gap-6">
          {/* Links scroll sideways on small screens; the language switch stays pinned right. */}
          <div className="flex-1 min-w-0 flex items-center lg:justify-end gap-4 lg:gap-6 overflow-x-auto [scrollbar-width:none]">
          {utilityLinks.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              className="flex items-center gap-1 shrink-0 whitespace-nowrap text-xs leading-[150%] lg:text-sm hover:underline underline-offset-2"
            >
              {l.label}
              <ArrowUpRight size={14} strokeWidth={1.5} className="hidden lg:block" />
            </Link>
          ))}
          </div>
          <span className="w-px h-5 bg-white/30 shrink-0" aria-hidden="true" />
          <LanguageSwitcher />
        </div>
      </div>

      {/* Main nav — 1312px frame at x=64 (1440 - 64 - 64), 120px tall (Figma) */}
      <div className={`transition-colors duration-300 ${isTransparent ? 'bg-transparent' : 'bg-white shadow-sm'}`}>
        <div className="max-w-[1440px] mx-auto px-5 min-[1024px]:px-8 min-[1440px]:px-16">
          {/* Figma draws this 108/120 tall; trimmed to 88/96 for a tighter header. */}
          <div className="flex items-center justify-between h-[88px] lg:h-[96px]">
            <Link
              to="/"
              aria-label="SIMSREE - home"
              className={`flex items-center gap-2 shrink-0 font-display font-semibold text-lg transition-colors ${
                isTransparent ? 'text-white' : 'text-navy-900'
              }`}
            >
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="SIMSREE"
                  className={`h-10 lg:h-12 w-auto max-w-[229px] object-contain ${
                    lightenLogo ? 'brightness-0 invert' : darkenLogo ? 'brightness-0' : ''
                  }`}
                />
              ) : (
                <>
                  <div className="w-9 h-9 rounded-full bg-navy-900 flex items-center justify-center text-white text-xs font-sans">
                    S
                  </div>
                  SIMSREE
                </>
              )}
            </Link>

            {/* Desktop nav */}
            {/* Nine items ("NEW Tabs"): 15/150 links 12 apart from 1440 up; 14px, 8 apart and
                a narrower side inset below that so the row still fits at 1280. */}
            <nav className="hidden xl:flex items-center gap-2 min-[1440px]:gap-3 shrink-0 ml-auto">
              {mainNav.map((item) => (
                <div
                  key={item.path}
                  className="relative shrink-0"
                  onMouseEnter={() => item.children?.length && setOpenDropdown(item.path)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link
                    to={item.path}
                    className={`flex items-center gap-0.5 whitespace-nowrap py-2 text-sm min-[1440px]:text-[15px] leading-[150%] transition-colors ${
                      isTransparent ? 'text-white hover:text-white/80' : 'text-ink-900 hover:text-navy-800'
                    }`}
                  >
                    {item.label}
                    {item.children?.length > 0 && <ChevronDown size={14} className="shrink-0" />}
                  </Link>

                  {item.children?.length > 0 && openDropdown === item.path && (
                    <div className="absolute top-full left-0 bg-white shadow-lg rounded-lg border border-gray-100 py-2 min-w-64 w-max max-w-[320px] max-h-[calc(100vh-180px)] overflow-y-auto">
                      {item.children.map((c, i) => (
                        <DropdownEntry key={i} entry={c} onNavigate={() => setOpenDropdown(null)} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <button
              className={`xl:hidden transition-colors ${isTransparent ? 'text-white' : 'text-ink-900'}`}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-gray-100 max-h-[80vh] overflow-y-auto overscroll-contain">
          {mainNav.map((item) => (
            <div key={item.path} className="border-b border-gray-50">
              <Link
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className="block px-6 py-3 font-medium text-ink-900"
              >
                {item.label}
              </Link>
              {item.children?.length > 0 && (
                <div className="bg-gray-50 pb-2">
                  {item.children.map((c, i) => (
                    <DropdownEntry key={i} entry={c} mobile onNavigate={() => setMobileOpen(false)} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
