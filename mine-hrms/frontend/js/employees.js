(async function(){
  const departmentSelect=document.getElementById('department-filter');
  const formDepartment=document.getElementById('form-department');
  const siteSelect=document.getElementById('form-site');
  let departments=[],sites=[];
  try{
    departments=await API.get('/departments'); sites=await API.get('/sites');
    const options=departments.map(d=>`<option value="${d._id}">${d.name}</option>`).join('');
    departmentSelect.insertAdjacentHTML('beforeend',options); formDepartment.innerHTML=options;
    siteSelect.insertAdjacentHTML('beforeend',sites.map(s=>`<option value="${s._id}">${s.name}</option>`).join(''));
  }catch(error){console.error(error);}
  async function load(){
    const params=new URLSearchParams();
    if(document.getElementById('search').value)params.set('search',document.getElementById('search').value);
    if(departmentSelect.value)params.set('department',departmentSelect.value);
    if(document.getElementById('status-filter').value)params.set('status',document.getElementById('status-filter').value);
    try{
      const data=await API.get('/employees?'+params);
      document.getElementById('employee-rows').innerHTML=data.items.map(e=>`<tr><td><strong>${e.employeeNumber}</strong><br>${e.fullName}</td><td>${e.department?.name||'-'}</td><td>${e.jobTitle||'-'}</td><td>${e.site?.name||'-'}</td><td><span class="badge ${e.employmentStatus.toLowerCase()}">${e.employmentStatus}</span></td></tr>`).join('')||'<tr><td colspan="5">No employees found</td></tr>';
    }catch(error){alert(error.message);}
  }
  document.getElementById('search').addEventListener('input',debounce(load,300));
  departmentSelect.addEventListener('change',load); document.getElementById('status-filter').addEventListener('change',load);
  const dialog=document.getElementById('employee-dialog');
  document.getElementById('add-employee').addEventListener('click',()=>dialog.showModal());
  document.getElementById('cancel-dialog').addEventListener('click',()=>dialog.close());
  document.getElementById('employee-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    Object.keys(data).forEach(k=>{if(!data[k])delete data[k];});
    try{await API.post('/employees',data);dialog.close();event.currentTarget.reset();load();}catch(error){alert(error.message);}
  });
  function debounce(fn,delay){let timer;return (...args)=>{clearTimeout(timer);timer=setTimeout(()=>fn(...args),delay);};}
  load();
})();
