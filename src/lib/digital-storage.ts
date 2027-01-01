import { env, requireEnv } from './env';
import type { DigitalMode } from './digital-payment-mode';
import type { DigitalRequest } from './digital-catalog';

const prefix=(mode:DigitalMode)=>mode==='test'?'DIGITAL_CARDS_TEST_SUPABASE_':'DIGITAL_CARDS_SUPABASE_';
const setting=(mode:DigitalMode,name:string)=>prefix(mode)+name;
function endpoint(mode:DigitalMode) {
  const url=new URL(requireEnv(setting(mode,'URL')));
  const slug=mode==='test'?'valenversary-digital-test-storage':'valenversary-digital-storage';
  if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co')||url.pathname!=='/functions/v1/'+slug||url.username||url.password||url.port||url.search||url.hash)throw new Error('Invalid isolated storage endpoint');
  return url.toString();
}
export function digitalStorageConfigured(mode:DigitalMode) {
  try { endpoint(mode); return !!env(setting(mode,'ANON_KEY')) && /^[a-f0-9]{64}$/.test(env(setting(mode,'TOKEN'))||''); }
  catch { return false; }
}
async function request(mode:DigitalMode,body:Record<string,unknown>|FormData) {
  const key=requireEnv(setting(mode,'ANON_KEY'));
  const token=requireEnv(setting(mode,'TOKEN'));
  if(!/^[a-f0-9]{64}$/.test(token))throw new Error('Invalid isolated storage token');
  const headers:Record<string,string>={apikey:key,Authorization:'Bearer '+key,'x-valenversary-storage-token':token};
  const multipart=body instanceof FormData;
  if(!multipart)headers['Content-Type']='application/json';
  return fetch(endpoint(mode),{method:'POST',headers,redirect:'error',body:multipart?body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
}
async function call<T>(mode:DigitalMode,body:Record<string,unknown>):Promise<T>{
  const res=await request(mode,body);if(!res.ok)throw new Error('Digital storage request failed: '+res.status);
  return await res.json() as T;
}
export type Order = DigitalRequest & {
  buyerToken:string;recipientToken:string;createdAt:number;expiresAt:number;sessionId?:string;
  state:'pending'|'paid';sent?:boolean;emailAcceptedAt?:number;emailFirstAttemptAt?:number;buyerEmail?:string
};
type Row={card_id:string;format:'printable'|'email';recipient:string;to_name:string;message:string;signature:string;buyer_token:string;recipient_token:string;created_at:string;expires_at:string;session_id:string|null;state:'pending'|'paid';sent:boolean;email_accepted_at:string|null;email_first_attempt_at:string|null;buyer_email:string|null};
const map=(row:Row):Order=>({
  cardId:row.card_id,format:row.format,recipient:row.recipient,toName:row.to_name,message:row.message,signature:row.signature,buyerToken:row.buyer_token,recipientToken:row.recipient_token,
  createdAt:Date.parse(row.created_at),expiresAt:Date.parse(row.expires_at),sessionId:row.session_id||undefined,state:row.state,sent:row.sent,emailAcceptedAt:row.email_accepted_at?Date.parse(row.email_accepted_at):undefined,emailFirstAttemptAt:row.email_first_attempt_at?Date.parse(row.email_first_attempt_at):undefined,buyerEmail:row.buyer_email||undefined,
});
export async function getDigitalStorageOrder(mode:DigitalMode,id:string):Promise<Order|null>{
  const {order}=await call<{order:Row|null}>(mode,{action:'get',id});return order?map(order):null;
}
export async function assetExists(mode:DigitalMode,cardId:string,filename:string){
  return (await call<{exists:boolean}>(mode,{action:'exists',cardId,filename})).exists;
}
export async function fetchDigitalStorageAsset(mode:DigitalMode,cardId:string,filename:string){
  const res=await request(mode,{action:'asset',cardId,filename});if(!res.ok)throw new Error('Private asset unavailable');
  const bytes=await res.arrayBuffer();if(bytes.byteLength<8||bytes.byteLength>5*1024*1024)throw new Error('Invalid private asset size');return Buffer.from(bytes);
}
export async function createDigitalStorageOrder(mode:DigitalMode,id:string,o:DigitalRequest & {buyerToken:string;recipientToken:string}){
  await call(mode,{action:'create',id,order:{card_id:o.cardId,format:o.format,recipient:o.recipient,to_name:o.toName,message:o.message,signature:o.signature,buyer_token:o.buyerToken,recipient_token:o.recipientToken}});
}
export async function saveDigitalSession(mode:DigitalMode,id:string,sessionId:string){await call(mode,{action:'session',id,sessionId});}
export async function markDigitalPaid(mode:DigitalMode,id:string,sessionId:string,buyerEmail:string,cents:number,currency:string){
  const {order}=await call<{order:Row}>(mode,{action:'paid',id,sessionId,buyerEmail,cents,currency});return map(order);
}
export async function claimDigitalEmail(mode:DigitalMode,id:string){
  const {first}=await call<{first:string|null}>(mode,{action:'claim',id});return first===null?null:Date.parse(first);
}
export async function markDigitalSent(mode:DigitalMode,id:string){await call(mode,{action:'sent',id});}
// Sandbox staging only; this is never exported through the customer checkout.
export async function stageTestDigitalAsset(cardId:string,filename:string,file:File){
  const form=new FormData();form.set('cardId',cardId);form.set('filename',filename);form.set('file',file);
  const res=await request('test',form);if(!res.ok)throw new Error('Private asset staging rejected: '+res.status);return res.json();
}
export async function testDigitalStoragePing(){return call<{ok:boolean;privateBucket:boolean}>('test',{action:'ping'});}
