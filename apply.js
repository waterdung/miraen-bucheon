(function(){
const API=window.MIRAE_API, PHONE=window.MIRAE_PHONE;
const PAGE=document.body.dataset.page||'';
const css=`
dialog.ap{border:0;padding:0;border-radius:22px;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--card,#fff);color:var(--ink,#141d33);box-shadow:0 30px 80px -20px rgba(0,0,0,.5)}
dialog.ap::backdrop{background:rgba(12,20,40,.6);backdrop-filter:blur(3px)}
.ap form,.ap .done{padding:24px 22px 22px}
.ap h3{font-family:"Noto Serif KR",serif;font-size:22px;margin:0 0 4px}
.ap .sub{color:var(--soft,#5a6479);font-size:14px;margin:0 0 18px}
.ap label{display:block;font-weight:700;font-size:15px;margin:14px 0 6px}
.ap label em{color:#d4483b;font-style:normal;margin-left:3px}
.ap input[type=text],.ap input[type=tel],.ap textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line,#e2e8f2);border-radius:12px;background:var(--pale,#f4f7fc);color:inherit}
.ap textarea{min-height:90px;resize:vertical}
.ap input:focus,.ap textarea:focus{outline:2px solid var(--lime,#afcb42);outline-offset:1px}
.ap .opts{display:flex;flex-wrap:wrap;gap:8px}
.ap .opts label{margin:0;font-weight:600;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line,#e2e8f2);border-radius:999px;padding:8px 14px;cursor:pointer}
.ap .opts input{accent-color:#2c509e;width:18px;height:18px}
.ap .agree{display:flex;gap:8px;align-items:flex-start;font-weight:500;font-size:13px;color:var(--soft,#5a6479);margin-top:18px}
.ap .agree input{width:18px;height:18px;margin-top:1px;accent-color:#2c509e;flex:none}
.ap .hp{position:absolute;left:-9999px}
.ap .row{display:flex;gap:10px;margin-top:20px}
.ap button{font:inherit;font-weight:800;border:0;border-radius:999px;min-height:50px;padding:0 20px;cursor:pointer}
.ap .go{flex:1;background:var(--lime,#afcb42);color:var(--limeink,#1b2a08)}
.ap .go:disabled{opacity:.6}
.ap .x{background:var(--pale,#f4f7fc);color:inherit}
.ap .err{color:#d4483b;font-size:14px;min-height:20px;margin-top:10px}
.ap .done{text-align:center}
.ap .done .ok{width:56px;height:56px;border-radius:50%;background:var(--lime,#afcb42);color:#1b2a08;display:grid;place-items:center;font-size:28px;font-weight:900;margin:6px auto 14px}
.ap .done a.sms{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:999px;background:#2c509e;color:#fff;font-weight:800;text-decoration:none;margin-top:18px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const dlg=document.createElement('dialog');dlg.className='ap';
dlg.innerHTML=`<form novalidate>
<h3>사업설명회 신청서</h3><p class="sub">남겨 주시면 지사장이 직접 연락드립니다.</p>
<label for="ap-name">교실명 / 원장님 성함<em>*</em></label><input id="ap-name" name="name" type="text" autocomplete="name" placeholder="예: 행복영어 김OO 원장" required>
<label for="ap-phone">연락처<em>*</em></label><input id="ap-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="010-0000-0000" required>
<label for="ap-when">참석 가능 날짜·시간</label><input id="ap-when" name="when" type="text" placeholder="예: 12월 20일 오후, 평일 저녁">
<label>함께 오시는 분</label><div class="opts">
<label><input type="checkbox" name="with" value="부원장님">부원장님</label>
<label><input type="checkbox" name="with" value="영어 선생님">영어 선생님</label>
<label><input type="checkbox" name="with" value="없음">없음</label></div>
<label for="ap-q">궁금한 점</label><textarea id="ap-q" name="q" placeholder="편하게 적어 주세요"></textarea>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="agree"><input type="checkbox" name="agree" required>상담 안내를 위해 이름과 연락처를 받는 데 동의합니다. 상담 목적으로만 사용합니다.</label>
<div class="err" aria-live="polite"></div>
<div class="row"><button type="button" class="x">닫기</button><button type="submit" class="go">신청하기</button></div>
</form>
<div class="done" hidden><div class="ok">✓</div><h3>신청이 접수됐어요</h3><p class="sub">확인하는 대로 지사장이 연락드릴게요.</p>
<a class="sms" href="#">지사장에게 문자로도 알리기</a>
<div class="row"><button type="button" class="x" style="flex:1">닫기</button></div></div>`;
document.body.appendChild(dlg);
const f=dlg.querySelector('form'),done=dlg.querySelector('.done'),err=dlg.querySelector('.err'),go=dlg.querySelector('.go');
f.addEventListener('input',()=>err.textContent='');
dlg.querySelectorAll('.x').forEach(b=>b.onclick=()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const w=[...f.querySelectorAll('input[name=with]')];
w.forEach(c=>c.onchange=()=>{if(c.checked){if(c.value==='없음')w.forEach(o=>{if(o!==c)o.checked=false});else w[2].checked=false}});
const smsHref=t=>{const ios=/iP(hone|ad|od)/.test(navigator.userAgent);return 'sms:'+PHONE+(ios?'&':'?')+'body='+encodeURIComponent(t)};
f.onsubmit=async e=>{
 e.preventDefault();err.textContent='';
 const d={action:'apply',name:f.name.value.trim(),phone:f.phone.value.trim(),when:f.when.value.trim(),
  with:w.filter(c=>c.checked).map(c=>c.value).join(', '),q:f.q.value.trim(),page:PAGE,website:f.website.value};
 if(!d.name){err.textContent='교실명이나 원장님 성함을 적어 주세요.';f.name.focus();return}
 if(d.phone.replace(/\D/g,'').length<9){err.textContent='연락처를 확인해 주세요.';f.phone.focus();return}
 if(!f.agree.checked){err.textContent='개인정보 수집에 동의해 주세요.';return}
 go.disabled=true;go.textContent='보내는 중…';
 try{
  const r=await fetch(API,{method:'POST',body:JSON.stringify(d)});const j=await r.json();
  if(!j.ok)throw new Error(j.error||'');
  done.querySelector('.sms').href=smsHref('[사업설명회 신청] '+d.name+' / '+d.phone+(d.when?' / '+d.when:''));
  f.hidden=true;done.hidden=false;f.reset();
 }catch(x){err.textContent=(x.message&&x.message.length<60?x.message:'전송이 안 됐어요.')+' 잠시 후 다시 시도하거나 전화 주세요.'}
 finally{go.disabled=false;go.textContent='신청하기'}
};
window.openApply=()=>{
 if(!API){window.open(window.MIRAE_FORM,'_blank','noopener');return}
 f.hidden=false;done.hidden=true;err.textContent='';dlg.showModal();
};
document.addEventListener('click',e=>{const a=e.target.closest('[data-apply]');if(a){e.preventDefault();window.openApply()}});
})();
