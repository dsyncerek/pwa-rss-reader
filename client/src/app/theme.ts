/** Follows the OS light/dark preference using Bootstrap's color modes. */
export function syncColorScheme(): void {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => document.documentElement.setAttribute('data-bs-theme', query.matches ? 'dark' : 'light');

  apply();
  query.addEventListener('change', apply);
}
