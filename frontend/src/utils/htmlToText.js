
import DOMPurify from 'dompurify';

export function htmlToText(html) {
    if (!html) {
        return '';
    }

    const safeHtml = DOMPurify.sanitize(html);

    const htmlWithSpaces = safeHtml.replace(
        /<\/(?:p|h[1-6]|li|div|blockquote|pre|ul|ol)\s*>|<br\s*\/?>/gi,
        '$& '
    );

    const doc = new DOMParser().parseFromString(
        htmlWithSpaces,
        'text/html'
    );

    return doc.body.textContent.replace(/\s+/g, ' ').trim();
}
