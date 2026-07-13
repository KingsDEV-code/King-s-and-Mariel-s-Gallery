const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('sg_token');
}

function getUser() {
  const data = localStorage.getItem('sg_user');
  return data ? JSON.parse(data) : null;
}

function setAuth(token, user) {
  localStorage.setItem('sg_token', token);
  localStorage.setItem('sg_user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('sg_token');
  localStorage.removeItem('sg_user');
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  });

  if (res.status === 401) {
    clearAuth();
    window.location.href = '/login.html';
    return null;
  }

  return res;
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadFilesAsBase64(files, type) {
  const uploads = [];
  for (const file of files) {
    const base64 = await fileToBase64(file);
    uploads.push({
      filename: file.name,
      base64,
      type: type
    });
  }
  return uploads;
}
