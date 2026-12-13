# /reports/php-kr-2026-12/ — 숫자 대조표 (PR 설명 초안 겸용)

- 작성: 2026-12-13, 브랜치 `report/php-kr-2026-12`
- 지시서: `~/Projects/docs/plans/php-report-page-plan.md`
- 원자료: `~/Projects/kr-php-survey/reports/cc-full-2026-47/` 공개용 파일만 (summary.md 규칙판 **2026-12-13.1** 확인). `internal_*` 는 열지 않음.
- 흐름: 공개용 CSV → `scripts/report/php-kr-data.mjs` → `src/data/php-kr-2026-12.json` → `content.ko.phpReport`(문장) · `src/sections/PhpReport.astro`(표·막대). 페이지의 숫자는 손으로 적지 않았다. 검수 표본 수만 `docs/findings-2026-12.md` §2 에서 옮겼다.
- 스크립트 자체 검사: 버전 묶음 합 = PHP 버전 확인 수, 솔루션×PHP 행 합 = total, 상위 20 묶음 합 = summary.md 값. 어긋나면 멈춘다.

## 대조 (페이지 값 ↔ 출처 파일·행 ↔ 지시서 참고값)

| 페이지 값 | 출처 | 지시서 참고값 | 일치 |
|---|---|---|---|
| 대상 189,657 | overview.csv `targets` | 189,657 | ✅ |
| 수집 실패 60 | overview.csv `fetch_failed_not_retried` | 60 | ✅ |
| 수집 성공 189,597 | overview.csv `fetch_ok` | 189,597 | ✅ |
| PHP 사용 확인 57,786 | overview.csv `php_confirmed` | 57,786 | ✅ |
| PHP 버전 확인 17,607 | overview.csv `php_version_known` | 17,607 | ✅ |
| 지원 종료 14,707 / 17,607 = 83.5% | php_eol.csv `all_version_known` | 83.5% | ✅ |
| 묶음 보정 3,731 / 5,133 = 72.7% | php_eol.csv `server_cluster_dedup` | 72.7% | ✅ |
| 상위 20 묶음 제외 11,543 / 14,380 = 80.3% | php_eol.csv `without_top20_clusters` | — | — |
| 2026-12-31 이후 15,520 / 17,607 = 88.1% | php_eol.csv `all_version_known_as_of_2026-12-31` | — | — |
| 막대 4.x 1,825 · 5.x 7,423 · 7.x 5,019 · 8.0~8.1 440 · 8.2~8.6 2,899 (+판단 불가 9.2 1곳) | php_versions.csv 마이너 행 합산 (합 17,607) | — | — |
| 그누보드5 18,102 | solutions.csv `gnuboard5.judged_high_medium` | 18,102 | ✅ |
| 워드프레스 11,650 | solutions.csv `wordpress` | 11,650 | ✅ |
| 영카트5 3,132 | solutions.csv `youngcart5` | 3,132 | ✅ |
| 그누보드4 2,541 | solutions.csv `gnuboard4` | 2,541 | ✅ |
| CodeIgniter 1,567 | solutions.csv `codeigniter` | 1,567 | ✅ |
| XE1 1,196 | solutions.csv `xe1` | 1,196 | ✅ |
| 라이믹스 1,102 | solutions.csv `rhymix` | 1,102 | ✅ |
| 솔루션별 버전 확인·그중 EOL (예: 그누보드4 688/708 = 97.2%) | solutions.csv `php_version_known`, `php_eol` | — | — |
| 요약: 그누보드5 버전 드러난 3,752곳 중 지원 종료 PHP 3,451곳 = 92.0% | solution_x_php.csv `gnuboard5` 행(total−미확인, php_versions.csv 의 eol 마이너 열 합). 스크립트가 solutions.csv 값과 같은지 확인 | — | — |
| 그누보드 세대 미상 1,309 (표에서 뺌) | solutions.csv `gnuboard` | — | — |
| 호스팅형 26,009 / 비호스팅 분모 163,588 | overview.csv `hosted_sites`, `fetch_ok − hosted_sites` | 26,009 | ✅ |
| 그누보드4 PHP 4.x 337 · 5.x 336 · 7.x 15 · 8+ 20 · 미확인 1,833 | solution_x_php.csv `gnuboard4` 행 (8.x 열 합산) | — | — |
| XE1 PHP 5.x 142 · 7.x 192(7.4 163) · 8+ 3 · 미확인 859 | solution_x_php.csv `xe1` 행 | — | — |
| 그누보드4 PHP 4·5 = 673 / 708 = 95.1% | 위 행에서 계산 | — | — |
| 두 솔루션 + PHP 7 이하 1,022 | high_risk_counts.csv (unknown 행 제외 합) | 1,022 | ✅ |
| PHP 4.4 사이트 1,699 | php_versions.csv `4.4` | — | — |
| 가장 큰 묶음 1,121 (= 1,699 의 66.0%) | server_clusters_top20.csv rank 1 `sites` | 1,121 | ✅ |
| 상위 20 묶음 3,227 / 17,212 = 18.7% | server_clusters_top20.csv `sites` 합 · summary.md "상위 20개 묶음 사이트 합" | — | — |
| 큰 묶음 다섯 개: 4.4 1,121 · 5.6 373 · 5.2 166 · 5.2 158 · 5.2 129 | server_clusters_top20.csv rank 1~5 (대역 열 버림) | — | — |
| 크롤 CC-MAIN-2026-47, 수집 2026-11-06 ~ 2026-11-19 | summary.md 머리 | — | — |
| 검수: PHP 버전 50/50, 그누보드5·4·라이믹스·CodeIgniter 50/50, 워드프레스 48/50, 영카트5 46/50, XE1 8/9 | findings-2026-12.md §2 표 | "95% 이상" | ✅ (영카트5 92% 는 따로 표시) |
| 업그레이드 경로 표 (지원 PHP·난이도·출처 링크) | findings-2026-12.md §6 | — | — |

