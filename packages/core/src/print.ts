import c from 'ansis';

/**
 * Print step topic
 * @param {string} value
 * @param {Object} [opts = { prefix: '#', level: 0 }]
 */
export function printStep(
  value = 'Step',
  opts?: { prefix?: string; level?: number; compact?: boolean },
) {
  const { prefix = '#', level = 0, compact = false } = opts ?? {};
  const repeated = +level > 1 ? prefix.repeat(+level) : prefix;

  if (!compact) console.log();
  console.log(c.cyan(`${repeated} ${value}`));
  if (!compact) console.log();
}

/**
 * Print value list by action
 * @param values
 * @param opts
 */
export function printValues(
  values: string[],
  opts?: string | { action?: string; compact?: boolean },
) {
  const action = typeof opts === 'string' ? opts : (opts?.action ?? 'changed');
  const compact = typeof opts === 'object' ? (opts.compact ?? false) : false;

  if (values.length === 0) {
    if (!compact) console.log();
    console.log(c.blue`i` + c.gray` No ${action}.`);
    if (!compact) console.log();
    return;
  }

  const prettified = values.filter(Boolean).map((v) => c.green.underline(v));

  if (!compact) console.log();
  console.log(c.bold`${c.green(values.length)} ${action}:`);
  if (!compact) console.log();
  console.log(prettified.join('\n'));
  if (!compact) console.log();
}
