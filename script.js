const CONFIG={
 emailNoivo:"gabriel.noivo@exemplo.com",   // e-mail que recebe confirmações e mensagens (fictício)
 pix:"pix.amandaegabriel@exemplo.com",      // chave Pix (fictícia)
 formEndpoint:"",                            // ex.: "https://formsubmit.co/ajax/SEU_EMAIL" quando hospedar o site
 date:new Date("2028-10-08T16:00:00-03:00")
};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const toast=t=>{const el=$("#toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2200)};
const brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});

/* envio: usa o endpoint real se configurado; senão simula o envio para o e-mail do noivo */
async function send(subject,data){
 if(CONFIG.formEndpoint){
  const r=await fetch(CONFIG.formEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:subject,...data})});
  if(!r.ok)throw new Error("falha");return;
 }
 await new Promise(r=>setTimeout(r,700));
 console.log("[simulado] para "+CONFIG.emailNoivo,subject,data);
}

/* NAV */
const nav=$("#nav"),burger=$("#burger");
const onScroll=()=>nav.classList.toggle("solid",scrollY>60||nav.classList.contains("open"));
addEventListener("scroll",onScroll,{passive:true});onScroll();
burger.addEventListener("click",()=>{const o=nav.classList.toggle("open");burger.setAttribute("aria-expanded",o);onScroll()});
document.querySelectorAll(".links a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");burger.setAttribute("aria-expanded",false);onScroll()}));
const secIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll(".links a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
document.querySelectorAll("#home,.page").forEach(s=>secIO.observe(s));

/* COUNTDOWN */
const pad=n=>String(n).padStart(2,"0");
function tick(){
 let ms=CONFIG.date-Date.now();
 if(ms<=0){$("#count").innerHTML='<div style="grid-column:1/-1"><b>Felizes para sempre!</b><span>O grande dia chegou.</span></div>';clearInterval(timer);return}
 const s=Math.floor(ms/1000);
 $("#cd-d").textContent=Math.floor(s/86400);$("#cd-h").textContent=pad(Math.floor(s%86400/3600));
 $("#cd-m").textContent=pad(Math.floor(s%3600/60));$("#cd-s").textContent=pad(s%60);
}
const timer=setInterval(tick,1000);tick();

/* AGENDA */
const ev={title:"Casamento de Amanda & Gabriel",loc:"Igreja do Santíssimo Sacramento, Condomínio Espiritual Uirapuru, Fortaleza - CE",
 desc:"Cerimônia às 16h. Confirme sua presença no site do casamento.",start:"20281008T190000Z",end:"20281009T030000Z"};
$("#gcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(ev.title)+"&dates="+ev.start+"/"+ev.end+"&details="+encodeURIComponent(ev.desc)+"&location="+encodeURIComponent(ev.loc)+"&ctz=America/Fortaleza";
$("#ocal").href="https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&subject="+encodeURIComponent(ev.title)+"&startdt=2028-10-08T16:00:00-03:00&enddt=2028-10-09T00:00:00-03:00&location="+encodeURIComponent(ev.loc)+"&body="+encodeURIComponent(ev.desc);
let framed=true;try{framed=window.top!==window.self}catch(e){}
if(!framed){ // fora do visualizador (site hospedado por vocês), o .ics pode ser baixado
 const ics=$("#ics");ics.hidden=false;
 ics.addEventListener("click",()=>{
  const body=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Amanda e Gabriel//Casamento//PT","BEGIN:VEVENT","UID:casamento-amanda-gabriel-20281008","DTSTAMP:20261201T120000Z","DTSTART:"+ev.start,"DTEND:"+ev.end,"SUMMARY:"+ev.title,"LOCATION:"+ev.loc.replace(/,/g,"\\,"),"DESCRIPTION:"+ev.desc.replace(/,/g,"\\,"),"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:Amanhã é o casamento!","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([body],{type:"text/calendar"}));a.download="casamento-amanda-gabriel.ics";a.click();
 });
}

/* RSVP */
const rsvp=$("#rsvp"),rDone=$("#r-done");
const qtyWrap=$("#qty-wrap");
rsvp.addEventListener("change",e=>{if(e.target.name==="go")qtyWrap.hidden=e.target.value==="nao"});
function showRsvp(d){
 rsvp.hidden=true;rDone.hidden=false;
 const yes=d.go==="sim";
 rDone.innerHTML='<div class="result '+(yes?"yes":"no")+'" role="status"><h3>'+(yes?"Presença confirmada!":"Que pena!")+'</h3>'+
  '<p><b>'+esc(d.name)+'</b></p>'+
  (yes?'<p>'+(d.qty>1?esc(d.qty)+" pessoas confirmadas":"1 pessoa confirmada")+' · 08/10/2028 às 16h</p><p>Mal podemos esperar para celebrar com você.</p>'
      :'<p>Você informou que não poderá comparecer.</p><p>Obrigado por avisar — você estará em nossos corações.</p>')+
  '</div><p class="note">Resposta enviada aos noivos. <button class="linkbtn" id="r-edit">Alterar resposta</button></p>';
 $("#r-edit").addEventListener("click",()=>{store.del("ag-rsvp");rDone.hidden=true;rsvp.hidden=false;$("#r-name").value=d.name;$("#r-tel").value=d.tel||"";rsvp.querySelector('[value="'+d.go+'"]').checked=true;$("#r-qty").value=d.qty;qtyWrap.hidden=d.go==="nao"});
}
rsvp.addEventListener("submit",async e=>{
 e.preventDefault();
 const name=$("#r-name").value.trim(),goEl=rsvp.querySelector('[name=go]:checked'),err=$("#r-err");
 if(name.length<3){err.textContent="Por favor, informe seu nome.";$("#r-name").focus();return}
 if(!goEl){err.textContent="Conte para a gente se você vai ou não.";return}
 err.textContent="";
 const d={name,go:goEl.value,qty:goEl.value==="sim"?+$("#r-qty").value:0,tel:$("#r-tel").value.trim(),at:new Date().toISOString()};
 const b=$("#r-btn");b.disabled=true;b.textContent="Enviando…";
 try{await send("Confirmação de presença — "+name,d);store.set("ag-rsvp",d);showRsvp(d)}
 catch(x){err.textContent="Não conseguimos enviar agora. Tente novamente em instantes."}
 finally{b.disabled=false;b.textContent="Enviar confirmação"}
});
const savedR=store.get("ag-rsvp");if(savedR&&savedR.name)showRsvp(savedR);

/* PRESENTES */
const I={
 pan:'<path d="M8 22h30v12a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z"/><path d="M38 26h10M6 22h34M18 16c0-3 3-3 3-6M26 16c0-3 3-3 3-6"/>',
 fryer:'<rect x="12" y="10" width="28" height="32" rx="8"/><rect x="17" y="24" width="18" height="12" rx="3"/><circle cx="26" cy="17" r="2.5"/>',
 plates:'<circle cx="24" cy="26" r="15"/><circle cx="24" cy="26" r="9"/><path d="M4 12v12M4 18h2M44 12v28"/>',
 blender:'<path d="M16 8h18l-3 22H19z"/><rect x="15" y="30" width="20" height="12" rx="3"/><path d="M16 15h8M17 21h7"/><circle cx="25" cy="36" r="2"/>',
 bed:'<path d="M6 38V14M6 30h38v8M6 24h38a0 0 0 0 1 0 0v6"/><rect x="10" y="18" width="12" height="6" rx="3"/>',
 towel:'<path d="M12 8h24v32H12z"/><path d="M12 32h24M16 36h16"/><path d="M8 8h32"/>',
 coffee:'<path d="M10 18h24v12a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z"/><path d="M34 22h4a4 4 0 0 1 0 8h-4M17 8c0 3-2 3-2 6M24 8c0 3-2 3-2 6"/>',
 glass:'<path d="M12 8h10c0 9-2 14-5 14s-5-5-5-14zM26 8h10c0 9-2 14-5 14s-5-5-5-14z"/><path d="M17 22v14M31 22v14M12 40h10M26 40h10"/>',
 vacuum:'<path d="M34 6 22 34"/><rect x="10" y="32" width="22" height="9" rx="4"/><circle cx="14" cy="43" r="1.5"/><circle cx="28" cy="43" r="1.5"/>',
 bolt:'<path d="M27 4 12 26h11l-3 18 16-24H25z"/>',
 house:'<path d="M6 22 24 7l18 15M11 18v22h26V18"/><path d="M20 40V28h8v12"/>',
 wifi:'<path d="M6 18a26 26 0 0 1 36 0M12 25a17 17 0 0 1 24 0M18 32a8 8 0 0 1 12 0"/><circle cx="24" cy="38" r="2"/>',
 cart:'<path d="M5 8h6l5 22h22l4-15H13"/><circle cx="19" cy="38" r="3"/><circle cx="35" cy="38" r="3"/>',
 plane:'<path d="M44 8 4 22l14 5 4 13 6-9 10 7z"/><path d="M18 27 44 8"/>',
 water:'<path d="M24 6c8 11 13 18 13 24a13 13 0 0 1-26 0c0-6 5-13 13-24z"/>',
 flame:'<path d="M24 42c-8 0-13-5-13-12 0-8 7-11 8-20 5 4 7 8 7 12 2-2 3-4 3-7 5 4 8 9 8 15 0 7-5 12-13 12z"/><path d="M24 42c-3 0-5-2-5-5 0-3 3-5 4-9 3 3 6 5 6 9 0 3-2 5-5 5z"/>',
 sofa:'<path d="M10 22v-6a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v6"/><path d="M6 24a4 4 0 0 1 8 0v4h20v-4a4 4 0 0 1 8 0v12H6z"/><path d="M10 36v4M38 36v4"/>',
 heart:'<path d="M24 40S9 31 7 22c-2-7 2-13 9-13 4 0 6 2 8 5 2-3 4-5 8-5 7 0 11 6 9 13-2 9-17 18-17 18z"/>'
};
const G={
 casa:[["Jogo de panelas","pan",650],["Air fryer","fryer",450],["Aparelho de jantar","plates",380],["Liquidificador","blender",250],["Jogo de cama casal","bed",320],["Jogo de toalhas","towel",220],["Cafeteira","coffee",300],["Taças de cristal","glass",180],["Aspirador de pó","vacuum",500]],
 contas:[["Conta de luz do 1º mês","bolt",200],["Conta de água","water",100],["Internet do mês","wifi",120],["Aluguel / prestação","house",800],["Primeiro supermercado","cart",400],["Gás de cozinha","flame",130],["Móveis da casa","sofa",700],["Lua de mel","plane",600],["Valor livre","heart",0]]
};
let cur="casa";
function renderGifts(){
 $("#gifts").innerHTML=G[cur].map(([n,ic,p],i)=>'<article class="gift"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[ic]+'</svg><h4>'+n+'</h4><div class="price">'+(p?brl(p):"Você escolhe")+'</div><button class="btn" data-g="'+i+'">Presentear</button></article>').join("");
}
renderGifts();
document.querySelector(".tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=b.dataset.t;document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-selected",x===b));renderGifts()});
const modal=$("#modal");let last=null;
$("#gifts").addEventListener("click",e=>{
 const b=e.target.closest("[data-g]");if(!b)return;last=b;
 const [n,,p]=G[cur][b.dataset.g];
 $("#g-title").textContent=cur==="casa"?"Presente para a casa":"Ajuda nas contas";
 $("#g-name").textContent=n;$("#g-price").textContent=p?brl(p):"valor livre";$("#g-price2").textContent=p?brl(p):"o valor que preferir";
 $("#g-key").textContent=CONFIG.pix;$("#g-msg").textContent="Presente: "+n+" — (seu nome)";
 modal.classList.add("show");$("#g-close").focus();
});
const closeM=()=>{modal.classList.remove("show");last&&last.focus()};
$("#g-close").addEventListener("click",closeM);
modal.addEventListener("click",e=>{if(e.target===modal)closeM()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("show"))closeM()});
modal.addEventListener("click",async e=>{
 const b=e.target.closest("[data-copy]");if(!b)return;
 const t=(b.dataset.copy==="key"?$("#g-key"):$("#g-msg")).textContent;
 try{await navigator.clipboard.writeText(t);toast("Copiado!")}
 catch(x){const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r);toast("Selecionado — é só copiar")}
});

