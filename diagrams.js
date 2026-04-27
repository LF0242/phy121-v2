/* ── PHY121 Study Hub v2 — app.js ── */

const state = {
  tab: 'hw',
  hwId: 1,
  probIdx: 0,
  solTab: 'guide',
  page: 0,
  eqFilter: 'All'
};

document.addEventListener('DOMContentLoaded', () => {
  buildSidebar();
  buildEquations();
  buildTopics();
  setupSearch();
  setupNav();
  loadHW(PHY121_DATA.homeworks[0]);
  loadProblem(0);
});

/* ── NAV ── */
function setupNav() {
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.addEventListener('click', () => switchTab(b.dataset.tab)));
}
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.panel').forEach(p =>
    p.classList.toggle('active', p.id === 'panel-' + tab));
}

/* ── SIDEBAR ── */
function buildSidebar() {
  const list = document.getElementById('sidebar-list');
  PHY121_DATA.homeworks.forEach(hw => {
    const el = document.createElement('div');
    el.className = 'sb-item' + (hw.unsolved ? ' sb-unsolved-item' : '');
    el.id = 'sb-' + hw.id;
    el.dataset.id = hw.id;
    el.innerHTML = `
      <div class="sb-num">${hw.id}</div>
      <div class="sb-info">
        <div class="sb-label">${hw.label}</div>
        <div class="sb-topic">${hw.topic}</div>
      </div>
      ${hw.unsolved ? '<span class="sb-unsolved">Unsolved</span>' : ''}
    `;
    el.addEventListener('click', () => {
      loadHW(hw); loadProblem(0);
      if (state.tab !== 'hw') switchTab('hw');
    });
    list.appendChild(el);
  });
}
function setActiveSB(id) {
  document.querySelectorAll('.sb-item').forEach(el =>
    el.classList.toggle('active', el.dataset.id == id));
}

/* ── HW PANEL ── */
function loadHW(hw) {
  state.hwId = hw.id;
  state.probIdx = null;
  state.page = 0;
  setActiveSB(hw.id);

  document.getElementById('hw-pane-num').textContent = hw.label;
  document.getElementById('hw-pane-title').textContent = hw.topic;
  document.getElementById('hw-pane-meta').textContent =
    `${hw.problems.length} problems · ${hw.pages} pages`;

  const list = document.getElementById('prob-list');
  list.innerHTML = '';
  hw.problems.forEach((prob, idx) => {
    const el = document.createElement('div');
    el.className = 'prob-item';
    el.innerHTML = `
      <div class="prob-num">Problem ${prob.num}</div>
      <div class="prob-title">${prob.title}</div>
      <div class="prob-preview">${prob.summary}</div>
    `;
    el.addEventListener('click', () => loadProblem(idx));
    list.appendChild(el);
  });

  document.getElementById('sol-placeholder').style.display = 'flex';
  document.getElementById('sol-content').style.display = 'none';
}

function loadProblem(idx) {
  const hw = PHY121_DATA.homeworks.find(h => h.id === state.hwId);
  if (!hw) return;
  state.probIdx = idx;
  state.page = 0;

  document.querySelectorAll('.prob-item').forEach((el, i) =>
    el.classList.toggle('active', i === idx));

  const prob = hw.problems[idx];
  document.getElementById('sol-placeholder').style.display = 'none';
  const content = document.getElementById('sol-content');
  content.style.display = 'flex';

  document.getElementById('sol-tag').textContent = `${hw.label} — Problem ${prob.num}`;
  document.getElementById('sol-title').textContent = prob.title;

  state.solTab = 'guide';
  setSolTab('guide');
}

function setSolTab(tab) {
  state.solTab = tab;
  document.querySelectorAll('.sol-tab').forEach(t =>
    t.classList.toggle('active', t.dataset.sol === tab));
  renderSolTab();
}

function renderSolTab() {
  const hw = PHY121_DATA.homeworks.find(h => h.id === state.hwId);
  const prob = hw?.problems[state.probIdx];
  if (!prob) return;

  const body = document.getElementById('sol-body');
  const nav = document.getElementById('img-nav');

  if (state.solTab === 'image') {
    nav.style.display = 'flex';
    body.innerHTML = '';
    renderImageView(hw, prob, body);
  } else {
    nav.style.display = 'none';
    body.innerHTML = '';
    renderGuideView(hw, prob, body);
  }
}

