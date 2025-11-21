
const cardsGrid = document.getElementById('cardsGrid');
const periodButtons = Array.from(document.querySelectorAll('.period'));
let dataCache = [];
let currentPeriod = 'weekly'; 

const previousLabel = {
  daily: 'Yesterday',
  weekly: 'Last Week',
  monthly: 'Last Month'
};

function setActiveButton(period){
  periodButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.period === period);
  });
}

function renderCards(){
  if (!Array.isArray(dataCache)) return;
  cardsGrid.innerHTML = '';

  dataCache.forEach(item => {
    const title = item.title;
    const tf = item.timeframes && item.timeframes[currentPeriod];
    const curr = tf ? tf.current : 0;
    const prev = tf ? tf.previous : 0;

    const card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('aria-label', `${title} card`);

    const accent = document.createElement('div');
    accent.className = 'accent';
    accent.style.background = item.color || 'linear-gradient(135deg,#667eea,#764ba2)';

    const top = document.createElement('div');
    top.className = 'card-top';

    const left = document.createElement('div');
    const t = document.createElement('div');
    t.className = 'title';
    t.textContent = title;
    left.appendChild(t);

    const right = document.createElement('div');
    right.className = 'dots';
    right.innerHTML = '⋯';
    right.setAttribute('aria-hidden','true');

    top.appendChild(left);
    top.appendChild(right);

    const hours = document.createElement('div');
    hours.className = 'hours';
    hours.textContent = `${curr}hrs`;

    const previous = document.createElement('div');
    previous.className = 'previous';
    previous.textContent = `${previousLabel[currentPeriod]} - ${prev}hrs`;

    card.appendChild(accent);
    card.appendChild(top);
    card.appendChild(hours);
    card.appendChild(previous);

    cardsGrid.appendChild(card);
  });
}

function loadData(){
  fetch('data.json', { cache: "no-store" })
    .then(res => {
      if (!res.ok) throw new Error('Не вдалось завантажити data.json');
      return res.json();
    })
    .then(json => {
      dataCache = json;
      renderCards();
    })
    .catch(err => {
      console.error(err);
      cardsGrid.innerHTML = '<p style="color:#ef4444">Помилка завантаження даних.</p>';
    });
}

periodButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.period;
    if (p === currentPeriod) return;
    currentPeriod = p;
    setActiveButton(p);
    renderCards();
  });
});

document.addEventListener('keydown', (e) => {
  const periods = ['daily','weekly','monthly'];
  const idx = periods.indexOf(currentPeriod);
  if (e.key === 'ArrowLeft') {
    const newIdx = (idx - 1 + periods.length) % periods.length;
    currentPeriod = periods[newIdx];
    setActiveButton(currentPeriod);
    renderCards();
  } else if (e.key === 'ArrowRight') {
    const newIdx = (idx + 1) % periods.length;
    currentPeriod = periods[newIdx];
    setActiveButton(currentPeriod);
    renderCards();
  }
});

setActiveButton(currentPeriod);
loadData();
