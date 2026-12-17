// SPDX-License-Identifier: MIT
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, rmSync, writeFileSync, symlinkSync, statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {current,earlier} from '../skills/release-check/scripts/example.mjs';
import {target,source} from '../skills/release-check/scripts/release.mjs';
import {formatReport, interactive, lookup, parse, readSnapshot, report, run, writeSnapshot} from '../skills/release-check/scripts/check.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const cli=join(root,'skills/release-check/scripts/check.mjs');
const example=structuredClone(current);
// Always in the past, even before the real dataset was collected.
example.published_at='2021-01-01T00:00:00Z';
example.checked_at='2021-01-05T00:00:00Z';
const base={...earlier,published_at:example.published_at,checked_at:'2021-01-03T00:00:00Z'};
const ids=example.assets.map(a=>a.id);
const sampleAPI=()=>({
  ...example,tag_name:example.tag,draft:false,html_url:source(example),
  assets:example.assets.map(a=>({...a,download_count:a.requests,state:'uploaded'}))
});
const fetchOK=async()=>Response.json(sampleAPI());
const noFetch=async()=>{throw new Error('unexpected network');};
const invoke=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',cwd:tmpdir()});
function folder(t){
  const dir=mkdtempSync(join(tmpdir(),'release-check-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return name=>join(dir,name);
}

test('The standalone skill matches the public browser implementation byte for byte',()=>{
  for(const file of ['example.mjs','release.mjs']){
    assert.deepEqual(readFileSync(join(root,'docs',file)),readFileSync(join(root,'skills/release-check/scripts',file)));
  }
  assert.deepEqual(readFileSync(join(root,'LICENSE')),readFileSync(join(root,'skills/release-check/LICENSE')));
});

test('Argument combinations reject ambiguous modes and unsafe flags',()=>{
  assert.ok(parse(['-h']).help);
  assert.ok(parse(['--pane']).pane);
  for(const args of [[],['--nope'],['--repo'],['--file','--json'],['--demo','--file','x'],['--demo','--demo'],
    ['--pane','--repo','a/b'],['--help','x'],['--demo','--since','f'],['--demo','--own','1=1'],['--repo','u/r?token=x'],
    ['--repo','u/r','--own','1=-1'],['--repo','u/r','--own','1=0','--own','1=1'],
    ['--repo','u/r','--own','1=1.0'],['--repo','u/r','--own','0=1'],['--repo','u/r','--own','1=9100000000000000'],
    ['--file','x\nz'],['--file','x','--out','f','--out','b'],['--demo','--json','--json'],['--demo','--out','bad.txt']]){
    assert.throws(()=>parse(args),args.join(' '));
  }
  const opts=parse(['--repo','abc/xyz','--own','1=2','--own','2=0']);
  assert.deepEqual([...opts.own],[[1,2],[2,0]]);
});

test('Offline demo reproduces the actual eleven-minute interval',async()=>{
  const {snapshot,result}=await run(parse(['--demo']),noFetch);
  assert.deepEqual(snapshot,current);
  assert.deepEqual([result.requests,result.own,result.unexplained,result.max_complete_sets,result.outside_complete_sets],[3,0,3,1,0]);
  const text=invoke('--demo');
  assert.equal(text.status,0);assert.match(text.stdout,/3 requests, 0 own checks/);
  const json=invoke('--demo','--json');
  assert.deepEqual(JSON.parse(json.stdout),result);
  assert(!json.stdout.includes('support'));
  assert.equal(invoke('--help').status,0);
  assert.equal(invoke('--pane').status,1);
});

test('Exactly one explicit metadata request, no credentials, no follow-up',async()=>{
  const calls=[];
  const request=async(url,opts)=>{calls.push([url,opts]);return fetchOK();};
  const r=await run(parse(['--repo',source(example),'--own',ids[0]+'=1']),request);
  assert.equal(calls.length,1);
  const [url,opts]=calls[0];
  assert.equal(url,'https://api.github.com/repos/sabre-coder/card-table-sounds/releases/tags/v1.0.0');
  assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
  assert.equal(opts.method,'GET');assert.deepEqual(Object.keys(opts.headers).sort(),['Accept','User-Agent']);
  assert.deepEqual(r.result.assets.map(x=>x.unexplained),[1,2,1]);
  assert.equal(r.result.outside_complete_sets,1);
  assert(!JSON.stringify(r.snapshot).includes('html_url'));
});

test('Errors include no credentials, response details or hostile server text',async()=>{
  const ref=target(example.repo);
  for(const status of [301,403,404,429,500]){
    await assert.rejects(lookup(ref,async()=>new Response('secret',{status})),error=>!error.message.includes('secret'));
  }
  await assert.rejects(lookup(ref,noFetch),/Could not read GitHub metadata/);
  await assert.rejects(lookup(ref,async()=>new Response('untrusted')),/Expected GitHub JSON/);
  await assert.rejects(lookup(ref,async()=>new Response('secret',{headers:{'content-type':'application/json'}})),/Expected valid UTF-8 JSON/);
  await assert.rejects(lookup(ref,async()=>Response.json({html_url:'https://example.org'})),/published/);
  await assert.rejects(lookup(ref,async()=>Response.json({},{headers:{'content-length':2**22}})),/exceeds/);
  await assert.rejects(lookup(ref,async()=>Response.json({body:'x'.repeat(2**22)})),/exceeds/);
});

test('Cumulative checks stay attached to asset ID when order changes',async t=>{
  const file=folder(t);
  await writeSnapshot(file('base.json'),base);
  const raw=sampleAPI();
  raw.assets.reverse();
  const request=async()=>Response.json(raw);
  const opts=parse(['--repo',example.repo,'--since',file('base.json'),'--own',ids[0]+'=2']);
  const {result,snapshot}=await run(opts,request);
  assert.deepEqual(result.assets.map(a=>a.own),[0,0,1]);
  assert.deepEqual(result.assets.map(a=>a.cumulative_own),[0,1,2]);
  assert.deepEqual(snapshot.assets.map(a=>a.tests),[0,1,2]);
  assert.equal(result.requests,3);assert.equal(result.unexplained,2);
  await assert.rejects(run({...opts,ref:target('other/repo')},noFetch),/do not match/);
  assert.throws(()=>report(example,base,new Map([[ids[0],0]])),/cannot drop/);
  assert.throws(()=>report(example,base,new Map([[ids[0],3]])),/within/);
  assert.throws(()=>report(example,base,new Map([[612,0]])),/does not match/);
});

test('No comparisons between replaced assets or stale counters',()=>{
  const change=(a)=>({...example,assets:[{...example.assets[0],...a},...example.assets.slice(1)]});
  assert.throws(()=>report(change({id:202}),base),/identities/);
  assert.throws(()=>report(change({digest:null}),base),/identities/);
  assert.throws(()=>report(change({requests:0,tests:0}),base),/fell/);
  assert.throws(()=>report(base,example),/before/);
});

test('A single upload has no cross-file inference',()=>{
  const {result}=report({...example,assets:example.assets.slice(0,1)});
  assert.equal(result.max_complete_sets,null);
  assert.equal(result.outside_complete_sets,null);
  assert.match(formatReport(result),/One file/);
});

test('Inputs are regular snapshots and outputs never overwrite or follow symlinks',async t=>{
  const file=folder(t);
  const f=file('snap.json');
  await writeSnapshot(f,example);assert.deepEqual(await readSnapshot(f),example);
  if(process.platform!=='win32')assert.equal(statSync(f).mode & 0o077,0);
  await assert.rejects(writeSnapshot(f,current),/unused/);
  assert.deepEqual(await readSnapshot(f),example);
  if(process.platform!=='win32'){
    symlinkSync(f,file('alias'));
    await assert.rejects(writeSnapshot(file('alias'),current),/unused/);
    await assert.rejects(readSnapshot(file('alias')),/regular file/);
  }
  await assert.rejects(readSnapshot(file('.')),/regular/);
  writeFileSync(file('big'),Buffer.alloc(512*1024+1));
  await assert.rejects(readSnapshot(file('big')),/512/);
  writeFileSync(file('bad'),Buffer.from([0xff,0xaa,0x0]));
  await assert.rejects(readSnapshot(file('bad')),/UTF-8/);
});

test('CLI imports existing snapshots offline, subtracts only new checks and writes cumulative browser data',async t=>{
  const file=folder(t);
  await writeSnapshot(file('old'),base);
  await writeSnapshot(file('new'),example);
  const args=['--file',file('new'),'--since',file('old'),'--out',file('saved.json'),'--own',ids[2]+'=1','--json'];
  const p=invoke(...args);
  assert.equal(p.status,0,p.stderr);
  assert.equal(JSON.parse(p.stdout).unexplained,2);
  assert.deepEqual((await readSnapshot(file('saved.json'))).assets.map(a=>a.tests),[1,1,1]);
  assert.equal(invoke(...args).status,1);
});

test('Terminal labels cannot inject control codes or line separators',()=>{
  const bad=structuredClone(example);bad.assets[0].name='\x1b[35mNAME';
  assert.throws(()=>report(bad));
  bad.assets[0].name='one\u2028line\u2060';
  const text=formatReport(report(bad).result);
  assert.match(text,/one\\u2028line\\u2060/);assert(!text.includes('\u2028'));
});

test('Pane cancels, uses an example or looks up a release once with optional counts',async()=>{
  const replies=[],answers=[' ','demo',example.repo,ids[0]+'=1 '+ids[1]+'=1'];
  const say=s=>replies.push(s);
  const ask=async()=>answers.shift();
  await interactive(ask,say,noFetch);await interactive(ask,say,noFetch);
  assert(replies.some(l=>l.includes('3 requests, 0 own')));
  let calls=0;
  await interactive(ask,say,async()=>{calls++;return fetchOK();});
  assert.equal(calls,1);
  assert.match(replies.at(-1),/5 requests, 2 own checks/);
  assert.equal(answers.length,0);
});

test('Compact terminal output keeps file and ID next to the correct counts',()=>{
  const r=report(current,earlier).result;
  const text=formatReport(r,40);
  for(const a of r.assets)assert(text.includes('#'+a.id+' '+JSON.stringify(a.name)+'\n  1 / 0 / 1'));
  assert(!text.includes('Asset ID     Requests'));
  assert(formatReport(r,110).includes('Asset ID     Requests'));
});
