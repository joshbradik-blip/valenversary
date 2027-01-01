import type { APIRoute } from 'astro';
import { validateDigitalRequest } from '../../lib/digital-catalog';
import { digitalCheckoutEnabled, startDigitalCheckout, privateHeaders } from '../../lib/digital-fulfillment';
export const prerender=false;
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...privateHeaders,'Content-Type':'application/json'}});
export const POST:APIRoute=async({request})=>{
  if (!digitalCheckoutEnabled(new URL(request.url).origin)) return json({error:'Digital checkout is not open yet.'},503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({error:'Invalid request origin.'},403);
  try {
    const raw=await request.text();
    if(raw.length>5000) return json({error:'Request too large.'},413);
    const input=validateDigitalRequest(JSON.parse(raw));
    if(!input) return json({error:'Check the card and personalization fields.'},400);
    return json({url:await startDigitalCheckout(input,new URL(request.url).origin)});
  } catch { return json({error:'We could not start digital checkout. Please try again.'},500); }
};
