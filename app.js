const FNOL_DOCS = [
  {id:'CLM-2024-001',name:'Michael Torres',type:'Property Damage',claimType:'Auto',amount:8400,policyNum:'POL-112233',effectiveDates:'2024-01-01 to 2024-12-31',incidentDate:'2024-11-20',incidentTime:'14:35',location:'Highway 101 Northbound, San Jose, CA',description:'Policyholder rear-ended a vehicle that stopped suddenly in traffic. Minor collision, airbags did not deploy.',claimant:'Michael Torres',thirdParties:'Sarah Johnson',contactDetails:'sarah.johnson@email.com | (408) 555-2341',assetType:'Vehicle',assetId:'VIN 1HGBH41JXMN109186',estimatedDamage:'$8,400',attachments:'photos_accident_scene.zip, police_report.pdf',initialEstimate:'$8,400',scenario:'Auto accident — minor damage',scenarioDesc:'Rear-end collision. Damage under $25,000. All fields present.',icon:'ti-car'},
  {id:'CLM-2024-002',name:'Priya Patel',type:'Property Damage',claimType:'Property',amount:134000,policyNum:'POL-776655',effectiveDates:'2023-06-01 to 2024-05-31',incidentDate:'2024-10-05',incidentTime:'03:12',location:'45 Maple Drive, Austin, TX 78701',description:'Severe storm caused roof collapse and water damage to main floor and basement. Extensive structural damage reported.',claimant:'Priya Patel',thirdParties:'None',contactDetails:'priya.patel@work.com | (512) 555-8890',assetType:'Residential Property',assetId:'PROP-TX-45MAPLE',estimatedDamage:'$134,000',attachments:'inspection_report.pdf, contractor_quote.pdf',initialEstimate:'$134,000',scenario:'Property damage — large claim',scenarioDesc:'Storm damage. $134,000 estimate. Triggers manual review.',icon:'ti-home'},
  {id:'CLM-2024-003',name:'David Kim',type:'Injury',claimType:'Injury',amount:22000,policyNum:'POL-334455',effectiveDates:'2024-03-01 to 2025-02-28',incidentDate:'2024-11-10',incidentTime:'09:20',location:'200 Commerce Street, Nashville, TN',description:'Policyholder slipped on wet floor at a retail store with no warning signs. Injured lower back and right knee. Sought emergency medical attention.',claimant:'David Kim',thirdParties:'Retail Corp Inc.',contactDetails:'legal@retailcorp.com | (615) 555-0011',assetType:'N/A',assetId:'N/A',estimatedDamage:'$22,000',attachments:'medical_report.pdf, ER_discharge.pdf, witness_statement.pdf',initialEstimate:'$22,000',scenario:'Personal injury claim',scenarioDesc:'Slip and fall. Claim type = injury → specialist queue.',icon:'ti-user-exclamation'},
  {id:'CLM-2024-004',name:'Robert Vance',type:'Property Damage',claimType:'Auto',amount:31000,policyNum:'POL-009988',effectiveDates:'2022-09-01 to 2023-08-31',incidentDate:'2024-11-18',incidentTime:'23:45',location:'Uncertain — near downtown',description:'Vehicle totally destroyed in fire. Claimant account is inconsistent with witness reports. Timeline appears staged. Prior claims filed. Circumstances appear fraudulent.',claimant:'Robert Vance',thirdParties:'Unknown',contactDetails:'rvance1990@webmail.net',assetType:'Vehicle',assetId:'VIN 2T1BURHE0JC050801',estimatedDamage:'$31,000',attachments:'None provided',initialEstimate:'$31,000',scenario:'Fraud indicators present',scenarioDesc:'Keywords: inconsistent, staged, fraudulent → investigation flag.',icon:'ti-alert-triangle'},
  {id:'CLM-2024-005',name:'Linda Marsh',type:'Property Damage',claimType:'Property',amount:18500,policyNum:null,effectiveDates:null,incidentDate:'2024-11-22',incidentTime:null,location:'88 Birchwood Lane, Denver, CO',description:'Burst pipe flooded the kitchen and living room. Damage to flooring, cabinets, and appliances.',claimant:'Linda Marsh',thirdParties:null,contactDetails:null,assetType:'Residential Property',assetId:null,estimatedDamage:'$18,500',attachments:null,initialEstimate:'$18,500',scenario:'Incomplete FNOL — missing fields',scenarioDesc:'Missing policy number, effective dates, contact details → manual review.',icon:'ti-file-unknown'},
];

