import { h } from './lib/dom';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function currentTheme(): Theme {
  return storedTheme() ?? (systemDark.matches ? 'dark' : 'light');
}

function apply(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
}

const SUN =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>';
const MOON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>';

export function createThemeToggle(): HTMLButtonElement {
  const button = h('button', { type: 'button', class: 'theme-toggle' });

  function render(theme: Theme): void {
    const next = theme === 'dark' ? '라이트' : '다크';
    button.innerHTML = theme === 'dark' ? SUN : MOON;
    button.setAttribute('aria-label', `${next} 모드로 바꾸기`);
    button.title = `${next} 모드로 바꾸기`;
  }

  button.addEventListener('click', () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    apply(next);
    render(next);
  });

  systemDark.addEventListener('change', () => {
    if (storedTheme()) return;
    const theme = currentTheme();
    apply(theme);
    render(theme);
  });

  const theme = currentTheme();
  apply(theme);
  render(theme);
  return button;
}
