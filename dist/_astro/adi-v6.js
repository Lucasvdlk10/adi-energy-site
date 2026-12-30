/* ADI&Energy v3 — menu, reveal, contadores, gráfico e formulário progressivo LeadsHub */
(function(){
'use strict';
var $=function(s,b){return (b||document).querySelector(s)};
var $$=function(s,b){return Array.prototype.slice.call((b||document).querySelectorAll(s))};
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* menu mobile */
var toggle=$('#toggle');
function setMenu(open){
  document.body.classList.toggle('open',open);
  if(toggle){toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar navegação':'Abrir navegação');}
}
if(toggle){
  toggle.addEventListener('click',function(){setMenu(!document.body.classList.contains('open'));});
  $$('nav a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
  matchMedia('(max-width:1050px)').addEventListener('change',function(){setMenu(false);});
}
addEventListener('scroll',function(){var h=$('header');if(h)h.classList.toggle('down',scrollY>6);},{passive:true});

/* reveal + gráfico + contadores */
function animateCount(el){
  var target=parseFloat(el.getAttribute('data-count')),suffix=el.getAttribute('data-suffix')||'',prefix=el.getAttribute('data-prefix')||'',dec=parseInt(el.getAttribute('data-decimals')||'0',10);
  function fmt(v){return prefix+v.toFixed(dec).replace('.',',')+suffix;}
  if(reduced){el.textContent=fmt(target);return;}
  var t0=null,dur=1800;
  function tick(t){
    if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);
    el.textContent=fmt(target*e);
    if(p<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
if(!reduced)$$('.stat [data-count]').forEach(function(el){var dec=parseInt(el.getAttribute('data-decimals')||'0',10);el.textContent=(el.getAttribute('data-prefix')||'')+(0).toFixed(dec).replace('.',',')+(el.getAttribute('data-suffix')||'');});
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(!en.isIntersecting)return;
    en.target.classList.add('in');
    $$('[data-count]',en.target).forEach(animateCount);
    if(en.target.hasAttribute('data-count'))animateCount(en.target);
    io.unobserve(en.target);
  });
},{threshold:0,rootMargin:'0px 0px -40px'}):null;
$$('.rv,.hero-card.chart,.stat').forEach(function(el){
  if(io&&!reduced)io.observe(el);
  else{el.classList.add('in');$$('[data-count]',el).forEach(animateCount);if(el.hasAttribute('data-count'))animateCount(el);}
});

/* ===== Formulário progressivo (Typeform) -> LeadsHub =====
   Padrão Marketing Core: POST https://leadshub.marketingcore.com.br/api/leads/ingest
   com form_token público (o mesmo embutido nos sites da Marketing Core),
   cada resposta enviada na hora com o mesmo lead_session_id (parcial recuperável). */
var LEAD_ENDPOINT='https://leadshub.marketingcore.com.br/api/leads/ingest';
var FORM_TOKEN='405d4f86eaff7a757ebfb9eba978cf66b88bd4c6';
var ICONS={
  wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  chart:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m7 14 4-4 3 3 5-6"/>',
  brief:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  tag:'<path d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4Z"/><circle cx="7" cy="7" r="1.5"/>'
};
function icon(name){return '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||'')+'</svg>';}
var STEPS=[
  {key:'servico',q:'Que ajuda você procura?',hint:'Escolha o serviço que mais combina com o seu momento.',type:'options',opts:[
    ['BPO financeiro','bpo-financeiro','wallet'],['Gestão financeira','gestao-financeira','chart'],['Gestão empresarial','gestao-empresarial','brief']]},
  {key:'dor',q:'O que mais pesa hoje?',hint:'Isso ajuda nossa equipe a preparar a conversa.',type:'options',opts:[
    ['Contas atrasadas','contas-atrasadas','alert'],['Não sei quanto sobra','nao-sei-quanto-sobra','help'],
    ['Falta tempo para conferir','falta-tempo','clock'],['Quero comparar preços','comparar-precos','tag']]},
  {key:'name',q:'Como podemos chamar você?',hint:'Seu primeiro nome já basta.',type:'text',input:'text',autocomplete:'given-name',placeholder:'Seu nome'},
  {key:'phone',q:'Qual é o seu WhatsApp?',hint:'É por ele que nossa equipe responde, sem spam.',type:'text',input:'tel',autocomplete:'tel',placeholder:'(31) 99999-9999'}
];
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uuid(){return (crypto.randomUUID?crypto.randomUUID():'adi-'+Date.now()+'-'+Math.random().toString(16).slice(2));}

$$('form[data-adi-form]').forEach(function(form){
  var sessionId=uuid(),data={},i=0,sent={};
  var pageTag=form.getAttribute('data-tag')||'site';
  function payload(stage,completed){
    var p=new URLSearchParams(location.search);
    var fields={
      name:data.name||'',phone:data.phone||'',email:'',
      servico:data.servico||'',dor:data.dor||'',
      tag:(data.servico||pageTag),tags:[data.servico||pageTag,pageTag],
      source:'adi-energy',origem:'adi-energy',
      lead_session_id:sessionId,submission_id:sessionId,
      stage:stage,etapa:stage,completed:!!completed,
      consent:!!completed,page:location.pathname
    };
    return {form_name:'adi-energy-contato',source:'adi-energy',form_token:FORM_TOKEN,fields:fields,
      page_url:location.href,
      tracking:{utm_source:p.get('utm_source')||'',utm_medium:p.get('utm_medium')||'',utm_campaign:p.get('utm_campaign')||'',utm_term:p.get('utm_term')||'',utm_content:p.get('utm_content')||'',gclid:p.get('gclid')||'',fbclid:p.get('fbclid')||''},
      wrdab_website:'',wrdab_elapsed_ms:String(Math.max(1000,Math.round(performance.now())))};
  }
  function send(stage,completed){
    /* cada resposta vai na hora, mesmo lead_session_id: parcial recuperável */
    try{
      return fetch(LEAD_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify(payload(stage,completed)),keepalive:true})
        .then(function(r){return r.json().catch(function(){return {};}).then(function(j){sent[stage]=r.ok&&j.success===true;return sent[stage];});})
        .catch(function(){sent[stage]=false;return false;});
    }catch(e){sent[stage]=false;return Promise.resolve(false);}
  }

  var DDDS={11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,21:1,22:1,24:1,27:1,28:1,31:1,32:1,33:1,34:1,35:1,37:1,38:1,41:1,42:1,43:1,44:1,45:1,46:1,47:1,48:1,49:1,51:1,53:1,54:1,55:1,61:1,62:1,63:1,64:1,65:1,66:1,67:1,68:1,69:1,71:1,73:1,74:1,75:1,77:1,79:1,81:1,82:1,83:1,84:1,85:1,86:1,87:1,88:1,89:1,91:1,92:1,93:1,94:1,95:1,96:1,97:1,98:1,99:1};
  function maskPhone(v){
    var d=String(v).replace(/\D/g,'');
    if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);
    d=d.slice(0,11);
    if(!d)return '';
    if(d.length<2)return '('+d;
    if(d.length===2)return '('+d+') ';
    var out='('+d.slice(0,2)+') ';
    var rest=d.slice(2);
    if(rest.length<=1)return out+rest;
    if(rest.length<=5)return out+rest[0]+' '+rest.slice(1);
    return out+rest[0]+' '+rest.slice(1,5)+'-'+rest.slice(5,9);
  }
  function phoneError(v){
    var d=String(v).replace(/\D/g,'');
    if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);
    if(d.length>=2&&!DDDS[d.slice(0,2)])return 'Esse DDD não existe. Confira o DDD da sua cidade.';
    if(d.length!==11)return 'Informe o WhatsApp completo: DDD + 9 + número.';
    if(d[2]!=='9')return 'Celular no Brasil começa com 9 depois do DDD.';
    if(/^(\d)\1+$/.test(d.slice(2)))return 'Confira o número, ele parece repetido.';
    return '';
  }
  function render(){
    if(i>=STEPS.length){finish();return;}
    var st=STEPS[i],body='';
    if(st.type==='options'){
      body='<div class="choices">'+st.opts.map(function(o){
        return '<button type="button" class="choice'+(data[st.key]===o[1]?' sel':'')+'" data-val="'+o[1]+'" data-label="'+esc(o[0])+'"><span class="ic">'+icon(o[2])+'</span>'+esc(o[0])+'</button>';
      }).join('')+'</div>';
    }else{
      if(st.key==='phone'){
        body='<div class="phone-wrap"><span class="phone-prefix"><span class="flag-br" aria-hidden="true"><svg viewBox="0 0 22 16" width="22" height="16"><rect width="22" height="16" fill="#009739"/><polygon points="11,2 20,8 11,14 2,8" fill="#fedD00"/><circle cx="11" cy="8" r="3.2" fill="#012169"/></svg></span>+55</span><input type="tel" id="adi-in" autocomplete="tel-national" inputmode="numeric" placeholder="(31) 9 8626-9023" value="'+esc(data[st.key]||'')+'" aria-label="'+esc(st.q)+'"></div>';
      }else{
        body='<input type="'+st.input+'" id="adi-in" autocomplete="'+st.autocomplete+'" placeholder="'+st.placeholder+'" value="'+esc(data[st.key]||'')+'" aria-label="'+esc(st.q)+'">';
      }
    }
    form.innerHTML='<p class="q">'+esc(st.q)+'</p><p class="hint">'+esc(st.hint)+'</p>'+body+
      '<p class="err" role="alert"></p><div class="rowbtn">'+
      (i>0?'<button type="button" class="back">&larr; Voltar</button>':'')+
      (st.type==='options'?'':'<button type="submit" class="btn">Avançar <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button>')+
      '</div><p class="privacy">Não envie senhas nem dados bancários. Suas respostas vão para a equipe da ADI &amp; Energy.</p>';
    $$('.choice',form).forEach(function(b){
      b.addEventListener('click',function(){
        data[st.key]=b.getAttribute('data-val');data[st.key+'_label']=b.getAttribute('data-label');
        $$('.choice',form).forEach(function(x){x.classList.remove('sel');});b.classList.add('sel');
        send(st.key,false);
        setTimeout(function(){i++;render();},reduced?0:260);
      });
    });
    var back=$('.back',form);if(back)back.addEventListener('click',function(){i--;render();});
    var input=$('#adi-in',form);
    if(input&&st.key==='phone'){input.addEventListener('input',function(){input.value=maskPhone(input.value);var e=$('.err',form);if(e)e.textContent='';});}
    if(input&&matchMedia('(pointer:fine)').matches)input.focus();
  }
  function finish(){
    send('completed',true);
    var first=(data.name||'').split(' ')[0];
    var msg='Olá, equipe ADI & Energy! Sou '+(data.name||'')+'. Quero um orçamento de '+(data.servico_label||'BPO financeiro')+'. Minha situação: '+(data.dor_label||'')+'. Podemos conversar?';
    form.innerHTML='<div class="ok-ic"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>'+
      '<p class="q">Recebido'+(first?', '+esc(first):'')+'!</p>'+
      '<p class="hint">Nossa equipe já tem suas respostas. Para agilizar, abra o WhatsApp com a mensagem pronta:</p>'+
      '<div class="rowbtn"><a class="btn" href="https://wa.me/5531992281305?text='+encodeURIComponent(msg)+'">Abrir WhatsApp</a></div>'+
      '<p class="privacy">Atendimento de segunda a sexta, em horário comercial. Timóteo • Ipatinga • Vale do Aço.</p>';
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var st=STEPS[i];if(!st||st.type==='options')return;
    var input=$('#adi-in',form),val=(input.value||'').trim(),err=$('.err',form);
    if(st.key==='name'&&val.length<2){err.textContent='Conte seu nome para continuarmos.';input.focus();return;}
    if(st.key==='phone'){var pe=phoneError(val);if(pe){err.textContent=pe;input.focus();return;}val=maskPhone(val);}
    data[st.key]=val;
    send(st.key,false);
    i++;render();
  });
  render();
});
})();

