import DOMPurify from 'dompurify';

export type EditableType = 'text' | 'button' | 'image';

export interface EditableNode {
  key: string;
  type: EditableType;
  // text
  text?: string;
  // button
  href?: string;
  // image
  src?: string;
  alt?: string;
}

export type EditableModel = Record<string, EditableNode>;

/**
 * Sanitize HTML while preserving data-edit / data-key / href / src / alt /
 * inline styles, target, rel — everything we need for email rendering.
 */
export function sanitizeEmailHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    WHOLE_DOCUMENT: true,
    ADD_ATTR: ['data-edit', 'data-key', 'target', 'rel'],
    // Allow style/link in <head> for emails
    FORBID_TAGS: ['script'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick'],
  });
}

/**
 * Parse the HTML and extract a data model from elements marked with
 * data-edit and data-key.
 */
export function buildModelFromHtml(html: string): EditableModel {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const model: EditableModel = {};
  const els = doc.querySelectorAll<HTMLElement>('[data-edit][data-key]');
  els.forEach((el) => {
    const type = el.getAttribute('data-edit') as EditableType;
    const key = el.getAttribute('data-key')!;
    if (!type || !key) return;
    if (type === 'text') {
      model[key] = { key, type, text: (el.textContent ?? '').trim() };
    } else if (type === 'button') {
      model[key] = {
        key,
        type,
        text: (el.textContent ?? '').trim(),
        href: el.getAttribute('href') ?? '#',
      };
    } else if (type === 'image') {
      model[key] = {
        key,
        type,
        src: el.getAttribute('src') ?? '',
        alt: el.getAttribute('alt') ?? '',
      };
    }
  });
  return model;
}

/**
 * Apply the model back into the HTML document (used for export). Variables
 * like {{prenom}} are kept verbatim because we only ever round-trip plain
 * text through textContent / attribute setters — no template processing.
 */
export function applyModelToHtml(html: string, model: EditableModel): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  Object.values(model).forEach((node) => {
    const el = doc.querySelector<HTMLElement>(
      `[data-edit="${node.type}"][data-key="${cssEscape(node.key)}"]`,
    );
    if (!el) return;
    if (node.type === 'text' || node.type === 'button') {
      el.textContent = node.text ?? '';
    }
    if (node.type === 'button') {
      el.setAttribute('href', node.href ?? '#');
    }
    if (node.type === 'image') {
      el.setAttribute('src', node.src ?? '');
      el.setAttribute('alt', node.alt ?? '');
    }
  });
  return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
}

function cssEscape(s: string) {
  // basic escape for attribute selector
  return s.replace(/"/g, '\\"');
}
