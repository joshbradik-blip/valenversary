// Independent digital SKUs and server-authoritative retail prices.
export const digitalCards = [
  { id: 'automatic-renewal', physicalId: 514375940, title: 'Automatic Renewal', front: 'HAPPY VALENVERSARY!', inside: 'Your subscription to me has been automatically renewed.' },
  { id: 'both-days-yes', physicalId: 514395774, title: "Valentine’s Day? Anniversary? Yes.", front: "VALENTINE’S DAY? ANNIVERSARY? YES.", inside: 'Happy Valenversary. February 14 belongs to us.' },
] as const;
export const digitalPrices = { printable: 199, email: 399 } as const;
export type DigitalFormat = keyof typeof digitalPrices;
export type DigitalCard = typeof digitalCards[number];
export type DigitalRequest = { cardId: string; format: DigitalFormat; recipient: string; toName: string; message: string; signature: string };
export function findDigitalCard(id: unknown) { return digitalCards.find(c => c.id === id); }
export function validateDigitalRequest(input: unknown): DigitalRequest | null {
  if (!input || typeof input !== 'object') return null;
  const o = input as Record<string, unknown>;
  const card = findDigitalCard(o.cardId);
  if (!card || (o.format !== 'printable' && o.format !== 'email')) return null;
  if (o.format === 'printable') return { cardId: card.id, format: o.format, recipient: '', toName: '', message: '', signature: '' };
  const fields = ['recipient', 'toName', 'message', 'signature'] as const;
  if (fields.some(k => typeof o[k] !== 'string')) return null;
  const recipient = (o.recipient as string).trim();
  const toName = (o.toName as string).trim();
  const message = (o.message as string).trim();
  const signature = (o.signature as string).trim();
  if (!recipient || recipient.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(recipient) || /[\r\n]/.test(recipient)) return null;
  if (!signature || signature.length > 80 || /[\r\n]/.test(signature) || toName.length > 80 || /[\r\n]/.test(toName) || !message || message.length > 700 || o.consent !== true) return null;
  return { cardId: card.id, format: o.format, recipient, toName, message, signature };
}

export function digitalPaymentMatches(order: { cardId:string; format:DigitalFormat; sessionId?:string },
  id:string, session: { id:string; payment_status?:string; mode?:string|null; currency?:string|null; amount_subtotal?:number|null; client_reference_id?:string|null; metadata?:Record<string,string>|null }) {
  return !!findDigitalCard(order.cardId) && session.id===order.sessionId && session.payment_status==='paid' && session.mode==='payment' && session.currency==='usd' && session.amount_subtotal===digitalPrices[order.format] && session.client_reference_id===id && session.metadata?.fulfillment==='digital-card-v1' && session.metadata?.digital_order_id===id;
}
