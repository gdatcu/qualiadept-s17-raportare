// Rezumatul rularii, scris ca adnotari (citite de Quick prin API). Max 10 adnotari/pas.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
const enc = (s) => s.replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A');
const note = (title, body) => console.log(`::notice title=${title}::${enc(body.slice(0, 7000))}`);
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : `(lipseste ${f})`);
const tail = (s, n) => s.split('\n').slice(-n).join('\n');
const strip = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');
note('setup', read('versions.txt') + '\n--- hygiene\n' + tail(read('hygiene.txt'), 12) + '\n--- typecheck\n' + tail(read('typecheck.txt'), 30));
const list = read('list.txt');
const perProject = {};
for (const m of list.matchAll(/^\s*\[([^\]]+)\]/gm)) perProject[m[1]] = (perProject[m[1]] || 0) + 1;
note('list', JSON.stringify(perProject) + '\n' + tail(list, 2) + '\n' + read('list-extra.txt').slice(0, 2500));
const fails = []; const sums = [];
for (const [tag, file, txt] of [['esecuri', 'results-esecuri.json', 'esecuri.txt'], ['live', 'results.json', 'tests.txt'], ['local', 'results-local.json', 'tests-local.txt']]) {
  if (!existsSync(file)) { sums.push(tag + ': ' + file + ' lipseste\n' + tail(read(txt), 20)); continue; }
  const r = JSON.parse(readFileSync(file, 'utf8'));
  const byProject = {};
  const walk = (suite, f) => {
    for (const spec of suite.specs || []) {
      for (const t of spec.tests || []) {
        const p = t.projectName; byProject[p] = byProject[p] || { ok: 0, bad: 0, flaky: 0, skip: 0 };
        const k = t.status === 'expected' ? 'ok' : t.status === 'unexpected' ? 'bad' : t.status === 'flaky' ? 'flaky' : 'skip';
        byProject[p][k]++;
        if (t.status === 'unexpected' || t.status === 'flaky') {
          const res = (t.status === 'flaky' ? t.results[0] : t.results[t.results.length - 1]) || {};
          const err = (res.error && (res.error.message || '')) || (res.errors && res.errors[0] && res.errors[0].message) || '';
          const att = (res.attachments || []).map((a) => a.name).join(',');
          fails.push(`(${tag}) [${p}] ${spec.file || f}:${spec.line} › ${spec.title} (${t.status}, ${t.results.length} runs; att: ${att})\n  ${strip(err).split('\n').slice(0, tag === 'esecuri' ? 8 : 5).join('\n  ')}`);
        }
      }
    }
    for (const s of suite.suites || []) walk(s, suite.file || f);
  };
  for (const s of r.suites || []) walk(s, s.file);
  const st = r.stats || {};
  let verdict = '';
  if (tag === 'esecuri') verdict = (st.unexpected === 4 && st.flaky === 1 && st.expected === 1) ? '  ✔ 4/1/1 ca in material' : '  ✘ NU e 4/1/1';
  sums.push(`${tag}: expected ${st.expected} unexpected ${st.unexpected} flaky ${st.flaky} skipped ${st.skipped} (${Math.round((st.duration || 0) / 1000)} s)${verdict}\n  ${JSON.stringify(byProject)}` + ((r.errors || []).length ? '\n  errors: ' + r.errors.map((e) => strip(e.message || '').slice(0, 300)).join(' | ') : ''));
}
note('tests', sums.join('\n'));
note('claims', strip(read('claims.txt')).slice(0, 6900));
note('extras', '--- last-run.json\n' + read('last-run.json').slice(0, 800) + '\n--- last-failed\n' + tail(strip(read('last-failed.txt')), 14) + '\n--- failures reporter\n' + strip(read('failures.txt')).slice(0, 1500) + '\n--- repeat (retries 0)\n' + tail(strip(read('repeat.txt')), 14) + '\n--- flaky\n' + tail(strip(read('flaky.txt')), 14));
const ctx = []; const walkDir = (d) => { if (!existsSync(d)) return; for (const f of readdirSync(d)) { const p = d + '/' + f; if (statSync(p).isDirectory()) walkDir(p); else if (f === 'error-context.md') ctx.push(p); } };
for (const d of ['tr-live', 'tr-local']) walkDir(d);
if (ctx.length) note('ctx', ctx.length + ' error-context.md (live+local); primul: ' + ctx[0] + '\n' + read(ctx[0]).split('# Test source')[0].slice(0, 3500));
const chunks = []; let cur = '';
for (const f of fails) { if ((cur + f).length > 6500) { chunks.push(cur); cur = ''; } cur += f + '\n\n'; }
if (cur) chunks.push(cur);
chunks.slice(0, 4).forEach((c, i) => note(`fail-${i + 1}`, c));
if (chunks.length > 4) note('fail-more', `${fails.length} esecuri in total, afisate primele 4 blocuri`);