const MANDATORY = ['policyNum','effectiveDates','incidentDate','incidentTime','location','description','claimant','assetType','estimatedDamage','claimType','initialEstimate'];
const FIELD_LABELS = {policyNum:'Policy number',effectiveDates:'Effective dates',incidentDate:'Incident date',incidentTime:'Incident time',location:'Location',description:'Description',claimant:'Claimant',assetType:'Asset type',estimatedDamage:'Estimated damage',claimType:'Claim type',initialEstimate:'Initial estimate'};

function getRoute(doc) {
  if(doc.backendResult) return doc.backendResult.recommendedRoute;
  const desc = (doc.description||'').toLowerCase();
  if(['fraud','inconsistent','staged','suspicious','fraudulent'].some(w=>desc.includes(w))) return 'Investigation Flag';
  if((doc.claimType||'').toLowerCase().includes('injury')) return 'Specialist Queue';
  const missing = MANDATORY.filter(k=>!doc[k]);
  if(missing.length>0) return 'Manual Review';
  if(doc.amount<25000) return 'Fast-track';
  return 'Manual Review';
}

function getRouteReason(doc) {
  if(doc.backendResult) return doc.backendResult.reasoning;
  const desc = (doc.description||'').toLowerCase();
  if(['fraud','inconsistent','staged','suspicious','fraudulent'].some(w=>desc.includes(w))) return 'The claim description contains red-flag keywords (inconsistent, staged, fraudulent). This claim is escalated for investigation before any payout is authorised.';
  if((doc.claimType||'').toLowerCase().includes('injury')) return 'Claim type is classified as personal injury. This requires a specialist adjuster with medical expertise to assess liability and treatment costs.';
  const missing = MANDATORY.filter(k=>!doc[k]);
  if(missing.length>0) return `${missing.length} mandatory field${missing.length>1?'s are':' is'} absent from the FNOL document. The claim is held for manual review until the missing information is provided by the claimant.`;
  if(doc.amount<25000) return `Estimated damage of ${doc.estimatedDamage} is below the $25,000 threshold and all mandatory fields are present. This claim is eligible for the automated fast-track settlement process.`;
  return `Estimated damage of ${doc.estimatedDamage} exceeds the $25,000 fast-track threshold. The claim is routed to manual review for adjuster assessment.`;
}

function getMissing(doc) { 
  if(doc.backendResult) return doc.backendResult.missingFields;
  return MANDATORY.filter(k=>!doc[k]).map(k=>FIELD_LABELS[k]||k); 
}
function routeClass(r) { return r==='Fast-track'?'fast':r==='Investigation Flag'?'flag':r==='Specialist Queue'?'specialist':'manual'; }
function routeIcon(r) { return r==='Fast-track'?'ti-bolt':r==='Investigation Flag'?'ti-alert-triangle':r==='Specialist Queue'?'ti-stethoscope':'ti-user-check'; }
function fmt(n) { return '$'+Number(n).toLocaleString(); }

let processed = [];
let procLog = [];
let chartDonut = null, chartType = null, chartDmg = null;

function goScreen(id) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+id).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach((b,i)=>{
    b.classList.toggle('active',['dashboard','queue','simulate','analytics'][i]===id);
  });
  if(id==='dashboard') renderDashboard();
  if(id==='queue') renderQueue();
  if(id==='analytics') renderAnalytics();
}

