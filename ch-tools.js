const measurements = [
  ['QA APK 크기', '210.24', '189.50', '−20.74 MiB'],
  ['캠페인 종료 후 홈 PSS', '495.0', '468.7', '−26.3 MiB'],
  ['주간 모드 종료 후 홈 PSS', '497.7', '477.2', '−20.5 MiB']
];
const radarSteps = [
  ['신작 후보 수집', '한국·미국 앱 스토어의 공개 정보'],
  ['Android 자동 플레이', 'Laya가 화면을 읽고 탭·드래그 선택'],
  ['역기획 리포트 생성', '화면과 입력 기록으로 플레이 분석'],
  ['검토 대기열 등록', '분석 근거를 갖춘 리포트를 검토 대상으로 등록']
];
const radarConsole = 'media/tool-cases/game-radar-dashboard.png';
const radarReport = 'media/tool-cases/game-radar-coin-bounce-report.png';

const radarDetailBody = `
  <section class="radar-flow" aria-labelledby="radar-flow-title">
    <header><h3 id="radar-flow-title">작동 방식</h3><button type="button" data-radar-replay>다시 재생</button></header>
    <ol>${radarSteps.map(([name, description], index) => `<li style="--step:${index}"><b>${name}</b><span>${description}</span></li>`).join('')}</ol>
  </section>
  <div class="radar-case">
    <div class="radar-summary">
      <section>
        <h4>왜 만들었나</h4>
        <ul>
          <li>신작 탐색·설치·초반 플레이 정리의 반복 작업 자동화</li>
          <li>직접 확인하기 전 검토할 개발 참고 후보 빠르게 압축</li>
        </ul>
      </section>
      <section>
        <h4>무엇을 기록하나</h4>
        <ul>
          <li>Android 에뮬레이터에서 입력 직전 화면과 실행 동작 기록</li>
          <li>핵심 루프, 스테이지 변화, 광고·오퍼 등장 시점을 리포트로 정리</li>
        </ul>
      </section>
      <section>
        <h4>활용 및 기대 효과</h4>
        <ul>
          <li>한국·미국 스토어 공개 정보를 기반으로 신작 출시 동향과 개발 참고 후보를 자동으로 확인</li>
          <li>수집한 메커닉과 플레이 흐름을 역기획해 신규 게임 개발에 빠르게 착수</li>
          <li>향후 Agent-Executable GDD, PipelineTemplate, Spriteleaf 등을 연계해 AI 기반 제작 생산성을 크게 높일 수 있을 것으로 기대</li>
        </ul>
      </section>
    </div>
    <div class="radar-evidence">
      <figure>
        <button type="button" class="image-open" data-zoom="${radarConsole}" data-title="Game Radar 콘솔" aria-label="Game Radar 콘솔 확대"><img src="${radarConsole}" width="1200" height="750" alt="수집한 신작 목록과 Android 플레이 분석 요청 버튼이 표시된 Game Radar 콘솔"></button>
        <figcaption><b>Game Radar 콘솔</b><span>12월 5일 신작 후보 90개</span></figcaption>
      </figure>
      <figure>
        <button type="button" class="image-open" data-zoom="${radarReport}" data-title="Coin Bounce 역기획 리포트" aria-label="Coin Bounce 리포트 스크린샷 확대"><img src="${radarReport}" width="1200" height="750" alt="Coin Bounce 리포트 요약. 레벨 1–5 완료와 6레벨 첫 진입이 기록되어 있다."></button>
        <figcaption><b>Coin Bounce 역기획 리포트</b><span>레벨 1–5 완료 · 6레벨 진입</span></figcaption>
      </figure>
      <div class="evidence-links"><a data-report="coin-bounce" href="reports/coin-bounce.html">Coin Bounce 리포트 열기</a><a data-report="jelly-busters" href="reports/jelly-busters/report.html">Jelly Busters 리포트 열기</a></div>
    </div>
  </div>`;

