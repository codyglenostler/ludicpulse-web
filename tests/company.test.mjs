import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = resolve(import.meta.dirname, '..');
const read = file => readFileSync(join(root, file), 'utf8');
const html = read('index.html');
const script = read('company.js');

function runPage(writeText, { reduced = false, saveData = false, width = 760, downlink, timing, poster } = {}) {
  const links = [];
  const location = { hash: '#car', search: '?code=example', replace: path => links.push(path) };
  const element = (fields = {}) => ({
    ...fields,
    addEventListener(name, handler) { this[name] = handler; },
    querySelector(name) { return this[name]; },
  });
  const motion = element({ matches: reduced });
  let observe;
  class IntersectionObserver {
    constructor(callback) { observe = callback; }
    observe() {}
  }
  const window = element({
    IntersectionObserver, matchMedia: () => motion,
    setTimeout(fn) { this.dismiss = fn; return 1; },
    clearTimeout() { this.dismiss = undefined; },
  });
  window.performance = { getEntriesByName: () => timing ? [timing] : [] };
  const button = element({
    hidden: true,
    hasAttribute(name) { return this[name] === true; },
    toggleAttribute(name, active) { this[name] = active; },
    setAttribute(name, value) { this[name] = value; },
  });
  const video = element({
    paused: true, clientWidth: width, currentTime: 0, readyState: 4,
    dataset: { small: 'compact', full: 'large' },
    canPlayType: () => 'probably',
    hasAttribute(name) { return name in this; },
    classList: new Set(),
  });
  // This small DOM substitute stores handlers by name. Keep the media
  // pause method separate from the pause event.
  video.addEventListener = (event, handler) => { video['on' + event] = handler; };
  video.play = () => { video.paused = false; video.onplaying(); return Promise.resolve(); };
  video.pause = () => { video.paused = true; video.onpause(); };
  video.classList.remove = video.classList.delete;
  const copy = element({ hidden: true });
  const result = {};
  const document = element({
    '.sculpture img': poster, '#form-motion': video, '#motion-toggle': button,
    '#copy': copy, '#copy-result': result,
    '.address': { textContent: ' cody@ludicpulse.com ' },
  });
  const navigator = { clipboard: { writeText }, connection: { saveData, downlink } };
  runInNewContext(script, { document, location, window, navigator, IntersectionObserver });
  const inView = isIntersecting => observe([{ isIntersecting }]);
  return { location, links, window, copy, result, button, video, inView, motion, document };
}

test('only legacy product fragments move to Pulse and no query is forwarded', () => {
  const { location, links, window: events } = runPage();
  assert.deepEqual(links, ['/pulse/#car']);
  for (const id of ['charging', 'drives', 'car-title', 'charging-title', 'drives-title', 'pulse-privacy-title']) {
    assert.ok(read('pulse/index.html').includes('id="' + id + '"'));
    location.hash = '#' + id;
    events.hashchange();
    assert.equal(links.at(-1), '/pulse/#' + id);
  }
  for (const hash of ['', '#review', '#services', '#contact', '#car?x=1', '#/external', '#Car']) {
    location.hash = hash;
    events.hashchange();
  }
  assert.equal(links.length, 7);
});

test('the business and app contact paths stay independent', () => {
  const contact = html.match(/<a id="contact"[^>]*href="(mailto:[^"]+)"/)?.[1];
  assert.equal(new URL(contact).pathname, 'cody@ludicpulse.com');
  assert.equal(new URL(contact).searchParams.get('subject'), 'AI consulting');
  const displayed = html.match(/class="address">(.+?)<\/a>/)?.[1].replaceAll('<wbr>', '');
  assert.equal(displayed, new URL(contact).pathname);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|cookie|location\.search|clipboard\.read/);
  assert.ok(read('support/index.html').includes('href="mailto:ludictechnologiesllc@gmail.com"'));
  const support = read('support/index.html');
  assert.ok(support.includes('For AI consulting or business improvement, <a href="/#contact">contact Ludic Technologies</a>'));
  assert.doesNotMatch(support, /custom software|software development/i);
  for (const page of ['eta/index.html', 'auth/tesla/callback/index.html', 'pulse/index.html']) {
    assert.doesNotMatch(read(page), /company\.(js|css)|cody@ludicpulse\.com/);
  }
});

