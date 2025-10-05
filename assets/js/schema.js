(function(){
  // Subtle glow on hover syncs a pulse on related paths
  const cards = document.querySelectorAll('.diagram .card');
  const paths = document.querySelectorAll('.diagram .arrows .flow');
  function setOpacity(v){ for(const p of paths) p.style.opacity = String(v); }
  for(const c of cards){
    c.addEventListener('mouseenter', ()=> setOpacity(1));
    c.addEventListener('mouseleave', ()=> setOpacity(0.7));
  }
})();


