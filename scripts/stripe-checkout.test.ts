import assert from 'node:assert/strict';
import { test } from 'node:test';
import Stripe from 'stripe';

import { StripeProvider } from '@/extensions/payment/stripe';
import {
  PaymentEventType,
  PaymentInterval,
  PaymentType,
} from '@/extensions/payment/types';
import { getStripePriceId } from '@/shared/lib/stripe-prices';

const priceId = 'price_fixture';
const oneDollarMonth = {
  id: priceId,
  active: true,
  unit_amount: 100,
  currency: 'usd',
  product: { active: true },
  type: 'recurring',
  recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed' },
};
const monthly = {
  type: PaymentType.SUBSCRIPTION,
  productId: priceId,
  price: { amount: 100, currency: 'usd' },
  plan: { name: 'MemeReel Starter', interval: PaymentInterval.MONTH },
  metadata: { app_name: 'MemeReel', order_no: 'fixture-order' },
};

function providerWithMockPrice() {
  const provider = new StripeProvider({
    secretKey: 'sk_test_fixture',
    publishableKey: 'pk_test_fixture',
  });
  const payRequests: Stripe.Checkout.SessionCreateParams[] = [];
  Reflect.set(provider, 'client', {
    prices: {
      retrieve: async (id: string) => {
        assert.equal(id, priceId);
        return oneDollarMonth;
      },
    },
    checkout: {
      sessions: {
        create: async (params: Stripe.Checkout.SessionCreateParams) => {
          payRequests.push(params);
          return {
            id: 'cs_test_fixture',
            url: 'https://checkout.stripe.com/test',
          };
        },
      },
    },
  });
  return { provider, payRequests };
}

test('maps a Stripe Price to a confirmed plan and currency', () => {
  const mapping =
    '{"starter-monthly":"price_usd","starter-monthly_eur":"price_eur"}';
  assert.equal(
    getStripePriceId(mapping, 'starter-monthly', 'eur'),
    'price_eur'
  );
  assert.equal(
    getStripePriceId(mapping, 'starter-monthly', 'USD'),
    'price_usd'
  );
  assert.equal(getStripePriceId(mapping, 'credits-once-starter', 'usd'), '');
  assert.throws(() =>
    getStripePriceId(
      '{"starter-monthly":"prod_wrong"}',
      'starter-monthly',
      'usd'
    )
  );
});

test('uses a matching Stripe Price for subscriptions and preserves dynamic checkout', async () => {
  const { provider, payRequests } = providerWithMockPrice();
  await provider.createPayment({ order: monthly });
  assert.deepEqual(payRequests[0].line_items, [
    { price: priceId, quantity: 1 },
  ]);
  assert.equal(payRequests[0].mode, 'subscription');
  assert.deepEqual(
    payRequests[0].subscription_data?.metadata,
    monthly.metadata
  );

  await provider.createPayment({
    order: {
      description: 'MemeReel Credits Top-up',
      price: { amount: 400, currency: 'usd' },
      type: PaymentType.ONE_TIME,
    },
  });
  assert.equal(payRequests[1].mode, 'payment');
  assert.equal(payRequests[1].line_items?.[0].price_data?.unit_amount, 400);
});

test('stops checkout when the Stripe Price does not match the amount, currency, or billing interval', async () => {
  const { provider, payRequests } = providerWithMockPrice();
  for (const order of [
    { ...monthly, price: { amount: 990, currency: 'usd' } },
    { ...monthly, price: { amount: 100, currency: 'eur' } },
    { ...monthly, plan: { ...monthly.plan, interval: PaymentInterval.YEAR } },
    { ...monthly, type: PaymentType.ONE_TIME },
  ]) {
    await assert.rejects(
      provider.createPayment({ order }),
      /Price does not match/
    );
  }
  assert.equal(payRequests.length, 0);
});

test('authenticates a Stripe failed-payment webhook without marking it as paid', async () => {
  const signingSecret = 'whsec_fixture';
  const provider = new StripeProvider({
    secretKey: 'sk_test_fixture',
    publishableKey: 'pk_test_fixture',
    signingSecret,
  });
  const payload = JSON.stringify({
    type: 'invoice.payment_failed',
    data: { object: {} },
  });
  const signature = new Stripe(
    'sk_test_fixture'
  ).webhooks.generateTestHeaderString({
    payload,
    secret: signingSecret,
  });
  const event = await provider.getPaymentEvent({
    req: new Request('https://www.memereel.io/api/payment/notify/stripe', {
      method: 'POST',
      body: payload,
      headers: { 'stripe-signature': signature },
    }),
  });
  assert.equal(event.eventType, PaymentEventType.PAYMENT_FAILED);
  assert.equal(event.paymentSession, undefined);
});