test('copying only writes the mailbox on demand and leaves an honest fallback', async () => {
  assert.equal(runPage().copy.hidden, true);
  assert.ok(read('company.css').includes('#copy:not([hidden])'));
  const writes = [];
  const success = runPage(text => writes.push(text));
  assert.equal(success.copy.hidden, false);
  assert.deepEqual(writes, []);
  await success.copy.click();
  assert.deepEqual(writes, ['cody@ludicpulse.com']);
  assert.equal(success.result.textContent, 'Email address copied.');
  success.window.dismiss();
  assert.equal(success.result.textContent, '');
  const blocked = runPage(async () => { throw Error('Denied'); });
  await blocked.copy.click();
  assert.match(blocked.result.textContent, /Select address to copy/);
  blocked.window.dismiss();
  assert.equal(blocked.result.textContent, '');
});

test('both email links open the same clean, direct inquiry', () => {
  const links = Array.from(html.matchAll(/href="(mailto:[^"]+)"/g), match => match[1]);
  assert.deepEqual(links, Array(2).fill('mailto:cody@ludicpulse.com?subject=AI%20consulting'));
  assert.match(html, /aria-label="Copy email address"/);
  assert.match(html, /id="copy-result" role="status"/);
});

test('the homepage presents a short list of owner questions before contact', () => {
  const intro = html.slice(html.indexOf('<h1>'), html.indexOf('id="contact"'));
  const list = intro.match(/<ul class="questions"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(list);
  const questions = Array.from(list.matchAll(/<li>([^<]+)<\/li>/g), match => match[1]);
  assert.ok(questions.length >= 4 && questions.length <= 5);
  assert.ok(questions.every(question => question.endsWith('?')));
  assert.equal(new Set(questions).size, questions.length);
  assert.doesNotMatch(html, /ridge\.webp|gate-hinge|work-review|glints\.webp/i);
});

test('the still is independent of both optional inline motion files', () => {
  const sizes = html.match(/<img[^>]+srcset="([^"]+)"/)?.[1].split(', ');
  assert.equal(sizes.length, 2);
  for (const size of sizes) {
    const [asset, descriptor] = size.split(' ');
    const bytes = readFileSync(join(root, asset));
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
    assert.match(descriptor, /^\d+w$/);
  }
  const video = html.match(/<video\b[^>]*>/)?.[0];
  assert.doesNotMatch(video, /\s(?:autoplay|src|controls)\b/);
  for (const attribute of ['muted', 'playsinline', 'loop', 'preload="none"', 'aria-hidden="true"']) {
    assert.ok(video.includes(attribute));
  }
  for (const size of ['full', 'small']) {
    const path = video.match(new RegExp('data-' + size + '="([^"]+)"'))[1];
    assert.match(path, /^\/assets\/company\/[\w-]+\.mp4$/);
    assert.equal(readFileSync(join(root, path)).subarray(4, 8).toString(), 'ftyp');
  }
  assert.match(html, /<button id="motion-toggle"[^>]+aria-controls="form-motion"/);
});

test('motion starts only in view and a manual pause survives visibility changes', () => {
  const { video, button, inView, document } = runPage();
  assert.equal(video.src, undefined);
  inView(true);
  assert.equal(video.src, 'large');
  assert.equal(video.muted, true);
  assert.equal(button['aria-label'], 'Pause animation');
  inView(false);
  assert.equal(video.paused, true);
  inView(true);
  assert.equal(video.paused, false);
  document.hidden = true;
  document.visibilitychange();
  assert.equal(video.paused, true);
  document.hidden = false;
  document.visibilitychange();
  assert.equal(video.paused, false);
  button.click();
  inView(false);
  inView(true);
  assert.equal(video.paused, true);
  assert.equal(button['aria-label'], 'Play animation');
  button.click();
  assert.equal(video.paused, false);
});

