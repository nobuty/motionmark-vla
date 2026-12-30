'use strict';
const assert=require('node:assert/strict'),M=require('./core.js'),S=require('./scene.js');
const tests=[];
function test(name,fn){fn();tests.push(name);console.log('PASS',name);}
const c=M.clips[0];
test('all three seeds intentionally contain issues; all three script-reference sets pass deterministic QA',()=>{
 for(const c of M.clips){const s=M.seed().clips[c.id];assert(M.quality(c,s).issues.length>0);M.loadReference(s,c);const q=M.quality(c,s);assert.equal(q.issues.length,0);assert.equal(q.coverage,100);assert.equal(q.matched,c.reference.length);assert.equal(s.status,'Draft');}
});
test('correct actual seed errors manually without auto-loading the reference',()=>{
 const s=M.seed().clips[c.id];
 const r=s.segments.find(x=>x.id==='seg-2');M.updateSegment(s,r.id,{...r,end:2.5});
 const r2=s.segments.find(x=>x.id==='seg-3');M.updateSegment(s,r2.id,{...r2,caption:'The gripper closes around the blue cube.'});
 const r3=s.segments.find(x=>x.id==='seg-4');M.updateSegment(s,r3.id,{...r3,label:'Transport',caption:'The gripper carries the blue cube toward the tray.'});
 assert.equal(M.quality(c,s).issues.length,0);assert.equal(s.audit.filter(a=>a.kind==='Segment corrected').length,3);
 assert.equal(s.segments.find(x=>x.id==='seg-4').origin,'manual_review');assert.equal(s.status,'Draft');
});
test('failed grasp and recovery remain distinct scripted events',()=>{
 const c=M.clips[1],s=M.seed().clips[c.id];assert(M.quality(c,s).issues.some(i=>i.kind==='Action'&&i.text.includes('Failed grasp')));
 M.loadReference(s,c);assert(s.segments.some(s=>s.label==='Failed grasp'));assert(s.segments.some(s=>s.label==='Recovery'));
 assert.equal(M.quality(c,s).issues.length,0);
});
test('overlap and uncovered gap are detected, even with otherwise complete percentage',()=>{
 const s=M.seed().clips[c.id];M.loadReference(s,c);s.segments[1].start=.5;assert(M.quality(c,s).issues.some(i=>i.text.includes('Overlap')));
 s.segments[1].start=1.3;assert(M.quality(c,s).issues.some(i=>i.text.includes('Gap')));
});
test('out-of-bounds, too-short, invalid, duplicate and missing reference segments are rejected',()=>{
 const s=M.seed().clips[c.id];M.loadReference(s,c);s.segments[0].start=-1;s.segments[1].end=1.05;s.segments[2].id=s.segments[1].id;
 assert(M.quality(c,s).issues.some(i=>i.kind==='Structure'));assert(M.quality(c,s).issues.some(i=>i.kind==='Timing'));assert(M.quality(c,s).issues.some(i=>i.kind==='Calibration'));
});
test('caption and structured object mismatches are flagged; no semantic-AI claim',()=>{
 const s=M.seed().clips[c.id];M.loadReference(s,c);s.segments[2].caption='The robot probably wants to pick up a red object';
 const q=M.quality(c,s);assert(q.issues.some(i=>i.kind==='Caption'&&i.text.includes('object name')));assert(q.issues.some(i=>i.kind==='Caption'&&i.text.includes('infer')));assert(q.issues.some(i=>i.kind==='Caption'&&i.text.includes('punctuation')));
});
test('review approval requires QA, full human checklist and no unresolved flag',()=>{
 const s=M.seed().clips[c.id],checks=Object.fromEntries(M.checkKeys.map(k=>[k,true]));assert.throws(()=>M.approve(s,c,checks),/quality/);
 M.loadReference(s,c);assert.throws(()=>M.approve(s,c,{}),/reviewer checks/);M.setFlag(s,'Check the moment grasp closes.');assert.throws(()=>M.approve(s,c,checks),/quality/);
 M.resolveFlag(s,'Scrubbed to 3.00 s and confirmed the visual contact.');M.approve(s,c,checks);assert.equal(s.status,'Approved');assert(s.audit.some(a=>a.kind==='Flag resolved'));assert(s.audit.some(a=>a.kind==='Review approved'));
 M.updateSegment(s,'seg-2',{...s.segments[1],caption:'The open gripper moves toward the blue cube.'});assert.equal(s.status,'Draft');assert.deepEqual(s.checks,{});
});
test('add, remove, review reopening and resetting are audit recorded',()=>{
 const s=M.seed().clips[c.id];const id=M.addSegment(s,{...c.reference[0]});assert(s.segments.some(a=>a.id===id&&a.origin==='manual_annotation'));M.removeSegment(s,id);assert(!s.segments.some(a=>a.id===id));M.loadReference(s,c);M.approve(s,c,Object.fromEntries(M.checkKeys.map(k=>[k,true])));M.markReview(s);assert.equal(s.status,'Draft');M.resetClip(s,c);assert(M.quality(c,s).issues.length>0);assert(s.audit.length>=6);
});
test('approved-only and full exports retain distinct statuses/provenance, include audit, CSV quoting',()=>{
 const state=M.seed();assert.equal(M.exportData(state,true).clips.length,0);const s=state.clips[c.id];M.loadReference(s,c);M.approve(s,c,Object.fromEntries(M.checkKeys.map(k=>[k,true])));
 const p=M.exportData(state,true);assert.equal(p.clips.length,1);assert.equal(p.clips[0].review_status,'Approved');assert.equal(p.clips[0].annotations.length,7);assert(p.clips[0].review_audit.length);assert.equal(M.exportData(state,false).clips.length,3);
 const csv=M.exportCsv(p);assert(csv.includes('"clip_id"'));assert(csv.includes('"script_reference"'));assert(!csv.includes('SYN-002'));
 s.segments[0].caption='=danger "quoted"';const unsafe=M.exportCsv(M.exportData(state,false));assert(unsafe.includes("'=danger \"\"quoted\"\""));
});
test('original procedural motion matches action timing and object movements',()=>{
 const a=M.clips[0];assert.equal(S.sceneState(a,1).x,S.sceneState(a,0).x);assert.equal(S.sceneState(a,3).closed,1);assert.equal(S.sceneState(a,3.9).ox,S.sceneState(a,3.9).x);assert.equal(S.sceneState(a,7).closed,0);assert.equal(S.sceneState(a,8).ox,510);
 const b=M.clips[1];assert.equal(S.sceneState(b,2.5).ox,180);assert.equal(S.sceneState(b,2.5).x,110);assert.equal(S.sceneState(b,3.5).x,180);assert.equal(S.sceneState(b,6).ox,S.sceneState(b,6).x);
 const d=M.clips[2];assert.equal(S.sceneState(d,2.5).drawer,0);assert.equal(S.sceneState(d,5.5).drawer,1);assert.equal(S.sceneState(d,8).drawer,1);
 for(const c of M.clips)for(const t of [0,c.duration/2,c.duration]){const svg=S.frame(c,t);assert(svg.startsWith('<svg'));assert(svg.endsWith('</svg>'));assert(!svg.includes('NaN'));}
});
console.log('\n'+tests.length+' test groups passed.');
