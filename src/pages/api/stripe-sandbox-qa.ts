import type { APIRoute } from 'astro';
import { createHash, timingSafeEqual } from 'node:crypto';
import Stripe from 'stripe';
import { env } from '../../lib/env';
import { DIGITAL_TEST_ORIGIN, isDigitalPaymentKey } from '../../lib/digital-payment-mode';
import { digitalPrices, digitalCards } from '../../lib/digital-catalog';

export const prerender = false;
const headers = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff'};
const page=(body:string,status=200)=>new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stripe sandbox QA</title></head><body><main><h1>Stripe sandbox QA only</h1>'+body+'</main></body></html>',{status,headers});
const allow=(request:Request)=>new URL(request.url).origin===DIGITAL_TEST_ORIGIN && !!env('DIGITAL_CARDS_STRIPE_QA_TOKEN');
export const GET:APIRoute=({request})=>allow(request)?page('<p>No physical or digital orders will be created. Only sandbox Checkout Sessions are tested.</p><form id="qa"><label>QA authorization <input name="token" type="password" required autocomplete="off"></label><button>Create both sandbox test sessions</button></form><div id="result"></div><script>document.querySelector("#qa").addEventListener("submit",async(e)=>{e.preventDefault();const f=e.currentTarget;const token=f.elements.token.value;f.elements.token.value="";const r=await fetch(location.pathname,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});const d=new DOMParser().parseFromString(await r.text(),"text/html");document.querySelector("#result").replaceChildren(...d.body.childNodes);});</script>'):new Response('Not found',{status:404});
export const POST:APIRoute=async({request})=>{
  if(!allow(request) || request.headers.get('origin')!==DIGITAL_TEST_ORIGIN) return new Response('Not found',{status:404});
  if (!request.headers.get('content-type')?.startsWith('application/json')) return page('<p>Invalid request format.</p>',415);
  const provided=(await request.json()).token;
  const expected=env('DIGITAL_CARDS_STRIPE_QA_TOKEN')!;
  if(typeof provided!=='string' || Buffer.byteLength(provided)!==Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(provided),Buffer.from(expected)))return page('<p>Not authorized.</p>',403);
  const key=env('DIGITAL_CARDS_TEST_STRIPE_KEY');
  if(!isDigitalPaymentKey('test',key))return page('<p>Sandbox key missing or incorrect mode.</p>',503);
  const stripe=new Stripe(key!);
  const card=digitalCards[0];
  const rows:string[]=[];
  for(const format of ['printable','email'] as const){
    try{
      const session=await stripe.checkout.sessions.create({
        mode:'payment',
        line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:digitalPrices[format],product_data:{name:card.title + (format==='email'?' — Personalized e-card':' — Printable PDF'),metadata:{digital_card_id:card.id}}}}],
        metadata:{fulfillment:'digital-sandbox-qa',qa_format:format},
        success_url:DIGITAL_TEST_ORIGIN+'/api/stripe-sandbox-qa',
        cancel_url:DIGITAL_TEST_ORIGIN+'/api/stripe-sandbox-qa',
      },{idempotencyKey:'sandbox-qa-'+format+'-'+createHash('sha256').update(expected).digest('hex')});
      if(session.livemode || session.amount_total!==digitalPrices[format] || session.currency!=='usd' || !session.url || new URL(session.url).origin!=='https://checkout.stripe.com')throw new Error('Unexpected test Checkout result');
      rows.push('<li>'+format+': PASS — USD '+(session.amount_total/100).toFixed(2)+'; test mode only. <a href="'+session.url.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">Open '+format+' sandbox checkout</a></li>');
    }catch(e){
      const err=e as {statusCode?:number;type?:string};
      const status=typeof err.statusCode==='number'?err.statusCode:0;
      rows.push('<li>'+format+': FAILED'+(status?' (Stripe HTTP '+status+')':' — invalid response or configuration')+'.</li>');
    }
  }
  return page('<ul>'+rows.join('')+'</ul><p>Use Stripe test card details only. No order or email will be sent.</p>');
};