test('reduced motion and data saving skip the download until an explicit play', () => {
  for (const preference of [{ reduced: true }, { saveData: true }]) {
    const { video, button, inView } = runPage(null, { ...preference, width: 320 });
    inView(true);
    assert.equal(video.src, undefined);
    button.click();
    assert.equal(video.src, 'compact');
    assert.equal(video.paused, false);
  }
  const { video, motion, inView } = runPage();
  inView(true);
  motion.matches = true;
  motion.change();
  assert.equal(video.paused, true);
});

test('autoplay rejection leaves a working Play button, media failure leaves the still', async () => {
  const { video, button, inView } = runPage();
  const play = video.play;
  video.play = () => Promise.reject(new Error('Requires user interaction'));
  inView(true);
  await Promise.resolve();
  assert.equal(button['aria-label'], 'Play animation');
  assert.equal(button.hidden, false);
  video.play = play;
  button.click();
  assert.ok(video.classList.has('ready'));
  video.onerror();
  assert.equal(button.hidden, true);
  assert.equal(video.classList.has('ready'), false);
});

test('first view uses local AVIF candidates, WebP fallback and headline font files', () => {
  const source = html.match(/<source type="image\/avif"[^>]*srcset="([^"]+)"/)?.[1];
  assert.ok(source);
  for (const candidate of source.split(', ')) {
    const [name, descriptor] = candidate.split(' ');
    assert.match(descriptor, /^\d+w$/);
    const bytes = readFileSync(join(root, name));
    assert.equal(bytes.subarray(4, 12).toString(), 'ftypavif');
  }
  const css = read('company.css');
  for (const [, file] of html.matchAll(/href="([^"]+\.woff2)" as="font"/g)) {
    assert.ok(css.includes(file));
    assert.equal(readFileSync(join(root, file)).subarray(0, 4).toString(), 'wOF2');
  }
});

test('poster decoding precedes video loading, including a failed decode', async () => {
  for (const success of [true, false]) {
    let finish;
    const poster = { decode: () => new Promise((resolve, reject) => { finish = success ? resolve : reject; }) };
    const { video, inView } = runPage(null, { poster });
    assert.equal(video.src, undefined);
    finish();
    await Promise.resolve();
    inView(true);
    assert.equal(video.src, 'large');
  }
});

test('a wide page uses the compact movie on a slow link and ignores cached timings', () => {
  const fresh = { transferSize: 100300, encodedBodySize: 100000, responseStart: 20, responseEnd: 220 };
  const cached = { ...fresh, transferSize: 0 };
  for (const [timing, downlink, expected] of [
    [fresh, 10, 'compact'], [{ ...fresh, responseEnd: 66 }, 10, 'large'],
    [cached, 10, 'large'], [cached, 3, 'compact'], [undefined, undefined, 'large'],
  ]) {
    const { video, inView } = runPage(null, { poster: { currentSrc: '/image' }, timing, downlink });
    inView(true);
    assert.equal(video.src, expected);
    video.clientWidth = 320;
    inView(false);
    inView(true);
    assert.equal(video.src, expected, 'resizing should not download a second movie');
  }
});

test('the firm leads the homepage and the address appears once, in the footer', () => {
  const head = html.split('</head>')[0].replace(/<script[^>]+>[\s\S]*?<\/script>/g, '');
  for (const tag of ['description', 'og:description', 'twitter:description']) {
    const meta = head.split('\n').find(line => line.includes('="' + tag + '"'));
    assert.match(meta, /Ludic Technologies/);
    assert.doesNotMatch(meta, /Cody|Ostler/i);
  }
  const text = html.split('<body>')[1].replace(/<[^>]+>/g, '');
  assert.equal((text.match(/cody/gi) ?? []).length, 1);
  assert.doesNotMatch(text, /Ostler|Email Cody|Questions I help/i);
  const main = html.match(/<main\b[\s\S]*?<\/main>/)[0];
  assert.equal((main.match(/mailto:/g) ?? []).length, 1);
  assert.match(main, /<\/ul>\s*<a id="contact"[^>]+>[\s\S]*?Get in touch/);
  assert.match(html, /<footer\b[\s\S]*?<address\b[\s\S]*?class="address">cody@/);
});
