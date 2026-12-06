const campaignGroups = [
  {key:'variants', label:'시나리오·테마', ids:['getrich','wiggledef','bunkerdef']},
  {key:'puzzles', label:'퍼즐·캐주얼', ids:['otterdoku','mergecat','plopcat','saveTheSprout','octodot','sandcat']},
  {key:'combat', label:'디펜스·타이쿤', ids:['forestDef','underdark','crumble','3DTycoon']}
];
const adCases = {
  getrich: ['서로 다른 보드 시나리오 3종', '시작 자금, 주사위, 구매 기회와 최종 턴을 각각 설정. 캠페인별 완료율과 설치 버튼 클릭률로 다음에 제작할 시나리오를 결정.'],
  wiggledef: ['같은 전투, 네 가지 캐릭터 스킨', '조작과 전투 규칙을 고정하고 캐릭터와 테마만 교체. 같은 타깃에서 어느 스킨이 첫 전투로 이어지는지 비교.'],
  bunkerdef: ['기본판과 한국어판', '테마와 문구를 바꾼 디펜스 소재 2종. 광고망마다 요구하는 형식에 맞춰 자체 빌드 도구로 변환.'],
  otterdoku: ['첫 레벨의 난이도', '전시 빌드는 한 레벨. 캠페인마다 다른 레벨을 배정하면 난이도별 이탈과 완료율을 비교해 본편의 첫 레벨과 배치 순서를 조정할 수 있음.'],
  mergecat: ['머지냥카페의 첫 합성', '메인 개발을 맡았던 게임을 짧은 머지 체험으로 재구성. 두 빌드에서 첫 합성과 다음 행동을 비교.'],
  plopcat: ['첫 탭과 보상', '탭 한 번에 결과가 보이는 캐주얼 소재 2종. 첫 입력부터 보상까지 걸리는 시간이 비교 대상.'],
  saveTheSprout: ['색을 맞춰 새싹 구하기', '같은 색을 조준해 발사하면 연쇄가 시작되는 퍼즐. 첫 발사에서 새싹 구조까지를 한 판으로 구성.'],
  octodot: ['첫 수를 알려 주는 퍼즐', '손가락 가이드로 첫 입력을 유도하고, 한 수 안에 성공 피드백을 볼 수 있게 구성.'],
  sandcat: ['5 MB 안에 담은 연출', '아틀라스 구성과 텍스처 해상도를 조정해 광고 소재의 용량 예산에 맞춤.'],
  forestDef: ['고대 나무왕 레이드', '레벨업 카드를 골라 전력을 키우고 보스와 싸우는 세로형 디펜스.'],
  underdark: ['타워 배치와 승패 조건', '서비스 중인 게임의 전투를 광고 한 판으로 재구성. 타워 배치를 레벨 데이터로 분리해 다른 배치도 제작 가능.'],
  crumble: ['Rat King 레이드', '스쿼드 자동 전투, 보스전, 설치 버튼이 있는 종료 화면까지 연결.'],
  '3DTycoon': ['3D 타이쿤 프로토타입', '조작 명세와 검수 기준을 먼저 작성하고 AI 에이전트로 구현한 타이쿤 체험판.']
};
const boardScenarios = [
  ['시나리오 1','100M 대 100M · 8턴','첫 주사위 6 · 뉴델리 구매 기회에서 2위'],
  ['시나리오 2','130M 대 120M · 8턴','첫 주사위 3 · 자카르타 구매 기회에서 2위'],
  ['시나리오 3','200M 대 100M · 9턴','첫 주사위 3 · 자카르타 구매 기회에서 1위']
];
const campaignOverview = `<div class="campaign-overview">
 <dl class="campaign-reach">
  <div><dt>납품 용량 기준</dt><dd>2–5<span>MB</span></dd><dd class="campaign-reach-note">Meta 단일 HTML 2MB 기준</dd></div>
  <div><dt>지원 광고망</dt><dd>21<span>개</span></dd><dd class="campaign-reach-note">Python으로 매체별 빌드 변환</dd></div>
 </dl>
 <p class="campaign-specs">일반 H5 프로젝트에 비해 광고 소재는 용량이 제한되며, 파일 형식·리소스 포함 방식·설치 버튼 연동 규격이 매체마다 다릅니다.</p>
 <section class="campaign-strategy">
  <h3>마케터 요청에 맞춘 A/B 테스트</h3>
  <p>유닛 교체, 스테이지 변경, 시나리오 변경 등 비교할 조건을 바꿔 소재를 제작합니다.</p>
  <p>완료율과 설치 버튼 클릭률로 유저가 반응하는 소재를 찾습니다. 그 데이터를 바탕으로 게임 방향을 정해 초기 개발 예산을 줄일 수 있습니다.</p>
 </section>
</div>`;
function campaignDeckSlot(offset, count) {
  return count > 2 && offset === count - 1 ? -1 : offset;
}
function campaignProject(id, interactive = false) {
  const g=playableCatalog.find(project=>project.id===id);
  const [subject,description]=adCases[id];
  const hasDeck=interactive && g.variations.length>1;
  const cards=g.variations.map((variant,index)=>{
    const scenario=id==='getrich'?boardScenarios[index]:null;
    const label=scenario?scenario[0]:id==='wiggledef'?['해병 돼지','해병 상어','해병 얼룩말','배트맨 돼지'][index]:id==='bunkerdef'?['기본판','한국어판'][index]:g.variations.length===1?'체험판':`버전 ${index+1}`;
    const image=`media/campaigns/${scenario?'getrich-board':id}-${index+1}.jpg`;
    return {
      launch:`<a class="ad-launch" data-build="${variant.file}" data-build-title="${g.title} · ${label}" data-orientation="${g.orientation}" href="https://jhoon8903.github.io/pf-9d41c7/works/${variant.file}" aria-label="${g.title} ${label} 실행"><img src="${image}" alt="${g.title} ${label} 플레이 장면"><span>▶ 실행</span></a>`,
      caption:`<b>${label}</b>${scenario?`<span>${scenario[1]}</span><span>${scenario[2]}</span>`:''}`
    };
  });
  const media=hasDeck ? `<div class="ad-deck ${g.orientation}" data-ad-count="${cards.length}" data-ad-position="0" aria-label="플레이어블 버전">
    <div class="ad-deck-stack">
      ${cards.map((card,index)=>`<div class="ad-deck-card" data-ad-slot="${campaignDeckSlot(index,cards.length)}"${index?' inert':''}>${card.launch}</div>`).join('')}
    </div>
    ${cards.map((card,index)=>`<div class="ad-deck-caption" data-ad-caption${index?' hidden':''}>${card.caption}</div>`).join('')}
    <div class="ad-deck-controls">
      <button type="button" data-ad-step="-1" aria-label="이전 버전">‹</button>
      <span class="title-deck-position" data-ad-status aria-live="polite">1 / ${cards.length}</span>
      <button type="button" data-ad-step="1" aria-label="다음 버전">›</button>
    </div>
  </div>` : `<div class="ad-samples ${g.orientation}">${cards.map(card=>`<figure class="ad-sample">${card.launch}<figcaption>${card.caption}</figcaption></figure>`).join('')}</div>`;
  return `<div class="ad-project"><div class="ad-brief"><h3>${g.title}</h3><strong>${subject}</strong><p>${description}</p></div>${media}</div>`;
}
function campaignProjectButtons(group, selected) {
  return group.ids.map(id=>{
    const project=playableCatalog.find(p=>p.id===id);
    return `<button type="button" data-project-choice="${id}" aria-pressed="${id===selected}">${project.title}</button>`;
  }).join('');
}
const firstCampaignGroup = campaignGroups[0];
const firstCampaignProject = firstCampaignGroup.ids[0];
const playableStage = {
  key:'campaign',
  label:'플레이어블',
  title:'빠른 개발 사이클에 맞춘 플레이어블 광고',
  body:`<div class="campaign-browser" data-campaign="${firstCampaignGroup.key}">
   <div class="campaign-categories" role="group" aria-label="플레이어블 유형">
    ${campaignGroups.map(group=>`<button type="button" data-campaign-group="${group.key}" aria-pressed="${group===firstCampaignGroup}">${group.label}</button>`).join('')}
   </div>
   <section class="campaign-preview" aria-label="플레이어블 소개와 실행">
    <div class="campaign-projects" data-campaign-projects role="group" aria-label="플레이어블 제작 사례">${campaignProjectButtons(firstCampaignGroup,firstCampaignProject)}</div>
    <div data-project-preview data-project="${firstCampaignProject}">${campaignProject(firstCampaignProject,true)}</div>
   </section>
   ${campaignOverview}
  </div>`,
  printStages:[
   ...campaignGroups.flatMap(group=>group.ids.map(id=>({
    key:id,label:group.label,title:playableCatalog.find(project=>project.id===id).title,body:campaignProject(id)
   })))
  ]
};
