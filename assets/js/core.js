// Общие функции: заявки в WhatsApp, маска телефона, уведомления. Без базы данных.
import { SITE, CATEGORIES } from './config.js';

export const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || 'Мебель';
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// ---------- маска телефона +7 (7XX) XXX-XX-XX ----------
export function phoneMask(input) {
  const format = () => {
    let d = input.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    input.value = out;
  };
  input.addEventListener('focus', () => { if (!input.value) input.value = '+7 ('; });
  input.addEventListener('blur', () => { if (input.value.replace(/\D/g, '').length <= 1) input.value = ''; });
  input.addEventListener('input', format);
}
export const phoneValid = (v) => v.replace(/\D/g, '').length === 11;

// ---------- уведомления ----------
export function toast(msg, type = 'ok') {
  let box = document.querySelector('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.append(box); }
  const t = document.createElement('div');
  t.className = 'toast toast--' + type;
  t.textContent = msg;
  box.append(t);
  requestAnimationFrame(() => t.classList.add('is-in'));
  setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 400); }, 4200);
}

// ---------- заявка: собираем текст и открываем WhatsApp салона ----------
// lead = { name, phone, furniture, message }
export function submitLead(lead) {
  const text =
    `Здравствуйте! Заявка с сайта ${SITE.brand}\n` +
    `Имя: ${lead.name.trim()}\nТелефон: ${lead.phone.trim()}\n` +
    (lead.furniture ? `Что нужно: ${lead.furniture}\n` : '') +
    (lead.message ? `${lead.message.slice(0, 2500)}\n` : '');
  const link = waLink(text);
  const win = window.open(link, '_blank');
  if (win) win.opener = null;
  return { link, opened: !!win };
}
