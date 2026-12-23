/* بطاقات التقدم (بيانات توضيحية) من transformations.json + كاروسيل ونقاط على الموبايل */
import transformationsData from '/src/data/transformations.json';

const el = (tag, className, textContent) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent !== undefined) node.textContent = textContent;
  return node;
};

/* رسم خطي للوزن: البداية يمين واليوم يسار (نفس اتجاه القراءة) */
function createChart(values) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'progress-card__chart');
  svg.setAttribute('viewBox', '0 0 200 60');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values
    .map((v, i) => `${200 - (i / (values.length - 1)) * 200},${54 - ((v - min) / range) * 48}`)
    .join(' ');

  const area = document.createElementNS(ns, 'polygon');
  area.setAttribute('points', `200,60 ${points} 0,60`);
  area.setAttribute('class', 'progress-card__area');
  const line = document.createElementNS(ns, 'polyline');
  line.setAttribute('points', points);
  line.setAttribute('class', 'progress-card__line');
  svg.append(area, line);
  return svg;
}

function createCard(item) {
  const card = el('li', 'transformations__card progress-card');

  const head = el('div', 'progress-card__head');
  head.append(el('span', 'progress-card__name', item.clientLabel), el('span', 'progress-card__goal', item.goal));

  const metrics = el('dl', 'progress-card__metrics');
  item.metrics.forEach((m) => {
    const value = el('dd', 'progress-card__value');
    value.append(
      el('span', 'progress-card__from', m.from),
      el('span', 'progress-card__arrow', '←'),
      el('strong', 'progress-card__to', m.to),
      el('span', 'progress-card__unit', m.unit),
    );
    const row = el('div', 'progress-card__metric');
    row.append(el('dt', '', m.label), value);
    metrics.append(row);
  });

  const axis = el('div', 'progress-card__axis');
  axis.append(el('span', '', 'البداية'), el('span', '', `بعد ${item.duration}`));

  card.append(head, metrics, createChart(item.weights), axis);
  return card;
}

export function inittransformations() {
  const track = document.querySelector('.transformations__cards');
  const dots = [...document.querySelectorAll('.transformations__dot')];
  if (!track) return;

  const cards = (transformationsData?.transformations ?? []).map(createCard);
  track.append(...cards);

  const setActiveDot = (activeIndex) => {
    dots.forEach((dot, index) => {
      const isActive = index === activeIndex;
      dot.classList.toggle('transformations__dot--active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
    });
  };

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      cards[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  });

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveDot(cards.indexOf(visible.target));
  }, { root: track, threshold: [0.5, 0.6, 0.7, 0.8, 0.9, 1] });

  cards.forEach((card) => observer.observe(card));
}
