// Floating Stone Solver for Snail Lab
// Inventory is stored in localStorage and is included in Snail Lab global backups.
// Floating Stone carving board: 9 columns x 6 rows with shaped outer edges.
const BOARD=[
 [0,1,1,1,1,1,1,1,0],
 [0,1,1,1,1,1,1,1,0],
 [1,1,1,1,1,1,1,1,1],
 [1,1,1,1,1,1,1,1,1],
 [0,1,1,1,1,1,1,1,0],
 [0,1,1,1,1,1,1,1,0]
];
// Base orientations are stored here; rotations are generated, reflections are not.
const TYPES=[
 {id:'L3',name:'3-cell L',qty:0,c:[[0,0],[1,0],[1,1]]},
 {id:'I3',name:'3-cell line',qty:0,c:[[0,0],[1,0],[2,0]]},
 {id:'I2',name:'Domino',qty:0,c:[[0,0],[1,0]]},
 {id:'I1',name:'Single',qty:0,c:[[0,0]]},
 {id:'O4',name:'2×2 square',qty:0,c:[[0,0],[1,0],[0,1],[1,1]]},
 {id:'T4',name:'4-cell T',qty:0,c:[[0,0],[1,0],[2,0],[1,1]]},
 {id:'L4',name:'4-cell L',qty:0,c:[[0,0],[0,1],[1,1],[2,1]]},
 {id:'I4',name:'4-cell line',qty:0,c:[[0,0],[1,0],[2,0],[3,0]]},
 {id:'L5',name:'5-cell big L',qty:0,c:[[0,0],[0,1],[0,2],[1,2],[2,2]]},
 {id:'P5',name:'5-cell P',qty:0,c:[[0,0],[1,0],[0,1],[1,1],[0,2]]},
 {id:'X5',name:'5-cell plus',qty:0,c:[[1,0],[0,1],[1,1],[2,1],[1,2]]},
 {id:'S4',name:'4-cell stair',qty:0,c:[[1,0],[2,0],[0,1],[1,1]]},
 {id:'U4',name:'5-cell U',qty:0,c:[[0,0],[2,0],[0,1],[1,1],[2,1]]}, // U-shaped piece uses 5 cells
 {id:'T5',name:'5-cell T',qty:0,c:[[0,0],[1,0],[2,0],[1,1],[1,2]]},
 {id:'Z5',name:'5-cell zigzag',qty:0,c:[[0,0],[1,0],[1,1],[1,2],[2,2]]}
];
const DROP_PROBS=[.067,.067,.067,.062,.067,.067,.067,.067,.067,.067,.067,.067,.067,.067,.067];
const colors=[
 '#e8afd0', // L3 - pink/lilac
 '#c8dc83', // I3 - green
 '#f2bd84', // I2 - orange
 '#d9c5b7', // I1 - neutral
 '#91d6e3', // O4 - blue
 '#c8dc83', // T4 - green
 '#f09ab7', // L4 - pink
 '#f2bd84', // I4 - orange
 '#c8dc83', // L5 - green
 '#f2bd84', // P5 - orange
 '#e8afd0', // X5 - pink/lilac
 '#91d6e3', // S4 - blue
 '#91d6e3', // U4 - blue
 '#f09ab7', // T5 - pink
 '#e8afd0'  // Z5 - pink/lilac
];
const boardCells=[]; const cellIndex=new Map();
BOARD.forEach((r,y)=>r.forEach((v,x)=>{if(v){cellIndex.set(x+','+y,boardCells.length);boardCells.push([x,y])}}));
function norm(c){let minx=Math.min(...c.map(p=>p[0])),miny=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-minx,y-miny]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])}
function rotations(c){let out=[],cur=c.map(p=>[...p]);for(let k=0;k<4;k++){let n=norm(cur),key=JSON.stringify(n);if(!out.some(o=>JSON.stringify(o)==key))out.push(n);cur=cur.map(([x,y])=>[-y,x])}return out}
TYPES.forEach((t,ti)=>{t.rots=rotations(t.c);t.area=t.c.length;t.placements=[];for(const r of t.rots){let w=Math.max(...r.map(p=>p[0]))+1,h=Math.max(...r.map(p=>p[1]))+1;for(let y=0;y<=BOARD.length-h;y++)for(let x=0;x<=BOARD[0].length-w;x++){let inds=[],ok=true;for(const [dx,dy] of r){let ix=cellIndex.get((x+dx)+','+(y+dy));if(ix===undefined){ok=false;break}inds.push(ix)}if(ok){let mask=0n;inds.forEach(i=>mask|=1n<<BigInt(i));t.placements.push({mask,inds,ti})}}}});
const byCell=Array.from({length:boardCells.length},()=>[]);TYPES.forEach((t,ti)=>t.placements.forEach(p=>p.inds.forEach(i=>byCell[i].push(p))));
function drawMini(el,c,color){let n=norm(c),w=Math.max(...n.map(p=>p[0]))+1,h=Math.max(...n.map(p=>p[1]))+1;el.style.gridTemplateColumns=`repeat(${w},13px)`;el.style.gridTemplateRows=`repeat(${h},13px)`;el.style.setProperty('--piece-color',color||'#89cfd8');let set=new Set(n.map(p=>p.join(',')));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let d=document.createElement('span');d.className=set.has(x+','+y)?'sq':'sq empty';el.appendChild(d)}}
const STORAGE_KEY='snailLabFloatingStoneInventoryV1';
const MODE_KEY='snailLabFloatingStoneModeV2';

function clampQty(value){
  return Math.max(0,Math.min(99,Math.floor(Number(value)||0)));
}

function loadSavedInventory(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(saved && typeof saved==='object'){
      return TYPES.map(t=>clampQty(saved[t.id]));
    }
  }catch{}
  return TYPES.map(()=>0);
}

