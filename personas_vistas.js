// =========================================================================
// SUBDIVISIONES DE PERSONAS - AMAUTA DIGITAL
// Separa Estudiantes, Docentes, Representantes y Administradores
// =========================================================================
(function () {
  let activeSubdivision = "estudiante";

  const SUBDIVISIONES = [
    { id: "estudiante", icono: "🎓", label: "Estudiantes", singular: "Estudiante", excelOk: true },
    { id: "docente", icono: "👨‍🏫", label: "Docentes", singular: "Docente", excelOk: true },
    { id: "representante", icono: "👪", label: "Representantes", singular: "Representante", excelOk: true },
    { id: "admin", icono: "🛡️", label: "Administradores", singular: "Administrador", excelOk: true }
  ];

  function injectStyles() {
    if (document.getElementById("personasSubStyles")) return;
    const style = document.createElement("style");
    style.id = "personasSubStyles";
    style.textContent = `
      .persona-role-tabs {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
        gap: 0.7rem;
        margin-bottom: 1.25rem;
      }
      .persona-role-tab {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.6rem;
        padding: 0.85rem 1rem;
        border-radius: 12px;
        border: 1.5px solid var(--border);
        background: var(--white);
        color: var(--navy);
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.18s ease;
        box-shadow: 0 3px 10px rgba(11, 25, 48, 0.04);
      }
      .persona-role-tab:hover {
        border-color: var(--burgundy);
        transform: translateY(-1px);
      }
      .persona-role-tab.active {
        background: linear-gradient(135deg, var(--navy) 0%, var(--burgundy) 100%);
        color: var(--white);
        border-color: var(--burgundy);
        box-shadow: 0 8px 18px rgba(107, 17, 36, 0.22);
      }
      .persona-role-count {
        font-size: 0.76rem;
        font-weight: 800;
        padding: 0.18rem 0.58rem;
        border-radius: 99px;
        background: var(--gold-soft);
        color: var(--navy);
        border: 1px solid var(--gold);
      }
      .persona-role-tab.active .persona-role-count {
        background: var(--gold);
        color: var(--navy);
      }
    `;
    document.head.appendChild(style);
  }

  function setupSubdivisionsDom() {
    const viewPersonas = document.getElementById("view-personas");
    if (!viewPersonas || document.getElementById("personaRoleTabs")) return;

    const pageHead = viewPersonas.querySelector(".page-head");
    const tabsBar = document.createElement("div");
    tabsBar.id = "personaRoleTabs";
    tabsBar.className = "persona-role-tabs";
    tabsBar.innerHTML = SUBDIVISIONES.map(s => `
      <button type="button" class="persona-role-tab ${s.id === activeSubdivision ? "active" : ""}" data-sub="${s.id}" onclick="seleccionarSubdivisionPersona('${s.id}')">
        <span>${s.icono} ${s.label}</span>
        <span class="persona-role-count" id="cnt_sub_${s.id}">0</span>
      </button>
    `).join("");

    if (pageHead) {
      pageHead.insertAdjacentElement("afterend", tabsBar);
    }

    // Ocultar el antiguo select de filtro de roles (ahora se controla con las pestañas)
    const oldRolFilter = document.getElementById("filterPersonaRol");
    if (oldRolFilter) {
      oldRolFilter.style.display = "none";

      // Agregar filtro por curso (visible solo en la subdivisión de Estudiantes)
      const cursoFilter = document.createElement("select");
      cursoFilter.id = "filterPersonaCurso";
      cursoFilter.style.cssText = "padding:0.45rem 0.7rem; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.85rem; font-family:inherit;";
      cursoFilter.onchange = () => window.renderPersonasTable();
      cursoFilter.innerHTML = `<option value="TODOS">Todos los cursos</option>`;
      oldRolFilter.insertAdjacentElement("afterend", cursoFilter);
    }

    // Asegurar opción 'admin' en el selector de rol por defecto del Excel
    const excelRol = document.getElementById("excel_rol_default");
    if (excelRol && ![...excelRol.options].some(o => o.value === "admin")) {
      const opt = document.createElement("option");
      opt.value = "admin";
      opt.textContent = "Administrador";
      excelRol.appendChild(opt);
    }

    // Al limpiar el formulario tras crear una persona, mantener seleccionado el rol de la subdivisión activa
    const formNueva = document.getElementById("formNuevaPersona");
    if (formNueva) {
      formNueva.addEventListener("reset", () => {
        setTimeout(() => sincronizarFormulariosConSubdivision(), 0);
      });
    }
  }

  function sincronizarFormulariosConSubdivision() {
    const info = SUBDIVISIONES.find(s => s.id === activeSubdivision) || SUBDIVISIONES[0];
    const esEst = activeSubdivision === "estudiante";

    // Sincronizar formulario de creación individual
    const perRol = document.getElementById("per_rol");
    if (perRol) {
      perRol.value = activeSubdivision;
      if (typeof toggleCursoField === "function") toggleCursoField();
    }
    const indTitle = document.querySelector("#ptab-individual h3");
    if (indTitle) {
      indTitle.textContent = `Registrar ${info.singular} y Crear Usuario Automáticamente`;
    }

    // Sincronizar formulario de carga masiva Excel
    const excelRol = document.getElementById("excel_rol_default");
    if (excelRol) excelRol.value = activeSubdivision;
    const excelCursoGroup = document.getElementById("excel_curso_default")?.closest(".form-group");
    if (excelCursoGroup) excelCursoGroup.style.display = esEst ? "block" : "none";
    const excelTitle = document.querySelector("#ptab-excel .card-head-row h3");
    if (excelTitle) {
      excelTitle.textContent = `Carga Masiva de ${info.label} desde Excel`;
    }

    // Actualizar título del directorio y filtro de curso
    const dirCard = document.getElementById("tbodyUsuarios")?.closest(".card");
    const dirTitle = dirCard?.querySelector(".card-head-row h3");
    if (dirTitle) {
      dirTitle.textContent = `Directorio de ${info.label}`;
    }

    const cursoFilter = document.getElementById("filterPersonaCurso");
    if (cursoFilter) {
      cursoFilter.style.display = esEst ? "inline-block" : "none";
    }

    // Mostrar u ocultar columna "Curso (Estudiantes)" según la subdivisión
    const ths = dirCard ? [...dirCard.querySelectorAll("thead th")] : [];
    const thCurso = ths.find(th => th.textContent.includes("Curso"));
    if (thCurso) {
      thCurso.style.display = esEst ? "" : "none";
    }
  }

  function matchesSubdivision(user, subId) {
    if (subId === "admin") {
      return user.rol === "admin" || user.rol === "superadmin";
    }
    return user.rol === subId;
  }

  function actualizarContadores(baseList) {
    SUBDIVISIONES.forEach(s => {
      const count = baseList.filter(u => matchesSubdivision(u, s.id)).length;
      const el = document.getElementById("cnt_sub_" + s.id);
      if (el) el.textContent = count;
    });
  }

  function syncCursoFilterOptions() {
    const sel = document.getElementById("filterPersonaCurso");
    if (!sel) return;
    const prev = sel.value || "TODOS";
    sel.innerHTML =
      `<option value="TODOS">Todos los cursos</option>` +
      `<option value="SIN_CURSO">Sin curso asignado</option>` +
      cacheCursos.map(c =>
        `<option value="${c.id}">${esc(c.nombre)} "${esc(c.paralelo)}"</option>`
      ).join("");
    if ([...sel.options].some(o => o.value === prev)) {
      sel.value = prev;
    }
  }

  window.seleccionarSubdivisionPersona = function (subId) {
    activeSubdivision = subId;
    document.querySelectorAll(".persona-role-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.sub === subId);
    });
    sincronizarFormulariosConSubdivision();
    window.renderPersonasTable();
  };

  window.renderPersonasTable = function () {
    const q = normalizeText(document.getElementById("searchPersona")?.value || "");
    const esEst = activeSubdivision === "estudiante";
    const info = SUBDIVISIONES.find(s => s.id === activeSubdivision) || SUBDIVISIONES[0];

    const baseList = isSuperAdmin ? cacheTodosPerfiles : cachePerfilesColegio;
    actualizarContadores(baseList);
    syncCursoFilterOptions();
    sincronizarFormulariosConSubdivision();

    const cursoFilter = esEst ? (document.getElementById("filterPersonaCurso")?.value || "TODOS") : "TODOS";

    const listToShow = baseList.filter(u => {
      if (!matchesSubdivision(u, activeSubdivision)) return false;
      if (esEst && cursoFilter !== "TODOS") {
        if (cursoFilter === "SIN_CURSO" && u.curso_id) return false;
        if (cursoFilter !== "SIN_CURSO" && u.curso_id !== cursoFilter) return false;
      }
      if (!q) return true;
      return normalizeText(u.nombre_completo).includes(q)
        || normalizeText(u.cedula).includes(q)
        || normalizeText(u.correo).includes(q);
    });

    const cursoOpts = (selectedId) =>
      `<option value="">-- Sin curso --</option>` +
      cacheCursos.map(c => `<option value="${c.id}" ${selectedId === c.id ? "selected" : ""}>${esc(c.nombre)} "${esc(c.paralelo)}"</option>`).join("");

    const colSpan = (isSuperAdmin ? 6 : 5) + (esEst ? 1 : 0);

    document.getElementById("tbodyUsuarios").innerHTML = listToShow.length
      ? listToShow.map(u => `
        <tr>
          <td>
            <input type="text" id="u_nom_${u.id}" value="${esc(u.nombre_completo)}" style="padding:0.4rem; border:1px solid #cbd5e1; border-radius:6px; width:100%; min-width:160px;" />
          </td>
          <td>
            <input type="text" id="u_ced_${u.id}" value="${esc(u.cedula)}" placeholder="Cédula/Pasaporte" style="padding:0.4rem; border:1px solid #cbd5e1; border-radius:6px; width:125px;" /><br>
            <small style="color:var(--muted);">${esc(u.tipo_documento || "Cédula")}</small>
          </td>
          <td>
            <div style="font-size:0.82rem; font-weight:600;">${esc(u.correo)}</div>
            <input type="text" id="u_tel_${u.id}" value="${esc(u.telefono || "")}" placeholder="Teléfono" style="padding:0.32rem; border:1px solid #cbd5e1; border-radius:6px; width:125px; margin-top:0.25rem; font-size:0.8rem;" />
          </td>
          ${isSuperAdmin ? `
            <td>
              <select id="u_col_${u.id}" style="padding:0.4rem; border:1px solid #cbd5e1; border-radius:6px; max-width:155px;">
                ${cacheColegios.map(c => `<option value="${c.id}" ${u.institucion_id === c.id ? "selected" : ""}>${esc(c.nombre)}</option>`).join("")}
              </select>
            </td>` : ""}
          <td>
            <select id="u_rol_${u.id}" style="padding:0.4rem; border:1px solid #cbd5e1; border-radius:6px;">
              ${isSuperAdmin ? `<option value="superadmin" ${u.rol === "superadmin" ? "selected" : ""}>Super Admin</option>` : ""}
              <option value="admin" ${u.rol === "admin" ? "selected" : ""}>Administrador</option>
              <option value="docente" ${u.rol === "docente" ? "selected" : ""}>Docente</option>
              <option value="estudiante" ${u.rol === "estudiante" ? "selected" : ""}>Estudiante</option>
              <option value="representante" ${u.rol === "representante" ? "selected" : ""}>Representante</option>
            </select>
          </td>
          <td style="display:${esEst ? "" : "none"};">
            <select id="u_cur_${u.id}" style="padding:0.4rem; border:1px solid #cbd5e1; border-radius:6px; max-width:165px;">
              ${cursoOpts(u.curso_id)}
            </select>
          </td>
          <td>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              <button class="btn btn-sm btn-primary" onclick="guardarUsuario('${u.id}')">Guardar</button>
              <button class="btn btn-sm btn-gold" title="Restablecer contraseña a su Cédula o Pasaporte" onclick="resetearClave('${u.id}')">🔑 Clave</button>
              ${u.id !== currentUser?.id
                ? `<button class="btn btn-sm btn-danger" title="Eliminar persona y su cuenta de acceso" onclick="eliminarPersona('${u.id}')">Eliminar</button>`
                : ""}
            </div>
          </td>
        </tr>
      `).join("")
      : `<tr><td colspan="${colSpan}" style="text-align:center; color:var(--muted); padding:1.4rem;">No hay ${info.label.toLowerCase()} registrados con este filtro.</td></tr>`;
  };

  injectStyles();
  setupSubdivisionsDom();
  sincronizarFormulariosConSubdivision();
  if (typeof cacheTodosPerfiles !== "undefined" && cacheTodosPerfiles.length) {
    window.renderPersonasTable();
  }
})();
