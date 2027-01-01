import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import Stripe from 'stripe';
import { env, requireEnv } from './env';
import { stripe } from './stripe';
import { DIGITAL_TEST_ORIGIN, DIGITAL_PRODUCTION_ORIGIN, digitalModeForOrigin, digitalCheckoutMode, digitalKeyName, isDigitalPaymentKey, type DigitalMode } from './digital-payment-mode';
import { digitalPrices, findDigitalCard, digitalPaymentMatches, type DigitalRequest } from './digital-catalog';

import { digitalStorageConfigured, getDigitalStorageOrder, assetExists, fetchDigitalStorageAsset, createDigitalStorageOrder, saveDigitalSession, markDigitalPaid, claimDigitalEmail, markDigitalSent, type Order } from './digital-storage';
const token = () => randomBytes(32).toString('base64url');
const idSafe = (id: string) => /^[0-9a-f-]{36}$/.test(id);
const tokenSafe = (s: string) => /^[A-Za-z0-9_-]{43}$/.test(s);
const privateHeaders = { 'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer', 'X-Robots-Tag':'noindex, nofollow, noarchive', 'X-Content-Type-Options':'nosniff' };
export { privateHeaders };
const resendKey = (mode: DigitalMode) => mode === 'test' ? 'DIGITAL_CARDS_TEST_RESEND_API_KEY' : 'RESEND_API_KEY';
const senderKey = (mode: DigitalMode) => mode === 'test' ? 'DIGITAL_CARDS_TEST_FROM_EMAIL' : 'DIGITAL_CARDS_FROM_EMAIL';
const testEmail = () => requireEnv('DIGITAL_CARDS_TEST_EMAIL').trim().toLowerCase();
const qaEmailMatches = (address: string) => address.trim().toLowerCase() === testEmail();
export function digitalCheckoutEnabled(origin = '') {
  const mode = digitalCheckoutMode(origin, env);
  return !!mode && !!(env(senderKey(mode)) && env(resendKey(mode)) && digitalStorageConfigured(mode) && (mode === 'test' || env('DIGITAL_CARDS_SITE_URL') === DIGITAL_PRODUCTION_ORIGIN));
}
let sandboxStripe: Stripe | undefined;
function digitalStripe(mode: DigitalMode) {
  const key = requireEnv(digitalKeyName(mode));
  if (!isDigitalPaymentKey(mode,key)) throw new Error('Wrong Stripe key mode');
  return mode === 'test' ? (sandboxStripe ??= new Stripe(key)) : stripe();
}
function siteUrl(mode: DigitalMode) {
  if (mode === 'test') return DIGITAL_TEST_ORIGIN;
  const url = new URL(requireEnv('DIGITAL_CARDS_SITE_URL'));
  if (url.origin !== DIGITAL_PRODUCTION_ORIGIN || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid digital-card origin');
  return url.origin;
}
export async function startDigitalCheckout(input: DigitalRequest, origin = '') {
  const mode = digitalCheckoutMode(origin,env);
  if (!mode || !digitalCheckoutEnabled(origin)) throw new Error('Digital checkout not enabled');
  if (mode === 'test' && input.format === 'email' && !qaEmailMatches(input.recipient)) throw new Error('Sandbox recipient must be the configured QA address');
  const card = findDigitalCard(input.cardId);
  if (!card) throw new Error('Invalid card');
  const names = input.format === 'printable' ? ['printable.pdf'] : ['front.png','inside.png'];
  const exists = await Promise.all(names.map(name => assetExists(mode,card.id,name)));
  if (exists.some(x=>!x)) throw new Error('Digital artwork unavailable');
  const id = randomUUID(), buyerToken = token(), recipientToken = token();
  await createDigitalStorageOrder(mode,id,{...input,buyerToken,recipientToken});
  const site = siteUrl(mode);
  const session = await digitalStripe(mode).checkout.sessions.create({
    mode:'payment',
    ...(mode === 'test' ? { customer_email:testEmail() } : {}),
    line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:digitalPrices[input.format],product_data:{name:card.title + (input.format==='email'?' — Personalized e-card':' — Printable PDF'), metadata:{digital_card_id:card.id}}}}],
    ...(mode === 'production' && env('DIGITAL_CARDS_AUTOMATIC_TAX')==='true' ? {automatic_tax:{enabled:true}} : {}),
    metadata:{fulfillment:'digital-card-v1',digital_order_id:id},
    client_reference_id:id,
    success_url:site + '/digital-cards/thanks?order=' + id + '&token=' + buyerToken,
    cancel_url:site + '/digital-cards?card=' + card.id,
  }, {idempotencyKey:'digital-card-checkout-'+id});
  if (session.livemode !== (mode === 'production')) throw new Error('Unexpected Checkout mode');
  await saveDigitalSession(mode,id,session.id);
  if (!session.url) throw new Error('Checkout URL unavailable');
  return session.url;
}

