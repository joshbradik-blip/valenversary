/**
 * Curated affiliate inventory. Preserve the user's exact SiteStripe links.
 * A record stays unpublished until its destination and title are confirmed.
 * Do not copy Amazon photos or prices without an authorized source.
 */
export interface AmazonGift {
  id: string;
  title: string;
  description: string;
  affiliateUrl: string;
  verified: boolean;
  imageUrl?: string; // Only an image authorized for affiliate display.
  imageAlt?: string;
}

export const amazonGifts: AmazonGift[] = [
  { id: 'B0gHF3LIr', title: '', description: '', affiliateUrl: 'https://link.amazon/B0gHF3LIr', verified: false },
  { id: 'B07RHcgkD', title: '', description: '', affiliateUrl: 'https://link.amazon/B07RHcgkD', verified: false },
  { id: 'B0bxxhp0B', title: '', description: '', affiliateUrl: 'https://link.amazon/B0bxxhp0B', verified: false },
  { id: 'B07MiCDhR', title: '', description: '', affiliateUrl: 'https://link.amazon/B07MiCDhR', verified: false },
];

export function isAmazonAffiliateUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const allowedHosts = ['amazon.com', 'www.amazon.com', 'amzn.to', 'a.co', 'link.amazon'];
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      allowedHosts.includes(url.hostname);
  } catch {
    return false;
  }
}

export const publishedAmazonGifts = amazonGifts.filter((gift) =>
  gift.verified && gift.title.trim().length > 0 && isAmazonAffiliateUrl(gift.affiliateUrl)
);