/* Shared 7-process flow source for both Summary (C1) and AI 게임 제작 도구 (C4). */
window.studioToolProcessFlow = [
  {
    key: 'radar',
    name: 'Game Radar',
    role: '신작 분석',
    href: '#c4/radar',
    skill: 'Game Radar · Android 자동 플레이',
    title: '신작 감지부터 Android 플레이 리포트까지',
    summaryDetail: `
   <button class="radar-thumb" data-zoom="${radarConsole}" data-title="Game Radar 신작 분석 화면" aria-label="신작 분석 화면 확대"><img src="${radarConsole}" alt="수집한 신작과 게임별 플레이 기록"></button>
   <dl class="branch-list"><div><dt>수집</dt><dd>한국·미국 스토어 신작</dd></div><div><dt>분석</dt><dd>Android 플레이 리포트</dd></div></dl>`,
    detailBody: radarDetailBody
  },
  {
    key: 'gdd',
    name: 'GDD Workshop',
    role: '게임 기획',
    href: '#c4/gdd',
    skill: 'game-design-workshop',
    title: '규칙과 완료 조건을 정리하는 게임 기획',
    summaryDetail: `
   <strong>AI Skill</strong><code>game-design-workshop</code>
   <dl class="branch-list"><div><dt>설계</dt><dd>조작 방식·승패 조건</dd></div><div><dt>검수</dt><dd>첫 플레이 검증 항목 선정</dd></div></dl>`,
    bullets: [
      '<strong>입력 자료</strong><br>사용자 아이디어와 기존 GDD·README·프로젝트 규칙을 읽고, 프로토타입·플레이테스트 기록이 있으면 함께 참조',
      '<strong>시장·플랫폼 리서치</strong><br>직접·인접 경쟁작과 타깃 플랫폼 관행을 출처·날짜와 함께 조사해 설계 판단에 반영',
      '<strong>기획 단계와 핵심 질문</strong><br>현재 기획 단계를 파악하고 가장 영향이 큰 미결정 사항부터 하나씩 질문',
      '<strong>경험–규칙 점검</strong><br>목표 경험 → 기대 행동 → 규칙·피드백 → 관찰할 플레이 신호로 연결하고, 코어 루프·보상·실패 간 모순을 교차 확인',
      '<strong>MVP 검증 범위</strong><br>가장 위험한 가설을 검증할 최소 플레이 범위를 정하고 성공·실패 조건을 명시',
      '<strong>문서 갱신·인계</strong><br>결정 사항·가설·미결정 항목을 GDD에 반영하고, 규칙과 검증 기준을 다음 AE-GDD 단계에 전달',
      '<strong>게임 기획 참고 자료</strong><br><a href="https://wikidocs.net/book/20203" target="_blank" rel="noopener">AI 시대, 게임 기획이 더 중요해졌다 ↗</a><br>(게임 기획·프로토타이핑)<br><a href="https://wikidocs.net/book/20102" target="_blank" rel="noopener">Codex =&gt; AI Game Developer =&gt; Unity ↗</a><br>(Unity 개발 워크플로)'
    ]
  },
  {
    key: 'ae-gdd',
    name: 'AE-GDD',
    role: '시제품 제작',
    href: '#c4/ae-gdd',
    skill: 'Agent-Executable GDD',
    title: '하루 안에 첫 판을 검증하는 HTML5 시제품',
    summaryDetail: `
   <div class="document-flow"><strong>기획 문서셋</strong><div><span>조작 규칙</span><span>승패 조건</span><span>검수 순서</span></div><b>HTML5 시제품</b></div>
   <dl class="branch-list"><div><dt>검증</dt><dd>첫 판 조작감 · 실패 후 재시도</dd></div></dl>`,
    bullets: [
      '조작 규칙·승패 조건·검수 순서가 담긴 기획 문서셋으로 HTML5 시제품 생성',
      '하루 안에 첫 판을 직접 실행해 조작감과 실패·재시도 흐름을 검증',
      '플레이 가능성을 확인한 뒤 Unity 본개발 착수 여부를 빠르게 결정'
    ]
  },
  {
    key: 'pipeline-template',
    name: 'Pipeline Template',
    role: 'Unity 본개발',
    href: '#c4/pipeline-template',
    skill: 'PipelineTemplate',
    title: '공통 기반을 재사용하는 Unity 프로젝트 착수',
    summaryDetail: `
   <dl class="branch-list"><div><dt>씬</dt><dd>프로젝트 시작 구조</dd></div><div><dt>UI</dt><dd>생성과 해제</dd></div><div><dt>Addressables</dt><dd>에셋 로딩</dd></div><div><dt>본개발</dt><dd>공통 설정 재사용 · 게임별 규칙 구현</dd></div></dl>`,
    bullets: [
      '프로젝트 시작 씬 구성과 기본 구조를 템플릿으로 즉시 세팅',
      'UI 생성·해제 수명 관리와 Addressables 에셋 로딩 설정을 재사용',
      '반복 설정을 줄이고 게임별 고유 규칙과 콘텐츠 구현에 집중'
    ]
  },
  {
    key: 'gad',
    name: 'GAD',
    role: '게임 에셋 제작',
    href: '#c4/gad',
    skill: 'game-asset-pipeline',
    title: '기준 원화에서 엔진용 스프라이트 시트까지',
    summaryDetail: `
   <code>game-asset-pipeline</code>
   <dl class="branch-list"><div><dt>제작</dt><dd>기준 원화 기반 방향별 포즈·동작</dd></div><div><dt>출력</dt><dd>엔진용 스프라이트 시트</dd></div></dl>`,
    bullets: [
      '<strong>입력·제작 계획</strong><br>에셋 용도와 신규·변형·모션 구분을 정하고, 승인된 기준 원화와 방향·프레임 수·타깃 엔진 규격을 확정',
      '<strong>기준 원화와 대표 포즈</strong><br>정체성·화풍·캔버스 규격·피벗을 고정한 뒤 대표 포즈 1장을 먼저 생성해 사람이 직접 검수·승인',
      '<strong>후속 프레임 제작과 승인</strong><br>실루엣·색상·공통 바운드를 유지하며 나머지 프레임을 순차 생성하고, 승인된 결과만 시트·패키지로 조립',
      '<strong>출력과 엔진 검수</strong><br>타깃에 맞춰 투명 PNG·스프라이트 시트·패키지를 출력하고, 알파·잘림 없음·공통 캔버스·피벗과 Unity 임포트 규격을 검증'
    ]
  },
  {
    key: 'other-skills',
    name: 'Other Skills',
    role: '밸런스·BM·QA',
    href: '#c4/other-skills',
    skill: 'stage-creator · game-balance-designer · game-bm-designer · game-qa-playtester',
    title: '시드 기반 밸런스·BM 설계와 QA 검증',
    summaryDetail: `
   <dl class="branch-list"><div><dt>밸런스</dt><dd>시드별 난이도 비교</dd></div><div><dt>BM</dt><dd>성장 비용과 광고 보상 조정</dd></div><div><dt>QA</dt><dd>결함 재현 및 수정 빌드 검증</dd></div></dl>`,
    bullets: [
      '밸런스: 시드별 난이도와 스테이지 진행 곡선을 비교·조정',
      'BM: 성장 비용과 보상형 광고·오퍼 노출 시점을 대조 설계',
      'QA: 플레이 결함을 재현하고 수정 빌드에서 정상 동작을 재검증'
    ]
  },
  {
    key: 'release',
    name: 'Release',
    role: 'Google Play 출시',
    href: '#c4/release',
    skill: 'google-play-release',
    title: '서명 AAB 검증과 Google Play 테스트 트랙 제출',
    summaryDetail: `
   <strong>서명 AAB → 테스트 트랙</strong><code>google-play-release</code>
   <dl class="branch-list"><div><dt>검증</dt><dd>테스트 트랙 빌드 확인</dd></div><div><dt>제출</dt><dd>검증 완료 버전 심사 요청</dd></div></dl>`,
    bullets: [
      '서명된 AAB 빌드를 생성해 Google Play 테스트 트랙에 업로드',
      '테스트 트랙 빌드에서 설치·실행과 출시 요건을 최종 점검',
      '검증이 완료된 버전을 Google Play 스토어 심사에 제출'
    ]
  }
];

