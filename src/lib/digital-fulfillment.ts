import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import type Stripe from 'stripe';
import { env, requireEnv } from './env';
import { stripe } from './stripe';
import { digitalPrices, findDigitalCard, digitalPaymentMatches, type DigitalRequest } from './digital-catalog';

const COLLECTION = 'digitalCardOrders';
const DAY = 86400000;
const token = () => randomBytes(32).toString('base64url');
const idSafe = (id: string) => /^[0-9a-f-]{36}$/.test(id);
const tokenSafe = (s: string) => /^[A-Za-z0-9_-]{43}$/.test(s);
const privateHeaders = { 'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer', 'X-Robots-Tag':'noindex, nofollow, noarchive', 'X-Content-Type-Options':'nosniff' };
export { privateHeaders };
export function digitalCheckoutEnabled() {
  // Explicit runtime activation; live Stripe keys are never used by previews.
  const key = env('STRIPE_SECRET_KEY') || '';
  const production = env('CONTEXT') === 'production' && env('DIGITAL_CARDS_ENABLED') === 'true' && key.startsWith('sk_live_');
  const test = env('DIGITAL_CARDS_TEST') === 'true' && key.startsWith('sk_test_');
  return (production || test) && !!(env('DIGITAL_CARDS_FROM_EMAIL') && env('RESEND_API_KEY') && env('FIREBASE_PRIVATE_KEY') && env('FIREBASE_PROJECT_ID') && env('FIREBASE_CLIENT_EMAIL') && env('DIGITAL_CARDS_SITE_URL'));
}
function firebase() {
  return getApps()[0] || initializeApp({
    credential: cert({ projectId: requireEnv('FIREBASE_PROJECT_ID'), clientEmail: requireEnv('FIREBASE_CLIENT_EMAIL'), privateKey: requireEnv('FIREBASE_PRIVATE_KEY').replace(/\\n/g,'\n') }),
    storageBucket: env('FIREBASE_STORAGE_BUCKET') || requireEnv('FIREBASE_PROJECT_ID') + '.firebasestorage.app',
  });
}
const db = () => getFirestore(firebase());
const bucket = () => getStorage(firebase()).bucket();
const orderRef = (id: string) => db().collection(COLLECTION).doc(id);
function siteUrl() {
  const url = new URL(requireEnv('DIGITAL_CARDS_SITE_URL'));
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid digital-card origin');
  return url.origin;
}
type Order = DigitalRequest & { buyerToken: string; recipientToken: string; createdAt: Timestamp; expiresAt: Timestamp; sessionId?: string; state: 'pending'|'paid'; sent?: boolean; emailAcceptedAt?: Timestamp; emailFirstAttemptAt?: Timestamp; buyerEmail?: string };
const assetPath = (cardId: string, file: string) => 'private-digital-cards/' + cardId + '/' + file;
export async function startDigitalCheckout(input: DigitalRequest) {
  if (!digitalCheckoutEnabled()) throw new Error('Digital checkout not enabled');
  const card = findDigitalCard(input.cardId);
  if (!card) throw new Error('Invalid card');
  const names = input.format === 'printable' ? ['printable.pdf'] : ['front.png','inside.png'];
  const exists = await Promise.all(names.map(async name => (await bucket().file(assetPath(card.id,name)).exists())[0]));
  if (exists.some(x=>!x)) throw new Error('Digital artwork unavailable');
  const id = randomUUID(), buyerToken = token(), recipientToken = token();
  const order: Order = { ...input, buyerToken, recipientToken, createdAt: Timestamp.now(), expiresAt: Timestamp.fromMillis(Date.now()+7*DAY), state:'pending' };
  await orderRef(id).create(order);
  const site = siteUrl();
  const session = await stripe().checkout.sessions.create({
    mode:'payment', payment_method_types:['card'],
    line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:digitalPrices[input.format],product_data:{name:card.title + (input.format==='email'?' — Personalized e-card':' — Printable PDF'), metadata:{digital_card_id:card.id}}}}],
    ...(env('STRIPE_AUTOMATIC_TAX')==='true' ? {automatic_tax:{enabled:true}} : {}),
    metadata:{fulfillment:'digital-card-v1',digital_order_id:id},
    client_reference_id:id,
    success_url:site + '/digital-cards/thanks?order=' + id + '&token=' + buyerToken,
    cancel_url:site + '/digital-cards?card=' + card.id,
  }, {idempotencyKey:'digital-card-checkout-'+id});
  await orderRef(id).update({sessionId:session.id});
  if (!session.url) throw new Error('Checkout URL unavailable');
  return session.url;
}

