// 미정 자리표시자 가드(2026-12-10): 카피에 남긴 `{{TODO: …}}` 가 배포물에 실리지 않게 한다.
// GitHub Actions(=main 배포)에서는 하나라도 있으면 빌드 실패, 로컬에서는 목록만 경고한다.
// 로컬에서도 실패시키려면 STRICT_TODO=1.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
const hits = [];
for (const f of walk('dist')) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/\{\{TODO[^}]*\}\}/g)) hits.push(`${f}: ${m[0]}`);
}
const uniq = [...new Set(hits)];
if (!uniq.length) {
  console.log('check-dist-todo: ok');
} else {
  const strict = process.env.GITHUB_ACTIONS === 'true' || process.env.STRICT_TODO === '1';
  console[strict ? 'error' : 'warn'](`check-dist-todo: ${uniq.length} placeholder(s) in dist${strict ? '' : ' (warning only — deploy will fail)'}\n` + uniq.join('\n'));
  if (strict) process.exit(1);
}