window.renderStudioToolProcessFlow = function({ ariaLabel = '제작 과정', dialogLinks = false } = {}) {
  const linkAttrs = dialogLinks ? ' aria-haspopup="dialog"' : '';
  const linkIcon = dialogLinks
    ? '<span class="tool-link-plus" aria-hidden="true"><svg viewBox="0 0 12 12" width="10" height="10" focusable="false"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg></span>'
    : '';
  return `<nav class="cover-route" aria-label="${ariaLabel}"><ol class="tool-map">${window.studioToolProcessFlow.map(({ key, name, role, href, summaryDetail }) =>
    `<li><a href="${href}" data-tool-process="${key}"${linkAttrs}><b>${name}</b>${linkIcon}</a><div class="tool-branch"><h3>${role}</h3>${summaryDetail}</div></li>`
  ).join('')}</ol></nav>`;
};

const gddFlowSteps = [
  ['자료 확인', '아이디어·기존 GDD'],
  ['핵심 질문', '미결정 사항'],
  ['규칙 설계', '경험·행동·규칙'],
  ['MVP 검증 설계', '성공·실패 기준'],
  ['GDD 갱신', '결정·가설 기록']
];
const gddFlowDiagram = `
    <section class="gdd-flow-diagram" aria-label="GDD Workshop 기획·검증 설계 흐름">
      <header class="gdd-flow-head">
        <h4>기획·검증 설계 흐름</h4>
        <p>규칙을 세우고 MVP에서 확인할 기준을 정합니다.</p>
      </header>
      <ol class="gdd-flow-steps">${gddFlowSteps.map(([title, note]) => `<li><b>${title}</b><span>${note}</span></li>`).join('')}</ol>
    </section>`;

