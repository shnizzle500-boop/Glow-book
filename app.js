
const el = sel => document.querySelector(sel);

const affirmations = [
  "I am allowed to be a work in progress and a beautiful masterpiece at once.",
  "Today I’m gentle with myself; small steps still count.",
  "My body, mind and spirit are on the same team.",
  "I create calm by choosing what matters and letting the rest go.",
  "Every breath is a soft reset.",
  "I trust my timing; I don’t have to rush to be worthy.",
  "There is gold in my ordinary moments."
];

function isoKey(d=new Date()){const t=new Date(d.getTime()-d.getTimezoneOffset()*60000);return t.toISOString().slice(0,10);}

function getEntry(key){
  return JSON.parse(localStorage.getItem('gb_'+key)||'null')||{dateKey:key,gratitude1:'',gratitude2:'',gratitude3:'',affirmation:'',reflection:'',breakfast:'',lunch:'',dinner:'',snacks:'',selfCareNotes:'',agenda:[]};
}
function saveEntry(e){localStorage.setItem('gb_'+e.dateKey, JSON.stringify(e));}

function renderAgenda(items){
  const ul = el('#agendaList'); ul.innerHTML='';
  items.forEach((it,i)=>{
    const li=document.createElement('li');
    li.innerHTML=`<span>${it.time?it.time+' • ':''}${it.title}</span><button data-i="${i}">Delete</button>`;
    li.querySelector('button').onclick=()=>{const dk=el('#datePicker').value; const e=getEntry(dk); e.agenda.splice(i,1); saveEntry(e); renderAgenda(e.agenda);};
    ul.appendChild(li);
  });
}

function loadDate(key){
  el('#datePicker').value = key;
  const e = getEntry(key);
  if(!e.affirmation){ e.affirmation = affirmations[Math.floor(Date.now()/(24*60*60*1000)) % affirmations.length]; saveEntry(e); }
  el('#g1').value=e.gratitude1; el('#g2').value=e.gratitude2; el('#g3').value=e.gratitude3;
  el('#affirmation').value=e.affirmation; el('#reflection').value=e.reflection;
  el('#breakfast').value=e.breakfast; el('#lunch').value=e.lunch; el('#dinner').value=e.dinner; el('#snacks').value=e.snacks;
  el('#selfCare').value=e.selfCareNotes;
  renderAgenda(e.agenda);
}

function addAgenda(){ const time=el('#agendaTime').value.trim(); const title=el('#agendaTitle').value.trim(); if(!title) return; const e=getEntry(el('#datePicker').value); e.agenda.push({time,title}); saveEntry(e); el('#agendaTime').value=''; el('#agendaTitle').value=''; renderAgenda(e.agenda); }
function saveToday(){ const e=getEntry(el('#datePicker').value); e.gratitude1=el('#g1').value; e.gratitude2=el('#g2').value; e.gratitude3=el('#g3').value; e.affirmation=el('#affirmation').value; e.reflection=el('#reflection').value; saveEntry(e); alert('Saved.'); }
function saveMeals(){ const e=getEntry(el('#datePicker').value); e.breakfast=el('#breakfast').value; e.lunch=el('#lunch').value; e.dinner=el('#dinner').value; e.snacks=el('#snacks').value; saveEntry(e); alert('Meals saved.'); }
function saveSelf(){ const e=getEntry(el('#datePicker').value); e.selfCareNotes=el('#selfCare').value; saveEntry(e); alert('Self‑care saved.'); }
function shareToday(){ const e=getEntry(el('#datePicker').value); let t=`Glow Book — ${e.dateKey}\n`; if(e.agenda.length){t+='Agenda:\n'+e.agenda.map(x=>'• '+(x.time?x.time+' ':'')+x.title).join('\n')+'\n';} if(e.gratitude1||e.gratitude2||e.gratitude3){t+='\nGratitude:\n'; if(e.gratitude1)t+='1. '+e.gratitude1+'\n'; if(e.gratitude2)t+='2. '+e.gratitude2+'\n'; if(e.gratitude3)t+='3. '+e.gratitude3+'\n';} if(e.affirmation)t+='\nAffirmation: '+e.affirmation+'\n'; if(e.reflection)t+='\nReflection: '+e.reflection+'\n'; if(navigator.share){navigator.share({text:t});} else {navigator.clipboard.writeText(t); alert('Copied to clipboard.');} }

document.addEventListener('DOMContentLoaded', ()=>{
  const dk = isoKey(); el('#datePicker').value=dk; loadDate(dk);
  el('#prevDay').onclick=()=>{const d=new Date(el('#datePicker').value); d.setDate(d.getDate()-1); loadDate(isoKey(d));};
  el('#nextDay').onclick=()=>{const d=new Date(el('#datePicker').value); d.setDate(d.getDate()+1); loadDate(isoKey(d));};
  el('#datePicker').addEventListener('change', e=>loadDate(e.target.value));
  el('#addAgenda').onclick=addAgenda; el('#saveToday').onclick=saveToday; el('#saveMeals').onclick=saveMeals; el('#saveSelf').onclick=saveSelf; el('#shareToday').onclick=shareToday;
  // shopping list
  const loadShop=()=>{const items=JSON.parse(localStorage.getItem('gb_shop')||'[]'); const ul=document.querySelector('#shopList'); ul.innerHTML=''; items.forEach((it,i)=>{const li=document.createElement('li'); li.innerHTML = `<span>${it.done?'✅ ':''}${it.name}</span><span><button data-a="toggle" data-i="${i}">Tick</button> <button data-a="del" data-i="${i}">Del</button></span>`; ul.appendChild(li);});};
  const addItem=()=>{const name=document.querySelector('#newItem').value.trim(); if(!name) return; const items=JSON.parse(localStorage.getItem('gb_shop')||'[]'); items.push({name,done:false}); localStorage.setItem('gb_shop', JSON.stringify(items)); document.querySelector('#newItem').value=''; loadShop();};
  const clickShop=(e)=>{const b=e.target.closest('button'); if(!b) return; const i=+b.dataset.i; const a=b.dataset.a; const items=JSON.parse(localStorage.getItem('gb_shop')||'[]'); if(a==='toggle'){items[i].done=!items[i].done;} if(a==='del'){items.splice(i,1);} localStorage.setItem('gb_shop', JSON.stringify(items)); loadShop();};
  document.querySelector('#addItem').onclick=addItem; document.querySelector('#shopList').onclick=clickShop; loadShop();
});
