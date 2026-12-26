import { ChevronDown, HeartHandshake, Languages, Menu, Smartphone, Snowflake, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import logoImage from '../../assets/logo and qr code.svg';
import { content } from '../../content';
import { getPathForPage, type LanguageCode, type PageKey, isPlainLeftClick } from '../routes';
import { PrimaryButton } from './PrimaryButton';
import { socialItems } from './SocialLinks';

type SiteHeaderProps = {
  onNavigate?: (page: PageKey) => void;
  activePage?: PageKey;
  language?: string;
  onLanguageChange?: (language: string) => void;
};

export function SiteHeader({ onNavigate, activePage, language, onLanguageChange }: SiteHeaderProps) {
  const languages = content.header.languages;
  const [isScrolled, setIsScrolled] = useState(false);
  // The top banner alternates between the current campaign and orphan sponsorship, every 7 seconds.
  const [showSponsorPromo, setShowSponsorPromo] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setShowSponsorPromo((current) => !current), 7000);
    return () => window.clearInterval(timer);
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language ?? languages[0]?.code ?? 'EN');
  const activeLanguage = (language ?? languages[0]?.code ?? 'EN') as LanguageCode;
  const promoBar = content.shared.promoBar;
  const navItems: Array<{ key: PageKey; label: string; href: string }> = content.header.navItems.map((item) => ({
    key: item.key,
    label: item.label,
    href: getPathForPage(item.key, activeLanguage)
  }));
  const topLinks: Array<{ key: PageKey; label: string; href: string }> = content.header.topLinks.map((item) => ({
    key: item.key,
    label: item.label,
    href: getPathForPage(item.key, activeLanguage)
  }));
  const languageDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Read the ref at click time: the dropdown is re-created when the top bar re-appears.
      const currentRef = languageDropdownRef.current;
      if (currentRef && !currentRef.contains(event.target as Node)) {
        setLanguageDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (language) {
      setSelectedLanguage(language);
    }
  }, [language]);

  // While the mobile menu is open: stop the page behind it from scrolling, and let Escape close it.
  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (page: PageKey) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    if (!onNavigate) {
      return;
    }
    event.preventDefault();
    onNavigate(page);
  };

  const handleMenuNavClick = (page: PageKey) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    if (onNavigate) {
      event.preventDefault();
      setMobileMenuOpen(false);
      onNavigate(page);
      return;
    }
    setMobileMenuOpen(false);
  };

  const handleDonateClick = () => {
    if (onNavigate) {
      onNavigate('donate');
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.href = getPathForPage('donate', activeLanguage);
    }
  };

  const handleMenuDonateClick = () => {
    setMobileMenuOpen(false);
    handleDonateClick();
  };

  const promoParams = new URLSearchParams({
    cause: 'winter-campaign',
    campaign: 'winter-2026'
  });
  // The sponsorship page: choose a child, then send a request (a full page load).
  const orphansHref = getPathForPage('sponsor', activeLanguage);
  // "Campaigns running now": the section at the top of the campaigns page (a full page load to the anchor).
  const currentCampaignsHref = `${getPathForPage('campaigns', activeLanguage)}#current`;
  const sponsorButtonClass =
    'inline-flex items-center justify-center rounded-full bg-[#103b51] text-white hover:bg-[#0c2e40] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e1a226]';
  const promoDonateHref = `${getPathForPage('donate', activeLanguage)}?${promoParams.toString()}`;
  const handlePromoDonateClick = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (typeof window !== 'undefined') {
      window.location.href = promoDonateHref;
    }
  };

  const getNavClassName = (page: PageKey) =>
    activePage === page
      ? 'text-[#e1a226] font-semibold'
      : 'font-semibold hover:opacity-60 transition-opacity';

  return (
    <header className="bg-white border-b border-black/5 sticky top-0 z-50">
      <div className="bg-[#e1a226] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p
            className={`text-sm sm:text-base font-medium flex items-center gap-2 ${
              activeLanguage === 'AR' ? 'text-right w-full' : 'text-left'
            }`}
            dir={activeLanguage === 'AR' ? 'rtl' : 'ltr'}
          >
            {showSponsorPromo ? <HeartHandshake className="w-4 h-4" /> : <Snowflake className="w-4 h-4" />}
            <span>{showSponsorPromo ? promoBar.sponsorMessage : promoBar.message}</span>
          </p>
          {showSponsorPromo ? (
            <a
              href={orphansHref}
              className="inline-flex items-center justify-center rounded-full bg-[#103b51] text-white px-4 py-2 text-sm font-semibold whitespace-nowrap hover:bg-[#0c2e40] transition-colors"
            >
              {promoBar.sponsorCtaLabel}
            </a>
          ) : (
            <a
              href={promoDonateHref}
              onClick={handlePromoDonateClick}
              className="inline-flex items-center justify-center rounded-full bg-white text-[#e1a226] px-4 py-2 text-sm font-semibold whitespace-nowrap hover:bg-white/90 transition-colors"
            >
              {promoBar.ctaLabel}
            </a>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {!isScrolled && (
          <motion.div
            key="topbar"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 48, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: 0.5,
              ease: [0.4, 0, 0.2, 1]
            }}
            className="bg-white border-b border-black/5"
            style={{ overflow: 'visible' }}
          >
            <div className="max-w-[1400px] mx-auto px-8 py-3 flex items-center justify-end gap-6 text-sm">
              <div className="relative" ref={languageDropdownRef}>
                <button
                  onClick={() => setLanguageDropdownOpen(!languageDropdownOpen)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setLanguageDropdownOpen(false);
                    }
                  }}
                  aria-haspopup="true"
                  aria-expanded={languageDropdownOpen}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-[#e1a226]/10 transition-all"
                >
                  <Languages className="w-4 h-4" />
                  <span className="font-medium">{selectedLanguage}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${languageDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {languageDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      className="absolute end-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-black/5 py-1.5 min-w-[140px] z-[100]"
                    >
                      {languages.map((language) => (
                        <button
                          key={language.code}
                          onClick={() => {
                            setSelectedLanguage(language.code);
                            setLanguageDropdownOpen(false);
                            onLanguageChange?.(language.code);
                          }}
                          className={`w-full px-4 py-2.5 text-start hover:bg-[#e1a226]/10 transition-colors ${
                            selectedLanguage === language.code ? 'bg-[#e1a226]/5 text-[#e1a226]' : ''
                          }`}
                        >
                          <span className="block font-medium">{language.label}</span>
                          <span className="block text-xs text-foreground/50 mt-0.5">{language.code}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1400px] mx-auto px-8 py-6 flex items-center justify-between">
        <a
          href={getPathForPage('home', activeLanguage)}
          className="flex items-center cursor-pointer"
          onClick={handleNavClick('home')}
          aria-label={content.header.homeLinkAria}
        >
          <img src={logoImage} alt={content.header.logoAlt} className="h-12 w-auto" />
        </a>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-8 whitespace-nowrap">
          {navItems.map((item) =>
            item.key === 'campaigns' ? (
              // "Campaigns" opens a small menu (on hover or keyboard focus) that also holds the orphan pages,
              // so orphan sponsorship stays reachable without being the headline of every page.
              <div key={item.key} className="relative group">
                <a
                  href={item.href}
                  className={`${getNavClassName(item.key)} inline-flex items-center gap-1`}
                  onClick={handleNavClick(item.key)}
                  aria-current={activePage === item.key ? 'page' : undefined}
                  aria-haspopup="true"
                >
                  {item.label}
                  <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
                </a>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute start-0 top-full pt-3 z-[100]">
                  <div className="bg-white rounded-xl shadow-lg border border-black/5 py-2 min-w-[200px]">
                    <a href={currentCampaignsHref} className="flex items-center gap-2 px-4 py-2.5 font-semibold text-[#103b51] hover:bg-[#e1a226]/10 transition-colors">
                      <span className="w-2 h-2 rounded-full bg-[#22c55e]" aria-hidden="true" />
                      {content.header.currentCampaignsLabel}
                    </a>
                    <a
                      href={item.href}
                      className="block px-4 py-2.5 hover:bg-[#e1a226]/10 transition-colors"
                      onClick={handleNavClick(item.key)}
                    >
                      {content.header.allCampaignsLabel}
                    </a>
                    {topLinks.map((link) => (
                      <a
                        key={link.key}
                        href={link.href}
                        className={`block px-4 py-2.5 hover:bg-[#e1a226]/10 transition-colors${activePage === link.key ? ' text-[#e1a226] font-semibold' : ''}`}
                        onClick={handleNavClick(link.key)}
                        aria-current={activePage === link.key ? 'page' : undefined}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : item.key === 'app' ? (
              // "App": a highlighted link to the app page, so every visitor notices there is an app.
              <a
                key={item.key}
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e1a226]/12 text-[#b07a10] font-semibold px-3 py-1.5 hover:bg-[#e1a226]/20 transition-colors"
                onClick={handleNavClick(item.key)}
                aria-current={activePage === item.key ? 'page' : undefined}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                {item.label}
              </a>
            ) : (
              <a
                key={item.key}
                href={item.href}
                className={getNavClassName(item.key)}
                onClick={handleNavClick(item.key)}
                aria-current={activePage === item.key ? 'page' : undefined}
              >
                {item.label}
              </a>
            )
          )}
          {/* "Our social media": opens a small menu with the team's pages (on hover or keyboard focus). */}
          <div className="relative group">
            <button
              type="button"
              className="font-semibold hover:opacity-60 transition-opacity inline-flex items-center gap-1 whitespace-nowrap"
              aria-haspopup="true"
            >
              {content.header.socialMenuLabel}
              <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
            </button>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute start-0 top-full pt-3 z-[100]">
              <div className="bg-white rounded-xl shadow-lg border border-black/5 py-2 min-w-[200px]">
                {socialItems.map(({ key, href, label, Icon }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#e1a226]/10 transition-colors"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span dir="ltr">{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <a href={orphansHref} className={`${sponsorButtonClass} px-6 py-2.5`}>
            {content.header.sponsorButton}
          </a>
          <PrimaryButton type="button" size="sm" onClick={handleDonateClick}>
            {content.header.donateButton}
          </PrimaryButton>
        </nav>
        <a href={orphansHref} className={`${sponsorButtonClass} lg:hidden ms-auto me-3 px-4 py-2 text-sm font-medium`}>
          {content.header.sponsorButton}
        </a>
        <button
          className="lg:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? content.header.menuAria.close : content.header.menuAria.open}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ x: activeLanguage === 'AR' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: activeLanguage === 'AR' ? '-100%' : '100%' }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 bg-white z-50 lg:hidden overflow-y-auto"
          >
            <div className="flex flex-col min-h-full">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="px-8 py-6 border-b border-black/5 flex items-center justify-between"
              >
                <a
                  href={getPathForPage('home', activeLanguage)}
                  className="flex items-center cursor-pointer"
                  onClick={handleMenuNavClick('home')}
                  aria-label={content.header.homeLinkAria}
                >
                  <img src={logoImage} alt={content.header.logoAlt} className="h-10 w-auto" />
                </a>
                <button onClick={() => setMobileMenuOpen(false)} aria-label={content.header.menuAria.close}>
                  <X className="w-7 h-7" />
                </button>
              </motion.div>

              <nav className="flex-1 flex flex-col justify-start px-8 pt-10 pb-10 gap-8">
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ delay: 0.1 + index * 0.05, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  >
                    <a
                      href={item.href}
                      className={`text-4xl font-semibold tracking-tight hover:text-[#e1a226] transition-colors${item.key === 'app' ? ' inline-flex items-center gap-3 text-[#b07a10]' : ''}`}
                      onClick={handleMenuNavClick(item.key)}
                    >
                      {item.key === 'app' && <Smartphone className="w-8 h-8" aria-hidden="true" />}
                      {item.label}
                    </a>
                    {item.key === 'campaigns' && (
                      <div className="flex flex-col gap-2 mt-3 ps-4 border-s-2 border-[#e1a226]/40">
                        <a href={currentCampaignsHref} className="inline-flex items-center gap-2 text-lg font-semibold text-[#103b51] hover:text-[#e1a226] transition-colors">
                          <span className="w-2 h-2 rounded-full bg-[#22c55e]" aria-hidden="true" />
                          {content.header.currentCampaignsLabel}
                        </a>
                        {topLinks.map((link) => (
                          <a
                            key={link.key}
                            href={link.href}
                            className="text-lg text-foreground/70 hover:text-[#e1a226] transition-colors"
                            onClick={handleMenuNavClick(link.key)}
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  transition={{ delay: 0.3, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  <p className="text-lg font-semibold mb-3">{content.header.socialMenuLabel}</p>
                  <div className="flex flex-wrap gap-3">
                    {socialItems.map(({ key, href, label, Icon }) => (
                      <a
                        key={key}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="w-11 h-11 rounded-full bg-foreground/5 hover:bg-[#e1a226] hover:text-white flex items-center justify-center transition-all"
                      >
                        <Icon className="w-5 h-5" />
                      </a>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  className="mt-8 self-start"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  transition={{ delay: 0.35, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  <div className="flex flex-col gap-3">
                    <a href={orphansHref} className={`${sponsorButtonClass} px-12 py-4 text-lg`}>
                      {content.header.sponsorButton}
                    </a>
                    <PrimaryButton size="xl" className="text-lg" onClick={handleMenuDonateClick}>
                      {content.header.donateButton}
                    </PrimaryButton>
                  </div>
                </motion.div>

              </nav>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.4, duration: 0.3 }}
                className="px-8 py-6 border-t border-black/5"
              >
                <div className="flex flex-col gap-3">
                  <a
                    href={getPathForPage('privacy', activeLanguage)}
                    className="text-xs text-foreground/50 hover:text-foreground/70 transition-colors"
                    onClick={handleMenuNavClick('privacy')}
                  >
                    {content.header.mobileFooterLinks.privacy}
                  </a>
                  <a
                    href={getPathForPage('terms', activeLanguage)}
                    className="text-xs text-foreground/50 hover:text-foreground/70 transition-colors"
                    onClick={handleMenuNavClick('terms')}
                  >
                    {content.header.mobileFooterLinks.terms}
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
