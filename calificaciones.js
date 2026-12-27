// =========================================================================
// FASE 3: CALIFICACIONES, PROMEDIOS PONDERADOS Y ASISTENCIA - AMAUTA DIGITAL
// Conecta tareas del Aula Virtual como insumos + Materias Madres + Reportes
// =========================================================================
(function () {
  let notasTab = "libro"; // libro | consolidado | asistencia | est_notas | est_asist
  let selCursoId = "";
  let selMateriaId = "";
  let selPeriodo = "";

  let cacheInsumos = [];
  let cacheNotas = [];
  let cacheTareasMateria = [];
  let cacheAsistFecha = [];
  let cacheAsistResumen = [];
  let asistVista = "registro"; // registro | resumen

  function injectNotasStyles() {
    if (document.getElementById("notasModuleStyles")) return;
    const style = document.createElement("style");
    style.id = "notasModuleStyles";
    style.textContent = `
      .notas-toolbar {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
        gap: 0.85rem;
        align-items: end;
      }
      .grade-input {
        width: 72px;
        padding: 0.42rem 0.45rem;
        text-align: center;
        border: 1.5px solid #cbd5e1;
        border-radius: 7px;
        font-weight: 700;
        font-size: 0.88rem;
        font-family: inherit;
        background: #ffffff;
        color: var(--navy);
        transition: 0.15s;
      }
      .grade-input:focus {
        outline: none;
        border-color: var(--burgundy);
        box-shadow: 0 0 0 3px rgba(107, 17, 36, 0.12);
      }
      .grade-input.low {
        border-color: #ef4444;
        background: #fef2f2;
        color: #b91c1c;
      }
      .grade-input.dirty {
        border-color: var(--gold);
        background: #fffbeb;
      }
      .scale-badge {
        display: inline-block;
        padding: 0.18rem 0.55rem;
        border-radius: 99px;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.3px;
      }
      .scale-badge.dar { background: #dcfce7; color: #15803d; }
      .scale-badge.aar { background: #dbeafe; color: #1d4ed8; }
      .scale-badge.paar { background: #fef3c7; color: #b45309; }
      .scale-badge.naar { background: #fee2e2; color: #b91c1c; }
      .scale-badge.none { background: #f1f5f9; color: #64748b; }

      .avg-pill {
        font-family: 'Montserrat', sans-serif;
        font-weight: 800;
        font-size: 0.94rem;
        color: var(--navy);
      }
      .avg-pill.low { color: #b91c1c; }

      .insumo-th {
        min-width: 118px;
        text-align: center !important;
        vertical-align: top;
      }
      .insumo-th-name {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--navy);
        line-height: 1.25;
        margin-bottom: 0.2rem;
      }
      .insumo-th-meta {
        font-size: 0.68rem;
        color: var(--muted);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        flex-wrap: wrap;
      }
      .insumo-del-btn {
        border: none;
        background: transparent;
        color: #b91c1c;
        cursor: pointer;
        font-size: 0.74rem;
        font-weight: 800;
        padding: 0 3px;
      }
      .insumo-del-btn:hover { text-decoration: underline; }

      .asist-radios {
        display: flex;
        gap: 0.35rem;
        flex-wrap: wrap;
      }
      .asist-btn {
        border: 1.5px solid #cbd5e1;
        background: #ffffff;
        color: var(--navy);
        padding: 0.34rem 0.62rem;
        border-radius: 7px;
        font-size: 0.76rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
        transition: 0.15s;
      }
      .asist-btn.active-P { background: #dcfce7; border-color: #15803d; color: #15803d; }
      .asist-btn.active-A { background: #fef3c7; border-color: #b45309; color: #b45309; }
      .asist-btn.active-FI { background: #fee2e2; border-color: #b91c1c; color: #b91c1c; }
      .asist-btn.active-FJ { background: #dbeafe; border-color: #1d4ed8; color: #1d4ed8; }

      .fechas-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      .fecha-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        background: #f8fafc;
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 0.42rem 0.68rem;
        font-size: 0.82rem;
      }
      .fecha-chip strong { color: var(--navy); }

      .summary-strip {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.8rem;
        margin-bottom: 1.15rem;
      }
      .summary-tile {
        background: #f8fafc;
        border: 1px solid var(--border);
        border-left: 4px solid var(--navy);
        border-radius: 10px;
        padding: 0.8rem 0.95rem;
      }
      .summary-tile.ok { border-left-color: #15803d; }
      .summary-tile.warn { border-left-color: #d97706; }
      .summary-tile.err { border-left-color: #b91c1c; }
      .summary-tile.gold { border-left-color: var(--gold); }
      .summary-tile small { display: block; font-size: 0.74rem; color: var(--muted); font-weight: 700; }
      .summary-tile strong { font-family: 'Montserrat', sans-serif; font-size: 1.25rem; color: var(--navy); }

      .est-insumo-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        background: #f8fafc;
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0.25rem 0.55rem;
        font-size: 0.77rem;
        margin: 0.18rem;
      }
      .est-insumo-chip strong { color: var(--navy); }
      .est-insumo-chip.low { background: #fef2f2; border-color: #fecaca; }
      .est-insumo-chip.low strong { color: #b91c1c; }

      .alert-banner {
        background: #fffbeb;
        border: 1px solid var(--gold);
        border-left: 4px solid var(--gold);
        border-radius: 10px;
        padding: 0.85rem 1rem;
        font-size: 0.85rem;
        color: var(--navy);
        margin-bottom: 1rem;
      }
    `;
    document.head.appendChild(style);
  }

  function injectNotasDom() {
    if (document.getElementById("view-notas")) return;
    const mainContent = document.querySelector("main.content");
    if (!mainContent) return;

    const section = document.createElement("section");
    section.id = "view-notas";
    section.className = "view";
    section.innerHTML = `
      <div class="page-head">
        <h1 id="notasMainTitle">Calificaciones y Asistencia</h1>
        <p id="notasMainSub">Registra insumos, sincroniza tareas del Aula Virtual, calcula promedios ponderados de materias madres y lleva el control de asistencia.</p>
      </div>

      <div id="notasSubtabs" class="subtabs"></div>
      <div id="notasBody"></div>
    `;
    mainContent.appendChild(section);

    const modalWrap = document.createElement("div");
    modalWrap.innerHTML = `
      <div id="modalImportarTareas" class="modal-backdrop" onclick="if(event.target===this) cerrarModalImportTareas()">
        <div class="modal-box wide">
          <div class="modal-head">
            <h3 id="modalImpTarTitle">Traer Tareas del Aula Virtual como Insumos</h3>
            <button type="button" class="modal-close" onclick="cerrarModalImportTareas()">✕</button>
          </div>
          <div class="modal-body">
            <p class="modal-sub" id="modalImpTarSub">Selecciona las tareas que deseas agregar como columnas de insumos en este periodo. Las notas ya calificadas en el Aula Virtual se convertirán automáticamente a escala sobre 10.</p>
            <div id="modalImpTarList"></div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-navy btn-sm" onclick="cerrarModalImportTareas()">Cerrar</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalWrap);
  }

  function unlockNotasNavButton() {
    const btns = [...document.querySelectorAll(".nav-item")];
    const notasBtn = btns.find(b => b.textContent.includes("Notas y Evaluaciones"));
    if (!notasBtn) return;

    notasBtn.disabled = false;
    notasBtn.classList.remove("locked");
    notasBtn.innerHTML = "📊 Notas y Asistencia";
    notasBtn.setAttribute("onclick", "abrirNotasModulo(this)");

    const aulaBtn = btns.find(b => b.textContent.includes("Aula Virtual"));
    if (aulaBtn && aulaBtn.parentElement) {
      aulaBtn.insertAdjacentElement("afterend", notasBtn);
    }
  }

  function getPeriodosCiclo() {
    const anio = cacheAnios.find(a => a.id === activeYearId);
    const tipo = String(anio?.tipo_periodo || "Trimestres");
    if (tipo.includes("Bimestre")) return ["Bimestre 1", "Bimestre 2"];
    if (tipo.includes("Quimestre")) return ["Quimestre 1", "Quimestre 2"];
    if (tipo.includes("Dos Periodos") || tipo.includes("Universidad")) return ["Primer Periodo", "Segundo Periodo"];
    return ["Trimestre 1", "Trimestre 2", "Trimestre 3"];
  }

  function getEscalaCualitativa(nota) {
    if (nota === null || nota === undefined || Number.isNaN(nota)) {
      return { code: "—", label: "Sin nota", cls: "none" };
    }
    if (nota >= 9) return { code: "DAR", label: "Domina los aprendizajes", cls: "dar" };
    if (nota >= 7) return { code: "AAR", label: "Alcanza los aprendizajes", cls: "aar" };
    if (nota > 4) return { code: "PAAR", label: "Próximo a alcanzar", cls: "paar" };
    return { code: "NAAR", label: "No alcanza los aprendizajes", cls: "naar" };
  }

  function fmtNota(n) {
    if (n === null || n === undefined || Number.isNaN(n)) return "—";
    return Number(n).toFixed(2);
  }

  function esDocenteOAdmin() {
    return currentPerfil && ["superadmin", "admin", "docente"].includes(currentPerfil.rol);
  }

  function getMateriasDisponiblesNotas() {
    if (!currentPerfil) return [];
    if (currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin") return cacheMaterias;
    if (currentPerfil.rol === "docente") {
      const propias = cacheMaterias.filter(m => m.docente_id === currentUser?.id);
      const madreIds = new Set(propias.map(m => m.materia_madre_id).filter(Boolean));
      const madres = cacheMaterias.filter(m => madreIds.has(m.id));
      const map = new Map();
      [...propias, ...madres].forEach(m => map.set(m.id, m));
      return [...map.values()];
    }
    if (currentPerfil.rol === "estudiante") {
      return cacheMaterias.filter(m => m.curso_id === currentPerfil.curso_id && m.visible !== false);
    }
    return [];
  }

  function getCursosDisponiblesNotas() {
    if (!currentPerfil) return [];
    if (currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin") return cacheCursos;
    if (currentPerfil.rol === "docente") {
      const mats = getMateriasDisponiblesNotas();
      const ids = new Set(mats.map(m => m.curso_id));
      cacheCursos.forEach(c => { if (c.tutor_id === currentUser?.id) ids.add(c.id); });
      return cacheCursos.filter(c => ids.has(c.id));
    }
    if (currentPerfil.rol === "estudiante") {
      return cacheCursos.filter(c => c.id === currentPerfil.curso_id);
    }
    return [];
  }

  function getEstudiantesDeCurso(cursoId) {
    return cachePerfilesColegio
      .filter(p => p.rol === "estudiante" && p.curso_id === cursoId)
      .sort((a, b) => String(a.nombre_completo || "").localeCompare(String(b.nombre_completo || "")));
  }

  function getHijasDeMateria(madreId) {
    return cacheMaterias
      .filter(m => m.materia_madre_id === madreId)
      .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));
  }

  function calcPromedioSimple(valores) {
    const valid = valores.filter(v => v !== null && v !== undefined && !Number.isNaN(Number(v))).map(Number);
    if (!valid.length) return null;
    const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
    return Math.round(avg * 100) / 100;
  }

  function calcularPromedioMateriaEstudiante(materiaId, estudianteId, insumosArr, notasArr, periodoFiltro) {
    const hijas = getHijasDeMateria(materiaId);
    if (hijas.length > 0) {
      const detalles = hijas.map(h => {
        const promHija = calcularPromedioMateriaEstudiante(h.id, estudianteId, insumosArr, notasArr, periodoFiltro);
        return {
          materia: h,
          pct: Number(h.porcentaje_promedio) || 0,
          promedio: promHija
        };
      });
      const conNota = detalles.filter(d => d.promedio !== null);
      if (!conNota.length) return { promedio: null, esMadre: true, detalles };

      const sumaPctConNota = conNota.reduce((acc, d) => acc + d.pct, 0);
      let finalAvg = null;
      if (sumaPctConNota > 0) {
        const sumaPond = conNota.reduce((acc, d) => acc + (d.promedio * d.pct), 0);
        finalAvg = Math.round((sumaPond / sumaPctConNota) * 100) / 100;
      } else {
        finalAvg = calcPromedioSimple(conNota.map(d => d.promedio));
      }
      return { promedio: finalAvg, esMadre: true, detalles };
    }

    const ins = insumosArr.filter(i =>
      i.materia_id === materiaId && (periodoFiltro === "FINAL" || i.periodo === periodoFiltro)
    );
    if (!ins.length) return { promedio: null, esMadre: false, detalles: [] };

    if (periodoFiltro === "FINAL") {
      const periodosUnicos = [...new Set(ins.map(i => i.periodo))];
      const promsPeriodos = periodosUnicos.map(per => {
        const insPer = ins.filter(i => i.periodo === per);
        const vals = insPer.map(i => {
          const nObj = notasArr.find(n => n.insumo_id === i.id && n.estudiante_id === estudianteId);
          return nObj ? nObj.nota : null;
        });
        return calcPromedioSimple(vals);
      });
      return { promedio: calcPromedioSimple(promsPeriodos), esMadre: false, detalles: [] };
    }

    const vals = ins.map(i => {
      const nObj = notasArr.find(n => n.insumo_id === i.id && n.estudiante_id === estudianteId);
      return nObj ? nObj.nota : null;
    });
    return { promedio: calcPromedioSimple(vals), esMadre: false, detalles: [] };
  }

  window.abrirNotasModulo = async function (btn) {
    const targetBtn = btn || [...document.querySelectorAll(".nav-item")].find(b => b.textContent.includes("Notas"));
    showView("notas", targetBtn);

    const periodos = getPeriodosCiclo();
    if (!selPeriodo || !periodos.includes(selPeriodo)) {
      selPeriodo = periodos[0];
    }

    const cursosDisp = getCursosDisponiblesNotas();
    if (!selCursoId || !cursosDisp.some(c => c.id === selCursoId)) {
      selCursoId = cursosDisp[0]?.id || "";
    }

    if (esDocenteOAdmin()) {
      document.getElementById("notasMainTitle").textContent = "Calificaciones y Asistencia";
      document.getElementById("notasMainSub").textContent = "Gestiona insumos, sincroniza tareas del Aula Virtual, revisa promedios ponderados de materias madres y registra la asistencia.";
      if (!["libro", "consolidado", "asistencia"].includes(notasTab)) notasTab = "libro";
      renderSubtabsDocente();
      await renderVistaNotasActiva();
    } else {
      document.getElementById("notasMainTitle").textContent = "Mis Calificaciones y Asistencia";
      document.getElementById("notasMainSub").textContent = "Consulta tus notas detalladas por materia, promedios del periodo y tu registro de asistencia.";
      if (!["est_notas", "est_asist"].includes(notasTab)) notasTab = "est_notas";
      renderSubtabsEstudiante();
      await renderVistaNotasActiva();
    }
  };

  function renderSubtabsDocente() {
    document.getElementById("notasSubtabs").innerHTML = `
      <button type="button" class="subtab-btn ${notasTab === "libro" ? "active" : ""}" onclick="cambiarTabNotas('libro')">📝 Libro de Notas (Insumos)</button>
      <button type="button" class="subtab-btn ${notasTab === "consolidado" ? "active" : ""}" onclick="cambiarTabNotas('consolidado')">📊 Cuadro General del Curso</button>
      <button type="button" class="subtab-btn ${notasTab === "asistencia" ? "active" : ""}" onclick="cambiarTabNotas('asistencia')">📅 Control de Asistencia</button>
    `;
  }

  function renderSubtabsEstudiante() {
    document.getElementById("notasSubtabs").innerHTML = `
      <button type="button" class="subtab-btn ${notasTab === "est_notas" ? "active" : ""}" onclick="cambiarTabNotas('est_notas')">📊 Mis Calificaciones</button>
      <button type="button" class="subtab-btn ${notasTab === "est_asist" ? "active" : ""}" onclick="cambiarTabNotas('est_asist')">📅 Mi Asistencia</button>
    `;
  }

  window.cambiarTabNotas = async function (tab) {
    notasTab = tab;
    if (esDocenteOAdmin()) renderSubtabsDocente();
    else renderSubtabsEstudiante();
    await renderVistaNotasActiva();
  };

  window.renderVistaNotasActiva = async function () {
    if (notasTab === "libro") await renderLibroNotas();
    else if (notasTab === "consolidado") await renderConsolidadoCurso();
    else if (notasTab === "asistencia") await renderAsistenciaView();
    else if (notasTab === "est_notas") await renderEstudianteNotas();
    else if (notasTab === "est_asist") await renderEstudianteAsistencia();
  };

  // ==================== VISTA 1: LIBRO DE NOTAS (INSUMOS) ====================
  async function renderLibroNotas() {
    const cursosDisp = getCursosDisponiblesNotas();
    const periodos = getPeriodosCiclo();

    if (!cursosDisp.length) {
      document.getElementById("notasBody").innerHTML = `<div class="empty-box">No hay cursos disponibles en este ciclo lectivo.</div>`;
      return;
    }
    if (!selCursoId || !cursosDisp.some(c => c.id === selCursoId)) selCursoId = cursosDisp[0].id;
    if (!periodos.includes(selPeriodo)) selPeriodo = periodos[0];

    const matsDisp = getMateriasDisponiblesNotas().filter(m => m.curso_id === selCursoId);
    if (!selMateriaId || !matsDisp.some(m => m.id === selMateriaId)) {
      selMateriaId = matsDisp[0]?.id || "";
    }

    const materiaSel = matsDisp.find(m => m.id === selMateriaId);
    const hijas = materiaSel ? getHijasDeMateria(materiaSel.id) : [];
    const esMadre = hijas.length > 0;

    document.getElementById("notasBody").innerHTML = `
      <div class="card">
        <div class="notas-toolbar">
          <div class="form-group" style="margin-bottom:0;">
            <label>Curso / Paralelo</label>
            <select id="ln_curso" onchange="onChangeLibroSelector('curso')">
              ${cursosDisp.map(c => `<option value="${c.id}" ${c.id === selCursoId ? "selected" : ""}>${esc(c.nombre)} "${esc(c.paralelo)}" • ${esc(c.periodo_academico || "Año Completo")}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Materia</label>
            <select id="ln_materia" onchange="onChangeLibroSelector('materia')">
              ${matsDisp.length
                ? matsDisp.map(m => {
                    const isM = getHijasDeMateria(m.id).length > 0;
                    const tag = isM ? " ★ (Materia Madre)" : (m.materia_madre_id ? ` (${fmtPct(m.porcentaje_promedio)}%)` : "");
                    return `<option value="${m.id}" ${m.id === selMateriaId ? "selected" : ""}>${esc(m.nombre)}${tag}</option>`;
                  }).join("")
                : `<option value="">Sin materias asignadas</option>`}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Periodo</label>
            <select id="ln_periodo" onchange="onChangeLibroSelector('periodo')">
              ${periodos.map(p => `<option value="${esc(p)}" ${p === selPeriodo ? "selected" : ""}>${esc(p)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0; display:flex; gap:0.45rem; flex-wrap:wrap;">
            ${!esMadre && materiaSel ? `<button type="button" class="btn btn-gold" style="flex:1;" onclick="abrirModalImportTareas()">📥 Traer Tareas del Aula</button>` : ""}
            <button type="button" class="btn btn-navy" onclick="exportarLibroExcel()">📊 Excel</button>
          </div>
        </div>
      </div>
      <div id="libroContenido"><div class="empty-box">Cargando libro de calificaciones...</div></div>
    `;

    if (!materiaSel) {
      document.getElementById("libroContenido").innerHTML = `<div class="empty-box">No hay materias asignadas en este curso.</div>`;
      return;
    }

    if (esMadre) {
      await renderLibroMateriaMadre(materiaSel, hijas);
    } else {
      await renderLibroMateriaNormal(materiaSel);
    }
  }

  window.onChangeLibroSelector = async function (which) {
    if (which === "curso") {
      selCursoId = document.getElementById("ln_curso").value;
      selMateriaId = "";
    } else if (which === "materia") {
      selMateriaId = document.getElementById("ln_materia").value;
    } else if (which === "periodo") {
      selPeriodo = document.getElementById("ln_periodo").value;
    }
    await renderLibroNotas();
  };

  async function renderLibroMateriaMadre(madre, hijas) {
    const hijaIds = hijas.map(h => h.id);
    const { data: ins } = await db
      .from("calif_insumos")
      .select("*")
      .in("materia_id", hijaIds)
      .eq("periodo", selPeriodo);
    cacheInsumos = ins || [];

    const insIds = cacheInsumos.map(i => i.id);
    if (insIds.length) {
      const { data: nts } = await db.from("calif_notas").select("*").in("insumo_id", insIds);
      cacheNotas = nts || [];
    } else {
      cacheNotas = [];
    }

    const estudiantes = getEstudiantesDeCurso(madre.curso_id);
    const sumaPct = Math.round(hijas.reduce((acc, h) => acc + (Number(h.porcentaje_promedio) || 0), 0) * 100) / 100;

    document.getElementById("libroContenido").innerHTML = `
      <div class="alert-banner">
        <strong>★ Materia Madre (${esc(madre.nombre)}):</strong> Esta nota se calcula automáticamente con el promedio ponderado de sus materias promediadas
        (${hijas.map(h => `<strong>${esc(h.nombre)}: ${fmtPct(h.porcentaje_promedio)}%</strong>`).join(" • ")} • Suma: <strong>${fmtPct(sumaPct)}%</strong>).
        Para ingresar o editar notas individuales, selecciona cada submateria en el selector superior.
      </div>
      <div class="card">
        <div class="card-head-row">
          <h3>Promedio Ponderado • ${esc(madre.nombre)} (${esc(selPeriodo)})</h3>
          <button type="button" class="btn btn-sm btn-gold" onclick="exportarLibroExcel()">📊 Exportar Excel</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Estudiante</th>
                ${hijas.map(h => `<th style="text-align:center;">${esc(h.nombre)}<br><small style="color:var(--teal);">${fmtPct(h.porcentaje_promedio)}%</small></th>`).join("")}
                <th style="text-align:center;">Promedio Final</th>
                <th style="text-align:center;">Escala</th>
              </tr>
            </thead>
            <tbody>
              ${estudiantes.length
                ? estudiantes.map((est, i) => {
                    const res = calcularPromedioMateriaEstudiante(madre.id, est.id, cacheInsumos, cacheNotas, selPeriodo);
                    const escObj = getEscalaCualitativa(res.promedio);
                    const lowCls = res.promedio !== null && res.promedio < 7 ? "low" : "";
                    return `
                      <tr>
                        <td>${i + 1}</td>
                        <td><strong>${esc(est.nombre_completo)}</strong></td>
                        ${res.detalles.map(d => `
                          <td style="text-align:center;">
                            <span class="avg-pill ${d.promedio !== null && d.promedio < 7 ? "low" : ""}" style="font-size:0.86rem;">${fmtNota(d.promedio)}</span>
                          </td>`).join("")}
                        <td style="text-align:center;"><span class="avg-pill ${lowCls}">${fmtNota(res.promedio)}</span></td>
                        <td style="text-align:center;"><span class="scale-badge ${escObj.cls}">${escObj.code}</span></td>
                      </tr>`;
                  }).join("")
                : `<tr><td colspan="${hijas.length + 4}" style="text-align:center; color:var(--muted);">No hay estudiantes matriculados en este curso.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  async function renderLibroMateriaNormal(materia) {
    const [rIns, rTar] = await Promise.all([
      db.from("calif_insumos").select("*").eq("materia_id", materia.id).eq("periodo", selPeriodo).order("created_at", { ascending: true }),
      db.from("aula_tareas").select("*").eq("materia_id", materia.id).order("created_at", { ascending: false })
    ]);
    cacheInsumos = rIns.data || [];
    cacheTareasMateria = rTar.data || [];

    const insIds = cacheInsumos.map(i => i.id);
    if (insIds.length) {
      const { data: nts } = await db.from("calif_notas").select("*").in("insumo_id", insIds);
      cacheNotas = nts || [];
    } else {
      cacheNotas = [];
    }

    const estudiantes = getEstudiantesDeCurso(materia.curso_id);
    const hayVinculados = cacheInsumos.some(i => i.tarea_id);

    const proms = estudiantes.map(e => calcularPromedioMateriaEstudiante(materia.id, e.id, cacheInsumos, cacheNotas, selPeriodo).promedio);
    const promsValidos = proms.filter(p => p !== null);
    const promCurso = calcPromedioSimple(promsValidos);
    const bajo7 = promsValidos.filter(p => p < 7).length;

    document.getElementById("libroContenido").innerHTML = `
      <div class="summary-strip">
        <div class="summary-tile"><small>Estudiantes</small><strong>${estudiantes.length}</strong></div>
        <div class="summary-tile gold"><small>Insumos en ${esc(selPeriodo)}</small><strong>${cacheInsumos.length}</strong></div>
        <div class="summary-tile ok"><small>Promedio del Curso</small><strong>${fmtNota(promCurso)}</strong></div>
        <div class="summary-tile ${bajo7 > 0 ? "err" : "ok"}"><small>Estudiantes bajo 7.00</small><strong>${bajo7}</strong></div>
      </div>

      <div class="card">
        <h3>Agregar Nuevo Insumo (Columna de Nota)</h3>
        <form id="formNuevoInsumo" class="form-grid" style="align-items:end;">
          <div class="form-group" style="margin-bottom:0; grid-column: span 2;">
            <label>Nombre del Insumo *</label>
            <input type="text" id="ins_nombre" placeholder="Ej. Deber 1, Lección Escrita, Taller de Vectores..." required />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Tipo de Insumo</label>
            <select id="ins_tipo">
              <option value="Deber">Deber</option>
              <option value="Taller">Taller / Actividad</option>
              <option value="Lección">Lección</option>
              <option value="Evaluación">Evaluación / Examen</option>
              <option value="Proyecto">Proyecto</option>
              <option value="Participación">Participación</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Fecha</label>
            <input type="date" id="ins_fecha" value="${new Date().toISOString().slice(0, 10)}" />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <button type="submit" class="btn btn-primary" style="width:100%;">+ Crear Insumo</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-head-row">
          <h3>Cuadro de Calificaciones • ${esc(materia.nombre)} (${esc(selPeriodo)})</h3>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            ${hayVinculados ? `<button type="button" class="btn btn-sm btn-gold" id="btnSyncAula" onclick="sincronizarTareasConNotas()">🔄 Sincronizar Notas del Aula</button>` : ""}
            ${cacheInsumos.length && estudiantes.length ? `<button type="button" class="btn btn-sm btn-primary" id="btnGuardarTodasNotas" onclick="guardarTodasLasNotas()">💾 Guardar Calificaciones</button>` : ""}
          </div>
        </div>

        ${!cacheInsumos.length
          ? `<div class="empty-box">Aún no hay insumos en <strong>${esc(selPeriodo)}</strong>. Crea uno arriba o usa <strong>📥 Traer Tareas del Aula</strong> para convertir tus tareas en columnas de notas.</div>`
          : `<div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style="width:42px;">#</th>
                    <th style="min-width:210px;">Estudiante</th>
                    ${cacheInsumos.map(ins => `
                      <th class="insumo-th">
                        <div class="insumo-th-name">${esc(ins.nombre)}</div>
                        <div class="insumo-th-meta">
                          <span>${ins.tarea_id ? "💻 Aula" : esc(ins.tipo || "Actividad")}</span>
                          <button type="button" class="insumo-del-btn" title="Eliminar insumo" onclick="eliminarInsumo('${ins.id}')">✕</button>
                        </div>
                      </th>
                    `).join("")}
                    <th style="text-align:center; width:96px;">Promedio</th>
                    <th style="text-align:center; width:82px;">Escala</th>
                  </tr>
                </thead>
                <tbody>
                  ${estudiantes.length
                    ? estudiantes.map((est, idx) => {
                        const res = calcularPromedioMateriaEstudiante(materia.id, est.id, cacheInsumos, cacheNotas, selPeriodo);
                        const escObj = getEscalaCualitativa(res.promedio);
                        const lowAvg = res.promedio !== null && res.promedio < 7 ? "low" : "";
                        return `
                          <tr data-est-row="${est.id}">
                            <td>${idx + 1}</td>
                            <td>
                              <strong>${esc(est.nombre_completo)}</strong><br>
                              <small style="color:var(--muted);">${esc(est.cedula || "")}</small>
                            </td>
                            ${cacheInsumos.map(ins => {
                              const nObj = cacheNotas.find(n => n.insumo_id === ins.id && n.estudiante_id === est.id);
                              const val = nObj && nObj.nota !== null && nObj.nota !== undefined ? nObj.nota : "";
                              const isLow = val !== "" && Number(val) < 7 ? "low" : "";
                              return `
                                <td style="text-align:center;">
                                  <input type="number" class="grade-input ${isLow}" data-ins="${ins.id}" data-est="${est.id}" min="0" max="10" step="0.01" value="${val}" placeholder="—" oninput="onNotaInput(this)" />
                                </td>`;
                            }).join("")}
                            <td style="text-align:center;"><span id="avg_${est.id}" class="avg-pill ${lowAvg}">${fmtNota(res.promedio)}</span></td>
                            <td style="text-align:center;"><span id="esc_${est.id}" class="scale-badge ${escObj.cls}">${escObj.code}</span></td>
                          </tr>`;
                      }).join("")
                    : `<tr><td colspan="${cacheInsumos.length + 4}" style="text-align:center; color:var(--muted);">No hay estudiantes matriculados en este curso.</td></tr>`}
                </tbody>
              </table>
            </div>`}
      </div>
    `;

    const fIns = document.getElementById("formNuevoInsumo");
    if (fIns) fIns.addEventListener("submit", crearInsumoManual);
  }

  async function crearInsumoManual(e) {
    e.preventDefault();
    const nombre = document.getElementById("ins_nombre").value.trim();
    if (!nombre || !selMateriaId) return;

    const { error } = await db.from("calif_insumos").insert({
      institucion_id: activeSchoolId,
      materia_id: selMateriaId,
      periodo: selPeriodo,
      nombre,
      tipo: document.getElementById("ins_tipo").value,
      fecha: document.getElementById("ins_fecha").value || new Date().toISOString().slice(0, 10)
    });
    if (error) { alert("No se pudo crear el insumo: " + error.message); return; }
    await renderLibroNotas();
    showToast(`✔ Insumo "${nombre}" agregado`);
  }

  window.eliminarInsumo = async function (insumoId) {
    if (!confirm("¿Eliminar este insumo y todas las calificaciones registradas en esa columna?")) return;
    const { error } = await db.from("calif_insumos").delete().eq("id", insumoId);
    if (error) { alert(error.message); return; }
    await renderLibroNotas();
    showToast("✔ Insumo eliminado");
  };

  window.onNotaInput = function (inp) {
    inp.classList.add("dirty");
    const v = parseFloat(String(inp.value).replace(",", "."));
    if (!Number.isNaN(v) && v < 7) inp.classList.add("low");
    else inp.classList.remove("low");

    const estId = inp.dataset.est;
    const rowInputs = [...document.querySelectorAll(`.grade-input[data-est="${estId}"]`)];
    const vals = rowInputs.map(el => {
      const n = parseFloat(String(el.value).replace(",", "."));
      return Number.isNaN(n) ? null : n;
    });
    const avg = calcPromedioSimple(vals);
    const escObj = getEscalaCualitativa(avg);

    const avgEl = document.getElementById("avg_" + estId);
    if (avgEl) {
      avgEl.textContent = fmtNota(avg);
      avgEl.classList.toggle("low", avg !== null && avg < 7);
    }
    const escEl = document.getElementById("esc_" + estId);
    if (escEl) {
      escEl.textContent = escObj.code;
      escEl.className = `scale-badge ${escObj.cls}`;
    }
  };

  window.guardarTodasLasNotas = async function () {
    const inputs = [...document.querySelectorAll(".grade-input")];
    if (!inputs.length) return;

    const btn = document.getElementById("btnGuardarTodasNotas");
    if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }

    try {
      const toUpsert = [];
      const toDeletePairs = [];

      for (const inp of inputs) {
        const raw = String(inp.value).trim();
        const insumo_id = inp.dataset.ins;
        const estudiante_id = inp.dataset.est;

        if (raw === "") {
          const exist = cacheNotas.find(n => n.insumo_id === insumo_id && n.estudiante_id === estudiante_id);
          if (exist) toDeletePairs.push(exist.id);
        } else {
          let num = parseFloat(raw.replace(",", "."));
          if (Number.isNaN(num) || num < 0 || num > 10) {
            throw new Error("Todas las calificaciones deben estar entre 0 y 10.");
          }
          num = Math.round(num * 100) / 100;
          toUpsert.push({
            institucion_id: activeSchoolId,
            insumo_id,
            estudiante_id,
            nota: num,
            updated_at: new Date().toISOString()
          });
        }
      }

      if (toUpsert.length) {
        const { error } = await db.from("calif_notas").upsert(toUpsert, { onConflict: "insumo_id,estudiante_id" });
        if (error) throw error;
      }
      if (toDeletePairs.length) {
        const { error } = await db.from("calif_notas").delete().in("id", toDeletePairs);
        if (error) throw error;
      }

      await renderLibroNotas();
      showToast("✔ Todas las calificaciones fueron guardadas");
    } catch (err) {
      alert(err.message);
      if (btn) { btn.disabled = false; btn.textContent = "💾 Guardar Calificaciones"; }
    }
  };

  // ==================== CONEXIÓN AULA VIRTUAL -> INSUMOS ====================
  window.abrirModalImportTareas = async function () {
    if (!selMateriaId) return;
    const { data: tareas } = await db
      .from("aula_tareas")
      .select("*")
      .eq("materia_id", selMateriaId)
      .order("created_at", { ascending: false });
    cacheTareasMateria = tareas || [];

    const linkedIds = new Set(cacheInsumos.map(i => i.tarea_id).filter(Boolean));
    const listBox = document.getElementById("modalImpTarList");

    if (!cacheTareasMateria.length) {
      listBox.innerHTML = `<div class="empty-box">Esta materia todavía no tiene tareas creadas en el <strong>Aula Virtual</strong>.</div>`;
    } else {
      listBox.innerHTML = cacheTareasMateria.map(t => {
        const yaVinculada = linkedIds.has(t.id);
        return `
          <div class="modal-pct-row">
            <div class="modal-pct-name">
              <strong>${esc(t.titulo)}</strong>
              <small>${esc(t.unidad || "Tarea")} • Puntaje Aula: ${t.puntaje_max ?? 10} (se convierte automáticamente sobre 10)</small>
            </div>
            <div>
              ${yaVinculada
                ? `<span class="status-pill ok">✔ Ya es insumo</span>`
                : `<button type="button" class="btn btn-sm btn-primary" onclick="importarTareaComoInsumo('${t.id}', this)">+ Traer como Insumo</button>`}
            </div>
          </div>
        `;
      }).join("");
    }

    document.getElementById("modalImportarTareas").classList.add("open");
  };

  window.cerrarModalImportTareas = function () {
    document.getElementById("modalImportarTareas").classList.remove("open");
  };

  async function copiarEntregasAInsumo(tarea, insumoId) {
    const { data: entregas } = await db
      .from("aula_entregas")
      .select("*")
      .eq("tarea_id", tarea.id)
      .not("calificacion", "is", null);

    if (!entregas || !entregas.length) return 0;

    const maxP = Number(tarea.puntaje_max) || 10;
    const rows = entregas.map(ent => {
      const nota10 = Math.min(10, Math.max(0, Math.round(((Number(ent.calificacion) / maxP) * 10) * 100) / 100));
      return {
        institucion_id: activeSchoolId,
        insumo_id: insumoId,
        estudiante_id: ent.estudiante_id,
        nota: nota10,
        observacion: ent.retroalimentacion || "",
        updated_at: new Date().toISOString()
      };
    });

    const { error } = await db.from("calif_notas").upsert(rows, { onConflict: "insumo_id,estudiante_id" });
    if (error) throw error;
    return rows.length;
  }

  window.importarTareaComoInsumo = async function (tareaId, btn) {
    const tarea = cacheTareasMateria.find(t => t.id === tareaId);
    if (!tarea) return;
    if (btn) { btn.disabled = true; btn.textContent = "Importando..."; }

    try {
      const { data: nuevoIns, error } = await db.from("calif_insumos").insert({
        institucion_id: activeSchoolId,
        materia_id: selMateriaId,
        periodo: selPeriodo,
        nombre: tarea.titulo,
        tipo: "Tarea Aula",
        tarea_id: tarea.id,
        fecha: tarea.fecha_entrega ? String(tarea.fecha_entrega).slice(0, 10) : new Date().toISOString().slice(0, 10)
      }).select().single();

      if (error) throw error;
      const nCopiadas = await copiarEntregasAInsumo(tarea, nuevoIns.id);

      await renderLibroNotas();
      await window.abrirModalImportTareas();
      showToast(`✔ Insumo creado y ${nCopiadas} nota${nCopiadas === 1 ? "" : "s"} sincronizada${nCopiadas === 1 ? "" : "s"}`);
    } catch (err) {
      alert("Error al importar tarea: " + err.message);
      if (btn) { btn.disabled = false; btn.textContent = "+ Traer como Insumo"; }
    }
  };

  window.sincronizarTareasConNotas = async function () {
    const btn = document.getElementById("btnSyncAula");
    if (btn) { btn.disabled = true; btn.textContent = "Sincronizando..."; }

    try {
      const vinculados = cacheInsumos.filter(i => i.tarea_id);
      let totalNotas = 0;
      for (const ins of vinculados) {
        const tarea = cacheTareasMateria.find(t => t.id === ins.tarea_id);
        if (tarea) {
          totalNotas += await copiarEntregasAInsumo(tarea, ins.id);
        }
      }
      await renderLibroNotas();
      showToast(`✔ Sincronización completa (${totalNotas} notas actualizadas desde Aula Virtual)`);
    } catch (err) {
      alert("Error al sincronizar: " + err.message);
      if (btn) { btn.disabled = false; btn.textContent = "🔄 Sincronizar Notas del Aula"; }
    }
  };

  window.exportarLibroExcel = function () {
    const curso = cacheCursos.find(c => c.id === selCursoId);
    const materia = cacheMaterias.find(m => m.id === selMateriaId);
    if (!curso || !materia) return;

    const estudiantes = getEstudiantesDeCurso(curso.id);
    const hijas = getHijasDeMateria(materia.id);
    const rows = estudiantes.map((est, i) => {
      const obj = { "#": i + 1, "Estudiante": est.nombre_completo, "Cédula": est.cedula || "" };
      if (hijas.length) {
        const res = calcularPromedioMateriaEstudiante(materia.id, est.id, cacheInsumos, cacheNotas, selPeriodo);
        res.detalles.forEach(d => {
          obj[`${d.materia.nombre} (${fmtPct(d.pct)}%)`] = d.promedio !== null ? d.promedio : "";
        });
        obj["Promedio Ponderado"] = res.promedio !== null ? res.promedio : "";
        obj["Escala"] = getEscalaCualitativa(res.promedio).code;
      } else {
        cacheInsumos.forEach(ins => {
          const nObj = cacheNotas.find(n => n.insumo_id === ins.id && n.estudiante_id === est.id);
          obj[ins.nombre] = nObj && nObj.nota !== null ? nObj.nota : "";
        });
        const res = calcularPromedioMateriaEstudiante(materia.id, est.id, cacheInsumos, cacheNotas, selPeriodo);
        obj["Promedio"] = res.promedio !== null ? res.promedio : "";
        obj["Escala"] = getEscalaCualitativa(res.promedio).code;
      }
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Calificaciones");
    XLSX.writeFile(wb, `Notas_${slugify(curso.nombre)}_${slugify(materia.nombre)}_${slugify(selPeriodo)}.xlsx`);
  };

  // ==================== VISTA 2: CUADRO GENERAL DEL CURSO ====================
  let consolidadoCache = { curso: null, periodo: "", materiasPrincipales: [], estudiantes: [], insumos: [], notas: [] };

  async function renderConsolidadoCurso() {
    const cursosDisp = getCursosDisponiblesNotas();
    const periodos = getPeriodosCiclo();

    if (!cursosDisp.length) {
      document.getElementById("notasBody").innerHTML = `<div class="empty-box">No hay cursos registrados en este ciclo.</div>`;
      return;
    }
    if (!selCursoId || !cursosDisp.some(c => c.id === selCursoId)) selCursoId = cursosDisp[0].id;
    const perVal = selPeriodo === "FINAL" || periodos.includes(selPeriodo) ? selPeriodo : periodos[0];
    selPeriodo = perVal;

    document.getElementById("notasBody").innerHTML = `
      <div class="card">
        <div class="notas-toolbar">
          <div class="form-group" style="margin-bottom:0;">
            <label>Curso / Paralelo</label>
            <select id="con_curso" onchange="selCursoId=this.value; renderVistaNotasActiva()">
              ${cursosDisp.map(c => `<option value="${c.id}" ${c.id === selCursoId ? "selected" : ""}>${esc(c.nombre)} "${esc(c.paralelo)}"</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Periodo</label>
            <select id="con_periodo" onchange="selPeriodo=this.value; renderVistaNotasActiva()">
              ${periodos.map(p => `<option value="${esc(p)}" ${p === selPeriodo ? "selected" : ""}>${esc(p)}</option>`).join("")}
              <option value="FINAL" ${selPeriodo === "FINAL" ? "selected" : ""}>★ Promedio Final del Ciclo</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0; display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-gold" style="flex:1;" onclick="exportarConsolidadoExcel()">📊 Exportar Excel</button>
            <button type="button" class="btn btn-primary" style="flex:1;" onclick="imprimirConsolidado()">🖨️ Imprimir / PDF</button>
          </div>
        </div>
      </div>
      <div id="consolidadoBody"><div class="empty-box">Calculando cuadro consolidado...</div></div>
    `;

    const curso = cacheCursos.find(c => c.id === selCursoId);
    const todasMats = cacheMaterias.filter(m => m.curso_id === selCursoId);
    const idsMats = todasMats.map(m => m.id);
    const idsSet = new Set(idsMats);

    const materiasPrincipales = todasMats
      .filter(m => (!m.materia_madre_id || !idsSet.has(m.materia_madre_id)) && m.aporta_promedio !== false)
      .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));

    let insumos = [];
    let notas = [];
    if (idsMats.length) {
      let qIns = db.from("calif_insumos").select("*").in("materia_id", idsMats);
      if (selPeriodo !== "FINAL") qIns = qIns.eq("periodo", selPeriodo);
      const rIns = await qIns;
      insumos = rIns.data || [];

      const insIds = insumos.map(i => i.id);
      if (insIds.length) {
        const rNts = await db.from("calif_notas").select("*").in("insumo_id", insIds);
        notas = rNts.data || [];
      }
    }

    const estudiantes = getEstudiantesDeCurso(selCursoId);
    consolidadoCache = { curso, periodo: selPeriodo, materiasPrincipales, estudiantes, insumos, notas };

    let cntDAR = 0, cntAAR = 0, cntPAAR = 0, cntNAAR = 0, cntBajo7 = 0;
    const filas = estudiantes.map((est, idx) => {
      const notasPorMat = materiasPrincipales.map(m =>
        calcularPromedioMateriaEstudiante(m.id, est.id, insumos, notas, selPeriodo).promedio
      );
      const promGen = calcPromedioSimple(notasPorMat);
      const escObj = getEscalaCualitativa(promGen);
      const matsBajo7 = notasPorMat.filter(v => v !== null && v < 7).length;

      if (escObj.code === "DAR") cntDAR++;
      else if (escObj.code === "AAR") cntAAR++;
      else if (escObj.code === "PAAR") cntPAAR++;
      else if (escObj.code === "NAAR") cntNAAR++;
      if (matsBajo7 > 0) cntBajo7++;

      return { idx: idx + 1, est, notasPorMat, promGen, escObj, matsBajo7 };
    });

    const promGeneralCurso = calcPromedioSimple(filas.map(f => f.promGen));

    document.getElementById("consolidadoBody").innerHTML = `
      <div class="summary-strip">
        <div class="summary-tile"><small>Promedio Curso</small><strong>${fmtNota(promGeneralCurso)}</strong></div>
        <div class="summary-tile ok"><small>DAR (9-10) / AAR (7-8.99)</small><strong>${cntDAR} / ${cntAAR}</strong></div>
        <div class="summary-tile warn"><small>PAAR (4.01-6.99) / NAAR</small><strong>${cntPAAR} / ${cntNAAR}</strong></div>
        <div class="summary-tile ${cntBajo7 > 0 ? "err" : "ok"}"><small>Con materias &lt; 7.00</small><strong>${cntBajo7} est.</strong></div>
      </div>

      <div class="card">
        <h3>Cuadro Consolidado • ${esc(curso?.nombre || "")} "${esc(curso?.paralelo || "")}" (${selPeriodo === "FINAL" ? "Promedio Final" : esc(selPeriodo)})</h3>
        ${!materiasPrincipales.length
          ? `<div class="empty-box">No hay materias configuradas con "Aporta Promedio" en este curso.</div>`
          : `<div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th style="min-width:200px;">Estudiante</th>
                    ${materiasPrincipales.map(m => `<th style="text-align:center;">${esc(m.nombre)}${getHijasDeMateria(m.id).length ? " ★" : ""}</th>`).join("")}
                    <th style="text-align:center;">Promedio</th>
                    <th style="text-align:center;">Escala</th>
                    <th style="text-align:center;">Alerta &lt;7</th>
                  </tr>
                </thead>
                <tbody>
                  ${filas.length
                    ? filas.map(f => `
                      <tr>
                        <td>${f.idx}</td>
                        <td><strong>${esc(f.est.nombre_completo)}</strong></td>
                        ${f.notasPorMat.map(v => `<td style="text-align:center;"><span class="avg-pill ${v !== null && v < 7 ? "low" : ""}" style="font-size:0.86rem;">${fmtNota(v)}</span></td>`).join("")}
                        <td style="text-align:center;"><span class="avg-pill ${f.promGen !== null && f.promGen < 7 ? "low" : ""}">${fmtNota(f.promGen)}</span></td>
                        <td style="text-align:center;"><span class="scale-badge ${f.escObj.cls}">${f.escObj.code}</span></td>
                        <td style="text-align:center;">${f.matsBajo7 > 0 ? `<span class="scale-badge naar">${f.matsBajo7} mat.</span>` : `<span class="scale-badge dar">OK</span>`}</td>
                      </tr>`).join("")
                    : `<tr><td colspan="${materiasPrincipales.length + 5}" style="text-align:center; color:var(--muted);">No hay estudiantes en este curso.</td></tr>`}
                </tbody>
              </table>
            </div>`}
      </div>
    `;
  }

  window.exportarConsolidadoExcel = function () {
    const { curso, periodo, materiasPrincipales, estudiantes, insumos, notas } = consolidadoCache;
    if (!curso) return;
    const rows = estudiantes.map((est, i) => {
      const obj = { "#": i + 1, "Estudiante": est.nombre_completo, "Cédula": est.cedula || "" };
      const vals = [];
      materiasPrincipales.forEach(m => {
        const v = calcularPromedioMateriaEstudiante(m.id, est.id, insumos, notas, periodo).promedio;
        obj[m.nombre] = v !== null ? v : "";
        vals.push(v);
      });
      const pg = calcPromedioSimple(vals);
      obj["Promedio General"] = pg !== null ? pg : "";
      obj["Escala"] = getEscalaCualitativa(pg).code;
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Consolidado");
    XLSX.writeFile(wb, `Cuadro_${slugify(curso.nombre)}_${slugify(curso.paralelo)}_${slugify(periodo)}.xlsx`);
  };

  window.imprimirConsolidado = function () {
    const { curso, periodo, materiasPrincipales, estudiantes, insumos, notas } = consolidadoCache;
    if (!curso) return;
    const col = cacheColegios.find(c => c.id === activeSchoolId);
    const anio = cacheAnios.find(a => a.id === activeYearId);
    const tutor = cacheTodosPerfiles.find(p => p.id === curso.tutor_id);

    const filasHtml = estudiantes.map((est, i) => {
      const vals = materiasPrincipales.map(m => calcularPromedioMateriaEstudiante(m.id, est.id, insumos, notas, periodo).promedio);
      const pg = calcPromedioSimple(vals);
      return `
        <tr>
          <td>${i + 1}</td>
          <td style="text-align:left;">${esc(est.nombre_completo)}</td>
          ${vals.map(v => `<td style="color:${v !== null && v < 7 ? "#b91c1c" : "#111"}; font-weight:${v !== null && v < 7 ? "700" : "400"};">${fmtNota(v)}</td>`).join("")}
          <td><strong>${fmtNota(pg)}</strong></td>
          <td><strong>${getEscalaCualitativa(pg).code}</strong></td>
        </tr>`;
    }).join("");

    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Cuadro de Calificaciones</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; margin: 22px; }
        .head { display:flex; align-items:center; gap:14px; border-bottom:2px solid #6B1124; padding-bottom:10px; margin-bottom:14px; }
        .head img { width:62px; height:62px; object-fit:contain; }
        h2 { margin:0; color:#0B1930; font-size:18px; }
        p { margin:2px 0; font-size:12px; color:#444; }
        table { width:100%; border-collapse:collapse; font-size:11px; margin-top:10px; }
        th, td { border:1px solid #cbd5e1; padding:5px 6px; text-align:center; }
        th { background:#0B1930; color:#fff; }
        .signs { display:flex; justify-content:space-around; margin-top:46px; font-size:12px; text-align:center; }
        .line { border-top:1px solid #333; width:210px; padding-top:5px; }
      </style></head><body>
      <div class="head">
        ${col?.logo_url ? `<img src="${esc(col.logo_url)}" />` : ""}
        <div>
          <h2>${esc(col?.nombre || "Institución Educativa")}</h2>
          <p><strong>CUADRO GENERAL DE CALIFICACIONES</strong> • ${esc(anio?.nombre || "")} • ${periodo === "FINAL" ? "Promedio Final" : esc(periodo)}</p>
          <p>Curso: <strong>${esc(curso.nombre)} "${esc(curso.paralelo)}"</strong> (${esc(curso.jornada || "")}) • Tutor(a): ${esc(tutor?.nombre_completo || "—")}</p>
        </div>
      </div>
      <table>
        <thead>
          <tr><th>#</th><th>Estudiante</th>${materiasPrincipales.map(m => `<th>${esc(m.nombre)}</th>`).join("")}<th>Promedio</th><th>Escala</th></tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
      <div class="signs">
        <div class="line">${esc(tutor?.nombre_completo || "Tutor(a) de Curso")}<br><small>Tutor(a)</small></div>
        <div class="line">${esc(col?.rector || "Rectorado / Dirección")}<br><small>Autoridad Institucional</small></div>
      </div>
      <script>window.onload=function(){window.print();}</script>
      </body></html>
    `);
    win.document.close();
  };

  // ==================== VISTA 3: CONTROL DE ASISTENCIA ====================
  let asistFechaSel = new Date().toISOString().slice(0, 10);
  let asistMateriaClave = "GENERAL";

  async function renderAsistenciaView() {
    const cursosDisp = getCursosDisponiblesNotas();
    if (!cursosDisp.length) {
      document.getElementById("notasBody").innerHTML = `<div class="empty-box">No hay cursos registrados en este ciclo.</div>`;
      return;
    }
    if (!selCursoId || !cursosDisp.some(c => c.id === selCursoId)) selCursoId = cursosDisp[0].id;
    const matsCurso = getMateriasDisponiblesNotas().filter(m => m.curso_id === selCursoId);
    if (asistMateriaClave !== "GENERAL" && !matsCurso.some(m => m.id === asistMateriaClave)) {
      asistMateriaClave = "GENERAL";
    }

    document.getElementById("notasBody").innerHTML = `
      <div class="card">
        <div class="notas-toolbar">
          <div class="form-group" style="margin-bottom:0;">
            <label>Curso / Paralelo</label>
            <select id="as_curso" onchange="selCursoId=this.value; asistMateriaClave='GENERAL'; renderVistaNotasActiva()">
              ${cursosDisp.map(c => `<option value="${c.id}" ${c.id === selCursoId ? "selected" : ""}>${esc(c.nombre)} "${esc(c.paralelo)}"</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Ámbito / Materia</label>
            <select id="as_materia" onchange="asistMateriaClave=this.value; renderVistaNotasActiva()">
              <option value="GENERAL" ${asistMateriaClave === "GENERAL" ? "selected" : ""}>Asistencia General del Curso</option>
              ${matsCurso.map(m => `<option value="${m.id}" ${asistMateriaClave === m.id ? "selected" : ""}>${esc(m.nombre)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Fecha</label>
            <input type="date" id="as_fecha" value="${esc(asistFechaSel)}" onchange="asistFechaSel=this.value; renderVistaNotasActiva()" />
          </div>
          <div class="form-group" style="margin-bottom:0; display:flex; gap:0.45rem;">
            <button type="button" class="btn ${asistVista === "registro" ? "btn-primary" : "btn-navy"}" style="flex:1;" onclick="asistVista='registro'; renderVistaNotasActiva()">📋 Tomar Lista</button>
            <button type="button" class="btn ${asistVista === "resumen" ? "btn-primary" : "btn-navy"}" style="flex:1;" onclick="asistVista='resumen'; renderVistaNotasActiva()">📈 Resumen</button>
          </div>
        </div>
      </div>
      <div id="asistenciaBody"><div class="empty-box">Cargando asistencia...</div></div>
    `;

    if (asistVista === "registro") {
      await renderAsistenciaRegistro();
    } else {
      await renderAsistenciaResumen();
    }
  }

  async function renderAsistenciaRegistro() {
    const estudiantes = getEstudiantesDeCurso(selCursoId);
    const { data } = await db
      .from("asistencia")
      .select("*")
      .eq("curso_id", selCursoId)
      .eq("clave_materia", asistMateriaClave)
      .eq("fecha", asistFechaSel);
    cacheAsistFecha = data || [];

    const hayGuardada = cacheAsistFecha.length > 0;
    const estadoCode = (est) => {
      if (est === "Atraso") return "A";
      if (est === "Falta Injustificada") return "FI";
      if (est === "Falta Justificada") return "FJ";
      return "P";
    };

    document.getElementById("asistenciaBody").innerHTML = `
      <div class="card">
        <div class="card-head-row">
          <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
            <h3>Lista de Asistencia • ${esc(asistFechaSel)}</h3>
            ${hayGuardada
              ? `<span class="scale-badge dar">✔ Guardada (${cacheAsistFecha.length})</span>`
              : `<span class="scale-badge none">Sin registrar aún</span>`}
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-gold" onclick="marcarTodosPresentes()">✔ Todos Presentes</button>
            <button type="button" class="btn btn-sm btn-primary" id="btnGuardarAsist" onclick="guardarAsistenciaDia()">💾 Guardar Asistencia</button>
            ${hayGuardada
              ? `<button type="button" class="btn btn-sm btn-danger" onclick="eliminarAsistenciaDia('${esc(asistFechaSel)}')">🗑️ Eliminar día</button>`
              : ""}
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:42px;">#</th>
                <th style="min-width:200px;">Estudiante</th>
                <th style="min-width:280px;">Estado</th>
                <th style="min-width:170px;">Observación</th>
                <th style="width:74px; text-align:right;">Borrar</th>
              </tr>
            </thead>
            <tbody>
              ${estudiantes.length
                ? estudiantes.map((est, i) => {
                    const reg = cacheAsistFecha.find(r => r.estudiante_id === est.id);
                    const curEst = reg?.estado || "Presente";
                    const curCode = estadoCode(curEst);
                    return `
                      <tr data-asist-est="${est.id}" data-asist-val="${esc(curEst)}">
                        <td>${i + 1}</td>
                        <td><strong>${esc(est.nombre_completo)}</strong></td>
                        <td>
                          <div class="asist-radios">
                            <button type="button" class="asist-btn ${curCode === "P" ? "active-P" : ""}" onclick="setEstadoAsist('${est.id}','Presente','P',this)">✔ Presente</button>
                            <button type="button" class="asist-btn ${curCode === "A" ? "active-A" : ""}" onclick="setEstadoAsist('${est.id}','Atraso','A',this)">⏱ Atraso</button>
                            <button type="button" class="asist-btn ${curCode === "FI" ? "active-FI" : ""}" onclick="setEstadoAsist('${est.id}','Falta Injustificada','FI',this)">✕ Falta Inj.</button>
                            <button type="button" class="asist-btn ${curCode === "FJ" ? "active-FJ" : ""}" onclick="setEstadoAsist('${est.id}','Falta Justificada','FJ',this)">📄 Justif.</button>
                          </div>
                        </td>
                        <td>
                          <input type="text" id="as_obs_${est.id}" class="inline-input" style="width:100%;" value="${esc(reg?.observacion || "")}" placeholder="Opcional..." />
                        </td>
                        <td style="text-align:right;">
                          ${reg
                            ? `<button type="button" class="btn btn-sm btn-danger" title="Eliminar registro de este estudiante" onclick="eliminarAsistenciaIndividual('${reg.id}', '${esc(est.nombre_completo)}')">🗑️</button>`
                            : `<span style="color:#cbd5e1; font-size:0.78rem;">—</span>`}
                        </td>
                      </tr>`;
                  }).join("")
                : `<tr><td colspan="5" style="text-align:center; color:var(--muted);">No hay estudiantes en este curso.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.setEstadoAsist = function (estId, estadoTxt, code, btn) {
    const tr = document.querySelector(`tr[data-asist-est="${estId}"]`);
    if (!tr) return;
    tr.dataset.asistVal = estadoTxt;
    tr.querySelectorAll(".asist-btn").forEach(b => b.classList.remove("active-P", "active-A", "active-FI", "active-FJ"));
    btn.classList.add("active-" + code);
  };

  window.marcarTodosPresentes = function () {
    document.querySelectorAll("tr[data-asist-est]").forEach(tr => {
      tr.dataset.asistVal = "Presente";
      const btns = tr.querySelectorAll(".asist-btn");
      btns.forEach(b => b.classList.remove("active-P", "active-A", "active-FI", "active-FJ"));
      if (btns[0]) btns[0].classList.add("active-P");
    });
  };

  window.guardarAsistenciaDia = async function () {
    const rowsDom = [...document.querySelectorAll("tr[data-asist-est]")];
    if (!rowsDom.length) return;
    const btn = document.getElementById("btnGuardarAsist");
    if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }

    try {
      const payload = rowsDom.map(tr => {
        const estId = tr.dataset.asistEst;
        return {
          institucion_id: activeSchoolId,
          curso_id: selCursoId,
          materia_id: asistMateriaClave === "GENERAL" ? null : asistMateriaClave,
          clave_materia: asistMateriaClave,
          estudiante_id: estId,
          fecha: asistFechaSel,
          estado: tr.dataset.asistVal || "Presente",
          observacion: document.getElementById("as_obs_" + estId)?.value.trim() || "",
          docente_id: currentUser.id,
          updated_at: new Date().toISOString()
        };
      });

      const { error } = await db
        .from("asistencia")
        .upsert(payload, { onConflict: "curso_id,clave_materia,estudiante_id,fecha" });
      if (error) throw error;

      await renderAsistenciaRegistro();
      showToast(`✔ Asistencia del ${asistFechaSel} guardada`);
    } catch (err) {
      alert("Error al guardar asistencia: " + err.message);
      if (btn) { btn.disabled = false; btn.textContent = "💾 Guardar Asistencia"; }
    }
  };

  window.eliminarAsistenciaDia = async function (fechaObjetivo) {
    const fecha = fechaObjetivo || asistFechaSel;
    if (!confirm(`¿Seguro que deseas eliminar toda la asistencia registrada el ${fecha} para este curso/ámbito?`)) return;

    const { error } = await db
      .from("asistencia")
      .delete()
      .eq("curso_id", selCursoId)
      .eq("clave_materia", asistMateriaClave)
      .eq("fecha", fecha);

    if (error) { alert("No se pudo eliminar la asistencia: " + error.message); return; }

    if (asistVista === "resumen") await renderAsistenciaResumen();
    else await renderAsistenciaRegistro();
    showToast(`✔ Asistencia del ${fecha} eliminada`);
  };

  window.eliminarAsistenciaIndividual = async function (registroId, nombreEst) {
    if (!confirm(`¿Eliminar el registro de asistencia de "${nombreEst}" en la fecha ${asistFechaSel}?`)) return;
    const { error } = await db.from("asistencia").delete().eq("id", registroId);
    if (error) { alert("No se pudo eliminar el registro: " + error.message); return; }
    await renderAsistenciaRegistro();
    showToast(`✔ Registro de ${nombreEst} eliminado`);
  };

  window.irAFechaAsistencia = async function (fecha) {
    asistFechaSel = fecha;
    asistVista = "registro";
    await renderAsistenciaView();
  };

  async function renderAsistenciaResumen() {
    const estudiantes = getEstudiantesDeCurso(selCursoId);
    const { data } = await db
      .from("asistencia")
      .select("*")
      .eq("curso_id", selCursoId)
      .eq("clave_materia", asistMateriaClave)
      .order("fecha", { ascending: false });
    cacheAsistResumen = data || [];

    const fechasUnicas = [...new Set(cacheAsistResumen.map(r => r.fecha))].sort((a, b) => b.localeCompare(a));

    const fechasCardHtml = `
      <div class="card">
        <h3>Fechas Registradas (${fechasUnicas.length})</h3>
        ${fechasUnicas.length
          ? `<div class="fechas-chips">
              ${fechasUnicas.map(f => {
                const cnt = cacheAsistResumen.filter(r => r.fecha === f).length;
                return `
                  <div class="fecha-chip">
                    <strong>📅 ${esc(f)}</strong>
                    <span style="color:var(--muted); font-size:0.76rem;">(${cnt} reg.)</span>
                    <button type="button" class="btn btn-xs btn-gold" onclick="irAFechaAsistencia('${esc(f)}')" title="Abrir esta fecha">Editar</button>
                    <button type="button" class="btn btn-xs btn-danger" onclick="eliminarAsistenciaDia('${esc(f)}')" title="Eliminar asistencia de este día">🗑️</button>
                  </div>`;
              }).join("")}
            </div>`
          : `<p style="color:var(--muted); font-size:0.86rem;">Todavía no hay fechas registradas para este curso/ámbito.</p>`}
      </div>
    `;

    document.getElementById("asistenciaBody").innerHTML = `
      <div class="card">
        <div class="card-head-row">
          <h3>Resumen Acumulado de Asistencia (${fechasUnicas.length} día${fechasUnicas.length === 1 ? "" : "s"} registrado${fechasUnicas.length === 1 ? "" : "s"})</h3>
          <button type="button" class="btn btn-sm btn-gold" onclick="exportarAsistenciaExcel()">📊 Exportar Excel</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Estudiante</th>
                <th style="text-align:center;">Presentes</th>
                <th style="text-align:center;">Atrasos</th>
                <th style="text-align:center;">Faltas Inj.</th>
                <th style="text-align:center;">Faltas Just.</th>
                <th style="text-align:center;">% Asistencia</th>
              </tr>
            </thead>
            <tbody>
              ${estudiantes.length
                ? estudiantes.map((est, i) => {
                    const regs = cacheAsistResumen.filter(r => r.estudiante_id === est.id);
                    const p = regs.filter(r => r.estado === "Presente").length;
                    const a = regs.filter(r => r.estado === "Atraso").length;
                    const fi = regs.filter(r => r.estado === "Falta Injustificada").length;
                    const fj = regs.filter(r => r.estado === "Falta Justificada").length;
                    const total = regs.length;
                    const pct = total ? Math.round(((p + a) / total) * 100) : 100;
                    const cls = pct >= 90 ? "dar" : (pct >= 80 ? "paar" : "naar");
                    return `
                      <tr>
                        <td>${i + 1}</td>
                        <td><strong>${esc(est.nombre_completo)}</strong></td>
                        <td style="text-align:center;">${p}</td>
                        <td style="text-align:center;">${a}</td>
                        <td style="text-align:center; color:${fi > 0 ? "#b91c1c" : "inherit"}; font-weight:${fi > 0 ? "700" : "400"};">${fi}</td>
                        <td style="text-align:center;">${fj}</td>
                        <td style="text-align:center;"><span class="scale-badge ${cls}">${total ? pct + "%" : "—"}</span></td>
                      </tr>`;
                  }).join("")
                : `<tr><td colspan="7" style="text-align:center; color:var(--muted);">No hay estudiantes en este curso.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
      ${fechasCardHtml}
    `;
  }

  window.exportarAsistenciaExcel = function () {
    const curso = cacheCursos.find(c => c.id === selCursoId);
    const estudiantes = getEstudiantesDeCurso(selCursoId);
    const rows = estudiantes.map((est, i) => {
      const regs = cacheAsistResumen.filter(r => r.estudiante_id === est.id);
      const p = regs.filter(r => r.estado === "Presente").length;
      const a = regs.filter(r => r.estado === "Atraso").length;
      const fi = regs.filter(r => r.estado === "Falta Injustificada").length;
      const fj = regs.filter(r => r.estado === "Falta Justificada").length;
      const total = regs.length;
      return {
        "#": i + 1,
        "Estudiante": est.nombre_completo,
        "Cédula": est.cedula || "",
        "Presentes": p,
        "Atrasos": a,
        "Faltas Injustificadas": fi,
        "Faltas Justificadas": fj,
        "% Asistencia": total ? Math.round(((p + a) / total) * 100) + "%" : "—"
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Asistencia");
    XLSX.writeFile(wb, `Asistencia_${slugify(curso?.nombre || "curso")}_${slugify(curso?.paralelo || "")}.xlsx`);
  };

  // ==================== VISTA ESTUDIANTE: MIS NOTAS Y ASISTENCIA ====================
  let estBoletaCache = null;

  async function renderEstudianteNotas() {
    const periodos = getPeriodosCiclo();
    if (!periodos.includes(selPeriodo) && selPeriodo !== "FINAL") selPeriodo = periodos[0];

    const curso = cacheCursos.find(c => c.id === currentPerfil?.curso_id);
    if (!curso) {
      document.getElementById("notasBody").innerHTML = `<div class="empty-box">Tu cuenta aún no tiene un curso asignado. Comunícate con administración.</div>`;
      return;
    }

    const todasMats = cacheMaterias.filter(m => m.curso_id === curso.id && m.visible !== false);
    const idsMats = todasMats.map(m => m.id);
    const idsSet = new Set(idsMats);
    const principales = todasMats
      .filter(m => !m.materia_madre_id || !idsSet.has(m.materia_madre_id))
      .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));

    let insumos = [];
    let notas = [];
    if (idsMats.length) {
      let qIns = db.from("calif_insumos").select("*").in("materia_id", idsMats).order("created_at", { ascending: true });
      if (selPeriodo !== "FINAL") qIns = qIns.eq("periodo", selPeriodo);
      const rIns = await qIns;
      insumos = rIns.data || [];

      const insIds = insumos.map(i => i.id);
      if (insIds.length) {
        const rNts = await db.from("calif_notas").select("*").in("insumo_id", insIds).eq("estudiante_id", currentUser.id);
        notas = rNts.data || [];
      }
    }

    const filas = principales.map(m => {
      const res = calcularPromedioMateriaEstudiante(m.id, currentUser.id, insumos, notas, selPeriodo);
      const misIns = insumos.filter(i => i.materia_id === m.id);
      return { materia: m, res, misIns };
    });

    const promsAportan = filas.filter(f => f.materia.aporta_promedio !== false).map(f => f.res.promedio);
    const promGen = calcPromedioSimple(promsAportan);
    const escGen = getEscalaCualitativa(promGen);
    estBoletaCache = { curso, periodo: selPeriodo, filas, promGen, escGen };

    document.getElementById("notasBody").innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.8rem;">
          <div>
            <strong style="color:var(--navy);">${esc(curso.nombre)} "${esc(curso.paralelo)}"</strong>
            <span style="color:var(--muted); font-size:0.85rem;"> • ${esc(curso.jornada || "")}</span>
          </div>
          <div style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
            <select onchange="selPeriodo=this.value; renderVistaNotasActiva()" style="padding:0.48rem 0.75rem; border:1.5px solid var(--gold); border-radius:8px; font-weight:700; font-family:inherit;">
              ${periodos.map(p => `<option value="${esc(p)}" ${p === selPeriodo ? "selected" : ""}>${esc(p)}</option>`).join("")}
              <option value="FINAL" ${selPeriodo === "FINAL" ? "selected" : ""}>★ Promedio Final</option>
            </select>
            <button type="button" class="btn btn-sm btn-gold" onclick="imprimirBoletaEstudiante()">🖨️ Imprimir Boleta</button>
          </div>
        </div>
      </div>

      <div class="summary-strip">
        <div class="summary-tile gold"><small>Promedio General</small><strong>${fmtNota(promGen)}</strong></div>
        <div class="summary-tile ok"><small>Escala Cualitativa</small><strong>${escGen.code}</strong></div>
        <div class="summary-tile"><small>Materias Cursadas</small><strong>${principales.length}</strong></div>
        <div class="summary-tile"><small>Actividades Calificadas</small><strong>${notas.length}</strong></div>
      </div>

      <div class="card">
        <h3>Detalle de Calificaciones (${selPeriodo === "FINAL" ? "Promedio Final" : esc(selPeriodo)})</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Materia</th>
                <th>Detalle de Insumos / Submaterias</th>
                <th style="text-align:center; width:100px;">Promedio</th>
                <th style="text-align:center; width:90px;">Escala</th>
              </tr>
            </thead>
            <tbody>
              ${filas.length
                ? filas.map(f => {
                    const escObj = getEscalaCualitativa(f.res.promedio);
                    let detalleHtml = "";
                    if (f.res.esMadre) {
                      detalleHtml = f.res.detalles.map(d =>
                        `<span class="est-insumo-chip ${d.promedio !== null && d.promedio < 7 ? "low" : ""}">${esc(d.materia.nombre)} (${fmtPct(d.pct)}%): <strong>${fmtNota(d.promedio)}</strong></span>`
                      ).join("");
                    } else if (f.misIns.length) {
                      detalleHtml = f.misIns.map(ins => {
                        const nObj = notas.find(n => n.insumo_id === ins.id);
                        const val = nObj && nObj.nota !== null ? Number(nObj.nota) : null;
                        return `<span class="est-insumo-chip ${val !== null && val < 7 ? "low" : ""}">${esc(ins.nombre)}: <strong>${fmtNota(val)}</strong></span>`;
                      }).join("");
                    } else {
                      detalleHtml = `<span style="font-size:0.8rem; color:var(--muted);">Sin insumos registrados aún</span>`;
                    }
                    return `
                      <tr>
                        <td><strong>${esc(f.materia.nombre)}</strong></td>
                        <td>${detalleHtml}</td>
                        <td style="text-align:center;"><span class="avg-pill ${f.res.promedio !== null && f.res.promedio < 7 ? "low" : ""}">${fmtNota(f.res.promedio)}</span></td>
                        <td style="text-align:center;"><span class="scale-badge ${escObj.cls}">${escObj.code}</span></td>
                      </tr>`;
                  }).join("")
                : `<tr><td colspan="4" style="text-align:center; color:var(--muted);">No hay materias visibles en tu curso.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.imprimirBoletaEstudiante = function () {
    if (!estBoletaCache) return;
    const { curso, periodo, filas, promGen, escGen } = estBoletaCache;
    const col = cacheColegios.find(c => c.id === activeSchoolId);
    const anio = cacheAnios.find(a => a.id === activeYearId);

    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Boleta de Calificaciones</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; margin: 28px; }
        .head { display:flex; align-items:center; gap:14px; border-bottom:2px solid #6B1124; padding-bottom:10px; margin-bottom:16px; }
        .head img { width:64px; height:64px; object-fit:contain; }
        h2 { margin:0; color:#0B1930; font-size:18px; }
        p { margin:2px 0; font-size:12px; color:#444; }
        table { width:100%; border-collapse:collapse; font-size:12px; margin-top:12px; }
        th, td { border:1px solid #cbd5e1; padding:7px 8px; }
        th { background:#0B1930; color:#fff; text-align:left; }
      </style></head><body>
      <div class="head">
        ${col?.logo_url ? `<img src="${esc(col.logo_url)}" />` : ""}
        <div>
          <h2>${esc(col?.nombre || "Institución Educativa")}</h2>
          <p><strong>BOLETA DE CALIFICACIONES</strong> • ${esc(anio?.nombre || "")} • ${periodo === "FINAL" ? "Promedio Final" : esc(periodo)}</p>
          <p>Estudiante: <strong>${esc(currentPerfil?.nombre_completo || "")}</strong> • Cédula: ${esc(currentPerfil?.cedula || "—")}</p>
          <p>Curso: <strong>${esc(curso.nombre)} "${esc(curso.paralelo)}"</strong></p>
        </div>
      </div>
      <table>
        <thead><tr><th>Materia</th><th style="text-align:center;">Promedio</th><th style="text-align:center;">Escala</th></tr></thead>
        <tbody>
          ${filas.map(f => `
            <tr>
              <td>${esc(f.materia.nombre)}</td>
              <td style="text-align:center;"><strong>${fmtNota(f.res.promedio)}</strong></td>
              <td style="text-align:center;">${getEscalaCualitativa(f.res.promedio).code}</td>
            </tr>`).join("")}
          <tr style="background:#fbf5e2;">
            <td><strong>PROMEDIO GENERAL</strong></td>
            <td style="text-align:center;"><strong>${fmtNota(promGen)}</strong></td>
            <td style="text-align:center;"><strong>${escGen.code}</strong></td>
          </tr>
        </tbody>
      </table>
      <script>window.onload=function(){window.print();}</script>
      </body></html>
    `);
    win.document.close();
  };

  async function renderEstudianteAsistencia() {
    const { data } = await db
      .from("asistencia")
      .select("*")
      .eq("estudiante_id", currentUser.id)
      .order("fecha", { ascending: false });
    const regs = data || [];

    const p = regs.filter(r => r.estado === "Presente").length;
    const a = regs.filter(r => r.estado === "Atraso").length;
    const fi = regs.filter(r => r.estado === "Falta Injustificada").length;
    const fj = regs.filter(r => r.estado === "Falta Justificada").length;
    const pct = regs.length ? Math.round(((p + a) / regs.length) * 100) : 100;

    document.getElementById("notasBody").innerHTML = `
      <div class="summary-strip">
        <div class="summary-tile ok"><small>% Asistencia</small><strong>${regs.length ? pct + "%" : "—"}</strong></div>
        <div class="summary-tile"><small>Presentes / Atrasos</small><strong>${p} / ${a}</strong></div>
        <div class="summary-tile ${fi > 0 ? "err" : "ok"}"><small>Faltas Injustificadas</small><strong>${fi}</strong></div>
        <div class="summary-tile"><small>Faltas Justificadas</small><strong>${fj}</strong></div>
      </div>
      <div class="card">
        <h3>Historial de Asistencia</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Fecha</th><th>Ámbito / Materia</th><th>Estado</th><th>Observación</th></tr></thead>
            <tbody>
              ${regs.length
                ? regs.map(r => {
                    const mat = r.materia_id ? cacheMaterias.find(m => m.id === r.materia_id) : null;
                    const cls = r.estado === "Presente" ? "dar" : (r.estado === "Atraso" ? "paar" : (r.estado === "Falta Justificada" ? "aar" : "naar"));
                    return `
                      <tr>
                        <td><strong>${esc(r.fecha)}</strong></td>
                        <td>${esc(mat ? mat.nombre : "Asistencia General")}</td>
                        <td><span class="scale-badge ${cls}">${esc(r.estado)}</span></td>
                        <td>${esc(r.observacion || "—")}</td>
                      </tr>`;
                  }).join("")
                : `<tr><td colspan="4" style="text-align:center; color:var(--muted);">Aún no tienes registros de asistencia.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== ARRANQUE E INTEGRACIÓN ====================
  function bootstrapNotas() {
    injectNotasStyles();
    injectNotasDom();
    unlockNotasNavButton();

    if (typeof window.loadSchoolWorkspace === "function") {
      const origLoad = window.loadSchoolWorkspace;
      window.loadSchoolWorkspace = async function () {
        await origLoad.apply(this, arguments);
        selCursoId = "";
        selMateriaId = "";
        selPeriodo = "";
        if (document.getElementById("view-notas")?.classList.contains("active")) {
          await window.abrirNotasModulo();
        }
      };
    }

    if (typeof window.onYearChange === "function") {
      const origYear = window.onYearChange;
      window.onYearChange = async function () {
        await origYear.apply(this, arguments);
        selCursoId = "";
        selMateriaId = "";
        selPeriodo = "";
        if (document.getElementById("view-notas")?.classList.contains("active")) {
          await window.abrirNotasModulo();
        }
      };
    }
  }

  bootstrapNotas();
})();
