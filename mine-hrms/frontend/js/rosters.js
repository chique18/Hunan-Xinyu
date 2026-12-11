(async function(){
  const department=document.getElementById('department'),month=document.getElementById('month'),year=document.getElementById('year');
  const grid=document.getElementById('roster-grid'),status=document.getElementById('save-status'),codeSelect=document.getElementById('roster-code');
  let currentRoster=null,codes=[],employees=[],saveTimer=null;
  year.value=new Date().getFullYear();
  month.innerHTML=Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i+1===new Date().getMonth()+1?'selected':''}>${new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(2020,i,1))}</option>`).join('');
  try{
    department.innerHTML+=(await API.get('/departments')).map(d=>`<option value="${d._id}">${d.name}</option>`).join('');
    codes=await API.get('/rosters/codes');
    codeSelect.innerHTML=codes.map(c=>`<option value="${c.code}">${c.code} - ${c.description}</option>`).join('');
  }catch(error){alert(error.message);}
  function daysInMonth(){return new Date(Number(year.value),Number(month.value),0).getDate();}
  function dateString(day){return `${year.value}-${String(month.value).padStart(2,'0')}-${String(day).padStart(2,'0')}`;}
  function entryMap(roster){const map={};roster?.entries?.forEach(e=>map[`${e.employee}-${e.date}`]=e.code);return map;}
  async function load(){
    if(!department.value){alert('Select a department');return;}
    const rosters=await API.get(`/rosters?department=${department.value}&month=${month.value}&year=${year.value}`);
    currentRoster=rosters[0]||null;
    employees=(await API.get(`/employees?department=${department.value}&status=Active&limit=100`)).items;
    if(!currentRoster)currentRoster={department:department.value,month:Number(month.value),year:Number(year.value),entries:[],status:'Draft'};
    render();
  }
  function render(){
    const count=daysInMonth(),map=entryMap(currentRoster);
    let html=`<table><thead><tr><th>Employee Number</th><th>Employee Name</th>`;
    for(let d=1;d<=count;d++){const date=new Date(Number(year.value),Number(month.value)-1,d);const weekend=[0,6].includes(date.getDay());html+=`<th ${weekend?'style="background:#f1f5f4"':''}>${d}<br><small>${new Intl.DateTimeFormat('en',{weekday:'narrow'}).format(date)}</small></th>`;}html+='</tr></thead><tbody>';
    employees.forEach(e=>{
      html+=`<tr><td>${e.employeeNumber}</td><td>${e.fullName}</td>`;
      for(let d=1;d<=count;d++){const date=dateString(d),key=`${e._id}-${date}`,code=map[key]||'';const info=codes.find(c=>c.code===code);html+=`<td style="${info?'background:'+info.colour+'20':''}"><input class="roster-cell" data-employee="${e._id}" data-date="${date}" value="${code}" maxlength="1" style="border-color:${info?.colour||'#cbd5ce'}"></td>`;}
      html+='</tr>';
    });
    html+='</tbody></table>';
    grid.innerHTML=html;
    grid.querySelectorAll('.roster-cell').forEach(input=>input.addEventListener('input',event=>{
      event.target.value=event.target.value.toUpperCase();
      scheduleSave();
    }));
  }
  function collectEntries(){
    return [...grid.querySelectorAll('.roster-cell')].map(input=>({employee:input.dataset.employee,date:input.dataset.date,code:input.value.toUpperCase(),overrideReason:''})).filter(e=>e.code);
  }
  function scheduleSave(){status.className='save-status pending';status.textContent='Saving pending changes…';clearTimeout(saveTimer);saveTimer=setTimeout(save,true);}
  async function save(draft=true){
    if(!department.value||!employees.length)return;
    const body={department:department.value,month:Number(month.value),year:Number(year.value),entries:collectEntries(),status:draft?'Draft':currentRoster.status};
    try{
      if(currentRoster._id){currentRoster=await API.put('/rosters/'+currentRoster._id,body);}
      else{currentRoster=await API.post('/rosters',body);}
      status.className='save-status saved';status.textContent='Saved at '+new Date().toLocaleTimeString();
    }catch(error){status.className='save-status failed';status.textContent=error.message;}
  }
  document.getElementById('load-roster').addEventListener('click',()=>load().catch(e=>alert(e.message)));
  document.getElementById('save-roster').addEventListener('click',()=>save(true));
  document.getElementById('submit-roster').addEventListener('click',async()=>{await save(true);try{const r=await API.post('/rosters/'+currentRoster._id+'/submit',{});currentRoster=r;status.textContent='Submitted for approval';status.className='save-status saved';}catch(e){alert(e.message);}});
  document.getElementById('print-roster').addEventListener('click',()=>window.print());
  document.getElementById('export-roster').addEventListener('click',()=>{
    const rows=[['Employee Number','Employee Name',...Array.from({length:daysInMonth()},(_,i)=>i+1)]];
    employees.forEach(e=>{const row=[e.employeeNumber,e.fullName];for(let d=1;d<=daysInMonth();d++){const input=grid.querySelector(`[data-employee="${e._id}"][data-date="${dateString(d)}"]`);row.push(input?.value||'');}rows.push(row);});
    const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=`roster-${year.value}-${month.value}.csv`;a.click();URL.revokeObjectURL(url);
  });
})();