function saveInventory(){
  const saved={};
  TYPES.forEach((t,i)=>{
    const input=document.querySelector('#q'+i);
    saved[t.id]=input?clampQty(input.value):0;
  });
  localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));
}

function renderInputs(){
  const root=document.querySelector('#pieces');
  const counts=loadSavedInventory();
  root.innerHTML='';
  TYPES.forEach((t,i)=>{
    const d=document.createElement('div');
    d.className='piece';

    const m=document.createElement('div');
    m.className='mini';
    drawMini(m,t.c,colors[i]);

    const right=document.createElement('div');
    const nm=document.createElement('div');
    nm.className='name';
    nm.textContent=`${t.name} (${t.area})`;

    const input=document.createElement('input');
    input.className='qty';
    input.id='q'+i;
    input.type='number';
    input.min='0';
    input.max='99';
    input.value=counts[i];
    input.setAttribute('aria-label',`${t.name} quantity`);
    input.addEventListener('change',()=>{
      input.value=clampQty(input.value);
      saveInventory();
      clearSolvedDisplay('Inventory changed. Solve again.');
    });

    right.append(nm,input);
    d.append(m,right);
    root.append(d);
  });
}

function renderInventoryLike(root,counts,readonly=false){root.innerHTML='';TYPES.forEach((t,i)=>{let d=document.createElement('div');d.className='piece';let m=document.createElement('div');m.className='mini';drawMini(m,t.c,colors[i]);let right=document.createElement('div');let nm=document.createElement('div');nm.className='name';nm.textContent=`${t.name} (${t.area})`;let input=document.createElement('input');input.className='qty'+(readonly?' readonly':'');input.type='number';input.min='0';input.max='99';input.value=counts[i];if(readonly){input.readOnly=true;input.tabIndex=-1;input.setAttribute('aria-label',`${t.name} remaining`)}right.append(nm,input);d.append(m,right);root.append(d)})}
function drawBoard(root,layout){
  root.innerHTML='';
  const NS='http://www.w3.org/2000/svg';
  const CELL=34, PAD=2;
  const wrap=document.createElement('div');
  wrap.className='board-svg-wrap';
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('class','board-svg');
  svg.setAttribute('viewBox',`${-PAD} ${-PAD} ${9*CELL+PAD*2} ${6*CELL+PAD*2}`);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',layout?'Solved carving board':'Carving board');

  const labels=new Map();
  if(layout){
    layout.forEach((p,k)=>p.inds.forEach(i=>labels.set(i,{k,ti:p.ti})));
  }

  // Solid fills, aligned to exact pixel coordinates.
  BOARD.forEach((row,y)=>row.forEach((v,x)=>{
    if(!v)return;
    const i=cellIndex.get(x+','+y);
    const z=labels.get(i);
    const r=document.createElementNS(NS,'rect');
    r.setAttribute('x',x*CELL);
    r.setAttribute('y',y*CELL);
    r.setAttribute('width',CELL);
    r.setAttribute('height',CELL);
    r.setAttribute('fill',z?colors[z.ti]:'#f9f8f4');
    svg.appendChild(r);
  }));

  // Canonical segment keys prevent any shared edge from being drawn twice.
  function segKey(x1,y1,x2,y2){
    if(x1>x2 || (x1===x2 && y1>y2)) [x1,y1,x2,y2]=[x2,y2,x1,y1];
    return `${x1},${y1},${x2},${y2}`;
  }

  const gridSegs=new Map();
  BOARD.forEach((row,y)=>row.forEach((v,x)=>{
    if(!v)return;
    const x0=x*CELL, y0=y*CELL, x1=(x+1)*CELL, y1=(y+1)*CELL;
    [[x0,y0,x1,y0],[x0,y0,x0,y1],[x0,y1,x1,y1],[x1,y0,x1,y1]].forEach(s=>{
      gridSegs.set(segKey(...s),s);
    });
  }));

  // 1px lines sit on half pixels for consistent rasterization.
  let gridD='';
  for(const [x1,y1,x2,y2] of gridSegs.values()){
    if(y1===y2) gridD+=`M${x1} ${y1+.5}H${x2}`;
    else gridD+=`M${x1+.5} ${y1}V${y2}`;
  }
  const gridPath=document.createElementNS(NS,'path');
  gridPath.setAttribute('d',gridD);
  gridPath.setAttribute('fill','none');
  gridPath.setAttribute('stroke','#596064');
  gridPath.setAttribute('stroke-opacity',layout?'0.16':'0.30');
  gridPath.setAttribute('stroke-width','1');
  gridPath.setAttribute('stroke-linecap','butt');
  svg.appendChild(gridPath);

  if(layout){
    const boundarySegs=new Map();
    const samePiece=(x1,y1,x2,y2)=>{
      const a=cellIndex.get(x1+','+y1), b=cellIndex.get(x2+','+y2);
      if(a===undefined||b===undefined)return false;
      const la=labels.get(a), lb=labels.get(b);
      return !!la && !!lb && la.k===lb.k;
    };

    BOARD.forEach((row,y)=>row.forEach((v,x)=>{
      if(!v)return;
      const here=labels.get(cellIndex.get(x+','+y));
      if(!here)return;
      const x0=x*CELL, y0=y*CELL, x1=(x+1)*CELL, y1=(y+1)*CELL;
      const sides=[
        [x0,y0,x1,y0, x,y-1],
        [x0,y0,x0,y1, x-1,y],
        [x0,y1,x1,y1, x,y+1],
        [x1,y0,x1,y1, x+1,y]
      ];
      for(const [ax,ay,bx,by,nx,ny] of sides){
        if(!BOARD[ny]?.[nx] || !samePiece(x,y,nx,ny)){
          const s=[ax,ay,bx,by];
          boundarySegs.set(segKey(...s),s);
        }
      }
    }));

    let edgeD='';
    for(const [x1,y1,x2,y2] of boundarySegs.values()){
      edgeD+=`M${x1} ${y1}L${x2} ${y2}`;
    }
    const edgePath=document.createElementNS(NS,'path');
    edgePath.setAttribute('d',edgeD);
    edgePath.setAttribute('fill','none');
    edgePath.setAttribute('stroke','var(--fs-edge)');
    edgePath.setAttribute('stroke-width','2');
    edgePath.setAttribute('stroke-linejoin','miter');
    edgePath.setAttribute('stroke-linecap','butt');
    svg.appendChild(edgePath);
  }

  wrap.appendChild(svg);
  root.appendChild(wrap);
}
renderInputs();

