import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeEmbeddedStylesForPrint,
  buildStandaloneResumeHtmlDocument,
} from './htmlExport';

test('sanitizeEmbeddedStylesForPrint removes dark background rules, color-scheme dark, razorpay styles, and root-relative links', () => {
  const dirtyStyles = `
    <link rel="stylesheet" href="/assets/index-abc123.css">
    <style data-vite-dev-id="/app/applet/src/index.css">
      html { color-scheme: dark; }
      body { color: #f8fafc; background-color: #0b1120; }
    </style>
    <style>.razorpay-container > iframe { min-height: 100%!important; }</style>
    <style>#paytm-pg-spinner { z-index: 999999; }</style>
    <link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">
  `;

  const cleaned = sanitizeEmbeddedStylesForPrint(dirtyStyles);

  assert.equal(/color-scheme:\s*dark/i.test(cleaned), false);
  assert.equal(/#0b1120/i.test(cleaned), false);
  assert.equal(/razorpay/i.test(cleaned), false);
  assert.equal(/paytm-pg-spinner/i.test(cleaned), false);
  assert.equal(/\/assets\/index-abc123\.css/i.test(cleaned), false);
  assert.match(cleaned, /fonts\.googleapis\.com/);
  assert.match(cleaned, /color-scheme:\s*light;/);
});

test('buildStandaloneResumeHtmlDocument enforces light-only pure white background with zero shadows', () => {
  const html = buildStandaloneResumeHtmlDocument({
    fullName: 'Student Developer',
    resumeInnerHtml: '<div class="resume-print-target bg-white">Resume Content</div>',
    embeddedStylesHtml: '<style>html { color-scheme: dark; } body { background-color: #0b1120; }</style>',
  });

  assert.match(html, /<title>Student_Developer - JIGSY INDIA Resume<\/title>/);
  assert.match(html, /<meta name="color-scheme" content="light only">/);
  assert.match(html, /<html lang="en" class="light" style="color-scheme: light only !important; background: #ffffff !important;/);
  assert.match(html, /<body style="background: #ffffff !important;/);
  assert.match(html, /box-shadow: none !important;/);
  assert.equal(/color-scheme:\s*dark/i.test(html), false);
  assert.equal(/#0b1120/i.test(html), false);
});