const aeGddExampleUrl = 'https://jhoon8903.github.io/portfolio/popcorn-lab/';
const aeGddTemplateDocs = [
  ['00-README.md', '시작 방법과 문서 우선순위', '읽는 순서, 충돌 시 권위 우선순위, 모델 중립 시작 프롬프트, 제출 구성, [OPEN] 미결정 목록'],
  ['01-GameDesign.md', '재미 의도 · UX 기준', '재미 가설·관찰 단서, Core Loop, 역할 판타지, 역전 의도, FTUE, 레이아웃·팔레트, 범위·벤치마크'],
  ['02-GameSystem.md', '규칙·수치 단일 기준', '단일 권위 문서. 결정성 PRNG·스키마·종료 분기(P0), 좌표·충돌 상수, 상성·스탯·공식과 검산, 순수 규칙 API'],
  ['03-Balance.md', '튜닝 · 허용 범위 기준', '핵심 체감 합격선(Pass/Fail 밴드)과 분포 기록 지표 분리, 튜닝 이력, 1회 1레버 조정 절차'],
  ['04-Architecture.md', '모델 중립 구현 지시', '고정 스택 1개와 기각 사유, 폴더·모듈 소유 계약, 1~5단계 구현·완료 판정, UI 카피·이벤트 스키마'],
  ['05-AssetPipeline.md', '에셋 규격 · 검증 계약', '벤더 중립 생성·폴백 계약, 셀·앵커·프레임 규격, assets:verify(fail=0) 게이트, 텍스처·애니·오디오 키'],
  ['06-Validation.md', '실제 검증 결과 기록', '검증 층 구분, 기능 체크리스트 실측 상태, 동일 시드 재실행에서 비교할 기준 결과, 배치 시뮬 실측 결과'],
  ['07-ImplementationNotes.md', '선택 구현 메모 (비권위)', '규칙에 영향 없는 구현 해석·최적화 메모, 현행 상태 요약, 후속 개선 백로그를 선택 기록'],
  ['Assets/README.md', '시각 레퍼런스 인덱스', 'docs/Assets/ 이미지 목록, UI 참조 순서(Figma MCP → PNG → 문서), 파일별 용도와 구속력(필수 준수/스타일 참고)']
];
const aeGddExampleBanner = `
    <div class="ae-gdd-example" aria-label="AE-GDD 완성 예시">
      <span class="ae-gdd-example-badge">완성 예시</span>
      <a class="ae-gdd-example-link" data-build-url="${aeGddExampleUrl}" data-build-title="Popcorn Lab · WebGL 플레이" data-orientation="portrait" href="${aeGddExampleUrl}">Popcorn Lab · WebGL 플레이 ▷</a>
    </div>`;
const aeGddDocsSection = `
    <section class="ae-gdd-docs" aria-labelledby="ae-gdd-docs-title">
      <header class="ae-gdd-docs-head">
        <h4 id="ae-gdd-docs-title">AE-GDD 기본 템플릿 문서 9종</h4>
        <p class="ae-gdd-process">문서 작성 → 빌드·검증 → 결과를 문서에 반영</p>
      </header>
      <dl class="ae-gdd-doc-grid">${aeGddTemplateDocs.map(([file, role, desc]) => `
        <div class="ae-gdd-doc-item">
          <dt><code>${file}</code></dt>
          <dd><strong>${role}</strong><span>${desc}</span></dd>
        </div>`).join('')}
      </dl>
    </section>`;

