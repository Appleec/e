/**
 * @author appleex
 * @date 2026-12-02 21:13
 */

/**
 * Get locale time.
 *
 * @since 0.1.0
 * @category time
 * @return {string} Returns the number.
 * @example
 *
 * timeLocaleString();
 * // => '2026/12/2 10:28:35'
 */
function timeLocaleString(): string {
    return new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
}

export default timeLocaleString;
