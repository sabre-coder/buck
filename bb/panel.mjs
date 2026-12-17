// SPDX-License-Identifier: MIT
import css from './styles.mjs';
import {current,earlier} from './example.mjs';
import {maxBytes,readRelease,prepare,compare,exportReport,apiURL} from './review.mjs';
import {parseCount} from '../docs/release.mjs';

const markup=`<main>
  <header>
    <div class="mark"><svg viewBox="0 0 40 40" aria-hidden="true" width="36" height="36"><rect width="40" height="40" rx="10" fill="#153a42"/><g fill="#bbf6c0"><rect x="8" y="18" width="6" height="14" rx="1"/><rect x="17" y="9" width="6" height="23" rx="1"/><rect x="26" y="23" width="6" height="9" rx="1"/></g></svg><h1>Release Downloads</h1></div>
    <div class="buttons"><button id="demo" type="button">Example</button><button class="strong" id="load" type="button" aria-expanded="false" aria-controls="importer">Load release</button></div>
  </header>
  <aside id="reset" hidden><h2>Replace this view with the example?</h2><p>Unsaved edits and pasted data will be cleared.</p><div class="buttons"><button type="button" id="keep">Keep working</button><button type="button" id="confirm">Use example</button></div></aside>
  <section id="importer" aria-labelledby="load-title" hidden>
    <h2 id="load-title">Load public release data</h2>
    <p>Paste one GitHub API release response or a saved Buck snapshot. Keep private releases, secrets and logs out of this panel. Importing new data replaces the current view.</p>
    <details id="guide">
      <summary>Where can I get the JSON?</summary>
      <label for="repo">Public owner/repository or GitHub release URL</label>
      <input id="repo" type="text" spellcheck="false" placeholder="e.g. octocat/example" autocomplete="off">
      <p id="get-note"></p>
      <a id="api" target="_blank" rel="noopener noreferrer" hidden>Open release JSON on GitHub&nbsp;↗</a>
      <p>Opening the link contacts GitHub in your browser. Copy the complete JSON into the first box. You can also use the <a href="https://sabre-coder.github.io/buck/" target="_blank" rel="noopener noreferrer">browser checker</a> and save a snapshot. The panel itself makes no network requests.</p>
    </details>
    <div class="inputs">
      <div><div class="caption"><label for="now">Current release</label><button type="button" class="line" id="read-now">Open file</button></div>
        <input hidden type="file" accept=".json,application/json" id="file-now" aria-label="Current JSON file">
        <textarea id="now" rows="4" spellcheck="false" autocapitalize="off" placeholder="GitHub API response or snapshot"></textarea></div>
      <div><div class="caption"><label for="past">Earlier snapshot (optional)</label><button type="button" class="line" id="read-past">Open file</button></div>
        <input hidden type="file" accept=".json,application/json" id="file-past" aria-label="Earlier JSON file">
        <textarea id="past" rows="4" spellcheck="false" autocapitalize="off" placeholder="Buck snapshot for the same release"></textarea></div>
    </div>
    <p>Limit 1 MiB per document. For raw responses we record the import time. Actual counters may be older.</p>
    <div class="buttons"><button type="button" class="strong" id="apply">Review counts</button><button type="button" id="cancel">Cancel</button></div>
    <p id="problem" role="alert"></p>
  </section>
  <section aria-labelledby="name" id="report">
   <div class="card">
    <div class="caption"><span id="badge"></span><span id="stamp"></span></div>
    <h2 id="name"></h2>
    <p id="sub"></p>
    <div class="metrics">
      <div><span>Requests</span><b id="total"></b></div>
      <div><span>Known tests</span><b id="tests"></b></div>
      <div class="final"><span>Unexplained</span><b id="left"></b></div>
    </div>
    <div class="window"><label class="switch" for="interval"><input type="checkbox" id="interval">Compare with earlier snapshot</label>
    <span id="since"></span></div>
   </div>
   <h3>Requests by file</h3>
   <p id="which"></p>
   <div class="table">
     <div class="labels" aria-hidden="true"><span>Asset</span><span>Requests</span><span>My tests</span><span>Left</span></div>
     <div id="rows"></div>
   </div>
   <p class="error" id="warn" role="alert"></p>
   <section class="scenario" aria-labelledby="question">
    <h3 id="question">Could a full set explain it?</h3>
    <p>One set means one request for every uploaded file. An automated scan is one possible cause.</p>
    <div class="meter" id="meter" aria-hidden="true"><span id="bar"></span></div>
    <div class="case"><p id="result" role="status"></p><label id="scenario" for="sets">Sets to try <input id="sets" aria-describedby="warn" type="text" inputmode="numeric" autocomplete="off"></label></div>
   </section>
   <p class="fine">Counters can lag. Repeated and automated requests count too. These figures cannot identify users, installs or sales.</p>
   <div class="outputs">
    <div class="buttons"><button type="button" class="strong" id="report-file">Save Markdown</button><button type="button" id="record">Save snapshot</button></div>
    <a href="https://github.com/sabre-coder/buck#support" id="tip" rel="noreferrer noopener" target="_blank" hidden>Optional support&nbsp;↗</a>
   </div>
   <p id="notice" role="status"></p>
   <details id="review"><summary>Preview or copy exports</summary><h3>Markdown report</h3><pre id="md" role="region" aria-label="Markdown report text" tabindex="0"></pre><h3>JSON snapshot</h3><pre id="json" role="region" aria-label="Snapshot text" tabindex="0"></pre></details>
  </section>
  <footer>Local comparison · Save before closing. <a href="https://github.com/sabre-coder/buck#bb-panel" rel="noreferrer noopener" target="_blank">Guide and source&nbsp;↗</a></footer>
</main>`;

