const toggle = document.getElementById('wordmark-motion-toggle');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const ringImage = new Image();
let wantsMotion = !motionPreference.matches;

function updateMotion() {
  document.documentElement.classList.toggle('wordmark-playing', wantsMotion && !document.hidden);
  toggle.textContent = wantsMotion ? 'Pause logo animation' : 'Play logo animation';
}

ringImage.addEventListener('load', () => {
  document.documentElement.classList.add('wordmark-ready');
  toggle.hidden = false;
  updateMotion();
});
ringImage.src = '/assets/animation/wordmark-ring.webp';

toggle.addEventListener('click', () => {
  wantsMotion = !wantsMotion;
  updateMotion();
});
motionPreference.addEventListener('change', () => {
  wantsMotion = !motionPreference.matches;
  updateMotion();
});
document.addEventListener('visibilitychange', updateMotion);
