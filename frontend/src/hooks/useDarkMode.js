import { useEffect } from 'react';

/**
 * Hook that forces dark mode (DataGuard is dark-only).
 */
export function useDarkMode() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }, []);

  return { isDark: true, toggle: () => {} };
}
