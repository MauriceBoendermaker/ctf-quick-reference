const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
document.getElementById('currentYear').textContent = new Date().getFullYear();


// Highlight active nav chip based on visible section
const navChips = document.querySelectorAll('.nav-chip[href^="#"]');
const sections = [];
navChips.forEach(chip => {
  const id = chip.getAttribute('href').slice(1);
  const el = document.getElementById(id);
  if (el) sections.push({ id, el, chip });
});

function setupObserver() {
  const headerHeight = document.querySelector('.topbar').offsetHeight;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const match = sections.find(s => s.el === entry.target);
      if (match) match.visible = entry.isIntersecting;
    });
    const active = sections.find(s => s.visible);
    navChips.forEach(c => c.classList.remove('active'));
    if (active) active.chip.classList.add('active');
  }, { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: 0.1 });

  sections.forEach(s => observer.observe(s.el));
}
setupObserver();

// Ctrl+F focuses search bar
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape' && document.activeElement === searchInput) {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
    searchInput.blur();
  }
});

// Search / filter
const searchInput = document.getElementById('searchInput');
const allSections = document.querySelectorAll('.section-panel');
const hero = document.querySelector('.hero');
const noResults = document.getElementById('noResults');

const noResultMessages = [
  '0 results found. Are you sure that\'s not steganographically hidden?',
  'Nothing here. Maybe try ROT13 on your query?',
  'flag{not_found}. Classic CTF move.',
  'No matches. Have you tried running strings on it?',
  'Looks like a dead end. Time to check the hex dump.',
  'HTTP 404: Intelligence not found. Try a different recon approach.',
  'The flag is not here. Or is it? Check LSB.',
  'Nmap says all ports closed on this search.',
  'Access denied. Try SQL injection: \' OR 1=1--',
  'No results. The answer is probably in the packet capture.',
];

function clearHighlights() {
  document.querySelectorAll('mark.search-highlight').forEach(mark => {
    const parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function highlightText(el, q) {
  if (el.classList?.contains('terminal-header') || el.classList?.contains('copy-btn')) return;
  Array.from(el.childNodes).forEach(node => {
    if (node.nodeType === 3) {
      const idx = node.textContent.toLowerCase().indexOf(q);
      if (idx === -1) return;
      const before = node.textContent.slice(0, idx);
      const match = node.textContent.slice(idx, idx + q.length);
      const after = node.textContent.slice(idx + q.length);
      const frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      const mark = document.createElement('mark');
      mark.className = 'search-highlight';
      mark.textContent = match;
      frag.appendChild(mark);
      if (after) frag.appendChild(document.createTextNode(after));
      node.replaceWith(frag);
    } else if (node.nodeType === 1 && node.tagName !== 'MARK') {
      highlightText(node, q);
    }
  });
}

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  clearHighlights();
  if (!q) {
    hero.classList.remove('search-hidden');
    noResults.style.display = 'none';
    allSections.forEach(s => {
      s.classList.remove('search-hidden');
      s.querySelectorAll('.content-card').forEach(c => c.classList.remove('search-hidden'));
    });
    return;
  }
  hero.classList.add('search-hidden');
  let anyMatch = false;
  allSections.forEach(section => {
    const cards = section.querySelectorAll('.content-card');
    let sectionMatch = false;
    const headerText = section.querySelector('.section-header')?.textContent.toLowerCase() || '';
    cards.forEach(card => {
      const match = card.textContent.toLowerCase().includes(q) || headerText.includes(q);
      card.classList.toggle('search-hidden', !match);
      if (match) {
        sectionMatch = true;
        anyMatch = true;
        highlightText(card, q);
      }
    });
    section.classList.toggle('search-hidden', !sectionMatch);
  });
  if (!anyMatch) {
    const msg = noResultMessages[Math.floor(Math.random() * noResultMessages.length)];
    noResults.querySelector('.no-results-text').textContent = msg;
    noResults.style.display = 'block';
  } else {
    noResults.style.display = 'none';
  }
});

// Per-line copy buttons in terminal blocks
document.querySelectorAll('.command-block').forEach(pre => {
  const lines = pre.textContent.split('\n').filter(l => l.trim());
  const wrapper = document.createElement('div');
  wrapper.className = 'terminal-lines';
  lines.forEach(line => {
    const row = document.createElement('div');
    row.className = 'terminal-line';
    const code = document.createElement('span');
    code.className = 'terminal-line-text';
    code.textContent = line;
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(line).then(() => {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1200);
      });
    });
    row.appendChild(code);
    row.appendChild(btn);
    wrapper.appendChild(row);
  });
  pre.replaceWith(wrapper);
});

