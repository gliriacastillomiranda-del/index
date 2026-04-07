// Clean cart implementation (cart-fixed.js)
(function(){
  const STORAGE_KEY = 'hb_cart_v1';

  function getCart(){ try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; } catch(e) { return []; } }
  function saveCart(items){ localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); updateCartCount(); }
  function slugify(text){ return text.toString().toLowerCase().trim().replace(/\s+/g,'-').replace(/[^a-z0-9\-]/g,''); }

  function addToCartFromCard(card){
    const titleEl = card.querySelector('h3');
    const descEl = card.querySelector('p');
    const priceEl = card.querySelector('.price');
    const imgEl = card.querySelector('img.card-img');
    if(!titleEl) return; const title = titleEl.textContent.trim(); const desc = descEl ? descEl.textContent.trim() : ''; const img = imgEl ? imgEl.src : '';
    const id = slugify(title);
    let price = null;
    if(priceEl){ const raw = priceEl.textContent.trim(); const num = raw.replace(/[^0-9,\.]/g,'').replace(',','.'); price = parseFloat(num) || null; }
    const cart = getCart(); const existing = cart.find(i=>i.id===id);
    if(existing) existing.qty = (existing.qty||1) + 1; else cart.push({ id, title, desc, price: price, img: img, qty: 1 });
    saveCart(cart);
  }

  function updateCartCount(){ const countEls = document.querySelectorAll('.cart-count'); const cart = getCart(); const total = cart.reduce((s,i)=>s + (i.qty||0), 0); countEls.forEach(el => el.textContent = total); }

  function attachAddButtons(){
    const buttons = document.querySelectorAll('.card .btn-primary');
    buttons.forEach(btn => {
      if(btn.__cartAttached) return;
      btn.addEventListener('click', function(e){ e.preventDefault(); const card = btn.closest('.card'); if(!card) return; addToCartFromCard(card);
        try{ if(!btn.__origHtml) btn.__origHtml = btn.innerHTML; const svg = btn.querySelector('svg'); const svgHtml = svg ? svg.outerHTML + ' ' : ''; btn.innerHTML = svgHtml + 'Agregado ✓'; setTimeout(()=> { btn.innerHTML = btn.__origHtml; }, 1200); }
        catch(e){ btn.textContent = 'Agregado ✓'; setTimeout(()=> btn.textContent = 'Agregar', 1200); }
      });
      btn.__cartAttached = true;
    });
  }

  function renderCartPage(){
    const container = document.getElementById('cart-items'); if(!container) return; const cart = getCart(); container.innerHTML = '';
    if(cart.length===0){
      container.innerHTML = `<p class="cart-empty">Su carrito está actualmente vacío.</p>`;
      return;
    }
    const list = document.createElement('div'); list.className = 'cart-list'; let total = 0;
    cart.forEach(item => {
      const row = document.createElement('div'); row.className = 'cart-row'; const price = item.price ? Number(item.price) : null; const lineTotal = price ? (price * (item.qty||1)) : null; if(lineTotal) total += lineTotal;
      row.innerHTML = `
        <div class="cart-img-section">
          ${item.img ? `<img src="${item.img}" alt="${escapeHtml(item.title)}" class="cart-item-img">` : '<div class="cart-no-img">Sin imagen</div>'}
        </div>
        <div class="cart-info-section">
          <div class="cart-title">${escapeHtml(item.title)}</div>
          <div class="cart-desc">${escapeHtml(item.desc)}</div>
        </div>
        <div class="cart-details-section">
          ${price ? `<div class="cart-price">Precio: ${formatPrice(price)}</div>` : ''}
          <div class="cart-qty">Cantidad: ${item.qty}</div>
          ${lineTotal ? `<div class="cart-line">Subtotal: ${formatPrice(lineTotal)}</div>` : ''}
          <div class="cart-actions"><button class="remove-item" data-id="${item.id}">Eliminar</button></div>
        </div>
      `;
      list.appendChild(row);
    });
    if(total){ const totRow = document.createElement('div'); totRow.className = 'cart-total'; totRow.innerHTML = `<strong>Total: ${formatPrice(total)}</strong>`; list.appendChild(totRow); }
    const clear = document.createElement('p'); clear.innerHTML = '<button id="clear-cart">Vaciar carrito</button>'; container.appendChild(list); container.appendChild(clear);

    container.querySelectorAll('.remove-item').forEach(btn=>{ btn.addEventListener('click', ()=>{ const id = btn.getAttribute('data-id'); let cart = getCart(); cart = cart.filter(i=>i.id !== id); saveCart(cart); renderCartPage(); }); });
    const clearBtn = document.getElementById('clear-cart'); if(clearBtn) clearBtn.addEventListener('click', ()=>{ localStorage.removeItem(STORAGE_KEY); updateCartCount(); renderCartPage(); });
  }

  function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function formatPrice(n){ if(n==null || isNaN(n)) return ''; return 'RD$ ' + Number(n).toFixed(2); }

  document.addEventListener('DOMContentLoaded', ()=>{ attachAddButtons(); updateCartCount(); renderCartPage(); const observer = new MutationObserver(()=> attachAddButtons()); observer.observe(document.body, { childList: true, subtree: true }); });
})();
