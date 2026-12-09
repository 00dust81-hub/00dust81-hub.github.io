import{d5 as S,d6 as b,ay as l,d7 as _,aA as p,aB as u,d8 as h,bB as E,az as T}from"./index-Cv4I0rxa.js";import{o as M}from"./_too-large-DmOopI7P.js";const A=7e3,I=9e4,P={hostPending:"هذه الميزة بانتظار موافقة صاحب التطبيق — ستعمل قريباً.",secretMissing:"هذه الميزة بانتظار إضافة صاحب التطبيق لمفتاح الخدمة الخارجية."},y={hostPending:"This feature is waiting for the app owner to approve an external connection — nothing is wrong with your internet.",secretMissing:"This feature is waiting for the app owner to add the API key for an external service."},R={hostPending:"Este recurso está esperando o dono do app aprovar uma conexão externa — não há nada de errado com a sua internet.",secretMissing:"Este recurso está esperando o dono do app adicionar a chave de API de um serviço externo."},F={hostPending:"Esta función está esperando que el dueño de la app apruebe una conexión externa — no hay ningún problema con tu internet.",secretMissing:"Esta función está esperando que el dueño de la app agregue la clave de API de un servicio externo."},N={en:y,ar:P,pt:R,es:F},O=`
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
`;let d=null,c=null,m=0;function U(){if(c&&(clearTimeout(c),c=null),d){try{d.remove()}catch{}d=null}}function f({kind:t}={}){if(typeof document>"u"||!document.body)return;const e=Date.now();if(e<m||d)return;m=e+I;const o=S(),i=N[o]||y;d=document.createElement("div"),d.dir=b(o)?"rtl":"ltr";const s=d.attachShadow({mode:"closed"}),a=document.createElement("style");a.textContent=O,s.appendChild(a);const n=document.createElement("div");n.className="chip",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.textContent=i[t]||i.hostPending,s.appendChild(n),document.body.appendChild(d),requestAnimationFrame(()=>{try{n.classList.add("in")}catch{}}),c=setTimeout(U,A)}const D={};function v(){const e=Number((typeof import.meta<"u"&&D||{}).VITE_ZRB_UPLOAD_MAX_MB);return Number.isFinite(e)&&e>0?e:25}const g="",w="4cfd7e62-f1a6-47a8-89a5-14ac8f97d40a",k=12e4,x=()=>Math.round(k*Math.max(1,v()/25)),B={async fromUrl(t,e={}){const o=t&&typeof t=="object"?t:null,i=o?"":String(t||"");console.log("[storage] fromUrl:",o?`action ${o.action}`:i.substring(0,80));const s=o?{action:o.action,params:o.params||{}}:{url:i};e.filename&&(s.filename=e.filename),e.private&&(s.private=!0),!o&&e.headers&&typeof e.headers=="object"&&(s.headers=e.headers);const a=await E(r=>l(`${g}/api/app/${w}/storage/from-url`,{method:"POST",headers:{...T(),...r},body:JSON.stringify(s)},{timeoutMs:x(),route:"storage/from-url"}));if(p(a),!a.ok)try{await u(a,"Failed to fetch and store URL","storage/from-url")}catch(r){throw r.status===429?h({kind:r.code==="QUOTA_EXCEEDED"?"uploadFull":"upload"}):r.code==="HOST_NOT_APPROVED"?f({kind:"hostPending"}):r.code==="SECRET_MISSING"&&f({kind:"secretMissing"}),r}const n=await a.json();return console.log("[storage] fromUrl done:",n.url),n},async upload(t,e="file.bin",o={}){e&&typeof e=="object"&&(o=e,e=t&&t.name||"file.bin"),console.log("[storage] upload:",e,`(${t.size} bytes)`);const i=v();if(t.size>i*1024*1024)throw M("storage/upload",t.size,i);const s=new FormData;s.append("file",t,e),o&&o.private&&s.append("private","true");const a=await l(`${g}/api/app/${w}/storage/upload`,{method:"POST",headers:_(),body:s},{timeoutMs:x(),route:"storage/upload"});if(p(a),!a.ok)try{await u(a,"Upload failed","storage/upload")}catch(r){throw r.status===429&&h({kind:r.code==="QUOTA_EXCEEDED"?"uploadFull":"upload"}),r}const n=await a.json();return console.log("[storage] upload done:",n.url),n}};export{f as a,B as s};
