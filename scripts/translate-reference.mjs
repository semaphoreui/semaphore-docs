#!/usr/bin/env node
/**
 * Writes the translated copies of the generated reference pages.
 *
 * docs/reference/configuration.md and docs/reference/cli/commands.md are generated
 * from the Semaphore source, so a hand-translated copy would go stale the first time
 * an option or a flag changed. Instead, each locale keeps a catalog of translated
 * strings (i18n/<locale>/reference-strings.json, English string -> translation) and
 * this script lays the catalog over the English page: structure, option names, code,
 * anchors and links always come from the English page, only the prose is swapped.
 *
 *   node scripts/translate-reference.mjs                    rewrite every translated copy
 *   node scripts/translate-reference.mjs --check            fail if a copy is out of date
 *   node scripts/translate-reference.mjs --missing <locale> print the English strings the
 *                                                           locale's catalog does not have
 *
 * A string with no translation is written in English, so a new option shows up in
 * every locale at once and only its description waits for a translator. That is
 * reported on every run but does not fail the check: the English page is regenerated
 * from the product repository, by people who cannot be asked to write ten languages.
 * A copy that differs from what the catalog produces does fail it, and so does a
 * catalog entry that would break the page.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const I18N = join(ROOT, 'i18n');

export const PAGES = ['reference/configuration', 'reference/cli/commands'];

/** Table columns whose cells are values, not prose (the type names of flags). */
const VERBATIM_COLUMNS = new Set(['Type']);

const catalogPath = (locale) => join(I18N, locale, 'reference-strings.json');
const copyPath = (locale, id) =>
  join(I18N, locale, 'docusaurus-plugin-content-docs', 'current', `${id}.md`);

// --- parsing ---------------------------------------------------------------