function renderGuideView(hw, prob, container) {
  const wrap = document.createElement('div');
  wrap.className = 'guide-view';

  // Diagram
  const diagKey = `${hw.id}-${prob.num}`;
  const svg = DIAGRAMS[diagKey];
  if (svg) {
    wrap.innerHTML += `
      <div class="diagram-box">
        <div class="diagram-label">Diagram</div>
        ${svg}
      </div>
    `;
  }

  // Setup card
  wrap.innerHTML += `
    <div class="guide-card">
      <div class="guide-card-label blue">Problem Setup</div>
      <p>${prob.summary}</p>
    </div>
    <div class="guide-answer">
      <div class="guide-card-label purple">Solution & Answer</div>
      <p>${prob.answer}</p>
    </div>
    <div class="guide-card">
      <div class="guide-card-label green">Key Equations</div>
      <div class="eq-tag-list">
        ${prob.keyEqs.map(eq => `<span class="eq-tag">${eq}</span>`).join('')}
      </div>
    </div>
  `;
  container.appendChild(wrap);
}

function renderImageView(hw, prob, container) {
  const pages = prob.pages;
  const wrap = document.createElement('div');
  wrap.className = 'img-view';
  container.appendChild(wrap);

  function render() {
    wrap.innerHTML = '';
    const pgNum = pages[state.page];
    const imgWrap = document.createElement('div');
    imgWrap.className = 'img-wrap';
    const img = document.createElement('img');
    img.src = `assets/images/${hw.folder}/${pgNum}.jpeg`;
    img.alt = `Page ${pgNum}`;
    img.loading = 'lazy';
    imgWrap.appendChild(img);
    wrap.appendChild(imgWrap);

    const dots = document.getElementById('img-dots');
    dots.innerHTML = '';
    pages.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'img-dot' + (i === state.page ? ' active' : '');
      d.addEventListener('click', () => { state.page = i; render(); });
      dots.appendChild(d);
    });
    document.getElementById('img-prev').disabled = state.page === 0;
    document.getElementById('img-next').disabled = state.page === pages.length - 1;
    document.getElementById('img-page-lbl').textContent =
      `Page ${pgNum} / ${hw.pages}`;
  }
  render();
  window._renderImg = render;
}

document.getElementById('img-prev').addEventListener('click', () => {
  if (state.page > 0) { state.page--; window._renderImg?.(); }
});
document.getElementById('img-next').addEventListener('click', () => {
  const hw = PHY121_DATA.homeworks.find(h => h.id === state.hwId);
  const prob = hw?.problems[state.probIdx];
  if (prob && state.page < prob.pages.length - 1) { state.page++; window._renderImg?.(); }
});
document.querySelectorAll('.sol-tab').forEach(t =>
  t.addEventListener('click', () => setSolTab(t.dataset.sol)));

