// SPDX-License-Identifier: MIT
export default `:host{display:block;container-type:inline-size;color-scheme:light;background:#f5f7f5;min-height:100%;color:#17383c;
font:15px/1.44 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;--ink:#163941;--muted:#476267;--teal:#096555;--line:#cedbd9;--pale:#e0f4e8}
*{box-sizing:border-box;letter-spacing:normal}
main{max-width:996px;margin:0 auto;padding:22px 28px;overflow-wrap:anywhere}
h1,h2,h3,p{margin:0}
h1{font-size:22px;font-weight:700;letter-spacing:-.6px}
h2{font-size:26px;letter-spacing:-.65px;line-height:1.24}
h3{font-size:17px;letter-spacing:-.25px}
p{font-size:14px;color:var(--muted)}
a{color:var(--teal);font-weight:600;text-underline-offset:3px}
a:hover{color:#0c473d}
button,input,textarea{background:white;color:var(--ink);min-width:0;font:inherit;border-radius:8px;border:1px solid #879c9d;padding:7px 10px}
button{min-height:36px;cursor:pointer;font-size:14px;font-weight:630;border-color:#9aabab;line-height:1.3}
button:hover:not(:disabled){background:var(--pale);border-color:var(--teal)}
button.strong{color:#fff;background:var(--teal);border-color:var(--teal);padding-inline:16px}
button.strong:hover:not(:disabled){background:#064c42}
button.line{color:var(--teal);font-size:13px;min-height:30px;padding:5px 9px}
button:disabled,input:disabled{cursor:default;opacity:.64}
input[type=text],textarea{width:100%}
textarea{font:13px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;display:block;margin-top:7px;resize:vertical}
input[type=checkbox]{accent-color:#a8f0bc;cursor:pointer;width:18px;height:18px;margin:0;flex-shrink:0}
input[aria-invalid=true]{border-color:#93270d;box-shadow:0 0 0 1px #93270d}
:focus-visible{outline:3px solid #2761c5;outline-offset:3px}
.card :focus-visible{outline-color:#f5dc72}
[hidden],p:empty{display:none!important}
header,.mark,.buttons,.caption,.outputs,.window,.case,.switch{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
header,.outputs,.caption,.window,.case{justify-content:space-between}
header{padding:0 0 18px}
.mark svg{flex:none}
.card{background:var(--ink);color:#fff;border-radius:18px;padding:21px 26px 18px;margin-bottom:21px}
#badge{font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:700;background:#d7f7e2;color:#13473e;border-radius:5px;padding:3px 7px}
#stamp,#since,.card p{color:#d3e5e7;font-size:13px;font-variant-numeric:tabular-nums}
#name{margin:10px 0 4px}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:18px 0 13px;gap:12px}
.metrics div{border-left:1px solid #4b6f76;padding-left:22px}
.metrics div:first-child{border-left:0;padding:0}
.metrics span{font-size:14px;font-weight:500;color:#dbebea}
.metrics b{font-weight:670;font-size:36px;letter-spacing:-1px;display:block;line-height:1.1;margin-top:2px;font-variant-numeric:tabular-nums}
.final b,.final span{color:#b3f5bc}
.window{padding-top:13px;border-top:1px solid #537379}
.switch{font-weight:550;font-size:14px;cursor:pointer}
#which{margin:2px 0 11px}
.table,.scenario,#importer,#reset{border:1px solid var(--line);background:white;border-radius:13px}
.labels,.row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,minmax(88px,14%));text-align:right;align-items:center;gap:16px;padding:7px 18px;font-variant-numeric:tabular-nums}
.labels{font-size:12px;font-weight:650;color:var(--muted);background:#edf2ef;border-radius:13px 13px 0 0}
.labels span:first-child,.row label{text-align:left}
.row{border-top:1px solid #d8e3e0}
.row label{font-size:14px;font-weight:580}
.row input,#sets{padding:4px 8px;max-width:100%;justify-self:end;text-align:right;width:82px;min-height:33px;font-variant-numeric:tabular-nums}
.row b{color:var(--teal)}
.scenario{margin-top:15px;padding:15px 18px;background:#e7f5ec;border-color:#bddcc9}
.scenario h3{margin-bottom:1px}
.meter{background:#c5e0d1;border-radius:5px;height:6px;overflow:hidden;margin:12px 0}
#bar{display:block;background:#197958;height:100%}
.case{margin-top:6px}
#result,#scenario{color:#124c3e;font-weight:620;font-size:14px}
#scenario{display:flex;align-items:center;gap:10px}
#sets{width:72px}
.fine{margin:10px 2px 16px;font-size:13px}
#review,footer{font-size:13px;margin-top:14px;color:var(--muted)}
summary{cursor:pointer;font-weight:630;color:var(--teal);min-height:26px}
pre{white-space:pre-wrap;max-height:340px;overflow:auto;user-select:text;padding:12px;color:var(--ink);background:#fff;border-radius:8px;border:1px solid var(--line)}
#notice,#problem,#warn{margin-top:10px}
#problem,#warn{color:#93270d;font-weight:600}
#importer,#reset{padding:22px;display:grid;gap:14px;margin-bottom:17px}
#importer>*{min-width:0}
#guide{border:1px solid var(--line);background:#f3f9f6;border-radius:10px;padding:12px 16px 8px}
#guide[open]>*{display:block;margin-bottom:9px}
#guide summary{display:list-item}
.inputs{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.inputs>div{min-width:0}
#guide label,.caption label{font-weight:640}
footer{border-top:1px solid var(--line);padding-top:12px}
@container(max-width:700px){
 main{padding:16px}
 .card,#reset,#importer{padding:17px}
 .metrics div{padding-left:14px}
 .metrics b{font-size:31px}
 .inputs{grid-template-columns:minmax(0,1fr)}
 .row,.labels{padding-inline:12px;gap:10px;grid-template-columns:minmax(0,1fr) 78px 76px 50px}
 .row input{width:70px}
}
@container(max-width:510px){
 main{padding:12px}
 h1{font-size:20px}
 h2{font-size:21px}
 header{padding-bottom:12px}
 .card,.scenario,#reset,#importer{padding:14px}
 .card{border-radius:12px}
 .metrics{gap:6px;grid-template-columns:1fr 1fr 1.15fr}
 .metrics span{font-size:12px}
 .metrics b{font-size:28px}
 .metrics div{padding-left:8px}
 .window,.switch{gap:7px}
 .labels,.row{grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:5px}
 .labels span:first-child{display:none}
 .row label{grid-column:1/-1}
 .row input{justify-self:center;text-align:center}
 .row{padding-block:10px}
 .row b,.row span{font-size:14px}
 .scenario{margin-top:12px}
}
@container(max-width:350px){
 .metrics{display:block}
 .metrics div,.metrics div:first-child{display:flex;justify-content:space-between;border:0;padding:0;gap:8px;align-items:center}
 .metrics span{font-size:14px}
 .metrics b{font-size:24px}
 .switch{flex-wrap:nowrap}
 .caption,.buttons{gap:7px}
 button.strong{padding-inline:10px}
 .outputs .buttons{display:grid;grid-template-columns:1fr;width:100%}
 .labels,.row{padding-inline:7px}
}
@media(forced-colors:active){.card{border:1px solid CanvasText}.meter{border:1px solid CanvasText}#bar{background:Highlight;forced-color-adjust:none}}
`;
