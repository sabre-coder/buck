// SPDX-License-Identifier: MIT
import {target,endpoint,source,fromAPI,validate,difference,parseCount,analyse,save} from './release.mjs';
import {current,earlier} from './example.mjs';
import {report as markdownReport} from './report.mjs';

const byId = id => document.getElementById(id);
const count = n => n == null ? '–' : n.toLocaleString('en-US');
function text(id,s) { byId(id).textContent = s; }
const timestamp = s => new Date(s).toISOString().slice(0,19).replace('T',' ')+' UTC';
let data, prior, sample, rows, editors, computed, busy = false, generation = 0;

function status(s,error = false) {
  text('file-status',s);
  byId('file-status').classList.toggle('error',error);
}
function total(id,n) {
  text(id,count(n));
  byId(id).classList.toggle('long',count(n).length>6);
}

function scenario() {
  const possible = computed && rows.length > 1 && computed.unknown && computed.limit;
  byId('model').hidden = !possible;
  byId('markdown').disabled = !computed || (Boolean(possible) && parseCount(byId('sets').value,computed.limit) === null);
  if (!computed) return text('note','Correct the test counts first. A delay in updating counters can hide a recent request.');
  if (!computed.unknown) return text('note','All reported requests are accounted for. No further requests to model.');
  if (rows.length === 1) return text('note','This release has only one uploaded file. A pattern across files cannot be checked.');
  if (!computed.limit) return text('note','At least one file has no requests left. A full set cannot explain the current counts. Individual files could still have automated downloads.');

  const el = byId('sets');
  const n = parseCount(el.value,computed.limit);
  el.setAttribute('aria-invalid',String(n===null));
  text('limit','Choose 0 to '+count(computed.limit)+'. Each set uses one request per file.');
  byId('minus').disabled = n === 0;
  byId('plus').disabled = n === computed.limit;
  const accounted = n===null ? null : n*rows.length;
  const rest = n===null ? null : computed.unknown-accounted;
  text('covered',count(accounted));
  text('rest',count(rest));
  const width = n===null ? 0 : 480*accounted/computed.unknown;
  byId('covered-bar').setAttribute('width',String(width));
  byId('rest-bar').setAttribute('x',String(width));
  byId('rest-bar').setAttribute('width',String(n===null ? 0 : 480-width));
  let note = 'The remaining requests could also be automated. This does not count people.';
  if (n===null) note='Enter a whole number from 0 to '+count(computed.limit)+'.';
  else if (n===0) note='This scenario assumes no full sets. The source of the requests remains unknown.';
  else if (rest===0) note='That fits every unexplained request. A scanner could produce this pattern. Several people could too.';
  text('note',note);
}

function recalculate(initial=false) {
  const checks = editors.map(({input,left},i) => {
    const n = parseCount(input.value,rows[i].requests);
    input.setAttribute('aria-invalid',String(n===null));
    left.textContent = count(n===null ? null : rows[i].requests-n);
    return n;
  });
  const invalid = checks.indexOf(null);
  computed = invalid < 0 ? analyse(rows,checks) : null;
  const message = invalid < 0 ? '' : 'File '+(invalid+1)+' needs a whole number of tests from 0 to '+count(rows[invalid].requests)+'. If you made more, check again after GitHub catches up.';
  text('warning',message);
  total('total',rows.reduce((sum,r)=>sum+r.requests,0));
  total('known',computed?.tests);
  total('unknown',computed?.unknown);
  byId('save').disabled = !computed;
  byId('thanks').hidden = true;
  status('');
  if (computed && (initial || parseCount(byId('sets').value,computed.limit)===null))
    byId('sets').value = String(Math.min(1,computed.limit));
  scenario();
}

function render(report,isExample,base=null) {
  const incoming = difference(report,base);
  generation++;
  data = report;
  sample = isExample;
  prior = base;
  rows = incoming;
  text('mode',isExample ? 'Saved example' : 'GitHub lookup');
  byId('mode').classList.toggle('live',!isExample);
  text('time',timestamp(report.checked_at));
  text('origin',report.repo+' · '+report.tag+' ↗');
  byId('origin').href = source(report);
  text('range',prior ? 'New requests since '+timestamp(prior.checked_at) : 'Cumulative counts for '+count(rows.length)+' uploaded '+(rows.length===1?'file':'files'));
  byId('demo').hidden = !sample || !!prior;
  byId('restore').hidden = sample;
  byId('reset').hidden = !prior;
  byId('choose').hidden = !!prior;
  byId('report').hidden = false;
  const body = byId('files');
  body.replaceChildren();
  editors = rows.map((row,i)=>{
    const tr=document.createElement('tr');
    const name=document.createElement('th');
    name.scope='row';
    name.textContent=row.name;
    name.dir='auto';
    const reported=document.createElement('td');
    reported.textContent=count(row.requests);
    const box=document.createElement('td');
    const input=document.createElement('input');
    input.inputMode='numeric';
    input.maxLength=16;
    input.autocomplete='off';
    input.value=String(row.tests);
    input.setAttribute('aria-label','Test downloads for '+row.name);
    input.setAttribute('aria-describedby','instructions warning');
    input.addEventListener('input',()=>recalculate());
    box.append(input);
    const left=document.createElement('td');
    tr.append(name,reported,box,left);
    body.append(tr);
    return {input,left};
  });
  text('instructions',prior
    ? 'Enter only the tests since the earlier check. Saving adds these to the tests in that snapshot.'
    : (sample?'We tested the ZIP and HTML once each. Try editing the counts.':'Enter all your own test downloads for this release. GitHub counters can take time to update.'));
  recalculate(true);
}

