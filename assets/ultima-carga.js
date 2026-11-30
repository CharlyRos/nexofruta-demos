(() => {
  'use strict';
  const desk = document.querySelector('[data-ultima]');
  if (!desk) return;
  const at = selector => desk.querySelector(selector);
  const put = (field, text) => { at(`[data-${field}]`).textContent = text; };
  const choice = name => at(`[data-choice="${name}"]`).value;
  const stages = {request: ['01 / 04 · Solicitud', 'Comprador'], buyer: ['02 / 04 · Propuesta', 'Comprador'], seller: ['03 / 04 · Permiso', 'Vendedor'], outcome: ['04 / 04 · Cierre', 'Nexo']};
  let current = 'request';
  let confirmed = false;
  function show(next) {
    current = next;
    for (const panel of desk.querySelectorAll('[data-stage]')) panel.hidden = panel.dataset.stage !== next;
    put('stage-label', stages[next][0]); put('role', stages[next][1]);
    const title = at(`[data-stage="${next}"] h2`);
    title.focus();
  }
  function updateTicket() { put('cutoff', choice('cutoff')); put('window', choice('window')); }
  function result(title, explanation, fee, trigger, canFulfil = false) {
    confirmed = canFulfil;
    put('result', title); put('explanation', explanation); put('fee', fee); put('trigger', trigger);
    at('[data-action="fulfil"]').hidden = !canFulfil;
    show('outcome');
  }
  desk.addEventListener('change', event => { if (event.target.matches('[data-choice]')) updateTicket(); });
  desk.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.closest('[data-stage]')?.dataset.stage !== current) return;
    switch (button.dataset.action) {
      case 'present': {
        const lot = choice('variety') === 'flex' ? '1 palé de Oronules' : '1 palé de Clemenules';
        const slot = `Recogida en Nules · ${choice('window')}`;
        put('offer', lot); put('offer-time', slot); put('seller-lot', lot); put('seller-time', slot); show('buyer'); break;
      }
      case 'buyer-yes': show('seller'); break;
      case 'buyer-no': result('Opción descartada.', 'El comprador no quiere seguir. Nexo cierra la solicitud sin consultar al vendedor ni compartir contactos.', '0 €', 'Sin recogida no hay tarifa.'); break;
      case 'seller-no': result('El vendedor declina.', 'Nexo cierra el parte. El permiso del comprador no basta: los contactos siguen siendo privados.', '0 €', 'Sin recogida no hay tarifa.'); break;
      case 'seller-yes': result('Contacto confirmado.', `Los dos almacenes han dado permiso. Nexo compartiría sus contactos para coordinar la recogida de ${choice('window')} en Nules.`, '0 € por ahora', 'Aceptar el contacto no activa la tarifa.', true); break;
      case 'fulfil': if (confirmed) result('Palé recogido.', 'En este desenlace ficticio, el comprador ha recogido el palé en Nules. Nexo da la solicitud por resuelta.', '18 € · tarifa fija', 'La pagaría el comprador por esta recogida realizada. No se ha cobrado nada.'); break;
      case 'reset': desk.querySelectorAll('[data-choice]').forEach(select => { select.selectedIndex = 0; }); confirmed = false; updateTicket(); show('request'); break;
    }
  });
  at('[data-controls]').hidden = false;
  updateTicket();
})();
