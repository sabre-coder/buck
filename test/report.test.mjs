// SPDX-License-Identifier: MIT
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {report} from '../docs/report.mjs';
import {earlier,current} from '../docs/example.mjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const wrapper = assets => ({...current,assets});

test('Published example matches the comparison and excludes earlier tests',()=>{
  const text=report(current,earlier,[0,0,0],1);
  assert.equal(text,read('report-example.md'));
  assert.match(text,/between 2026-12-17 03:01:18 UTC and 2026-12-17 03:12:27 UTC/);
  assert.ok(text.includes('| **Total** | **3** | **0** | **3** |'));
  assert.match(text,/1 complete set × 3 files = 3 requests/);
  assert.match(text,/cannot confirm a scan/);
  assert.match(text,/cannot identify individual users, installations or sales/);
  assert.equal(text.match(/https:\/\//g).length,1);
  for(const term of ['sha256:',String(current.id),'support','@','tracking'])assert.ok(!text.includes(term));
});

test('Lifetime counts, zero scans and single-file limits are explicit',()=>{
  const text=report(current,null,[1,1,0],0);
  assert.ok(text.includes('| **Total** | **5** | **2** | **3** |'));
  assert.match(text,/Lifetime counts at/);
  assert.match(text,/0 complete sets × 3 files = 0 requests\. \*\*3 left/);
  const single=wrapper(current.assets.slice(0,1));
  assert.match(report(single,null,[0],0),/A single file/);
  assert.match(report(single,null,[2],0),/Known tests account for every/);
  assert.match(report(current,earlier,[1,0,0],0),/full set cannot fit/);
  assert.throws(()=>report(single,null,[1],1));
});

test('Reject inconsistent totals, invalid comparisons and impossible scan counts',()=>{
  for (const n of [-1,null,undefined,2,0.5,NaN,'1',false]) assert.throws(()=>report(current,null,[1,1,0],n));
  assert.throws(()=>report(current,null,[1,2,2],0));
  assert.throws(()=>report(current,current,[0,0,0],1));
  assert.throws(()=>report(earlier,current,[0,0,0],0));
  assert.throws(()=>report(current,{...earlier,tag:'v2.0'},[0,0,0],1));
  assert.throws(()=>report({...current,repo:'bad]+(file)'},null,[0,0,0],0));
});

test('Report retains ordinary Unicode and keeps Markdown table characters in one cell',()=>{
  const names=['test|label`1.zip','a\u2028b\u2029.pdf','  漢字 😀.csv  '];
  const d=wrapper(current.assets.map((a,i)=>({...a,name:names[i]})));
  const text=report({...d,tag:'features/a+b'},null,[0,0,0],1);
  assert.ok(text.includes('features%2Fa%2Bb'));
  assert.ok(text.includes('test\\u007clabel\\u00601.zip'));
  assert.ok(text.includes('a\\u2028b\\u2029.pdf'));
  assert.ok(text.includes('漢字 😀.csv'));
  const lines=text.split('\n').filter(line=>line.startsWith('|'));
  assert.equal(lines.length,6);
  assert.ok(lines.every(line=>line.split('|').length===6));
  assert.match(text,/Unicode escapes/);
});

test('All ten observed projects reconcile in lifetime and comparison reports',()=>{
  const catalogue=JSON.parse(read('catalog.json'));
  const before=JSON.parse(read('snapshot.json'));
  const after=JSON.parse(read('later-ten.json'));
  assert.equal(catalogue.length,10);
  for(const source of [before,after]){
    assert.equal(source.releases.length,catalogue.length);
    assert.deepEqual(source.errors,[]);
  }
  // The multi-release snapshots omit GitHub IDs and sizes. Stable fixture
  // identities are sufficient here to exercise the report calculations.
  let n=0,latest=0,tests=0,delta=0;
  for(const [i,ref] of catalogue.entries()){
    function fixture(source) {
      const r=source.releases.find(a=>a.repo===ref.repo&&a.tag===ref.tag);
      assert.equal(r.assets.length,ref.assets.length);
      return {format:current.format,repo:ref.repo,tag:ref.tag,id:i+1,published_at:ref.published_at,
        checked_at:source.checked_at,assets:r.assets.map(row=>{
          const j=ref.assets.findIndex(a=>a.name===row.name);
          assert.equal(ref.assets[j].tests,row.tests);
          assert.equal(row.requests-row.tests,row.unexplained);
          return {...row,id:j+1,size:0,digest:'sha256:'+ref.assets[j].sha256};
        })};
    }
    const a=fixture(before),b=fixture(after);
    const sum=(d,key)=>d.assets.reduce((n,row)=>n+row[key],0);
    const req=sum(b,'requests'),own=sum(b,'tests'),change=req-sum(a,'requests');
    const lifetime=report(b,null,b.assets.map(row=>row.tests),0);
    const comparison=report(b,a,b.assets.map(()=>0),0);
    const total=(count,known)=>'| **Total** | **'+count+'** | **'+known+'** | **'+(count-known)+'** |';
    assert.ok(lifetime.includes(total(req,own)));
    assert.ok(comparison.includes(total(change,0)));
    assert.equal(change,b.repo==='sabre-coder/lamp-and-leaf'?1:0);
    n+=b.assets.length;latest+=req;tests+=own;delta+=change;
  }
  assert.deepEqual([n,latest,tests,delta],[23,36,14,1]);
});
