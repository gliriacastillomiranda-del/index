// js/admin.js - protect admin page and display users with actions
(function(){
  const USERS_KEY = 'hb_users_v1';
  const SESSION_KEY = 'hb_session_v1';

  function qs(s,r=document){ return r.querySelector(s); }
  function qsa(s,r=document){ return Array.from(r.querySelectorAll(s)); }

  function getSession(){ try{ return JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); }catch(e){ return null; } }
  function loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY)||'[]'); }catch(e){ return []; } }
  function saveUsers(users){ localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

  function showNotification(msg, type='success'){
    const notif = qs('#adminMsg');
    if(!notif) return;
    notif.textContent = msg;
    notif.className = `admin-notification show ${type}`;
    setTimeout(()=>{ notif.classList.remove('show'); }, 3000);
  }

  function deleteUser(email){
    if(!confirm(`¿Eliminar usuario ${email}?`)) return;
    let users = loadUsers();
    users = users.filter(u => u.email !== email);
    saveUsers(users);
    showNotification(`Usuario ${email} eliminado.`, 'success');
    renderUsers();
  }

  function toggleUserStatus(email){
    if(!confirm(`¿Cambiar estado de ${email}?`)) return;
    let users = loadUsers();
    const user = users.find(u => u.email === email);
    if(user){ user.active = user.active === false ? true : false; saveUsers(users); showNotification(`${email} ${user.active ? 'activado' : 'desactivado'}.`, 'success'); renderUsers(); }
  }

  function promoteToAdmin(email){
    if(!confirm(`¿Convertir ${email} a administrador?`)) return;
    let users = loadUsers();
    const user = users.find(u => u.email === email);
    if(user){ user.role = 'admin'; saveUsers(users); showNotification(`${email} ahora es administrador.`, 'success'); renderUsers(); }
  }

  function demoteFromAdmin(email){
    if(!confirm(`¿Quitar privilegios de admin a ${email}?`)) return;
    let users = loadUsers();
    const user = users.find(u => u.email === email);
    if(user){ user.role = 'user'; saveUsers(users); showNotification(`${email} ya no es administrador.`, 'success'); renderUsers(); }
  }

  function renderUsers(){ 
    const tbody = qs('#usersTable tbody'); 
    if(!tbody) return; 
    const users = loadUsers(); 
    const currentSession = getSession();
    if(users.length === 0){
      tbody.innerHTML = '<tr><td colspan="5">No hay usuarios</td></tr>';
      return;
    }
    tbody.innerHTML = users.map(u => {
      const isCurrentUser = u.email === currentSession?.email;
      const isAdmin = u.role === 'admin';
      const isActive = u.active !== false;
      const statusBadge = `<span style="padding:4px 8px;border-radius:3px;font-size:11px;font-weight:bold;${isActive ? 'background:#d4edda;color:#155724;' : 'background:#f8d7da;color:#721c24;'}">${isActive ? 'Activo' : 'Inactivo'}</span>`;
      
      let actions = '';
      if(isCurrentUser){
        actions = '<span style="font-size:12px;color:#666;">(Tu usuario)</span>';
      } else {
        actions = `<div style="display:flex;flex-wrap:wrap;gap:4px;">`;
        actions += `<button class="action-btn promote" onclick="window.adminActions.${isAdmin ? 'demoteFromAdmin' : 'promoteToAdmin'}('${u.email}')" title="${isAdmin ? 'Quitar admin' : 'Hacer admin'}">${isAdmin ? '👤 Quitar admin' : '🔑 Hacer admin'}</button>`;
        actions += `<button class="action-btn toggle" onclick="window.adminActions.toggleUserStatus('${u.email}')" style="background:${isActive ? '#ffc107' : '#28a745'};color:#fff;" title="Desactivar/Activar">${isActive ? '🔒 Desactivar' : '✓ Activar'}</button>`;
        actions += `<button class="action-btn delete" onclick="window.adminActions.deleteUser('${u.email}')">🗑️ Eliminar</button>`;
        actions += '</div>';
      }
      return `<tr><td>${u.email}</td><td>${(u.name||'')}</td><td>${statusBadge}</td><td>${isAdmin ? '<strong>Admin</strong>' : 'Usuario'}</td><td>${actions}</td></tr>`;
    }).join('');
  }

  window.adminActions = { deleteUser, toggleUserStatus, promoteToAdmin, demoteFromAdmin };

  document.addEventListener('DOMContentLoaded', ()=>{
    const session = getSession();
    if(!session || session.role !== 'admin'){
      location.href = 'login.html';
      return;
    }
    renderUsers();
    qs('#refreshUsers') && qs('#refreshUsers').addEventListener('click', ()=>{ renderUsers(); showNotification('Actualizado.', 'success'); });
    qs('#goHome') && qs('#goHome').addEventListener('click', ()=>{ location.href='inicio.html'; });
  });

})();
