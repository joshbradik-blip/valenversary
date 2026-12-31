import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalPrices, validateDigitalRequest, digitalPaymentMatches, digitalCards } from '../src/lib/digital-catalog.ts';
const good={cardId:'automatic-renewal',format:'email',toName:'My person',recipient:'someone@example.com',message:'I love you!',signature:'Love, me',consent:true};
test('approved price in cents and known cards',()=>{assert.deepEqual(digitalPrices,{printable:199,email:399});assert.equal(digitalCards.length,2)});
test('printable disregards supplied fields and client prices',()=>{assert.deepEqual(validateDigitalRequest({...good,format:'printable',price:0}),{cardId:'automatic-renewal',format:'printable',recipient:'',toName:'',message:'',signature:''})});
test('email personalization and consent validated',()=>{assert.equal(validateDigitalRequest(good).message,'I love you!');for(const bad of [{consent:false},{signature:''},{recipient:'bad'},{message:'x'.repeat(701)},{cardId:'unknown'},{format:'free'},{signature:'a\nb'}]) assert.equal(validateDigitalRequest({...good,...bad}),null)});
test('paid digital session must match stored order, currency, amount and fulfillment',()=>{
  const order={cardId:'automatic-renewal',format:'email',sessionId:'cs_test_example'}, id='test-order';
  const session={id:order.sessionId,payment_status:'paid',mode:'payment',currency:'usd',amount_subtotal:399,client_reference_id:id,metadata:{fulfillment:'digital-card-v1',digital_order_id:id}};
  assert.equal(digitalPaymentMatches(order,id,session),true);
  for(const bad of [{payment_status:'unpaid'},{amount_subtotal:199},{currency:'cad'},{id:'different'},{metadata:{}},{client_reference_id:'different'}]) assert.equal(digitalPaymentMatches(order,id,{...session,...bad}),false);
});
