(async function(){
  document.getElementById('today').textContent=new Intl.DateTimeFormat('en',{dateStyle:'full'}).format(new Date());
  try{
    const data=await API.get('/dashboard');
    const cards=[
      ['Total employees',data.totalEmployees],['Active employees',data.activeEmployees],
      ['Employees on leave',data.employeesOnLeave],['Suspended',data.suspendedEmployees],
      ['New this month',data.newEmployeesThisMonth],['Pending leave',data.pendingLeaveRequests],
      ['Rosters awaiting approval',data.rostersAwaitingApproval]
    ];
    document.getElementById('stats').innerHTML=cards.map(([label,value])=>`<article class="stat-card"><strong>${value||0}</strong><span>${label}</span></article>`).join('');
    const max=Math.max(...data.departments.map(d=>d.count),1);
    document.getElementById('department-chart').innerHTML=data.departments.map(d=>`<div class="bar-item"><div class="bar" style="height:${Math.max(8,d.count/max*180)}px"></div><div class="bar-label">${d.name}<br><strong>${d.count}</strong></div></div>`).join('');
  }catch(error){alert(error.message);}
})();
