#!/usr/bin/env node
// 공개 리포트 /reports/php-kr-2026-12/ 의 숫자를 kr-php-survey 저장소의 **공개용** CSV 에서 읽어
// src/data/php-kr-2026-12.json 으로 쓴다 (2026-12-13, 지시서 ~/Projects/docs/plans/php-report-page-plan.md).
//
//   node scripts/report/php-kr-data.mjs [보고서 폴더]
//   기본 폴더: ~/Projects/kr-php-survey/reports/cc-full-2026-47
//
// 규칙: internal_* 파일은 열지 않는다(개별 도메인이 들어 있다). 아래 PUBLIC 목록의 파일만 읽는다.
// summary.md 의 규칙판이 RULESET 과 다르면 멈춘다. 빌드는 이 스크립트를 부르지 않는다 —
// 숫자를 바꿀 때만 손으로 돌리고, 나온 JSON 을 커밋한다(빌드가 다른 저장소에 기대지 않게).
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, basename } from 'node:path';

const RULESET = '2026-12-13.1';
const dir = process.argv[2] ?? join(homedir(), 'Projects/kr-php-survey/reports/cc-full-2026-47');
const PUBLIC = ['summary.md', 'overview.csv', 'php_versions.csv', 'php_eol.csv', 'solutions.csv', 'solution_x_php.csv', 'high_risk_counts.csv', 'hosted.csv', 'server_clusters_top20.csv'];

const read = (f) => {
  if (!PUBLIC.includes(f) || basename(f).startsWith('internal_')) throw new Error(`공개용 목록 밖의 파일: ${f}`);
  return readFileSync(join(dir, f), 'utf8').replace(/^﻿/, '');
};
const csv = (f) => {
  const [head, ...rows] = read(f).trim().split(/\r?\n/);
  const cols = head.split(',');
  return rows.map((line) => Object.fromEntries(line.split(',').map((v, i) => [cols[i], v])));
};
const num = (v) => { const n = Number(v); if (!Number.isFinite(n)) throw new Error(`숫자 아님: ${v}`); return n; };

// ── 규칙판 확인 ──
const summary = read('summary.md');
const m = summary.match(/scan: (\S+) \/ 판별 규칙판 (\S+) \/ EOL 기준일 (\S+)/);
if (!m || m[2] !== RULESET) { console.error(`규칙판이 ${RULESET} 이 아님: ${m?.[2] ?? '못 찾음'}`); process.exit(1); }
const crawlWindow = summary.match(/원문 수집 시각\(Common Crawl 수집 시각\): (\S+) ~ (\S+)/);

// ── 분모 ──
const ov = Object.fromEntries(csv('overview.csv').map((r) => [r.item, num(r.count)]));

// ── PHP 버전 ──
const versions = csv('php_versions.csv').map((r) => ({ minor: r.php_minor, sites: num(r.sites), status: r.eol_status, until: r.security_support_until }));
const sum = (pred) => versions.filter(pred).reduce((a, v) => a + v.sites, 0);
const major = (v) => v.minor.split('.')[0];
const groups = [
  { key: '4.x', sites: sum((v) => major(v) === '4'), status: 'eol' },
  { key: '5.x', sites: sum((v) => major(v) === '5'), status: 'eol' },
  { key: '7.x', sites: sum((v) => major(v) === '7'), status: 'eol' },
  { key: '8.0~8.1', sites: sum((v) => major(v) === '8' && v.status === 'eol'), status: 'eol' },
  { key: '8.2~8.6', sites: sum((v) => major(v) === '8' && v.status === 'supported'), status: 'supported' },
];
const unknownLine = versions.filter((v) => v.status === 'unknown');
const grouped = groups.reduce((a, g) => a + g.sites, 0) + unknownLine.reduce((a, v) => a + v.sites, 0);
if (grouped !== ov.php_version_known) throw new Error(`버전 묶음 합 ${grouped} ≠ PHP 버전 확인 ${ov.php_version_known}`);
const php44 = versions.find((v) => v.minor === '4.4').sites;

// ── EOL 비율 ──
const eol = Object.fromEntries(csv('php_eol.csv').map((r) => [r.scope, { denominator: num(r.denominator), eol: num(r.eol), supported: num(r.supported) }]));

// ── 솔루션 ──
const SHOW = ['gnuboard5', 'wordpress', 'youngcart5', 'gnuboard4', 'codeigniter', 'xe1', 'rhymix'];
const solRows = csv('solutions.csv');
const sol = (t) => { const r = solRows.find((x) => x.tech === t); return { tech: t, sites: num(r.judged_high_medium), versionKnown: num(r.php_version_known), eol: num(r.php_eol) }; };
const solutions = SHOW.map(sol);
const gnuboardUnknownGen = sol('gnuboard');

