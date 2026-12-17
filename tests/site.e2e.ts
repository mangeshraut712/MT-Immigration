import { test, beforeEach } from '@e2e-dev/web';
import { expect } from 'e2e';

beforeEach(async ({ app, browser }) => {
  await browser.route('**/*', async route => {
    const host = new URL(route.request.url).hostname;
    if (host !== '127.0.0.1' && host !== 'localhost') await route.abort();
    else await route.continue();
  });
  await app.open('/MT-Immigration/en/');
});

test('intake validates each step, preserves back navigation and honestly keeps request unsent', async ({ browser, screen }) => {
  await browser.locator('#contact').scrollIntoView();
  await screen.getByRole('button', 'Continue', { exact: true }).tap();
  await expect(browser.locator('#email-error')).toContainText('valid email');
  await screen.getByLabel('Full Name').fill('Synthetic Test');
  await screen.getByLabel('Email Address').fill('synthetic@example.test');
  await screen.getByLabel('Phone', { exact: true }).fill('5550000000');
  await screen.getByRole('combobox', 'Preferred Language').tap();
  await screen.getByRole('option', 'English', { exact: true }).tap();
  await screen.getByRole('button', 'Continue', { exact: true }).tap();
  await expect(screen.getByRole('heading', 'Case Details', { exact: true })).toBeVisible();
  await screen.getByRole('button', 'Continue', { exact: true }).tap();
  await expect(browser.locator('#summary-error')).toContainText('Add a short summary');
  await screen.getByRole('combobox', 'Case Type').tap();
  await screen.getByRole('option', 'Student Visa (F-1)').tap();
  await screen.getByLabel('Brief Summary').fill('Synthetic inquiry for local form testing only.');
  await screen.getByLabel('Passport', { exact: true }).check();
  await screen.getByRole('button', 'Back', { exact: true }).tap();
  await expect(screen.getByLabel('Full Name')).toHaveValue('Synthetic Test');
  await screen.getByRole('button', 'Continue', { exact: true }).tap();
  await expect(screen.getByLabel('Brief Summary')).toHaveValue('Synthetic inquiry for local form testing only.');
  await screen.getByRole('button', 'Continue', { exact: true }).tap();
  await expect(screen.getByRole('heading', 'Review & Submit')).toBeVisible();
  await expect(screen.getByRole('button', 'Submit Request')).toBeDisabled();
  await browser.locator('#consent').check();
  await screen.getByRole('button', 'Submit Request').tap();
  await expect(screen.getByText('This static site cannot accept intake submissions. Please contact the office directly.', { exact: true })).toBeVisible();
  await expect(screen.getByRole('heading', 'Review & Submit')).toBeVisible();
  await expect(screen.getByText('Synthetic Test', { exact: true })).toBeVisible();
});