const solveMode=document.querySelector('#solveMode');
try{
  const savedMode=localStorage.getItem(MODE_KEY);
  if(savedMode==='recommended' || savedMode==='efficiency' || savedMode==='max') solveMode.value=savedMode;
}catch{}

function updateSolveModeUI(){
  const mode=solveMode.value;
  document.querySelector('#solve').textContent=
    mode==='recommended'
      ? 'Solve recommended plan'
      : mode==='efficiency'
        ? 'Solve efficient boards'
        : 'Solve maximum boards';
}

solveMode.addEventListener('change',()=>{
  try{localStorage.setItem(MODE_KEY,solveMode.value);}catch{}
  updateSolveModeUI();
  clearSolvedDisplay('Mode changed. Solve again.');
});

updateSolveModeUI();

document.querySelector('#reset').onclick=()=>{setInputs(TYPES.map(()=>0));clearSolvedDisplay('');};

const BOARD_AREA=boardCells.length;
const MAX_PIECE_AREA=Math.max(...TYPES.map(t=>t.area));
const EXPECTED_RESHAPE_AREA=DROP_PROBS.reduce((s,p,i)=>s+p*TYPES[i].area,0);

const TYPE_INDEX=Object.fromEntries(TYPES.map((t,i)=>[t.id,i]));

const COMBINE_RULES={
  I1:[
    {to:'I2',p:1}
  ],
  I2:[
    {to:'I3',p:.5},
    {to:'L3',p:.5}
  ],
  I3:[
    {to:'O4',p:.2},
    {to:'T4',p:.2},
    {to:'L4',p:.2},
    {to:'I4',p:.2},
    {to:'S4',p:.2}
  ],
  L3:[
    {to:'O4',p:.2},
    {to:'T4',p:.2},
    {to:'L4',p:.2},
    {to:'I4',p:.2},
    {to:'S4',p:.2}
  ],
  O4:[
    {to:'L5',p:1/6},{to:'P5',p:1/6},{to:'X5',p:1/6},
    {to:'U4',p:1/6},{to:'T5',p:1/6},{to:'Z5',p:1/6}
  ],
  T4:[
    {to:'L5',p:1/6},{to:'P5',p:1/6},{to:'X5',p:1/6},
    {to:'U4',p:1/6},{to:'T5',p:1/6},{to:'Z5',p:1/6}
  ],
  L4:[
    {to:'L5',p:1/6},{to:'P5',p:1/6},{to:'X5',p:1/6},
    {to:'U4',p:1/6},{to:'T5',p:1/6},{to:'Z5',p:1/6}
  ],
  I4:[
    {to:'L5',p:1/6},{to:'P5',p:1/6},{to:'X5',p:1/6},
    {to:'U4',p:1/6},{to:'T5',p:1/6},{to:'Z5',p:1/6}
  ],
  S4:[
    {to:'L5',p:1/6},{to:'P5',p:1/6},{to:'X5',p:1/6},
    {to:'U4',p:1/6},{to:'T5',p:1/6},{to:'Z5',p:1/6}
  ]
};

function combineRuleFor(index){
  return COMBINE_RULES[TYPES[index].id] || null;
}

function combineAreaLoss(index){
  const rule=combineRuleFor(index);
  if(!rule || !rule.length) return null;
  const outArea=TYPES[TYPE_INDEX[rule[0].to]].area;
  return TYPES[index].area*2-outArea;
}

function combineOutcomeText(index){
  const rule=combineRuleFor(index);
  if(!rule) return '';
  return rule.map(r=>{
    const pct=r.p===1/6 ? '16.67' : String(Math.round(r.p*100));
    return `${pct}% ${TYPES[TYPE_INDEX[r.to]].name}`;
  }).join(' • ');
}

function combinePotentialScore(rem){
  let score=0;
  rem.forEach((q,i)=>{
    const loss=combineAreaLoss(i);
    if(loss===null) return;
    const pairs=Math.floor(q/2);
    if(!pairs) return;
    score += pairs*(4-loss);
  });
  return score;
}

let lastSolveState=null;


function clearSolvedDisplay(message=''){
  document.querySelector('#status').textContent=message;
  document.querySelector('#out').hidden=true;
  document.querySelector('#results').innerHTML='';
  const recommendationNote=document.querySelector('#recommendationNote');
  if(recommendationNote){
    recommendationNote.hidden=true;
    recommendationNote.innerHTML='';
  }
  document.querySelector('#leftoverCard').hidden=true;
  document.querySelector('#leftoverPieces').innerHTML='';
  document.querySelector('#combineCard').hidden=true;
  document.querySelector('#combinePriority').innerHTML='';
  document.querySelector('#combineActualResult').textContent='';
  document.querySelector('#reshapeCard').hidden=true;
  document.querySelector('#reshapePriority').innerHTML='';
  document.querySelector('#reshapeActualResult').textContent='';
  lastSolveState=null;
}

