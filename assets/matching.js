(() => {
  'use strict';
  const board = document.querySelector('#cruces');
  if (!board) return;
  const offers = [...board.querySelectorAll('[data-offer]')];
  const needs = [...board.querySelectorAll('[data-need]')];
  const status = board.querySelector('#match-status');
  const instructions = status.textContent;
  const origin = board.querySelector('[data-origin]');
  const destination = board.querySelector('[data-destination]');
  const dialog = board.querySelector('dialog');
  const form = dialog.querySelector('form');
  const {offer, need, kg} = form.elements;
  let source = null, over = null, dragging = false, allowed = new Set();
  const button = card => card.querySelector('button');
  const description = card => card.querySelector('[data-description]').textContent;
  const company = card => card.querySelector('[data-company]').textContent;
  const summary = card => `${company(card)} · #${card.dataset.offer || card.dataset.need} · ${description(card)}`;
  const rejection = card => source.dataset.owner === card.dataset.owner ? 'No: misma empresa' : 'Destino no disponible';

  function label(card) {
    if (!source) return 'Destino de la oferta';
    if (!allowed.has(card.dataset.need)) return rejection(card);
    if (!dragging) return 'Elegir este destino';
    return card === over ? '↓ Soltar aquí' : '↓ Zona de entrega';
  }
  function highlight(card) {
    if (card === over) return;
    const previous = over;
    over = card;
    if (previous) {
      previous.classList.remove('match-over');
      button(previous).textContent = label(previous);
    }
    if (card) {
      card.classList.add('match-over');
      button(card).textContent = label(card);
    }
    destination.textContent = card ? summary(card) : 'Elige una necesidad';
  }
  function select(card) {
    source = card;
    allowed = new Set(card?.dataset.needs.split(' ').filter(Boolean) || []);
    highlight(null);
    origin.textContent = card ? summary(card) : 'Elige una oferta';
    for (const item of offers) {
      button(item).setAttribute('aria-pressed', String(item === card));
      item.querySelector('[data-action]').textContent = item === card ? (dragging ? 'Arrastrando oferta' : 'Oferta seleccionada') : 'Arrastrar o seleccionar';
    }
    for (const item of needs) {
      const valid = allowed.has(item.dataset.need);
      item.classList.toggle('match-ready', valid);
      item.classList.toggle('match-blocked', Boolean(card && !valid));
      button(item).disabled = !card;
      button(item).setAttribute('aria-disabled', String(!valid));
      button(item).textContent = label(item);
    }
    status.textContent = !card ? instructions : allowed.size ? 'Elige una necesidad de otra empresa. Podrás revisar los kilos antes de enviar.' : 'No hay necesidades disponibles de otra empresa.';
  }
  function review(card) {
    if (!source) return;
    highlight(card);
    if (!allowed.has(card.dataset.need)) {
      status.textContent = `${rejection(card)}. Elige una necesidad de otra empresa.`;
      return;
    }
    offer.value = source.dataset.offer;
    need.value = card.dataset.need;
    dialog.querySelector('[data-review-origin]').textContent = summary(source);
    dialog.querySelector('[data-review-destination]').textContent = summary(card);
    kg.max = kg.value = String(Math.min(Number(source.dataset.kg), Number(card.dataset.kg)));
    dialog.querySelector('#match-limit').textContent = `Máximo disponible: ${kg.max} kg.`;
    dialog.showModal();
    kg.focus();
  }
  for (const card of offers) {
    card.draggable = needs.length > 0;
    button(card).disabled = !needs.length;
    card.addEventListener('click', () => {
      if (!needs.length) return;
      select(card);
      const first = needs.find(item => allowed.has(item.dataset.need));
      if (first) button(first).focus();
    });
    card.addEventListener('dragstart', event => {
      dragging = true;
      card.classList.add('match-lifted');
      select(card);
      event.dataTransfer.effectAllowed = 'link';
      event.dataTransfer.setData('text/plain', `Oferta ${card.dataset.offer}`);
      // A compact native drag image keeps the destination visible under the pointer.
      const ghost = document.createElement('div');
      ghost.className = 'match-ghost';
      ghost.textContent = `Oferta #${card.dataset.offer} · ${company(card)}\n${description(card)}`;
      document.body.append(ghost);
      event.dataTransfer.setDragImage(ghost, 12, 12);
      requestAnimationFrame(() => ghost.remove());
    });
    card.addEventListener('dragend', () => {
      dragging = false;
      card.classList.remove('match-lifted');
      card.querySelector('[data-action]').textContent = 'Oferta seleccionada';
      for (const item of needs) button(item).textContent = label(item);
      if (!dialog.open) highlight(null);
    });
  }
  for (const card of needs) {
    button(card).addEventListener('click', () => review(card));
    for (const type of ['focusin', 'pointerenter']) card.addEventListener(type, () => { if (source && !dialog.open) highlight(card); });
    for (const type of ['focusout', 'pointerleave']) card.addEventListener(type, () => { if (!dragging && over === card && !dialog.open) highlight(null); });
    card.addEventListener('dragover', event => {
      if (!dragging) return;
      event.preventDefault();
      highlight(card);
      event.dataTransfer.dropEffect = allowed.has(card.dataset.need) ? 'link' : 'none';
      if (!allowed.has(card.dataset.need)) status.textContent = `${rejection(card)}. Elige una necesidad de otra empresa.`;
      else status.textContent = 'Suelta la oferta para revisar la cantidad.';
    });
    card.addEventListener('dragleave', event => {
      if (over === card && !card.contains(event.relatedTarget)) highlight(null);
    });
    card.addEventListener('drop', event => {
      if (!dragging) return;
      event.preventDefault();
      review(card);
    });
  }
  dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const previous = source;
    select(null);
    form.reset();
    if (previous) button(previous).focus();
  });
  const confirm = form.querySelector('[type=submit]');
  kg.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (kg.reportValidity()) confirm.focus();
  });
  form.addEventListener('submit', () => { confirm.disabled = true; });
  window.addEventListener('pageshow', event => { if (event.persisted) window.location.reload(); });
  for (const item of board.querySelectorAll('.match-select, .match-target, #match-status, .match-route')) item.hidden = false;
})();
