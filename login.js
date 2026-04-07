// js/login.js - simple client-side auth (for demo). Stores users in hb_users_v1 and session in hb_session_v1
(function(){
  const USERS_KEY = 'hb_users_v1';
  const SESSION_KEY = 'hb_session_v1';
  const ADMIN_SECRET = 'ADM25'; // código corto para admin (ajusta si quieres otro)

  function qs(s, r=document){ return r.querySelector(s); }
  function qsa(s, r=document){ return Array.from(r.querySelectorAll(s)); }

  function loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }catch(e){ return []; } }
  function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
  function setSession(user){ localStorage.setItem(SESSION_KEY, JSON.stringify({ email:user.email, name:user.name||user.email, role:user.role||'user', ts:Date.now() })); updateNav(); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); updateNav(); }
  function getSession(){ try{ return JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); }catch(e){ return null; } }

  // UI: update nav to show login/register or user
  function updateNav(){ qsa('.nav-right').forEach(container => {
    let holder = container.querySelector('.nav-auth');
    if(!holder){ holder = document.createElement('div'); holder.className = 'nav-auth'; container.appendChild(holder); }
    const session = getSession();
    if(session){ 
      const adminLink = session.role === 'admin' ? `<a class="btn-primary" href="admin.html" style="text-decoration:none;padding:8px 12px;border-radius:4px;">🔧 Admin</a>` : '';
      holder.innerHTML = `${adminLink} <span class="nav-user">${escapeHtml(session.name)}</span> <button id="logoutBtn" class="btn-secondary">Cerrar sesión</button>`;
      const btn = holder.querySelector('#logoutBtn'); if(btn) btn.addEventListener('click', ()=>{ clearSession(); });
    }
    else { holder.innerHTML = `<a class="nav-link" href="login.html">Iniciar sesión</a>`; }
  }); }

  function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // Form logic (if on login page)
  function initAuthForm(){ const form = qs('#authForm'); if(!form) return; const tabLogin = qs('#tabLogin'); const tabRegister = qs('#tabRegister'); const nameField = qs('#nameField'); const msg = qs('#authMsg'); const adminAccessPanel = qs('#adminAccessPanel');
    const adminCodeField = qs('#adminCodeField');
    function showRegister(show){ nameField.style.display = show ? 'block':'none'; tabRegister.classList.toggle('active', show); tabLogin.classList.toggle('active', !show); }
    function showForm(){ form.style.display='block'; adminAccessPanel.style.display='none'; msg.textContent=''; showRegister(false); }
    function showAdminPanel(){ form.style.display='none'; adminAccessPanel.style.display='block'; msg.textContent=''; }
    
    tabLogin && tabLogin.addEventListener('click', ()=>{ showRegister(false); msg.textContent=''; });
    tabRegister && tabRegister.addEventListener('click', ()=>{ showRegister(true); msg.textContent=''; });
    showRegister(false);
    
    // Show admin access panel if already logged in as admin
    const session = getSession();
    if(session && session.role === 'admin' && adminAccessPanel){ showAdminPanel(); }
    
    // Handle logout from admin panel
    const logoutBtn = qs('#logoutFromAdmin');
    if(logoutBtn){ logoutBtn.addEventListener('click', (e)=>{ e.preventDefault(); clearSession(); showForm(); }); }

    form.addEventListener('submit', (e)=>{
      e.preventDefault(); msg.textContent=''; const isRegister = nameField.style.display !== 'none'; const name = (qs('#name')||{}).value||''; const email = (qs('#email')||{}).value||''; const pass = (qs('#password')||{}).value||'';
      const adminCode = (qs('#adminCode')||{}).value||'';
      if(!email || !pass){ msg.textContent='Ingrese email y contraseña.'; return; }
      const users = loadUsers();
      if(isRegister){ 
        if(!name){ msg.textContent='Ingrese su nombre.'; return; } 
        if(users.find(u=>u.email===email)){ msg.textContent='El email ya está registrado.'; return; }
        const role = (adminCode && adminCode === ADMIN_SECRET) ? 'admin' : 'user';
        const newUser = { email, password:pass, name, role };
        users.push(newUser); saveUsers(users); setSession(newUser); msg.style.color='#0a6'; msg.textContent='Registro exitoso.'; if(adminAccessPanel && role === 'admin'){ showAdminPanel(); } else { setTimeout(()=> location.href='producto.html',1200); } return; }
      const found = users.find(u=>u.email===email && u.password===pass);
      if(!found){ msg.style.color='#b24'; msg.textContent='Credenciales inválidos.'; return; }
      setSession(found); msg.style.color='#0a6'; msg.textContent='Bienvenido, '+(found.name||found.email)+'.'; if(adminAccessPanel && found.role === 'admin'){ showAdminPanel(); } else { setTimeout(()=> location.href='producto.html',1200); }
    });
  }

  // init
  document.addEventListener('DOMContentLoaded', ()=>{ updateNav(); initAuthForm(); // expose logout globally
    document.addEventListener('click', (e)=>{ if(e.target && e.target.id==='logoutBtn'){ clearSession(); } });
  });

})();