function setInputs(counts){
  TYPES.forEach((t,i)=>{
    document.querySelector('#q'+i).value=clampQty(counts[i]);
  });
  saveInventory();
}

function chanceLargerThan(area){
  return DROP_PROBS.reduce((s,p,i)=>s+(TYPES[i].area>area?p:0),0);
}

function reshapePriorityLabel(delta){
  if(delta>2) return 'Best first';
  if(delta>1) return 'Strong';
  if(delta>.25) return 'Good';
  if(delta>-.25) return 'Neutral';
  return 'Usually keep';
}



function ensureCombineRecommendationUI(){
  const card=document.querySelector('#combineCard');
  if(!card) return null;

  // Backward compatibility: older index.html versions used the three-box
  // combine summary instead of the simplified recommendation block.
  let title=document.querySelector('#combineRecommendationTitle');
  let reason=document.querySelector('#combineRecommendationReason');

  if(!title || !reason){
    const oldSummary=card.querySelector('.combine-summary');
    if(oldSummary) oldSummary.hidden=true;

    let box=card.querySelector('.combine-recommendation');
    if(!box){
      box=document.createElement('div');
      box.className='combine-recommendation';

      title=document.createElement('strong');
      title.id='combineRecommendationTitle';

      reason=document.createElement('div');
      reason.id='combineRecommendationReason';

      box.append(title,reason);

      const cardTitle=card.querySelector(':scope > strong');
      if(cardTitle && cardTitle.nextSibling){
        card.insertBefore(box,cardTitle.nextSibling);
      }else{
        card.prepend(box);
      }
    }else{
      title=box.querySelector('#combineRecommendationTitle');
      reason=box.querySelector('#combineRecommendationReason');
    }
  }

  const heading=card.querySelector('.advisor-heading');
  if(heading) heading.textContent='Your combine options';

  return {card,title,reason};
}

function combineDecision(candidate){
  if(candidate.safePairs<=0){
    return {label:'HOLD',reason:'These stones are used by the current carving plan.'};
  }
  if(candidate.loss===0){
    return {label:'COMBINE',reason:'No square value is lost, and 2 pieces become 1.'};
  }
  if(candidate.loss===1){
    return {label:'OPTIONAL',reason:'Safe for the displayed boards, but you lose 1 square. Do this mainly if you want fewer pieces.'};
  }
  return {
    label:'SAVE',
    reason:`Safe for the displayed boards, but you lose ${candidate.loss} squares. Saving is usually better unless you specifically need larger pieces.`
  };
}

function renderCombineAdvisor(inv,ans){
  const ui=ensureCombineRecommendationUI();
  if(!ui) return;

  const {card,title,reason}=ui;
  card.hidden=false;

  const rem=ans.rem;

  const allCandidates=TYPES.map((t,i)=>{
    const rule=combineRuleFor(i);
    if(!rule) return null;

    const totalPairs=Math.floor(inv[i]/2);
    if(totalPairs===0) return null;

    const safePairs=Math.floor(rem[i]/2);
    const loss=combineAreaLoss(i);

    return {i,totalPairs,safePairs,loss,rule};
  }).filter(Boolean);

  allCandidates.forEach(c=>c.decision=combineDecision(c));

  const order={COMBINE:0,OPTIONAL:1,SAVE:2,HOLD:3};
  allCandidates.sort((a,b)=>
    order[a.decision.label]-order[b.decision.label] ||
    a.loss-b.loss ||
    b.safePairs-a.safePairs ||
    a.i-b.i
  );

  const best=allCandidates[0] || null;

  if(!best){
    title.textContent='No combine recommended';
    reason.textContent='You do not currently have two identical stones that can be combined.';
  }else if(best.decision.label==='COMBINE'){
    title.textContent=`Yes — combine ${TYPES[best.i].name}`;
    reason.textContent=best.decision.reason;
  }else if(best.decision.label==='OPTIONAL'){
    title.textContent=`Maybe — ${TYPES[best.i].name} is optional`;
    reason.textContent=best.decision.reason;
  }else{
    title.textContent='Save your stones for now';
    reason.textContent=best.decision.reason;
  }

  const priority=document.querySelector('#combinePriority');
  priority.innerHTML='';

  if(!allCandidates.length){
    const empty=document.createElement('div');
    empty.className='fs-small';
    empty.textContent='No identical pairs available.';
    priority.appendChild(empty);
  }else{
    allCandidates.forEach(c=>{
      const row=document.createElement('div');
      row.className='advisor-row';

      const mini=document.createElement('div');
      mini.className='advisor-mini';
      drawMini(mini,TYPES[c.i].c,colors[c.i]);

      const main=document.createElement('div');
      main.className='advisor-main';

      const name=document.createElement('div');
      name.className='advisor-name';
      name.textContent=`2 × ${TYPES[c.i].name}`;

      const detail=document.createElement('div');
      detail.className='combine-detail';

      const safety=c.safePairs>0
        ? 'Does not use stones from the displayed boards.'
        : 'Would use stones needed by the displayed boards.';

      const cost=c.loss===0
        ? 'No square loss.'
        : `Costs ${c.loss} square${c.loss===1?'':'s'} of total stone area.`;

      detail.textContent=`${c.decision.reason} ${safety} ${cost}`;

      const outcomes=document.createElement('div');
      outcomes.className='advisor-outcomes';
      outcomes.textContent=combineOutcomeText(c.i);

      main.append(name,detail,outcomes);

      const decision=document.createElement('div');
      decision.className='combine-decision';
      decision.textContent=c.decision.label;

      row.append(mini,main,decision);
      priority.appendChild(row);
    });
  }

  const source=document.querySelector('#combineSource');
  source.innerHTML='';

  allCandidates.forEach(c=>{
    const o=document.createElement('option');
    o.value=c.i;
    o.textContent=`${c.decision.label}: ${TYPES[c.i].name}`;
    source.appendChild(o);
  });

  function refreshCombineOutcomes(){
    const raw=source.value;
    const result=document.querySelector('#combineResult');
    result.innerHTML='';

    if(raw===''){
      document.querySelector('#applyActualCombine').disabled=true;
      return;
    }

    const from=Number(raw);

    if(!Number.isInteger(from)){
      document.querySelector('#applyActualCombine').disabled=true;
      return;
    }

    const rule=combineRuleFor(from) || [];
    rule.forEach(r=>{
      const to=TYPE_INDEX[r.to];
      const o=document.createElement('option');
      o.value=to;
      const pct=r.p===1/6 ? '16.67' : String(Math.round(r.p*100));
      o.textContent=`${TYPES[to].name} — ${pct}%`;
      result.appendChild(o);
    });

    document.querySelector('#applyActualCombine').disabled=rule.length===0;
  }

  source.onchange=refreshCombineOutcomes;
  refreshCombineOutcomes();

  document.querySelector('#combineActualResult').textContent='';
  document.querySelector('#applyActualCombine').disabled=allCandidates.length===0;
}

