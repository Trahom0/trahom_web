import { Filter } from 'lucide-react';
import { campaignNote, customCampaignCard, useCurrentCampaigns } from '../currentCampaigns';
import { formatTemplate } from '../../content/utils';
import { CampaignCard } from './CampaignCard';
import { ImpactCard } from './ImpactCard';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import orphanCampaignImage from '../../assets/homepage-card-orphan-campaign.jpg';
import waterCampaignImage from '../../assets/homepage-card-water.png';
import { actionPaths, localizePath, pagePaths, type LanguageCode, type PageKey, isPlainLeftClick } from '../routes';
import { cloudinaryVideos } from '../cloudinary';
import { content } from '../../content';
import { PageLayout } from './PageLayout';
import { SponsorInvite } from './SponsorInvite';
import { RelatedLinks } from './RelatedLinks';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

interface CampaignsPageProps {
  onNavigate?: (page: PageKey) => void;
  language?: string;
  onLanguageChange?: (language: string) => void;
}

export function CampaignsPage({ onNavigate, language, onLanguageChange }: CampaignsPageProps) {
  const campaignsContent = content.campaigns;
  const [selectedCategory, setSelectedCategory] = useState(campaignsContent.filter.allLabel);
  // Campaigns marked as running in the admin panel: shown first, with a "Running now" badge everywhere.
  const { running: runningBuiltIn, custom } = useCurrentCampaigns();
  const languageCode = (language ?? 'EN') as LanguageCode;
  // Campaigns added in the admin panel appear only while running, with their own photo and texts.
  const customCards = custom.map((campaign) => customCampaignCard(campaign, languageCode));
  const currentCampaigns: Record<string, (typeof custom)[number] | (typeof runningBuiltIn)[string]> = {
    ...runningBuiltIn,
    ...Object.fromEntries(custom.map((campaign) => [campaign.id, campaign]))
  };
  const runningCampaigns = [
    ...customCards,
    ...campaignsContent.items.filter((campaign) => currentCampaigns[campaign.id]?.active)
  ];
  const formatSince = (since: string) =>
    since
      ? formatTemplate(campaignsContent.current.sinceTemplate, {
          date: new Date(`${since}T12:00:00`).toLocaleDateString(languageCode === 'AR' ? 'ar' : languageCode === 'TR' ? 'tr' : 'en', { day: 'numeric', month: 'long' })
        })
      : '';
  const liveNoteFor = (id: string) => {
    const item = currentCampaigns[id];
    return [campaignNote(item, languageCode), formatSince(item?.since ?? '')].filter(Boolean).join(' · ');
  };
  const navLabelMap = new Map(content.header.navItems.map((item) => [item.key as PageKey, item.label]));
  const relatedLinks = [
    { key: 'mission', label: navLabelMap.get('mission') ?? 'Mission' },
    { key: 'impact', label: navLabelMap.get('impact') ?? 'Impact' }
  ];
  const campaignImageSizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';
  const buildUnsplashSrcSet = (url: string, widths = [480, 768, 1080, 1440]) =>
    widths
      .map((width) => {
        const nextUrl = new URL(url);
        nextUrl.searchParams.set('w', String(width));
        return `${nextUrl.toString()} ${width}w`;
      })
      .join(', ');

  const handleNavClick = (page: PageKey) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    event.preventDefault();
    onNavigate?.(page);
  };

  const campaignMedia: Record<string, { image: string; videoSrc?: string; imageSrcSet?: string; imageSizes?: string }> = {
    'orphan-sponsorship': { image: orphanCampaignImage },
    water: { image: waterCampaignImage, videoSrc: cloudinaryVideos.campaignWater },
    'winter-campaign': {
      image: '/videos/winter-blankets-2026-12-poster.jpg',
      videoSrc: cloudinaryVideos.campaignWinter
    },
    'food-security': {
      image: '/videos/food-meals-2026-10-poster.jpg',
      videoSrc: cloudinaryVideos.campaignFood
    }
  };
  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();
    for (const campaign of campaignsContent.items) {
      const category = campaign.category?.trim();
      if (category) {
        uniqueCategories.add(category);
      }
    }
    return [campaignsContent.filter.allLabel, ...uniqueCategories];
  }, [campaignsContent.items, campaignsContent.filter.allLabel]);

  const filteredCampaigns = useMemo(() => {
    if (selectedCategory === campaignsContent.filter.allLabel) {
      return campaignsContent.items;
    }
    return campaignsContent.items.filter(
      (campaign) => campaign.category?.trim() === selectedCategory
    );
  }, [campaignsContent.items, campaignsContent.filter.allLabel, selectedCategory]);

  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory(campaignsContent.filter.allLabel);
    }
  }, [categories, campaignsContent.filter.allLabel, selectedCategory]);

  const handleDonateWithCause = (cause: string) => (event: { preventDefault: () => void }) => {
    if (!isPlainLeftClick(event)) {
      return;
    }
    event.preventDefault();
    const nextPath = `${localizePath(pagePaths.donate, (language ?? 'EN') as LanguageCode)}?cause=${encodeURIComponent(cause)}`;
    onNavigate?.('donate');
    if (typeof window !== 'undefined') {
      const currentPath = `${window.location.pathname}${window.location.search}`;
      if (currentPath !== nextPath) {
        window.history.replaceState({}, '', nextPath);
      }
      window.scrollTo(0, 0);
    }
  };

  const renderCampaign = (
    campaign: ((typeof campaignsContent.items)[number] | ReturnType<typeof customCampaignCard>) & { sponsorCta?: boolean; image?: string },
    index: number
  ) => {
            const { sponsorCta, id, category: _category, image: customImage, ...cardProps } = campaign;
            const media = campaignMedia[id] ?? { image: customImage || orphanCampaignImage };
            const causeId = id;
            return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: index * 0.1 }}
            >
              <CampaignCard
                {...cardProps}
                liveBadge={currentCampaigns[id]?.active ? campaignsContent.current.badge : undefined}
                liveNote={currentCampaigns[id]?.active ? liveNoteFor(id) || undefined : undefined}
                image={media.image}
                imageSrcSet={media.imageSrcSet}
                imageSizes={media.imageSizes}
                videoSrc={media.videoSrc}
                donateHref={
                  causeId
                    ? `${localizePath(actionPaths.donate, (language ?? 'EN') as LanguageCode)}?cause=${encodeURIComponent(causeId)}`
                    : localizePath(actionPaths.donate, (language ?? 'EN') as LanguageCode)
                }
                onDonateClick={causeId ? handleDonateWithCause(causeId) : handleNavClick('donate')}
                onCardClick={causeId ? handleDonateWithCause(causeId) : handleNavClick('donate')}
                sponsorLabel={sponsorCta ? content.shared.campaignCard.sponsorLabel : undefined}
                sponsorHref={sponsorCta ? localizePath(actionPaths.sponsorOrphan, (language ?? 'EN') as LanguageCode) : undefined}
                onSponsorClick={sponsorCta ? handleNavClick('sponsor-orphan') : undefined}
              />
            </motion.div>
          );
  };

  return (
    <PageLayout
      header={
        <SiteHeader
          onNavigate={onNavigate}
          activePage="campaigns"
          language={language}
          onLanguageChange={onLanguageChange}
        />
      }
      footer={<SiteFooter onNavigate={onNavigate} language={language} />}
    >
        {/* Hero Section */}
        <div className="mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="text-center mb-8 sm:mb-12"
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-4 px-4">
              {campaignsContent.hero.title}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed px-4">
              {campaignsContent.hero.description}
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <ImpactCard 
                number={String(filteredCampaigns.length)}
                label={campaignsContent.stats.activeLabel}
                color="bg-[#4A90E2]"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
            >
              <ImpactCard 
                number={campaignsContent.stats.totalRaised.number}
                label={campaignsContent.stats.totalRaised.label}
                color="bg-[#A8D5E2]"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
            >
              <ImpactCard 
                number={campaignsContent.stats.activeDonors.number}
                label={campaignsContent.stats.activeDonors.label}
                color="bg-[#F5A623]"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
            >
              <ImpactCard 
                number={campaignsContent.stats.peopleHelped.number}
                label={campaignsContent.stats.peopleHelped.label}
                color="bg-[#e1a226]"
              />
            </motion.div>
          </div>
        </div>

        {/* Campaigns running now (chosen in the admin panel) */}
        {runningCampaigns.length ? (
          <section id="current" className="mb-16 scroll-mt-40" aria-labelledby="current-campaigns-title">
            <div className="mb-6">
              <h2 id="current-campaigns-title" className="text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-2">
                {campaignsContent.current.title}
              </h2>
              <p className="text-foreground/70 max-w-2xl leading-relaxed">{campaignsContent.current.text}</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {runningCampaigns.map((campaign, index) => renderCampaign(campaign, index))}
            </div>
          </section>
        ) : null}

        {runningCampaigns.length ? (
          <h2 className="text-2xl sm:text-3xl tracking-tight mb-6">{campaignsContent.current.allTitle}</h2>
        ) : null}

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="mb-8 sm:mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Filter className="w-5 h-5 text-foreground/60" />
            <h2 className="text-lg font-medium">{campaignsContent.filter.title}</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full border transition-all ${
                  selectedCategory === category
                    ? 'bg-[#e1a226] text-white border-[#e1a226]'
                    : 'bg-white text-foreground/70 border-black/10 hover:border-[#e1a226] hover:text-[#e1a226]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Campaigns Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16"
        >
          {[...(selectedCategory === campaignsContent.filter.allLabel ? customCards : []), ...filteredCampaigns].map((campaign, index) =>
            renderCampaign(campaign, index)
          )}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="bg-[#2D9CDB] rounded-2xl p-8 sm:p-12 lg:p-16 text-center"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4 text-white">
            {campaignsContent.cta.title}
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
            {campaignsContent.cta.description}
          </p>
          <button
            type="button"
            className="bg-white text-[#2D9CDB] px-8 py-4 rounded-full hover:bg-white/90 transition-colors text-lg font-medium"
            onClick={handleNavClick('donate')}
          >
            {campaignsContent.cta.buttonLabel}
          </button>
        </motion.div>
        <RelatedLinks links={relatedLinks} onNavigate={onNavigate} language={language} />
        <SponsorInvite language={language ?? 'EN'} className="mt-12" />
    </PageLayout>
  );
}
