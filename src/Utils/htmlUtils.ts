import DOMPurify from 'dompurify'

/**
 * Removes scripts, event handlers and other unsafe markup. Keeps the inline
 * styles and basic tags that email clients support.
 */
export const sanitizeHtml = (html: string): string =>
  DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })

/** True when the HTML has no visible text (for example `<p></p>`). */
export const isHtmlBlank = (html: string): boolean =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent.trim() ===
  ''
