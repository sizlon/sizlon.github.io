/*
 * 사이트 설정 — 내비, 서비스 목록, 연락 채널, 폼 엔드포인트. 카피는 content.ts.
 * 2026-09-05 개편 v3 → 2026-09-11 v4(~/Projects/docs/plans/sizlon-site-restructure-plan-v4.md):
 * "심사받는 쪽의 사전 점검" 프레임. 서비스는 요구사항 반영 사전 검토·입찰 서류 검증(미리보아,
 * 제품 사이트로 링크)·데이터 피드·검색 품질 진단. 크롤러는 도구 문장 한 줄.
 */
// 환경별 호스트 재매핑 — miriboa-site와 동일 장치(그쪽 site.ts 주석 참조).
const DEV_HOSTS: Array<[string, string]> = [
  ['https://svc.sizlon.io', 'https://svc.localhost'],
];
const STAGING_HOSTS: Array<[string, string]> = [
  ['https://svc.sizlon.io', 'https://stg-svc.sizlon.io'],
];

function devRemap<T extends Record<string, string>>(config: T): T {
  const hostMap = import.meta.env.DEV
    ? DEV_HOSTS
    : (typeof process !== 'undefined' && process.env.SITE_TARGET === 'staging')
      ? STAGING_HOSTS
      : null;
  if (!hostMap) return config;
  const remapped = { ...config } as Record<string, string>;
  for (const [key, value] of Object.entries(remapped)) {
    for (const [prodHost, mappedHost] of hostMap) {
      if (value.startsWith(prodHost)) remapped[key] = mappedHost + value.slice(prodHost.length);
    }
  }
  return remapped as T;
}

export const site = devRemap({
  name: 'Sizlon',
  tagline: 'Measured, not claimed.',
  contactEmail: 'hello@sizlon.io',
  // 전화는 영업 채널이다(2026-09-05, v3 §3.7 — 07-29 "표기 의무용" 규칙 철회).
  // 평일 09–18 응대, 히어로·/contact 최상단, tel: 링크·JSON-LD telephone 허용.
  contactPhone: '02-702-5795',
  contactPhoneIntl: '+82-2-702-5795',
  // Upwork 프로필. /en/ 의 메인 버튼(2026-12-01). 비어 있으면 이메일 버튼으로 대신한다.
  upworkUrl: 'https://www.upwork.com/freelancers/~0195130fe220d70625',
  // 문의 폼 엔드포인트 — sizlon-platform site-backend `/api/contact`.
  contactFormEndpoint: 'https://svc.sizlon.io/api/contact',
  // Cloudflare Turnstile site key (public). 운영 키는 sizlon.io 도메인에만 묶여 있어 localhost 에선 위젯이 막힌다 —
  // 개발 서버(astro dev, import.meta.env.DEV)만 Cloudflare 공식 테스트 키(항상 통과)를 쓴다. 운영·스테이징 빌드는 운영 키.
  // 테스트 키가 내는 토큰은 백엔드의 테스트 시크릿(하네스)만 받는다 — 운영 백엔드에선 통과 못 함.
  turnstileSiteKey: import.meta.env.DEV ? '1x00000000000000000000AA' : '0x4AAAAAADzkjelT6SU8nIio',
  miriboaUrl: 'https://miriboa.sizlon.io/',
});