function equalToken(a: string, b: string) { return tokenSafe(a) && tokenSafe(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b)); }
export async function readDigitalOrder(id: string, supplied: string, kind: 'buyer'|'recipient'): Promise<Order|null> {
  if (!idSafe(id) || !tokenSafe(supplied)) return null;
  const snap = await orderRef(id).get();
  if (!snap.exists) return null;
  const o = snap.data() as Order;
  if (o.expiresAt.toMillis() < Date.now() || !equalToken(supplied,kind==='buyer'?o.buyerToken:o.recipientToken)) return null;
  if (kind==='recipient' && (o.state!=='paid' || o.format!=='email')) return null;
  return o;
}
export async function readDigitalAsset(id:string,supplied:string, kind:'buyer'|'recipient', file:'printable.pdf'|'front.png'|'inside.png') {
  const o = await readDigitalOrder(id,supplied,kind);
  if (!o || o.state!=='paid' || (kind==='buyer' ? o.format!=='printable'||file!=='printable.pdf' : file==='printable.pdf')) return null;
  const [bytes] = await bucket().file(assetPath(o.cardId,file)).download();
  return bytes;
}

const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]!);
async function sendMail(id:string, kind:'printable'|'ecard'|'buyer-receipt', recipient:string, subject:string, text:string, html:string) {
  const res = await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+requireEnv('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':'digital-card-'+kind+'-'+id},
    body:JSON.stringify({from:requireEnv('DIGITAL_CARDS_FROM_EMAIL'),to:[recipient],subject,text,html}),
  });
  if (!res.ok) throw new Error('Digital email provider returned '+res.status);
}
const cta = (url:string,label:string)=>'<p><a style="display:inline-block;padding:12px 20px;border-radius:30px;background:#d93468;color:white;text-decoration:none;font-family:Arial,sans-serif" href="'+escapeHtml(url)+'">'+label+'</a></p>';
export async function fulfillDigitalCard(session: Stripe.Checkout.Session) {
  const id = session.metadata?.digital_order_id || '';
  if (!idSafe(id) || session.metadata?.fulfillment!=='digital-card-v1') throw new Error('Invalid digital order reference');
  if (session.payment_status!=='paid') return;
  const ref=orderRef(id);
  const order=await db().runTransaction(async t=>{
    const doc=await t.get(ref);
    if (!doc.exists) throw new Error('Missing digital order');
    const o=doc.data() as Order;
    if (!digitalPaymentMatches(o,id,session)) throw new Error('Digital payment mismatch');
    const buyerEmail=session.customer_details?.email||session.customer_email||'';
    const expiresAt=o.state==='paid'?o.expiresAt:Timestamp.fromMillis(Date.now()+90*DAY);
    if (o.state!=='paid') t.update(ref,{state:'paid',expiresAt,buyerEmail});
    return {...o,state:'paid' as const,expiresAt,buyerEmail};
  });
  if (order.sent) return;
  // Claim the first attempt timestamp transactionally. Resend retries use the same keys;
  // after the provider deduplication window, require manual review instead of blind resend.
  const attempt=await db().runTransaction(async t=>{
    const doc=await t.get(ref); const o=doc.data() as Order;
    if (o.sent) return null;
    const first=o.emailFirstAttemptAt||Timestamp.now();
    if (!o.emailFirstAttemptAt) t.update(ref,{emailFirstAttemptAt:first});
    return first.toMillis();
  });
  if (attempt===null) return;
  if (Date.now()-attempt>23*60*60*1000) throw new Error('Digital email retry window exceeded; manual review required');
  const site=siteUrl(), buyer=site+'/digital-cards/thanks?order='+id+'&token='+order.buyerToken;
  if (!order.buyerEmail) throw new Error('Missing payment receipt email');
  if (order.format==='email') {
    const link=site+'/digital-cards/open?order='+id+'&token='+order.recipientToken;
    const name=order.toName ? 'Hi '+order.toName+',' : 'Hello,';
    await sendMail(id,'ecard',order.recipient,'Someone sent you a Valenversary card!',name+'\n'+order.signature+' sent you a personal greeting. Open your card: '+link,
      '<div style="font-family:Arial,sans-serif;color:#2a1118"><p>'+escapeHtml(name)+'</p><h1>You’ve got a Valenversary card!</h1><p>'+escapeHtml(order.signature)+' sent you a personal greeting.</p>'+cta(link,'Open your card')+'<p>Our Valenversary · A private greeting, available for 90 days.</p></div>');
    await sendMail(id,'buyer-receipt',order.buyerEmail,'Your Valenversary e-card was sent','Your card has been accepted for delivery. Order details: '+buyer,'<p>Your card has been accepted for delivery.</p>'+cta(buyer,'View order'));
  } else {
    await sendMail(id,'printable',order.buyerEmail,'Your printable Valenversary card is ready','Download your card: '+buyer,'<p>Your printable card is ready. Save it within 90 days.</p>'+cta(buyer,'Download your card'));
  }
  await ref.update({sent:true,emailAcceptedAt:Timestamp.now()});
}
