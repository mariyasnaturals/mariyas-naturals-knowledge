import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolvePurchaseUrl,
  commerceConfig,
  commerceDestinations,
} from '../src/config/commerce.mjs';
const product = { id: 'fixture', commerceEnabled: true, verified: true };
const config = { baseUrl: 'https://www.mariyasnaturals.com', enabled: true };
const mapping = {
  fixture: {
    url: 'https://www.mariyasnaturals.com/product/verified-fixture/',
    verified: true,
  },
};
test('commerce is on, and every gate still has to pass on its own', () => {
  // Purchases are completed on the official store. The switch is on because the
  // per-product destinations are captured from the store itself (see
  // src/data/product-links.ts); the gates below are what keeps a guess out.
  assert.equal(commerceConfig.enabled, true);
  assert.deepEqual(commerceDestinations, {});
  assert.equal(resolvePurchaseUrl(product), undefined);
  assert.equal(resolvePurchaseUrl(product, config, {}), undefined);
  assert.equal(
    resolvePurchaseUrl({ ...product, verified: false }, config, mapping),
    undefined,
  );
  assert.equal(
    resolvePurchaseUrl({ ...product, commerceEnabled: false }, config, mapping),
    undefined,
  );
  assert.equal(
    resolvePurchaseUrl(product, config, {
      fixture: { ...mapping.fixture, verified: false },
    }),
    undefined,
  );
  assert.equal(
    resolvePurchaseUrl(product, config, mapping),
    mapping.fixture.url,
  );
  assert.equal(
    resolvePurchaseUrl({ ...product, verified: true }, config, mapping),
    mapping.fixture.url,
  );
});
test('untrusted or guessed commerce destinations cannot pass origin validation', () => {
  for (const url of [
    'https://mariyasnaturals.in/product/test/',
    '/product/test/',
    'http://www.mariyasnaturals.com/product/test/',
    'https://www.mariyasnaturals.com/',
    'https://user:pass@www.mariyasnaturals.com/product/test/',
    'https://www.mariyasnaturals.com:8443/product/test/',
  ]) {
    assert.throws(() =>
      resolvePurchaseUrl(product, config, { fixture: { url, verified: true } }),
    );
  }
});
