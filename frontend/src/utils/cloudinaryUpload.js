import { API_BASE_URL } from '../config/api';

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadAdminImageToCloudinary(file, authHeaders, folder = '') {
  if (!file) throw new Error('No file selected.');
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File must be under 10MB.');
  }

  const dataUrl = await readFileAsDataUrl(file);
  const res = await fetch(`${API_BASE_URL}/api/cloudinary/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ dataUrl, folder })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Cloudinary upload failed.');
  }
  return data.url;
}

export async function uploadCandidateAssetToCloudinary(dataUrl, kind = 'photo') {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/upload/candidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl, kind })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.uploaded && data.url) {
      return data.url;
    }
  } catch (err) {
    console.warn('Candidate Cloudinary upload fallback:', err.message);
  }
  return null;
}
