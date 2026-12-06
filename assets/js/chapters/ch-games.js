function gameFootage(title, video, poster, shots) {
  const stills = shots.map(([file,label]) => `<figure class="game-still"><button class="image-open" data-zoom="${file}" data-title="${title} · ${label}"><img src="${file}" alt="${label}"></button><figcaption>${label}</figcaption></figure>`).join('');
  return `<div class="game-footage"><figure class="game-film"><video controls playsinline muted preload="none" poster="${poster}" src="${video}" aria-label="${title} 플레이 영상"></video><figcaption>플레이 영상</figcaption></figure>${stills}</div>`;
}
const bakingFilm=gameFootage('붕어빵 퍼즐','media/games/bakery-current-ko.mp4','media/games/bakery-current-ko.png',[
  ['media/games/bakery-home-ko.png','첫 주문 받기'],['media/games/bakery-pack-ko.jpg','완성한 붕어빵 포장']
]);
const catsFilm=gameFootage('캡슐냥 디펜스','media/games/cats.mp4','media/games/cats.jpg',[
  ['media/stores/com.activeadstudio.capsulecatdefense-1.jpg','캡슐에서 소환'],['media/stores/com.activeadstudio.capsulecatdefense-2.jpg','고양이 강화']
]);
const otterFilm=gameFootage('해달스도쿠','media/games/otter.mp4','media/games/otter.jpg',[
  ['media/stores/com.activeadstudio.otterdoku-2.jpg','레벨 시작'],['media/stores/com.activeadstudio.otterdoku-3.jpg','후보 칸에 X 표시']
]);
function gameCase(copy,media){return '<div class="case-layout"><div class="case-copy">'+copy+'</div>'+media+'</div>';}
function processSteps(rows){return '<ol class="flow-steps">'+rows.map(([title,desc])=>'<li><strong>'+title+'</strong><span>'+desc+'</span></li>').join('')+'</ol>';}
const previewProfiles = [
 ['iPhone Duo 외부',1398,2034], ['iPhone Duo 내부',2670,1878],
 ['iPhone 17 / 18 Pro',1206,2622], ['Galaxy S26 Ultra',1440,3120],
 ['iPad 11″ (A16)',1640,2360], ['Galaxy Tab S10 FE',1440,2304],
 ['Galaxy Z Fold8 외부',1248,1972], ['Galaxy Z Fold8 내부',1848,2448]
];
const deviceFigure = '<figure class="case-media devices"><h3>Device Wall 프리뷰</h3><div class="device-grid">'+previewProfiles.map(([name,w,h])=>`<div><div class="device-shape" aria-hidden="true"><i style="aspect-ratio:${w}/${h};width:${Math.round(68*w/Math.max(w,h))}px"></i></div><b>${name}</b><small>${w} × ${h}</small></div>`).join('')+'</div></figure>';
const deviceCapture = `<figure class="case-media device-capture">
  <video controls playsinline muted preload="metadata" poster="media/research/multiresolution-poster.jpg" src="media/research/multiresolution-capture.mp4" aria-label="Unity Device Wall에서 붕어빵 퍼즐을 실행한 화면 녹화"></video>
  <figcaption>Unity Editor 캡처 · 붕어빵 퍼즐의 플레이가 8개 프리뷰에 함께 반영됩니다.</figcaption>
</figure>`;
const trialsTable = '<div class="table-scroll"><table><thead><tr><th>스테이지</th><th>첫 시도 돌파</th><th>성장 후 돌파</th><th>관측 내 미완료</th></tr></thead><tbody>'+[[4,46,0],[0,50,0],[1,49,0],[0,50,0],[3,47,0],[4,46,0],[3,47,0],[3,43,4]].map((r,i)=>'<tr><th>'+(i+1)+'</th>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const rates=[48.04,45.42,41.18,32.52,31.63,26.50,30.10,69.57,91.91,94.40,97.71,94.55,96.89];
const rateChart='<figure class="case-media chart-panel"><h3>콘솔 일별 광고 시청률</h3><div class="rate-chart">'+rates.map((v,i)=>'<div class="'+(i>=8?'post':'')+'" style="--v:'+v+'%" title="'+v+'%"><b>'+Math.round(v)+'</b><i></i></div>').join('')+'</div><div class="chart-axis"><span>9월 23일</span><span>9월 30일</span><span>10월 5일</span></div><figcaption>2026.09.23–10.05 · 단위 % · 갈색 막대는 이벤트 기록과 광고 대기 처리 변경 후의 시청률</figcaption></figure>';
window.studioGames = [
 {key:'bakery',label:'붕어빵 퍼즐',title:'붕어빵 퍼즐, 기획부터 심사 제출까지 4일',body:gameCase(
   '<h3>첫 주문에서 시작한 게임</h3><ul><li>한 칸을 눌러 이웃 철판까지 뒤집는 퍼즐</li><li>굽기·포장·전달을 시제품에서 검증한 뒤 주문 1,000개로 확장</li></ul><details class="stage-notes"><summary>제작 범위</summary><p>노점과 손님 원화에는 AI를 활용했습니다.</p></details>',bakingFilm)},
 {key:'bakery-ftue',label:'첫 주문과 레벨 편성',title:'첫 20판에서 규칙을 익히고 1,000개 주문으로 확장',body:gameCase(
   '<h3>첫 주문</h3><ul><li><b>3×3 → 5×5</b> 철판으로 확장</li><li>주문 4·7·11·17에서 첫 수를 안내</li></ul><h3>121번째 주문부터</h3><ul><li>10판마다 혼합 주문 4개와 쉬운 주문 3개 이상 배치</li><li>어려운 주문 4연속 구간을 검사</li></ul><details class="stage-notes"><summary>안내 동작</summary><p>다른 칸을 눌러도 현재 철판에 맞춰 안내를 갱신하고, 보유 힌트는 유지합니다.</p></details>',
   '<figure class="case-media first-order"><h3>첫 주문</h3><ol><li><img src="media/games/bakery-home-ko.png" alt="한국어 홈의 주문 1 이어하기 버튼"><b>주문 시작</b></li><li><img src="media/games/bakery-current-ko.png" alt="첫 손님과 3×3 철판"><b>뒤집기</b></li><li><img src="media/games/bakery-pack-ko.jpg" alt="구운 붕어빵을 봉투에 담는 장면"><b>포장</b></li></ol><figcaption>Android 빌드 10 · 한국어판 주문 1</figcaption></figure>')},
 {key:'multiresolution',label:'Multi Resolution',title:'한 장면을 8개 기기 화면에서 함께 검증',body:gameCase(
   '<p>Unity에서 장면을 실행하거나 Inspector에서 레이아웃을 수정하면 각 기기의 버튼 잘림과 여백을 한 화면에서 확인할 수 있습니다.</p>'+deviceFigure,deviceCapture)},
 {key:'capsule',label:'캡슐냥 디펜스',title:'캡슐냥 디펜스, 밸런스 조정 2일·출시까지 7일',body:gameCase(
   '<h3>AI 전투 시뮬레이션</h3><p>같은 조건에서 8개 스테이지를 반복해, 막히는 구간과 추가 강화의 효과를 비교했습니다.</p>'+processSteps([['조건 고정','시드·구매 정책·시간 한도'],['자동 전투','배치·강화·재도전'],['QA','막힌 구간 확인'],['레벨 조정','보상·전투 간격 수정']])+'<div class="stat-callout"><b>3,771건</b><span>신규 시드와 강화 조건을 대조한 전투 기록</span></div>',catsFilm)},
 {key:'capsule-data',label:'전투 실험 결과',title:'마지막 스테이지 첫 시도 돌파는 50개 여정 중 3개',body:gameCase(
   '<h3>고정 성장 정책 · 독립 여정 50개</h3><ul><li>전투 <b>3,154건</b> 기록</li><li>첫 시도 3개, 추가 성장 뒤 43개 돌파</li><li>4개는 실험 시간 안에 미돌파</li></ul><details class="stage-notes"><summary>강화 조건 대조</summary><p>별도 시드 8개에서 추가 강화를 허용하면 7개, 중단하면 2개가 돌파했습니다. 이 차이를 보고 성장 보상과 다음 스테이지 사이 간격을 조정했습니다.</p></details><button data-data-table="capsule">8개 시드 전투 기록 보기</button>',
   '<figure class="case-media"><h3>스테이지별 최초 돌파 경로</h3>'+trialsTable+'<figcaption>독립 여정 50개 · 단위는 여정 수</figcaption></figure>')},
 {key:'otter',label:'해달스도쿠',title:'해달스도쿠, 첫 판 안내를 6단계에서 3동작으로',body:gameCase(
   '<h3>Toss · Google Play 출시</h3><ul><li>행·열·색깔마다 해달 한 마리 배치</li><li>첫 판은 해달 놓기 → X 표시 → 마지막 해달 찾기 순으로 안내</li><li>보상 수령 후 데일리 퀘스트로 연결</li></ul><a data-build="otterdoku/OtterDoku.html" data-build-title="해달스도쿠" href="https://jhoon8903.github.io/pf-9d41c7/works/otterdoku/OtterDoku.html">웹 체험판 재생 ▷</a>',otterFilm)},
 {key:'otter-levels',label:'1,000판 자동 생성',title:'정답이 하나인 퍼즐 1,000판을 생성',body:gameCase(
   processSteps([['정답 배치','행·열당 한 마리, 인접 금지'],['색깔 채우기','정답 칸부터 영역 확장'],['해 개수 검사','두 번째 해면 제외'],['난이도 계산','추론 막힘·남은 후보']])+'<ul><li><b>5×5–12×12</b>를 크기별로 분류</li><li>단순 추론이 막히는 횟수로 쉬운 판과 어려운 판을 교차 배치</li></ul><details class="stage-notes"><summary>추적 방식</summary><p>퍼즐 내용으로 ID를 부여해 순서를 바꾼 뒤에도 같은 판의 기록을 추적합니다.</p></details>',window.otterBoardFigure)},
 {key:'otter-ops',label:'광고 운영',title:'광고 대기 처리 변경 뒤 시청률 91.91–97.71% 기록',body:gameCase(
   '<ul><li><b>9월 30일</b> · Toss/WebGL의 객체 생성 직후 전면광고 사전 로드를 제거</li><li><b>10월 1일</b> · 광고 기회·로드·표시·닫힘을 기록하고 대기 한도·120초 쿨다운 적용</li><li><b>9월 23–29일</b> 26.50–48.04% → <b>10월 1–5일</b> 91.91–97.71%</li></ul><p class="case-note">두 기간의 광고 그룹 수와 트래픽이 달라, 시청률 상승을 이번 수정만의 효과로 분리할 수는 없습니다.</p>',rateChart)}
];
const gameStagesByKey = new Map(window.studioGames.map(stage => [stage.key, stage]));
window.studioMultiResolutionStage = gameStagesByKey.get('multiresolution');
window.soloGameDetailStages = {
 bakery: ['bakery', 'bakery-ftue'].map(key => gameStagesByKey.get(key)).filter(Boolean),
 'com.activeadstudio.capsulecatdefense': ['capsule', 'capsule-data'].map(key => gameStagesByKey.get(key)).filter(Boolean),
 'com.activeadstudio.otterdoku': ['otter', 'otter-levels', 'otter-ops'].map(key => gameStagesByKey.get(key)).filter(Boolean)
};
