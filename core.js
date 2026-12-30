(function(root){
'use strict';
const NS='MotionMark',VERSION='1.0.0',STORAGE='motionmark-vla-workspace-v1';
const labels=['Idle','Reach','Grasp','Failed grasp','Recovery','Transport','Place','Release','Pull'];
const labelColor={'Idle':'#8493a9','Reach':'#44a6eb','Grasp':'#ecae58','Failed grasp':'#f47786','Recovery':'#db8ce8','Transport':'#53cdb1','Place':'#8dc878','Release':'#ad9af0','Pull':'#53cdb1'};
const actor='Robotic gripper';
const clone=x=>JSON.parse(JSON.stringify(x));
const ref=(start,end,label,object,location,caption)=>({start,end,label,object,location,actor,caption});
const clips=[
{id:'SYN-001',title:'Cube to tray',category:'Object manipulation',duration:8,scene:'cube',objects:['Blue cube','Tray','No object'],locations:['Left work area','In motion','Tray','Above table'],description:'A robotic gripper picks up a blue cube and places it on a tray.',reference:[
ref(0,1,'Idle','No object','Above table','The open gripper stays still above the table.'),
ref(1,2.5,'Reach','Blue cube','Left work area','The open gripper moves toward the blue cube.'),
ref(2.5,3,'Grasp','Blue cube','Left work area','The gripper closes around the blue cube.'),
ref(3,5.5,'Transport','Blue cube','In motion','The gripper carries the blue cube toward the tray.'),
ref(5.5,6.5,'Place','Blue cube','Tray','The gripper lowers the blue cube onto the tray.'),
ref(6.5,7,'Release','Blue cube','Tray','The gripper opens and leaves the blue cube on the tray.'),
ref(7,8,'Idle','No object','Above table','The open gripper remains still above the tray.')
]},
{id:'SYN-002',title:'Recover a missed grasp',category:'Failure & recovery',duration:9,scene:'recovery',objects:['Amber block','Tray','No object'],locations:['Left work area','In motion','Tray','Above table'],description:'The gripper initially misses an amber block, then moves back and grasps it correctly.',reference:[
ref(0,1.5,'Reach','Amber block','Left work area','The open gripper approaches the amber block from above.'),
ref(1.5,2.5,'Failed grasp','Amber block','Left work area','The gripper closes beside the amber block; the block does not move.'),
ref(2.5,3.5,'Recovery','Amber block','Left work area','The gripper reopens and moves toward the amber block.'),
ref(3.5,4.5,'Grasp','Amber block','Left work area','The gripper closes around the amber block.'),
ref(4.5,6.5,'Transport','Amber block','In motion','The gripper lifts and carries the amber block toward the tray.'),
ref(6.5,7.5,'Place','Amber block','Tray','The gripper lowers the amber block onto the tray.'),
ref(7.5,8,'Release','Amber block','Tray','The gripper opens and releases the amber block.'),
ref(8,9,'Idle','No object','Above table','The open gripper remains still above the tray.')
]},
{id:'SYN-003',title:'Open a sliding drawer',category:'Tool interaction',duration:8,scene:'drawer',objects:['Drawer handle','Drawer','No object'],locations:['Cabinet front','In motion','Drawer front','Above table'],description:'A gripper reaches the handle, pulls open a sliding drawer, and releases.',reference:[
ref(0,1.5,'Reach','Drawer handle','Cabinet front','The open gripper moves toward the drawer handle.'),
ref(1.5,2.5,'Grasp','Drawer handle','Cabinet front','The gripper closes around the drawer handle.'),
ref(2.5,5.5,'Pull','Drawer handle','In motion','The gripper pulls the drawer handle toward the left and the drawer slides open.'),
ref(5.5,6.5,'Release','Drawer handle','Drawer front','The gripper opens at the drawer handle, leaving the drawer open.'),
ref(6.5,8,'Idle','No object','Above table','The open gripper remains still beside the drawer.')
]}];
function fromRef(clip){return clip.reference.map((s,i)=>({...clone(s),id:'seg-'+(i+1),origin:'script_reference'}))}
function initial(clip,index){
 const s=fromRef(clip).map(r=>({...r,origin:'mock_suggestion'}));
 if(index===0){s[1].end=2.25;s[2].caption='The gripper prepares to improve efficiency.';s[3].label='Reach';s[3].caption='The gripper reaches for a red block.';}
 if(index===1){s[1].label='Grasp';s[1].caption='The gripper successfully picks up the block.';s[2].start=2.25;s[5].object='No object';}
 if(index===2){s[2].caption='The robot intends to access tools inside.';s[3].start=5.75;}
 return s;
}
function seed(){return {version:VERSION,clips:Object.fromEntries(clips.map((c,i)=>[c.id,{segments:initial(c,i),status:'Draft',seq:c.reference.length+1,checks:{},flag:null,audit:[]}]))};}
function audit(st,kind,detail){st.audit.unshift({time:new Date().toISOString(),kind,detail});}
function resetReview(st){st.status='Draft';st.checks={};}
function clip(id){return clips.find(c=>c.id===id);}
function addSegment(st,row){const id='seg-'+st.seq++;const added={...row,id,origin:'manual_annotation'};st.segments.push(added);resetReview(st);audit(st,'Segment added',clone(added));return id;}
function updateSegment(st,id,row){const i=st.segments.findIndex(s=>s.id===id);if(i<0)throw Error('Segment no longer exists.');const before=clone(st.segments[i]);const after={...row,id,origin:'manual_review'};st.segments[i]=after;resetReview(st);const changed=['start','end','label','object','location','actor','caption'].some(k=>before[k]!==after[k]);audit(st,changed?'Segment corrected':'Segment confirmed',{before,after:clone(after)});}
function removeSegment(st,id){const i=st.segments.findIndex(s=>s.id===id);if(i<0)throw Error('Segment no longer exists.');const [removed]=st.segments.splice(i,1);resetReview(st);audit(st,'Segment removed',clone(removed));}
function loadReference(st,c){const before=clone(st.segments);st.segments=fromRef(c);st.seq=c.reference.length+1;resetReview(st);audit(st,'Script reference loaded',{replacedSegments:before.length,segments:st.segments.length});}
function resetClip(st,c){const index=clips.indexOf(c);st.segments=initial(c,index);st.seq=c.reference.length+1;st.flag=null;resetReview(st);audit(st,'Mock draft restored','Original intentionally imperfect practice labels restored.');}
function setFlag(st,note){const flag=String(note).trim();if(!flag)throw Error('Enter the ambiguous detail or issue.');st.flag=flag;resetReview(st);audit(st,'Flag raised',flag);}
function resolveFlag(st,note){if(!st.flag)throw Error('No open flag.');if(!String(note).trim())throw Error('Enter how the issue was resolved.');audit(st,'Flag resolved',{flag:st.flag,resolution:String(note).trim()});st.flag=null;resetReview(st);}
const difference=(x,y)=>Math.abs(Number(x)-Number(y));
function quality(c,st){
 const issues=[],segments=[...st.segments].sort((a,b)=>Number(a.start)-Number(b.start)||Number(a.end)-Number(b.end));
 const add=(kind,text,segmentId=null)=>issues.push({kind,text,segmentId});
 if(!segments.length)add('Coverage','No segments. Annotate the full clip.');
 let prevEnd=0,valid=[],used=new Set;
 for(const s of segments){
  if(!s.id||used.has(s.id))add('Structure','Missing or duplicate segment identifier.',s.id);used.add(s.id);
  if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<0||s.end>c.duration||s.end-s.start<.2-1e-8){add('Timing','Use numeric times within the clip and a duration of at least 0.20 s.',s.id);continue;}
  if(s.start>prevEnd+.05+1e-8)add('Coverage','Gap from '+prevEnd.toFixed(2)+' to '+s.start.toFixed(2)+' s.',s.id);
  if(s.start<prevEnd-.05-1e-8)add('Coverage','Overlap of '+(prevEnd-s.start).toFixed(2)+' s.',s.id);
  prevEnd=Math.max(prevEnd,s.end);valid.push(s);
  if(!labels.includes(s.label))add('Terminology','Select an action from the controlled vocabulary.',s.id);
  if(!c.objects.includes(s.object))add('Terminology','Select a valid clip object.',s.id);
  if(!c.locations.includes(s.location))add('Context','Select a valid clip location.',s.id);
  if(s.actor!==actor)add('Context','Actor must be the visible robotic gripper.',s.id);
  if(!s.caption||String(s.caption).trim().length<12)add('Caption','Write a self-contained description of visible motion.',s.id);
  if(/\b(intends? to|wants? to|tries? to|probably|perhaps|efficiency|because it|believes?)\b/i.test(s.caption||''))add('Caption','Caption may infer intent or motive; describe only observable action.',s.id);
  if(s.caption&&!/[.!?]$/.test(s.caption.trim()))add('Caption','End the caption with punctuation.',s.id);
  if(s.label==='Idle'&&s.object!=='No object')add('Terminology','Use No object for idle segments in this dataset.',s.id);
 }
 if(prevEnd<c.duration-.05-1e-8)add('Coverage','Clip ends with a gap from '+prevEnd.toFixed(2)+' to '+c.duration.toFixed(2)+' s.');
 // Calibration is deterministic because the media was authored with known event timing.
 const pairings=[];
 for(const r of c.reference){
  let available=valid.filter(s=>!pairings.some(p=>p.segment===s.id));
  let near=available.sort((a,b)=>(difference(a.start,r.start)+difference(a.end,r.end))-(difference(b.start,r.start)+difference(b.end,r.end)))[0];
  if(!near||difference(near.start,r.start)>.25+1e-8||difference(near.end,r.end)>.25+1e-8){add('Calibration','No matching segment at '+r.start.toFixed(2)+'–'+r.end.toFixed(2)+' s ('+r.label+').');continue;}
  pairings.push({segment:near.id,reference:r});
  if(near.label!==r.label)add('Action','At '+r.start.toFixed(2)+'–'+r.end.toFixed(2)+' s, the scripted event is '+r.label+'.',near.id);
  if(near.object!==r.object)add('Object','Expected visible object: '+r.object+'.',near.id);
  if(near.location!==r.location)add('Context','Expected scripted location: '+r.location+'.',near.id);
  if(near.caption&&r.object!=='No object'&&!near.caption.toLowerCase().includes(r.object.toLowerCase()))add('Caption','Use the dataset object name "'+r.object+'" in the caption.',near.id);
  if(near.caption&&!/\bgripper\b/i.test(near.caption))add('Caption','Identify the visible actor as the gripper.',near.id);
 }
 valid.filter(s=>!pairings.some(p=>p.segment===s.id)).forEach(s=>add('Calibration','This segment does not match a distinct scripted event within ±0.25 s.',s.id));
 if(st.flag)add('Escalation','Open reviewer flag: '+st.flag);
 const interval=valid.map(s=>[s.start,s.end]).sort((a,b)=>a[0]-b[0]);let union=0,last=0;
 for(const [start,end] of interval){const a=Math.max(0,start),b=Math.min(c.duration,end);if(b>a){union+=Math.max(0,b-Math.max(a,last));last=Math.max(last,b);}}
 return {issues,coverage:Math.min(100,Math.round(100*union/c.duration)),matched:pairings.length,referenceCount:c.reference.length,structuralPass:issues.length===0};
}
const checkKeys=['captions','terminology','timing','edgeCases'];
function approve(st,c,checks){const q=quality(c,st);if(q.issues.length)throw Error('Resolve all quality issues first.');if(!checkKeys.every(k=>checks[k]===true))throw Error('Complete all reviewer checks.');st.checks=clone(checks);st.status='Approved';audit(st,'Review approved','Deterministic checks passed; all four human reviewer confirmations selected.');}
function markReview(st){resetReview(st);audit(st,'Review reopened','Approval removed for editing.');}
function ordered(st){return [...st.segments].sort((a,b)=>a.start-b.start||a.end-b.end);}
function exportData(state,approvedOnly){
 const data=clips.filter(c=>!approvedOnly||state.clips[c.id].status==='Approved').map(c=>({clip_id:c.id,title:c.title,category:c.category,scene:c.scene,duration_seconds:c.duration,review_status:state.clips[c.id].status,reviewer_checklist:clone(state.clips[c.id].checks),open_flag:state.clips[c.id].flag,annotations:ordered(state.clips[c.id]).map(s=>({segment_id:s.id,start_seconds:s.start,end_seconds:s.end,action:s.label,actor:s.actor,object:s.object,location:s.location,caption:s.caption,provenance:s.origin})),qa:quality(c,state.clips[c.id]),review_audit:clone(state.clips[c.id].audit)}));
 return {schema_version:'1.0',dataset:'MotionMark synthetic scripted motion',media_provenance:'Original procedural vector scenes; no recorded video or real people.',annotation_provenance:'Seed labels are intentionally imperfect scripted mock suggestions, not AI output. Script reference is deterministic. User edits are manual review.',scope:'Independent, AI-assisted portfolio prototype; not production data or employer-affiliated.',exported_at:new Date().toISOString(),clips:data};
}
function csv(rows){return '\uFEFF'+rows.map(row=>row.map(v=>{let t=String(v??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
function exportCsv(payload){return csv([['clip_id','clip_title','review_status','segment_id','start_seconds','end_seconds','action','actor','object','location','caption','provenance'],...payload.clips.flatMap(c=>c.annotations.map(a=>[c.clip_id,c.title,c.review_status,a.segment_id,a.start_seconds,a.end_seconds,a.action,a.actor,a.object,a.location,a.caption,a.provenance]))]);}
const api={NS,VERSION,STORAGE,labels,labelColor,actor,clips,clip,clone,seed,initial,fromRef,addSegment,updateSegment,removeSegment,loadReference,resetClip,setFlag,resolveFlag,quality,checkKeys,approve,markReview,ordered,exportData,exportCsv};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MM=api;
})(typeof window==='undefined'?globalThis:window);
