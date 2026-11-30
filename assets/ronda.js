(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('r-form');
  if (!form) return;
  const letter = $('r-letter'), heading = $('r-letter-title'), body = $('r-letterbody'), actions = $('r-actions');
  const initialBody = body.cloneNode(true);
  const dayLabels = [...form.querySelectorAll('.r-daygrid label b')];
  const months = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];
  const weekday = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];
  let week = 0;
  let note;
  const date = offset => new Date(Date.UTC(2026, 9, 12 + week * 7 + offset));
  const dateText = d => `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
  function updateWeek() {
    const start = date(0), end = date(4);
    $('r-folio').textContent = String(week + 1).padStart(2, '0');
    $('r-range').textContent = (start.getUTCMonth() === end.getUTCMonth() ? start.getUTCDate() : dateText(start)) + '–' + dateText(end);
    document.querySelector('.r-binding span:last-child').textContent = 'Ensayo ficticio · ' + start.toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    dayLabels.forEach((day, i) => { day.textContent = date(i).getUTCDate(); });
  }
  function lock(value) {
    for (const f of form.querySelectorAll('fieldset')) f.disabled = value;
    $('r-generar').hidden = value;
  }
  function edit(nextWeek = false) {
    if (nextWeek) { week++; updateWeek(); }
    lock(false); actions.replaceChildren(); heading.textContent = 'La nota de Nexo';
    body.replaceChildren(...initialBody.cloneNode(true).childNodes);
    if (nextWeek) body.firstElementChild.textContent = 'Nueva semana, nueva nota.';
    letter.dataset.state = 'empty'; form.querySelector('[name="dia"]:checked').focus();
  }
  const editAction = ['edit', 'Cambiar día o turno', () => edit()];
  const nextAction = ['next', 'Probar la semana siguiente', () => edit(true)];
  const declineAction = ['decline', 'Declinar esta ronda', () => show('declined')];
  function show(state) {
    const {when, disposition} = note;
    const summary = `Un almacén invitado de la Ribera Alta ${disposition} cítricos el ${when}.`;
    const states = {
      preview: ['Antes de dar permiso', summary, 'Vista de la otra parte si autorizas la nota. Nexo mostraría esta previsión a un solo almacén de la Ribera Baixa, sin identificarte.', 'Aún no se ha compartido nada.', [['consent', 'Autorizar la nota anónima', () => show('waiting')], editAction, declineAction, ['silence', 'Simular semana sin respuesta', () => show('silent')]]],
      waiting: ['La otra parte decide', summary, 'Esto es todo lo que vería el destinatario. Tu permiso incluye revelar el contacto solo si él también acepta. Ahora prueba su decisión.', 'Simulación del destinatario · Identidades reservadas', [['accept', 'Simular su aceptación', () => show('both')], declineAction, editAction, ['silence', 'Simular semana sin respuesta', () => show('silent')]]],
      both: ['Después del doble sí', `Presentación para el ${when}.`, 'En esta simulación, el destinatario vería «Almacén del Lledoner · Clara, responsable de campaña». Tú verías «Almacén del Jonc · Biel, responsable de compras». Son nombres inventados.', 'Nexo presentaría a las personas; precio, cantidad y transporte quedarían por acordar entre ellas.', [nextAction, ['edit', 'Ensayar otro turno', () => edit()]]],
      declined: ['Ronda cerrada', 'Esta presentación queda cerrada.', 'Nexo no revelaría ninguna identidad ni insistiría a la otra parte. Puedes cambiar la fecha o preparar una nota distinta la próxima semana.', 'Sin presentación aceptada, no se activa el pase.', [nextAction, editAction]],
      silent: ['Semana sin respuesta', 'La nota caduca al cerrar la semana.', 'Nexo no publicaría tu previsión ni la reenviaría por su cuenta. Si aún te interesa, confirma otro turno para la próxima ronda.', 'Sin presentación aceptada, no se activa el pase.', [nextAction, editAction]]
    };
    const [title, main, info, foot, controls] = states[state];
    heading.textContent = title; body.replaceChildren(); actions.replaceChildren(); letter.dataset.state = state;
    for (const [text, cls] of [[main, 'r-hand'], [info, ''], [foot, 'r-footnote']]) {
      const p = document.createElement('p'); p.className = cls; p.textContent = text; body.append(p);
    }
    controls.forEach(([id, label, action], index) => {
      const btn = document.createElement('button'); btn.id = `r-${id}`; btn.type = 'button'; btn.textContent = label;
      btn.className = index === 0 ? 'r-primary' : 'r-text'; btn.addEventListener('click', action); actions.append(btn);
    });
    heading.focus();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form), i = Number(fields.get('dia'));
    note = {when: `${weekday[i]} ${dateText(date(i))} por la ${fields.get('turno')}`, disposition: fields.get('modo') === 'offer' ? 'prevé ofrecer' : 'prevé necesitar'};
    lock(true); show('preview');
  });
  form.hidden = false;
})();
