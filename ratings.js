// ratings.js - inject 5-star rating UI into each product card and persist to localStorage
(function(){
  const STORAGE_KEY = 'hb_ratings_v1';

  function getRatings(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch(e){ return {}; } }
  function saveRatings(obj){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch(e){} }
  function slugify(text){ return String(text).toLowerCase().trim().replace(/\s+/g,'-').replace(/[^a-z0-9\-]/g,''); }

  function createStarsForCard(card){
    const titleEl = card.querySelector('h3'); if(!titleEl) return;
    const id = slugify(titleEl.textContent || titleEl.innerText || 'product');
    // avoid duplicate
    if(card.querySelector('.rating')) return;
    const footer = card.querySelector('.card-footer') || card;
    const ratings = getRatings();
    const current = Number(ratings[id] || 0);

    const container = document.createElement('div');
    container.className = 'rating';
    container.setAttribute('role','radiogroup');
    container.setAttribute('aria-label','Calificación del producto');

    for(let v=1; v<=5; v++){
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'star';
      btn.setAttribute('data-value', String(v));
      btn.setAttribute('role','radio');
      btn.setAttribute('aria-checked', (v === current).toString());
      btn.title = `${v} de 5`;
      btn.innerHTML = '★';
      if(v <= current) btn.classList.add('selected');

      btn.addEventListener('click', function(){
        ratings[id] = v; saveRatings(ratings);
        // update UI
        Array.from(container.querySelectorAll('.star')).forEach(s => {
          const sv = Number(s.getAttribute('data-value'));
          s.classList.toggle('selected', sv <= v);
          s.setAttribute('aria-checked', (sv === v).toString());
        });
      });

      btn.addEventListener('mouseover', function(){
        Array.from(container.querySelectorAll('.star')).forEach(s => {
          const sv = Number(s.getAttribute('data-value'));
          s.classList.toggle('hover', sv <= v);
        });
      });
      btn.addEventListener('mouseout', function(){
        Array.from(container.querySelectorAll('.star')).forEach(s => s.classList.remove('hover'));
      });

      container.appendChild(btn);
    }

    // insert before price if exists (use the price's parent), otherwise at top of footer
    const priceEl = footer.querySelector('.price');
    if (priceEl && priceEl.parentNode) {
      // insert before the price element inside its parent (typically .left)
      priceEl.parentNode.insertBefore(container, priceEl);
    } else if (footer.firstChild) {
      footer.insertBefore(container, footer.firstChild);
    } else {
      footer.appendChild(container);
    }
  }

  // run when DOM is ready; if already ready, run immediately
  function initRatings(){
    document.querySelectorAll('.card').forEach(createStarsForCard);
    // observe for dynamically added cards
    const observer = new MutationObserver(function(muts){
      muts.forEach(m => {
        m.addedNodes && m.addedNodes.forEach(n => {
          if(n.nodeType === 1 && n.classList && n.classList.contains('card')) createStarsForCard(n);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRatings);
  } else {
    // DOM already ready
    initRatings();
  }

})();
