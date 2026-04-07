const input = document.getElementById("searchInput"); // coincide con el HTML
const productos = document.querySelectorAll(".producto");

if (input) {
  input.addEventListener("keyup", () => {
    const texto = input.value.toLowerCase().trim();
    productos.forEach(producto => {
      const nombre = (producto.querySelector('h3')?.textContent || '').toLowerCase();
      const descripcion = (producto.querySelector('p')?.textContent || '').toLowerCase();
      const categoria = (producto.dataset.categoria || '').toLowerCase(); // opcional
      if (!texto || nombre.includes(texto) || descripcion.includes(texto) || categoria.includes(texto)) {
        producto.style.display = ''; // mostrar (usa valor por defecto)
      } else {
        producto.style.display = 'none';
      }
    });
  });
}