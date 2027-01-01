// Only our published store and the explicitly identified Stripe sandbox preview
// may use digital fulfillment. No preview may fall back to a live payment key.
export type DigitalMode = 'production' | 'test';
type Env = (name: string) => string | undefined;
export const DIGITAL_TEST_ORIGIN = 'https://deploy-preview-16--valenversary.netlify.app';
export const DIGITAL_PRODUCTION_ORIGIN = 'https://ourvalenversary.com';
export function digitalModeForOrigin(origin: string): DigitalMode | null {
  if (origin === DIGITAL_TEST_ORIGIN) return 'test';
  if (origin === DIGITAL_PRODUCTION_ORIGIN) return 'production';
  return null;
}
export function digitalKeyName(mode: DigitalMode) {
  return mode === 'test' ? 'DIGITAL_CARDS_TEST_STRIPE_KEY' : 'STRIPE_SECRET_KEY';
}
export function isDigitalPaymentKey(mode: DigitalMode, key: string | undefined) {
  return mode === 'test' ? /^(?:rk|sk)_test_/.test(key || '') : /^(?:rk|sk)_live_/.test(key || '');
}
export function digitalWebhookSecretName(mode: DigitalMode) {
  return mode === 'test' ? 'DIGITAL_CARDS_TEST_WEBHOOK_SECRET' : 'STRIPE_WEBHOOK_SECRET';
}
export function digitalCheckoutMode(origin: string, env: Env): DigitalMode | null {
  const mode = digitalModeForOrigin(origin);
  if (!mode || !isDigitalPaymentKey(mode, env(digitalKeyName(mode)))) return null;
  if (mode === 'test' && (env('DIGITAL_CARDS_TEST') !== 'true' || !env(digitalWebhookSecretName(mode)) || !env('DIGITAL_CARDS_TEST_EMAIL'))) return null;
  if (mode === 'production' && (env('CONTEXT') !== 'production' || env('DIGITAL_CARDS_ENABLED') !== 'true')) return null;
  return mode;
}
export function canFulfillWebhook(mode: DigitalMode | null, livemode: boolean, fulfillment: string | undefined) {
  // Sandbox events are never allowed to fall through to Printful.
  if (mode === 'test') return !livemode && fulfillment === 'digital-card-v1';
  return mode === 'production' && livemode;
}