const pipelineAiDocs = [
  ['AGENT.md', '작업별 가이드 목록과 공통 코드·게임 코드의 배치 기준'],
  ['Architecture.md', '계층 구조, VContainer DI·앱/씬 수명 주기, 중앙 Tick 규칙'],
  ['Coding Convention.md', 'C# 네이밍·중괄호·명시적 타입·루프 스타일과 UniTask 비동기 규칙'],
  ['MonoBehaviour.md', '소유자 주도 Initialize/Release, 인스펙터 참조 연결과 Tick 구독'],
  ['SOLID.md', '클래스 책임 분리, 기능 확장, 인터페이스와 의존성 설계 기준'],
  ['UI Navigation.md', '화면 교체, 팝업 스택 관리와 뒤로 가기·입력 제어'],
  ['UI Lifecycle.md', 'Initialize → Show → Hide → Dispose 순서와 이벤트 구독·해제 기준'],
  ['UI Composition.md', 'uGUI MVP 모델·뷰·프레젠터 구성과 공용 UI 컴포넌트·전환 프리셋']
];
const pipelineAiDocsSection = `
    <section class="pipeline-ai-docs" aria-labelledby="pipeline-ai-docs-title">
      <header class="pipeline-ai-docs-head">
        <h4 id="pipeline-ai-docs-title">에디터에서 연결되는 AI 문서</h4>
        <p class="pipeline-ai-docs-intro">Unity 에디터가 템플릿 스크립트를 로드할 때 프로젝트 루트에 <code>AGENTS.md</code>가 없으면 생성합니다. AI는 이 파일이 가리키는 <code>Assets/AI Documents/AGENT.md</code>에서 작업에 맞는 가이드를 찾습니다.</p>
      </header>
      <dl class="pipeline-ai-doc-grid">${pipelineAiDocs.map(([file, desc]) => `
        <div class="pipeline-ai-doc-item">
          <dt><code>${file}</code></dt>
          <dd>${desc}</dd>
        </div>`).join('')}
      </dl>
    </section>`;

const gadFlowSteps = [
  ['입력·원화 확정', '용도·기준 원화·규격'],
  ['기준 잠금', '화풍·크기·피벗'],
  ['대표 1장 승인', '사람 검수 후 반영'],
  ['배치·조립', '일관 생성·승인본 조립'],
  ['출력·QA', '알파·피벗·엔진 검증']
];
const gadFlowDiagram = `
    <section class="gdd-flow-diagram" aria-label="GAD 에셋 제작·검수 흐름">
      <header class="gdd-flow-head">
        <h4>에셋 제작·검수 흐름</h4>
        <p>기준 원화를 고정하고 승인된 결과만 엔진용으로 조립합니다.</p>
      </header>
      <ol class="gdd-flow-steps">${gadFlowSteps.map(([title, note]) => `<li><b>${title}</b><span>${note}</span></li>`).join('')}</ol>
    </section>`;

const gadExampleImage = 'media/tool-cases/spriteleaf-16-direction.png';
const gadExampleSection = `
    <section class="gad-example" aria-labelledby="gad-example-title">
      <div class="gad-example-copy">
        <header class="gad-example-head">
          <h4 id="gad-example-title">Spriteleaf · 16방향 출력 예시</h4>
        </header>
        <p class="gad-example-note">Spriteleaf에서 내보낸 불꽃 캐릭터 시트입니다. 방향이 달라져도 같은 셀 크기와 발 피벗을 사용합니다.</p>
      </div>
      <figure class="gad-example-figure">
        <button type="button" class="image-open" data-zoom="${gadExampleImage}" data-title="Spriteleaf · 16방향 출력 예시" aria-label="Spriteleaf 16방향 출력 예시 확대"><img src="${gadExampleImage}" width="1536" height="1536" alt="불꽃 캐릭터의 16방향 포즈를 4×4 격자로 정렬한 Spriteleaf 출력 시트 예시"></button>
        <figcaption>4×4 방향 시트 · 공통 발 피벗으로 정렬</figcaption>
      </figure>
    </section>`;

const otherSkillsFlowSteps = [
  ['기획 기준 확인', 'GDD·현재 데이터·수용 기준'],
  ['스테이지·수치·BM 조정', '필요한 스킬만 선택 적용'],
  ['빌드 QA 검증', '실행 재현·로그·회귀 확인'],
  ['발견 사항 반영', '영향 범위만 재조정·재검증']
];
const otherSkillsFlowDiagram = `
    <section class="gdd-flow-diagram other-skills-flow" aria-label="Other Skills 협업 흐름 예시">
      <header class="gdd-flow-head">
        <h4>협업 흐름 예시</h4>
        <p>검증할 문제에 맞춰 필요한 스킬을 연결합니다.</p>
      </header>
      <ol class="gdd-flow-steps other-skills-flow-steps">${otherSkillsFlowSteps.map(([title, note]) => `<li><b>${title}</b><span>${note}</span></li>`).join('')}</ol>
    </section>`;

