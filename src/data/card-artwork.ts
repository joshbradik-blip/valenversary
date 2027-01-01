// Storefront-sized artwork previews keyed by verified Printful sync product IDs.
// These are marketing previews, not the original production or downloadable artwork.
const slugs: Readonly<Record<number, string>> = {
  514375940: 'automatic-renewal',
  514395774: 'both-days-yes',
  514438157: 'more-than-yesterday',
  514542199: 'remarry',
  514543235: 'butterflies',
  514653181: 'our-holiday',
  514656271: 'witness',
  514657194: 'ordinary-days',
  514657887: 'first-date-again',
  514658340: 'favorite-human',
  514658863: 'dishwasher',
  514659209: 'favorite-person-to-annoy',
};

export interface CardArtwork {
  front: string;
  inside: string;
}

export function getCardArtwork(productId: number): CardArtwork | undefined {
  const slug = slugs[productId];
  if (!slug) return undefined;
  const base = '/images/card-previews/' + slug;
  return { front: base + '-front.webp', inside: base + '-inside.webp' };
}
