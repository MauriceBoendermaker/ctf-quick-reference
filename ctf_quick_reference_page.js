const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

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
