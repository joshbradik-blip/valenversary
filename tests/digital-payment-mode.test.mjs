import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalCheckoutMode, digitalModeForOrigin, canFulfillWebhook, DIGITAL_TEST_ORIGIN, DIGITAL_PRODUCTION_ORIGIN, digitalKeyName, digitalWebhookSecretName } from '../src/lib/digital-payment-mode.ts';

const env = (values) => (key) => values[key];
const testVars = { DIGITAL_CARDS_TEST:'true', DIGITAL_CARDS_TEST_STRIPE_KEY:'rk_test_example', DIGITAL_CARDS_TEST_WEBHOOK_SECRET:'example', DIGITAL_CARDS_TEST_EMAIL:'test@example.invalid', STRIPE_SECRET_KEY:'sk_live_example' };
test('sandbox can only use its own test key, not the production secret', () => {
  assert.equal(digitalCheckoutMode(DIGITAL_TEST_ORIGIN,env(testVars)), 'test');
  for (const key of ['DIGITAL_CARDS_TEST_STRIPE_KEY','DIGITAL_CARDS_TEST_WEBHOOK_SECRET','DIGITAL_CARDS_TEST_EMAIL','DIGITAL_CARDS_TEST']) {
    assert.equal(digitalCheckoutMode(DIGITAL_TEST_ORIGIN,env({...testVars,[key]:undefined})),null);
  }
  assert.equal(digitalCheckoutMode(DIGITAL_TEST_ORIGIN,env({...testVars,DIGITAL_CARDS_TEST_STRIPE_KEY:'sk_live_example'})),null);
  assert.equal(digitalCheckoutMode('https://deploy-preview-17--valenversary.netlify.app',env(testVars)),null);
  assert.equal(digitalKeyName('test'),'DIGITAL_CARDS_TEST_STRIPE_KEY');
  assert.equal(digitalWebhookSecretName('test'),'DIGITAL_CARDS_TEST_WEBHOOK_SECRET');
});
test('production requires a live key, explicit production flag and production context',()=>{
  assert.equal(digitalCheckoutMode(DIGITAL_PRODUCTION_ORIGIN,env(testVars)),null);
  const vars={ STRIPE_SECRET_KEY:'rk_live_example', DIGITAL_CARDS_ENABLED:'true', CONTEXT:'production' };
  assert.equal(digitalCheckoutMode(DIGITAL_PRODUCTION_ORIGIN,env(vars)),'production');
  assert.equal(digitalCheckoutMode(DIGITAL_PRODUCTION_ORIGIN,env({...vars,STRIPE_SECRET_KEY:'rk_test_example'})),null);
  assert.equal(digitalCheckoutMode(DIGITAL_PRODUCTION_ORIGIN,env({...vars,CONTEXT:'deploy-preview'})),null);
});
test('webhook test events cannot reach the physical fulfillment branch',()=>{
  assert.equal(canFulfillWebhook('test',false,'digital-card-v1'),true);
  assert.equal(canFulfillWebhook('test',false,undefined),false);
  assert.equal(canFulfillWebhook('test',false,'other'),false);
  assert.equal(canFulfillWebhook('test',true,'digital-card-v1'),false);
  assert.equal(canFulfillWebhook('production',false,'digital-card-v1'),false);
  assert.equal(canFulfillWebhook('production',true,undefined),true);
  assert.equal(canFulfillWebhook(null,true,undefined),false);
  assert.equal(digitalModeForOrigin('https://unrelated.example.invalid'),null);
});