/* ===== simulador interativo dos posts (arrastar = gráfico se move) ===== */
(function(){
'use strict';
var fmt=function(v){return 'R$ '+Math.round(v).toLocaleString('pt-BR');};
var num=function(v){return Math.round(v).toLocaleString('pt-BR');};
var SIMS={
 fluxo:{labels:['Seg','Ter','Qua','Qui','Sex','Sáb'],calc:function(v){
   var dias=[.18,.16,.2,.18,.2,.08],saidas=[.24,.18,.26,.14,.12,.06],saldo=v.saldo,serie=[],neg=null;
   for(var i=0;i<6;i++){saldo+=v.entradas*dias[i]-v.saidas*saidas[i];serie.push(saldo);
     if(saldo<0&&neg===null)neg=['segunda','terça','quarta','quinta','sexta','sábado'][i];}
   return {serie:serie,verdict:neg?{warn:true,text:'O caixa fica negativo já na '+neg+'. É esse dia que você negocia primeiro: prazo do fornecedor ou antecipação de um recebimento.'}
     :{text:'A semana fecha com '+fmt(saldo)+' em caixa. Com essa folga, dá para programar a próxima compra sem apertar a folha.'}};}},
 margem:{labels:['Fatura','Custos','Imposto','Frete','Comissão','Sobra'],calc:function(v){
   var custos=v.fatura*.55,imposto=v.fatura*.09,frete=v.fatura*.04,comissao=v.fatura*.05;
   var sobra=v.fatura*(v.margem/100),preso=v.fatura*(v.prazo/30)*.5;
   return {serie:[v.fatura,-custos,-imposto,-frete,-comissao,sobra],gold:[5],
     verdict:sobra<v.fatura*.08?{warn:true,text:'Sobram '+fmt(sobra)+' ('+v.margem+'%) e cerca de '+fmt(preso)+' ficam presos no prazo de recebimento. Vender mais nessas condições aumenta o aperto — ajuste margem ou prazo antes de acelerar.'}
     :{text:'Sobram '+fmt(sobra)+' ('+v.margem+'%) por mês. Com '+v.prazo+' dias para receber, cerca de '+fmt(preso)+' ficam no caminho: é o caixa que precisa cobrir esse intervalo.'}};}},
 tempo:{labels:['Hoje','Com BPO'],calc:function(v){
   var mes=v.horas*4.33,livres=mes*.8;
   return {serie:[mes,mes-livres],gold:[1],
     verdict:{text:'São '+num(mes)+' horas por mês na rotina. Delegando conferência, agenda e conciliação, cerca de '+num(livres)+' horas voltam para você vender, atender e decidir — a aprovação continua sua.'}};}},
 sinais:{labels:['Rotina','Atrasos','Risco'],calc:function(v){
   var risco=Math.min(100,Math.round(v.horas*4+v.atrasos*9));
   return {serie:[v.horas*4.33,v.atrasos,risco],gold:[2],
     verdict:risco>=60?{warn:true,text:'Índice de risco '+risco+'/100: a rotina já depende demais de você. O primeiro passo é tirar a lista de vencimentos da sua cabeça e colocar numa agenda conferida.'}
     :{text:'Índice de risco '+risco+'/100. A rotina ainda respira — é a melhor hora de organizar, antes que atraso vire juros e retrabalho.'}};}}
};
document.querySelectorAll('[data-sim]').forEach(function(box){
  var cfg=SIMS[box.getAttribute('data-sim')];if(!cfg)return;
  var bars=box.querySelector('.sim-bars'),labels=box.querySelector('.sim-labels'),
      verdict=box.querySelector('.sim-verdict'),inputs=[].slice.call(box.querySelectorAll('input[type=range]'));
  bars.innerHTML=cfg.labels.map(function(){return '<div class="sim-col"><b></b><i></i></div>';}).join('');
  labels.innerHTML=cfg.labels.map(function(l){return '<span>'+l+'</span>';}).join('');
  var cols=[].slice.call(bars.children);
  function render(){
    var v={};
    inputs.forEach(function(inp){
      v[inp.getAttribute('data-key')]=parseFloat(inp.value);
      var pct=(inp.value-inp.min)/(inp.max-inp.min)*100;
      inp.style.setProperty('--fill',pct+'%');
      var out=box.querySelector('output[for="'+inp.id+'"]');
      if(out)out.textContent=(inp.getAttribute('data-fmt')==='money'?fmt(inp.value):num(inp.value)+(inp.getAttribute('data-suffix')||''));
    });
    var r=cfg.calc(v),max=Math.max.apply(null,r.serie.map(Math.abs).concat([1]));
    r.serie.forEach(function(val,i){
      var col=cols[i];if(!col)return;
      col.className='sim-col'+(val<0?' neg':'')+((r.gold||[]).indexOf(i)>-1?' gold':'');
      col.querySelector('i').style.height=Math.max(5,Math.abs(val)/max*100)+'%';
      col.querySelector('b').textContent=box.getAttribute('data-sim')==='tempo'||box.getAttribute('data-sim')==='sinais'?num(val):fmt(val);
    });
    verdict.textContent=r.verdict.text;
    verdict.className='sim-verdict'+(r.verdict.warn?' warn':'');
  }
  inputs.forEach(function(inp){inp.addEventListener('input',render);});
  render();
});
})();

/* carrossel depoimentos: setas ativam quando houver mais relatos */
(function(){'use strict';
 document.querySelectorAll('.t-carousel').forEach(function(c){
  var track=c.querySelector('.t-track'),prev=c.querySelector('.t-prev'),next=c.querySelector('.t-next');
  if(!track||!prev||!next)return;
  function update(){
   var over=track.scrollWidth>track.clientWidth+8;
   prev.disabled=!over||track.scrollLeft<=4;
   next.disabled=!over||track.scrollLeft>=track.scrollWidth-track.clientWidth-4;
  }
  function step(dir){var card=track.querySelector('blockquote');track.scrollBy({left:dir*((card?card.offsetWidth:320)+22),behavior:'smooth'});}
  prev.addEventListener('click',function(){step(-1);});
  next.addEventListener('click',function(){step(1);});
  track.addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);update();
 });
})();