function renderDashboard() {
  const total = processed.length;
  const fast = processed.filter(d=>getRoute(d)==='Fast-track').length;
  const flags = processed.filter(d=>getRoute(d)==='Investigation Flag').length;
  const totalAmt = processed.reduce((a,d)=>a+d.amount,0);
  document.getElementById('dash-metrics').innerHTML = `
    <div class="metric"><div class="metric-label">Total claims</div><div class="metric-val">${total}</div><div class="metric-sub">processed this session</div></div>
    <div class="metric"><div class="metric-label">Fast-tracked</div><div class="metric-val">${fast}</div><div class="metric-sub">${total?Math.round(fast/total*100):0}% of total</div></div>
    <div class="metric"><div class="metric-label">Flagged</div><div class="metric-val">${flags}</div><div class="metric-sub">under investigation</div></div>
    <div class="metric"><div class="metric-label">Total exposure</div><div class="metric-val">${total?('$'+(totalAmt/1000).toFixed(0)+'K'):'—'}</div><div class="metric-sub">estimated damage</div></div>`;
  const recent = [...processed].slice(-6).reverse();
  document.getElementById('dash-recent').innerHTML = recent.length?recent.map(d=>{
    const r=getRoute(d),rc=routeClass(r);
    return `<div class="claim-row" onclick="showDetail('${d.id}')"><div class="dot dot-${rc}"></div><div class="claim-id">${d.id}</div><div class="claim-name">${d.name}</div><span class="queue-badge badge-${rc}" style="font-size:11px">${r}</span><div class="claim-amt">${fmt(d.amount)}</div></div>`;
  }).join(''):`<div class="empty">No claims processed yet.<br>Go to Simulate to start.</div>`;
  renderDonut();
}

function renderDonut() {
  if(!processed.length){if(chartDonut){chartDonut.destroy();chartDonut=null;}return;}
  const counts = {Fast:0,Manual:0,Flag:0,Spec:0};
  processed.forEach(d=>{const r=getRoute(d);if(r==='Fast-track')counts.Fast++;else if(r==='Investigation Flag')counts.Flag++;else if(r==='Specialist Queue')counts.Spec++;else counts.Manual++;});
  const data={labels:['Fast-track','Manual review','Invest. flag','Specialist'],datasets:[{data:[counts.Fast,counts.Manual,counts.Flag,counts.Spec],backgroundColor:['#16a34a','#d97706','#dc2626','#2563eb'],borderWidth:0}]};
  if(chartDonut)chartDonut.destroy();
  chartDonut=new Chart(document.getElementById('donutChart'),{type:'doughnut',data,options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},cutout:'65%'}});
}

function renderQueue() {
  const filter = document.getElementById('filter-route').value;
  const shown = filter?processed.filter(d=>getRoute(d)===filter):processed;
  document.getElementById('queue-list').innerHTML = shown.length?shown.slice().reverse().map(d=>{
    const r=getRoute(d),rc=routeClass(r);
    return `<div class="claim-row" onclick="showDetail('${d.id}')"><div class="dot dot-${rc}"></div><div class="claim-id">${d.id}</div><div class="claim-name">${d.name}</div><div style="flex:1;color:var(--color-text-tertiary);font-size:13px">${d.scenario}</div><span class="queue-badge badge-${rc}">${r}</span><div class="claim-amt">${fmt(d.amount)}</div></div>`;
  }).join(''):`<div class="empty">No claims in this queue.</div>`;
}

function renderFnolCards() {
  document.getElementById('fnol-cards').innerHTML = FNOL_DOCS.map((d,i)=>{
    const alreadyDone = processed.find(p=>p.id===d.id);
    const r=alreadyDone?getRoute(d):null;
    const rc=r?routeClass(r):'new';
    return `<div class="claim-row" style="margin-bottom:10px;padding:14px 18px;border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-lg)" onclick="runSim(${i})">
      <div style="width:48px;height:48px;border-radius:50%;background:var(--color-background-secondary);display:flex;align-items:center;justify-content:center;flex-shrink:0"><i class="ti ${d.icon}" aria-hidden="true" style="font-size:24px;color:var(--color-text-secondary)"></i></div>
      <div style="flex:1;min-width:0;margin-left:14px">
        <div style="font-size:15px;font-weight:600;color:var(--color-text-primary)">${d.scenario}</div>
        <div style="font-size:14px;color:var(--color-text-secondary);margin-top:4px">${d.scenarioDesc}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px">${fmt(d.amount)}</div>
        ${alreadyDone?`<span class="queue-badge badge-${rc}" style="font-size:12px">${r}</span>`:`<span class="tag-new">Not processed</span>`}
      </div>
    </div>`;
  }).join('');
}

