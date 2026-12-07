import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import {
  ACTIVATION,
  MEASUREMENT_ID_PATTERN,
  PUBLISHED,
  SITE_HOSTS,
  isMeasurementHost,
  resolveMeasurementId,
} from '../src/data/analytics-config.ts';
import { consentCopy } from '../src/data/consent.ts';
import { privacyCopy } from '../src/data/privacy.ts';

/**
 * The published measurement configuration (MN-TRACK-002), pinned.
 *
 * These are the owner's identifiers, not ours to change: a test that breaks here
 * means somebody edited a value that has to match Google Analytics and Google
 * Tag Manager exactly.
 */

const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'];

test('the published identifiers are the ones the owner configured', () => {
  assert.equal(PUBLISHED.ga4Account, '303609122');
  assert.equal(PUBLISHED.ga4Property, '564470913');
  assert.equal(PUBLISHED.ga4Stream, '16351726550');
  assert.equal(PUBLISHED.measurementId, 'G-1X77JJDQ9E');
  assert.equal(PUBLISHED.gtmContainer, 'GTM-PSX2JPXX');
  assert.equal(PUBLISHED.gtmVersion, 'Version 2');
  assert.equal(
    PUBLISHED.gtmVersionName,
    'Mariyas IN-COM Cross-Domain Tracking',
  );
  assert.equal(PUBLISHED.publishedOn, '2026-12-07T19:24:00+05:30');
  assert.deepEqual(
    [...PUBLISHED.crossDomain],
    [
      'mariyasnaturals.in',
      'www.mariyasnaturals.in',
      'mariyasnaturals.com',
      'www.mariyasnaturals.com',
    ],
  );
  assert.ok(MEASUREMENT_ID_PATTERN.test(PUBLISHED.measurementId));
});

test('only the two .in hosts may measure', () => {
  assert.deepEqual(
    [...SITE_HOSTS],
    ['mariyasnaturals.in', 'www.mariyasnaturals.in'],
  );
  for (const host of [
    'mariyasnaturals.in',
    'www.mariyasnaturals.in',
    'MARIYASNATURALS.IN',
  ]) {
    assert.equal(isMeasurementHost(host), true, `${host} should measure`);
  }
  for (const host of [
    'www.mariyasnaturals.cloud',
    'mariyasnaturals.cloud',
    'localhost',
    '127.0.0.1',
    'preview-123.pages.dev',
    'www.mariyasnaturals.com',
    'mariyasnaturals.in.example.com',
    '',
  ]) {
    assert.equal(isMeasurementHost(host), false, `${host} must never measure`);
  }
  // The review flag is the only way a non-production host can exercise the path.
  assert.equal(isMeasurementHost('127.0.0.1', { debug: true }), true);
  assert.equal(isMeasurementHost('example.com', { debug: false }), false);
});

test('a build without a Measurement ID stays unmeasured', () => {
  assert.equal(resolveMeasurementId(undefined), '');
  assert.equal(resolveMeasurementId(''), '');
  assert.equal(resolveMeasurementId('   '), '');
  assert.equal(resolveMeasurementId('UA-12345-1'), '');
  assert.equal(resolveMeasurementId('G-'), '');
  assert.equal(resolveMeasurementId('G-1X77JJDQ9E'), 'G-1X77JJDQ9E');
  assert.equal(resolveMeasurementId(' G-1X77JJDQ9E '), 'G-1X77JJDQ9E');
});

test('activation is an explicit, documented release decision', () => {
  assert.equal(typeof ACTIVATION.approved, 'boolean');
  assert.equal(ACTIVATION.approved, true);
  assert.equal(ACTIVATION.requiresConsent, true);
  assert.ok(ACTIVATION.approvedOn);
  assert.ok(ACTIVATION.note.length > 20);
});

test('the component loads gtag directly and never another container', () => {
  const component = readFileSync('src/components/Analytics.astro', 'utf8');
  // The store's containers must not be named in the part that ships to a
  // browser. (The frontmatter comment is build-time only.)
  const shipped = component.slice(component.indexOf('<script'));
  for (const container of ['GTM-PKMJ49G9', 'GTM-K3MJQL4T', 'GTM-PSX2JPXX']) {
    assert.ok(
      !shipped.includes(container),
      `the shipped script mentions ${container}`,
    );
  }
  assert.match(component, /send_page_view:\s*false/);
  assert.match(component, /linker:\s*\{/);
  assert.match(component, /accept_incoming:\s*true/);
  assert.match(component, /ad_storage:\s*'denied'/);
  assert.match(component, /analytics_storage:\s*'granted'/);
  // Automatic page views are off, so exactly one page_view is sent by hand.
  assert.match(component, /record\('page_view'/);
  // The click handler must not cancel navigation, which would break the linker.
  assert.ok(
    !/preventDefault\s*\(/.test(component),
    'the analytics click handler must never call preventDefault',
  );
});

test('the consent and privacy copy exist in all five languages', () => {
  for (const locale of LOCALES) {
    const consent = consentCopy[locale];
    for (const [key, value] of Object.entries(consent)) {
      assert.equal(typeof value, 'string', `${locale}.${key}`);
      assert.ok(value.trim().length > 2, `${locale}.${key} is empty`);
    }
    assert.notEqual(
      consent.accept,
      consent.reject,
      `${locale}: distinct choices`,
    );

    const privacy = privacyCopy[locale];
    assert.ok(privacy.title.length > 3, `${locale}: title`);
    assert.ok(privacy.description.length > 20, `${locale}: description`);
    assert.ok(privacy.sections.length >= 6, `${locale}: sections`);
    const text = [
      privacy.intro,
      privacy.contactBody,
      ...privacy.sections.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
      ]),
    ].join('\n');
    // What a notice must actually say.
    assert.ok(
      text.includes('G-1X77JJDQ9E'),
      `${locale}: names the Measurement ID`,
    );
    assert.ok(text.includes('564470913'), `${locale}: names the property`);
    assert.ok(
      text.includes('mariyasnaturals.com'),
      `${locale}: names the store host`,
    );
    assert.ok(text.includes('_ga'), `${locale}: names the cookies`);
    assert.ok(
      text.includes('enquiry@mariyasnaturals.com'),
      `${locale}: gives a contact address`,
    );
    assert.ok(
      text.includes('+91 90488 88 394'),
      `${locale}: gives the WhatsApp number`,
    );
  }
});

test('the built output matches the configuration it was given', (t) => {
  if (!existsSync('dist/en/index.html')) {
    t.skip('no build output yet — the built check runs in test:analytics');
    return;
  }
  const html = readFileSync('dist/en/index.html', 'utf8');
  const configured =
    /const measurementId = "(G-[A-Z0-9]+)"/.exec(html)?.[1] ?? '';
  const hasBanner =
    /<(section|aside|div)[^>]*data-analytics-consent[\s>=]/.test(html);
  // A page may only carry the banner if it is actually configured to measure,
  // and it may never carry an identifier other than the published one.
  assert.equal(hasBanner, configured !== '', 'banner and Measurement ID agree');
  if (configured) assert.equal(configured, PUBLISHED.measurementId);
});
