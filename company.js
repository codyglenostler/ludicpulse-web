'use strict';

// Old bookmarks to the product walkthroughs predate the separate company home.
const pulseSections = ['#car', '#charging', '#drives', '#car-title', '#charging-title', '#drives-title', '#pulse-privacy-title'];
function restoreProductLink() {
  if (pulseSections.includes(location.hash)) location.replace('/pulse/' + location.hash);
}
restoreProductLink();
window.addEventListener('hashchange', restoreProductLink);

const copy = document.querySelector('#copy');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  const message = document.querySelector('#copy-result');
  let clearNotice;
  copy.addEventListener('click', async () => {
    window.clearTimeout(clearNotice);
    message.textContent = '';
    try {
      await navigator.clipboard.writeText(document.querySelector('.address').textContent.trim());
      message.textContent = 'Email address copied.';
    } catch {
      message.textContent = 'Select address to copy.';
    }
    clearNotice = window.setTimeout(() => { message.textContent = ''; }, 4000);
  });
}

function chooseMotion(video, connection, poster) {
  const { small, full } = video.dataset;
  if (!small) return full;
  if (video.clientWidth <= 480) return small;

  // Leave headroom above the 4.65 Mbps large movie. Use the still's
  // transfer time when available, without making a separate speed test.
  let mbps = connection?.downlink;
  const timing = poster && window.performance?.getEntriesByName(poster.currentSrc, 'resource').pop();
  if (timing?.transferSize && timing.encodedBodySize && timing.responseEnd > timing.responseStart) {
    mbps = timing.encodedBodySize * 8 / (timing.responseEnd - timing.responseStart) / 1000;
  }
  return mbps > 0 && mbps < 7 ? small : full;
}

// Keep the still visible until an actual frame is playing. Browsers that
// restrict autoplay can start the animation from the same play control.
function configureSculpture(video, button, poster) {
  if (!video.canPlayType('video/mp4')) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let requested = !reduced.matches && !connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  let attempt = 0;

  function showAction(running) {
    const action = running ? 'Pause animation' : 'Play animation';
    button.toggleAttribute('data-running', running);
    button.setAttribute('aria-label', action);
    button.title = action;
  }

  function update() {
    const current = ++attempt;
    if (!requested || document.hidden || !visible) {
      if (!video.paused) {
        // WebKit can rewind a paused inline video as it reenters the viewport.
        const frame = video.currentTime;
        video.pause();
        if (frame > 0 && video.readyState >= 2) video.currentTime = frame;
      }
      showAction(false);
      return;
    }
    if (!video.hasAttribute('src')) {
      video.muted = true;
      video.src = chooseMotion(video, connection, poster);
    }
    showAction(true);
    video.play().catch(() => {
      if (attempt !== current) return;
      requested = false;
      showAction(false);
    });
  }

  video.addEventListener('playing', () => {
    if (video.paused) return;
    video.classList.add('ready');
    showAction(true);
  });
  video.addEventListener('pause', () => {
    if (video.paused) showAction(false);
  });
  video.addEventListener('error', () => {
    requested = false;
    button.hidden = true;
    video.classList.remove('ready');
  });
  button.addEventListener('click', () => {
    requested = !button.hasAttribute('data-running');
    update();
  });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      requested = false;
      update();
    }
  });
  button.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    });
    observer.observe(video);
  } else {
    update();
  }
}

const sculpture = document.querySelector('#form-motion');
if (sculpture) {
  const poster = document.querySelector('.sculpture img');
  const start = () => configureSculpture(sculpture, document.querySelector('#motion-toggle'), poster);
  // Paint the first view before competing for bandwidth with the movie.
  // An unavailable image should never prevent playback.
  if (poster?.decode) poster.decode().then(start, start);
  else start();
}
