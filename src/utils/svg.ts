/**
 * Minification for SVG source.
 *
 * Path data is geometry: rounding its numbers changes the shape, so every
 * numeric value is left exactly as authored. Namespace declarations are left
 * in place as well, because dropping `xmlns:xlink` breaks any element that
 * references it. What is removed has no rendering effect: the XML declaration,
 * the doctype, comments, redundant whitespace between tags, and the legacy
 * editor attributes that only record how the file was drawn.
 */
const XML_DECLARATION = /<\?xml[^>]*\?>\s*/i;
const DOCTYPE = /<!DOCTYPE[^>]*>\s*/i;
const COMMENT = /<!--[\s\S]*?-->/g;
const WHITESPACE_RUN = /\s+/g;
const WHITESPACE_BETWEEN_TAGS = />\s+</g;
const LEGACY_ATTRIBUTES = /\s(?:xml:space|enable-background)="[^"]*"/g;

export function minifySvg(source: string): string {
    return source
        .replace(XML_DECLARATION, '')
        .replace(DOCTYPE, '')
        .replace(COMMENT, '')
        .replace(WHITESPACE_RUN, ' ')
        .replace(WHITESPACE_BETWEEN_TAGS, '><')
        .replace(LEGACY_ATTRIBUTES, '')
        .trim();
}
