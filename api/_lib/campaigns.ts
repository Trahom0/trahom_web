// "Campaigns running now": which campaigns are marked as running, with a short status line, chosen by the
// team in the admin panel (تبويب «الحملات الجارية») and read by the website.
//
// Stored as one public file in the Blob store: campaigns/current.json
//   { updatedAt, updatedBy, campaigns: { "<id>": { active, noteAr, noteEn, noteTr, since } } }
// Only the campaigns the site can take donations for are accepted (same ids as create-checkout-session).
export const CAMPAIGN_IDS = ['winter-campaign', 'water', 'food-security', 'orphan-sponsorship'] as const;
export type CampaignId = (typeof CAMPAIGN_IDS)[number];
export const CURRENT_CAMPAIGNS_FILE = 'campaigns/current.json';

export type CurrentCampaign = { active: boolean; noteAr: string; noteEn: string; noteTr: string; since: string };
// Campaigns the team adds from the admin panel (for example a Ramadan meals campaign): their own texts in
// three languages, a photo, and the same running switch. Ids look like "c-k3m9q2"; donations to them are
// accepted only while they are running (see create-checkout-session).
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
export const MAX_CUSTOM_CAMPAIGNS = 8;
export const CUSTOM_COLORS = ['bg-[#F5A623]', 'bg-[#A8D5E2]', 'bg-[#4A90E2]', 'bg-[#F4D8B0]', 'bg-[#C9E4C5]'];

export type CurrentCampaigns = {
  updatedAt: string;
  updatedBy?: string;
  campaigns: Record<CampaignId, CurrentCampaign>;
  custom: CustomCampaign[];
};

const blank = (active = false): CurrentCampaign => ({ active, noteAr: '', noteEn: '', noteTr: '', since: '' });

// Before the team saves anything, the winter campaign is shown as running (it is the season's campaign).
export const defaultCurrentCampaigns = (): CurrentCampaigns => ({
  updatedAt: '',
  custom: [],
  campaigns: {
    'winter-campaign': blank(true),
    water: blank(),
    'food-security': blank(),
    'orphan-sponsorship': blank()
  }
});

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, max) : '';

export const cleanCurrentCampaigns = (input: any): CurrentCampaigns['campaigns'] => {
  const result = defaultCurrentCampaigns().campaigns;
  for (const id of CAMPAIGN_IDS) {
    const item = input?.[id];
    if (!item || typeof item !== 'object') {
      result[id] = blank(false);
      continue;
    }
    const since = text(item.since, 10);
    result[id] = {
      active: item.active === true,
      noteAr: text(item.noteAr, 140),
      noteEn: text(item.noteEn, 140),
      noteTr: text(item.noteTr, 140),
      since: /^\d{4}-\d{2}-\d{2}$/.test(since) ? since : ''
    };
  }
  return result;
};

// Photos must come from the site's own Blob store (uploaded through the admin panel).
const isStoreImage = (url: string) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/images\/[\w.-]+$/i.test(url);

export const cleanCustomCampaigns = (input: unknown): CustomCampaign[] => {
  if (!Array.isArray(input)) {
    return [];
  }
  const seen = new Set<string>();
  const result: CustomCampaign[] = [];
  for (const item of input.slice(0, MAX_CUSTOM_CAMPAIGNS)) {
    const id = text(item?.id, 12);
    const titleAr = text(item?.titleAr, 80);
    const titleEn = text(item?.titleEn, 80);
    if (!/^c-[a-z0-9]{4,8}$/.test(id) || seen.has(id) || (!titleAr && !titleEn)) {
      continue;
    }
    seen.add(id);
    const since = text(item?.since, 10);
    const image = text(item?.image, 300);
    const color = text(item?.color, 20);
    result.push({
      id,
      active: item?.active === true,
      titleAr,
      titleEn,
      titleTr: text(item?.titleTr, 80),
      descriptionAr: text(item?.descriptionAr, 300),
      descriptionEn: text(item?.descriptionEn, 300),
      descriptionTr: text(item?.descriptionTr, 300),
      noteAr: text(item?.noteAr, 140),
      noteEn: text(item?.noteEn, 140),
      noteTr: text(item?.noteTr, 140),
      since: /^\d{4}-\d{2}-\d{2}$/.test(since) ? since : '',
      image: isStoreImage(image) ? image : '',
      color: CUSTOM_COLORS.includes(color) ? color : CUSTOM_COLORS[0]
    });
  }
  return result;
};