function renderReshapeAdvisor(inv,ans){
  lastSolveState={inv:[...inv],ans};

  const card=document.querySelector('#reshapeCard');
  const rem=ans.rem;
  const safeCopies=rem.reduce((a,b)=>a+b,0);
  const currentArea=inv.reduce((s,q,i)=>s+q*TYPES[i].area,0);
  const nextTarget=(ans.k+1)*BOARD_AREA;
  const nextDeficit=Math.max(0,nextTarget-currentArea);
  const safeCeiling=currentArea+rem.reduce((s,q,i)=>s+q*Math.max(0,MAX_PIECE_AREA-TYPES[i].area),0);
  const afterCarveMax=safeCopies*MAX_PIECE_AREA;

  const timing=document.querySelector('#reshapeTiming');
  if(safeCopies===0) timing.textContent='Do not reshape';
  else if(afterCarveMax<BOARD_AREA) timing.textContent='Before carving';
  else timing.textContent='Before or after';

  document.querySelector('#safeSummary').textContent=
    safeCopies ? `${safeCopies} piece${safeCopies===1?'':'s'}` : 'None';

  const nextBoard=document.querySelector('#nextBoardSummary');
  if(safeCopies===0){
    nextBoard.textContent='No safe attempt';
  }else if(safeCeiling<nextTarget){
    nextBoard.textContent='Not possible from safe reshapes';
  }else{
    nextBoard.textContent='Possible with good rolls';
  }

  const priority=document.querySelector('#reshapePriority');
  priority.innerHTML='';
  const candidates=TYPES.map((t,i)=>({
    i,
    q:rem[i],
    area:t.area,
    delta:EXPECTED_RESHAPE_AREA-t.area,
    bigger:chanceLargerThan(t.area)
  })).filter(x=>x.q>0).sort((a,b)=>b.delta-a.delta || b.q-a.q || a.i-b.i);

  candidates.forEach(c=>{
    const row=document.createElement('div');
    row.className='advisor-row';
    const mini=document.createElement('div');
    mini.className='advisor-mini';
    drawMini(mini,TYPES[c.i].c,colors[c.i]);

    const main=document.createElement('div');
    main.className='advisor-main';
    const name=document.createElement('div');
    name.className='advisor-name';
    name.textContent=`${TYPES[c.i].name} × ${c.q}`;
    main.append(name);

    const rank=document.createElement('div');
    rank.className='advisor-rank';
    rank.textContent=reshapePriorityLabel(c.delta);

    row.append(mini,main,rank);
    priority.appendChild(row);
  });

  const used=inv.map((q,i)=>q-rem[i]);
  const protectedCount=used.reduce((a,b)=>a+b,0);
  document.querySelector('#protectedSummary').textContent=
    protectedCount ? `${protectedCount} piece${protectedCount===1?'':'s'}` : 'None';

  const select=document.querySelector('#reshapeSacrifice');
  select.innerHTML='';
  candidates.forEach((c,rank)=>{
    const o=document.createElement('option');
    o.value=c.i;
    o.textContent=`${rank===0?'Recommended: ':''}${TYPES[c.i].name} (${c.q} safe)`;
    select.appendChild(o);
  });

  const resultSelect=document.querySelector('#reshapeResult');
  resultSelect.innerHTML='';
  TYPES.forEach((t,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=t.name;
    resultSelect.appendChild(o);
  });

  document.querySelector('#applyActualReshape').disabled=candidates.length===0;
  document.querySelector('#reshapeActualResult').textContent='';
  card.hidden=false;
}


document.querySelector('#applyActualCombine').addEventListener('click',()=>{
  if(!lastSolveState) return;

  const from=Number(document.querySelector('#combineSource').value);
  const to=Number(document.querySelector('#combineResult').value);

  if(!Number.isInteger(from) || !Number.isInteger(to)) return;

  const rule=combineRuleFor(from);
  if(!rule || !rule.some(r=>TYPE_INDEX[r.to]===to)){
    document.querySelector('#combineActualResult').textContent=
      'That result is not possible for this combine.';
    return;
  }

  if(lastSolveState.inv[from]<2){
    document.querySelector('#combineActualResult').textContent=
      'You no longer have two of that stone.';
    return;
  }

  const next=[...lastSolveState.inv];
  next[from]-=2;
  next[to]+=1;

  setInputs(next);

  const loss=TYPES[from].area*2-TYPES[to].area;
  const lossText=loss===0
    ? 'No square value lost.'
    : `${loss} square${loss===1?'':'s'} of total stone area used in the combine.`;

  const message=
    `Combined: 2 × ${TYPES[from].name} → ${TYPES[to].name}. ${lossText}`;

  clearSolvedDisplay(message);
  window.scrollTo({top:0,behavior:'smooth'});
});