const PIPE_STEPS = [
  {icon:'ti-file-text',label:'Ingest'},
  {icon:'ti-scan',label:'Extract'},
  {icon:'ti-checklist',label:'Validate'},
  {icon:'ti-route',label:'Route'},
  {icon:'ti-check',label:'Complete'}
];

const SIM_MSGS = [
  'Ingesting FNOL document…',
  'Extracting policy and incident fields…',
  'Validating mandatory fields…',
  'Applying routing rules…',
  'Assigning to queue…'
];

function setPipeStep(step) {
  document.getElementById('pipeline-steps').innerHTML = PIPE_STEPS.map((s,i)=>`
    <div class="pipe-step ${i<step?'done-step':i===step?'active-step':''}">
      <div class="pipe-icon"><i class="ti ${s.icon}" aria-hidden="true"></i></div>
      <div class="pipe-label">${s.label}</div>
    </div>`).join('');
}

async function runSim(idx) {
  const doc = FNOL_DOCS[idx];
  document.getElementById('sim-pipeline').style.display='block';
  document.getElementById('sim-result').innerHTML='';
  document.getElementById('proc-anim').style.display='block';
  renderFnolCards();

  for(let step=0;step<5;step++){
    setPipeStep(step);
    document.getElementById('proc-msg').textContent=SIM_MSGS[step];
    await delay(700+Math.random()*400);
  }
  setPipeStep(5);
  document.getElementById('proc-anim').style.display='none';

  if(!processed.find(p=>p.id===doc.id)) {
    processed.push(doc);
    const now=new Date();
    procLog.push({time:now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'}),msg:`${doc.id} — ${doc.name} → ${getRoute(doc)}`});
  }

  const r=getRoute(doc),rc=routeClass(r),missing=getMissing(doc);
  const reason=getRouteReason(doc);
  document.getElementById('sim-result').innerHTML = `
    <div class="route-banner rb-${rc}" style="margin-bottom: 20px; padding: 20px;">
      <i class="ti ${routeIcon(r)} rb-icon" aria-hidden="true" style="font-size: 28px;"></i>
      <div style="flex:1">
        <div class="rb-label" style="font-size: 18px; margin-bottom: 6px;">Decision: ${r}</div>
        <div class="rb-reason" style="font-size: 14px; line-height: 1.5;">${reason}</div>
      </div>
    </div>
    ${missing.length ? `<div style="background: #fef2f2; border: 1px solid #f87171; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
      <div style="display: flex; align-items: center; color: #b91c1c; font-weight: 600; margin-bottom: 12px; font-size: 15px;">
        <i class="ti ti-alert-circle" aria-hidden="true" style="font-size:20px; margin-right:8px;"></i> Missing Required Information
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        ${missing.map(m => `<span style="background: white; border: 1px solid #fca5a5; color: #b91c1c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">${m}</span>`).join('')}
      </div>
    </div>` : ''}
    <div style="background: white; border: 1px solid var(--color-border-secondary); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
      <div style="font-size: 16px; font-weight: 600; color: var(--color-text-primary); margin-bottom: 16px;">Claim Summary</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
        ${renderFieldGroup('Policy & Claimant', {policyNum: doc.policyNum, claimant: doc.claimant, contactDetails: doc.contactDetails})}
        ${renderFieldGroup('Incident', {incidentDate: doc.incidentDate, location: doc.location, description: doc.description})}
        ${renderFieldGroup('Damage & Claim', {assetType: doc.assetType, estimatedDamage: doc.estimatedDamage, claimType: doc.claimType})}
      </div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <button class="btn-sim btn-primary" onclick="goScreen('queue')"><i class="ti ti-list" aria-hidden="true"></i> View in queue</button>
      <button class="btn-sim" onclick="renderFnolCards();document.getElementById('sim-pipeline').style.display='none'"><i class="ti ti-refresh" aria-hidden="true"></i> Process another</button>
    </div>`;
  renderFnolCards();
}

function renderFieldGroup(label, fields) {
  const validFields = Object.entries(fields).filter(([k,v]) => v && v !== '—');
  if (validFields.length === 0) return '';
  return `<div style="background: var(--color-background-secondary); border-radius: 8px; padding: 16px;">
    <div style="font-size:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-text-tertiary); margin-bottom:12px;">${label}</div>
    ${validFields.map(([k,v])=>`<div style="margin-bottom:8px; font-size:14px;"><div style="color:var(--color-text-secondary); margin-bottom:2px;">${FIELD_LABELS[k]||k}</div><div style="font-weight:500; color:var(--color-text-primary);">${v}</div></div>`).join('')}
  </div>`;
}

function showDetail(id) {
  const doc = processed.find(d=>d.id===id); if(!doc) return;
  const r=getRoute(doc),rc=routeClass(r),missing=getMissing(doc);
  document.querySelector('.nav').style.display='flex';
  const s=document.getElementById('screen-detail');
  s.innerHTML=`
    <button class="back-btn" onclick="history.back();renderQueue();goScreen('queue')"><i class="ti ti-arrow-left" aria-hidden="true"></i> Back to queue</button>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem">
      <div style="font-size:24px;font-weight:600;color:var(--color-text-primary)">${doc.id}</div>
      <span class="queue-badge badge-${rc}">${r}</span>
    </div>
    <div class="route-banner rb-${rc}" style="margin-bottom: 20px; padding: 20px;">
      <i class="ti ${routeIcon(r)} rb-icon" aria-hidden="true" style="font-size: 28px;"></i>
      <div style="flex:1">
        <div class="rb-label" style="font-size: 18px; margin-bottom: 6px;">Decision: ${r}</div>
        <div class="rb-reason" style="font-size: 14px; line-height: 1.5;">${getRouteReason(doc)}</div>
      </div>
    </div>
    ${missing.length ? `<div style="background: #fef2f2; border: 1px solid #f87171; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
      <div style="display: flex; align-items: center; color: #b91c1c; font-weight: 600; margin-bottom: 12px; font-size: 15px;">
        <i class="ti ti-alert-circle" aria-hidden="true" style="font-size:20px; margin-right:8px;"></i> Missing Required Information
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        ${missing.map(m => `<span style="background: white; border: 1px solid #fca5a5; color: #b91c1c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">${m}</span>`).join('')}
      </div>
    </div>` : ''}
    <div style="background: white; border: 1px solid var(--color-border-secondary); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
      <div class="detail-header" style="border-bottom: 1px solid var(--color-border-secondary); padding-bottom: 16px; margin-bottom: 16px;">
        <div style="width:48px;height:48px;border-radius:50%;background:var(--color-background-secondary);display:flex;align-items:center;justify-content:center"><i class="ti ti-user" aria-hidden="true" style="font-size:24px;color:var(--color-text-secondary)"></i></div>
        <div class="detail-title" style="font-size: 20px;">${doc.name}</div>
        <div style="flex:1"></div>
        <div style="font-size:20px;font-weight:600">${fmt(doc.amount)}</div>
      </div>
      <div class="detail-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
        ${renderFieldGroup('Policy & Claimant', {policyNum: doc.policyNum, claimant: doc.claimant, contactDetails: doc.contactDetails})}
        ${renderFieldGroup('Incident', {incidentDate: doc.incidentDate, location: doc.location, description: doc.description})}
        ${renderFieldGroup('Damage & Claim', {assetType: doc.assetType, estimatedDamage: doc.estimatedDamage, claimType: doc.claimType})}
      </div>
    </div>`;
  document.querySelectorAll('.screen').forEach(sc=>sc.classList.remove('active'));
  s.classList.add('active');
}

function renderAnalytics() {
  const total=processed.length;
  const totalAmt=processed.reduce((a,d)=>a+d.amount,0);
  const avgAmt=total?Math.round(totalAmt/total):0;
  const flagged=processed.filter(d=>getRoute(d)==='Investigation Flag').length;
  document.getElementById('analytics-metrics').innerHTML=`
    <div class="metric"><div class="metric-label">Claims processed</div><div class="metric-val">${total}</div></div>
    <div class="metric"><div class="metric-label">Avg. damage</div><div class="metric-val">${total?('$'+avgAmt.toLocaleString()):'—'}</div></div>
    <div class="metric"><div class="metric-label">Fraud rate</div><div class="metric-val">${total?Math.round(flagged/total*100)+'%':'—'}</div></div>
    <div class="metric"><div class="metric-label">Total exposure</div><div class="metric-val">${total?('$'+(totalAmt/1000).toFixed(0)+'K'):'—'}</div></div>`;
  renderTypeChart(); renderDmgChart();
  const logEl=document.getElementById('proc-log');
  logEl.innerHTML=procLog.length?[...procLog].reverse().map(l=>`<div class="log-line"><span class="log-time">${l.time}</span><span class="log-msg">${l.msg}</span></div>`).join(''):`<div style="font-size:14px;color:var(--color-text-tertiary);padding:16px 0;text-align:center">No processing events yet.</div>`;
}

function renderTypeChart() {
  const types=['Property','Auto','Injury','Other'];
  const counts=types.map(t=>processed.filter(d=>d.claimType===t||(!['Property','Auto','Injury'].includes(d.claimType)&&t==='Other')).length);
  if(chartType)chartType.destroy();
  chartType=new Chart(document.getElementById('typeChart'),{type:'bar',data:{labels:types,datasets:[{data:counts,backgroundColor:['#2563eb','#d97706','#dc2626','#64748b'],borderWidth:0,borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false}},y:{grid:{color:'rgba(128,128,128,.08)'},ticks:{stepSize:1}}}}});
}

function renderDmgChart() {
  const buckets=['<$10K','$10K–25K','$25K–50K','$50K+'];
  const counts=[processed.filter(d=>d.amount<10000).length,processed.filter(d=>d.amount>=10000&&d.amount<25000).length,processed.filter(d=>d.amount>=25000&&d.amount<50000).length,processed.filter(d=>d.amount>=50000).length];
  if(chartDmg)chartDmg.destroy();
  chartDmg=new Chart(document.getElementById('dmgChart'),{type:'bar',data:{labels:buckets,datasets:[{data:counts,backgroundColor:['#16a34a','#d97706','#ea580c','#dc2626'],borderWidth:0,borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false}},y:{grid:{color:'rgba(128,128,128,.08)'},ticks:{stepSize:1}}}}});
}

