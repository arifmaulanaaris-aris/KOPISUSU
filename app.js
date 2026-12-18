// Helper komunikasi ke Google Apps Script Web App
// Semua data penjualan, pengguna, stok, HPP, dan laba rugi disimpan & dibaca langsung dari Google Sheets.
const SESSION_KEY = 'kopi_susu_session_token';

function getApiUrl() {
  return (window.APP_CONFIG && window.APP_CONFIG.API_URL) || '';
}

function isApiConfigured() {
  const url = getApiUrl();
  return url && url.startsWith('https://script.google.com/');
}

function getToken() {
  // Menggunakan sessionStorage hanya untuk menyimpan token sesi login sementara (hilang saat tab ditutup)
  return sessionStorage.getItem(SESSION_KEY) || '';
}

function setToken(token) {
  if (token) sessionStorage.setItem(SESSION_KEY, token);
  else sessionStorage.removeItem(SESSION_KEY);
}

async function apiCall(action, payload = {}) {
  if (!isApiConfigured()) {
    throw new Error('URL Apps Script belum diatur di config.js.');
  }
  const body = JSON.stringify({
    action,
    token: getToken(),
    ...payload
  });
  const res = await fetch(getApiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body
  });
  if (!res.ok) {
    throw new Error('Gagal terhubung ke server Google Sheets (' + res.status + ').');
  }
  const data = await res.json();
  if (!data.ok) {
    const err = new Error(data.error || 'Terjadi kesalahan pada server.');
    err.code = data.code || 'ERROR';
    throw err;
  }
  return data;
}

function fmtRp(val) {
  const num = Number(val) || 0;
  const sign = num < 0 ? '-' : '';
  return sign + 'Rp' + Math.round(Math.abs(num)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmtNum(val) {
  return (Number(val) || 0).toLocaleString('id-ID');
}

function showAlert(el, msg, type = 'error') {
  if (!el) return;
  el.textContent = msg;
  el.className = 'alert show ' + (type === 'success' ? 'alert-success' : 'alert-error');
}

function hideAlert(el) {
  if (!el) return;
  el.className = 'alert';
  el.textContent = '';
}