document.querySelector('#applyActualReshape').addEventListener('click',()=>{
  if(!lastSolveState)return;

  const from=Number(document.querySelector('#reshapeSacrifice').value);
  const to=Number(document.querySelector('#reshapeResult').value);

  if(!Number.isInteger(from) || !Number.isInteger(to))return;
  if(lastSolveState.ans.rem[from]<=0){
    document.querySelector('#reshapeActualResult').textContent='That piece is no longer in the safe surplus.';
    return;
  }

  const next=[...lastSolveState.inv];
  next[from]--;
  next[to]++;

  setInputs(next);
  const message=`Recorded: ${TYPES[from].name} → ${TYPES[to].name}. Inventory updated above.`;
  clearSolvedDisplay(message);
  window.scrollTo({top:0,behavior:'smooth'});
});

document.querySelector('#useLeftovers').addEventListener('click',()=>{
  if(!lastSolveState)return;
  setInputs(lastSolveState.ans.rem);
  clearSolvedDisplay('Leftover inventory loaded above. Enter any real reshape result, then solve again.');
  window.scrollTo({top:0,behavior:'smooth'});
});

function firstEmpty(mask){for(let i=0;i<boardCells.length;i++)if(!(mask&(1n<<BigInt(i))))return i;return -1}
const FULL=(1n<<BigInt(boardCells.length))-1n;
// Finds one tiling under a per-type allowance. Larger pieces are tried first to minimize piece count.
function tileOne(avail,deadline){let used=Array(TYPES.length).fill(0),layout=[];function dfs(mask){if(performance.now()>deadline)throw new Error('timeout');if(mask===FULL)return true;let cell=firstEmpty(mask);let cand=byCell[cell].filter(p=>used[p.ti]<avail[p.ti] && !(p.mask&mask));cand.sort((a,b)=>TYPES[b.ti].area-TYPES[a.ti].area || (avail[b.ti]-used[b.ti])-(avail[a.ti]-used[a.ti]));for(const p of cand){used[p.ti]++;layout.push(p);if(dfs(mask|p.mask))return true;layout.pop();used[p.ti]--}return false}return dfs(0n)?{used:[...used],layout:[...layout]}:null}

// Efficiency mode: find one complete board using as few physical pieces as possible.
// It starts with a valid tiling, then uses branch-and-bound to search for a smaller one.
function solveEfficientBoard(avail,deadline){
  let best=null;
  let bestCount=Infinity;

  // A quick valid solution gives branch-and-bound an immediate upper limit.
  try{
    const first=tileOne(avail,Math.min(deadline,performance.now()+350));
    if(first){
      best=first;
      bestCount=first.used.reduce((a,b)=>a+b,0);
    }
  }catch{}

  const theoreticalMin=Math.ceil(BOARD_AREA/MAX_PIECE_AREA);
  if(bestCount===theoreticalMin) return best;

  const used=Array(TYPES.length).fill(0);
  const layout=[];

  function minPiecesForArea(areaNeeded){
    if(areaNeeded<=0) return 0;
    const areas=[];
    for(let i=0;i<TYPES.length;i++){
      const left=avail[i]-used[i];
      for(let n=0;n<left;n++) areas.push(TYPES[i].area);
    }
    areas.sort((a,b)=>b-a);

    let area=0;
    for(let i=0;i<areas.length;i++){
      area+=areas[i];
      if(area>=areaNeeded) return i+1;
    }
    return Infinity;
  }

  function chooseCell(mask){
    let bestCell=-1;
    let bestCandidates=null;

    for(let i=0;i<boardCells.length;i++){
      if(mask&(1n<<BigInt(i))) continue;

      const cand=byCell[i].filter(
        p=>used[p.ti]<avail[p.ti] && !(p.mask&mask)
      );

      if(cand.length===0) return {cell:i,cand:[]};

      if(bestCandidates===null || cand.length<bestCandidates.length){
        bestCell=i;
        bestCandidates=cand;
        if(cand.length===1) break;
      }
    }

    return {cell:bestCell,cand:bestCandidates||[]};
  }

  function dfs(mask,filled){
    if(performance.now()>deadline) throw new Error('timeout');

    if(mask===FULL){
      const count=layout.length;
      if(count<bestCount){
        bestCount=count;
        best={used:[...used],layout:[...layout]};
      }
      return bestCount===theoreticalMin;
    }

    const remaining=BOARD_AREA-filled;
    const lower=minPiecesForArea(remaining);

    if(lower===Infinity) return false;
    if(layout.length+lower>=bestCount) return false;

    const choice=chooseCell(mask);
    if(choice.cand.length===0) return false;

    choice.cand.sort((a,b)=>
      TYPES[b.ti].area-TYPES[a.ti].area ||
      (avail[a.ti]-used[a.ti])-(avail[b.ti]-used[b.ti]) ||
      TYPES[a.ti].placements.length-TYPES[b.ti].placements.length
    );

    for(const p of choice.cand){
      used[p.ti]++;
      layout.push(p);

      const foundMinimum=dfs(
        mask|p.mask,
        filled+TYPES[p.ti].area
      );

      layout.pop();
      used[p.ti]--;

      if(foundMinimum) return true;
    }

    return false;
  }

  try{dfs(0n,0);}catch(e){
    if(e.message!=='timeout') throw e;
  }

  return best;
}

