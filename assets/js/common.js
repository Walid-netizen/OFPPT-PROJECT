(function(){
  const current = location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.nav a');
  for (const link of links){
    if (link.getAttribute('href') === current){
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  }
})();