function delay(ms){return new Promise(r=>setTimeout(r,ms));}

async function handleRealUpload(event) {
  const fileInput = event.target;
  if (!fileInput.files || fileInput.files.length === 0) return;
  const file = fileInput.files[0];
  
  // Show pipeline and loading
  document.getElementById('sim-pipeline').style.display='block';
  document.getElementById('sim-result').innerHTML='';
  document.getElementById('proc-anim').style.display='block';
  
  setPipeStep(0);
  document.getElementById('proc-msg').textContent=`Uploading ${file.name} to backend…`;
  
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch('http://127.0.0.1:8000/upload-claim', {
      method: 'POST',
      body: formData
    });
    
    setPipeStep(2);
    document.getElementById('proc-msg').textContent='Backend processing complete. Parsing response…';
    
    if (!response.ok) {
        let errorData = "Unknown Error";
        try { errorData = (await response.json()).detail || response.statusText; } catch(e){}
        throw new Error(errorData);
    }
    
    const data = await response.json();
    setPipeStep(5);
    document.getElementById('proc-anim').style.display='none';
    
    // Process backend data
    renderBackendResult(data, file.name);
    
  } catch (err) {
    document.getElementById('proc-anim').style.display='none';
    document.getElementById('sim-result').innerHTML = `
      <div class="route-banner rb-flag">
        <i class="ti ti-alert-triangle rb-icon" aria-hidden="true"></i>
        <div style="flex:1">
          <div class="rb-label">Error processing file</div>
          <div class="rb-reason">${err.message}</div>
        </div>
      </div>
    `;
  }
  
  // Reset input
  fileInput.value = '';
}

