import type { APIRoute } from 'astro';
import { timingSafeEqual } from 'node:crypto';
import { env } from '../../lib/env';
import { DIGITAL_TEST_ORIGIN } from '../../lib/digital-payment-mode';
import { stageTestDigitalAsset, testDigitalStoragePing } from '../../lib/digital-storage';

export const prerender=false;
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const auth=(value:unknown)=>{ const key=env('DIGITAL_CARDS_ASSET_UPLOAD_QA_TOKEN'); return typeof value==='string'&&!!key&&/^[a-f0-9]{64}$/.test(value)&&/^[a-f0-9]{64}$/.test(key)&&timingSafeEqual(Buffer.from(value),Buffer.from(key)); };
const result=(message:string,status=200)=>new Response(JSON.stringify({message}),{status,headers:{...headers,'Content-Type':'application/json'}});
export const GET: APIRoute=({url})=>{
 if(url.origin!==DIGITAL_TEST_ORIGIN||!env('DIGITAL_CARDS_ASSET_UPLOAD_QA_TOKEN'))return result('Not found',404);
 return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Private Digital Card Storage QA</title></head><body><h1>Private Digital Card Storage QA</h1><form id="qa"><label>Temporary QA credential file <input id="token" type="file" accept=".txt" required></label><p><label>Card <select id="card"><option value="automatic-renewal">Automatic Renewal</option><option value="both-days-yes">Both Days Yes</option></select></label></p><p><label>Private artwork file <input type="file" id="asset" accept=".pdf,.png"></label></p><button type="button" id="ping">Check private storage</button> <button type="submit">Upload private artwork</button></form><p id="status" role="status"></p><script>
 const status=document.getElementById('status');
 async function send(body){status.textContent='Working…';try {const response=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:(await document.getElementById('token').files[0].text()).trim(),...body})});const data=await response.json();status.textContent=response.status+' '+data.message;}catch{status.textContent='Request failed';}}
 document.getElementById('ping').addEventListener('click',()=>send({action:'ping'}));
 document.getElementById('qa').addEventListener('submit',event=>{event.preventDefault();const file=document.getElementById('asset').files[0];if(!file||file.size>5*1024*1024){status.textContent='Select a PNG or PDF of up to 5 MB';return;}const reader=new FileReader();reader.onload=()=>send({action:'upload',cardId:document.getElementById('card').value,filename:file.name,base64:String(reader.result).split(',')[1]});reader.readAsDataURL(file);});
 </script></body></html>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8',"Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'"}});
};
export const POST: APIRoute=async({url,request})=>{
 if(url.origin!==DIGITAL_TEST_ORIGIN||request.headers.get('origin')!==DIGITAL_TEST_ORIGIN||!request.headers.get('content-type')?.startsWith('application/json'))return result('Not found',404);
 try{
  const payload=await request.json();
  if(!auth(payload.token))return result('Unauthorized',401);
  if(payload.action==='ping'){const info=await testDigitalStoragePing();return info.ok&&info.privateBucket?result('Private storage ready'):result('Storage check failed',500);}
  const {cardId,filename,base64}=payload;
  if(payload.action!=='upload'||!['automatic-renewal','both-days-yes'].includes(cardId)||!['front.png','inside.png','printable.pdf'].includes(filename)||typeof base64!=='string'||base64.length>7*1024*1024||! /^[A-Za-z0-9+/]+={0,2}$/.test(base64))return result('Invalid file request',400);
  const bytes=Buffer.from(base64,'base64'); const pdf=filename==='printable.pdf';
  if(bytes.length<8||bytes.length>5*1024*1024||(pdf?bytes.subarray(0,5).toString()!=='%PDF-':bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'))return result('Invalid file',400);
  const file=new File([new Uint8Array(bytes)],filename,{type:pdf?'application/pdf':'image/png'});
  await stageTestDigitalAsset(cardId,filename,file);return result('Uploaded '+cardId+'/'+filename);
 }catch{return result('Private storage operation failed',500);}
};
