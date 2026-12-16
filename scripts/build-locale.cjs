// Use the same locale build as Docusaurus 3.6.3, retaining automatic URL prefixes.
// The CLI's single --locale option disables those prefixes.
process.env.NODE_ENV = 'production';
process.env.BABEL_ENV = 'production';

const {buildLocale} = require('@docusaurus/core/lib/commands/build/buildLocale');
const [locale, outDir] = process.argv.slice(2);

// A failed page render reaches us as Error -> AggregateError -> one Error per page ->
// the real reason, and console.error prints that depth as "[Error]". Walk down to the
// reasons and count the distinct ones, so the log ends with what actually went wrong.
function collectReasons(error, reasons = new Map(), seen = new Set()) {
  if (!(error instanceof Error) || seen.has(error)) return reasons;
  seen.add(error);
  const nested = [error.cause, ...(Array.isArray(error.errors) ? error.errors : [])]
    .filter((e) => e instanceof Error);
  if (nested.length === 0) {
    const key = `${error.name}: ${error.message}`;
    const entry = reasons.get(key) || {count: 0, stack: error.stack};
    entry.count += 1;
    reasons.set(key, entry);
  }
  for (const e of nested) collectReasons(e, reasons, seen);
  return reasons;
}

buildLocale({
  siteDir: process.cwd(),
  locale,
  cliOptions: {outDir},
}).catch((error) => {
  console.error(error);
  const reasons = [...collectReasons(error)].sort((a, b) => b[1].count - a[1].count);
  console.error(`\n[${locale}] ${reasons.length} distinct failure reason(s):`);
  for (const [, {count, stack}] of reasons.slice(0, 3)) {
    const lines = String(stack).split('\n');
    console.error(`${count}x ${lines.slice(0, 5).join('\n').slice(0, 1500)}`);
  }
  console.error(`node ${process.version} on ${process.platform}/${process.arch}, ICU ${process.versions.icu}`);
  process.exitCode = 1;
});
