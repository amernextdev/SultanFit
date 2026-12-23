/* ظهور تدريجي للعناصر وقت السكرول.
   نستخدم translate (مو transform) عشان ما نتعارض مع حركة الـ hover للكروت. */
const SELECTOR = [
  '.section-head', '.problem__item', '.how__step', '.offer__stage',
  '.transformations__cards', '.testimonials__grid', '.pricing__card', '.pricing__note',
  '.about__portrait-col', '.about__paragraph', '.faq__item', '.cta__btn', '.section-end',
].join(',');

export function initReveal() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, index) => {
      observer.unobserve(target);
      target.animate(
        [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }],
        { duration: 700, delay: index * 90, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
      );
      target.classList.remove('reveal-pending');
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll(SELECTOR).forEach((el) => {
    el.classList.add('reveal-pending');
    observer.observe(el);
  });
}
