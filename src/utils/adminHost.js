export const MAIN_SITE_URL = 'https://onlineaitoolsdirectory.com';
export const ADMIN_SITE_URL = 'https://admin.onlineaitoolsdirectory.com';

export function isAdminHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'admin.onlineaitoolsdirectory.com' || host.startsWith('admin.');
}
