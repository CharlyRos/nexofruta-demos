(() => {
  const story = document.querySelector('.story');
  if (!story) return;
  const scenes = [...story.querySelectorAll('.scene')];
  const controls = story.querySelector('.controls');
  const previous = controls.querySelector('[data-prev]');
  const next = controls.querySelector('[data-next]');
  const steps = controls.querySelector('.steps');
  let current = 0, timer = null;
  const play = story.querySelector('[data-play]');
  function stop(){clearInterval(timer);timer=null;play.textContent=current===scenes.length-1?'Volver a ver el ejemplo':'Reproducir el ejemplo';}
  play.hidden=false;
  play.addEventListener('click',()=>{if(timer){stop();return}if(current===scenes.length-1)show(0);for(const anim of scenes[current].getAnimations({subtree:true})){anim.currentTime=0;anim.play()}play.textContent='Pausar el ejemplo';timer=setInterval(()=>{if(current<scenes.length-1)show(current+1);if(current===scenes.length-1)stop()},4200)});
  controls.addEventListener('click',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});

  const buttons = scenes.map((scene, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = scene.dataset.name;
    button.setAttribute('aria-controls', scene.id);
    button.addEventListener('click', () => show(index));
    steps.append(button);
    return button;
  });

  function show(index) {
    current = index;
    scenes.forEach((scene, i) => {
      scene.hidden = i !== index;
      if (i === index) buttons[i].setAttribute('aria-current', 'step');
      else buttons[i].removeAttribute('aria-current');
    });
    // Keep keyboard focus on the arrow when reaching either end.
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === scenes.length - 1));
  }
  previous.addEventListener('click', () => { if (current > 0) show(current - 1); });
  next.addEventListener('click', () => { if (current < scenes.length - 1) show(current + 1); });
  show(0);
  controls.hidden = false;
})();
