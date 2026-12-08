import './style.css';
const $ = (id) => document.getElementById(id);
const labels = {submitted:'Mới nộp',under_review:'Đang phản biện',revision:'Yêu cầu chỉnh sửa',accepted:'Chấp nhận',rejected:'Từ chối'};
const transitions = {submitted:['under_review','rejected'],under_review:['revision','accepted','rejected'],revision:['under_review','rejected'],accepted:[],rejected:[]};
let key = sessionStorage.getItem('journal-demo-key') || '', data = [], selected = null, refreshVersion = 0;
const date = (v) => new Date(v).toLocaleDateString('vi-VN');
const code = (id) => `JF-${String(id).padStart(4,'0')}`;
function notice(msg, error=false){$('notice').textContent=msg;$('notice').classList.toggle('error',error);$('notice').hidden=!msg;}
async function api(path, options={}) {
  const res = await fetch(`/api/${path}`, {...options, headers:{'Content-Type':'application/json','x-demo-key':key,...options.headers}});
  let body; try {body=await res.json();} catch {throw new Error(`Máy chủ trả về lỗi HTTP ${res.status}.`);}
  if (!res.ok) {const err=new Error(body.error || `HTTP ${res.status}`);err.status=res.status;throw err;} return body;
}
async function health(){try {const r=await fetch('/api/health',{cache:'no-store'});const v=await r.json();if(!r.ok||v.status!=='ok')throw Error();$('connection').className='connection ok';$('connection').textContent='● Database đã kết nối';}catch{$('connection').className='connection bad';$('connection').textContent='● Database chưa sẵn sàng';}}
function unlockUI(open){$('login-panel').hidden=open;$('workspace').hidden=!open;$('lock').hidden=!open;}
function lock(){refreshVersion++;key='';sessionStorage.removeItem('journal-demo-key');data=[];selected=null;$('rows').replaceChildren();for(const id of ['submit-dialog','detail-dialog'])if($(id).open)$(id).close();$('submit-form').reset();$('detail-note').value='';$('detail-title').textContent='';$('detail-meta').textContent='';$('detail-abstract').textContent='';$('detail-link').removeAttribute('href');$('demo-key').value='';unlockUI(false);notice('');}
async function refresh(){const version=++refreshVersion;try{const v=await api('submissions');if(version!==refreshVersion)return;data=v.submissions;sessionStorage.setItem('journal-demo-key',key);unlockUI(true);render();notice('');}catch(e){if(version!==refreshVersion)return;if(e.status===401){lock();}notice(e.message,true);throw e;}}
function cell(text){const e=document.createElement('td');e.textContent=text;return e;}
function render(){
  $('count-all').textContent=data.length;$('count-submitted').textContent=data.filter(x=>x.status==='submitted').length;$('count-review').textContent=data.filter(x=>['under_review','revision'].includes(x.status)).length;$('count-accepted').textContent=data.filter(x=>x.status==='accepted').length;
  const q=$('search').value.trim().toLocaleLowerCase('vi'), status=$('status-filter').value;
  const visible=data.filter(x=>(!status||x.status===status)&&[x.title,x.author,code(x.id)].some(v=>v.toLocaleLowerCase('vi').includes(q)));
  const rows=$('rows');rows.replaceChildren();
  for(const x of visible){const tr=document.createElement('tr'), t=document.createElement('td'), c=document.createElement('small'), title=document.createElement('strong');c.textContent=code(x.id);title.textContent=x.title;t.append(c,title);const s=document.createElement('td'), b=document.createElement('span');b.className=`status ${x.status}`;b.textContent=labels[x.status];s.append(b);const actions=document.createElement('td'), btn=document.createElement('button');btn.className='view';btn.textContent='Chi tiết →';btn.addEventListener('click',()=>detail(x));actions.append(btn);tr.append(t,cell(x.author),cell(x.field),cell(date(x.created_at)),s,actions);rows.append(tr);}
  if(!visible.length){const tr=document.createElement('tr'),td=cell('Không có bài báo phù hợp.');td.colSpan=6;td.className='empty';tr.append(td);rows.append(tr);}
  $('row-count').textContent=`Hiển thị ${visible.length} / ${data.length} bản thảo`;
}
function newSubmission(){if($('workspace').hidden){$('demo-key').focus();notice('Hãy mở không gian demo trước khi nộp bài.',true);return;}$('submit-form').reset();$('submit-error').textContent='';$('submit-dialog').showModal();}
function detail(x){selected=x;$('detail-code').textContent=code(x.id);$('detail-title').textContent=x.title;$('detail-meta').textContent=`${x.author} · ${x.email} · ${x.field} · Nộp ngày ${date(x.created_at)}`;$('detail-abstract').textContent=x.abstract;const link=$('detail-link');link.hidden=true;link.removeAttribute('href');if(x.manuscript_url){try{const u=new URL(x.manuscript_url);if(u.protocol==='https:'){link.href=u.href;link.hidden=false;}}catch{}}$('detail-status').replaceChildren();for(const s of [x.status,...(transitions[x.status]||[])]){const option=new Option(labels[s],s);$('detail-status').append(option);}$('detail-note').value=x.editor_note||'';$('detail-error').textContent='';$('detail-dialog').showModal();}
async function submitWithButton(form,work,onError){const button=form.querySelector('button[type="submit"]');button.disabled=true;try{await work();}catch(e){onError(e);}finally{button.disabled=false;}}
$('login-form').addEventListener('submit',e=>{e.preventDefault();key=$('demo-key').value;submitWithButton(e.currentTarget,async()=>{await refresh();$('demo-key').value='';},()=>{});});
$('lock').addEventListener('click',lock);$('refresh').addEventListener('click',()=>{refresh().catch(()=>{});health();});$('search').addEventListener('input',render);$('status-filter').addEventListener('change',render);$('new-btn').addEventListener('click',newSubmission);$('nav-new').addEventListener('click',newSubmission);$('nav-list').addEventListener('click',()=>$('workspace').hidden?$('demo-key').focus():$('workspace').scrollIntoView({behavior:'smooth'}));
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>$(b.dataset.close).close());
$('submit-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;$('submit-error').textContent='';submitWithButton(form,async()=>{const payload=Object.fromEntries(new FormData(form));const result=await api('submissions',{method:'POST',body:JSON.stringify(payload)});$('submit-dialog').close();form.reset();try{await refresh();notice(`Đã nộp thành công bài báo ${code(result.submission.id)}.`);}catch{notice('Đã nộp bài, nhưng chưa tải lại được danh sách.',true);}},err=>{$('submit-error').textContent=err.message;});});
$('detail-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;$('detail-error').textContent='';submitWithButton(form,async()=>{await api('submissions',{method:'PATCH',body:JSON.stringify({id:selected.id,from:selected.status,status:$('detail-status').value,editor_note:$('detail-note').value})});$('detail-dialog').close();try{await refresh();notice('Đã lưu cập nhật biên tập.');}catch{notice('Đã lưu cập nhật, nhưng chưa tải lại được danh sách.',true);}},err=>{$('detail-error').textContent=err.message;});});
health();if(key)refresh().catch(()=>{});