async function solveEfficiency(inv){
  let rem=[...inv];
  let boards=[];
  let totalPieces=0;
  let totalArea=rem.reduce((s,q,i)=>s+q*TYPES[i].area,0);
  const maxPossible=Math.floor(totalArea/BOARD_AREA);

  // Build an efficiency plan one board at a time.
  // Each step searches for the fewest-piece board possible from the
  // inventory remaining after the previous planned board.
  for(let b=0;b<maxPossible;b++){
    const areaLeft=rem.reduce((s,q,i)=>s+q*TYPES[i].area,0);
    if(areaLeft<BOARD_AREA) break;

    let sol=null;

    try{
      // The first board gets a little more search time because it is the
      // board the player is most likely to carve first.
      const budget=b===0 ? 2200 : 1400;
      sol=solveEfficientBoard(rem,performance.now()+budget);
    }catch(e){
      sol=null;
    }

    if(!sol) break;

    const pieceCount=sol.used.reduce((a,b)=>a+b,0);
    boards.push(sol);
    totalPieces+=pieceCount;
    sol.used.forEach((u,i)=>rem[i]-=u);

    // Let the browser update between boards so a larger inventory does not
    // lock the page for the entire multi-board search.
    await new Promise(r=>setTimeout(r,0));
  }

  if(!boards.length) return null;

  return {
    k:boards.length,
    boards,
    rem,
    pieces:totalPieces,
    averagePieces:totalPieces/boards.length,
    mode:'efficiency'
  };
}

// Global strategy: try k boards from the area upper bound down. For each k, repeatedly search boards while reserving enough area for the remainder; randomized scarcity weights diversify attempts. This is exact for each board and aggressively searches the global inventory.
async function solveAll(inv){let total=inv.reduce((s,q,i)=>s+q*TYPES[i].area,0),upper=Math.floor(total/boardCells.length);let best=null;for(let k=upper;k>=1;k--){for(let attempt=0;attempt<90;attempt++){let rem=[...inv],boards=[],ok=true;for(let b=0;b<k;b++){let remainingBoards=k-b-1;let allowance=rem.map((q,i)=>{let reserve=Math.max(0,Math.ceil((remainingBoards/k)*inv[i]*(.55+Math.random()*.25)));return Math.max(0,q-reserve)}); // loosen if too little area
let ar=allowance.reduce((s,q,i)=>s+q*TYPES[i].area,0);if(ar<boardCells.length)allowance=[...rem];let sol;try{sol=tileOne(allowance,performance.now()+250)}catch(e){sol=null}if(!sol){try{sol=tileOne(rem,performance.now()+500)}catch(e){sol=null}}if(!sol){ok=false;break}boards.push(sol);sol.used.forEach((u,i)=>rem[i]-=u)}if(ok){let pieces=boards.reduce((s,x)=>s+x.used.reduce((a,b)=>a+b,0),0);if(!best||k>best.k||(k===best.k&&pieces<best.pieces))best={k,boards,rem,pieces};if(best.k===upper && attempt>20)break}await new Promise(r=>setTimeout(r,0))}if(best&&best.k===k)return best}return best}

function planAveragePieces(ans){
  return ans && ans.k ? ans.pieces/ans.k : Infinity;
}

function chooseRecommendedPlan(maxAns,effAns){
  if(!maxAns && !effAns) return null;

  if(!maxAns){
    return {
      ans:effAns,
      strategy:'efficiency',
      reason:'Efficiency is the only complete plan found.'
    };
  }

  if(!effAns){
    return {
      ans:maxAns,
      strategy:'max',
      reason:'Max Boards is the only complete plan found.'
    };
  }

  const maxAvg=planAveragePieces(maxAns);
  const effAvg=planAveragePieces(effAns);
  const boardGain=maxAns.k-effAns.k;
  const savings=Math.max(0,maxAvg-effAvg);
  const savingsPct=maxAvg>0 ? savings/maxAvg : 0;
  const maxCombine=combinePotentialScore(maxAns.rem);
  const effCombine=combinePotentialScore(effAns.rem);

  // If both approaches make the same number of boards, there is no reason
  // to spend more physical stones: take the more efficient plan.
  if(boardGain<=0){
    if(effAvg<maxAvg-0.01){
      return {
        ans:effAns,
        strategy:'efficiency',
        reason:`Both plans make ${effAns.k} board${effAns.k===1?'':'s'}, and Efficiency uses ${savings.toFixed(1)} fewer pieces per board on average.`
      };
    }

    if(effCombine>maxCombine){
      return {
        ans:effAns,
        strategy:'efficiency',
        reason:`Both plans make ${effAns.k} board${effAns.k===1?'':'s'} with similar piece efficiency, but Efficiency leaves more safe combine opportunities.`
      };
    }

    return {
      ans:maxAns,
      strategy:'max',
      reason:`Both plans make ${maxAns.k} board${maxAns.k===1?'':'s'} with essentially the same piece efficiency${maxCombine>effCombine?', and Max Boards leaves more safe combine opportunities':''}.`
    };
  }

  // The user's stated preference is that a large efficiency gap such as
  // 10 pieces versus 13 can be worth saving up instead of forcing the extra
  // immediate board. Treat a 20%+ per-board savings as significant when
  // Max Boards is only ahead by one board.
  if(boardGain===1 && savingsPct>=0.20){
    return {
      ans:effAns,
      strategy:'efficiency',
      reason:`Efficiency saves about ${(savingsPct*100).toFixed(0)}% of the pieces per board (${effAvg.toFixed(1)} vs ${maxAvg.toFixed(1)} avg), while Max Boards only adds one immediate board.`
    };
  }

  return {
    ans:maxAns,
    strategy:'max',
    reason:`Max Boards produces ${boardGain} more complete board${boardGain===1?'':'s'} now, and the efficiency savings are not large enough to outweigh that.`
  };
}

