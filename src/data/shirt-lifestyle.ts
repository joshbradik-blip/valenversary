// Candid marketing previews keyed by verified Printful sync product IDs.
// Official product and variant images remain the default and are used in the cart.
const slugs: Readonly<Record<number, string>> = {
  514651138: 'the-knot',
  514651406: 'the-knot',
  514659800: 'planner-passenger',
  514660178: 'planner-passenger',
  514660704: 'adventure',
  514661543: 'adventure',
  514662340: 'idea-alibi',
  514663010: 'idea-alibi',
  514663577: 'rules',
  514762380: 'rules',
  514763084: 'found-my-person',
  514763681: 'found-my-person',
  514764115: 'married-coffee',
  514764635: 'married-coffee',
  514807949: 'my-everything',
  514808446: 'my-everything',
  514647081: 'signature-cupid',
  514647715: 'signature-hearts',
  514648909: 'signature-rings',
  514547401: 'quite-a-catch',
  514547244: 'quite-a-catch',
};

export function getShirtLifestyle(productId: number): string | undefined {
  const slug = slugs[productId];
  return slug ? '/images/shirt-lifestyle/' + slug + '.webp' : undefined;
}