const otherSkillsCards = [
  {
    title: '스테이지 제작',
    skill: 'stage-creator',
    rows: [
      ['입력', '기존 GDD, 실제 스테이지 로딩 스키마·성장 비용 데이터, 시드 테스트 조건'],
      ['작업', '기준 스테이지부터 시드별로 반복 실행하고, 조정에 쓰지 않은 시드로 최종 난이도를 검증'],
      ['결과', '작성된 웨이브·스테이지 데이터와 실행 횟수·강화 비용·실패 구간을 담은 측정 기록']
    ]
  },
  {
    title: '전투·성장 밸런스',
    skill: 'game-balance-designer',
    rows: [
      ['입력', '현재 적용된 전투·성장·보상 데이터와 클리어·실패·재화 분포'],
      ['작업', '평균과 분포의 양끝을 비교해 편성 선택, 실패 구간, 강화 비용을 점검'],
      ['결과', '변수별 조정안과 검증 기준(승인 시 적용 데이터와 전후 비교 결과)']
    ]
  },
  {
    title: '수익화 설계',
    skill: 'game-bm-designer',
    rows: [
      ['입력', '현재 재화 구조·카탈로그, 제품 단계와 플랫폼·운영 제약'],
      ['작업', '플레이어 가치와 무료 경험 영향을 기준으로 상품·가격·광고 보상 시점과 기회비용을 검토'],
      ['결과', '오퍼·가격·보상 타이밍 가설과 무료 플레이 영향을 포함한 실험·측정 지표']
    ]
  },
  {
    title: '빌드 검증',
    skill: 'game-qa-playtester',
    rows: [
      ['입력', '대상 빌드·버전, 기기·테스트 세이브 상태와 수용 기준'],
      ['검증', '실제 빌드에서 플레이·보상·저장 흐름을 확인하고, 수정 뒤 같은 조건으로 다시 실행'],
      ['결과', '최소 재현 경로·로그 기반 발견사항과 항목별 회귀 판정(PASS/FAIL/BLOCKED)']
    ]
  }
];
const otherSkillsCardsSection = `
    <section class="other-skills-section" aria-labelledby="other-skills-cards-title">
      <header class="other-skills-section-head">
        <h4 id="other-skills-cards-title">역할별 AI 스킬 4종</h4>
      </header>
      <div class="other-skills-grid">${otherSkillsCards.map(({ title, skill, rows }) => `
        <article class="other-skill-card">
          <header class="other-skill-card-head">
            <h5>${title}</h5>
            <code>${skill}</code>
          </header>
          <dl class="other-skill-meta">${rows.map(([label, text]) => `
            <div class="other-skill-row">
              <dt>${label}</dt>
              <dd>${text}</dd>
            </div>`).join('')}
          </dl>
        </article>`).join('')}
      </div>
    </section>`;

function renderToolProcessDetail(step, index, { hidden = false } = {}) {
  const num = String(index + 1).padStart(2, '0');
  if (step.detailBody) {
    return `<article class="tool-detail-panel tool-detail-panel--radar" data-tool-detail="${step.key}"${hidden ? ' hidden' : ''}>${step.detailBody}</article>`;
  }
  const isOtherSkillsScreen = step.key === 'other-skills';
  const diagram = step.key === 'gdd' ? gddFlowDiagram : step.key === 'gad' ? gadFlowDiagram : isOtherSkillsScreen ? otherSkillsFlowDiagram : '';
  const aeExample = step.key === 'ae-gdd' ? aeGddExampleBanner : '';
  const aeDocs = step.key === 'ae-gdd' ? aeGddDocsSection : '';
  const pipelineDocs = step.key === 'pipeline-template' ? pipelineAiDocsSection : '';
  const gadExample = step.key === 'gad' ? gadExampleSection : '';
  const bodyContent = isOtherSkillsScreen
    ? otherSkillsCardsSection
    : `<ul class="tool-detail-bullets">${step.bullets.map(item => `<li>${item}</li>`).join('')}</ul>`;
  return `<article class="tool-detail-panel tool-detail-panel--stage" data-tool-detail="${step.key}"${hidden ? ' hidden' : ''}>
    <header class="tool-detail-head">
      <p class="tool-detail-meta"><span>${num}</span> · ${step.role} · <code>${step.skill}</code></p>
      <h3>${step.name} — ${step.title}</h3>
    </header>${diagram}${aeExample}
    ${bodyContent}${aeDocs}${pipelineDocs}${gadExample}
  </article>`;
}