// ── 개발이 끝난 솔루션 × PHP ──
const sx = csv('solution_x_php.csv');
const byMajor = (t) => {
  const r = sx.find((x) => x.tech === t);
  const out = { '4.x': 0, '5.x': 0, '7.x': 0, '8.x': 0, unknown: num(r['미확인']), total: num(r.total) };
  for (const [k, v] of Object.entries(r)) {
    if (/^4\./.test(k)) out['4.x'] += num(v);
    else if (/^5\./.test(k)) out['5.x'] += num(v);
    else if (/^7\./.test(k)) out['7.x'] += num(v);
    else if (/^[89]\./.test(k)) out['8.x'] += num(v);
  }
  if (out['4.x'] + out['5.x'] + out['7.x'] + out['8.x'] + out.unknown !== out.total) throw new Error(`${t} 행 합 불일치`);
  return out;
};
const ended = { gnuboard4: byMajor('gnuboard4'), xe1: byMajor('xe1') };
const xe1Php74 = num(sx.find((x) => x.tech === 'xe1')['7.4']);
// 솔루션 × 지원 종료 PHP (solution_x_php 의 마이너 열을 php_versions 의 eol_status 로 분류).
// solutions.csv 의 php_version_known·php_eol 과 같아야 한다.
const eolMinors = new Set(versions.filter((v) => v.status === 'eol').map((v) => v.minor));
const eolBySx = (t) => {
  const r = sx.find((x) => x.tech === t);
  const known = num(r.total) - num(r['미확인']);
  const eolN = Object.entries(r).filter(([k]) => eolMinors.has(k)).reduce((a, [, v]) => a + num(v), 0);
  const ref = solRows.find((x) => x.tech === t);
  if (known !== num(ref.php_version_known) || eolN !== num(ref.php_eol)) throw new Error(`${t}: solution_x_php(${eolN}/${known}) ≠ solutions.csv(${ref.php_eol}/${ref.php_version_known})`);
  return { versionKnown: known, eol: eolN };
};
const g5Eol = eolBySx('gnuboard5');

const hr = csv('high_risk_counts.csv');
const highRisk = hr.filter((r) => r.php_major !== 'unknown').reduce((a, r) => a + num(r.sites), 0);

// ── 호스팅형 ──
// hosted.csv 의 합(26,096)은 overview 의 26,009 보다 크다 — 한 사이트가 호스팅형 둘에 잡히면 각각 센다.
// 페이지는 overview 의 고유 사이트 수만 쓴다.
const hostedSum = csv('hosted.csv').reduce((a, r) => a + num(r.sites), 0);
if (hostedSum < ov.hosted_sites) throw new Error(`hosted.csv 합 ${hostedSum} < overview ${ov.hosted_sites}`);

// ── 서버 묶음 (대역은 버린다) ──
const clusters = csv('server_clusters_top20.csv').map((r) => ({ rank: num(r.rank), php: (r.x_powered_by.match(/PHP\/(\d+\.\d+)/) ?? [])[1], sites: num(r.sites), eolSites: num(r.php_eol_sites) }));
const top20Sites = clusters.reduce((a, c) => a + c.sites, 0);
const top20Line = summary.match(/상위 20개 묶음 사이트 합: ([\d,]+) \/ ([\d,]+)/);
const clusterDenom = num(top20Line[2].replace(/,/g, ''));
if (num(top20Line[1].replace(/,/g, '')) !== top20Sites) throw new Error('상위 20 묶음 합이 summary.md 와 다름');

const out = {
  _source: `kr-php-survey reports/${basename(dir)} (공개용 CSV·summary.md), 규칙판 ${RULESET}. scripts/report/php-kr-data.mjs 가 생성 — 손으로 고치지 말 것.`,
  scan: m[1], ruleset: m[2], eolAsOf: m[3],
  crawl: { id: 'CC-MAIN-2026-47', from: crawlWindow?.[1], to: crawlWindow?.[2] },
  overview: {
    targets: ov.targets, fetchFailed: ov.fetch_failed_not_retried, fetchOk: ov.fetch_ok,
    phpConfirmed: ov.php_confirmed, phpInferredOnly: ov.php_inferred_only, phpVersionKnown: ov.php_version_known,
    hosted: ov.hosted_sites, nonHosted: ov.fetch_ok - ov.hosted_sites,
  },
  versionGroups: groups, versionUnknownLine: unknownLine.reduce((a, v) => a + v.sites, 0),
  versions: versions.map(({ minor, sites, status, until }) => ({ minor, sites, status, until })),
  php44,
  eol: {
    all: eol.all_version_known,
    clusterDedup: eol.server_cluster_dedup,
    withoutTop20: eol.without_top20_clusters,
    after20261231: eol['all_version_known_as_of_2026-12-31'],
  },
  solutions, gnuboardUnknownGen,
  ended, xe1Php74, highRisk, g5Eol,
  clusters: { top: clusters.slice(0, 5), top20Sites, denominator: clusterDenom, first: clusters[0] },
};
const dest = new URL('../../src/data/php-kr-2026-12.json', import.meta.url);
writeFileSync(dest, JSON.stringify(out, null, 2) + '\n');
console.log(`wrote ${dest.pathname}`);
