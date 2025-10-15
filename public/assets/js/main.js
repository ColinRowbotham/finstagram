// Mobile nav toggle and small enhancements
(function(){
  const navToggleButton = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const header = document.querySelector('[data-header]');

  if (navToggleButton && nav) {
    navToggleButton.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('nav-open');
      navToggleButton.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Update year in footer
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  // Reduce header shadow on scroll
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY || 0;
    if (!header) return;
    header.style.boxShadow = y > 10 ? '0 10px 30px rgba(0,0,0,.25)' : 'none';
    lastY = y;
  }, { passive: true });
})();