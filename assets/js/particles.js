(function(){
  const canvas = document.getElementById('bg-particles');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  let width = 0, height = 0;
  let particles = [];

  function resize(){
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', resize);
  resize();

  const COLORS = ['#7C8CF8','#5BE49B','#9F67FF','#00D4FF'];
  const COUNT = Math.min(120, Math.floor((width*height)/18000));

  function spawn(){
    particles = Array.from({length: COUNT}, ()=>({
      x: Math.random()*width,
      y: Math.random()*height,
      vx: (Math.random()-.5)*0.3,
      vy: (Math.random()-.5)*0.3,
      r: Math.random()*1.6+0.4,
      c: COLORS[(Math.random()*COLORS.length)|0]
    }));
  }
  spawn();

  function step(){
    ctx.clearRect(0,0,width,height);
    // draw connections
    for(let i=0;i<particles.length;i++){
      const a = particles[i];
      for(let j=i+1;j<particles.length;j++){
        const b = particles[j];
        const dx=a.x-b.x, dy=a.y-b.y; const d2=dx*dx+dy*dy;
        if(d2<100*100){
          const alpha = 1 - (d2/(100*100));
          ctx.strokeStyle = `rgba(124,140,248,${alpha*0.15})`;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    // draw points
    for(const p of particles){
      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>width) p.vx*=-1;
      if(p.y<0||p.y>height) p.vy*=-1;
      ctx.fillStyle=p.c;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(step);
  }
  step();
})();