/* MENSAGEM */
const msg=$("#msg"),mDone=$("#m-done");
msg.addEventListener("submit",async e=>{
 e.preventDefault();
 const name=$("#m-name").value.trim(),text=$("#m-text").value.trim(),err=$("#m-err");
 if(name.length<2){err.textContent="Diga quem está escrevendo.";$("#m-name").focus();return}
 if(text.length<3){err.textContent="Escreva sua mensagem.";$("#m-text").focus();return}
 err.textContent="";const b=$("#m-btn");b.disabled=true;b.textContent="Enviando…";
 try{
  await send("Mensagem para os noivos — "+name,{name,text});
  msg.hidden=true;mDone.hidden=false;
  mDone.innerHTML='<div class="result yes" role="status"><h3>Obrigado, '+esc(name.split(" ")[0])+'!</h3><p style="font-style:italic">“'+esc(text)+'”</p><p>Sua mensagem chegou até nós com muito carinho.</p></div><p class="note"><button class="linkbtn" id="m-again">Escrever outra mensagem</button></p>';
  $("#m-again").addEventListener("click",()=>{$("#m-text").value="";mDone.hidden=true;msg.hidden=false;$("#m-text").focus()});
 }catch(x){err.textContent="Não conseguimos enviar agora. Tente novamente."}
 finally{b.disabled=false;b.textContent="Enviar mensagem"}
});
