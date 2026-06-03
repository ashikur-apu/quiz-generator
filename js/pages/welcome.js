import { initThemeToggle } from '../theme/themeToggle.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme System
  initThemeToggle();

  // Navigation Event
  const letsGoBtn = document.getElementById('btnLetsGo');
  if (letsGoBtn) {
    letsGoBtn.addEventListener('click', (e) => {
      // Add a slight button ripple / scale trigger delay for beautiful micro-animation
      letsGoBtn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        window.location.href = 'configure.html';
      }, 150);
    });
  }
});