function equalToken(a: string, b: string) { return tokenSafe(a) && tokenSafe(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b)); }
export async function readDigitalOrder(id: string, supplied: string, kind: 'buyer'|'recipient', origin = ''): Promise<Order|null> {
  const mode = digitalModeForOrigin(origin);
  if (!mode || !idSafe(id) || !tokenSafe(supplied)) return null;
  const o=await getDigitalStorageOrder(mode,id);
  if (!o) return null;
  if (!Number.isFinite(o.expiresAt) || o.expiresAt < Date.now() || !equalToken(supplied,kind==='buyer'?o.buyerToken:o.recipientToken)) return null;
  if (kind==='recipient' && (o.state!=='paid' || o.format!=='email')) return null;
  return o;
}
export async function readDigitalAsset(id:string,supplied:string, kind:'buyer'|'recipient', file:'printable.pdf'|'front.png'|'inside.png', origin = '') {
  const mode = digitalModeForOrigin(origin);
  const o = await readDigitalOrder(id,supplied,kind,origin);
  if (!mode || !o || o.state!=='paid' || (kind==='buyer' ? o.format!=='printable'||file!=='printable.pdf' : file==='printable.pdf')) return null;
  return fetchDigitalStorageAsset(mode,o.cardId,file);
}

const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]!);
async function sendMail(mode:DigitalMode,id:string, kind:'printable'|'ecard'|'buyer-receipt', recipient:string, subject:string, text:string, html:string) {
  if (mode === 'test' && !qaEmailMatches(recipient)) throw new Error('Sandbox email recipient is not allowlisted');
  const res = await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+requireEnv(resendKey(mode)),'Content-Type':'application/json','Idempotency-Key':'digital-card-'+kind+'-'+id},
    body:JSON.stringify({from:requireEnv(senderKey(mode)),to:[recipient],subject,text,html}),
  });
  if (!res.ok) throw new Error('Digital email provider returned '+res.status);
}
const cta = (url:string,label:string)=>'<p><a style="display:inline-block;padding:12px 20px;border-radius:30px;background:#d93468;color:white;text-decoration:none;font-family:Arial,sans-serif" href="'+escapeHtml(url)+'">'+label+'</a></p>';
export async function fulfillDigitalCard(session: Stripe.Checkout.Session, mode: DigitalMode = 'production') {
  if (session.livemode !== (mode === 'production')) throw new Error('Stripe event mode mismatch');
  const id = session.metadata?.digital_order_id || '';
  if (!idSafe(id) || session.metadata?.fulfillment!=='digital-card-v1') throw new Error('Invalid digital order reference');
  if (session.payment_status!=='paid') return;
  const pending=await getDigitalStorageOrder(mode,id);
  if (!pending || !digitalPaymentMatches(pending,id,session)) throw new Error('Digital payment mismatch');
  const buyerEmail=(session.customer_details?.email||session.customer_email||'').trim().toLowerCase();
  if (!buyerEmail || (mode==='test' && (!qaEmailMatches(buyerEmail) || (pending.format==='email' && !qaEmailMatches(pending.recipient))))) throw new Error('Invalid payment recipient');
  const order=await markDigitalPaid(mode,id,session.id,buyerEmail,digitalPrices[pending.format],'usd');
  if (order.sent) return;
  // Conditional update claims the first attempt timestamp; retries share the same provider idempotency keys.
  const attempt=await claimDigitalEmail(mode,id);
  if (attempt===null) return;
  if (!Number.isFinite(attempt) || Date.now()-attempt>23*60*60*1000) throw new Error('Digital email retry window exceeded; manual review required');
  const site=siteUrl(mode), buyer=site+'/digital-cards/thanks?order='+id+'&token='+order.buyerToken;
  if (!order.buyerEmail) throw new Error('Missing payment receipt email');
  if (order.format==='email') {
    const link=site+'/digital-cards/open?order='+id+'&token='+order.recipientToken;
    const name=order.toName ? 'Hi '+order.toName+',' : 'Hello,';
    await sendMail(mode,id,'ecard',order.recipient,'Someone sent you a Valenversary card!',name+'\n'+order.signature+' sent you a personal greeting. Open your card: '+link,
      '<div style="font-family:Arial,sans-serif;color:#2a1118"><p>'+escapeHtml(name)+'</p><h1>You’ve got a Valenversary card!</h1><p>'+escapeHtml(order.signature)+' sent you a personal greeting.</p>'+cta(link,'Open your card')+'<p>Our Valenversary · A private greeting, available for 90 days.</p></div>');
    await sendMail(mode,id,'buyer-receipt',order.buyerEmail,'Your Valenversary e-card was sent','Your card has been accepted for delivery. Order details: '+buyer,'<p>Your card has been accepted for delivery.</p>'+cta(buyer,'View order'));
  } else {
    await sendMail(mode,id,'printable',order.buyerEmail,'Your printable Valenversary card is ready','Download your card: '+buyer,'<p>Your printable card is ready. Save it within 90 days.</p>'+cta(buyer,'Download your card'));
  }
  await markDigitalSent(mode,id);
}

