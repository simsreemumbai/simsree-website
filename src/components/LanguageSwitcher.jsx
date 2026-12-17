import { useEffect, useState } from 'react';
import { ChevronDown, Languages } from 'lucide-react';

// English / Marathi switch for the utility bar. Marathi is machine-translated by
// the Google Translate website element: the choice lives in Google's own
// `googtrans` cookie, so it survives navigation and reloads. The Google script is
// only loaded once a visitor has picked Marathi; English visitors never load it.

const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी' },
];

const readLang = () => (/(?:^|;\s*)googtrans=\/en\/mr/.test(document.cookie) ? 'mr' : 'en');

function setCookie(value) {
  const host = window.location.hostname;
  const expires = value ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  const v = value || '';
  // Google reads/writes the cookie on the bare host and the parent domain; set both.
  document.cookie = `googtrans=${v}; path=/${expires}`;
  if (host.includes('.')) document.cookie = `googtrans=${v}; path=/; domain=.${host}${expires}`;
}

// Google Translate rewrites text nodes behind React's back, which can make React
// throw when it later removes or moves those nodes. Let those calls fail quietly
// instead of crashing the page (only installed while Marathi is active).
function patchDomForTranslation() {
  if (window.__gtPatched) return;
  window.__gtPatched = true;
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function patchedRemove(child) {
    if (child.parentNode !== this) return child;
    return remove.call(this, child);
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function patchedInsert(node, ref) {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref);
  };
}

function loadGoogleTranslate() {
  if (document.getElementById('google-translate-script')) return;
  patchDomForTranslation();
  const holder = document.createElement('div');
  holder.id = 'google_translate_element';
  holder.style.display = 'none';
  document.body.appendChild(holder);
  window.googleTranslateElementInit = () => {
    // eslint-disable-next-line no-new
    new window.google.translate.TranslateElement(
      { pageLanguage: 'en', includedLanguages: 'en,mr', autoDisplay: false },
      'google_translate_element',
    );
  };
  const s = document.createElement('script');
  s.id = 'google-translate-script';
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  s.async = true;
  document.body.appendChild(s);
}

export default function LanguageSwitcher({ className = '' }) {
  const [lang] = useState(() => (typeof document === 'undefined' ? 'en' : readLang()));

  useEffect(() => {
    if (lang === 'mr') loadGoogleTranslate();
  }, [lang]);

  const choose = (code) => {
    if (code === lang) return;
    setCookie(code === 'mr' ? '/en/mr' : '');
    // A reload is the reliable way to apply (or fully undo) Google's translation.
    window.location.reload();
  };

  return (
    <label
      translate="no"
      className={`notranslate relative flex items-center gap-1.5 shrink-0 text-xs lg:text-sm leading-[150%] text-white ${className}`}
    >
      <Languages size={16} strokeWidth={1.5} aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => choose(e.target.value)}
        className="appearance-none bg-transparent pr-5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} className="text-black">
            {l.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} strokeWidth={1.5} className="pointer-events-none absolute right-0" aria-hidden="true" />
    </label>
  );
}
