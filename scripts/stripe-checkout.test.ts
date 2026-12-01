import assert from 'node:assert/strict';
import { test } from 'node:test';
import Stripe from 'stripe';

import { StripeProvider } from '@/extensions/payment/stripe';
import {
  PaymentEventType,
  PaymentInterval,
  PaymentType,
} from '@/extensions/payment/types';

test('sets the Stripe amount and billing period from each server quote', async () => {
  const provider = new StripeProvider({
    secretKey: 'sk_test_fixture',
    publishableKey: 'pk_test_fixture',
  });
  const sessions: Stripe.Checkout.SessionCreateParams[] = [];
  Reflect.set(provider, 'client', {
    checkout: {
      sessions: {
        create: async (params: Stripe.Checkout.SessionCreateParams) => {
          sessions.push(params);
          return {
            id: 'cs_test_fixture',
            url: 'https://checkout.stripe.com/test',
          };
        },
      },
    },
  });

  const orders = [
    { amount: 990, interval: PaymentInterval.MONTH },
    { amount: 9490, interval: PaymentInterval.YEAR },
    { amount: 990, interval: PaymentInterval.ONE_TIME },
  ];
  for (const [index, { amount, interval }] of orders.entries()) {
    const oneTime = interval === PaymentInterval.ONE_TIME;
    const description = 'MemeReel Starter';
    const metadata = { app_name: 'MemeReel', order_no: 'fixture-order' };
    await provider.createPayment({
      order: {
        description,
        metadata,
        price: { amount, currency: 'usd' },
        type: oneTime ? PaymentType.ONE_TIME : PaymentType.SUBSCRIPTION,
        plan: oneTime ? undefined : { name: description, interval },
      },
    });

    const session = sessions[index];
    assert.equal(session.mode, oneTime ? 'payment' : 'subscription');
    assert.deepEqual(session.line_items, [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amount,
          product_data: { name: description },
          ...(oneTime ? {} : { recurring: { interval } }),
        },
        quantity: 1,
      },
    ]);
    assert.deepEqual(session.metadata, metadata);
    assert.deepEqual(
      session.subscription_data,
      oneTime ? undefined : { metadata }
    );
    assert.deepEqual(
      session.invoice_creation,
      oneTime ? { enabled: true } : undefined
    );
  }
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
