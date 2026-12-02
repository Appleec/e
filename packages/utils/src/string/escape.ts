/** Used to map characters to HTML entities. */
const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Used to match HTML entities and HTML characters. */
const reUnescapedHtml = /[&<>"']/g;
const reHasUnescapedHtml = RegExp(reUnescapedHtml.source);

/**
 * Converts the characters "&", "<", ">", '"', and "'" in `string` to their
 * corresponding HTML entities.
 *
 * **Note:** No other characters are escaped. To escape additional
 * characters use a third-party library like [_he_](https://mths.be/he).
 *
 * Though the ">" character is escaped for symmetry, characters like
 * ">" and "/" don't need escaping in HTML and have no special meaning
 * unless they're part of a tag or unquoted attribute value. See
 * [Mathias Bynens's article](https://mathiasbynens.be/notes/ambiguous-ampersands)
 * (under "semi-related fun fact") for more details.
 *
 * When working with HTML you should always
 * [quote attribute values](http://wonko.com/post/html-escaping) to reduce
 * XSS vectors.
 *
 * @since 0.1.3
 * @category String
 * @param value  The string to escape.
 * @returns Returns the escaped string.
 *
 * @example
 * escape('This is a <div> element.');
 * // => 'This is a &lt;div&gt; element.'
 * escape('This is a "quote"');
 * // => 'This is a &quot;quote&quot;'
 * escape("This is a 'quote'");
 * // => 'This is a &#39;quote&#39;'
 * escape('This is a & symbol');
 * // => 'This is a &amp; symbol'
 */
function escape(value) {
    return value && reHasUnescapedHtml.test(value)
        ? value.replace(reUnescapedHtml, (chr) => htmlEscapes[chr])
        : value || '';
}

export default escape
