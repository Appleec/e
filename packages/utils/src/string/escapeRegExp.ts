/**
 * Used to match `RegExp`
 * [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
 */
const reRegExpChar = /[\\^$.*+?()[\]{}|]/g;
const reHasRegExpChar = RegExp(reRegExpChar.source);

/**
 * Escapes the `RegExp` special characters "^", "$", "\", ".", "*", "+",
 * "?", "(", ")", "[", "]", "{", "}", and "|" in `string`.
 *
 * @since 0.1.3
 * @category String
 * @param {string} [value=''] The string to escape.
 * @returns {string} Returns the escaped string.
 *
 * @example
 *
 * escapeRegExp('[utils](https://utils.dev/)');
 * // => '\[utils\]\(https://utils\.dev/\)'
 */
function escapeRegExp(value) {
    return value && reHasRegExpChar.test(value)
        ? value.replace(reRegExpChar, '\\$&')
        : value || '';
}

export default escapeRegExp;