function renderBackendResult(data, filename) {
  const ef = data.extractedFields;
  const policyNum = ef.policy_information.policy_number;
  const effectiveDates = ef.policy_information.effective_dates;
  const claimantName = ef.involved_parties.claimant || ef.policy_information.policyholder_name || "Unknown Claimant";
  const claimTypeStr = ef.other.claim_type || "Unknown";
  const estimatedDmgStr = ef.asset_details.estimated_damage ? '$' + Number(ef.asset_details.estimated_damage).toLocaleString() : null;
  const amountNum = ef.asset_details.estimated_damage || 0;

  const doc = {
      id: 'API-' + Math.floor(1000 + Math.random() * 9000),
      name: claimantName,
      type: claimTypeStr,
      claimType: claimTypeStr,
      amount: amountNum,
      policyNum: policyNum,
      effectiveDates: effectiveDates,
      incidentDate: ef.incident_information.incident_date,
      incidentTime: ef.incident_information.incident_time,
      location: ef.incident_information.incident_location,
      description: ef.incident_information.incident_description,
      claimant: ef.involved_parties.claimant,
      thirdParties: ef.involved_parties.third_parties,
      contactDetails: ef.involved_parties.contact_details,
      assetType: ef.asset_details.asset_type,
      assetId: ef.asset_details.asset_id,
      estimatedDamage: estimatedDmgStr,
      attachments: (ef.other.attachments && ef.other.attachments.length) ? ef.other.attachments.join(', ') : null,
      initialEstimate: ef.other.initial_estimate ? '$' + Number(ef.other.initial_estimate).toLocaleString() : null,
      scenario: 'Live API Upload',
      scenarioDesc: `File: ${filename}`,
      icon: 'ti-cloud-upload',
      backendResult: data
  };

  processed.push(doc);
  const now = new Date();
  procLog.push({time: now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'}), msg: `${doc.id} — ${doc.name} → ${getRoute(doc)} (API)`});

  const r = getRoute(doc);
  const rc = routeClass(r);
  const missing = getMissing(doc);
  const reason = getRouteReason(doc);

  document.getElementById('sim-result').innerHTML = `
    <div class="route-banner rb-${rc}" style="margin-bottom: 20px; padding: 20px;">
      <i class="ti ${routeIcon(r)} rb-icon" aria-hidden="true" style="font-size: 28px;"></i>
      <div style="flex:1">
        <div class="rb-label" style="font-size: 18px; margin-bottom: 6px;">Decision: ${r}</div>
        <div class="rb-reason" style="font-size: 14px; line-height: 1.5;">${reason}</div>
      </div>
    </div>
    ${missing.length ? `<div style="background: #fef2f2; border: 1px solid #f87171; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
      <div style="display: flex; align-items: center; color: #b91c1c; font-weight: 600; margin-bottom: 12px; font-size: 15px;">
        <i class="ti ti-alert-circle" aria-hidden="true" style="font-size:20px; margin-right:8px;"></i> Missing Required Information
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        ${missing.map(m => `<span style="background: white; border: 1px solid #fca5a5; color: #b91c1c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">${m}</span>`).join('')}
      </div>
    </div>` : ''}
    <div style="background: white; border: 1px solid var(--color-border-secondary); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
      <div style="font-size: 16px; font-weight: 600; color: var(--color-text-primary); margin-bottom: 16px;">Claim Summary</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
        ${renderFieldGroup('Policy & Claimant', {policyNum: doc.policyNum, claimant: doc.claimant, contactDetails: doc.contactDetails})}
        ${renderFieldGroup('Incident', {incidentDate: doc.incidentDate, location: doc.location, description: doc.description})}
        ${renderFieldGroup('Damage & Claim', {assetType: doc.assetType, estimatedDamage: doc.estimatedDamage, claimType: doc.claimType})}
      </div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <button class="btn-sim btn-primary" onclick="goScreen('queue')"><i class="ti ti-list" aria-hidden="true"></i> View in queue</button>
      <button class="btn-sim" onclick="document.getElementById('sim-pipeline').style.display='none'"><i class="ti ti-refresh" aria-hidden="true"></i> Clear result</button>
    </div>`;
  renderFnolCards();
}

// Init
renderFnolCards();
renderDashboard();
