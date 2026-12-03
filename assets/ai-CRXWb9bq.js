import{bv as U,bA as H,ar as w,bB as G,at as S,au as E,bC as M,by as Y,as as N,bD as V,bE as K,bF as Z,bG as u,v as P,bH as T,bI as X}from"./index-BxnyaD1G.js";import{o as J}from"./_too-large-04aBnRF0.js";const W=7e3,Q=9e4,ee={hostPending:"هذه الميزة بانتظار موافقة صاحب التطبيق على اتصال خارجي — لا توجد مشكلة في الإنترنت لديك.",secretMissing:"هذه الميزة بانتظار إضافة صاحب التطبيق لمفتاح الخدمة الخارجية."},O={hostPending:"This feature is waiting for the app owner to approve an external connection — nothing is wrong with your internet.",secretMissing:"This feature is waiting for the app owner to add the API key for an external service."},te={hostPending:"Este recurso está esperando o dono do app aprovar uma conexão externa — não há nada de errado com a sua internet.",secretMissing:"Este recurso está esperando o dono do app adicionar a chave de API de um serviço externo."},ae={hostPending:"Esta función está esperando que el dueño de la app apruebe una conexión externa — no hay ningún problema con tu internet.",secretMissing:"Esta función está esperando que el dueño de la app agregue la clave de API de un servicio externo."},re={en:O,ar:ee,pt:te,es:ae},oe=`
  :host {
    position: fixed;
    /* One slot above the write strip (which owns the bottom edge) so a quota
       refusal and an integration wall can both be visible without overlap. */
    bottom: calc(max(8px, env(safe-area-inset-bottom)) + 52px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 2147483647;
    /* Informational only — must never intercept a tap (shell:38 dead-tap class). */
    pointer-events: none;
    max-width: min(92vw, 420px);
  }
  .chip {
    font: 500 13px/1.35 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      'Helvetica Neue', Arial, sans-serif;
    color: #FFFFFF;
    background: rgba(24, 24, 27, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 10px;
    padding: 9px 13px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
    text-align: center;
    opacity: 0;
    transition: opacity 180ms ease;
  }
  .chip.in { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { .chip { transition: none; } }
`;let d=null,b=null,_=0;function ne(){if(b&&(clearTimeout(b),b=null),d){try{d.remove()}catch{}d=null}}function C({kind:e}={}){if(typeof document>"u"||!document.body)return;const t=Date.now();if(t<_||d)return;_=t+Q;const a=U(),r=re[a]||O;d=document.createElement("div"),d.dir=H(a)?"rtl":"ltr";const n=d.attachShadow({mode:"closed"}),o=document.createElement("style");o.textContent=oe,n.appendChild(o);const s=document.createElement("div");s.className="chip",s.setAttribute("role","status"),s.setAttribute("aria-live","polite"),s.textContent=r[e]||r.hostPending,n.appendChild(s),document.body.appendChild(d),requestAnimationFrame(()=>{try{s.classList.add("in")}catch{}}),b=setTimeout(ne,W)}const ie={};function j(){const t=Number((typeof import.meta<"u"&&ie||{}).VITE_ZRB_UPLOAD_MAX_MB);return Number.isFinite(t)&&t>0?t:25}const I="",F="4cfd7e62-f1a6-47a8-89a5-14ac8f97d40a",se=12e4,R=()=>Math.round(se*Math.max(1,j()/25)),Me={async fromUrl(e,t={}){const a=e&&typeof e=="object"?e:null,r=a?"":String(e||"");console.log("[storage] fromUrl:",a?`action ${a.action}`:r.substring(0,80));const n=a?{action:a.action,params:a.params||{}}:{url:r};t.filename&&(n.filename=t.filename),t.private&&(n.private=!0),!a&&t.headers&&typeof t.headers=="object"&&(n.headers=t.headers);const o=await Y(i=>w(`${I}/api/app/${F}/storage/from-url`,{method:"POST",headers:{...N(),...i},body:JSON.stringify(n)},{timeoutMs:R(),route:"storage/from-url"}));if(S(o),!o.ok)try{await E(o,"Failed to fetch and store URL","storage/from-url")}catch(i){throw i.status===429?M({kind:i.code==="QUOTA_EXCEEDED"?"uploadFull":"upload"}):i.code==="HOST_NOT_APPROVED"?C({kind:"hostPending"}):i.code==="SECRET_MISSING"&&C({kind:"secretMissing"}),i}const s=await o.json();return console.log("[storage] fromUrl done:",s.url),s},async upload(e,t="file.bin",a={}){t&&typeof t=="object"&&(a=t,t=e&&e.name||"file.bin"),console.log("[storage] upload:",t,`(${e.size} bytes)`);const r=j();if(e.size>r*1024*1024)throw J("storage/upload",e.size,r);const n=new FormData;n.append("file",e,t),a&&a.private&&n.append("private","true");const o=await w(`${I}/api/app/${F}/storage/upload`,{method:"POST",headers:G(),body:n},{timeoutMs:R(),route:"storage/upload"});if(S(o),!o.ok)try{await E(o,"Upload failed","storage/upload")}catch(i){throw i.status===429&&M({kind:i.code==="QUOTA_EXCEEDED"?"uploadFull":"upload"}),i}const s=await o.json();return console.log("[storage] upload done:",s.url),s}},ce=["starter","pro","ultra"],de={starter:"Starter",pro:"Pro",ultra:"Ultra"},le={freeDailyH:"نفد رصيدك اليومي",freeDailySub:"يتجدد رصيدك المجاني اليومي عند منتصف الليل (UTC).<br>اشترك في خطة للحصول على رصيد شهري أكبر.",freeMonthlyH:"وصلت إلى الحد الشهري المجاني",freeMonthlySub:"استخدمت رصيدك المجاني لهذا الشهر.<br>اشترك في خطة للمزيد.",restrictedH:"هذا الحساب لا يحصل على رصيد مجاني",restrictedSub:"لا يوجد رصيد مجاني يتجدد على هذا الحساب.<br>الباقات وشحن الرصيد تعمل بشكل طبيعي.",paidH:e=>`نفد رصيد خطتك ${e}`,paidSub:"أعد التعبئة أو قم بالترقية للمتابعة",topup:(e,t)=>`إضافة ${e} رصيد — $${t}`,topupFallback:"إضافة رصيد",upgradeTo:(e,t)=>`الترقية إلى ${e} — ${t}/شهر`,upgradeToFallback:e=>`الترقية إلى ${e}`,perMo:"/شهر",needLine:(e,t)=>`يحتاج هذا الطلب إلى ${e} كريدت، ولديك ${t}.`,seePlans:"عرض الخطط والأسعار",close:"إغلاق",poweredBy:"مقدَّم من <span>Zrb</span>",freeDailySubPlain:"يتجدد رصيدك المجاني اليومي عند منتصف الليل (UTC).",freeMonthlySubPlain:"استخدمت رصيدك المجاني لهذا الشهر.",restrictedSubPlain:"لا يوجد رصيد مجاني يتجدد على هذا الحساب."},B={freeDailyH:"Today’s credits are used up",freeDailySub:"Your free daily credits refresh at midnight UTC.<br>Get a plan for more credits every month.",freeMonthlyH:"Monthly free limit reached",freeMonthlySub:"You’ve used this month’s free credits.<br>Get a plan to unlock more.",restrictedH:"This account doesn’t receive free credits",restrictedSub:"No free credits refresh on this account.<br>Plans and credit top-ups work normally.",paidH:e=>`Your ${e} credits are used up`,paidSub:"Top up or upgrade to keep going",topup:(e,t)=>`Top up ${e} credits — $${t}`,topupFallback:"Top up credits",upgradeTo:(e,t)=>`Upgrade to ${e} — ${t}/mo`,upgradeToFallback:e=>`Upgrade to ${e}`,perMo:"/mo",needLine:(e,t)=>`This request needs ${e} credits. You have ${t}.`,seePlans:"See plans & pricing",close:"Close",poweredBy:"Powered by <span>Zrb</span>",freeDailySubPlain:"Your free daily credits refresh at midnight UTC.",freeMonthlySubPlain:"You’ve used this month’s free credits.",restrictedSubPlain:"No free credits refresh on this account."},q={freeDailyH:"Os créditos de hoje acabaram",freeDailySub:"Seus créditos grátis diários renovam à meia-noite (UTC).<br>Assine um plano para ter mais créditos todo mês.",freeMonthlyH:"Limite grátis do mês atingido",freeMonthlySub:"Você usou os créditos grátis deste mês.<br>Assine um plano para liberar mais.",restrictedH:"Esta conta não recebe créditos grátis",restrictedSub:"Nenhum crédito grátis é renovado nesta conta.<br>Planos e recargas de créditos funcionam normalmente.",paidH:e=>`Os créditos do seu plano ${e} acabaram`,paidSub:"Recarregue ou faça upgrade para continuar",topup:(e,t)=>`Recarregar ${e} créditos — $${t}`,topupFallback:"Recarregar créditos",upgradeTo:(e,t)=>`Fazer upgrade para ${e} — ${t}/mês`,upgradeToFallback:e=>`Fazer upgrade para ${e}`,perMo:"/mês",needLine:(e,t)=>`Este pedido precisa de ${e} créditos. Você tem ${t}.`,seePlans:"Ver planos e preços",close:"Fechar",poweredBy:"Com tecnologia de <span>Zrb</span>",freeDailySubPlain:"Seus créditos grátis diários renovam à meia-noite (UTC).",freeMonthlySubPlain:"Você usou os créditos grátis deste mês.",restrictedSubPlain:"Nenhum crédito grátis é renovado nesta conta."},pe={freeDailyH:"Se acabaron los créditos de hoy",freeDailySub:"Tus créditos gratis diarios se renuevan a medianoche (UTC).<br>Elige un plan para tener más créditos cada mes.",freeMonthlyH:"Llegaste al límite gratis del mes",freeMonthlySub:"Ya usaste los créditos gratis de este mes.<br>Elige un plan para desbloquear más.",restrictedH:"Esta cuenta no recibe créditos gratis",restrictedSub:"En esta cuenta no se renuevan créditos gratis.<br>Los planes y las recargas de créditos funcionan con normalidad.",paidH:e=>`Se acabaron los créditos de tu plan ${e}`,paidSub:"Recarga o mejora tu plan para seguir",topup:(e,t)=>`Recargar ${e} créditos — $${t}`,topupFallback:"Recargar créditos",upgradeTo:(e,t)=>`Mejorar a ${e} — ${t}/mes`,upgradeToFallback:e=>`Mejorar a ${e}`,perMo:"/mes",needLine:(e,t)=>`Esta solicitud necesita ${e} créditos. Tienes ${t}.`,seePlans:"Ver planes y precios",close:"Cerrar",poweredBy:"Con tecnología de <span>Zrb</span>",freeDailySubPlain:"Tus créditos gratis diarios se renuevan a medianoche (UTC).",freeMonthlySubPlain:"Ya usaste los créditos gratis de este mes.",restrictedSubPlain:"En esta cuenta no se renuevan créditos gratis."},ue={en:B,ar:le,pt:q,es:pe},ge=`
  :host {
    --cg-bg: #FFFFFF;
    --cg-cream: #F1EFE8;
    --cg-line: rgba(36,56,184,0.25);
    --cg-line-soft: rgba(36,56,184,0.15);
    --cg-ink: #20255C;
    --cg-ink-soft: #5A5F96;
    --cg-ink-mute: #5A5F96;
    --cg-accent: #FF4FA3;
    --cg-primary: #20255C;
    --cg-primary-hover: #000000;
    --cg-overlay: rgba(20, 16, 6, 0.42);
    --cg-font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      'Helvetica Neue', Arial, sans-serif;

    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
      max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    overflow-y: auto;
    font-family: var(--cg-font);
    color: var(--cg-ink);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .overlay {
    position: fixed;
    inset: 0;
    background: var(--cg-overlay);
    animation: cg-fade 0.22s ease both;
  }

  @keyframes cg-fade { from { opacity: 0 } }

  @keyframes cg-pop {
    from { opacity: 0; transform: translateY(16px) scale(0.985); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .card {
    position: relative;
    width: 100%;
    max-width: 380px;
    margin: auto;
    background: var(--cg-bg);
    border: 1px solid var(--cg-line);
    border-radius: 24px;
    box-shadow:
      0 1px 1px rgba(28, 18, 8, 0.04),
      0 30px 64px -34px rgba(28, 18, 8, 0.55),
      0 8px 22px -14px rgba(20, 16, 6, 0.20);
    animation: cg-pop 0.30s cubic-bezier(0.22, 1, 0.36, 1) both;
    overflow: hidden;
  }

  .body { padding: 28px 24px 22px; text-align: center; }

  .icon {
    width: 52px; height: 52px; margin: 0 auto 14px;
    border-radius: 15px; background: var(--cg-accent);
    display: flex; align-items: center; justify-content: center;
  }
  .icon svg { display: block; }
  /* Zrb hidden (W3): the pink chip is Zrb's — neutral, as the sign-in
     window's chip under white-label (auth-modal :host(.wk-nobrand)). */
  :host(.wk-nobrand) .icon { background: #EDEDF0; }

  .headline {
    font-size: 19px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.2;
    color: var(--cg-ink);
    text-wrap: balance;
    margin-bottom: 7px;
  }

  .sub {
    font-size: 14px;
    font-weight: 500;
    color: var(--cg-ink-soft);
    text-wrap: pretty;
    margin-bottom: 20px;
  }

  .plans {
    border: 1px solid var(--cg-line);
    border-radius: 14px;
    overflow: hidden;
    margin-bottom: 18px;
    text-align: start;
  }

  /* The whole row is the tap target (≥46px) — the price is the affordance. */
  .plan-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 46px;
    padding: 8px 8px 8px 15px;
    font-size: 13.5px;
    color: var(--cg-ink);
    text-decoration: none;
    transition: background 0.15s;
  }
  .plan-row:hover { background: var(--cg-cream); }
  .plan-row + .plan-row { border-top: 1px solid var(--cg-line-soft); }

  .plan-name  { font-weight: 700; min-width: 52px; }
  .plan-credits { color: var(--cg-ink-mute); flex: 1; }

  .plan-price {
    flex-shrink: 0;
    padding: 7px 13px;
    font-size: 13px;
    font-weight: 700;
    color: var(--cg-ink);
    background: var(--cg-cream);
    border: 1px solid var(--cg-line);
    border-radius: 999px;
  }

  .btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 48px;
    padding: 12px 16px;
    font-size: 14.5px;
    font-weight: 700;
    font-family: var(--cg-font);
    border: none;
    border-radius: 999px;
    cursor: pointer;
    text-decoration: none;
    color: #fff;
    background: var(--cg-primary);
    transition: background 0.16s;
  }

  .btn:hover { background: var(--cg-primary-hover); }

  .btn-outline {
    background: transparent;
    color: var(--cg-ink);
    border: 1.5px solid var(--cg-line);
    margin-top: 8px;
  }

  .btn-outline:hover { background: var(--cg-cream); border-color: var(--cg-ink); }

  .note {
    margin-top: 14px;
    font-size: 12px;
    color: var(--cg-ink-mute);
  }

  .close-btn {
    position: absolute;
    top: 13px;
    inset-inline-end: 13px;
    width: 30px;
    height: 30px;
    border: 1px solid var(--cg-line);
    background: var(--cg-cream);
    cursor: pointer;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--cg-ink-mute);
    font-size: 15px;
    line-height: 1;
    padding: 0;
    transition: background 0.18s, color 0.18s, border-color 0.18s;
  }
  /* 44px+ hit area without changing the visual size. */
  .close-btn::after { content: ''; position: absolute; inset: -9px; }
  .close-btn:hover { background: var(--cg-ink); color: #fff; border-color: var(--cg-ink); }

  .footer {
    text-align: center;
    padding: 12px 24px;
    border-top: 1px solid var(--cg-line-soft);
    font-size: 11.5px;
    color: var(--cg-ink-mute);
    font-weight: 500;
  }

  .footer span { color: var(--cg-ink); font-weight: 700; }

  @media (max-width: 480px) {
    .card { max-width: 420px; }
    .body { padding: 24px 18px 18px; }
  }
`,m='<div class="icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 2 L4.5 13.5 H11 L10 22 L19.5 9.5 H12.5 Z" fill="#20255C"/></svg></div>';function z(e){return String(e).replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`)}function D(e,t){return Number(e).toLocaleString(t===q?"pt-BR":"en-US")}function fe(e,t,a,r){var n;if(ce.includes(e)){const s=((n=(a&&Array.isArray(a.plans)?a.plans:[]).find(i=>i.id===e))==null?void 0:n.label)||de[e]||e;return`${m}<div class="headline">${r.paidH(z(s))}</div>`}return t==="restricted"?`${m}<div class="headline">${r.restrictedH}</div><div class="sub">${r.restrictedSubPlain}</div>`:t==="monthly"?`${m}<div class="headline">${r.freeMonthlyH}</div><div class="sub">${r.freeMonthlySubPlain}</div>`:`${m}<div class="headline">${r.freeDailyH}</div><div class="sub">${r.freeDailySubPlain}</div>`}let x=!1;function he(e,t,a,r){if(x)return Promise.resolve(null);x=!0;const n=U(),o=ue[n]||B;return V(),new Promise(s=>{const i=document.createElement("div");i.dir=H(n)?"rtl":"ltr",i.classList.add("wk-nobrand");const c=i.attachShadow({mode:"closed"});function l(){x=!1,document.removeEventListener("keydown",$),i.remove(),s(null)}const k=document.createElement("style");k.textContent=ge,c.appendChild(k);const y=document.createElement("div");y.className="overlay",y.addEventListener("click",l),c.appendChild(y);const g=document.createElement("div");g.className="card",g.addEventListener("click",p=>p.stopPropagation()),c.appendChild(g);const f=document.createElement("button");f.className="close-btn",f.innerHTML="&#x2715;",f.setAttribute("aria-label",o.close),f.addEventListener("click",l),g.appendChild(f);const h=document.createElement("div");if(h.className="body",h.innerHTML=fe(e,t,a,o),r&&typeof r.required=="number"&&r.required>0){const p=typeof r.remaining=="number"&&r.remaining>=0?r.remaining:0,A=h.querySelector(".headline");A&&A.insertAdjacentHTML("afterend",`<div class="sub">${z(o.needLine(D(r.required,o),D(p,o)))}</div>`)}g.appendChild(h),h.querySelectorAll("a.btn, a.plan-row").forEach(p=>{p.addEventListener("click",()=>setTimeout(l,300))});function $(p){p.key==="Escape"&&l()}document.addEventListener("keydown",$),document.body.appendChild(i)})}async function me(e){const t=await Z(e),a=t&&t.code||null;if(!(a==="CREDITS_EXHAUSTED"||t.exhaustion!==void 0||!a&&t.tier!==void 0))throw u(t.error||"Too many requests — please wait a moment and try again.",{status:429,code:a||"RATE_LIMITED",body:t});if(t.tier==="anonymous"&&!P.isAuthenticated()){if(await P.signIn({reason:"credits",pricing:t.pricing})){const o=u("Signed in — retrying with your new credits.",{status:429,code:"CREDITS_EXHAUSTED",body:t});throw o.retryable=!0,o}}else t.tier!=="anonymous"&&await he(t.tier,t.exhaustion,t.pricing,{required:t.required,remaining:t.remaining});throw u(t.error||"Credits exhausted",{status:429,code:"CREDITS_EXHAUSTED",body:t})}async function be(e){let t=await e();if(t.status===429)try{await me(t)}catch(a){if(!(a&&a.retryable===!0))throw a;t=await e()}if(t.status===401)try{K(await t.clone().json())}catch{}return t}const ye={"X-Zrb-Keepalive":"1"};function xe(e){return!!e&&typeof e=="object"&&e.__wk==="envelope"&&typeof e.status=="number"}function ve(e,t){if(xe(e))return{ok:e.status<400,status:e.status,body:e.body};const a=typeof t=="number"?t:200;return{ok:a<400,status:a,body:e}}const we=33e4;async function Se(e,t,{timeoutMs:a=we}={}){let r,n=null;const o=Symbol("deadline"),s=new Promise((i,c)=>{a>0&&(n=setTimeout(()=>c(o),a))});try{r=await Promise.race([e.json(),s])}catch(i){if(i===o){try{e.body&&typeof e.body.cancel=="function"&&e.body.cancel()}catch{}const l=u(`Request timed out after ${Math.round(a/1e3)}s`,{code:"TIMEOUT",route:t});throw T({route:t,status:0,code:"TIMEOUT",message:l.message}),l}const c=u("The connection dropped before the server finished — please try again",{code:"KEEPALIVE_CUT",route:t,cause:i});throw T({route:t,status:0,code:"KEEPALIVE_CUT",message:c.message}),c}finally{n&&clearTimeout(n)}return ve(r,e.status)}function Ee(e,t,a,r){const n=e&&e.body&&typeof e.body=="object"?e.body:{},o=e&&typeof e.status=="number"?e.status:500,s=X({status:o,headers:t&&t.headers},n),i=typeof n.error=="string"&&n.error||`${a} (${o})`,c=u(i,{status:o,code:s,route:r,body:n});throw o>=500&&T({route:r,status:o,code:s,message:i}),c}const Te="",ke="4cfd7e62-f1a6-47a8-89a5-14ac8f97d40a",L=33e4;async function v(e,t){const a=await be(()=>w(`${Te}/api/app/${ke}/ai`,{method:"POST",headers:{...N(),...ye},body:JSON.stringify(e)},{timeoutMs:L,route:"ai"}));S(a),a.ok||await E(a,t,"ai");const r=await Se(a,"ai",{timeoutMs:L});return r.ok||Ee(r,a,t,"ai"),r.body}const Pe={async run(e,t={}){var r,n,o,s;console.log("[ai] run called: prompt="+(typeof e=="string"?e.length:0)+" chars"+(t.image?", image":"")+((r=t.images)!=null&&r.length?", images="+t.images.length:"")+((n=t.pdfs)!=null&&n.length?", pdfs="+t.pdfs.length:"")+(t.json?", json":""));const a=await v({prompt:e,stream:!1,...t},"AI request failed");return console.log("[ai] run result: text="+(((o=a.text)==null?void 0:o.length)||0)+" chars, images="+(((s=a.images)==null?void 0:s.length)||0)),a},async stream(e,t={}){console.log("[ai] stream called: prompt="+(typeof e=="string"?e.length:0)+" chars");const a=await v({prompt:e,stream:!0,...t},"AI stream failed");console.log("[ai] stream connected");const r=typeof(a==null?void 0:a.text)=="string"?a.text:"",n=new TextEncoder().encode(r);return new ReadableStream({start(o){n.length&&o.enqueue(n),o.close()}})},async chat({system:e,messages:t}={}){var n;const a=Array.isArray(t)?t.length:0;console.log("[ai] chat called: system="+((e==null?void 0:e.length)||0)+" chars, messages="+a);const r=await v({system:e,messages:t},"AI chat failed");return console.log("[ai] chat result: text="+(((n=r.text)==null?void 0:n.length)||0)+" chars"),r}};export{ye as K,Pe as a,C as b,Se as r,Me as s,Ee as t};
