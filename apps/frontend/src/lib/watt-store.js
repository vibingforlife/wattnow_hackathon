// Simple localStorage-backed store for user profile
const PROFILE_KEY = 'wn_profile';

export function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  if (profile.api_base_url) {
    localStorage.setItem('wn_api_base_url', profile.api_base_url);
  }
}

export function getOrCreateEmail() {
  const profile = getProfile();
  if (profile?.customer_email) return profile.customer_email;
  // Generate a default demo email
  const email = `wattnow-user@demo.com`;
  saveProfile({ customer_email: email, api_base_url: 'https://watt-the-hack-demo-production.up.railway.app', lite_mode: false });
  return email;
}