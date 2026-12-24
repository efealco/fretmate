import { createGuitarStrings, spreadStrings } from './guitarStrings.js';
import { continueAppPastItsFrame } from './phoneEdges.js';
import { strings } from './strings.js';

const LANGUAGE_KEY = 'lang';
/** The apps save everything that they share with each other under keys that start like this. */
const APP_STORAGE_PREFIX = 'fretmate:';
const OTHER_LANGUAGE = { tr: 'en', en: 'tr' };

// Outer device sizes in unscaled px. The screens inside are 1180 px wide (browser) and 390x844 (phone).
const PHONE = { width: 414, height: 868 };
const BROWSER = { width: 1182, minHeight: 560, maxHeight: 880 };

/** Distance between the guitar strings, as a share of the browser's height. */
const STRING_GAP = { device: 0.045, pageEdge: 0.085 };

const stage = document.getElementById('stage');
const browserSlot = document.getElementById('browser-slot');
const phoneSlot = document.getElementById('phone-slot');
const phoneApp = document.getElementById('phone-app');
const phoneScene = document.getElementById('phone-scene');
const languageToggle = document.getElementById('language-toggle');
const guitarStrings = createGuitarStrings(document.getElementById('strings'));

function readStoredLanguage() {
  try {
    return localStorage.getItem(LANGUAGE_KEY);
  } catch {
    return null; // Storage can be blocked by the browser's privacy settings.
  }
}

function storeLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // The choice still applies to this visit.
  }
}

function detectLanguage() {
  const stored = readStoredLanguage();
  if (Object.hasOwn(strings, stored)) return stored;
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

function translateElements(texts) {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = texts[element.dataset.i18n];
  }
  for (const element of document.querySelectorAll('[data-i18n-title]')) {
    element.title = texts[element.dataset.i18nTitle];
  }
  for (const element of document.querySelectorAll('[data-i18n-aria-label]')) {
    element.ariaLabel = texts[element.dataset.i18nAriaLabel];
  }
}

function applyLanguage(language) {
  const texts = strings[language];
  document.documentElement.lang = language;
  document.title = texts.pageTitle;
  document.querySelector('meta[name="description"]').content = texts.pageDescription;
  languageToggle.textContent = texts.switchLanguage;
  languageToggle.lang = OTHER_LANGUAGE[language];
  translateElements(texts);
}

function toggleLanguage() {
  const language = OTHER_LANGUAGE[document.documentElement.lang];
  storeLanguage(language);
  applyLanguage(language);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function fitPhone(availableHeight) {
  return { ...PHONE, scale: Math.min(1, availableHeight / PHONE.height) };
}

/** The browser keeps its logical width; its height stretches within limits to fill the stage. */
function fitBrowser(availableWidth, availableHeight) {
  const scale = Math.min(1, availableWidth / BROWSER.width, availableHeight / BROWSER.minHeight);
  const height = clamp(availableHeight / scale, BROWSER.minHeight, BROWSER.maxHeight);
  return { width: BROWSER.width, height, scale };
}

function resizeSlot(slot, { width, height, scale }) {
  slot.style.setProperty('--width', `${width}px`);
  slot.style.setProperty('--height', `${height}px`);
  slot.style.setProperty('--scale', scale);
}

function fitDevices() {
  const availableHeight = phoneSlot.parentElement.clientHeight;
  const gap = parseFloat(getComputedStyle(stage).columnGap);
  const phone = fitPhone(availableHeight);
  const browserWidth = stage.clientWidth - gap - phone.width * phone.scale;

  resizeSlot(phoneSlot, phone);
  resizeSlot(browserSlot, fitBrowser(browserWidth, availableHeight));
  stretchGuitarStrings();
}

/** From one edge of the page to the other, held by the middle of both devices. */
function stretchGuitarStrings() {
  const browser = browserSlot.getBoundingClientRect();
  const phone = phoneSlot.getBoundingClientRect();
  const middle = window.scrollY + phone.top + phone.height / 2;
  const nearDevice = spreadStrings(middle, browser.height * STRING_GAP.device);
  const atPageEdge = spreadStrings(middle, browser.height * STRING_GAP.pageEdge);

  guitarStrings.stretch([
    { x: 0, heights: atPageEdge },
    { x: browser.left, heights: nearDevice },
    { x: browser.right, heights: nearDevice },
    { x: phone.left, heights: nearDevice },
    { x: phone.right, heights: nearDevice },
    { x: document.documentElement.clientWidth, heights: atPageEdge },
  ]);
}

function keepDevicesFitted() {
  const observer = new ResizeObserver(fitDevices);
  observer.observe(stage);
  observer.observe(phoneSlot.parentElement); // Its height also changes when a caption wraps.
}

/** The strings between the devices answer whenever one app hands something over to the other. */
function strumOnSync() {
  window.addEventListener('storage', ({ key }) => {
    if (key?.startsWith(APP_STORAGE_PREFIX)) guitarStrings.strum();
  });
}

function pluckWithPointer() {
  let previous = null;
  window.addEventListener('pointermove', ({ pageX: x, pageY: y }) => {
    if (previous) guitarStrings.pluckBetween(previous, { x, y });
    previous = { x, y };
  });
  document.documentElement.addEventListener('pointerleave', () => (previous = null));
}

function loadApps() {
  for (const frame of document.querySelectorAll('iframe[data-src]')) {
    frame.src = frame.dataset.src;
  }
}

function start() {
  applyLanguage(detectLanguage());
  languageToggle.addEventListener('click', toggleLanguage);
  keepDevicesFitted();
  strumOnSync();
  pluckWithPointer();
  loadApps();
  continueAppPastItsFrame(phoneApp, phoneScene, { onSplashStart: guitarStrings.strum });
}

const isRedirecting = document.documentElement.classList.contains('is-redirecting');
if (!isRedirecting) start();
