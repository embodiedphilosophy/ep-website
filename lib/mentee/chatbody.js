// Cohort chat messages keep the formatting they were written with. Circle sends each message twice: body (plain text, with every
// paragraph break, link and list flattened into one run of words) and rich_text_body (the TipTap document the editor saved).
// richHtml turns that document into a small, safe piece of HTML: only the tags below are ever written, every bit of text is
// escaped, and links keep only http(s)/mailto addresses. No network and no @-imports, so the member tests can run it directly.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeHref = h => (/^(https?:\/\/|mailto:)/i.test(String(h || '').trim()) ? String(h).trim() : '');

// Circle wraps the document differently by endpoint: { body: { type: 'doc' } }, { type: 'doc' }, or a JSON string of either.
export function docOf(v) {
  if (!v) return null;
  if (typeof v === 'string') { try { return docOf(JSON.parse(v)); } catch { return null; } }
  if (typeof v !== 'object') return null;
  if (v.type === 'doc' && Array.isArray(v.content)) return v;
  for (const k of ['body', 'tiptap_body', 'rich_text_body', 'content']) if (v[k] && typeof v[k] === 'object' && !Array.isArray(v[k])) { const d = docOf(v[k]); if (d) return d; }
  return null;
}

function marked(text, marks) {
  let out = esc(text);
  for (const m of marks || []) {
    const t = m?.type;
    if (t === 'bold' || t === 'strong') out = `<strong>${out}</strong>`;
    else if (t === 'italic' || t === 'em') out = `<em>${out}</em>`;
    else if (t === 'underline') out = `<u>${out}</u>`;
    else if (t === 'strike') out = `<s>${out}</s>`;
    else if (t === 'code') out = `<code>${out}</code>`;
    else if (t === 'link') { const h = safeHref(m.attrs?.href); if (h) out = `<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${out}</a>`; }
  }
  return out;
}

const BLOCK = { paragraph: 'p', blockquote: 'blockquote', bulletList: 'ul', orderedList: 'ol', listItem: 'li' };

function node(n) {
  if (!n || typeof n !== 'object') return '';
  const inner = () => (Array.isArray(n.content) ? n.content.map(node).join('') : '');
  switch (n.type) {
    case 'text': return marked(n.text, n.marks);
    case 'hardBreak': return '<br>';
    case 'heading': return `<p class="esu-h">${inner()}</p>`; // headings sit in the chat as a bold line, not a page-sized title
    case 'mention': return `<strong>@${esc(n.attrs?.label || n.attrs?.name || n.attrs?.id || '')}</strong>`;
    case 'emoji': return esc(n.attrs?.emoji || n.attrs?.name || '');
    case 'horizontalRule': return '<hr>';
    case 'doc': return inner();
    default: {
      const tag = BLOCK[n.type];
      if (tag) return `<${tag}>${inner()}</${tag}>`;
      return inner(); // unknown nodes (attachments, embeds): keep any text inside, drop the wrapper
    }
  }
}

// HTML for a message, or '' when there is no usable rich body (the page then shows the plain text as before)
export function richHtml(v, maxChars = 6000) {
  const d = docOf(v);
  if (!d) return '';
  const html = node(d).replace(/<p><\/p>/g, '');
  if (!html.replace(/<[^>]*>/g, '').trim()) return '';
  return html.length > maxChars * 2 ? '' : html; // a very long post falls back to the (trimmed) plain text
}
