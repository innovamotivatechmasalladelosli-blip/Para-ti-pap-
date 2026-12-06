const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxCaption = document.querySelector('.lightbox-caption');
const closeButton = document.querySelector('.lightbox-close');

for (const card of document.querySelectorAll('.memory-card')) {
  card.addEventListener('click', () => {
    const image = card.dataset.image;
    if (!image || typeof lightbox.showModal !== 'function') return;
    lightboxImage.src = image;
    lightboxImage.alt = card.querySelector('img').alt;
    lightboxCaption.textContent = card.dataset.caption || '';
    lightbox.showModal();
  });
}

closeButton.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('close', () => {
  lightboxImage.removeAttribute('src');
});