document.querySelector('#solve').onclick=async()=>{
  let btn=document.querySelector('#solve'),
      st=document.querySelector('#status');

  btn.disabled=true;
  clearSolvedDisplay('Solving…');

  let inv=TYPES.map((t,i)=>clampQty(document.querySelector('#q'+i).value));
  let area=inv.reduce((s,q,i)=>s+q*TYPES[i].area,0);
  const mode=solveMode.value;

  let ans=null;
  let recommendation=null;
  let maxAns=null;
  let efficiencyAns=null;

  if(mode==='recommended'){
    st.textContent='Comparing Max Boards and Efficiency…';

    maxAns=await solveAll(inv);
    efficiencyAns=await solveEfficiency(inv);
    recommendation=chooseRecommendedPlan(maxAns,efficiencyAns);
    ans=recommendation ? recommendation.ans : null;
  }else if(mode==='efficiency'){
    st.textContent='Finding the fewest-piece board, then repeating with the remaining inventory…';
    ans=await solveEfficiency(inv);
  }else{
    st.textContent=`Searching… ${area} total squares, theoretical maximum ${Math.floor(area/boardCells.length)} boards.`;
    ans=await solveAll(inv);
  }

  btn.disabled=false;

  if(!ans){
    st.textContent='No complete board found with this inventory.';
    return;
  }

  st.textContent='Finished.';
  document.querySelector('#out').hidden=false;

  const summary=document.querySelector('#summary');
  const recommendationNote=document.querySelector('#recommendationNote');

  if(mode==='recommended'){
    const chosenAvg=planAveragePieces(ans);
    const label=recommendation.strategy==='efficiency' ? 'Efficiency' : 'Max Boards';

    summary.textContent=
      `Recommended: ${label} • ${ans.k} complete board${ans.k===1?'':'s'} • ${chosenAvg.toFixed(1)} avg pieces/board`;

    const maxText=maxAns
      ? `Max Boards: ${maxAns.k} board${maxAns.k===1?'':'s'}, ${planAveragePieces(maxAns).toFixed(1)} avg pieces/board`
      : 'Max Boards: no complete plan found';

    const effText=efficiencyAns
      ? `Efficiency: ${efficiencyAns.k} board${efficiencyAns.k===1?'':'s'}, ${planAveragePieces(efficiencyAns).toFixed(1)} avg pieces/board`
      : 'Efficiency: no complete plan found';

    recommendationNote.innerHTML=
      `<strong>${recommendation.reason}</strong><br>${maxText} • ${effText}`;
    recommendationNote.hidden=false;
  }else{
    recommendationNote.hidden=true;
    recommendationNote.innerHTML='';

    summary.textContent=
      mode==='efficiency'
        ? `Efficiency plan: ${ans.k} complete board${ans.k===1?'':'s'} • ${ans.pieces} pieces used • ${ans.averagePieces.toFixed(1)} avg pieces/board`
        : `Maximum found: ${ans.k} complete board${ans.k===1?'':'s'} • ${ans.pieces} pieces used`;
  }

  let rr=document.querySelector('#results');
  rr.innerHTML='';

  ans.boards.forEach((sol,bi)=>{
  let box=document.createElement('div');
  box.className='result';

  let left=document.createElement('div');
  left.innerHTML=`<div class="board-title">Board ${bi+1}</div>`;
  drawBoard(left,sol.layout);

  let leg=document.createElement('div');
  leg.className='legend';

  const pieceTotal=sol.used.reduce((a,b)=>a+b,0);
  const head=document.createElement('div');
  head.className='board-piece-head';

  const title=document.createElement('strong');
  title.textContent=`Pieces - ${pieceTotal}`;

  const done=document.createElement('button');
  done.type='button';
  done.className='board-done';
  done.textContent='Complete Carving';
  done.addEventListener('click',()=>{
    // Use the exact inventory snapshot that produced this solve result.
    // This prevents the completion action from drifting out of sync with
    // the board's displayed piece list.
    const next=inv.map((q,i)=>{
      const used=sol.used[i]||0;
      return Math.max(0,q-used);
    });

    setInputs(next);
    clearSolvedDisplay(`Board ${bi+1} completed. Inventory updated.`);

    // Re-solve only after the updated inventory has been written and saved.
    setTimeout(()=>document.querySelector('#solve').click(),0);
  });

  head.append(title,done);
  leg.appendChild(head);

  sol.used.forEach((u,i)=>{
    if(u){
      let d=document.createElement('div');
      d.textContent=`${u} × ${TYPES[i].name}`;
      leg.appendChild(d);
    }
  });

  box.append(left,leg);
  rr.appendChild(box);
});
renderInventoryLike(document.querySelector('#leftoverPieces'),ans.rem,true);
document.querySelector('#leftoverCard').hidden=false;

// Explicitly reveal both advisor cards before rendering their contents.
// This makes a render error visible instead of silently leaving a card hidden.
document.querySelector('#combineCard').hidden=false;
document.querySelector('#reshapeCard').hidden=false;

try{
  renderCombineAdvisor(inv,ans);
}catch(error){
  console.error('Combine Advisor failed to render:',error);

  const ui=ensureCombineRecommendationUI();
  if(ui){
    ui.card.hidden=false;
    ui.title.textContent='Combine Advisor unavailable';
    ui.reason.textContent='The carving plan is still valid. Refresh after updating the Floating Stone files.';
  }
}

try{
  renderReshapeAdvisor(inv,ans);
}catch(error){
  console.error('Reshape Advisor failed to render:',error);
  const card=document.querySelector('#reshapeCard');
  if(card){
    card.hidden=false;
    const first=card.querySelector(':scope > strong');
    if(first) first.textContent='Reshape Advisor unavailable';
  }
}
};
