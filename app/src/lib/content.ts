/**
 * Build-time fetch of CMS content (Services, Add-Ons, Gallery, Testimonials,
 * Banners, FAQs) from the companion admin app's public `/api/content` endpoint. Called exactly
 * once, at the top of index.astro's frontmatter, which runs in Node during
 * `astro build` — not in the browser, so there's no relative-URL/same-origin
 * shortcut like the client-side lead-submission helper (leadsApi.ts) uses.
 *
 * Defaults to the admin app's OWN Netlify URL, not the public
 * smgdigitalsolutions.com domain: this site's own `/admin/*` rewrite proxies
 * to that same admin app, so going through the public domain here would be a
 * self-referential fetch during this site's own build (broken two ways —
 * this site isn't deployed yet during its own build, and it depends on the
 * cross-site rewrite proxy working, which is a separate concern from
 * whether the admin app itself is up). Fetching the admin app's origin
 * directly sidesteps both. `PUBLIC_ADMIN_ORIGIN` still overrides for local
 * dev, same as leadsApi.ts.
 *
 * Throws on failure rather than falling back to empty content — a broken
 * build is far preferable to silently shipping a site with missing
 * Services/Gallery/Add-Ons sections.
 */

const ADMIN_ORIGIN = import.meta.env.PUBLIC_ADMIN_ORIGIN || 'https://smgdigitalsolutionsadmin.netlify.app';
const CONTENT_ENDPOINT = `${ADMIN_ORIGIN}/admin/api/content`;

export type AddOnUnit = 'MONTHLY' | 'ONE_TIME' | 'QUOTE';

export interface ServiceItemContent {
  id: string;
  title: string;
  description: string;
  iconKey: string;
}

export interface ServiceCategoryContent {
  id: string;
  label: string;
  iconKey: string;
  services: ServiceItemContent[];
}

export interface AddOnItemContent {
  id: string;
  name: string;
  price: string;
  unit: AddOnUnit;
  description: string;
  iconKey: string;
}

export interface AddOnCategoryContent {
  id: string;
  title: string;
  iconKey: string;
  items: AddOnItemContent[];
}

/**
 * What a Gallery item really is, set in the admin. Only CLIENT_PROJECT is
 * real client work; demos and concepts are never shown as case studies or
 * client work.
 */
export type GalleryLabel = 'CLIENT_PROJECT' | 'DEMO' | 'CONCEPT';

export const GALLERY_LABEL_TEXT: Record<GalleryLabel, string> = {
  CLIENT_PROJECT: 'Client Project',
  DEMO: 'Demo',
  CONCEPT: 'Concept',
};

/** Link text for a gallery item's live site, by label. */
export const GALLERY_LINK_TEXT: Record<GalleryLabel, string> = {
  CLIENT_PROJECT: 'Visit live site',
  DEMO: 'View live demo',
  CONCEPT: 'View concept',
};

export interface GalleryProjectContent {
  id: string;
  title: string;
  label: GalleryLabel;
  /** Legacy text tag; the admin keeps it equal to the label's text. Prefer `label`. */
  type: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
}

export interface TestimonialContent {
  id: string;
  authorName: string;
  authorTitle: string | null;
  quoteText: string;
  /** Optional short line from the quote, shown as the big quote. */
  highlight: string | null;
  rating: number | null;
  imageUrl: string | null;
  imageAlt: string | null;
}

export interface BannerContent {
  id: string;
  message: string;
  ctaLabel: string | null;
  ctaHref: string | null;
}

export interface SignupFormContent {
  id: string;
  placement: 'POPUP' | 'INLINE';
  headline: string;
  bodyText: string | null;
  buttonLabel: string;
  imageUrl: string | null;
}

export interface HealthCheckFormContent {
  id: string;
  headline: string;
  bodyText: string | null;
  buttonLabel: string;
  imageUrl: string | null;
}

export interface LinkInBioFormContent {
  id: string;
  slug: string;
  headline: string;
  bodyText: string | null;
  buttonLabel: string;
  imageUrl: string | null;
}

export interface FaqContent {
  id: string;
  question: string;
  answer: string;
}

/** A published FAQ with where it's shown. Every published FAQ is on /faq. */
export interface PlacedFaqContent extends FaqContent {
  showOnHomepage: boolean;
  showOnWebsites: boolean;
  /** Order on the Websites page, separate from the main FAQ order. */
  websitesOrder: number;
}

export interface SiteContent {
  serviceCategories: ServiceCategoryContent[];
  addOnCategories: AddOnCategoryContent[];
  galleryProjects: GalleryProjectContent[];
  testimonials: TestimonialContent[];
  banners: {
    announcement: BannerContent | null;
    pricingCallout: BannerContent | null;
  };
  /** FAQs marked for the homepage (up to 6), in admin order. */
  faqs: FaqContent[];
  /** Every published FAQ, in admin order (the /faq page). */
  allFaqs: PlacedFaqContent[];
  signupForms: {
    popup: SignupFormContent | null;
    inline: SignupFormContent | null;
    healthCheck: HealthCheckFormContent | null;
    linkInBio: LinkInBioFormContent[];
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  const response = await fetch(CONTENT_ENDPOINT);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch site content from ${CONTENT_ENDPOINT} (status ${response.status}). Is the admin app deployed and reachable?`,
    );
  }
  return response.json();
}

/** FAQs marked for the Websites services page, in that page's own order. */
export function websitesFaqs(content: SiteContent): PlacedFaqContent[] {
  return content.allFaqs
    .filter((faq) => faq.showOnWebsites)
    .sort((a, b) => a.websitesOrder - b.websitesOrder);
}

/** The tag a gallery item shows. Falls back to "Concept" so nothing is ever shown as client work by mistake. */
export function galleryTag(project: GalleryProjectContent): string {
  return GALLERY_LABEL_TEXT[project.label] ?? GALLERY_LABEL_TEXT.CONCEPT;
}

/** The live-site link text for a gallery item (unknown label reads as a concept). */
export function galleryLinkText(project: GalleryProjectContent): string {
  return GALLERY_LINK_TEXT[project.label] ?? GALLERY_LINK_TEXT.CONCEPT;
}
