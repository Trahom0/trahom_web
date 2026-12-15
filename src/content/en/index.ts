import { campaigns } from './campaigns';
import { careers } from './careers';
import { contact } from './contact';
import { donate } from './donate';
import { familySignup } from './familySignup';
import { footer } from './footer';
import { gallery } from './gallery';
import { header } from './header';
import { home } from './home';
import { impact } from './impact';
import { mission } from './mission';
import { privacy } from './privacy';
import { seo } from './seo';
import { shared } from './shared';
import { sponsorOrphan } from './sponsorOrphan';
import { sponsorLanding } from './sponsorLanding';
import { appPage } from './appPage';
import { terms } from './terms';

export const enContent = {
  shared,
  header,
  footer,
  home,
  mission,
  impact,
  campaigns,
  contact,
  donate,
  gallery,
  familySignup,
  sponsorOrphan,
  sponsorLanding,
  appPage,
  seo,
  privacy,
  terms,
  careers
} as const;

export type EnContent = typeof enContent;