async function request(ref) {
  const ctrl=new AbortController();
  const deadline = setTimeout(()=>ctrl.abort(),15000);
  try {
    const res=await fetch(endpoint(ref),{signal:ctrl.signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});
    if (res.status===404) throw new Error('No public release found. Check the name or paste a specific release link.');
    if (res.status===403 || res.status===429) throw new Error('GitHub declined this request. Check its public API quota before trying again later.');
    if (!res.ok) throw new Error('GitHub could not return counters. Try again later.');
    const max=3*1024*1024;
    if (!res.body || Number(res.headers.get('content-length'))>max) throw new Error('Choose a smaller release.');
    const reader=res.body.getReader(), parts=[];
    let size=0;
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>max) { ctrl.abort();throw new Error('Choose a smaller release.'); }
      parts.push(value);
    }
    let data;
    try { data=JSON.parse(await new Blob(parts).text()); }
    catch { throw new Error('GitHub returned unreadable release metadata.'); }
    return fromAPI(ref,data,new Date().toISOString());
  } catch(err) {
    if (err.name==='AbortError') throw new Error('The request timed out. Check the connection and try again later.');
    if (err instanceof TypeError) throw new Error('Could not reach the GitHub API directly. Check the repository URL and your connection.');
    throw err;
  } finally { clearTimeout(deadline); }
}

byId('lookup').addEventListener('submit',async event=>{
  event.preventDefault();
  if (busy) return;
  const field=byId('project');
  let ref;
  try { ref=target(field.value); }
  catch(err) {
    text('message',err.message);
    field.setAttribute('aria-invalid','true');
    field.focus();
    return;
  }
  field.removeAttribute('aria-invalid');
  busy=true;
  field.readOnly=true;
  byId('fetch').disabled=true;
  text('message','Checking GitHub…');
  try {
    const live=await request(ref);
    render(live,false);
    text('message','');
    byId('name').focus({preventScroll:true});
    if (byId('report').getBoundingClientRect().top>window.innerHeight*.45)
      byId('report').scrollIntoView({block:'start'});
  } catch(err) {
    text('message',err.message+' The report below is unchanged.');
  } finally {
    busy=false;
    field.readOnly=false;
    byId('fetch').disabled=false;
  }
});
byId('project').addEventListener('input',()=>{
  byId('project').removeAttribute('aria-invalid');
  text('message','');
});

function editScenario() {
  status('');
  byId('thanks').hidden = true;
  scenario();
}
byId('sets').addEventListener('input',editScenario);
for(const [id,delta] of [['plus',1],['minus',-1]]) byId(id).addEventListener('click',()=>{
  const field=byId('sets');
  const n=parseCount(field.value,computed.limit) ?? 0;
  field.value=String(Math.max(0,Math.min(computed.limit,n+delta)));
  editScenario();
});
byId('demo').addEventListener('click',()=>{
  render(current,true,earlier);
  byId('name').focus();
});
byId('restore').addEventListener('click',()=>{
  render(current,true);
  byId('project').value='';
  text('message','');
  byId('name').focus();
});
byId('reset').addEventListener('click',()=>{
  render(data,sample);
  byId('name').focus();
});
byId('choose').addEventListener('click',()=>byId('prior').click());
byId('prior').addEventListener('change',async event=>{
  const input=event.target;
  const file=input.files?.[0], view=generation;
  input.value='';
  if (!file) return;
  try {
    if (file.size>512*1024 || !file.name.toLowerCase().endsWith('.json'))
      throw new Error('Select a Buck snapshot in JSON up to 512 KiB.');
    let older;
    try { older=JSON.parse(await file.text()); }
    catch { throw new Error('Select a readable Buck JSON snapshot.'); }
    if (generation!==view) return;
    render(data,sample,validate(older));
    byId('name').focus();
  } catch(err) {
    if (generation===view) status(err.message+' The report is unchanged.',true);
  }
});
function download(body,type,extension) {
  const url=URL.createObjectURL(new Blob([body],{type}));
  const link=document.createElement('a');
  link.href=url;
  link.download='release-'+data.id+'-'+data.checked_at.slice(0,19).replace(/\D/g,'')+extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  byId('thanks').hidden=false;
}
byId('save').addEventListener('click',()=>{
  if (!computed) return;
  const exported=save(data,prior,editors.map(e=>Number(e.input.value)));
  download(JSON.stringify(exported,null,2)+'\n','application/json','.json');
  status('Snapshot prepared. It contains the release, file details, counters and your test counts. The scenario is excluded.');
});
byId('markdown').addEventListener('click',()=>{
  if (!computed) return;
  const sets=computed.limit ? parseCount(byId('sets').value,computed.limit) : 0;
  if (sets===null) return;
  const body=markdownReport(data,prior,editors.map(e=>Number(e.input.value)),sets);
  download(body,'text/markdown;charset=utf-8',prior?'-change.md':'.md');
  status('Markdown report prepared. Review it before sharing. Keep a JSON snapshot to compare these counts later.');
});

render(current,true);
byId('fetch').disabled=false;
