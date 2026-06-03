import Storage from '../storage/localStorage.js';

/**
 * Initializes Theme Toggle UI components and document attributes.
 */
export function initThemeToggle() {
  const toggle = document.querySelector('.theme-toggle');
  
  // Set current theme from storage
  const currentTheme = Storage.getTheme();
  document.documentElement.setAttribute('data-theme', currentTheme);
  
  if (!toggle) return;

  // Sync active states on buttons
  const lightBtn = toggle.querySelector('.theme-toggle-btn.light');
  const darkBtn = toggle.querySelector('.theme-toggle-btn.dark');

  const updateToggleButtons = (theme) => {
    if (theme === 'dark') {
      darkBtn?.classList.add('active');
      lightBtn?.classList.remove('active');
    } else {
      lightBtn?.classList.add('active');
      darkBtn?.classList.remove('active');
    }
  };

  updateToggleButtons(currentTheme);

  // Toggle handler
  toggle.addEventListener('click', (e) => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    Storage.setTheme(newTheme);
    updateToggleButtons(newTheme);
  });
}
