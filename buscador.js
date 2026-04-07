// Robust search for producto.html
document.addEventListener('DOMContentLoaded', function(){
  const input = document.getElementById('searchInput');
  const grid = document.getElementById('productsGrid');
  const catContainer = document.querySelector('.category-filters');
  let selectedCategory = 'all';
  if (!input || !grid) return;

  function runFilter(){
    const q = input.value.trim().toLowerCase();
    const cards = grid.querySelectorAll('.card');
    cards.forEach(card => {
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('p')?.textContent || '').toLowerCase();
      const cat = (card.getAttribute('data-category') || '').toLowerCase();
      const matchesText = !q || title.includes(q) || desc.includes(q);
      const matchesCategory = (selectedCategory === 'all') || (cat === selectedCategory);
      if (matchesText && matchesCategory) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }

  input.addEventListener('input', runFilter);
  // category filters (if present)
  if (catContainer) {
    catContainer.addEventListener('click', function(e){
      const btn = e.target.closest('.category-btn');
      if (!btn) return;
      // toggle active state
      catContainer.querySelectorAll('.category-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed','false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed','true');
      selectedCategory = btn.getAttribute('data-filter') || 'all';
      runFilter();
    });
  }
  // optional: run once to apply any pre-filled value
  runFilter();
});