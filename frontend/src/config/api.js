export const DEFAULT_BACKEND_URL = 'https://trivantaimpex-com.onrender.com';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_BACKEND_URL).replace(/\/$/, '');