window.getStudioToolProcessDetail = function(key) {
  const index = window.studioToolProcessFlow.findIndex(step => step.key === key);
  if (index < 0) return null;
  const step = window.studioToolProcessFlow[index];
  return {
    key: step.key,
    dialogTitle: `${step.name} · ${step.role}`,
    kind: step.key === 'radar' ? 'tool-radar' : 'tool-detail',
    body: renderToolProcessDetail(step, index, { hidden: false })
  };
};

const toolFlowOverviewBody = `<div class="c4-flow"><p class="c4-flow-hint">단계 이름을 눌러 상세 설명을 보세요.</p>${window.renderStudioToolProcessFlow({ ariaLabel: '제작 과정', dialogLinks: true })}</div>`;
window.studioTools = [
  {
    key:'radar',
    label:'제작 도구 흐름',
    title:'신작 분석부터 출시까지, 7단계 AI 게임 제작 흐름',
    body: toolFlowOverviewBody,
    printStages: [
      {key:'tools-overview',label:'제작 도구 흐름',title:'신작 분석부터 출시까지, 7단계 AI 게임 제작 흐름',body:toolFlowOverviewBody},
      ...window.studioToolProcessFlow.map((step,index)=>({
        key:step.key, label:step.name, title:step.title,
        body:renderToolProcessDetail(step,index)
      }))
    ]
  }
];

function researchFilm(file, poster, title, caption) {
  return `<figure class="research-film"><video controls muted loop playsinline preload="none" poster="media/research/${poster}.jpg" src="media/research/${file}.mp4" aria-label="${title}"></video><figcaption>${caption}</figcaption></figure>`;
}
const researchTopics = [
  { key:'dots', label:'DOTS/ECS', projects:[
    ['Huge Battle Sim', 'huge-battle-sim-battle.webp', '두 진영의 병력이 맞붙는 Huge Battle Sim 전투'],
    ['Neon Reflector', 'neon-reflector-combat.png', '실드와 적 탄막이 펼쳐지는 Neon Reflector 플레이']
  ] },
  { key:'physics', label:'Physics, Rendering', projects:[
    ['Bounce Fit', 'bounce-fit-combat.png', '너구리 마법사가 적 진형을 향해 반사 궤적을 조준하는 Bounce Fit 전투']
  ] },
  { key:'simulation', label:'Simulation', projects:[
    ['Cat Merge Drop', 'cat-merge-drop-smash-combat.png', 'CatMergeDrop_Smash의 1단계 드롭 플레이 화면']
  ] }
];
const researchGallery = `<div class="research-gallery">
  <div class="research-tabs" role="tablist" aria-label="최적화 연구 분야">${researchTopics.map(({ key, label }, index) => `
    <button type="button" role="tab" id="research-tab-${key}" aria-controls="research-panel-${key}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${label}</button>`).join('')}
  </div>
  <div class="research-panels">${researchTopics.map(({ key, label, projects }, index) => `
    <section class="research-panel" role="tabpanel" id="research-panel-${key}" aria-labelledby="research-tab-${key}" aria-label="${label}"${index === 0 ? '' : ' hidden'}>
      ${projects.map(([title, file, alt]) => `<article class="research-project">
        <h3>${title}</h3>
        <button type="button" class="image-open" data-zoom="media/research/${file}" data-title="${title}" aria-label="${title} 스크린샷 확대"><img src="media/research/${file}" alt="${alt}"></button>
      </article>`).join('')}
    </section>`).join('')}
  </div>
