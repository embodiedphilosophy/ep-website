// A Kit product checkout address: the only places the email step (components/EmailFirstCheckout.js) will send someone. Shared by the page and the route.
const ALLOWED = /^https:\/\/(embodied-philosophy-2\.kit\.com|go\.embodiedphilosophy\.com)\/products\/[a-z0-9-]+\/?$/i;
export function isKitCheckout(href) { try { const u = new URL(href); u.search = ''; u.hash = ''; return ALLOWED.test(u.toString()); } catch { return false; } }
