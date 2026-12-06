/* Screen content is shared by the scrolling edition and its printable slides. */
const career = [
  ['2022.10 — 2023.02', 'Node.js 부트캠프', [
    '경매 사이트를 주제로 대규모 트래픽 공격 대응 프로젝트 개발',
    '자동 장애 조치(Auto Failover), 오픈소스 DB PostgreSQL, React, Redis 활용',
    '공격 테스트용 애플리케이션 개발'
  ]],
  ['2023.03 — 2023.09', '팀스파르타 외주팀', [
    'Unity 독학',
    '3매치 디펜스 게임 Monster Stars 1인 개발 및 납품'
  ]],
  ['2023.10 — 2023.12', 'Unity 부트캠프', []],
  ['2024.01 — 2025.10', '액션핏', [
    '개발팀장',
    '신규 게임 개발, 개발팀 구성 및 인사 업무, 온보딩, 인턴 프로그램 운영, 국비사업계획서 작성',
    '미출시작을 포함해 게임 MVP 100종 개발',
    'MG 프로젝트 인수인계 후 업데이트 및 콘텐츠 개발',
    '라이브 운영 및 플레이어블 외주 개발'
  ]],
  ['2025.11 — 2026.02', '팀스파르타 (로켓단 게임즈)', [
    'Wiggle Puzzle, DuckOut 클라이언트 개발',
    '교육생 성장 지원',
    '플레이어블 개발'
  ]],
  ['2026.02 — 현재', '1인 개발', [
    '모바일 게임 3종 1인 출시',
    'AI 도구 연구·개발',
    '프리랜서로 플레이어블 제작'
  ]],
  ['2026.11 — 현재', '디벨로캣 멘토링', [
    '포트폴리오 및 이력서 멘토링'
  ]]
];
const gameCards = [
  {name:'붕어빵 퍼즐', key:'bakery', metric:'4일', blurb:'기획부터 심사 제출까지', status:'Google Play 출시', video:'media/games/bakery-current-ko.mp4', poster:'media/games/bakery-current-ko.png'},
  {name:'캡슐냥 디펜스', key:'capsule', metric:'7일', blurb:'밸런스 조정 2일 포함, 출시까지', status:'Google Play 출시', video:'media/games/cats.mp4', poster:'media/games/cats.jpg'},
  {name:'해달스도쿠', key:'otter', metric:'1,000개', blurb:'난이도별 퍼즐 자동 생성', status:'Toss · Google Play 출시', video:'media/games/otter.mp4', poster:'media/games/otter.jpg'}
];
const gameCard = game => `<article class="film-card"><div class="film-frame" style="--media-ratio:${game.key==='capsule'?'216 / 413':'9 / 16'}"><video data-game="${game.key}" muted playsinline loop preload="none" poster="${game.poster}" src="${game.video}" aria-label="${game.name} 플레이 영상"></video><button type="button" class="film-toggle" aria-label="${game.name} 영상 재생"><span aria-hidden="true">▶</span></button></div><div class="film-caption"><small>${game.status}</small><h3><a href="#c3/${game.key}">${game.name}</a></h3><p class="cover-result"><strong>${game.metric}</strong><span>${game.blurb}</span></p></div></article>`;
const studioIntro = {key:'entrance',label:'요약',title:'이정훈의 게임 제작소',body:`<div class="cover-intro"><div class="studio-intro"><div><p class="intro-role">1인 스튜디오 · Unity 게임 개발자</p><h1>이정훈의 게임 제작소</h1></div><div class="cat-ledge" aria-hidden="true"><i></i></div></div><section class="cover-games" aria-labelledby="cover-games-title"><h2 id="cover-games-title">1인 출시 게임 3종</h2><div class="film-wall">${gameCards.map(gameCard).join('')}</div></section><section class="cover-tools" aria-labelledby="cover-tools-title"><h2 id="cover-tools-title">AI 게임 제작 도구</h2>${window.renderStudioToolProcessFlow({ ariaLabel: '제작 과정' })}</section></div>`};
const titleNotes = {
 'com.actionfit.convenisort':['같은 상품을 진열대에 모으는 정리 퍼즐','첫 MVP부터 소프트런칭까지 메인 개발','운영 인계 후 코드 리팩터링·성능 개선','기획자가 난이도를 조정하는 레벨 에디터 제작'],
 'com.actionfit.blockcat':['같은 종류의 고양이를 모으는 블록 퍼즐','소프트런칭 빌드의 기술 수정','운영 인수 후 성능 최적화 및 리팩터링'],
 'com.cat.hole.puzzle.aos':['빠지냥의 첫 플레이를 MVP로 구현','소프트런칭을 준비하는 단계까지 개발'],
 'com.actionfit.catmerge':['재료를 합쳐 주문을 완성하는 머지 퍼즐','첫 MVP부터 소프트런칭까지 메인 개발','성능 최적화 후 운영팀 인계']
};
const list = items => '<ul>'+items.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
const timelineScreen = {key:'experience',label:'전체 경력',title:'전체 경력',body:`<dl class="career-totals"><div><dt>액션핏 출시 참여작</dt><dd><b data-count="23">23</b><span>종</span></dd></div><div><dt>게임 MVP 개발</dt><dd><b data-count="100">100</b><span>종</span></dd><small>미출시작 포함</small></div><div><dt>1인 개발 출시작</dt><dd><b data-count="3">3</b><span>종</span></dd></div></dl><h3 class="career-heading">개발 및 교육 타임라인</h3>
<ol class="timeline" aria-label="개발 및 교육 타임라인, 과거부터 현재까지">
  ${career.map(([date, name, details]) => `<li${date.endsWith('현재') ? ' class="career-current"' : ''}><time>${date}</time><h4>${name}</h4>${details.length ? `<ul>${details.map(detail => `<li>${detail}</li>`).join('')}</ul>` : ''}</li>`).join('')}
</ol>`};
const featuredIds = Object.keys(titleNotes);
const sortedStores = [...featuredIds.map(id=>studioStores.find(s=>s.id===id)), ...studioStores.filter(s=>!featuredIds.includes(s.id))];
function storeCard(g, shotCount = 2, showDetail = true) {
 const images = g.shots.slice(0,shotCount);
 const film = images.map((src,i)=> {
  const control = i===0 ? `<button class="shot-toggle" data-shot-next="${g.id}" aria-label="${g.name} 다음 스크린샷">1 / ${g.shots.length} ›</button>` : '';
  const attr = i===0 ? `data-store-shot="${g.id}"` : `data-store-offset="${i}"`;
  return `<div class="store-film"><img ${attr} src="${src}" alt="${storeShotAlt(g, i)}">${control}</div>`;
 }).join('');
 const detail = !showDetail || g.id === 'com.actionfit.convenisort' ? '' : `<button data-store-detail="${g.id}">작업 보기</button>`;
 return `<article class="store-card"><div class="store-credit"><img src="${g.icon}" alt=""><div><h3>${g.name}</h3><p>${g.role}</p></div></div><div class="store-links"><a href="${g.url}" target="_blank" rel="noopener">Google Play ↗</a>${detail}</div><div class="store-frames">${film}</div></article>`;
}
function storeShotAlt(g, index) {
 return `${g.name} ${g.shotLabel || (g.url ? 'Google Play 스크린샷' : '플레이 화면')} ${index + 1}`;
}
function deckShotCard(g) {
 const control = `<button type="button" class="shot-toggle" data-shot-next="${g.id}" aria-label="${g.name} 다음 스크린샷">1 / ${g.shots.length} ›</button>`;
 return `<div class="store-frames"><div class="store-film"><img data-store-shot="${g.id}" src="${g.shots[0]}" alt="${storeShotAlt(g, 0)}">${control}</div></div>`;
}
function deckMeta(g) {
 const name = String(g.name).replace(/"/g, '&quot;');
 const role = String(g.role).replace(/"/g, '&quot;');
 const link = g.url
  ? `<a href="${g.url}" target="_blank" rel="noopener">Google Play ↗</a>`
  : g.href
   ? `<a href="${g.href}">${g.linkLabel || '게임 소개'}</a>`
   : '';
 return `<div class="store-credit"><img src="${g.icon}" alt=""><div><h3 title="${name}">${g.name}</h3><p title="${role}">${g.role}</p></div></div><div class="store-links">${link}</div>`;
}
const storeGroups = [sortedStores.slice(0,4), sortedStores.slice(4,8), sortedStores.slice(8,12),
 sortedStores.slice(12,16), sortedStores.slice(16,20), sortedStores.slice(20,25)];
const soloDevelopmentStores = [
 {
  name:'붕어빵 퍼즐',
  role:'1인 기획·개발 · Google Play 출시',
  id:'bakery',
  url:'https://play.google.com/store/apps/details?id=com.activeadstudio.bungeoppang',
  shotLabel:'플레이 화면',
  icon:'media/games/bakery-icon.png',
  shots:['media/games/bakery-current-ko.png','media/games/bakery-home-ko.png','media/games/bakery-pack-ko.jpg']
 },
 studioStores.find(s=>s.id==='com.activeadstudio.capsulecatdefense'),
 studioStores.find(s=>s.id==='com.activeadstudio.otterdoku')
].filter(Boolean);
const developmentStores = [...storeGroups.flat(), ...soloDevelopmentStores];
function storeScreen(group, key, label, title, shotCount, showDetail = true) {
 return {key,label,title,body:`<div class="store-gallery" data-count="${group.length}" style="--columns:${group.length}">${group.map(game=>storeCard(game,shotCount,showDetail)).join('')}</div>`};
}
const personalStores = storeScreen(soloDevelopmentStores,'stores-7','1인 개발 게임','1인 개발 게임의 스토어 화면',Infinity,true);
const developmentTitles = {key:'roles',label:'개발 타이틀',title:'게임 개발',
 printStages:storeGroups.map((group,i)=>storeScreen(group,'stores-'+(i+1),'개발 타이틀','게임 개발')),
 body:`
 <div class="development-layout">
  <div class="development-index">
   <ul class="title-grid" aria-label="개발 타이틀">
    ${developmentStores.map((game,i)=>`<li><button type="button" data-title-choice="${i}" aria-pressed="false"><img src="${game.icon}" alt=""><span>${game.name}</span></button></li>`).join('')}
   </ul>
  </div>
  <section class="title-deck" aria-label="개발 타이틀 스토어 화면">
   <div class="title-deck-stack">
    <div class="title-deck-preview" data-deck-preview="-2" aria-hidden="true"><img alt=""></div>
    <div class="title-deck-preview" data-deck-preview="-1" aria-hidden="true"><img alt=""></div>
    <div class="title-deck-preview" data-deck-preview="1" aria-hidden="true"><img alt=""></div>
    <div class="title-deck-preview" data-deck-preview="2" aria-hidden="true"><img alt=""></div>
    <div class="title-deck-front"></div>
   </div>
   <div class="title-deck-meta"></div>
   <div class="title-deck-controls">
    <button type="button" data-deck-step="-1" aria-label="이전 타이틀">‹</button>
    <span class="title-deck-position" aria-hidden="true"></span>
    <button type="button" data-deck-step="1" aria-label="다음 타이틀">›</button>
    <button type="button" class="title-deck-auto" data-deck-auto aria-pressed="false"></button>
   </div>
   <p class="deck-announcement" role="status"></p>
  </section>
 </div>`};
const teamEditorImage = 'media/team/editor-board.jpg';
const teamDeliverySteps = ['온보딩', '플레이어블 제작', '미니게임', 'MVP', '소프트런칭', '라이브'];
const teamResponsibilities = [
 ['개발 프로세스 정립', [
  '부트캠프 출신 신입이 실무를 맡을 수 있도록 교육·관리',
  '디자인·마케팅팀과의 협업 절차 정립'
 ]],
 ['인사 관리 (HR)', ['개발자 채용 면접, 면담 및 교육']],
 ['연구개발 (R&D)', [
  '생산성 향상을 위한 프레임워크 개발 및 콘텐츠 재사용을 위한 모듈화',
  '신규 콘텐츠 연구개발 및 AI 도입 연구',
  '신규 수익화 도구 검토와 적용 테스트'
 ]],
 ['외부 업무', [
  '외부 개발 미팅 및 스타트업 크레딧 신청',
  '국가 지원사업 기술 신청서 작성 및 GSP 기술 지원'
 ]],
 ['멘토링', ['부트캠프 프로젝트 멘토링']],
 ['교육생 관리', [
  '부트캠프 교육생의 한 달 인턴 개발 과정 관리',
  '한 달 개발 주기로 소프트런칭까지 지원'
 ]]
];
const leadership = [
 {key:'team',label:'신규 팀 빌드',title:'개발팀을 꾸리고 회사 성장에 기여',body:`
  <div class="leadership-layout">
   <dl class="lead-results">
    <div><dt>액션핏 팀 빌드 기간</dt><dd><time datetime="2024-06">2024.06</time> – <time datetime="2025-10">2025.10</time></dd></div>
    <div><dt>직원 채용</dt><dd><strong>10</strong>명</dd></div>
    <div><dt>거쳐간 교육생</dt><dd><strong>20</strong>명</dd></div>
   </dl>
   <section class="team-delivery" aria-labelledby="team-delivery-title">
    <h3 id="team-delivery-title">온보딩부터 라이브까지</h3>
    <ol class="team-process">${teamDeliverySteps.map(step=>`<li>${step}</li>`).join('')}</ol>
   </section>
   <div class="team-work">
    <div class="team-responsibilities">
     ${teamResponsibilities.map(([label,items])=>`<section><h3>${label}</h3><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul></section>`).join('')}
    </div>
    <figure class="team-evidence">
     <button type="button" class="image-open" data-zoom="${teamEditorImage}" data-title="편의점 정리왕 · 레벨 에디터" aria-label="레벨 에디터 화면 확대"><img src="${teamEditorImage}" alt="상품 배치와 기믹 로그를 확인하는 편의점 정리왕 레벨 에디터" width="1650" height="1061"></button>
     <figcaption><strong>편의점 정리왕 레벨 에디터</strong><span>기획자가 레벨을 편집하고 직접 플레이 테스트</span></figcaption>
    </figure>
   </div>
  </div>`}
];
function publication(name, file) {
 const revision='?v=20261207-3';
 const pdf=`documents/${file}.pdf${revision}`;
 return `<article class="publication"><a class="publication-cover" data-document="${file}" href="${pdf}" target="_blank" rel="noopener" aria-label="${name} PDF 바로 보기"><img src="media/documents/${file}.jpg${revision}" alt="${name} 첫 페이지"></a><div><h3>${name}</h3><p><a data-document="${file}" href="${pdf}" target="_blank" rel="noopener">PDF 보기 ↗</a><a data-document="${file}" href="${pdf}" download="이정훈_${name}.pdf">다운로드 ↓</a></p></div></article>`;
}
const contactAddresses=`<div class="contact-addresses"><div class="contact-line"><span aria-hidden="true">✉</span><a href="mailto:jhoon8903@gmail.com">jhoon8903@gmail.com</a></div><div class="contact-line"><span aria-hidden="true">☎</span><a href="tel:+821033423408">010-3342-3408</a></div><div class="contact-line"><span aria-hidden="true">⌘</span><a href="https://github.com/jhoon8903">GitHub · jhoon8903 ↗</a></div></div>`;
const contactDocument={key:'contact',label:'연락처',title:'이정훈에게 연락하기',body:contactAddresses};
const contact={...contactDocument,body:`<div class="contact-layout"><div>${contactAddresses}<div class="contact-line"><span aria-hidden="true">▤</span><a href="documents/resume.html" target="_blank" rel="noopener">이력서 본문 읽기 ↗</a></div></div><div class="publication-rack">${publication('이력서','resume')}${publication('포트폴리오','portfolio')}</div></div>`,printStages:[contactDocument]};
const chapters=[
 {id:'c1',name:'Summary',stages:[studioIntro]},
 {id:'c2',name:'개발 이력',stages:[timelineScreen,developmentTitles,personalStores]},
 {id:'c4',name:'AI 게임 제작 도구',stages:window.studioTools},
 {id:'c5',name:'연구 및 툴 제작',stages:[...window.studioResearch, ...(window.studioMultiResolutionStage ? [window.studioMultiResolutionStage] : [])]},
 {id:'c6',name:'팀 리드',stages:leadership},
 {id:'c7',name:'플레이어블',stages:[playableStage]},
 {id:'c8',name:'연락처',stages:[contact]}
];
