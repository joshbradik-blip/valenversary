import type { APIRoute } from 'astro';
import { createHash, timingSafeEqual } from 'node:crypto';
import { env } from '../../lib/env';
import { DIGITAL_TEST_ORIGIN } from '../../lib/digital-payment-mode';
export const prerender=false;
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff'};
const page=(body:string,status=200)=>new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Resend sandbox QA</title></head><body><main><h1>Resend sandbox QA only</h1>'+body+'</main></body></html>',{status,headers});
const allow=(request:Request)=>new URL(request.url).origin===DIGITAL_TEST_ORIGIN && !!env('DIGITAL_CARDS_RESEND_QA_TOKEN');
export const GET:APIRoute=({request})=>allow(request)?page('<p>This test only sends to the official Resend simulated-delivery inbox. No customer order or email is sent.</p><form id="qa"><label>QA authorization <input name="token" type="password" required autocomplete="off"></label><button>Run sender key test</button></form><div id="result"></div><script>document.querySelector("#qa").addEventListener("submit",async(e)=>{e.preventDefault();const f=e.currentTarget;const token=f.elements.token.value;f.elements.token.value="";const r=await fetch(location.pathname,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});const d=new DOMParser().parseFromString(await r.text(),"text/html");document.querySelector("#result").replaceChildren(...d.body.childNodes);});</script>'):new Response('Not found',{status:404});
export const POST:APIRoute=async({request})=>{
  if(!allow(request)||request.headers.get('origin')!==DIGITAL_TEST_ORIGIN)return new Response('Not found',{status:404});
  if(!request.headers.get('content-type')?.startsWith('application/json'))return page('<p>Invalid request format.</p>',415);
  const provided=(await request.json()).token;
  const expected=env('DIGITAL_CARDS_RESEND_QA_TOKEN')!;
  if(typeof provided!=='string'||Buffer.byteLength(provided)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(provided),Buffer.from(expected)))return page('<p>Not authorized.</p>',403);
  const key=env('DIGITAL_CARDS_TEST_RESEND_API_KEY');
  const from=env('DIGITAL_CARDS_TEST_FROM_EMAIL'),to=env('DIGITAL_CARDS_TEST_EMAIL');
  if(!key?.startsWith('re_'))return page('<p>TEST FAILED: preview-only Resend key is missing or invalid format.</p>',503);
  if(from!=='Our Valenversary <cards@mail.ourvalenversary.com>'||to!=='delivered+valenversary-qa@resend.dev')return page('<p>TEST FAILED: test sender or simulated recipient is not configured as expected.</p>',503);
  try{
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'valenversary-preview-resend-qa-'+createHash('sha256').update(expected).digest('hex')},
      body:JSON.stringify({from,to:[to],subject:'Our Valenversary — Netlify sandbox integration check',text:'Test only. This verifies the preview sending key. No actual card purchase occurred.',html:'<h1>Our Valenversary</h1><p>Test only. This verifies the preview sending key.</p>'})
    });
    if(!response.ok)return page('<p>TEST FAILED: Resend returned HTTP '+response.status+'.</p>',502);
    const data=await response.json();
    if(typeof data.id!=='string'||!/^[a-f0-9-]{36}$/.test(data.id))return page('<p>TEST FAILED: invalid provider response.</p>',502);
    return page('<p>PASS: Netlify preview successfully sent a simulated email using the restricted key. Resend email ID: '+data.id+'</p>');
  }catch{return page('<p>TEST FAILED: could not reach Resend.</p>',502)}
};