const number=n=>n.toLocaleString('en-US');
const time=s=>s.slice(0,10)+' · '+s.slice(11,19)+' UTC';
export function mount(root){
  const host=document.createElement('div');
  root.append(host);
  const doc=host.attachShadow({mode:'open'});
  // The template is constant. All imported values use DOM text or value properties.
  doc.innerHTML='<style>'+css+'</style>'+markup;
  const get=id=>doc.getElementById(id);
  let views,example,data,out,ended=false;
  const reads={now:0,past:0};
  const pending=new Set();
  function clearMessages(){
    get('tip').hidden=true;
    get('notice').textContent='';
  }
  function refresh(reset=false){
    clearMessages();
    out=null;
    get('md').textContent=get('json').textContent='';
    get('warn').textContent='';
    get('result').textContent='';
    get('meter').hidden=true;
    get('review').hidden=get('record').disabled=get('report-file').disabled=true;
    for(const line of data.fields){
      line.input.removeAttribute('aria-invalid');
      line.left.textContent='—';
      line.left.removeAttribute('aria-label');
    }
    const sets=get('sets');
    sets.removeAttribute('aria-invalid');
    sets.disabled=true;
    try{
      const result=compare(data,data.counts);
      const {requests,tests,unknown,left,limit}=result;
      get('total').textContent=number(requests);
      get('tests').textContent=number(tests);
      get('left').textContent=number(unknown);
      left.forEach((n,i)=>{
        const node=data.fields[i].left;
        node.textContent=number(n);
        node.setAttribute('aria-label',number(n)+' unexplained');
      });
      if(reset||data.sets===undefined)data.sets=String(limit);
      sets.value=data.sets;
      sets.disabled=limit===0;
      const chosen=parseCount(data.sets,limit);
      if(chosen===null){
        sets.setAttribute('aria-invalid','true');
        get('warn').textContent='Enter a whole number of sets from 0 to '+number(limit)+'.';
        return;
      }
      const covered=chosen*left.length;
      get('bar').style.width=(unknown?100*covered/unknown:0)+'%';
      get('meter').hidden=limit===0;
      get('result').textContent=!unknown?'Tests account for every request.':
        left.length===1?'One file gives no pattern to compare.':
        !limit?'No complete set fits. At least one file has no requests left.':
        number(chosen)+(chosen===1?' set':' sets')+' × '+number(left.length)+' files = '+
        number(covered)+' requests. '+number(unknown-covered)+' left. '+(limit===1?'Only one set fits.':'Up to '+number(limit)+' sets fit.');
      out=exportReport(data,data.counts,data.sets);
      get('md').textContent=out.md;
      get('json').textContent=out.json;
      get('review').hidden=get('record').disabled=get('report-file').disabled=false;
    }catch(e){
      for(const key of ['tests','left'])get(key).textContent='—';
      get('warn').textContent=e.message;
      if(Number.isInteger(e.row))data.fields[e.row].input.setAttribute('aria-invalid','true');
      sets.value='';
    }
  }
  function draw(){
    const period=get('interval').checked;
    data=period?views.delta:views.total;
    const {current:r,previous:b,rows}=data;
    get('badge').textContent=example?'Real example':data.imported?'Imported JSON':'Saved snapshot';
    get('stamp').textContent=(data.imported?'Imported ':'')+time(r.checked_at);
    get('name').textContent=r.repo;
    get('sub').textContent=r.tag+'  ·  '+number(rows.length)+(rows.length===1?' uploaded file':' uploaded files')+
      '  ·  '+(period?'Change since earlier check':'Lifetime counts');
    get('since').textContent=views.delta?time(views.delta.previous.checked_at):'Add a second snapshot to compare.';
    get('which').textContent=b?'Enter only your tests since the earlier check. Snapshots keep the cumulative total.':
      'Enter your own test requests for each file over its lifetime.';
    get('rows').replaceChildren();
    data.fields=rows.map((row,i)=>{
      const line=document.createElement('div');
      line.className='row';
      const file=document.createElement('label');
      file.textContent=row.name;
      file.htmlFor='count'+i;
      const requests=document.createElement('span');
      requests.textContent=number(row.requests);
      const input=document.createElement('input');
      input.type='text';
      input.inputMode='numeric';
      input.autocomplete='off';
      input.id=file.htmlFor;
      input.value=data.counts[i];
      input.setAttribute('aria-label',row.name+' · My tests out of '+number(row.requests)+' requests');
      input.setAttribute('aria-describedby','which warn');
      const left=document.createElement('b');
      left.setAttribute('role','group');
      line.append(file,requests,input,left);
      get('rows').append(line);
      input.addEventListener('input',()=>{
        data.counts[i]=input.value;
        refresh(true);
      });
      return {input,left};
    });
    get('total').textContent=number(rows.reduce((a,b)=>a+b.requests,0));
    refresh();
  }
  // Test entries made in one view must carry over to the other view. Preserve
  // an empty field if prior counts conflict instead of guessing a correction.
  function changeWindow(){
    const {total,delta}=views;
    const toPeriod=get('interval').checked;
    const next=toPeriod?delta:total;
    next.counts=data.counts.map((value,i)=>{
      const n=parseCount(value,data.rows[i].requests);
      const adjusted=n===null?null:n+(toPeriod?-1:1)*delta.rows[i].earlierTests;
      return adjusted===null||adjusted<0||adjusted>next.rows[i].requests?'':String(adjusted);
    });
    next.sets=undefined;
    draw();
  }
  get('interval').addEventListener('change',changeWindow);
  get('sets').addEventListener('input',()=>{data.sets=get('sets').value;refresh()});
  function updateBusy(){
    get('apply').disabled=pending.size!==0;
    for(const key of ['now','past'])get('read-'+key).textContent=pending.has(key)?'Reading…':'Open file';
  }
  function importer(open){
    get('reset').hidden=true;
    get('problem').textContent='';
    get('importer').hidden=!open;
    get('report').hidden=open;
    get('load').setAttribute('aria-expanded',String(open));
    if(open){get('now').focus();return}
    for(const key of ['now','past']){
      ++reads[key];
      get(key).value='';
      get('file-'+key).value='';
    }
    pending.clear();
    updateBusy();
    get('repo').value='';
    get('guide').open=false;
    setLink();
  }
  function show(input,before,sample=false){
    const total=prepare(input);
    const delta=before?prepare(input,before):null;
    views={total,delta};
    example=sample;
    get('interval').checked=!!delta&&!sample;
    get('interval').disabled=!delta;
    get('review').open=false;
    importer(false);
    draw();
  }
  function demo(){show({release:current,imported:false},earlier,true)}
  get('demo').addEventListener('click',()=>{
    if(example&&get('importer').hidden){demo();return}
    if(get('reset').hidden){get('reset').hidden=false;get('keep').focus()}
  });
  get('confirm').addEventListener('click',()=>{get('reset').hidden=true;demo();get('demo').focus()});
  get('keep').addEventListener('click',()=>{get('reset').hidden=true;get('demo').focus()});
  get('load').addEventListener('click',()=>importer(get('importer').hidden));
  get('cancel').addEventListener('click',()=>{importer(false);get('load').focus()});
  get('apply').addEventListener('click',()=>{
    const now=new Date().toISOString();
    let slot='now';
    try{
      const input=readRelease(get('now').value,now);
      slot='past';
      const past=get('past').value;
      const before=past.trim()?readRelease(past,now,true).release:null;
      show(input,before);
      get('name').tabIndex=-1;
      get('name').focus();
    }catch(e){
      get('problem').textContent=(slot==='past'?'Earlier snapshot · ':'Current release · ')+e.message;
      get(slot).focus();
    }
  });
  for(const key of ['now','past']){
    const file=get('file-'+key),box=get(key);
    get('read-'+key).addEventListener('click',()=>file.click());
    box.addEventListener('input',()=>{
      ++reads[key];
      pending.delete(key);
      updateBusy();
      get('problem').textContent='';
    });
    file.addEventListener('change',async()=>{
      const f=file.files[0];
      if(!f)return;
      const ticket=++reads[key];
      file.value='';
      box.value='';
      pending.add(key);
      updateBusy();
      get('problem').textContent='';
      try{
        if(f.size>maxBytes)throw Error('Choose a JSON file no larger than 1 MiB.');
        const value=await f.text();
        if(!ended&&ticket===reads[key])box.value=value;
      }catch(e){
        if(!ended&&ticket===reads[key])get('problem').textContent=f.size>maxBytes?e.message:'Could not read that file.';
      }finally{
        if(!ended&&ticket===reads[key]){pending.delete(key);updateBusy()}
      }
    });
  }
  function setLink(){
    const link=get('api'),note=get('get-note');
    link.removeAttribute('href');
    link.hidden=true;
    note.textContent='';
    if(!get('repo').value.trim())return;
    try{link.href=apiURL(get('repo').value);link.hidden=false}
    catch(e){note.textContent=e.message}
  }
  get('repo').addEventListener('input',setLink);
  function save(kind){
    if(!out)return;
    const markdown=kind==='md';
    const name=markdown?'release-downloads.md':'buck-snapshot.json';
    const blob=new Blob([out[kind]],{type:markdown?'text/markdown;charset=utf-8':'application/json'});
    const link=document.createElement('a');
    const url=URL.createObjectURL(blob);
    link.download=name;
    link.href=url;
    host.append(link);
    try{
      link.click();
      get('notice').textContent='Requested '+name+'. Check your downloads. If the host blocks saving, open the text below to copy it.';
      get('tip').hidden=false;
    }finally{
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
  }
  get('report-file').addEventListener('click',()=>save('md'));
  get('record').addEventListener('click',()=>save('json'));
  demo();
  return ()=>{ended=true;host.remove()};
}
