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

// ASINs confirmed against matching product listings and owner-provided full SiteStripe links.
// Two supplied URLs identify B0BSR6GTRQ; keep the first link and one listing.
export const amazonGifts: AmazonGift[] = [
  {
    "id": "B0FSYX9VM8",
    "title": "Personalized Photo & Song Plaque",
    "description": "A keepsake featuring a personal photo, your chosen song, a built-in music player and motion-sensor light.",
    "affiliateUrl": "https://www.amazon.com/Personalized-Girlfriend-Boyfriend-Anniversary-Valentines/dp/B0FSYX9VM8?crid=GXW8UW52TD0X&dib=eyJ2IjoiMSJ9.YhMlIBl5kSe6mwW36UeoBVtb2Dcj_Uo_R_oIhEafHEOvFA2kx5Qi1z-Ad0p9Dt2KvSLLnKAU9J4pfizomfatmBV3pxu3mT2lVhlWvsxPQnNDQqFzPDX0ednL2maB4zNl6c1FpxYPn4ovmNTir3vVA-bYxCUmZ7uVzh4qNKv_ja7pVYNhxhJU9116QlvUX0JxqCL6lM2O2DI9GHROsZjXAm9wOo7z-JNBVLUiqCM_Ki5Fcz71gDthZT3AGPqQPXrmlMSm06LVIByk8vsf4Wb4Q7VUhMjHXFtxtMS_D7YTLzE.iAjVBtsy60nNh4mCQFI-DzowUGwHg9aMVIU3NXKE-2w&dib_tag=se&keywords=couples+gifts+for+him+and+her&qid=1798751971&sprefix=couples+gi%2Caps%2C207&sr=8-22-spons&sp_csd=d2lkZ2V0TmFtZT1zcF9tdGY&psc=1&linkCode=ll2&tag=valenversary-20&linkId=c04610c895bd97ed2b7965911b0ec9ab&language=en_US&gaOptInStatus=true&ref_=as_li_ss_tl",
    "verified": true
  },
  {
    "id": "B0BSR6GTRQ",
    "title": "Do or Drink: Date Night",
    "description": "An adults-only couples card game with 250 prompts, questions and challenges.",
    "affiliateUrl": "https://www.amazon.com/Do-Drink-Date-Night-Drinking/dp/B0BSR6GTRQ?dib=eyJ2IjoiMSJ9.Jw1uHI2IdYsuikfNFF7tWlLw8lGUNXewly6z43LVVgwP7TW6CCGW4j1CljJscJodURwrOTDKoqDOiQRmOuuLLz2E-OIMQ3BdAkCCFNXSby3tFUlvUHgIUj1GPB8nhSurhrLnuAJqVMG27CAr38mZZYseprJeSojADJDyhSOVl4smmHEoj5QTDoUjgWiA9v0VgOI7MIZ0K8jLfd6RQaFtOWglFTM8nlD9rSPEEiB_vkGbnat2tAFrbLSh8BO6Nolcmbz_Q2WJJ6Iw5rf-Sgp7pYUGRr83By3QxTRlrN5zolQ.9OEbpMIXuPu_iR_clX5zMw2jlUjGc3LUh7SZSsrLSW0&dib_tag=se&keywords=couples+card+games&qid=1798751892&sr=8-5&linkCode=ll2&tag=valenversary-20&linkId=26c9b149d8b8a1906a5d17d58b617d04&language=en_US&gaOptInStatus=true&ref_=as_li_ss_tl",
    "verified": true
  },
  {
    "id": "B0DBXM48QB",
    "title": "The 5 Love Languages® Card Game",
    "description": "A two-player game with conversation prompts and date ideas designed to help couples get to know each other better.",
    "affiliateUrl": "https://www.amazon.com/Languages%C2%AE-Discover-Meaningful-Conversations-Questions/dp/B0DBXM48QB?dib=eyJ2IjoiMSJ9.9eAxg33K8AfM3IpmOS41n3RqAf09KUaH08tmXGWorMQBy7VmHaH9ZsDUMX0DPvBEUuJb9veroUUWcWZQCPheXaodAB97lwtBaZ9BVSbEv9K76Z4WDYuWjWSMhN6dHjWpXTIHlnxN5HotRNkS9t2VnDX3vW3_d1RCCUeaCPPmkdZqhtjpTKBbplNP7HmL_c7Cix9zk65TGzuwxGUydaTPX2glFTM8nlD9rSPEEiB_vkEecP6FuLPxMzzzJFhTv18Y69oWfY3zNy-9qMMhhscfENXVDrbT7ATXDlZKHrWNf4g.bTLW2Cb6XyEOhqmD259ZZfdkCfrLCDe0M9Gcvcr77_s&dib_tag=se&keywords=couples+card+games&qid=1798758477&sr=8-25&linkCode=ll2&tag=valenversary-20&linkId=0f7214608e22b8ccb90de11c5fb07f4c&language=en_US&gaOptInStatus=true&ref_=as_li_ss_tl",
    "verified": true
  },
  {
    "id": "B0CCGV1GCR",
    "title": "Funny Sandalwood Soy Candle",
    "description": "A sandalwood-scented candle with a cheeky romantic message for an anniversary or Valentine's Day.",
    "affiliateUrl": "https://www.amazon.com/Valentines-Anniversary-Christmas-Boyfriend-Sandalwood/dp/B0CCGV1GCR?crid=3T5WFWSUB966D&dib=eyJ2IjoiMSJ9.to1pv7OVh2IwPCUv_OnUEhbdbqCOLpw4U9M9PApzK7BONWDbWrPIfPBPv_PrwbXHpyPmm_oONim9lin2tg6yUKtQsRGwzGaYPNFMH9XKzN01hN4XC4dzxADl2EMAiKwVBs8PqHEsrwugXGblKB3bqDHExcgVQHFevFKQkntHPG_nDoiOvBQT9f5TJMUKio5IY1enzrxduv3oJkjzERk5Vg43sJyZOez1VGfW0p7-5UYuYJBfqE60bz6P2JO2v48vBYaRsGDgxJL1t5bGtmWU7CrvFVyT6iUrJ5Ykp4DT_n4.7AXSoGTJ4OTnGfNq1iuMGVY79NQmtXp6LlMM1npSgnw&dib_tag=se&keywords=mens+valentines+gifts&qid=1798845525&sprefix=mens+valentines%2Caps%2C235&sr=8-10&linkCode=ll2&tag=valenversary-20&linkId=262064a7f854200800ba31a92e01bb48&language=en_US&gaOptInStatus=true&ref_=as_li_ss_tl",
    "verified": true
  },
  {
    "id": "B0DP2D7343",
    "title": "OOPERAY Everyday Keychain Tool",
    "description": "A compact multifunction keychain tool for a practical anniversary or Valentine's Day gift.",
    "affiliateUrl": "https://www.amazon.com/OOPERAY-Valentines-Anniversary-EDC-Keychain/dp/B0DP2D7343?crid=3T5WFWSUB966D&dib=eyJ2IjoiMSJ9.to1pv7OVh2IwPCUv_OnUEhbdbqCOLpw4U9M9PApzK7BONWDbWrPIfPBPv_PrwbXHpyPmm_oONim9lin2tg6yUKtQsRGwzGaYPNFMH9XKzN01hN4XC4dzxADl2EMAiKwVBs8PqHEsrwugXGblKB3bqDHExcgVQHFevFKQkntHPG_nDoiOvBQT9f5TJMUKio5IY1enzrxduv3oJkjzERk5Vg43sJyZOez1VGfW0p7-5UYuYJBfqE60bz6P2JO2v48vBYaRsGDgxJL1t5bGtmWU7CrvFVyT6iUrJ5Ykp4DT_n4.7AXSoGTJ4OTnGfNq1iuMGVY79NQmtXp6LlMM1npSgnw&dib_tag=se&keywords=mens%2Bvalentines%2Bgifts&qid=1798845525&sprefix=mens%2Bvalentines%2Caps%2C235&sr=8-34&th=1&linkCode=ll2&tag=valenversary-20&linkId=72931e9c342702ad2e52d3f712e5a968&language=en_US&gaOptInStatus=true&ref_=as_li_ss_tl",
    "verified": true
  }
];

export function isAmazonAffiliateUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const allowedHosts = ['amazon.com', 'www.amazon.com', 'amzn.to', 'a.co', 'link.amazon'];
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      allowedHosts.includes(url.hostname) && url.searchParams.get('tag') === 'valenversary-20';
  } catch {
    return false;
  }
}

export const publishedAmazonGifts = amazonGifts.filter((gift) =>
  gift.verified && gift.title.trim().length > 0 && isAmazonAffiliateUrl(gift.affiliateUrl)
);
