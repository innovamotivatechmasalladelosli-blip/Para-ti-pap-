const slides = [
  {
    src: './assets/album-01.jpg',
    alt: 'Papá comparte un momento divertido en un restaurante',
    title: 'Cuando mi hermana y yo estábamos en línea en la secundaria, que de cierta manera puede ser raro y así, tú siempre de alguna manera estuviste ahí con nosotros ♡',
    label: 'ASÍ ERES TÚ',
  },
  {
    src: './assets/album-02.jpg',
    alt: 'Papá posa junto a su hijo en una ceremonia de graduación',
    title: 'Siempre estás en todos mis logros.',
    label: 'ORGULLO',
  },
  {
    src: './assets/album-03.jpg',
    alt: 'Papá disfruta una salida al cine con sus hijos',
    title: 'Siempre estás para nosotros sobre todas las cosas.',
    label: 'EN FAMILIA',
  },
  {
    src: './assets/album-04.jpg',
    alt: 'Papá comparte una celebración familiar alrededor de la mesa',
    title: 'Para el mejor papá, feliz cumpleaños :3',
    label: 'EN CASA',
  },
];

const carousel = document.querySelector('#memory-carousel');
const stage = document.querySelector('#carousel-stage');
const image = document.querySelector('#carousel-image');
const title = document.querySelector('#carousel-title');
const kicker = document.querySelector('#carousel-kicker');
const counter = document.querySelector('#carousel-counter');
const dots = [...document.querySelectorAll('.carousel-dot')];
let current = 0;
let pointerStartX = null;

function showSlide(index, direction = 1) {
  current = (index + slides.length) % slides.length;
  const slide = slides[current];
  image.classList.remove('turn-next', 'turn-prev');
  void image.offsetWidth;
  image.src = slide.src;
  image.alt = slide.alt;
  image.classList.add(direction >= 0 ? 'turn-next' : 'turn-prev');
  title.textContent = slide.title;
  kicker.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')} · ${slide.label}`;
  counter.innerHTML = `${String(current + 1).padStart(2, '0')} <i></i> ${String(slides.length).padStart(2, '0')}`;
  dots.forEach((dot, dotIndex) => {
    const active = dotIndex === current;
    dot.classList.toggle('is-active', active);
    if (active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function next() { showSlide(current + 1, 1); }
function previous() { showSlide(current - 1, -1); }

carousel.querySelector('.carousel-next').addEventListener('click', next);
carousel.querySelector('.carousel-prev').addEventListener('click', previous);
dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index, index >= current ? 1 : -1)));

stage.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
});
stage.tabIndex = 0;
stage.setAttribute('aria-label', 'Usa las flechas izquierda y derecha para cambiar de foto');

stage.addEventListener('pointerdown', (event) => { pointerStartX = event.clientX; });
stage.addEventListener('pointerup', (event) => {
  if (pointerStartX === null) return;
  const delta = event.clientX - pointerStartX;
  pointerStartX = null;
  if (Math.abs(delta) > 48) delta < 0 ? next() : previous();
});
stage.addEventListener('pointercancel', () => { pointerStartX = null; });

const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxCaption = document.querySelector('.lightbox-caption');
const closeButton = document.querySelector('.lightbox-close');

carousel.querySelector('.carousel-image-button').addEventListener('click', () => {
  if (typeof lightbox.showModal !== 'function') return;
  lightboxImage.src = slides[current].src;
  lightboxImage.alt = slides[current].alt;
  lightboxCaption.textContent = slides[current].title;
  lightbox.showModal();
});
closeButton.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('close', () => lightboxImage.removeAttribute('src'));