/** What is left of a string once everything that must not be translated is gone. */
const prose = (s) =>
  s
    .replace(/`[^`]*`/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\]\([^)]*\)/g, ']');

const translatable = (s) => /\p{L}{2,}/u.test(prose(s));

/**
 * Splits a page into literal text and translatable strings. A part is either a
 * string, copied as it is, or `{ en, wrap }`: `en` is looked up in the catalog and
 * `wrap` turns the result back into page text (front matter values are quoted).
 */
export function parse(md) {
  const lines = md.split('\n');
  const parts = [];
  const one = (en, wrap = (s) => s) => parts.push(translatable(en) ? { en, wrap } : wrap(en));
  // "**Type:** `integer` **Default:** `4`" is labels and values, not a sentence:
  // only the labels go to the catalog, or every default would be a string of its own.
  const text = (en, wrap) => {
    if (/^(\*\*[^*]+\*\* `[^`]*`)( \*\*[^*]+\*\* `[^`]*`)*$/.test(en)) {
      en.split(/(\*\*[^*]+\*\*)/).forEach((piece) => one(piece));
    } else {
      one(en, wrap);
    }
  };
  let i = 0;

  if (lines[0] === '---') {
    parts.push('---\n');
    for (i = 1; lines[i] !== '---'; i++) {
      const m = /^(title|description): (.*)$/.exec(lines[i]);
      if (!m) {
        parts.push(`${lines[i]}\n`);
        continue;
      }
      const value = /^".*"$/.test(m[2]) ? JSON.parse(m[2]) : m[2];
      parts.push(`${m[1]}: `);
      text(value, (s) => JSON.stringify(s));
      parts.push('\n');
    }
    parts.push('---\n');
    i++;
  }

  let header = [];
  while (i < lines.length) {
    const line = lines[i];
    const last = i === lines.length - 1;
    const eol = last ? '' : '\n';

    if (line.startsWith('```')) {
      const end = lines.indexOf('```', i + 1);
      parts.push(lines.slice(i, end + 1).join('\n') + (end === lines.length - 1 ? '' : '\n'));
      i = end + 1;
      continue;
    }

    if (line.trim() === '' || line.startsWith('{/*')) {
      parts.push(line + eol);
      i++;
      continue;
    }

    const heading = /^(#{1,6} )(.*?)( \{#[^}]+\})?$/.exec(line);
    if (heading) {
      parts.push(heading[1]);
      text(heading[2]);
      parts.push((heading[3] ?? '') + eol);
      i++;
      continue;
    }

    if (line.startsWith('|')) {
      if (/^\|[\s:|-]+\|$/.test(line)) {
        parts.push(line + eol);
        i++;
        continue;
      }
      const cells = line.slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim());
      const isHeader = /^\|[\s:|-]+\|$/.test(lines[i + 1] ?? '');
      if (isHeader) header = cells;
      parts.push('|');
      cells.forEach((cell, column) => {
        parts.push(' ');
        if (!isHeader && VERBATIM_COLUMNS.has(header[column])) {
          parts.push(cell);
        } else {
          cell.split('<br />').forEach((piece, n) => {
            if (n > 0) parts.push('<br />');
            text(piece);
          });
        }
        parts.push(' |');
      });
      parts.push(eol);
      i++;
      continue;
    }

    let end = i;
    while (
      end + 1 < lines.length &&
      lines[end + 1].trim() !== '' &&
      !/^(```|\||#{1,6} |\{\/\*)/.test(lines[end + 1])
    ) {
      end++;
    }
    text(lines.slice(i, end + 1).join('\n'));
    parts.push(end === lines.length - 1 ? '' : '\n');
    i = end + 1;
  }
  return parts;
}

/** The English strings of a page, each once, in page order. */
export function strings(md) {
  return [...new Set(parse(md).filter((p) => typeof p !== 'string').map((p) => p.en))];
}

/**
 * Why a translation cannot be dropped into the page in place of its English string,
 * or null when it can. Code spans, links and tags must survive untouched, and the
 * translation must not bring in anything MDX or the table would choke on.
 */
export function problem(en, tr) {
  const list = (s, re) => JSON.stringify((s.match(re) ?? []).sort());
  if (list(en, /`[^`]*`/g) !== list(tr, /`[^`]*`/g)) return 'code spans differ';
  if (list(en, /\]\([^)]*\)/g) !== list(tr, /\]\([^)]*\)/g)) return 'links differ';
  if (list(en, /<[A-Za-z][^>]*\/>/g) !== list(tr, /<[A-Za-z][^>]*\/>/g)) return 'tags differ';
  const bare = tr.replace(/`[^`]*`/g, '').replace(/<[A-Za-z][^>]*\/>/g, '');
  if (/(?<!\\)[<{|]/.test(bare)) return 'unescaped <, { or |';
  // A bare URL is autolinked up to the next space, so full-width punctuation right
  // after it becomes part of the address and the page fails to build.
  if (/https?:\/\/[^\s]*[^\x00-\x7F]/.test(bare)) return 'URL runs into non-ASCII text, put a space after it';
  if (!en.includes('\n') && tr.includes('\n')) return 'line break added';
  if (tr.trim() === '') return 'empty';
  return null;
}

function readCatalog(locale) {
  return existsSync(catalogPath(locale)) ? JSON.parse(readFileSync(catalogPath(locale), 'utf8')) : {};
}

/** The page in the locale's language, plus the strings that stayed in English. */
export function translate(md, catalog) {
  const missing = new Set();
  const page = parse(md)
    .map((part) => {
      if (typeof part === 'string') return part;
      const tr = catalog[part.en];
      if (tr === undefined || problem(part.en, tr)) {
        missing.add(part.en);
        return part.wrap(part.en);
      }
      return part.wrap(tr);
    })
    .join('');
  return { page, missing: [...missing] };
}

// --- command line ----------------------------------------------------------

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const english = PAGES.map((id) => [id, readFileSync(join(DOCS, `${id}.md`), 'utf8')]);
  const locales = readdirSync(I18N).filter((l) => statSync(join(I18N, l)).isDirectory());

  if (args[0] === '--missing') {
    const catalog = readCatalog(args[1]);
    const all = new Set(english.flatMap(([, md]) => strings(md)));
    console.log(JSON.stringify([...all].filter((en) => !(en in catalog) || problem(en, catalog[en])), null, 2));
    process.exit(0);
  }

  const check = args[0] === '--check';
  let failed = false;
  for (const locale of locales) {
    const catalog = readCatalog(locale);
    for (const [en, tr] of Object.entries(catalog)) {
      const why = problem(en, tr);
      if (why) {
        failed = true;
        console.error(`${locale}: ${why} in the translation of ${JSON.stringify(en.slice(0, 70))}`);
      }
    }
    for (const [id, md] of english) {
      const { page, missing } = translate(md, catalog);
      if (missing.length > 0) {
        console.log(`${locale}/${id}: ${missing.length} string(s) still in English (--missing ${locale} lists them)`);
      }
      const target = copyPath(locale, id);
      const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
      if (current === page) continue;
      if (check) {
        failed = true;
        console.error(`${locale}/${id}: out of date, run node scripts/translate-reference.mjs`);
      } else {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, page);
        console.log(`wrote ${locale}/${id}`);
      }
    }
  }
  process.exit(failed ? 1 : 0);
}
