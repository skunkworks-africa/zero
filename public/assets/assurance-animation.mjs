// The Creative Claw render is served locally. Only visible, opted-in motion plays.
const video = document.getElementById('assurance-animation');
const toggle = document.getElementById('animation-toggle');
const status = document.getElementById('animation-status');

if (video && toggle && (video.canPlayType('video/webm') || video.canPlayType('video/mp4'))) {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let wantsPlayback = !motionPreference.matches;
  let visible = false;
  let failed = false;

  video.muted = true;
  video.controls = false;
  toggle.hidden = false;

  function updateButton() {
    toggle.textContent = video.paused ? 'Play animation' : 'Pause animation';
  }

  async function updatePlayback() {
    if (failed || !wantsPlayback || !visible || document.hidden) {
      video.pause();
      updateButton();
      return;
    }
    try {
      await video.play();
    } catch (error) {
      // Pause or source changes can interrupt a pending play request.
      if (error.name !== 'AbortError') wantsPlayback = false;
    }
    updateButton();
  }

  toggle.addEventListener('click', () => {
    wantsPlayback = video.paused;
    updatePlayback();
  });
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  function handleError() {
    failed = true;
    video.pause();
    toggle.hidden = true;
    status.textContent = 'Animation unavailable. The assurance model is shown as a still image.';
    status.hidden = false;
  }
  video.addEventListener('error', handleError);
  const sources = [...video.querySelectorAll('source')];
  const failedSources = new Set();
  sources.forEach(source => source.addEventListener('error', () => {
    failedSources.add(source);
    if (sources.every(item => failedSources.has(item) || !video.canPlayType(item.type))) handleError();
  }));
  motionPreference.addEventListener('change', () => {
    wantsPlayback = !motionPreference.matches;
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  window.addEventListener('pagehide', () => video.pause());
  window.addEventListener('pageshow', updatePlayback);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }, { threshold: 0 });
  observer.observe(video);
}