</div>`;

function selectResearchTab(tab) {
  const gallery = tab.closest('.research-gallery');
  for (const item of gallery.querySelectorAll('[role="tab"]')) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  }
  for (const panel of gallery.querySelectorAll('[role="tabpanel"]')) {
    panel.hidden = panel.id !== tab.getAttribute('aria-controls');
  }
}

document.addEventListener('click', event => {
  const tab = event.target.closest('.research-tabs [role="tab"]');
  if (tab) selectResearchTab(tab);
});
document.addEventListener('keydown', event => {
  const tab = event.target.closest('.research-tabs [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
  const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
  let index = (tabs.indexOf(tab) + direction + tabs.length) % tabs.length;
  if (event.key === 'Home') index = 0;
  if (event.key === 'End') index = tabs.length - 1;
  selectResearchTab(tabs[index]);
  tabs[index].focus();
});

window.studioResearch = [
  { key:'ecs', label:'최적화 연구', title:'최적화 연구', body:researchGallery },
  { key:'spriteleaf', label:'Spriteleaf', title:'원화에서 16방향 Unity 에셋까지', body:`
    <div class="case-layout spriteleaf-case"><div class="case-copy"><div class="tool-signature"><img src="media/research/spriteleaf-icon.png" alt=""><h3>Spriteleaf · 2D 에셋 작업실 <span class="research-status">개발 중</span></h3></div>
    ${processSteps([
      ['원화 입력','캐릭터 기준 원화를 불러오고 체형 선택'],
      ['방향과 리그 설정','방향별 기준 포즈에 눈·관절 기준점 배치'],
      ['동작 미리보기','시선·표정·대기·전신 동작 확인'],
      ['에셋 출력','공통 발 피벗과 PPU를 적용해 16방향 시트와 Unity 패키지 내보내기']
    ])}</div>
    <div class="rig-demos">${researchFilm('spriteleaf-face','spriteleaf-face-poster','불꽃 캐릭터 얼굴 모션','얼굴 · 시선과 방향별 표정')}${researchFilm('spriteleaf-body-action','spriteleaf-body-poster','불꽃 캐릭터 전신 모션','전신 · 리그에 적용한 액션')}
    <figure class="rig-still"><button class="image-open" data-zoom="media/research/spriteleaf-workbench.png" data-title="Spriteleaf · 새 캐릭터 만들기"><img src="media/research/spriteleaf-workbench.png" alt="Spriteleaf의 체형 선택과 방향별 기준 포즈"></button><figcaption>입력 · 체형과 방향별 기준 포즈</figcaption></figure>
    <figure class="rig-still"><button class="image-open" data-zoom="${gadExampleImage}" data-title="Spriteleaf · 16방향 출력 시트"><img src="${gadExampleImage}" alt="불꽃 캐릭터의 16방향 포즈를 정렬한 출력 시트"></button><figcaption>출력 · 16방향 스프라이트 시트</figcaption></figure></div></div>` },
  { key:'memory', label:'Memory Optimizer', title:'Memory Optimizer의 후보 검토부터 결과 판정까지', body:`
    <div class="case-layout"><div class="case-copy"><h3>Unity Editor 작업 흐름</h3>
    ${processSteps([
      ['후보 검토','중복 에셋·번들과 텍스처 Read/Write 설정을 살피고 변경 후보 선택'],
      ['전후 빌드','검토한 변경을 작업 사본에 적용하고 전후 Android 빌드를 각각 실행'],
      ['기록 수집','Build Layout과 실행 로그에서 번들·APK 크기와 프로세스 메모리(PSS) 기록'],
      ['결과 판정','저장한 JSON·CSV로 비교 보고서를 생성하고 변경의 채택 여부 결정']
    ])}
    <button data-zoom="media/research/memory-optimizer-editor-window.png" data-title="Memory Optimizer · Unity 측정 도구">측정 도구 화면 보기</button></div>
    <figure class="measurements"><h3>적용 사례 · 붕어빵 퍼즐</h3><div class="chart-key"><span>정리 전</span><span>정리 후</span></div>
    ${measurements.map(([name,before,after,delta])=>`<div class="measurement"><div><b>${name}</b><small>${delta}</small></div><div class="measure before"><i></i><span>${before}</span></div><div class="measure after"><i style="width:${100*Number(after)/Number(before)}%"></i><span>${after}</span></div></div>`).join('')}
    <figcaption>공유 오디오와 폰트 정리 전후 · 단위 MiB</figcaption></figure></div>` }
];

document.addEventListener('click', event => {
  const replay = event.target.closest('[data-radar-replay]');
  if (!replay) return;
  for (const animation of replay.closest('.radar-flow').getAnimations({ subtree: true })) {
    if (animation.animationName !== 'radar-stage') continue;
    animation.currentTime = 0;
    animation.play();
  }
});
