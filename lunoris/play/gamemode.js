window.createGameMode = function (root, api) {
  const modes = [
    {id: 'assisted', name: 'Assisted', text: 'Follow the story with hints to guide you through each dream.'},
    {id: 'immersive', name: 'Immersive', text: 'Find your way through each dream without hints.'}
  ];
  const phase = [
    '<circle cx="12" cy="12" r="8.5"/><path d="M7 16Q11 20 17 15Q13 18 7 16Z" fill="#080b22" opacity=".3"/>',
    '<path d="M15 3a9.3 9.3 0 1 0 6 12A8.3 8.3 0 0 1 15 3Z"/>'
  ];
  const lock = `<span class="gm-lock"><svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 11V8a5 5 0 1 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/>
    <path fill-rule="evenodd" d="M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM11 18h2v-2a1.8 1.8 0 1 0-2 0Z"/>
  </svg>Soon</span>`;
  root.innerHTML = `
    <div class="gm-sky" aria-hidden="true"><canvas></canvas></div>
    <section class="gm-panel" aria-labelledby="gm-title">
      <h2 id="gm-title">Game Mode</h2>
      <div role="group" aria-labelledby="gm-title">
        ${modes.map(({name}, i) => `<button type="button" class="gm-choice">
          <svg viewBox="0 0 24 24" aria-hidden="true">${phase[i]}</svg>
          ${name}${i ? lock : ''}
        </button>`).join('')}
      </div>
      <p aria-live="polite"></p>
    </section>
    <div class="keyline">
      <button type="button" class="gm-accept"><kbd></kbd> Begin</button>
      <button type="button" class="gm-back"><kbd></kbd> Back</button>
      <button type="button" class="gm-preview"><kbd></kbd> <span></span></button>
    </div>`;

  const find = selector => root.querySelector(selector);
  const choices = [...root.querySelectorAll('.gm-choice')];
  const accept = find('.gm-accept'), preview = find('.gm-preview');
  let selected = 0, locked = true, scene;

  function device(isPad) {
    const keys = isPad ? [0,1,3].map(api.glyph) : ['Enter', 'Esc', 'Y'];
    root.querySelectorAll('kbd').forEach((el, i) => el.textContent = keys[i]);
  }

  function render() {
    const blocked = selected === 1 && locked;
    root.classList.toggle('gm-locked', locked);
    choices.forEach((b, i) => {
      b.setAttribute('aria-pressed', selected === i);
      b.setAttribute('aria-disabled', i === 1 && locked);
    });
    accept.disabled = blocked;
    find('.gm-preview span').textContent = locked ? 'Preview Immersive' : 'End Preview';
    const description = find('.gm-panel p');
    const text = blocked ? 'Immersive mode is coming soon.' : modes[selected].text;
    if (text !== description.textContent) {
      description.textContent = text;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        description.animate([{opacity: .3, transform: 'translateY(.4cqw)'}, {opacity: 1}], {duration: 320});
    }
    scene?.phase(selected);
  }

  function select(index) {
    if (index !== selected) {
      selected = index;
      render();
    }
  }

  function begin() {
    if (!accept.disabled) api.start(modes[selected].id);
    else if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      preview.animate([{color:'#ffe4a7', transform:'scale(1.05)'}, {transform:'scale(1)'}], {duration:420});
  }

  function toggle() {
    locked = !locked;
    selected = locked ? 0 : 1;
    render();
    if (root.contains(document.activeElement)) choices[selected].focus({preventScroll:true});
  }

  choices.forEach((button, i) => {
    button.onpointermove = e => {
      if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) select(i);
    };
    button.onfocus = () => select(i);
    button.onclick = () => { select(i); begin(); };
  });
  accept.onclick = begin;
  preview.onclick = toggle;
  find('.gm-back').onclick = () => api.back();

  function move(i) {
    select(i);
    if (root.contains(document.activeElement)) choices[i].focus({preventScroll:true});
  }
  function pad(index) {
    switch (index) {
      case 0: begin(); break;
      case 1: api.back(); break;
      case 3: toggle(); break;
      case 12: case 14: move(0); break;
      case 13: case 15: move(1); break;
      default: return false;
    }
    return true;
  }
  function key(event) {
    switch (event.key.toLowerCase()) {
      case 'arrowup': case 'arrowleft': case 'w': case 'a': move(0); break;
      case 'arrowdown': case 'arrowright': case 's': case 'd': move(1); break;
      case 'escape': if (!event.repeat) api.back(); break;
      case 'y': if (!event.repeat) toggle(); break;
      case 'enter': case ' ':
        if (!event.repeat) {
          if (root.contains(event.target) && event.target.closest('.keyline button'))
            event.target.closest('button').click();
          else begin();
        }
        break;
      default: return false;
    }
    return true;
  }
  function enter() {
    api.before('E003');
    device(api.padMode());
    if (!scene) scene = window.createModeSky(find('canvas'), api.assets());
    render();
    scene.enter();
  }
  function leave() { scene?.leave(); }
  return {enter, leave, key, pad, device};
};
