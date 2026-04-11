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

try {
  if (localStorage.getItem('ctf-theme') === 'dark') {
    root.setAttribute('data-theme', 'dark');
    themeToggle.textContent = 'Light mode';
  }
} catch (e) {}

themeToggle.addEventListener('click', () => {
  const isDark = root.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  root.setAttribute('data-theme', nextTheme);
  try { localStorage.setItem('ctf-theme', nextTheme); } catch (e) {}
  themeToggle.textContent = nextTheme === 'dark' ? 'Light mode' : 'Dark mode';
});
