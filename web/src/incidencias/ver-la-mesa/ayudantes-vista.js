export const vaciaHtml = (cargar) => `<div class="iss-page">
        <div class="iss-none" data-marca="mesa-vacia"><b>Aún no hay incidencias</b><span>De momento se cargan con el CSV de la consulta de Remedy (vale el mismo que el de Métricas); cuando SIA lea de Remedy, saldrán de ahí.</span>${cargar}</div></div>`;

export const mesaHtml = ({ cifras, enCurso, seguimiento, resueltas, dia, llamada, historico }) => `<div class="iss-page iss-desk-page" data-marca="la-mesa">
      <div class="iss-desk">
        <div class="iss-main">
          ${cifras}
        <div class="iss-cols">
          ${enCurso}${seguimiento}${resueltas}
        </div>
        </div>
        <aside class="iss-rail">
        ${dia}
        ${llamada}
        ${historico}
        </aside>
      </div>
    </div>`;
