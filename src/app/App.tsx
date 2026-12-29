import { Heart, Users, Globe, Award, Shield, CheckCircle } from 'lucide-react';
import { ImpactCard } from './components/ImpactCard';
import { CampaignCard } from './components/CampaignCard';
import { TextCard } from './components/TextCard';
import { CampaignsPage } from './components/CampaignsPage';
import { MissionPage } from './components/MissionPage';
import { ContactPage } from './components/ContactPage';
import { DonatePage } from './components/DonatePage';
import { ImpactPage } from './components/ImpactPage';
import { FamilySignUpPage } from './components/FamilySignUpPage';
import { SponsorOrphanPage } from './components/SponsorOrphanPage';
import { SponsorLandingPage } from './components/SponsorLandingPage';
import { SponsorStickyBar } from './components/SponsorStickyBar';
import { HomeSponsorStrip } from './components/HomeSponsorStrip';
import { AppPage } from './components/AppPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { TermsOfServicePage } from './components/TermsOfServicePage';
import { GalleryPage } from './components/GalleryPage';
import { CareersPage } from './components/CareersPage';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { PageLayout } from './components/PageLayout';
import { PrimaryButton } from './components/PrimaryButton';
import { LazyVideo } from './components/LazyVideo';
import { SubscribeForm } from './components/SubscribeForm';
import { WhatsAppButton } from './components/WhatsAppButton';
import { AppPromo } from './components/AppPromo';
import { FieldUpdates } from './components/FieldUpdates';
import { AppComingSoon } from './components/AppComingSoon';
import { AppBanner } from './components/AppBanner';
import { NotFoundPage } from './components/NotFoundPage';
import waterCampaignImage from '../assets/homepage-card-water.png';
import { content, setContentLanguage } from '../content';
import { LANGUAGE_COOKIE, actionPaths, getPathForPage, getRouteFromPath, localizePath, pagePaths, type LanguageCode, type PageKey, isPlainLeftClick } from './routes';
import { cloudinaryVideos } from './cloudinary';
import { applySeo } from './seo';
import { captureAttribution, trackPageView } from './tracking';
import { campaignNote, useCurrentCampaigns } from './currentCampaigns';

type AppProps = {
  initialPath?: string;
};