test('assistant suggestions produce local answers, retain conversation and route to pricing', async ({ screen, browser }) => {
  await screen.getByRole('button', 'Open chat').tap();
  await expect(screen.getByRole('dialog', 'M&T Immigration AI')).toBeVisible();
  await screen.getByRole('button', 'How much is a consultation?', { exact: true }).tap();
  await expect(screen.getByText('Transparent Low-Bono Pricing:', { exact: true })).toBeVisible();
  await screen.getByRole('button', 'Close chat').tap();
  await screen.getByRole('button', 'Open chat').tap();
  await expect(screen.getByText('Transparent Low-Bono Pricing:', { exact: true })).toBeVisible();
  await screen.getByRole('link', 'View All Pricing').tap();
  await expect(screen.getByRole('dialog', 'M&T Immigration AI')).toHaveCount(0);
  await expect(browser).toHaveURL(/#pricing$/);
});

test('assistant safely renders untrusted markup and recovers unknown questions', async ({ screen, browser }) => {
  await screen.getByRole('button', 'Open chat').tap();
  const question = '<em>synthetic unknown question</em>';
  await screen.getByLabel('Ask an immigration question').fill(question);
  await screen.getByRole('button', 'Send message').tap();
  await expect(screen.getByText(question.replace(/[<>]/g, ''), { exact: true })).toBeVisible();
  await expect(screen.getByRole('button', 'Speak to Attorney', { exact: true })).toBeVisible();
  expect(await browser.evaluate(() => Boolean(document.querySelector('[role=log] em')))).toBe(false);
  await screen.getByRole('button', 'Speak to Attorney', { exact: true }).tap();
  await expect(screen.getByText('Book a Consultation:', { exact: true })).toBeVisible();
  await screen.getByRole('link', 'Book Appointment', { exact: true }).tap();
  await expect(browser).toHaveURL(/#contact$/);
});

test('service details open and consultation closes dialog, FAQ expands and viewport fits', async ({ browser, screen }) => {
  await browser.locator('#services').scrollIntoView();
  await browser.locator('#services [aria-haspopup="dialog"]').first().tap();
  await expect(screen.getByRole('dialog')).toBeVisible();
  await expect(screen.getByRole('heading', 'What We Handle')).toBeVisible();
  await browser.locator('[role="dialog"]').getByRole('link', 'Preview intake form', { exact: true }).tap();
  await expect(screen.getByRole('dialog')).toHaveCount(0);
  await expect(browser).toHaveURL(/#contact$/);
  await browser.locator('#faq').scrollIntoView();
  await screen.getByRole('button', "How do consultations work?").tap();
  await expect(screen.getByText(/Consultations are the first step for most matters/)).toBeVisible();
  expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('navigation reaches real sections and missing pages recover home', async ({ browser, screen, app }) => {
  const mobile = await browser.evaluate(() => innerWidth < 1024);
  if (mobile) await screen.getByRole('button', 'Open navigation menu').tap();
  await browser.locator(mobile ? '#mobile-menu' : 'nav .hidden.lg\\:flex').getByRole('link', 'Services', { exact: true }).tap();
  await expect(browser).toHaveURL(/#services$/);
  if (mobile) await expect(screen.getByRole('button', 'Open navigation menu')).toBeVisible();
  await app.open('/synthetic-missing-page');
  await expect(screen.getByRole('heading', 'This page is not in the record.')).toBeVisible();
  await screen.getByRole('link', 'Back to Home').tap();
  await expect(browser.locator('#services')).toHaveCount(1);
});

 test('every service opens its own details and supports dismissing', async ({ browser, screen }) => {
  await browser.locator('#services').scrollIntoView();
  const cards = browser.locator('#services [aria-haspopup="dialog"]');
  await expect(cards).toHaveCount(9);
  const records = [
    ['Visitor Visa (B1/B2)', 'DS-160 preparation and guidance'],
    ['Student Visa (F-1)', 'Admission pathway guidance'],
    ['Marriage-Based', 'Adjustment of status (I-130, I-485)'],
    ['Change of Status', 'Eligibility and risk assessment'],
    ['Work Permit (I-765)', 'Category-specific eligibility analysis'],
    ['Asylum (I-589)', 'Application prep and affidavit support'],
    ['U Visa (Victims)', 'I-918 and Supplement B support'],
    ['Advance Parole', 'Travel authorization preparation'],
    ['Expedite Requests', 'Compelling request drafting'],
  ];
  for (let i = 0; i < records.length; i++) {
    await cards.nth(i).tap();
    await expect(screen.getByRole('dialog')).toBeVisible();
    await expect(screen.getByRole('heading', 'What We Handle')).toBeVisible();
    await expect(screen.getByRole('heading', 'Key Requirements')).toBeVisible();
    await expect(browser.locator('[role="dialog"]').getByRole('heading', records[i][0], { exact: true })).toBeVisible();
    await expect(browser.locator('[role="dialog"]').getByText(records[i][1], { exact: true })).toBeVisible();
    await screen.getByRole('button', 'Close', { exact: true }).tap();
    await expect(screen.getByRole('dialog')).toHaveCount(0);
  }
});
 test('services suggestion routes to services and assistant topics remain usable', async ({ screen, browser }) => {
  await screen.getByRole('button', 'Open chat').tap();
  await screen.getByRole('button', 'What services do you offer?', { exact: true }).tap();
  await expect(screen.getByText('Immigration Services:', { exact: true })).toBeVisible();
  await browser.locator('[role="dialog"]').getByRole('link', 'Explore Services', { exact: true }).tap();
  await expect(browser).toHaveURL(/#services$/);
  await screen.getByRole('button', 'Open chat').tap();
  for (const [question, heading] of [
    ['F-1 student visa', 'F-1 Student Visa Guide:'],
    ['visitor visa', 'B1/B2 Visitor Visa Information:'],
    ['H-1B visa', 'H-1B Specialty Occupation Visa:'],
    ['asylum', 'Asylum & Refugee Status:'],
    ['citizenship', 'Naturalization (Citizenship):'],
    ['document checklist', 'General Document Checklist:'],
  ]) {
    await screen.getByLabel('Ask an immigration question').fill(question);
    await screen.getByRole('button', 'Send message').tap();
    await expect(screen.getByText(heading, { exact: true })).toBeVisible();
  }
});

test('contact fields show full phone guidance on mobile and retain desktop columns', async ({ browser, screen }) => {
  await browser.locator('#contact form').scrollIntoView();
  await expect(screen.getByLabel('Phone', { exact: true })).toBeVisible();
  const geometry = await browser.evaluate(() => {
    const phone = document.querySelector<HTMLInputElement>('#phone')!;
    const language = document.querySelector('#language')!;
    const p = phone.getBoundingClientRect(), l = language.getBoundingClientRect();
    return { viewport: innerWidth, phoneWidth: p.width, phoneY: p.y, languageY: l.y, phoneX: p.x, languageX: l.x,
      placeholder: phone.placeholder, overflow: document.documentElement.scrollWidth > innerWidth };
  });
  expect(geometry.placeholder).toBe('+1 (555) 000-0000');
  expect(geometry.overflow).toBe(false);
  if (geometry.viewport < 640) { expect(geometry.phoneWidth >= 250).toBe(true); expect(geometry.languageY > geometry.phoneY + 40).toBe(true); }
  else { expect(geometry.languageX > geometry.phoneX).toBe(true); expect(Math.abs(geometry.phoneY-geometry.languageY) < 2).toBe(true); }
});
