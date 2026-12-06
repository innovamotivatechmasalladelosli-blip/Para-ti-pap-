const slides = [
  {
    src: '/manus-storage/public/async-images/f9yYaPvXQo0VPKO586Hxl1/image-2.webp',
    alt: 'Dos personas recorren juntas un sendero junto al mar',
    title: 'Aventuras sin prisa',
    label: 'MOMENTOS',
  },
  {
    src: '/manus-storage/public/async-images/f9yYaPvXQo0VPKO586Hxl1/image-3.webp',
    alt: 'Manos decoran juntas un pastel casero',
    title: 'El ingrediente secreto',
    label: 'EN CASA',
  },
  {
    src: '/manus-storage/public/async-images/f9yYaPvXQo0VPKO586Hxl1/image-4.webp',
    alt: 'Una guitarra junto a una ventana soleada',
    title: 'Historias que suenan a hogar',
    label: 'TUS HISTORIAS',
  },
  {
    src: '/manus-storage/public/async-images/f9yYaPvXQo0VPKO586Hxl1/image-5.webp',
    alt: 'Familia comparte pastel alrededor de una mesa al aire libre',
    title: 'Una mesa llena de nosotros',
    label: 'JUNTOS',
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
