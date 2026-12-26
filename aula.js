// =========================================================================
// FASE 2: AULA VIRTUAL - AMAUTA DIGITAL
// Cuaderno de Trabajo / Leccionario, Tareas con Evidencias, Biblioteca y Participantes
// =========================================================================
(function () {
  let aulaMateriaId = null;
  let aulaTabActiva = "clases";
  let aulaClases = [];
  let aulaTareas = [];
  let aulaEntregas = [];
  let aulaBiblioteca = [];
  let aulaConteos = { clases: {}, tareas: {}, bib: {} };
  let editingClaseId = null;
  let editingTareaId = null;
  let reviewTareaId = null;
  let submitTareaId = null;
  let aulaRoleApplied = false;

  function injectAulaStyles() {
    if (document.getElementById("aulaVirtualStyles")) return;
    const style = document.createElement("style");
    style.id = "aulaVirtualStyles";
    style.textContent = `
      .aula-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
        gap: 1.2rem;
      }
      .aula-card {
        background: var(--white);
        border: 1px solid var(--border);
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 4px 14px rgba(11, 25, 48, 0.05);
        display: flex;
        flex-direction: column;
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }
      .aula-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 24px rgba(11, 25, 48, 0.1);
      }
      .aula-card-bar { height: 7px; width: 100%; background: var(--burgundy); }
      .aula-card-body { padding: 1.2rem; flex: 1; display: flex; flex-direction: column; gap: 0.55rem; }
      .aula-card-area {
        font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.5px; color: var(--muted);
        display: flex; align-items: center; justify-content: space-between; gap: 0.4rem;
      }
      .aula-card-title { font-family: 'Montserrat', sans-serif; font-size: 1.08rem; font-weight: 800; color: var(--navy); line-height: 1.25; }
      .aula-card-meta { font-size: 0.82rem; color: var(--muted); line-height: 1.45; }
      .aula-card-meta strong { color: var(--navy); }
      .aula-card-counts {
        display: flex; gap: 0.45rem; flex-wrap: wrap; margin-top: 0.35rem;
      }
      .aula-count-pill {
        font-size: 0.73rem; font-weight: 700; padding: 0.18rem 0.55rem;
        border-radius: 99px; background: #f1f5f9; color: var(--navy);
      }
      .aula-card-foot {
        padding: 0.85rem 1.2rem; border-top: 1px solid var(--border);
        background: #f8fafc;
      }

      .aula-hero {
        background: linear-gradient(135deg, var(--navy) 0%, var(--burgundy) 100%);
        color: var(--white);
        border-radius: 16px;
        padding: 1.45rem 1.6rem;
        margin-bottom: 1.25rem;
        display: flex; justify-content: space-between; align-items: center;
        flex-wrap: wrap; gap: 1rem;
      }
      .aula-hero h2 { font-size: 1.4rem; margin-bottom: 0.25rem; color: var(--white); }
      .aula-hero p { font-size: 0.88rem; color: #e2e8f0; }

      .aula-tabs {
        display: flex; gap: 0.55rem; flex-wrap: wrap;
        margin-bottom: 1.3rem;
      }
      .aula-tab-btn {
        padding: 0.68rem 1.1rem; border-radius: 10px;
        border: 1.5px solid var(--border); background: var(--white);
        color: var(--navy); font-weight: 700; font-size: 0.86rem;
        cursor: pointer; font-family: inherit; transition: 0.18s;
      }
      .aula-tab-btn:hover { border-color: var(--burgundy); }
      .aula-tab-btn.active {
        background: var(--burgundy); color: var(--white); border-color: var(--burgundy);
      }

      .aula-item-card {
        background: var(--white); border: 1px solid var(--border);
        border-left: 4px solid var(--gold); border-radius: 12px;
        padding: 1.15rem 1.25rem; margin-bottom: 0.95rem;
        box-shadow: 0 3px 10px rgba(11, 25, 48, 0.04);
      }
      .aula-item-card.tarea { border-left-color: var(--burgundy); }
      .aula-item-card.bib { border-left-color: var(--navy); }
      .aula-item-top {
        display: flex; justify-content: space-between; align-items: flex-start;
        flex-wrap: wrap; gap: 0.7rem; margin-bottom: 0.55rem;
      }
      .aula-item-title { font-family: 'Montserrat', sans-serif; font-size: 1rem; font-weight: 700; color: var(--navy); }
      .aula-item-sub { font-size: 0.78rem; color: var(--muted); font-weight: 600; margin-top: 0.15rem; }
      .aula-item-text {
        font-size: 0.9rem; color: var(--text); line-height: 1.6;
        white-space: pre-wrap; margin: 0.55rem 0 0.85rem;
      }
      .aula-links-row { display: flex; gap: 0.55rem; flex-wrap: wrap; align-items: center; }

      .aula-textarea {
        width: 100%; padding: 0.7rem 0.85rem; border: 1.5px solid #cbd5e1;
        border-radius: 8px; font-size: 0.9rem; font-family: inherit;
        min-height: 92px; resize: vertical;
      }
      .aula-textarea:focus { outline: none; border-color: var(--burgundy); }

      .status-pill {
        display: inline-block; padding: 0.22rem 0.62rem; border-radius: 99px;
        font-size: 0.74rem; font-weight: 800;
      }
      .status-pill.ok { background: #dcfce7; color: #15803d; }
      .status-pill.info { background: #dbeafe; color: #1d4ed8; }
      .status-pill.warn { background: #fef3c7; color: #b45309; }
      .status-pill.err { background: #fee2e2; color: #b91c1c; }

      .feedback-box {
        background: #f0fdf4; border: 1px solid #bbf7d0;
        border-radius: 10px; padding: 0.75rem 0.95rem;
        margin-top: 0.75rem; font-size: 0.86rem;
      }
      .feedback-box strong { color: #15803d; }

      .modal-box.wide { max-width: 860px; }
      .empty-box {
        text-align: center; padding: 2.2rem 1rem;
        color: var(--muted); background: var(--white);
        border: 1px dashed #cbd5e1; border-radius: 12px;
      }
    `;
    document.head.appendChild(style);
  }

  function injectAulaDom() {
    if (document.getElementById("view-aula")) return;
    const mainContent = document.querySelector("main.content");
    if (!mainContent) return;

    const section = document.createElement("section");
    section.id = "view-aula";
    section.className = "view";
    section.innerHTML = `
      <div id="aulaListContainer">
        <div class="page-head">
          <h1>Aula Virtual</h1>
          <p id="aulaSubtitle">Selecciona una materia para ingresar al cuaderno de trabajo, leccionario, tareas y biblioteca.</p>
        </div>

        <div class="card" id="aulaFilterBar" style="padding:1rem 1.25rem;">
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:center; justify-content:space-between;">
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap; align-items:center;">
              <select id="aulaFilterCurso" onchange="renderAulaGrid()" style="padding:0.5rem 0.8rem; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.86rem; font-family:inherit; min-width:210px;">
                <option value="TODOS">Todos los cursos</option>
              </select>
              <input type="text" id="aulaSearchMateria" placeholder="Buscar materia..." oninput="renderAulaGrid()" style="padding:0.5rem 0.85rem; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.86rem; width:220px;" />
            </div>
            <button type="button" class="btn btn-sm btn-gold" onclick="recargarAulaVirtual()">🔄 Actualizar</button>
          </div>
        </div>

        <div id="aulaCardsGrid" class="aula-grid"></div>
      </div>

      <div id="aulaRoomContainer" style="display:none;">
        <div class="breadcrumb-bar">
          <div class="breadcrumb-left">
            <div class="breadcrumb-trail">
              <button type="button" onclick="salirDeAulaMateria()">← Volver a Mis Aulas</button> /
              <strong id="aulaRoomCrumb">Materia</strong>
            </div>
          </div>
          <button type="button" class="btn btn-navy btn-sm" onclick="salirDeAulaMateria()">← Todas las Materias</button>
        </div>

        <div class="aula-hero">
          <div>
            <h2 id="aulaRoomTitle">Materia</h2>
            <p id="aulaRoomMeta">Curso • Docente</p>
          </div>
          <div id="aulaRoomBadges" style="display:flex; gap:0.45rem; flex-wrap:wrap;"></div>
        </div>

        <div class="aula-tabs">
          <button type="button" class="aula-tab-btn active" data-atab="clases" onclick="cambiarTabAula('clases')">📘 Leccionario y Cuaderno</button>
          <button type="button" class="aula-tab-btn" data-atab="tareas" onclick="cambiarTabAula('tareas')">📝 Tareas y Evidencias</button>
          <button type="button" class="aula-tab-btn" data-atab="biblioteca" onclick="cambiarTabAula('biblioteca')">📚 Biblioteca</button>
          <button type="button" class="aula-tab-btn" data-atab="participantes" onclick="cambiarTabAula('participantes')">👥 Participantes</button>
        </div>

        <div id="aulaTabContent"></div>
      </div>
    `;
    mainContent.appendChild(section);

    // Modales de Entregas (Estudiante) y Revisión/Calificación (Docente)
    const modalsWrap = document.createElement("div");
    modalsWrap.innerHTML = `
      <div id="modalEntregarTarea" class="modal-backdrop" onclick="if(event.target===this) cerrarModalEntrega()">
        <div class="modal-box">
          <div class="modal-head">
            <h3 id="modalEntregaTitle">Entregar Tarea</h3>
            <button type="button" class="modal-close" onclick="cerrarModalEntrega()">✕</button>
          </div>
          <form id="formEntregarTarea">
            <div class="modal-body">
              <p class="modal-sub" id="modalEntregaInfo"></p>
              <div class="form-group">
                <label>Respuesta o comentario para tu docente</label>
                <textarea id="ent_comentario" class="aula-textarea" placeholder="Escribe tus notas o respuesta aquí..."></textarea>
              </div>
              <div class="form-group">
                <label>Subir archivo de evidencia (foto del cuaderno, PDF, Word, Excel • máx. 10 MB)</label>
                <input type="file" id="ent_archivo" />
                <div id="ent_archivo_actual" style="font-size:0.78rem; color:var(--teal); margin-top:0.35rem;"></div>
              </div>
              <div class="form-group">
                <label>Enlace adicional (Google Drive, Canva, video, etc. - opcional)</label>
                <input type="text" id="ent_enlace" placeholder="https://..." />
              </div>
            </div>
            <div class="modal-foot">
              <button type="button" class="btn btn-navy btn-sm" onclick="cerrarModalEntrega()">Cancelar</button>
              <button type="submit" id="btnEnviarEntrega" class="btn btn-primary btn-sm">📤 Enviar Evidencia</button>
            </div>
          </form>
        </div>
      </div>

      <div id="modalRevisarEntregas" class="modal-backdrop" onclick="if(event.target===this) cerrarModalRevision()">
        <div class="modal-box wide">
          <div class="modal-head">
            <h3 id="modalRevTitle">Entregas de Estudiantes</h3>
            <button type="button" class="modal-close" onclick="cerrarModalRevision()">✕</button>
          </div>
          <div class="modal-body">
            <p class="modal-sub" id="modalRevSub"></p>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Estudiante</th>
                    <th>Estado</th>
                    <th>Evidencia Enviada</th>
                    <th style="width:105px;">Nota</th>
                    <th style="min-width:190px;">Retroalimentación</th>
                    <th style="width:92px;">Guardar</th>
                  </tr>
                </thead>
                <tbody id="tbodyRevisionEntregas"></tbody>
              </table>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-navy btn-sm" onclick="cerrarModalRevision()">Cerrar</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalsWrap);

    document.getElementById("formEntregarTarea").addEventListener("submit", guardarEntregaEstudiante);
  }

  function unlockAulaNavButton() {
    const btns = [...document.querySelectorAll(".nav-item")];
    const aulaBtn = btns.find(b => b.textContent.includes("Aula Virtual"));
    if (!aulaBtn) return;

    aulaBtn.disabled = false;
    aulaBtn.classList.remove("locked");
    aulaBtn.innerHTML = "💻 Aula Virtual y Tareas";
    aulaBtn.setAttribute("onclick", "abrirAulaVirtual(this)");

    // Moverlo al bloque principal de Gestión justo después de Inicio o al final del bloque activo
    const personasBtn = btns.find(b => b.textContent.includes("Personas"));
    if (personasBtn && personasBtn.parentElement) {
      personasBtn.insertAdjacentElement("afterend", aulaBtn);
    }
  }

  function esAdminOSuper() {
    return currentPerfil && (currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin");
  }

  function puedeGestionarMateria(materia) {
    if (!currentPerfil || !materia) return false;
    if (currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin") return true;
    if (currentPerfil.rol === "docente" && materia.docente_id === currentUser?.id) return true;
    return false;
  }

  function aplicarMenuPorRol() {
    if (!currentPerfil || aulaRoleApplied) return;
    aulaRoleApplied = true;

    const rol = currentPerfil.rol;
    if (rol === "superadmin" || rol === "admin") return;

    // Ocultar secciones administrativas para Docente, Estudiante y Representante
    const viewsAdmin = ["institucion", "anios", "estructura", "materias", "cursos", "personas", "colegios"];
    document.querySelectorAll(".nav-item").forEach(btn => {
      const oc = btn.getAttribute("onclick") || "";
      if (viewsAdmin.some(v => oc.includes(`'${v}'`))) {
        btn.style.display = "none";
      }
    });

    // Ocultar caja de enlace administrativo y botones rápidos de configuración en Inicio
    const linkBox = document.querySelector("#view-inicio .link-box");
    if (linkBox) linkBox.style.display = "none";

    const quickCard = document.querySelector("#view-inicio .card");
    if (quickCard) {
      quickCard.innerHTML = `
        <h3>Acceso Directo</h3>
        <p style="color:var(--muted); font-size:0.9rem; margin-bottom:1rem;">
          ${rol === "docente"
            ? "Ingresa a tus materias asignadas para publicar clases, tareas con evidencias y materiales de biblioteca."
            : "Ingresa a tu Aula Virtual para revisar clases, descargar material y subir tus tareas."}
        </p>
        <button class="btn btn-primary" onclick="abrirAulaVirtual()">💻 Entrar a mi Aula Virtual</button>
      `;
    }

    // Si es estudiante o docente, llevarlo directo al Aula Virtual al iniciar sesión
    if (rol === "estudiante" || rol === "docente") {
      abrirAulaVirtual();
    }
  }

  function cleanUrl(u) {
    const val = String(u || "").trim();
    if (!val) return "";
    if (/^https?:\/\//i.test(val)) return val;
    return "https://" + val;
  }

  function formatFecha(iso) {
    if (!iso) return "Sin fecha límite";
    try {
      const d = new Date(iso);
      return d.toLocaleString("es-EC", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch { return iso; }
  }

  function formatSoloFecha(dateStr) {
    if (!dateStr) return "";
    try {
      const parts = String(dateStr).split("-");
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString("es-EC", { day: "2-digit", month: "short", year: "numeric" });
      }
      return dateStr;
    } catch { return dateStr; }
  }

  function toDatetimeLocalValue(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function subirArchivoAula(file, carpeta) {
    if (!file) return { url: "", nombre: "" };
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("El archivo supera el límite de 10 MB.");
    }
    const cleanName = file.name
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "_");
    const path = `${activeSchoolId}/${carpeta}/${Date.now()}_${cleanName}`;

    const { error } = await db.storage.from("aula_archivos").upload(path, file, { upsert: true });
    if (error) throw new Error("Error al subir archivo (verifica que ejecutaste el Bloque 2 de SQL): " + error.message);

    const { data } = db.storage.from("aula_archivos").getPublicUrl(path);
    return { url: data?.publicUrl || "", nombre: file.name };
  }

  function getMateriasVisiblesEnAula() {
    if (!currentPerfil) return [];
    const rol = currentPerfil.rol;
    if (rol === "superadmin" || rol === "admin") {
      return cacheMaterias;
    }
    if (rol === "docente") {
      return cacheMaterias.filter(m => m.docente_id === currentUser?.id);
    }
    if (rol === "estudiante") {
      if (!currentPerfil.curso_id) return [];
      return cacheMaterias.filter(m => m.curso_id === currentPerfil.curso_id && m.visible !== false);
    }
    return cacheMaterias.filter(m => m.visible !== false);
  }

  async function cargarConteosAula(materias) {
    aulaConteos = { clases: {}, tareas: {}, bib: {} };
    const ids = materias.map(m => m.id);
    if (!ids.length) return;

    const [rClases, rTareas, rBib] = await Promise.all([
      db.from("aula_clases").select("materia_id").in("materia_id", ids),
      db.from("aula_tareas").select("materia_id").in("materia_id", ids),
      db.from("aula_biblioteca").select("materia_id").in("materia_id", ids)
    ]);

    (rClases.data || []).forEach(x => { aulaConteos.clases[x.materia_id] = (aulaConteos.clases[x.materia_id] || 0) + 1; });
    (rTareas.data || []).forEach(x => { aulaConteos.tareas[x.materia_id] = (aulaConteos.tareas[x.materia_id] || 0) + 1; });
    (rBib.data || []).forEach(x => { aulaConteos.bib[x.materia_id] = (aulaConteos.bib[x.materia_id] || 0) + 1; });
  }

  window.abrirAulaVirtual = async function (btn) {
    const targetBtn = btn || [...document.querySelectorAll(".nav-item")].find(b => b.textContent.includes("Aula Virtual"));
    showView("aula", targetBtn);
    aulaMateriaId = null;
    document.getElementById("aulaListContainer").style.display = "block";
    document.getElementById("aulaRoomContainer").style.display = "none";
    await window.recargarAulaVirtual();
  };

  window.recargarAulaVirtual = async function () {
    const materias = getMateriasVisiblesEnAula();
    syncAulaCursoFilter(materias);
    await cargarConteosAula(materias);
    window.renderAulaGrid();
    if (aulaMateriaId) {
      await cargarContenidoMateriaAula(aulaMateriaId);
    }
  };

  function syncAulaCursoFilter(materias) {
    const sel = document.getElementById("aulaFilterCurso");
    const filterBar = document.getElementById("aulaFilterBar");
    if (!sel) return;

    if (currentPerfil?.rol === "estudiante") {
      if (filterBar) filterBar.style.display = "none";
      const cur = cacheCursos.find(c => c.id === currentPerfil.curso_id);
      const sub = document.getElementById("aulaSubtitle");
      if (sub) {
        sub.textContent = cur
          ? `Curso matriculado: ${cur.nombre} "${cur.paralelo}" • Selecciona una materia para ver clases, tareas y recursos.`
          : "Aún no tienes un curso asignado. Comunícate con la administración de tu institución.";
      }
      return;
    }

    if (filterBar) filterBar.style.display = "block";
    const prev = sel.value;
    const cursoIds = [...new Set(materias.map(m => m.curso_id))];
    const cursosDisp = cacheCursos.filter(c => cursoIds.includes(c.id));
    sel.innerHTML = `<option value="TODOS">Todos los cursos (${cursosDisp.length})</option>` +
      cursosDisp.map(c => `<option value="${c.id}" ${c.id === prev ? "selected" : ""}>${esc(c.nombre)} "${esc(c.paralelo)}" • ${esc(c.periodo_academico || "Año Completo")}</option>`).join("");
  }

  window.renderAulaGrid = function () {
    const grid = document.getElementById("aulaCardsGrid");
    if (!grid) return;

    const cursoFiltro = document.getElementById("aulaFilterCurso")?.value || "TODOS";
    const q = normalizeText(document.getElementById("aulaSearchMateria")?.value || "");
    const todasVisibles = getMateriasVisiblesEnAula();

    const filtradas = todasVisibles.filter(m => {
      if (currentPerfil?.rol !== "estudiante" && cursoFiltro !== "TODOS" && m.curso_id !== cursoFiltro) return false;
      if (!q) return true;
      const cur = cacheCursos.find(c => c.id === m.curso_id);
      return normalizeText(m.nombre).includes(q) || normalizeText(cur?.nombre || "").includes(q);
    });

    if (!filtradas.length) {
      let msg = "No hay materias disponibles en este ciclo lectivo.";
      if (currentPerfil?.rol === "estudiante" && !currentPerfil.curso_id) {
        msg = "Tu perfil aún no está matriculado en un curso. Solicita a administración asignarte un curso.";
      } else if (currentPerfil?.rol === "docente") {
        msg = "Aún no tienes materias asignadas como docente en el ciclo seleccionado.";
      }
      grid.innerHTML = `<div class="empty-box" style="grid-column:1 / -1;"><strong>${esc(msg)}</strong></div>`;
      return;
    }

    grid.innerHTML = filtradas.map(m => {
      const area = cacheAreas.find(a => a.id === m.area_id);
      const curso = cacheCursos.find(c => c.id === m.curso_id);
      const docente = cacheTodosPerfiles.find(p => p.id === m.docente_id);
      const madre = m.materia_madre_id ? cacheMaterias.find(x => x.id === m.materia_madre_id) : null;
      const tieneHijas = cacheMaterias.some(x => x.materia_madre_id === m.id);
      const color = area?.color || "#6B1124";

      const nClases = aulaConteos.clases[m.id] || 0;
      const nTareas = aulaConteos.tareas[m.id] || 0;
      const nBib = aulaConteos.bib[m.id] || 0;

      const relTag = madre
        ? `<span class="badge-period p1" style="font-size:0.68rem;">${fmtPct(m.porcentaje_promedio)}% de ${esc(madre.nombre)}</span>`
        : (tieneHijas ? `<span class="tag-madre">Madre</span>` : "");

      return `
        <div class="aula-card">
          <div class="aula-card-bar" style="background:${esc(color)};"></div>
          <div class="aula-card-body">
            <div class="aula-card-area">
              <span>${esc(area?.nombre || "Materia")}</span>
              ${relTag}
            </div>
            <div class="aula-card-title">${esc(m.nombre)}</div>
            <div class="aula-card-meta">
              <div>🏫 <strong>${esc(curso?.nombre || "Curso")} "${esc(curso?.paralelo || "")}"</strong></div>
              <div>👨‍🏫 ${esc(docente?.nombre_completo || "Docente sin asignar")}</div>
            </div>
            <div class="aula-card-counts">
              <span class="aula-count-pill">📘 ${nClases} clases</span>
              <span class="aula-count-pill">📝 ${nTareas} tareas</span>
              <span class="aula-count-pill">📚 ${nBib} recursos</span>
            </div>
          </div>
          <div class="aula-card-foot">
            <button type="button" class="btn btn-primary" style="width:100%;" onclick="entrarAulaMateria('${m.id}')">Entrar al Aula Virtual →</button>
          </div>
        </div>
      `;
    }).join("");
  };

  window.entrarAulaMateria = async function (materiaId) {
    const m = cacheMaterias.find(x => x.id === materiaId);
    if (!m) return;
    aulaMateriaId = m.id;
    aulaTabActiva = "clases";
    editingClaseId = null;
    editingTareaId = null;

    const curso = cacheCursos.find(c => c.id === m.curso_id);
    const docente = cacheTodosPerfiles.find(p => p.id === m.docente_id);
    const area = cacheAreas.find(a => a.id === m.area_id);

    document.getElementById("aulaRoomCrumb").textContent = `${curso?.nombre || ""} "${curso?.paralelo || ""}" • ${m.nombre}`;
    document.getElementById("aulaRoomTitle").textContent = m.nombre;
    document.getElementById("aulaRoomMeta").textContent =
      `${curso?.nombre || ""} "${curso?.paralelo || ""}" (${curso?.jornada || ""}) • Docente: ${docente?.nombre_completo || "Sin asignar"}`;

    document.getElementById("aulaRoomBadges").innerHTML = `
      ${area ? `<span class="badge-period" style="background:rgba(255,255,255,0.16); color:#fff; border-color:rgba(255,255,255,0.35);">${esc(area.nombre)}</span>` : ""}
      <span class="badge-period" style="background:var(--gold); color:var(--navy); border-color:var(--gold);">${m.horas_semanales || 4} h/semana</span>
    `;

    document.getElementById("aulaListContainer").style.display = "none";
    document.getElementById("aulaRoomContainer").style.display = "block";

    await cargarContenidoMateriaAula(m.id);
    window.cambiarTabAula("clases");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.salirDeAulaMateria = async function () {
    aulaMateriaId = null;
    document.getElementById("aulaRoomContainer").style.display = "none";
    document.getElementById("aulaListContainer").style.display = "block";
    await window.recargarAulaVirtual();
  };

  async function cargarContenidoMateriaAula(materiaId) {
    const [rClases, rTareas, rBib] = await Promise.all([
      db.from("aula_clases").select("*").eq("materia_id", materiaId).order("fecha", { ascending: false }).order("created_at", { ascending: false }),
      db.from("aula_tareas").select("*").eq("materia_id", materiaId).order("created_at", { ascending: false }),
      db.from("aula_biblioteca").select("*").eq("materia_id", materiaId).order("created_at", { ascending: false })
    ]);

    aulaClases = rClases.data || [];
    aulaTareas = rTareas.data || [];
    aulaBiblioteca = rBib.data || [];

    const tareaIds = aulaTareas.map(t => t.id);
    if (tareaIds.length) {
      let qEnt = db.from("aula_entregas").select("*").in("tarea_id", tareaIds);
      if (currentPerfil?.rol === "estudiante") {
        qEnt = qEnt.eq("estudiante_id", currentUser.id);
      }
      const rEnt = await qEnt;
      aulaEntregas = rEnt.data || [];
    } else {
      aulaEntregas = [];
    }
  }

  window.cambiarTabAula = function (tab) {
    aulaTabActiva = tab;
    document.querySelectorAll(".aula-tab-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.atab === tab);
    });
    if (tab === "clases") renderTabClases();
    else if (tab === "tareas") renderTabTareas();
    else if (tab === "biblioteca") renderTabBiblioteca();
    else if (tab === "participantes") renderTabParticipantes();
  };

  // ==================== TAB 1: LECCIONARIO Y CUADERNO ====================
  function renderTabClases() {
    const m = cacheMaterias.find(x => x.id === aulaMateriaId);
    const puedeEditar = puedeGestionarMateria(m);
    const hoy = new Date().toISOString().slice(0, 10);
    const editObj = editingClaseId ? aulaClases.find(c => c.id === editingClaseId) : null;

    const formHtml = puedeEditar ? `
      <div class="card ${editObj ? "editing-card" : ""}">
        <h3>${editObj ? `Editando Clase: ${esc(editObj.titulo)}` : "Registrar Nueva Clase / Cuaderno de Trabajo"}</h3>
        <form id="formAulaClase">
          <div class="form-grid">
            <div class="form-group">
              <label>Unidad / Semana</label>
              <input type="text" id="cl_unidad" value="${esc(editObj?.unidad || "Unidad 1")}" placeholder="Ej. Unidad 1 • Semana 1" />
            </div>
            <div class="form-group">
              <label>Fecha de Clase</label>
              <input type="date" id="cl_fecha" value="${esc(editObj?.fecha || hoy)}" />
            </div>
            <div class="form-group" style="grid-column: span 2;">
              <label>Tema / Título de la Clase *</label>
              <input type="text" id="cl_titulo" value="${esc(editObj?.titulo || "")}" placeholder="Ej. Movimiento Rectilíneo Uniforme (MRU)" required />
            </div>
          </div>
          <div class="form-group">
            <label>Contenido, Apuntes o Actividades del Cuaderno</label>
            <textarea id="cl_contenido" class="aula-textarea" placeholder="Escribe el resumen de la clase, ejercicios o indicaciones...">${esc(editObj?.contenido || "")}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label>Enlace de Clase en Vivo / Video (Teams, YouTube, etc.)</label>
              <input type="text" id="cl_enlace" value="${esc(editObj?.enlace_clase || "")}" placeholder="https://teams.microsoft.com/..." />
            </div>
            <div class="form-group">
              <label>Adjuntar Archivo (PDF, Diapositivas, Imagen • máx. 10 MB)</label>
              <input type="file" id="cl_archivo" />
              ${editObj?.archivo_nombre ? `<small style="color:var(--teal);">Archivo actual: ${esc(editObj.archivo_nombre)}</small>` : ""}
            </div>
          </div>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <button type="submit" id="btnGuardarClase" class="btn btn-primary">${editObj ? "💾 Guardar Cambios" : "+ Publicar Clase"}</button>
            ${editObj ? `<button type="button" class="btn btn-navy" onclick="cancelarEditClase()">Cancelar</button>` : ""}
          </div>
        </form>
      </div>
    ` : "";

    const listaHtml = aulaClases.length
      ? aulaClases.map(c => `
        <div class="aula-item-card">
          <div class="aula-item-top">
            <div>
              <span class="badge-period p1" style="margin-bottom:0.35rem;">${esc(c.unidad || "Clase")} • ${esc(formatSoloFecha(c.fecha))}</span>
              <div class="aula-item-title">${esc(c.titulo)}</div>
            </div>
            ${puedeEditar ? `
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn-sm btn-gold" onclick="editarClaseAula('${c.id}')">Editar</button>
                <button type="button" class="btn btn-sm btn-danger" onclick="eliminarClaseAula('${c.id}')">Eliminar</button>
              </div>` : ""}
          </div>
          ${c.contenido ? `<div class="aula-item-text">${esc(c.contenido)}</div>` : ""}
          <div class="aula-links-row">
            ${c.enlace_clase ? `<a href="${esc(cleanUrl(c.enlace_clase))}" target="_blank" rel="noopener" class="btn btn-sm btn-navy" style="text-decoration:none;">🎥 Abrir Enlace / Clase</a>` : ""}
            ${c.archivo_url ? `<a href="${esc(c.archivo_url)}" target="_blank" rel="noopener" class="btn btn-sm btn-gold" style="text-decoration:none;">📎 Descargar: ${esc(c.archivo_nombre || "Archivo")}</a>` : ""}
          </div>
        </div>
      `).join("")
      : `<div class="empty-box">Todavía no hay clases registradas en el leccionario de esta materia.</div>`;

    document.getElementById("aulaTabContent").innerHTML = formHtml + listaHtml;
    const f = document.getElementById("formAulaClase");
    if (f) f.addEventListener("submit", guardarClaseAula);
  }

  async function guardarClaseAula(e) {
    e.preventDefault();
    const btn = document.getElementById("btnGuardarClase");
    btn.disabled = true;
    btn.textContent = "Guardando...";

    try {
      const fileInp = document.getElementById("cl_archivo");
      const file = fileInp?.files?.[0] || null;
      const editObj = editingClaseId ? aulaClases.find(c => c.id === editingClaseId) : null;

      let archivo_url = editObj?.archivo_url || "";
      let archivo_nombre = editObj?.archivo_nombre || "";
      if (file) {
        const up = await subirArchivoAula(file, "clases");
        archivo_url = up.url;
        archivo_nombre = up.nombre;
      }

      const payload = {
        unidad: document.getElementById("cl_unidad").value.trim() || "Unidad 1",
        fecha: document.getElementById("cl_fecha").value || new Date().toISOString().slice(0, 10),
        titulo: document.getElementById("cl_titulo").value.trim(),
        contenido: document.getElementById("cl_contenido").value.trim(),
        enlace_clase: document.getElementById("cl_enlace").value.trim(),
        archivo_url,
        archivo_nombre
      };

      if (editingClaseId) {
        const { error } = await db.from("aula_clases").update(payload).eq("id", editingClaseId);
        if (error) throw error;
        editingClaseId = null;
        showToast("✔ Clase actualizada");
      } else {
        const { error } = await db.from("aula_clases").insert({
          institucion_id: activeSchoolId,
          materia_id: aulaMateriaId,
          docente_id: currentUser.id,
          ...payload
        });
        if (error) throw error;
        showToast("✔ Clase publicada en el leccionario");
      }

      await cargarContenidoMateriaAula(aulaMateriaId);
      renderTabClases();
    } catch (err) {
      alert(err.message);
      btn.disabled = false;
      btn.textContent = editingClaseId ? "💾 Guardar Cambios" : "+ Publicar Clase";
    }
  }

  window.editarClaseAula = function (id) {
    editingClaseId = id;
    renderTabClases();
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  window.cancelarEditClase = function () {
    editingClaseId = null;
    renderTabClases();
  };

  window.eliminarClaseAula = async function (id) {
    if (!confirm("¿Eliminar esta clase del leccionario?")) return;
    const { error } = await db.from("aula_clases").delete().eq("id", id);
    if (error) { alert(error.message); return; }
    if (editingClaseId === id) editingClaseId = null;
    await cargarContenidoMateriaAula(aulaMateriaId);
    renderTabClases();
    showToast("✔ Clase eliminada");
  };

  // ==================== TAB 2: TAREAS Y EVIDENCIAS ====================
  function renderTabTareas() {
    const m = cacheMaterias.find(x => x.id === aulaMateriaId);
    const puedeEditar = puedeGestionarMateria(m);
    const esEst = currentPerfil?.rol === "estudiante";
    const editObj = editingTareaId ? aulaTareas.find(t => t.id === editingTareaId) : null;
    const estudiantesCurso = cachePerfilesColegio.filter(p => p.rol === "estudiante" && p.curso_id === m?.curso_id);

    const formHtml = puedeEditar ? `
      <div class="card ${editObj ? "editing-card" : ""}">
        <h3>${editObj ? `Editando Tarea: ${esc(editObj.titulo)}` : "Crear Nueva Tarea / Actividad"}</h3>
        <form id="formAulaTarea">
          <div class="form-grid">
            <div class="form-group">
              <label>Unidad / Bloque</label>
              <input type="text" id="ta_unidad" value="${esc(editObj?.unidad || "Unidad 1")}" />
            </div>
            <div class="form-group" style="grid-column: span 2;">
              <label>Título de la Tarea *</label>
              <input type="text" id="ta_titulo" value="${esc(editObj?.titulo || "")}" placeholder="Ej. Taller práctico: Ley de Ohm" required />
            </div>
            <div class="form-group">
              <label>Puntaje Máximo</label>
              <input type="number" id="ta_puntaje" value="${editObj?.puntaje_max ?? 10}" min="1" max="100" step="0.5" />
            </div>
          </div>
          <div class="form-group">
            <label>Instrucciones para el Estudiante</label>
            <textarea id="ta_instrucciones" class="aula-textarea" placeholder="Detalla qué deben resolver y qué evidencia deben subir (foto, PDF, etc.)...">${esc(editObj?.instrucciones || "")}</textarea>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label>Fecha y Hora Límite de Entrega</label>
              <input type="datetime-local" id="ta_fecha" value="${esc(toDatetimeLocalValue(editObj?.fecha_entrega))}" />
            </div>
            <div class="form-group">
              <label>Archivo Guía Opcional (PDF, Word, Imagen • máx. 10 MB)</label>
              <input type="file" id="ta_archivo" />
              ${editObj?.recurso_nombre ? `<small style="color:var(--teal);">Archivo actual: ${esc(editObj.recurso_nombre)}</small>` : ""}
            </div>
          </div>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <button type="submit" id="btnGuardarTarea" class="btn btn-primary">${editObj ? "💾 Guardar Cambios" : "+ Publicar Tarea"}</button>
            ${editObj ? `<button type="button" class="btn btn-navy" onclick="cancelarEditTarea()">Cancelar</button>` : ""}
          </div>
        </form>
      </div>
    ` : "";

    const listaHtml = aulaTareas.length
      ? aulaTareas.map(t => {
          const vencida = t.fecha_entrega && new Date(t.fecha_entrega) < new Date();
          const entregasDeEsta = aulaEntregas.filter(e => e.tarea_id === t.id);
          const miEntrega = esEst ? entregasDeEsta.find(e => e.estudiante_id === currentUser.id) : null;

          let badgeEstado = "";
          let studentBox = "";
          if (esEst) {
            if (miEntrega && miEntrega.estado === "Calificado") {
              badgeEstado = `<span class="status-pill ok">✔ Calificado: ${miEntrega.calificacion ?? "—"} / ${t.puntaje_max ?? 10}</span>`;
            } else if (miEntrega) {
              badgeEstado = `<span class="status-pill info">📤 Entregado</span>`;
            } else if (vencida) {
              badgeEstado = `<span class="status-pill err">⚠ Plazo vencido</span>`;
            } else {
              badgeEstado = `<span class="status-pill warn">⏳ Pendiente</span>`;
            }

            if (miEntrega) {
              studentBox = `
                <div class="feedback-box" style="background:#f8fafc; border-color:var(--border);">
                  <div style="font-size:0.82rem; color:var(--navy); font-weight:700;">Tu entrega (${esc(formatFecha(miEntrega.entregado_at))}):</div>
                  ${miEntrega.comentario ? `<div style="margin-top:0.25rem; font-size:0.84rem;">${esc(miEntrega.comentario)}</div>` : ""}
                  <div class="aula-links-row" style="margin-top:0.45rem;">
                    ${miEntrega.archivo_url ? `<a href="${esc(miEntrega.archivo_url)}" target="_blank" rel="noopener" class="btn btn-xs btn-gold" style="text-decoration:none;">📎 ${esc(miEntrega.archivo_nombre || "Ver archivo enviado")}</a>` : ""}
                    ${miEntrega.enlace_evidencia ? `<a href="${esc(cleanUrl(miEntrega.enlace_evidencia))}" target="_blank" rel="noopener" class="btn btn-xs btn-navy" style="text-decoration:none;">🔗 Abrir enlace enviado</a>` : ""}
                  </div>
                  ${miEntrega.estado === "Calificado" ? `
                    <div style="margin-top:0.65rem; padding-top:0.55rem; border-top:1px solid var(--border);">
                      <strong style="color:#15803d;">Nota: ${miEntrega.calificacion ?? "—"} / ${t.puntaje_max ?? 10}</strong>
                      ${miEntrega.retroalimentacion ? `<div style="margin-top:0.2rem;">💬 <strong>Docente:</strong> ${esc(miEntrega.retroalimentacion)}</div>` : ""}
                    </div>` : ""}
                </div>
              `;
            }
          } else {
            const calificadas = entregasDeEsta.filter(e => e.estado === "Calificado").length;
            badgeEstado = `<span class="status-pill info">📥 ${entregasDeEsta.length} / ${estudiantesCurso.length} entregas • ${calificadas} calificadas</span>`;
          }

          return `
            <div class="aula-item-card tarea">
              <div class="aula-item-top">
                <div>
                  <span class="badge-period p2" style="margin-bottom:0.35rem;">${esc(t.unidad || "Tarea")} • Puntaje: ${t.puntaje_max ?? 10}</span>
                  <div class="aula-item-title">${esc(t.titulo)}</div>
                  <div class="aula-item-sub">📅 Fecha límite: ${esc(formatFecha(t.fecha_entrega))}</div>
                </div>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
                  ${badgeEstado}
                </div>
              </div>
              ${t.instrucciones ? `<div class="aula-item-text">${esc(t.instrucciones)}</div>` : ""}
              <div class="aula-links-row">
                ${t.recurso_url ? `<a href="${esc(t.recurso_url)}" target="_blank" rel="noopener" class="btn btn-sm btn-gold" style="text-decoration:none;">📎 Guía: ${esc(t.recurso_nombre || "Descargar")}</a>` : ""}
                ${puedeEditar ? `
                  <button type="button" class="btn btn-sm btn-primary" onclick="abrirModalRevision('${t.id}')">📂 Revisar Entregas y Calificar</button>
                  <button type="button" class="btn btn-sm btn-gold" onclick="editarTareaAula('${t.id}')">Editar</button>
                  <button type="button" class="btn btn-sm btn-danger" onclick="eliminarTareaAula('${t.id}')">Eliminar</button>
                ` : ""}
                ${esEst && (!miEntrega || miEntrega.estado !== "Calificado") ? `
                  <button type="button" class="btn btn-sm btn-primary" onclick="abrirModalEntrega('${t.id}')">
                    ${miEntrega ? "✏️ Actualizar Evidencia" : "📤 Subir Evidencia / Entregar"}
                  </button>
                ` : ""}
              </div>
              ${studentBox}
            </div>
          `;
        }).join("")
      : `<div class="empty-box">Todavía no hay tareas publicadas en esta materia.</div>`;

    document.getElementById("aulaTabContent").innerHTML = formHtml + listaHtml;
    const f = document.getElementById("formAulaTarea");
    if (f) f.addEventListener("submit", guardarTareaAula);
  }

  async function guardarTareaAula(e) {
    e.preventDefault();
    const btn = document.getElementById("btnGuardarTarea");
    btn.disabled = true;
    btn.textContent = "Guardando...";

    try {
      const fileInp = document.getElementById("ta_archivo");
      const file = fileInp?.files?.[0] || null;
      const editObj = editingTareaId ? aulaTareas.find(t => t.id === editingTareaId) : null;

      let recurso_url = editObj?.recurso_url || "";
      let recurso_nombre = editObj?.recurso_nombre || "";
      if (file) {
        const up = await subirArchivoAula(file, "tareas");
        recurso_url = up.url;
        recurso_nombre = up.nombre;
      }

      const rawFecha = document.getElementById("ta_fecha").value;
      const fechaIso = rawFecha ? new Date(rawFecha).toISOString() : null;

      const payload = {
        unidad: document.getElementById("ta_unidad").value.trim() || "Unidad 1",
        titulo: document.getElementById("ta_titulo").value.trim(),
        instrucciones: document.getElementById("ta_instrucciones").value.trim(),
        fecha_entrega: fechaIso,
        puntaje_max: parseFloat(document.getElementById("ta_puntaje").value) || 10,
        recurso_url,
        recurso_nombre
      };

      if (editingTareaId) {
        const { error } = await db.from("aula_tareas").update(payload).eq("id", editingTareaId);
        if (error) throw error;
        editingTareaId = null;
        showToast("✔ Tarea actualizada");
      } else {
        const { error } = await db.from("aula_tareas").insert({
          institucion_id: activeSchoolId,
          materia_id: aulaMateriaId,
          docente_id: currentUser.id,
          ...payload
        });
        if (error) throw error;
        showToast("✔ Tarea publicada correctamente");
      }

      await cargarContenidoMateriaAula(aulaMateriaId);
      renderTabTareas();
    } catch (err) {
      alert(err.message);
      btn.disabled = false;
      btn.textContent = editingTareaId ? "💾 Guardar Cambios" : "+ Publicar Tarea";
    }
  }

  window.editarTareaAula = function (id) {
    editingTareaId = id;
    renderTabTareas();
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  window.cancelarEditTarea = function () {
    editingTareaId = null;
    renderTabTareas();
  };

  window.eliminarTareaAula = async function (id) {
    if (!confirm("¿Eliminar esta tarea y todas las entregas asociadas?")) return;
    const { error } = await db.from("aula_tareas").delete().eq("id", id);
    if (error) { alert(error.message); return; }
    if (editingTareaId === id) editingTareaId = null;
    await cargarContenidoMateriaAula(aulaMateriaId);
    renderTabTareas();
    showToast("✔ Tarea eliminada");
  };

  // --- Modal Entrega de Estudiante ---
  window.abrirModalEntrega = function (tareaId) {
    const t = aulaTareas.find(x => x.id === tareaId);
    if (!t) return;
    submitTareaId = tareaId;
    const existente = aulaEntregas.find(e => e.tarea_id === tareaId && e.estudiante_id === currentUser.id);

    document.getElementById("modalEntregaTitle").textContent = `Entregar: ${t.titulo}`;
    document.getElementById("modalEntregaInfo").textContent =
      `Fecha límite: ${formatFecha(t.fecha_entrega)} • Puntaje máximo: ${t.puntaje_max ?? 10}`;
    document.getElementById("ent_comentario").value = existente?.comentario || "";
    document.getElementById("ent_enlace").value = existente?.enlace_evidencia || "";
    document.getElementById("ent_archivo").value = "";
    document.getElementById("ent_archivo_actual").textContent =
      existente?.archivo_nombre ? `Archivo actual subido: ${existente.archivo_nombre} (si no eliges uno nuevo, se conserva)` : "";

    document.getElementById("modalEntregarTarea").classList.add("open");
  };

  window.cerrarModalEntrega = function () {
    submitTareaId = null;
    document.getElementById("modalEntregarTarea").classList.remove("open");
  };

  async function guardarEntregaEstudiante(e) {
    e.preventDefault();
    if (!submitTareaId) return;

    const btn = document.getElementById("btnEnviarEntrega");
    btn.disabled = true;
    btn.textContent = "Subiendo evidencia...";

    try {
      const existente = aulaEntregas.find(x => x.tarea_id === submitTareaId && x.estudiante_id === currentUser.id);
      const file = document.getElementById("ent_archivo").files?.[0] || null;
      const comentario = document.getElementById("ent_comentario").value.trim();
      const enlace = document.getElementById("ent_enlace").value.trim();

      let archivo_url = existente?.archivo_url || "";
      let archivo_nombre = existente?.archivo_nombre || "";

      if (file) {
        const up = await subirArchivoAula(file, "entregas");
        archivo_url = up.url;
        archivo_nombre = up.nombre;
      }

      if (!comentario && !enlace && !archivo_url) {
        throw new Error("Agrega al menos un archivo, un enlace o un comentario para enviar tu tarea.");
      }

      const { error } = await db.from("aula_entregas").upsert({
        institucion_id: activeSchoolId,
        tarea_id: submitTareaId,
        estudiante_id: currentUser.id,
        comentario,
        enlace_evidencia: enlace,
        archivo_url,
        archivo_nombre,
        estado: "Entregado",
        entregado_at: new Date().toISOString()
      }, { onConflict: "tarea_id,estudiante_id" });

      if (error) throw error;

      cerrarModalEntrega();
      await cargarContenidoMateriaAula(aulaMateriaId);
      renderTabTareas();
      showToast("✔ Evidencia enviada correctamente");
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "📤 Enviar Evidencia";
    }
  }

  // --- Modal Revisión y Calificación Docente ---
  window.abrirModalRevision = function (tareaId) {
    const t = aulaTareas.find(x => x.id === tareaId);
    const m = cacheMaterias.find(x => x.id === aulaMateriaId);
    if (!t || !m) return;

    reviewTareaId = tareaId;
    document.getElementById("modalRevTitle").textContent = `Entregas: ${t.titulo}`;
    document.getElementById("modalRevSub").textContent =
      `Puntaje máximo: ${t.puntaje_max ?? 10} • Puedes calificar tanto entregas digitales como trabajos recibidos en clase.`;

    const estudiantes = cachePerfilesColegio
      .filter(p => p.rol === "estudiante" && p.curso_id === m.curso_id)
      .sort((a, b) => String(a.nombre_completo || "").localeCompare(String(b.nombre_completo || "")));

    const tbody = document.getElementById("tbodyRevisionEntregas");
    if (!estudiantes.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:1.3rem;">Aún no hay estudiantes matriculados en este curso.</td></tr>`;
    } else {
      tbody.innerHTML = estudiantes.map(est => {
        const ent = aulaEntregas.find(e => e.tarea_id === tareaId && e.estudiante_id === est.id);
        let stHtml = `<span class="status-pill warn">Pendiente</span>`;
        if (ent?.estado === "Calificado") stHtml = `<span class="status-pill ok">Calificado</span>`;
        else if (ent) stHtml = `<span class="status-pill info">Entregado</span>`;

        const evHtml = ent ? `
          <div style="font-size:0.8rem;">
            ${ent.comentario ? `<div style="margin-bottom:0.3rem;">${esc(ent.comentario)}</div>` : ""}
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              ${ent.archivo_url ? `<a href="${esc(ent.archivo_url)}" target="_blank" rel="noopener" class="btn btn-xs btn-gold" style="text-decoration:none;">📎 ${esc(ent.archivo_nombre || "Archivo")}</a>` : ""}
              ${ent.enlace_evidencia ? `<a href="${esc(cleanUrl(ent.enlace_evidencia))}" target="_blank" rel="noopener" class="btn btn-xs btn-navy" style="text-decoration:none;">🔗 Enlace</a>` : ""}
            </div>
          </div>
        ` : `<span style="font-size:0.78rem; color:var(--muted);">Sin archivo digital</span>`;

        return `
          <tr>
            <td>
              <strong>${esc(est.nombre_completo)}</strong><br>
              <small style="color:var(--muted);">${esc(est.cedula || "")}</small>
            </td>
            <td id="rev_st_${est.id}">${stHtml}</td>
            <td>${evHtml}</td>
            <td>
              <input type="number" id="rev_nota_${est.id}" class="inline-input" style="width:82px; font-weight:700;" min="0" max="${t.puntaje_max ?? 10}" step="0.01" value="${ent?.calificacion ?? ""}" placeholder="0 - ${t.puntaje_max ?? 10}" />
            </td>
            <td>
              <input type="text" id="rev_fb_${est.id}" class="inline-input" style="width:100%;" value="${esc(ent?.retroalimentacion || "")}" placeholder="Comentario opcional..." />
            </td>
            <td>
              <button type="button" class="btn btn-sm btn-primary" onclick="guardarNotaEntrega('${est.id}')">Guardar</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    document.getElementById("modalRevisarEntregas").classList.add("open");
  };

  window.cerrarModalRevision = function () {
    reviewTareaId = null;
    document.getElementById("modalRevisarEntregas").classList.remove("open");
  };

  window.guardarNotaEntrega = async function (estudianteId) {
    if (!reviewTareaId) return;
    const t = aulaTareas.find(x => x.id === reviewTareaId);
    const maxP = Number(t?.puntaje_max) || 10;

    const rawNota = document.getElementById("rev_nota_" + estudianteId).value;
    const fb = document.getElementById("rev_fb_" + estudianteId).value.trim();

    if (rawNota === "") {
      alert("Ingresa una calificación numérica antes de guardar.");
      return;
    }
    let nota = parseFloat(String(rawNota).replace(",", "."));
    if (Number.isNaN(nota) || nota < 0 || nota > maxP) {
      alert(`La nota debe estar entre 0 y ${maxP}.`);
      return;
    }

    const existente = aulaEntregas.find(e => e.tarea_id === reviewTareaId && e.estudiante_id === estudianteId);
    const { error } = await db.from("aula_entregas").upsert({
      institucion_id: activeSchoolId,
      tarea_id: reviewTareaId,
      estudiante_id: estudianteId,
      comentario: existente?.comentario || "",
      enlace_evidencia: existente?.enlace_evidencia || "",
      archivo_url: existente?.archivo_url || "",
      archivo_nombre: existente?.archivo_nombre || "",
      estado: "Calificado",
      calificacion: nota,
      retroalimentacion: fb,
      entregado_at: existente?.entregado_at || new Date().toISOString(),
      calificado_at: new Date().toISOString()
    }, { onConflict: "tarea_id,estudiante_id" });

    if (error) { alert("No se pudo guardar la calificación: " + error.message); return; }

    await cargarContenidoMateriaAula(aulaMateriaId);
    const stCell = document.getElementById("rev_st_" + estudianteId);
    if (stCell) stCell.innerHTML = `<span class="status-pill ok">Calificado</span>`;
    renderTabTareas();
    showToast(`✔ Calificación guardada (${nota} / ${maxP})`);
  };

  // ==================== TAB 3: BIBLIOTECA Y RECURSOS ====================
  function renderTabBiblioteca() {
    const m = cacheMaterias.find(x => x.id === aulaMateriaId);
    const puedeEditar = puedeGestionarMateria(m);

    const formHtml = puedeEditar ? `
      <div class="card">
        <h3>Agregar Recurso a la Biblioteca</h3>
        <form id="formAulaBib">
          <div class="form-grid">
            <div class="form-group">
              <label>Categoría</label>
              <select id="bib_cat">
                <option value="Guía / PDF">Guía / PDF</option>
                <option value="Cuaderno de Trabajo">Cuaderno de Trabajo</option>
                <option value="Presentación">Presentación</option>
                <option value="Video">Video</option>
                <option value="Simulador / Enlace">Simulador / Enlace</option>
                <option value="Libro / Lectura">Libro / Lectura</option>
              </select>
            </div>
            <div class="form-group" style="grid-column: span 2;">
              <label>Título del Material *</label>
              <input type="text" id="bib_titulo" placeholder="Ej. Formulario de Cinemática / Simulador UCE" required />
            </div>
          </div>
          <div class="form-group">
            <label>Descripción breve (opcional)</label>
            <input type="text" id="bib_desc" placeholder="Indicación sobre cómo usar este material..." />
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label>Enlace Web (YouTube, Drive, Simulador, etc.)</label>
              <input type="text" id="bib_enlace" placeholder="https://..." />
            </div>
            <div class="form-group">
              <label>Subir Archivo (PDF, Word, PPT, Imagen • máx. 10 MB)</label>
              <input type="file" id="bib_archivo" />
            </div>
          </div>
          <button type="submit" id="btnGuardarBib" class="btn btn-primary">+ Agregar a Biblioteca</button>
        </form>
      </div>
    ` : "";

    const listaHtml = aulaBiblioteca.length
      ? aulaBiblioteca.map(b => `
        <div class="aula-item-card bib">
          <div class="aula-item-top">
            <div>
              <span class="badge-period" style="margin-bottom:0.35rem;">${esc(b.categoria || "Recurso")}</span>
              <div class="aula-item-title">${esc(b.titulo)}</div>
            </div>
            ${puedeEditar ? `<button type="button" class="btn btn-sm btn-danger" onclick="eliminarBibAula('${b.id}')">Eliminar</button>` : ""}
          </div>
          ${b.descripcion ? `<div class="aula-item-text" style="margin-top:0.3rem;">${esc(b.descripcion)}</div>` : ""}
          <div class="aula-links-row">
            ${b.enlace_url ? `<a href="${esc(cleanUrl(b.enlace_url))}" target="_blank" rel="noopener" class="btn btn-sm btn-navy" style="text-decoration:none;">🔗 Abrir Enlace</a>` : ""}
            ${b.archivo_url ? `<a href="${esc(b.archivo_url)}" target="_blank" rel="noopener" class="btn btn-sm btn-gold" style="text-decoration:none;">📥 Descargar: ${esc(b.archivo_nombre || "Archivo")}</a>` : ""}
          </div>
        </div>
      `).join("")
      : `<div class="empty-box">Todavía no hay archivos ni enlaces cargados en la biblioteca de esta materia.</div>`;

    document.getElementById("aulaTabContent").innerHTML = formHtml + listaHtml;
    const f = document.getElementById("formAulaBib");
    if (f) f.addEventListener("submit", guardarBibAula);
  }

  async function guardarBibAula(e) {
    e.preventDefault();
    const btn = document.getElementById("btnGuardarBib");
    btn.disabled = true;
    btn.textContent = "Subiendo...";

    try {
      const file = document.getElementById("bib_archivo").files?.[0] || null;
      const enlace = document.getElementById("bib_enlace").value.trim();

      let archivo_url = "";
      let archivo_nombre = "";
      if (file) {
        const up = await subirArchivoAula(file, "biblioteca");
        archivo_url = up.url;
        archivo_nombre = up.nombre;
      }

      if (!enlace && !archivo_url) {
        throw new Error("Agrega un enlace web o sube un archivo para guardar el recurso.");
      }

      const { error } = await db.from("aula_biblioteca").insert({
        institucion_id: activeSchoolId,
        materia_id: aulaMateriaId,
        docente_id: currentUser.id,
        categoria: document.getElementById("bib_cat").value,
        titulo: document.getElementById("bib_titulo").value.trim(),
        descripcion: document.getElementById("bib_desc").value.trim(),
        enlace_url: enlace,
        archivo_url,
        archivo_nombre
      });
      if (error) throw error;

      await cargarContenidoMateriaAula(aulaMateriaId);
      renderTabBiblioteca();
      showToast("✔ Recurso agregado a la biblioteca");
    } catch (err) {
      alert(err.message);
      btn.disabled = false;
      btn.textContent = "+ Agregar a Biblioteca";
    }
  }

  window.eliminarBibAula = async function (id) {
    if (!confirm("¿Eliminar este material de la biblioteca?")) return;
    const { error } = await db.from("aula_biblioteca").delete().eq("id", id);
    if (error) { alert(error.message); return; }
    await cargarContenidoMateriaAula(aulaMateriaId);
    renderTabBiblioteca();
    showToast("✔ Recurso eliminado");
  };

  // ==================== TAB 4: PARTICIPANTES ====================
  function renderTabParticipantes() {
    const m = cacheMaterias.find(x => x.id === aulaMateriaId);
    const docente = cacheTodosPerfiles.find(p => p.id === m?.docente_id);
    const puedeVerDatos = puedeGestionarMateria(m);
    const estudiantes = cachePerfilesColegio
      .filter(p => p.rol === "estudiante" && p.curso_id === m?.curso_id)
      .sort((a, b) => String(a.nombre_completo || "").localeCompare(String(b.nombre_completo || "")));

    document.getElementById("aulaTabContent").innerHTML = `
      <div class="card">
        <h3>Docente Responsable</h3>
        <p style="font-size:0.95rem;">
          <strong>${esc(docente?.nombre_completo || "Sin asignar")}</strong>
          ${docente?.correo ? ` • <span style="color:var(--muted);">${esc(docente.correo)}</span>` : ""}
        </p>
      </div>
      <div class="card">
        <h3>Estudiantes Matriculados (${estudiantes.length})</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre Completo</th>
                ${puedeVerDatos ? "<th>Cédula / Pasaporte</th><th>Correo</th><th>Teléfono</th>" : ""}
              </tr>
            </thead>
            <tbody>
              ${estudiantes.length
                ? estudiantes.map((est, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td><strong>${esc(est.nombre_completo)}</strong></td>
                    ${puedeVerDatos ? `
                      <td>${esc(est.cedula || "—")}</td>
                      <td>${esc(est.correo || "—")}</td>
                      <td>${esc(est.telefono || "—")}</td>` : ""}
                  </tr>`).join("")
                : `<tr><td colspan="${puedeVerDatos ? 5 : 2}" style="text-align:center; color:var(--muted);">No hay estudiantes asignados a este curso todavía.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== ARRANQUE E INTEGRACIÓN CON PANEL.HTML ====================
  function bootstrapAulaVirtual() {
    injectAulaStyles();
    injectAulaDom();
    unlockAulaNavButton();

    // Envolver loadSchoolWorkspace para refrescar el Aula Virtual cuando el SuperAdmin cambie de colegio
    if (typeof window.loadSchoolWorkspace === "function") {
      const origLoadWorkspace = window.loadSchoolWorkspace;
      window.loadSchoolWorkspace = async function () {
        await origLoadWorkspace.apply(this, arguments);
        aplicarMenuPorRol();
        if (document.getElementById("view-aula")?.classList.contains("active")) {
          aulaMateriaId = null;
          document.getElementById("aulaRoomContainer").style.display = "none";
          document.getElementById("aulaListContainer").style.display = "block";
          await window.recargarAulaVirtual();
        }
      };
    }

    // Envolver onYearChange para refrescar el Aula Virtual al cambiar de periodo/ciclo
    if (typeof window.onYearChange === "function") {
      const origOnYear = window.onYearChange;
      window.onYearChange = async function () {
        await origOnYear.apply(this, arguments);
        if (document.getElementById("view-aula")?.classList.contains("active")) {
          aulaMateriaId = null;
          document.getElementById("aulaRoomContainer").style.display = "none";
          document.getElementById("aulaListContainer").style.display = "block";
          await window.recargarAulaVirtual();
        }
      };
    }

    // Si initPanel() terminó antes de que cargara aula.js, aplicar rol de inmediato
    let intentos = 0;
    const timer = setInterval(() => {
      intentos++;
      if (currentPerfil && activeSchoolId) {
        clearInterval(timer);
        aplicarMenuPorRol();
      } else if (intentos > 30) {
        clearInterval(timer);
      }
    }, 200);
  }

  bootstrapAulaVirtual();
})();
