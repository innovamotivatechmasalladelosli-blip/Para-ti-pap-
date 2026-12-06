const slides = [
  {
    src: './assets/album-01.jpg',
    alt: 'Papá comparte un momento divertido en un restaurante',
    title: 'Una sonrisa que contagia',
    label: 'ASÍ ERES TÚ',
  },
  {
    src: './assets/album-02.jpg',
    alt: 'Papá posa junto a su hijo en una ceremonia de graduación',
    title: 'Un orgullo compartido',
    label: 'ORGULLO',
  },
  {
    src: './assets/album-03.jpg',
    alt: 'Papá disfruta una salida al cine con sus hijos',
    title: 'Una salida en familia',
    label: 'EN FAMILIA',
  },
  {
    src: './assets/album-04.jpg',
    alt: 'Papá comparte una celebración familiar alrededor de la mesa',
    title: 'La alegría de estar juntos',
    label: 'EN CASA',
  },
];

const carousel = document.querySelector('#memory-carousel');
const heroVideo = document.querySelector('#hero-video');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (heroVideo && !reduceMotion.matches) {
  const startHeroVideo = () => heroVideo.play().catch(() => {});
  if (heroVideo.readyState >= 2) startHeroVideo();
  else heroVideo.addEventListener('loadeddata', startHeroVideo, { once: true });
}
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
