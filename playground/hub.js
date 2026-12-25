(function(){
  'use strict';
  const data=window.FourierZooData,M=window.FourierZooMath,V=window.FourierZooView;
  if(!data||!M||!V)return;
  document.getElementById('hub-count').textContent=data.length;
  for(const canvas of document.querySelectorAll('[data-hub-animal]')){
    const entry=data.find(a=>a.key===canvas.dataset.hubAnimal);if(!entry)continue;
    const m=M.model(entry),base=m.curve(m.defaultK);
    const draw=()=>V.animal(canvas,m,base,{k:m.defaultK,details:true,small:true,grid:true,extent:112});
    draw();if(window.ResizeObserver)new ResizeObserver(draw).observe(canvas);else window.addEventListener('resize',draw);
  }
})();
