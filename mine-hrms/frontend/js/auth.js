(function(){
  const page = location.pathname.split('/').pop();
  if (page === 'login.html') {
    const form = document.getElementById('login-form');
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      const error = document.getElementById('error');
      error.classList.add('hidden');
      try {
        const data = await API.post('/auth/login',{email:document.getElementById('email').value,password:document.getElementById('password').value});
        localStorage.setItem('hrms_token',data.token); localStorage.setItem('hrms_user',JSON.stringify(data.user));
        location.href='dashboard.html';
      } catch (e) { error.textContent=e.message; error.classList.remove('hidden'); }
    });
  } else {
    if (!localStorage.getItem('hrms_token')) location.href='login.html';
    const user = JSON.parse(localStorage.getItem('hrms_user') || '{}');
    const app=document.getElementById('app');
    if(app) app.innerHTML=`<aside class="sidebar"><div class="brand"><span class="brand-mark">MH</span><div><strong>Mine HRMS</strong><small>Human Resources</small></div></div><nav><a class="nav-link ${page==='dashboard.html'?'active':''}" href="dashboard.html">▦ <span>Dashboard</span></a><a class="nav-link ${page==='employees.html'?'active':''}" href="employees.html">♟ <span>Employees</span></a><a class="nav-link ${page==='rosters.html'?'active':''}" href="rosters.html">▥ <span>Rosters</span></a></nav><div class="sidebar-footer"><div>${user.name||''}</div><button class="btn" id="logout">Logout</button></div></aside><header class="topbar"><strong>${user.role||''}</strong></header>`;
    document.getElementById('logout')?.addEventListener('click',()=>{localStorage.removeItem('hrms_token');localStorage.removeItem('hrms_user');location.href='login.html';});
  }
})();