/* ── EQUATIONS ── */
function buildEquations() {
  const container = document.getElementById('eq-content');
  const bar = document.getElementById('eq-filter-bar');

  const allBtn = document.createElement('button');
  allBtn.className = 'eq-filter active';
  allBtn.textContent = 'All';
  allBtn.addEventListener('click', () => setEqFilter('All'));
  bar.appendChild(allBtn);

  PHY121_DATA.equations.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'eq-filter';
    btn.textContent = cat.category;
    btn.dataset.cat = cat.category;
    btn.addEventListener('click', () => setEqFilter(cat.category));
    bar.appendChild(btn);

    const sec = document.createElement('div');
    sec.className = 'eq-section';
    sec.dataset.cat = cat.category;
    sec.innerHTML = `
      <div class="eq-sec-hdr">
        <div class="eq-dot" style="background:${cat.color}"></div>
        <div class="eq-sec-title">${cat.category}</div>
      </div>
      <div class="eq-grid">
        ${cat.items.map(item => `
          <div class="eq-card">
            <div class="eq-card-name">${item.name}</div>
            <div class="eq-card-formula" style="color:${cat.color}">${item.eq}</div>
            ${item.vars ? `<div class="eq-card-vars">${item.vars}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
    container.appendChild(sec);
  });
}

function setEqFilter(cat) {
  state.eqFilter = cat;
  document.querySelectorAll('.eq-filter').forEach(b =>
    b.classList.toggle('active', (b.dataset.cat || 'All') === cat));
  document.querySelectorAll('.eq-section').forEach(s =>
    s.style.display = (cat === 'All' || s.dataset.cat === cat) ? 'block' : 'none');
}

/* ── TOPICS ── */
function buildTopics() {
  const grid = document.getElementById('topics-grid');
  PHY121_DATA.topics.forEach(topic => {
    const card = document.createElement('div');
    card.className = 'topic-card';
    card.innerHTML = `
      <div class="topic-card-hdr">
        <div class="topic-icon" style="background:${topic.color}18;color:${topic.color}">${topic.icon}</div>
        <div>
          <div class="topic-card-name">${topic.title}</div>
          <div class="topic-card-hw">HW ${topic.hw.join(', ')}</div>
        </div>
        <button class="topic-go" data-hw="${topic.hw[0]}">View HW →</button>
      </div>
      <div class="topic-concepts">
        ${topic.concepts.map(c => `
          <div class="concept">
            <div class="concept-hdr">
              <span>${c.name}</span>
              <span class="concept-arrow">▾</span>
            </div>
            <div class="concept-body">${c.detail}</div>
          </div>
        `).join('')}
      </div>
    `;
    card.querySelectorAll('.concept').forEach(c =>
      c.querySelector('.concept-hdr').addEventListener('click', () => c.classList.toggle('open')));
    card.querySelector('.topic-go').addEventListener('click', e => {
      const hw = PHY121_DATA.homeworks.find(h => h.id === parseInt(e.currentTarget.dataset.hw));
      if (hw) { loadHW(hw); loadProblem(0); switchTab('hw'); }
    });
    grid.appendChild(card);
  });
}

/* ── SEARCH ── */
function setupSearch() {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { results.classList.remove('open'); return; }
    doSearch(q);
  });
  document.addEventListener('click', e => {
    if (!results.contains(e.target) && e.target !== input)
      results.classList.remove('open');
  });
}

function doSearch(q) {
  const results = document.getElementById('search-results');
  const hits = [];
  PHY121_DATA.homeworks.forEach(hw => {
    hw.problems.forEach((prob, idx) => {
      if (`${prob.title} ${prob.summary} ${prob.answer} ${hw.topic}`.toLowerCase().includes(q))
        hits.push({ type: 'Problem', title: prob.title, sub: `${hw.label} · ${hw.topic}`,
          fn: () => { loadHW(hw); loadProblem(idx); switchTab('hw'); } });
    });
  });
  PHY121_DATA.equations.forEach(cat => {
    cat.items.forEach(item => {
      if (`${item.name} ${item.eq} ${cat.category}`.toLowerCase().includes(q))
        hits.push({ type: 'Equation', title: item.name, sub: `${cat.category} · ${item.eq}`,
          fn: () => { switchTab('eq'); setEqFilter(cat.category); } });
    });
  });
  PHY121_DATA.topics.forEach(topic => {
    topic.concepts.forEach(c => {
      if (`${c.name} ${c.detail} ${topic.title}`.toLowerCase().includes(q))
        hits.push({ type: 'Concept', title: c.name, sub: topic.title, fn: () => switchTab('topics') });
    });
  });

  if (!hits.length) {
    results.innerHTML = '<div class="sr-none">No results found.</div>';
  } else {
    results.innerHTML = hits.slice(0, 8).map((h, i) =>
      `<div class="sr-item" data-i="${i}">
         <div class="sr-type">${h.type}</div>
         <div class="sr-title">${h.title}</div>
         <div class="sr-sub">${h.sub}</div>
       </div>`
    ).join('');
    results.querySelectorAll('.sr-item').forEach(el =>
      el.addEventListener('click', () => {
        hits[parseInt(el.dataset.i)].fn();
        results.classList.remove('open');
        document.getElementById('search-input').value = '';
      }));
  }
  results.classList.add('open');
}
