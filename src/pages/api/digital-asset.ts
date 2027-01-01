import type { APIRoute } from 'astro';
import { privateHeaders, readDigitalAsset } from '../../lib/digital-fulfillment';
export const prerender=false;
export const GET:APIRoute=async({url})=>{
  const id=url.searchParams.get('order')||'', token=url.searchParams.get('token')||'', file=url.searchParams.get('file');
  if(file!=='printable.pdf'&&file!=='front.png'&&file!=='inside.png') return new Response('Not found',{status:404,headers:privateHeaders});
  try {
    const bytes=await readDigitalAsset(id,token,file==='printable.pdf'?'buyer':'recipient',file,url.origin);
    if(!bytes) return new Response('Not found',{status:404,headers:privateHeaders});
    return new Response(new Uint8Array(bytes),{headers:{...privateHeaders,'Content-Type':file==='printable.pdf'?'application/pdf':'image/png',...(file==='printable.pdf'?{'Content-Disposition':'attachment; filename="Our-Valenversary-card.pdf"'}:{})}});
  } catch { return new Response('Card unavailable',{status:503,headers:privateHeaders}); }
};