export default function App({ initialPath }: AppProps) {
  const homeContent = content.home;
  const [showWideCard, setShowWideCard] = useState(false);
  const getInitialRoute = () => {
    if (initialPath) {
      return getRouteFromPath(initialPath);
    }
    if (typeof window === 'undefined') {
      return { page: 'home' as PageKey, language: 'EN' as LanguageCode };
    }
    return getRouteFromPath(window.location.pathname);
  };
  const [currentPage, setCurrentPage] = useState<PageKey>(() => getInitialRoute().page);
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const initialLanguage = getInitialRoute().language;
    setContentLanguage(initialLanguage);
    return initialLanguage;
  });

  const handleLanguageChange = (languageCode: string) => {
    const nextLanguage = (['EN', 'AR', 'TR'].includes(languageCode) ? languageCode : 'AR') as LanguageCode;
    setContentLanguage(nextLanguage);
    setLanguage(nextLanguage);
    if (typeof window !== 'undefined') {
      // Keep the choice for later visits: addresses without a language then open in this language.
      document.cookie = `${LANGUAGE_COOKIE}=${nextLanguage.toLowerCase()}; path=/; max-age=31536000; SameSite=Lax; Secure`;
      const params = new URLSearchParams(window.location.search);
      params.delete('lang');
      const search = params.toString() ? `?${params.toString()}` : '';
      const nextPath = getPathForPage(currentPage, nextLanguage);
      const nextUrl = `${nextPath}${search}${window.location.hash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentUrl !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
    }
  };

  useEffect(() => {
    applySeo({ page: currentPage, seo: content.seo, path: getPathForPage(currentPage, language) });
    // Reported only if the visitor accepted advertising measurement.
    captureAttribution();
    trackPageView();
  }, [currentPage, language]);

  useEffect(() => {
    // The gallery on the homepage switches layout every 10 seconds; other pages don't need it.
    if (currentPage !== 'home') {
      return;
    }
    const interval = setInterval(() => {
      setShowWideCard((prev) => !prev);
    }, 10000);

    return () => clearInterval(interval);
  }, [currentPage]);

  useEffect(() => {
    const handlePopState = () => {
      const { page, language: nextLanguage } = getRouteFromPath(window.location.pathname);
      setContentLanguage(nextLanguage);
      setLanguage(nextLanguage);
      setCurrentPage(page);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (page: PageKey) => {
    const nextPath = getPathForPage(page, language);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    setCurrentPage(page);
  };

  const handleNavClick = (page: PageKey) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    event.preventDefault();
    navigateTo(page);
  };

  const handleDonateWithCause = (cause: string) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    event.preventDefault();
    const nextPath = `${localizePath(pagePaths.donate, language)}?cause=${encodeURIComponent(cause)}`;
    if (typeof window !== 'undefined') {
      const currentPath = `${window.location.pathname}${window.location.search}`;
      if (currentPath !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo(0, 0);
    }
    setCurrentPage('donate');
  };

  const galleryCardVariants = {
    hidden: { x: '100%', opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.7,
        ease: [0.65, 0, 0.35, 1],
        opacity: { duration: 0.7 },
        x: { duration: 0.7 }
      }
    },
    exit: {
      x: '-100%',
      opacity: 0,
      transition: {
        duration: 0.7,
        ease: [0.65, 0, 0.35, 1],
        opacity: { duration: 0.7 },
        x: { duration: 0.7 }
      }
    }
  };
  const campaignImageSizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';
  const buildUnsplashSrcSet = (url: string, widths = [480, 768, 1080, 1440]) =>
    widths
      .map((width) => {
        const nextUrl = new URL(url);
        nextUrl.searchParams.set('w', String(width));
        return `${nextUrl.toString()} ${width}w`;
      })
      .join(', ');
  const homeCampaignMedia: Record<string, { image: string; videoSrc?: string; imageSrcSet?: string; imageSizes?: string }> = {
    'food-security': {
      image: '/videos/food-meals-2026-10-poster.jpg',
      videoSrc: cloudinaryVideos.campaignFood
    },
    water: { image: waterCampaignImage, videoSrc: cloudinaryVideos.campaignWater },
    'winter-campaign': {
      image: '/videos/winter-blankets-2026-12-poster.jpg',
      videoSrc: cloudinaryVideos.campaignWinter
    }
  };
  // Campaigns marked as running in the admin panel get a "Running now" badge on the homepage cards.
  const { running: currentCampaigns } = useCurrentCampaigns();
  const homeCampaigns = homeContent.campaigns.cards.map((card) => ({
    ...card,
    ...homeCampaignMedia[card.id]
  }));
  const missionCardIcons = [Heart, Globe];
  const missionCardColors = ['bg-[#4A90E2]', 'bg-[#F5A623]'];

  // Handle page navigation
  const renderPage = () => {
  if (currentPage === 'family-signup') {
    return <FamilySignUpPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  if (currentPage === 'app') {
    return <AppPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  if (currentPage === 'sponsor') {
    return <SponsorLandingPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  if (currentPage === 'sponsor-orphan') {
    return <SponsorOrphanPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'impact') {
    return <ImpactPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'donate') {
    return <DonatePage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'contact') {
    return <ContactPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'mission') {
    return <MissionPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'campaigns') {
    return <CampaignsPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'gallery') {
    return <GalleryPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'privacy') {
    return <PrivacyPolicyPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }
  
  if (currentPage === 'terms') {
    return <TermsOfServicePage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  if (currentPage === 'not-found') {
    return <NotFoundPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  if (currentPage === 'careers') {
    return <CareersPage onNavigate={navigateTo} language={language} onLanguageChange={handleLanguageChange} />;
  }

  return (
    <PageLayout
      header={
        <SiteHeader
          onNavigate={navigateTo}
          activePage={currentPage}
          language={language}
          onLanguageChange={handleLanguageChange}
        />
      }
      footer={<SiteFooter onNavigate={navigateTo} language={language} />}
    >
      <AppBanner language={language} labels={homeContent.appBanner} />

      {/* Hero Section */}
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mb-12 sm:mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0 }}
            className="flex flex-col justify-center space-y-4 sm:space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[4.5rem] leading-[1.1] sm:leading-[1.05] lg:leading-[0.95] tracking-tight">
              {homeContent.hero.title}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-foreground/70 leading-relaxed max-w-lg">
              {homeContent.hero.description}
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2 sm:pt-4">
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <PrimaryButton
                  href={getPathForPage('sponsor', language)}
                  size="md"
                  className="sm:px-8 sm:py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center font-medium"
                >
                  {homeContent.hero.sponsorCtaLabel}
                </PrimaryButton>
                <a
                  href={getPathForPage('contact', language)}
                  onClick={handleNavClick('contact')}
                  className="px-6 py-3 sm:px-8 sm:py-3.5 rounded-full border border-black/15 hover:border-[#e1a226] hover:text-[#e1a226] transition-colors flex items-center justify-center w-full sm:w-auto"
                >
                  {homeContent.hero.ctaLabel}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#A8D5E2] border-2 border-white" />
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F5A623] border-2 border-white" />
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#4A90E2] border-2 border-white" />
                </div>
                <span className="text-xs sm:text-sm text-foreground/60">{homeContent.hero.donorCount}</span>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
            >
              <ImpactCard 
                number={homeContent.hero.stats.totalReach.number}
                label={homeContent.hero.stats.totalReach.label}
                color={homeContent.hero.stats.totalReach.color}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
            >
              <ImpactCard 
                number={homeContent.hero.stats.readyMeals.number}
                label={homeContent.hero.stats.readyMeals.label}
                color={homeContent.hero.stats.readyMeals.color}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
            >
              <TextCard 
                title={homeContent.hero.stats.communityCard.title}
                description={homeContent.hero.stats.communityCard.description}
                color={homeContent.hero.stats.communityCard.color}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
            >
              <ImpactCard 
                number={homeContent.hero.stats.fundsRaised.number}
                label={homeContent.hero.stats.fundsRaised.label}
                color={homeContent.hero.stats.fundsRaised.color}
              />
            </motion.div>
          </div>
        </div>

        {/* Children waiting for a sponsor: real cards right under the hero, request opens on the spot */}
        <HomeSponsorStrip language={language} />

        {/* Campaigns Section */}
        <div className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0 }}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl tracking-tight">{homeContent.campaigns.title}</h2>
              <a href={getPathForPage('campaigns', language)} className="text-sm hover:underline" onClick={handleNavClick('campaigns')}>{homeContent.campaigns.viewAllLabel}</a>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {homeCampaigns.map((campaign, index) => (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.1 + index * 0.1 }}
              >
                <CampaignCard 
                  image={campaign.image}
                  imageSrcSet={campaign.imageSrcSet}
                  imageSizes={campaign.imageSizes}
                  videoSrc={campaign.videoSrc}
                  title={campaign.title}
                  description={campaign.description}
                  goal={campaign.goal}
                  percentage={campaign.percentage}
                  primaryBadge={campaign.primaryBadge}
                  color={campaign.color}
                  liveBadge={currentCampaigns[campaign.id]?.active ? content.campaigns.current.badge : undefined}
                  liveNote={currentCampaigns[campaign.id]?.active ? campaignNote(currentCampaigns[campaign.id], language) || undefined : undefined}
                  donateHref={`${localizePath(actionPaths.donate, language)}?cause=${campaign.id}`}
                  onDonateClick={handleDonateWithCause(campaign.id)}
                  onCardClick={handleDonateWithCause(campaign.id)}
                />
              </motion.div>
            ))}
          </div>

          <div className="grid md:grid-cols-5 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
              className="md:col-span-2"
            >
              <TextCard 
                title={homeContent.campaigns.supportCard.title}
                description={homeContent.campaigns.supportCard.description}
                color={homeContent.campaigns.supportCard.color}
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.5 }}
              className="md:col-span-3 rounded-2xl overflow-hidden shadow-sm"
            >
              <div className="relative aspect-[16/9] -mb-6">
                <div className="absolute inset-0 rounded-b-2xl overflow-hidden">
                  <LazyVideo
                    className="w-full h-full object-cover"
                    poster="/videos/donors-team-poster.jpg"
                    aria-label={homeContent.campaigns.donorsFeature.videoAriaLabel}
                    src={cloudinaryVideos.donorsFilm}
                  />
                </div>
              </div>
              <div className="bg-white p-6 pt-10 rounded-2xl">
                <h3 className="text-xl mb-2">{homeContent.campaigns.donorsFeature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {homeContent.campaigns.donorsFeature.description}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Gallery Section */}
        <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="mb-16"
        >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mb-8">
              <h2 className="text-2xl sm:text-3xl tracking-tight">{homeContent.gallery.title}</h2>
              <a
                href={getPathForPage('gallery', language)}
                className="text-xs sm:text-sm hover:underline self-end sm:self-auto"
                onClick={handleNavClick('gallery')}
              >
                {homeContent.gallery.viewAllLabel}
              </a>
            </div>

          <div className="relative h-[400px] sm:h-[500px] lg:h-[700px] overflow-hidden">
            <AnimatePresence initial={false}>
              {!showWideCard ? (
                <motion.div
                  key="grid"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: {
                        staggerChildren: 0.12,
                        delayChildren: 0.7
                      }
                    },
                    exit: {
                      transition: {
                        staggerChildren: 0.12
                      }
                    }
                  }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 h-full absolute w-full"
                >
                  <motion.div
                    variants={galleryCardVariants}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full"
                  >
                    <div className="h-full overflow-hidden">
                      <LazyVideo
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        aria-label={homeContent.gallery.gridLabels[0]}
                        src={cloudinaryVideos.homeGalleryTikiya}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    variants={galleryCardVariants}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full"
                  >
                    <div className="h-full overflow-hidden">
                      <LazyVideo
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        aria-label={homeContent.gallery.gridLabels[1]}
                        src={cloudinaryVideos.homeGalleryWater2}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    variants={galleryCardVariants}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full"
                  >
                    <div className="h-full overflow-hidden">
                      <LazyVideo
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        aria-label={homeContent.gallery.gridLabels[2]}
                        src={cloudinaryVideos.homeGalleryWaterDistribute}
                      />
                    </div>
                  </motion.div>
                  <motion.div
                    variants={galleryCardVariants}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full"
                  >
                    <div className="h-full overflow-hidden">
                      <LazyVideo
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        aria-label={homeContent.gallery.gridLabels[3]}
                        src={cloudinaryVideos.homeGalleryWinterCampaign}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="wide"
                  initial={{ x: "100%", opacity: 1 }}
                  animate={{
                    x: 0,
                    opacity: 1,
                    transition: { duration: 1.1, ease: [0.65, 0, 0.2, 1], delay: 0.36 }
                  }}
                  exit={{
                    x: "-100%",
                    opacity: 1,
                    transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] }
                  }}
                  className="w-full h-full absolute"
                >
                  <div className="bg-white rounded-2xl overflow-hidden shadow-sm h-full">
                    <div className="h-full overflow-hidden relative">
                      <LazyVideo
                        className="w-full h-full object-cover"
                        aria-label={homeContent.gallery.feature.videoAriaLabel}
                        src={cloudinaryVideos.homeGalleryFeature}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 sm:p-8 lg:p-12">
                        <h3 className="text-2xl sm:text-3xl lg:text-4xl text-white mb-2 sm:mb-3 tracking-tight">{homeContent.gallery.feature.title}</h3>
                        <p className="text-white/90 text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed">
                          {homeContent.gallery.feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* About Section */}
        <div className="mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0 }}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl tracking-tight">{homeContent.about.title}</h2>
              <a
                href={getPathForPage('mission', language)}
                className="text-xs sm:text-sm hover:underline hidden sm:inline"
                onClick={handleNavClick('mission')}
              >
                {homeContent.about.viewMissionLabel}
              </a>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
              className="md:col-span-2 bg-white rounded-2xl p-10 shadow-sm"
            >
              <div className="inline-block px-4 py-1.5 bg-[#e1a226]/10 text-[#e1a226] rounded-full text-sm mb-6">
                {homeContent.about.sinceBadge}
              </div>
              <h3 className="text-3xl tracking-tight mb-6">
                {homeContent.about.cardTitle}
              </h3>
              {homeContent.about.paragraphs.map((paragraph, index) => (
                <p key={paragraph} className={`text-foreground/70 leading-relaxed ${index === 0 ? 'mb-4' : ''}`}>
                  {paragraph}
                </p>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
            >
              <ImpactCard 
                number={homeContent.about.stats.yearsOfService.number}
                label={homeContent.about.stats.yearsOfService.label}
                color={homeContent.about.stats.yearsOfService.color}
              />
            </motion.div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
            >
              <ImpactCard 
                number={homeContent.about.stats.localPartners.number}
                label={homeContent.about.stats.localPartners.label}
                color={homeContent.about.stats.localPartners.color}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
            >
              <ImpactCard 
                number={homeContent.about.stats.volunteers.number}
                label={homeContent.about.stats.volunteers.label}
                color={homeContent.about.stats.volunteers.color}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.5 }}
              className="bg-white rounded-2xl p-8 shadow-sm"
            >
              <h4 className="text-xl mb-3">{homeContent.about.stats.valuesCard.title}</h4>
              <ul className="space-y-3 text-sm text-foreground/70 leading-relaxed">
                {homeContent.about.stats.valuesCard.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Mission Cards */}
        <div className="mb-16">
          <div className="grid md:grid-cols-2 gap-6">
            {homeContent.missionCards.map((card, index) => {
              const Icon = missionCardIcons[index];
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: index * 0.15 }}
                  className="bg-white p-8 rounded-2xl shadow-sm"
                >
                  <div className={`w-12 h-12 ${missionCardColors[index]} rounded-xl flex items-center justify-center mb-4`}>
                    {Icon ? <Icon className="w-6 h-6 text-white" /> : null}
                  </div>
                  <h3 className="text-xl mb-3">{card.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{card.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* "From the field": posts approved in the website admin (hidden while there are none) */}
        <FieldUpdates language={language} labels={homeContent.fieldUpdates} />

        {/* Trahom app: coming soon to Google Play and the App Store, with a "tell me when it launches" sign-up */}
        <AppComingSoon language={language} labels={homeContent.app} />

        {/* Subscribe Section */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="grid md:grid-cols-5 gap-6 mt-16"
        >
          <div className="md:col-span-2 bg-[#2D9CDB] rounded-2xl p-10 flex flex-col justify-center">
            <h2 className="text-3xl tracking-tight mb-4 text-white">{homeContent.subscribe.title}</h2>
            <p className="text-white/90 leading-relaxed">
              {homeContent.subscribe.description}
            </p>
          </div>
          <div className="md:col-span-3 bg-white rounded-2xl p-10 shadow-sm flex flex-col justify-center">
            <SubscribeForm language={language} labels={homeContent.subscribe} />
          </div>
        </motion.div>
    </PageLayout>
  );
  };

  return (
    <>
      {renderPage()}
      <SponsorStickyBar page={currentPage} language={language} />
      <WhatsAppButton page={currentPage} />
      <AppPromo page={currentPage} language={language} />
    </>
  );
}
