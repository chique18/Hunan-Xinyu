const API = (() => {
  const base = '/api';
  async function request(path, options = {}) {
    const token = localStorage.getItem('hrms_token');
    const headers = { ...(options.headers || {}) };
    if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(base + path, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
    return data;
  }
  return { request, get:path => request(path), post:(path,body) => request(path,{method:'POST',body:body instanceof FormData?body:JSON.stringify(body)}), put:(path,body) => request(path,{method:'PUT',body:body instanceof FormData?body:JSON.stringify(body)}) };
})();