// Add fade only to overflowing lines, remove when scrolled to end
document.querySelectorAll('.terminal-line-text').forEach(el => {
  function updateFade() {
    if (el.scrollWidth <= el.clientWidth) {
      el.classList.add('no-fade');
      el.classList.remove('fade-left', 'no-fade-right');
    } else {
      const atStart = el.scrollLeft <= 2;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      el.classList.toggle('no-fade', atStart && atEnd);
      el.classList.toggle('fade-left', !atStart);
      el.classList.toggle('no-fade-right', atEnd && !atStart);
    }
  }
  updateFade();
  el.addEventListener('scroll', updateFade);
  new ResizeObserver(updateFade).observe(el);
});

try {
  if (localStorage.getItem('ctf-theme') === 'dark') {
    root.setAttribute('data-theme', 'dark');
    themeToggle.checked = true;
  }
} catch (e) {}

themeToggle.addEventListener('change', () => {
  const nextTheme = themeToggle.checked ? 'dark' : 'light';
  root.setAttribute('data-theme', nextTheme);
  try { localStorage.setItem('ctf-theme', nextTheme); } catch (e) {}
});

// Scroll to top with progress ring
const scrollTopWrap = document.getElementById('scrollTopWrap');
const scrollTopBtn = document.getElementById('scrollTop');
const scrollRing = document.getElementById('scrollRing');
const circumference = 125.66;

window.addEventListener('scroll', () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = Math.min(window.scrollY / maxScroll, 1);
  scrollTopWrap.classList.toggle('visible', window.scrollY > 400);
  scrollRing.style.strokeDashoffset = circumference * (1 - progress);
});
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// CTF Timer
const timerWidget = document.getElementById('timerWidget');
const timerDisplay = document.getElementById('timerDisplay');
const timerToggle = document.getElementById('timerToggle');
const timerPause = document.getElementById('timerPause');
const timerUpHour = document.getElementById('timerUpHour');
const timerDownHour = document.getElementById('timerDownHour');
const timerUpMin = document.getElementById('timerUpMin');
const timerDownMin = document.getElementById('timerDownMin');

let timerSeconds = 2 * 3600;
let timerRunning = false;
let timerInterval = null;
let timerEndTime = null;

function formatTime(s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(Math.max(timerSeconds, 0));
  timerWidget.classList.toggle('urgent', timerRunning && timerSeconds > 0 && timerSeconds <= 600);
  timerWidget.classList.toggle('done', timerSeconds <= 0 && timerRunning);
}

function showPause(show) {
  timerPause.style.display = show ? '' : 'none';
}

function tickTimer() {
  const remaining = Math.round((timerEndTime - Date.now()) / 1000);
  timerSeconds = Math.max(remaining, 0);
  updateTimerDisplay();
  if (timerSeconds <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerToggle.textContent = 'Reset';
    showPause(false);
  }
}

function adjustTime(delta) {
  if (timerRunning) {
    const newEnd = timerEndTime + delta * 1000;
    if (newEnd > Date.now()) {
      timerEndTime = newEnd;
      timerSeconds += delta;
    }
  } else {
    timerSeconds = Math.max(timerSeconds + delta, 0);
  }
  updateTimerDisplay();
}

timerToggle.addEventListener('click', () => {
  if (timerSeconds <= 0 && timerToggle.textContent === 'Reset') {
    timerRunning = false;
    timerSeconds = 2 * 3600;
    timerWidget.classList.remove('urgent', 'done');
    timerToggle.textContent = 'Start';
    showPause(false);
    updateTimerDisplay();
    return;
  }
  if (!timerRunning) {
    timerRunning = true;
    timerEndTime = Date.now() + timerSeconds * 1000;
    timerToggle.textContent = 'Resume';
    timerToggle.style.display = 'none';
    showPause(true);
    timerInterval = setInterval(tickTimer, 1000);
  }
});

timerPause.addEventListener('click', () => {
  timerRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  timerToggle.textContent = 'Resume';
  timerToggle.style.display = '';
  showPause(false);
});

timerUpHour.addEventListener('click', () => adjustTime(3600));
timerDownHour.addEventListener('click', () => adjustTime(-3600));
timerUpMin.addEventListener('click', () => adjustTime(300));
timerDownMin.addEventListener('click', () => adjustTime(-300));

updateTimerDisplay();