## 지시서와 다르게 하거나 덧붙인 것

- **hosted.csv 합(26,096) ≠ overview 26,009**: 한 사이트가 호스팅형 둘에 잡히면 각각 세는 파일이라 그렇다. 페이지는 overview 의 고유 사이트 수만 쓴다. hosted.csv 의 업체별 행(업체 이름)은 페이지에 싣지 않았다.
- **정확도 표에 영카트5(46/50 = 92%)를 넣었다.** 지시서의 "95% 이상" 목록에는 없지만, 영카트5 수를 페이지에 싣는 이상 숨기지 않는 쪽이 맞다고 봤다.
- '고위험 조합'이라는 이름은 쓰지 않고 "두 솔루션 중 하나이면서 PHP 7 이하로 확인된 사이트"로 썼다(공포 표현 회피).
- 가장 큰 묶음의 버전 문자열(`…p2`)은 그대로 싣지 않고 "업체 자체 패치판을 뜻할 수 있는 표시"로만 썼다.
- 출처 링크는 공식(wordpress.org, GitHub, 공식 포럼, CodeIgniter 사용자 가이드, packagist)과 이전 안내(sir.kr)만. findings §6 의 나무위키·강좌·크몽 링크는 싣지 않았다.
- 그누보드4 마지막 릴리스 4.37.38(2015-11-30)은 SIR 공식 배포 게시판 글 https://sir.kr/g4_pds/9376 (게시 2015-11-30, 다운로드 목록 맨 위)로 확인해 링크를 붙였다. GitHub gnuboard/gnuboard4 저장소는 4.36.04(2012)에서 멈춰 있어 근거로 쓰지 않았다.
- 오너 검토(12-13) 반영: '분기' 갱신 약속 삭제 → "정기적으로 … 갱신할 예정", 요약에 그누보드5 줄 추가, 진입 링크 /services/php/(대표 소개 아래 한 줄)·/notes/(맨 위 카드). 헤더·홈·OG 이미지는 그대로.

## 확인한 것

- `npm run build` 통과(링크·TODO 검사 포함), sitemap 에 `/reports/php-kr-2026-12/` (lastmod 2026-12-13).
- 빌드 결과 HTML 에서 IP 대역(`x.x`·`211.`), 업체 이름(카페24·심플렉스·아임웹 등), `4.4.9`·`p2`, '1인' 검색 → 없음. `src/data/php-kr-2026-12.json` 에도 대역 열 없음.
- `astro preview` 로 1280px·390px 스크린샷 확인. 모바일에서 넓은 표는 표 안에서 가로 스크롤, 업그레이드 표는 카드형으로 바뀜.