(() => {
  const canvas = document.querySelector('#birthday-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  const lettering = document.createElement('canvas');
  const letterContext = lettering.getContext('2d', { willReadFrequently: true });
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#fff6df', '#f5d17f', '#e5a766', '#e77e68', '#f7e9c9', '#b8c8a9'];
  const phrases = ['¡Feliz', 'cumpleaños,', 'papá!'];
  let width = 0, height = 0, pixelRatio = 1, targets = [], confetti = [];
  let animationFrame = 0, isVisible = true, startedAt = performance.now() - 900;
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const ease = (value) => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const random = (min, max) => min + Math.random() * (max - min);

  function buildLetterParticles() {
    lettering.width = Math.ceil(width);
    lettering.height = Math.ceil(height);
    letterContext.clearRect(0, 0, lettering.width, lettering.height);
    const fontSize = Math.max(22, Math.min(46, width * .092, height * .13));
    const lineHeight = fontSize * 1.17;
    const firstBaseline = (height - lineHeight * (phrases.length - 1)) / 2 + fontSize * .34;
    letterContext.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
    letterContext.textAlign = 'center';
    letterContext.textBaseline = 'middle';
    letterContext.fillStyle = '#ffffff';
    phrases.forEach((phrase, index) => letterContext.fillText(phrase, width / 2, firstBaseline + index * lineHeight));

    const pixels = letterContext.getImageData(0, 0, lettering.width, lettering.height).data;
    targets = [];
    const step = fontSize < 29 ? 4 : 4;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (pixels[(y * lettering.width + x) * 4 + 3] > 110) {
          const line = Math.min(phrases.length - 1, Math.max(0, Math.round((y - firstBaseline) / lineHeight)));
          targets.push({
            x, y, line,
            fromX: random(-width * .2, width * 1.2),
            fromY: random(-height * .25, height * 1.2),
            driftX: random(-48, 48), driftY: random(-62, 62),
            delay: line * 420 + random(0, 220),
            color: colors[Math.floor(random(0, colors.length))],
            radius: random(1.1, 2.25),
          });
        }
      }
    }
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width || !height) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    buildLetterParticles();
    confetti = Array.from({ length: Math.min(100, Math.round(width / 4)) }, () => ({
      x: random(0, width), y: random(-height, height), speed: random(16, 52),
      sway: random(6, 25), frequency: random(.7, 1.8), phase: random(0, Math.PI * 2),
      size: random(3, 7), angle: random(0, Math.PI * 2), spin: random(-1.4, 1.4),
      color: colors[Math.floor(random(0, colors.length))], shape: Math.random() > .23 ? 'ribbon' : 'dot',
    }));
  }

  function drawBalloons(time) {
    const balloons = [
      { x: .105, y: .27, r: 16, color: '#e77e68', phase: .2 },
      { x: .885, y: .36, r: 13, color: '#f5d17f', phase: 2.3 },
      { x: .13, y: .69, r: 11, color: '#b8c8a9', phase: 4.1 },
      { x: .86, y: .73, r: 17, color: '#e5a766', phase: 1.2 },
    ];
    for (const balloon of balloons) {
      const bob = Math.sin(time * .85 + balloon.phase) * 5;
      const x = width * balloon.x + Math.sin(time * .55 + balloon.phase) * 3;
      const y = height * balloon.y + bob;
      context.save();
      context.globalAlpha = .82;
      context.beginPath();
      context.moveTo(x, y + balloon.r * .85);
      context.quadraticCurveTo(x + 6, y + balloon.r * 1.5, x + Math.sin(time + balloon.phase) * 6, y + balloon.r * 2.25);
      context.strokeStyle = 'rgba(255,246,223,.72)';
      context.lineWidth = 1;
      context.stroke();
      context.beginPath();
      context.ellipse(x, y, balloon.r * .72, balloon.r, -.12, 0, Math.PI * 2);
      context.fillStyle = balloon.color;
      context.fill();
      context.beginPath();
      context.ellipse(x - balloon.r * .22, y - balloon.r * .34, balloon.r * .12, balloon.r * .25, -.4, 0, Math.PI * 2);
      context.fillStyle = 'rgba(255,255,255,.55)';
      context.fill();
      context.restore();
    }
  }

  function drawConfetti(time) {
    context.save();
    for (const piece of confetti) {
      const y = ((piece.y + time * piece.speed + height + 16) % (height + 32)) - 16;
      const x = piece.x + Math.sin(time * piece.frequency + piece.phase) * piece.sway;
      context.save();
      context.translate(x, y);
      context.rotate(piece.angle + time * piece.spin);
      context.globalAlpha = .88;
      context.fillStyle = piece.color;
      if (piece.shape === 'dot') {
        context.beginPath();
        context.arc(0, 0, piece.size * .42, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillRect(-piece.size * .52, -piece.size * .22, piece.size * 1.05, piece.size * .45);
      }
      context.restore();
    }
    context.restore();
  }

  function drawStaticGreeting() {
    context.save();
    context.fillStyle = 'rgba(24,30,27,.34)';
    context.fillRect(0, 0, width, height);
    const fontSize = Math.max(22, Math.min(46, width * .092, height * .13));
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
    context.fillStyle = '#fff6df';
    context.shadowColor = 'rgba(31,26,18,.75)';
    context.shadowBlur = 14;
    phrases.forEach((phrase, index) => context.fillText(phrase, width / 2, height / 2 + (index - 1) * fontSize * 1.17));
    context.restore();
  }

  function render(timestamp) {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    if (motionPreference.matches) {
      drawStaticGreeting();
      return;
    }
    const elapsed = ((timestamp - startedAt) % 7600) / 1000;
    const time = timestamp / 1000;
    context.fillStyle = 'rgba(24,30,27,.29)';
    context.fillRect(0, 0, width, height);
    drawBalloons(time);
    drawConfetti(time);

    const fontSize = Math.max(22, Math.min(46, width * .092, height * .13));
    const lineHeight = fontSize * 1.17;
    const firstBaseline = (height - lineHeight * (phrases.length - 1)) / 2 + fontSize * .34;
    context.save();
    context.globalAlpha = .24;
    context.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#fff6df';
    context.shadowColor = 'rgba(31,26,18,.75)';
    context.shadowBlur = 8;
    phrases.forEach((phrase, index) => context.fillText(phrase, width / 2, firstBaseline + index * lineHeight));
    context.restore();

    const dissolve = ease((elapsed - 5.35) / .85);
    context.save();
    for (const particle of targets) {
      const progress = ease((elapsed * 1000 - particle.delay) / 820);
      if (progress <= 0) continue;
      const x = particle.fromX + (particle.x - particle.fromX) * progress + particle.driftX * dissolve;
      const y = particle.fromY + (particle.y - particle.fromY) * progress + particle.driftY * dissolve;
      context.globalAlpha = progress * (1 - dissolve);
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = 7;
      context.beginPath();
      context.arc(x, y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    if (elapsed > 1.45 && elapsed < 5.35) {
      const sparkle = (time * 46) % Math.max(width, 1);
      context.save();
      context.globalAlpha = .8;
      context.fillStyle = '#fff6df';
      context.shadowColor = '#f5d17f';
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(sparkle, height * .5 + Math.sin(time * 2.2) * 18, 2, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function animate(timestamp) {
    animationFrame = 0;
    render(timestamp);
    if (isVisible && !motionPreference.matches) animationFrame = requestAnimationFrame(animate);
  }

  function start() {
    if (motionPreference.matches) { render(performance.now()); return; }
    if (isVisible && !animationFrame) animationFrame = requestAnimationFrame(animate);
  }

  function handleMotionChange() {
    if (motionPreference.matches && animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    start();
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  if (document.fonts?.ready) document.fonts.ready.then(resize);
  motionPreference.addEventListener?.('change', handleMotionChange);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) start();
      else if (animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
    });
    observer.observe(canvas);
  } else start();
  if (motionPreference.matches) render(performance.now());
})();