// 내부 경로는 항상 `/…/` (astro.config trailingSlash 'always', 슬래시 없으면 GitHub Pages 가 301).
// 전역 내비 — 서비스 셋이 먼저, 근거(공개 작업)·회사·문의 순. 라벨은 content[lang].nav.
// v4 헤더(2026-09-11 오너 결정): 링크 6 = 서비스 넷(심사 앞 둘 먼저) + 실측 노트(10-07 '블로그') + 회사. '문의'는 링크가
// 아니라 오른쪽 전화 자리의 버튼(Nav.astro utility, 문의 · 02-…)으로 합쳤다 — 그래서 검색 진단이 들어간다.
// 라벨은 content.navShort(헤더 전용 짧은 말), 없으면 nav. 7항목이면 821~900px 에서 줄바꿈(09-07 실측).
// '만든 것들'·엔진·대표 소개는 근거 페이지라 헤더에 안 둔다(푸터·홈·서비스 페이지에서 간다).
export const nav = [
  // v5(2026-09-14, 헤더 A안): 요구사항 반영 검토·미리보아 관문은 요구사항 대조 엔진 허브 아래로. 두 페이지에서도 이 항목이 현재 위치로 표시된다.
  // 09-29: 검색 진단을 맨 앞으로, 엔진 허브는 셋째로.
  // 12-07 오너(포지셔닝 전환): 구버전 PHP 를 맨 앞, 데이터 피드 둘째, 검색 진단 셋째. 엔진 허브는 헤더에서 뺌(푸터 '만든 것들'·/services/rtm·miriboa 크럼에서 간다).
  { href: '/services/php/', key: 'php' },
  { href: '/services/data/', key: 'data' },
  { href: '/services/search/', key: 'search' },
  // 12-10 오너: AI 검색·사내 문서 검색(RAG) — 한국어 검색 개선의 확장. 헤더 링크 6개(821~900px 줄바꿈 실측 필요).
  { href: '/services/ai-search/', key: 'aisearch' },
  // 12-18: AI 업무 자동화 — 헤더 링크 7개(821~960px 줄바꿈 여부는 빌드 화면에서 확인, Nav.astro 간격 참고).
  { href: '/services/ai-automation/', key: 'automation' },
  { href: '/notes/', key: 'notes' },
  { href: '/about/', key: 'about' },
] as const;

// 순서가 푸터 서비스 열 순서. 미리보아는 제품 사이트가 본체(topic 'pilot' 은 백엔드 TOPIC_LABELS 기존 키).
export const servicePages = [
  // 12-07: PHP 유지보수를 맨 앞으로, 감리·미리보아는 뒤로. topic 'php' 는 12-07 백엔드 TOPIC_LABELS 에 추가(전에는 'other').
  { href: '/services/php/', key: 'php', topic: 'php' },
  { href: '/services/data/', key: 'data', topic: 'datafeed' },
  { href: '/services/search/', key: 'search', topic: 'search' },
  // topic 'search' — 백엔드 TOPIC_LABELS 에 'aisearch' 가 생기면 바꾼다(content.ko.contact.topicAliases).
  { href: '/services/ai-search/', key: 'aisearch', topic: 'search' },
  // 12-18: topic 'other' — 백엔드 TOPIC_LABELS 에 'automation' 이 생기면 바꾼다(content.ko.contact.topicAliases).
  { href: '/services/ai-automation/', key: 'automation', topic: 'other' },
  // 12-13 오너: 요구사항 반영 검토·미리보아는 주력이 아니다 — 푸터 서비스 열에서 뺌(footer: false). 페이지·URL·문의 topic은 그대로.
  { href: '/services/rtm/', key: 'rtm', topic: 'rtm', footer: false },
  { href: '/services/miriboa/', key: 'miriboa', topic: 'pilot', footer: false },
] as const;

export const legalLinks = [
  { href: '/legal/terms/', key: 'Terms' },
  { href: '/legal/privacy/', key: 'Privacy' },
  { href: '/legal/licenses/', key: 'Licenses' },
] as const;

// JSON-LD @id — 회사 노드(Base.astro)와 대표 노드(/founder)가 페이지를 넘어 같은 개체로 묶이는 열쇠.
/** 공유 카드 이미지 경로(Base 의 og:image, 블로그 글 JSON-LD image 가 같이 쓴다). 문구가 바뀌면 파일명을 새로(AGENTS.md). */
export const OG_IMAGE_PATH = '/og-v14.png';   // 12-18 맨 아래 줄 '한국어 검색'→'사이트 검색'(v13은 롤백용으로 남김)
export const ORG_ID = 'https://sizlon.io/#org';
export const FOUNDER_ID = 'https://sizlon.io/founder/#person';
