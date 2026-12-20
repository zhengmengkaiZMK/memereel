// Run against a local production build with Playwright installed.
// Tests never contact a payment processor, upload service or generation provider.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_BASE_URL || 'http://localhost:4398';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const locales = {
  en: 'en-US',
  zh: 'zh-TW',
  ja: 'ja-JP',
  ko: 'ko-KR',
  it: 'it-IT',
  fr: 'fr-CA',
  pt: 'pt-BR',
  ar: 'ar-SA',
  id: 'id-ID',
};
const template = '/templates/waterfall-bob-haircut-ai-template';
const checkout = 'https://checkout.example.test/ready';
const photo =
  'public/media/templates/waterfall-bob-haircut/showcase-photo-1.webp';
const result = base + '/media/templates/waterfall-bob-haircut.mp4';

// Reproduce the text-node replacement that translation extensions can perform,
// even if they ignore the button's translate="no" instruction.
async function translateAndClick(button) {
  await button.evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode())
      if (walker.currentNode.textContent.trim()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const font = document.createElement('font');
      font.textContent = '【' + node.textContent + '】';
      node.replaceWith(font);
    }
  });
  await button.locator('font').first().click();
}

async function check(browser, locale, mobile, configs) {
  const page = await browser.newPage({
    locale: locales[locale],
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  page.setDefaultTimeout(10000);
  const prefix = locale === 'en' ? '' : '/' + locale;
  const user = {
    id: 'fixture',
    email: 'test@example.test',
    name: 'Tester',
    emailVerified: true,
    credits: { remainingCredits: 500, hdAllowed: true },
  };
  let signedIn = false;
  const errors = [],
    generations = [],
    payments = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    const ok = (data) => route.fulfill({ json: { code: 0, data } });
    if (url.href === checkout)
      return route.fulfill({ contentType: 'text/html', body: 'Checkout' });
    if (url.origin !== base || request.resourceType() === 'media')
      return route.abort();
    switch (url.pathname) {
      case '/api/auth/get-session':
        return route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify(
            signedIn
              ? {
                  user,
                  session: {
                    id: 'test',
                    userId: user.id,
                    expiresAt: '2035-01-01T00:00:00.000Z',
                  },
                }
              : null
          ),
        });
      case '/api/user/get-user-info':
        return ok(user);
      case '/api/user/get-user-credits':
        return ok(user.credits);
      case '/api/config/get-configs':
        return ok({
          ...configs,
          stripe_enabled: 'true',
          default_payment_provider: 'stripe',
          select_payment_enabled: mobile ? 'false' : 'true',
          viral_family_reference_video_waterfall_bob_haircut: result,
        });
      case '/api/storage/upload-image':
        return ok({ urls: [base + '/' + photo.slice(7)] });
      case '/api/ai/generate':
        generations.push(request.postDataJSON());
        return ok({ id: 'test' });
      case '/api/ai/query':
        return ok({
          status: 'success',
          taskInfo: JSON.stringify({ videos: [{ url: result }] }),
        });
      case '/api/payment/checkout':
        payments.push(request.postDataJSON());
        return ok({ checkoutUrl: checkout });
    }
    if (url.pathname.startsWith('/api/'))
      return route.fulfill({ json: { code: 1 } });
    return route.continue();
  });
  const open = async (path) => {
    await page.goto(base + prefix + path, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('html').getAttribute('lang'), locale);
    assert.equal(
      await page.locator('html').getAttribute('dir'),
      locale === 'ar' ? 'rtl' : 'ltr'
    );
  };
  const gen = page.locator('#generator .btn-gen');
  const ready = async () => {
    await page.locator('#generator .btn-gen:enabled').waitFor();
    assert.equal(
      (await gen.innerText()).trim(),
      require('../src/config/locale/messages/' + locale + '/studio.json')
        .generateVideo
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      ),
      'horizontal overflow'
    );
  };
  try {
    await page.goto(base + '/?source=qa#top', { waitUntil: 'commit' });
    await page.waitForURL(base + (prefix || '/') + '?source=qa#top');
    await page.locator('.meme-hero .meme-actions button:enabled').click();
    await page.locator('[role=dialog] #email').waitFor();
    await open(template);
    await ready();
    await translateAndClick(gen);
    await page.locator('[role=dialog] #signup-name').waitFor();
    signedIn = true;
    await open(template);
    await ready();
    await page
      .locator('#generator input[type=file]')
      .first()
      .setInputFiles(photo);
    await page.locator('#generator .upfilled').waitFor();
    await translateAndClick(gen);
    await page
      .locator('#generator .gp-video video[src="' + result + '"]')
      .waitFor();
    assert.equal(generations.length, 1);
    const body = generations[0];
    assert.equal(body.family, 'waterfall_bob_haircut');
    assert.equal(body.options.image_input.length, 1);
    assert.equal(Number(body.options.duration), 5);
    assert.equal(body.mediaType, 'video');
    if (mobile) {
      user.credits.remainingCredits = 0;
      await open(template + '?source=qa');
      await ready();
      await gen.click();
      await translateAndClick(
        page.locator('[role=dialog] [data-product-id="credits-once-popular"]')
      );
    } else {
      await open('/pricing');
      await page.locator('.meme-account [aria-haspopup=menu]').last().waitFor();
      await page.locator('.meme-account button.rounded-full').waitFor();
      await translateAndClick(
        page.locator('[data-product-id="credits-once-starter"]').first()
      );
      await page
        .getByRole('dialog')
        .getByText('Stripe', { exact: true })
        .click();
    }
    await page.waitForURL(checkout);
    assert.equal(payments.length, 1);
    const payment = payments[0];
    assert.equal(payment.locale, locale);
    assert.equal(payment.currency.toUpperCase(), 'USD');
    assert.equal(payment.payment_provider, 'stripe');
    assert.equal(
      payment.product_id,
      mobile ? 'credits-once-popular' : 'credits-once-starter'
    );
    if (mobile)
      assert.equal(payment.return_url, prefix + template + '?source=qa');
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      locale,
      mobile ? 'mobile' : 'desktop',
      body.model,
      payment.product_id
    );
  } catch (error) {
    console.error(
      'FAIL',
      locale,
      mobile ? 'mobile' : 'desktop',
      page.url(),
      error.message.slice(0, 350),
      errors.slice(0, 3),
      await page
        .locator('body')
        .innerText()
        .then((s) => s.slice(0, 190))
        .catch(() => '')
    );
    process.exitCode = 1;
  } finally {
    await page.close();
  }
}
(async () => {
  const configs = (
    await (
      await fetch(base + '/api/config/get-configs', { method: 'POST' })
    ).json()
  ).data;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
  });
  try {
    const jobs = (
      process.argv.slice(2).length
        ? process.argv.slice(2)
        : Object.keys(locales)
    ).flatMap((l) =>
      [true, false].map((m) => () => check(browser, l, m, configs))
    );
    while (jobs.length)
      await Promise.all(jobs.splice(0, 4).map((job) => job()));
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
