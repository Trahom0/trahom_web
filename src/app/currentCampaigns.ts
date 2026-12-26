import { useEffect, useState } from 'react';

// Which campaigns are running now, and the campaigns the team added (for example a Ramadan meals campaign),
// both chosen in the admin panel and read from /api/current-campaigns.
export type CurrentCampaign = { active: boolean; noteAr: string; noteEn: string; noteTr: string; since: string };
export type CurrentCampaigns = Record<string, CurrentCampaign>;
export type CustomCampaign = CurrentCampaign & {
  id: string;
  titleAr: string;
  titleEn: string;
  titleTr: string;
  descriptionAr: string;
  descriptionEn: string;
  descriptionTr: string;
  image: string;
  color: string;
};

// Until the answer arrives (and if it fails), the season's campaign shows as running.
const FALLBACK: CurrentCampaigns = { 'winter-campaign': { active: true, noteAr: '', noteEn: '', noteTr: '', since: '' } };

export function useCurrentCampaigns() {
  const [state, setState] = useState<{ running: CurrentCampaigns; custom: CustomCampaign[] }>({ running: FALLBACK, custom: [] });
  useEffect(() => {
    let active = true;
    fetch('/api/current-campaigns')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { campaigns?: CurrentCampaigns; custom?: CustomCampaign[] } | null) => {
        if (active && data?.campaigns) {
          setState({ running: data.campaigns, custom: Array.isArray(data.custom) ? data.custom.filter((item) => item.active) : [] });
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  return state;
}

const pick = (language: string, ar: string, en: string, tr: string) =>
  language === 'AR' ? ar || en : language === 'TR' ? tr || en || ar : en || ar;

export const campaignNote = (item: CurrentCampaign | undefined, language: string) =>
  !item ? '' : pick(language, item.noteAr, item.noteEn, item.noteTr);

// An added campaign in the shape of the built-in campaign cards.
export const customCampaignCard = (campaign: CustomCampaign, language: string) => ({
  id: campaign.id,
  title: pick(language, campaign.titleAr, campaign.titleEn, campaign.titleTr),
  description: pick(language, campaign.descriptionAr, campaign.descriptionEn, campaign.descriptionTr),
  goal: '',
  percentage: 0,
  primaryBadge: '',
  color: campaign.color,
  category: '',
  image: campaign.image
});
