const slides = Array.from(document.querySelectorAll('.slide'));
const totalSlides = slides.length;
const progressBar = document.getElementById('progressBar');
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const slideCounter = document.getElementById('slideCounter');

let currentIndex = 0;

slides.forEach((_, i) => {
  const dot = document.createElement('div');
  dot.className = 'dot';
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});
const dots = Array.from(dotsContainer.children);

const snakeCanvas = document.getElementById('snakeCanvas');
const snakeCtx = snakeCanvas.getContext('2d');
let snakeAnimId = null;

function resizeCanvas() {
  snakeCanvas.width = window.innerWidth;
  snakeCanvas.height = window.innerHeight;
}
resizeCanvas();

let resizeTimeout;
function debouncedResize() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(resizeCanvas, 120);
}
window.addEventListener('resize', debouncedResize);
window.addEventListener('orientationchange', () => {
  if (snakeAnimId) {
    cancelAnimationFrame(snakeAnimId);
    snakeAnimId = null;
  }
  setTimeout(resizeCanvas, 200);
});

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function runSnakeTransition(direction) {
  if (snakeAnimId) cancelAnimationFrame(snakeAnimId);

  const duration = 650;
  const startTime = performance.now();
  const w = snakeCanvas.width;
  const h = snakeCanvas.height;
  const midY = h / 2;
  const amplitude = Math.min(h * 0.14, 70);
  const segments = 16;
  const segSpacing = 24;
  const travel = w + segments * segSpacing + 120;

  function frame(now) {
    const elapsed = now - startTime;
    const rawT = Math.min(1, elapsed / duration);
    const t = easeInOutQuad(rawT);

    snakeCtx.clearRect(0, 0, w, h);

    const headX = direction > 0
      ? -60 + t * travel
      : (w + 60) - t * travel;

    for (let i = 0; i < segments; i++) {
      const segX = direction > 0 ? headX - i * segSpacing : headX + i * segSpacing;
      const wavePhase = segX * 0.018 + rawT * 5;
      const segY = midY + Math.sin(wavePhase) * amplitude * (1 - (i / segments) * 0.35);
      const alpha = Math.max(0, 1 - i / segments) * (1 - rawT * 0.25);
      const radius = Math.max(2, 9 - i * 0.5);

      snakeCtx.beginPath();
      snakeCtx.arc(segX, segY, radius, 0, Math.PI * 2);
      snakeCtx.fillStyle = `rgba(0,255,255,${alpha.toFixed(3)})`;
      snakeCtx.shadowColor = '#0ff';
      snakeCtx.shadowBlur = 16;
      snakeCtx.fill();
    }

    if (rawT < 1) {
      snakeAnimId = requestAnimationFrame(frame);
    } else {
      snakeCtx.clearRect(0, 0, w, h);
      snakeAnimId = null;
    }
  }

  snakeAnimId = requestAnimationFrame(frame);
}

function goToSlide(index) {
  if (index < 0 || index >= totalSlides || index === currentIndex) return;

  const direction = index > currentIndex ? 1 : -1;
  runSnakeTransition(direction);

  slides[currentIndex].classList.remove('active');
  currentIndex = index;
  slides[currentIndex].classList.add('active');

  dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  progressBar.style.width = `${((currentIndex + 1) / totalSlides) * 100}%`;
  slideCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === totalSlides - 1;
}

prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === ' ') goToSlide(currentIndex + 1);
  if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
});

let touchStartX = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
});
document.addEventListener('touchend', (e) => {
  const touchEndX = e.changedTouches[0].screenX;
  const diff = touchEndX - touchStartX;
  if (Math.abs(diff) > 50) {
    if (diff < 0) goToSlide(currentIndex + 1);
    else goToSlide(currentIndex - 1);
  }
});

document.querySelectorAll('.gen-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('expanded');
  });
});

const doubleBtn = document.getElementById('doubleBtn');
const resetMooreBtn = document.getElementById('resetMooreBtn');
const moorebar = document.getElementById('moorebar');
const mooreCount = document.getElementById('mooreCount');
const mooreYears = document.getElementById('mooreYears');

let transistorCount = 1;
let moorClicks = 0;

function updateMooreDisplay() {
  mooreCount.textContent = transistorCount.toLocaleString('id-ID');
  mooreYears.textContent = `Tahun ke-${moorClicks * 2}`;
  const pct = Math.min(100, (Math.log2(transistorCount) / 24) * 100);
  moorebar.style.width = pct + '%';
}

doubleBtn.addEventListener('click', () => {
  transistorCount *= 2;
  moorClicks++;
  updateMooreDisplay();
});

resetMooreBtn.addEventListener('click', () => {
  transistorCount = 1;
  moorClicks = 0;
  updateMooreDisplay();
});

updateMooreDisplay();

document.getElementById('restartBtn').addEventListener('click', () => {
  if (currentIndex !== 0) goToSlide(0);
});

slides[0].classList.add('active');
dots[0].classList.add('active');