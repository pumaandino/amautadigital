// =========================================================================
// MI PERFIL Y CAMBIO DE CONTRASEÑA (TODOS LOS ROLES) - AMAUTA DIGITAL
// =========================================================================
(function () {
  function injectPerfilStyles() {
    if (document.getElementById("perfilModuleStyles")) return;
    const style = document.createElement("style");
    style.id = "perfilModuleStyles";
    style.textContent = `
      .user-chip {
        cursor: pointer;
        padding: 0.3rem 0.6rem;
        border-radius: 10px;
        transition: background 0.18s;
      }
      .user-chip:hover {
        background: #f1f5f9;
      }
      .user-avatar-top {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--burgundy), var(--navy));
        color: var(--white);
        font-family: 'Montserrat', sans-serif;
        font-weight: 800;
        font-size: 0.85rem;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        flex-shrink: 0;
        border: 2px solid var(--gold);
      }
      .user-avatar-top img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .perfil-grid {
        display: grid;
        grid-template-columns: 1.25fr 1fr;
        gap: 1.4rem;
        align-items: start;
      }
      .perfil-photo-box {
        display: flex;
        align-items: center;
        gap: 1.15rem;
        padding: 1rem;
        background: #f8fafc;
        border: 1px solid var(--border);
        border-radius: 12px;
        margin-bottom: 1.2rem;
        flex-wrap: wrap;
      }
      .perfil-avatar-big {
        width: 82px;
        height: 82px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--navy), var(--burgundy));
        color: var(--white);
        font-family: 'Montserrat', sans-serif;
        font-weight: 800;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        border: 3px solid var(--gold);
        cursor: pointer;
        flex-shrink: 0;
      }
      .perfil-avatar-big img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .perfil-meta-pills {
        display: flex;
        gap: 0.45rem;
        flex-wrap: wrap;
        margin-bottom: 1.1rem;
      }
      .pass-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .pass-wrap input {
        padding-right: 2.6rem !important;
      }
      .btn-eye {
        position: absolute;
        right: 0.55rem;
        border: none;
        background: transparent;
        cursor: pointer;
        font-size: 1rem;
        color: var(--muted);
        padding: 0.2rem;
      }
      .btn-eye:hover { color: var(--navy); }
      .readonly-input {
        background: #f1f5f9 !important;
        color: #475569 !important;
        cursor: not-allowed;
      }
      .pass-tip {
        background: var(--gold-soft);
        border: 1px solid var(--gold);
        border-radius: 10px;
        padding: 0.75rem 0.95rem;
        font-size: 0.82rem;
        color: var(--navy);
        margin-bottom: 1.1rem;
        line-height: 1.45;
      }

      @media (max-width: 960px) {
        .perfil-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function getIniciales(nombre) {
    const parts = String(nombre || "U").trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(nombre || "U").slice(0, 2).toUpperCase();
  }

  function injectPerfilDom() {
    if (!document.getElementById("view-perfil")) {
      const mainContent = document.querySelector("main.content");
      if (mainContent) {
        const section = document.createElement("section");
        section.id = "view-perfil";
        section.className = "view";
        section.innerHTML = `
          <div class="page-head">
            <h1>Mi Perfil y Seguridad</h1>
            <p>Actualiza tus datos personales, foto de perfil y contraseña de acceso a la plataforma.</p>
          </div>
          <div id="perfilBody"></div>
        `;
        mainContent.appendChild(section);
      }
    }

    // Agregar botón "Mi Perfil y Contraseña" en el menú lateral para todos los roles
    const navSection = document.querySelector(".nav-section");
    if (navSection && !document.getElementById("navBtnPerfil")) {
      const label = document.createElement("div");
      label.className = "nav-label";
      label.textContent = "Mi Cuenta";

      const btn = document.createElement("button");
      btn.id = "navBtnPerfil";
      btn.className = "nav-item";
      btn.setAttribute("onclick", "abrirMiPerfil(this)");
      btn.innerHTML = "👤 Mi Perfil y Clave";

      navSection.appendChild(label);
      navSection.appendChild(btn);
    }

    // Hacer clicable la tarjeta del usuario arriba a la derecha y añadir avatar
    const chip = document.querySelector(".user-chip");
    if (chip && !chip.dataset.perfilBound) {
      chip.dataset.perfilBound = "1";
      chip.title = "Haz clic para editar tu perfil y cambiar contraseña";
      chip.addEventListener("click", () => window.abrirMiPerfil());

      const av = document.createElement("div");
      av.id = "topUserAvatar";
      av.className = "user-avatar-top";
      av.textContent = "U";
      chip.appendChild(av);
    }
  }

  function syncTopbarAvatar() {
    const av = document.getElementById("topUserAvatar");
    const nameEl = document.getElementById("userName");
    if (!currentPerfil) return;

    if (nameEl) {
      nameEl.textContent = currentPerfil.nombre_completo || currentUser?.email || "Usuario";
    }
    if (av) {
      const foto = currentPerfil.foto_url || "";
      if (foto && (foto.startsWith("http") || foto.startsWith("data:image/"))) {
        av.innerHTML = `<img src="${esc(foto)}" alt="Foto" />`;
      } else {
        av.textContent = getIniciales(currentPerfil.nombre_completo || currentUser?.email);
      }
    }
  }

  function optimizarFotoPerfil(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("El archivo no es una imagen válida."));
        img.onload = () => {
          const maxDim = 240;
          const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.togglePassVis = function (inputId, btn) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    if (inp.type === "password") {
      inp.type = "text";
      btn.textContent = "🙈";
    } else {
      inp.type = "password";
      btn.textContent = "👁️";
    }
  };

  window.abrirMiPerfil = async function (btn) {
    const targetBtn = btn || document.getElementById("navBtnPerfil");
    showView("perfil", targetBtn);

    // Recargar datos frescos del perfil propio
    if (currentUser?.id) {
      const { data } = await db.from("perfiles").select("*").eq("id", currentUser.id).maybeSingle();
      if (data) currentPerfil = data;
    }

    syncTopbarAvatar();
    renderPerfilView();
  };

  function renderPerfilView() {
    const body = document.getElementById("perfilBody");
    if (!body || !currentPerfil) return;

    const rol = currentPerfil.rol || "estudiante";
    const esAdmin = rol === "superadmin" || rol === "admin";
    const roleNames = {
      superadmin: "Super Administrador",
      admin: "Administrador",
      docente: "Docente",
      estudiante: "Estudiante",
      representante: "Representante"
    };

    const instObj = cacheColegios.find(c => c.id === currentPerfil.institucion_id);
    const cursoObj = currentPerfil.curso_id ? cacheCursos.find(c => c.id === currentPerfil.curso_id) : null;
    const foto = currentPerfil.foto_url || "";
    const tieneFoto = foto && (foto.startsWith("http") || foto.startsWith("data:image/"));

    body.innerHTML = `
      <div class="perfil-grid">
        <!-- COLUMNA IZQUIERDA: DATOS PERSONALES -->
        <div class="card">
          <h3>Mis Datos Personales</h3>

          <div class="perfil-meta-pills">
            <span class="badge-period p2">${esc(roleNames[rol] || rol)}</span>
            ${instObj ? `<span class="badge-period">${esc(instObj.nombre)}</span>` : ""}
            ${cursoObj ? `<span class="badge-period p1">🏫 ${esc(cursoObj.nombre)} "${esc(cursoObj.paralelo)}"</span>` : ""}
          </div>

          <input type="hidden" id="pf_foto_url" value="${esc(foto)}" />
          <input type="file" id="pf_foto_file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="cargarFotoPerfil(event)" />

          <div class="perfil-photo-box">
            <div class="perfil-avatar-big" id="pfAvatarPreview" onclick="document.getElementById('pf_foto_file').click()" title="Cambiar foto de perfil">
              ${tieneFoto ? `<img src="${esc(foto)}" alt="Foto" />` : esc(getIniciales(currentPerfil.nombre_completo || currentUser?.email))}
            </div>
            <div style="flex:1; min-width:190px;">
              <strong style="display:block; color:var(--navy); font-size:0.9rem; margin-bottom:0.2rem;">Foto de Perfil</strong>
              <p style="font-size:0.78rem; color:var(--muted); margin-bottom:0.65rem;">Sube una imagen PNG o JPG desde tu computadora o celular.</p>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-gold" onclick="document.getElementById('pf_foto_file').click()">📷 Subir Foto</button>
                <button type="button" class="btn btn-sm btn-danger" id="btnQuitarFotoPf" style="display:${tieneFoto ? "inline-block" : "none"};" onclick="quitarFotoPerfil()">Quitar</button>
              </div>
            </div>
          </div>

          <form id="formMiPerfil">
            <div class="form-group">
              <label>Nombres y Apellidos *</label>
              <input type="text" id="pf_nombre" value="${esc(currentPerfil.nombre_completo || "")}" required />
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>${esc(currentPerfil.tipo_documento || "Cédula")} / Pasaporte</label>
                <input type="text" id="pf_cedula" value="${esc(currentPerfil.cedula || "")}" ${esAdmin ? "" : 'readonly class="readonly-input"'} placeholder="Ej. 1712345678" />
                ${!esAdmin ? `<small style="font-size:0.74rem; color:var(--muted);">Para corregir tu documento, solicítalo a administración.</small>` : ""}
              </div>
              <div class="form-group">
                <label>Correo de Acceso</label>
                <input type="email" value="${esc(currentUser?.email || currentPerfil.correo || "")}" readonly class="readonly-input" />
              </div>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>Teléfono / WhatsApp</label>
                <input type="text" id="pf_telefono" value="${esc(currentPerfil.telefono || "")}" placeholder="Ej. 0991234567" />
              </div>
              <div class="form-group">
                <label>Dirección Domiciliaria (opcional)</label>
                <input type="text" id="pf_direccion" value="${esc(currentPerfil.direccion || "")}" placeholder="Ej. Quito, sector..." />
              </div>
            </div>

            <button type="submit" id="btnGuardarPerfil" class="btn btn-primary">💾 Guardar Mis Datos</button>
          </form>
        </div>

        <!-- COLUMNA DERECHA: CAMBIAR CONTRASEÑA -->
        <div class="card">
          <h3>Cambiar Contraseña</h3>
          <div class="pass-tip">
            Si es la primera vez que cambias tu contraseña, tu <strong>contraseña actual</strong> es tu número de cédula o pasaporte. Elige una nueva contraseña de al menos <strong>6 caracteres</strong> que recuerdes fácilmente.
          </div>

          <form id="formCambiarClave">
            <div class="form-group">
              <label>Contraseña Actual *</label>
              <div class="pass-wrap">
                <input type="password" id="pf_pass_actual" required autocomplete="current-password" placeholder="Escribe tu contraseña actual" />
                <button type="button" class="btn-eye" onclick="togglePassVis('pf_pass_actual', this)" title="Mostrar / ocultar">👁️</button>
              </div>
            </div>

            <div class="form-group">
              <label>Nueva Contraseña * (mínimo 6 caracteres)</label>
              <div class="pass-wrap">
                <input type="password" id="pf_pass_nueva" required minlength="6" autocomplete="new-password" placeholder="Escribe tu nueva contraseña" />
                <button type="button" class="btn-eye" onclick="togglePassVis('pf_pass_nueva', this)" title="Mostrar / ocultar">👁️</button>
              </div>
            </div>

            <div class="form-group">
              <label>Confirmar Nueva Contraseña *</label>
              <div class="pass-wrap">
                <input type="password" id="pf_pass_conf" required minlength="6" autocomplete="new-password" placeholder="Repite tu nueva contraseña" />
                <button type="button" class="btn-eye" onclick="togglePassVis('pf_pass_conf', this)" title="Mostrar / ocultar">👁️</button>
              </div>
            </div>

            <button type="submit" id="btnCambiarClave" class="btn btn-gold" style="width:100%;">🔑 Actualizar Contraseña</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById("formMiPerfil").addEventListener("submit", guardarDatosPropios);
    document.getElementById("formCambiarClave").addEventListener("submit", cambiarContrasenaPropia);
  }

  window.cargarFotoPerfil = async function (event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Por favor selecciona una imagen válida (PNG, JPG o WEBP).");
      return;
    }

    try {
      const dataUrl = await optimizarFotoPerfil(file);
      document.getElementById("pf_foto_url").value = dataUrl;
      document.getElementById("pfAvatarPreview").innerHTML = `<img src="${esc(dataUrl)}" alt="Foto" />`;
      const btnQ = document.getElementById("btnQuitarFotoPf");
      if (btnQ) btnQ.style.display = "inline-block";
      showToast("Foto lista. Presiona 'Guardar Mis Datos' para confirmarla.");
    } catch (err) {
      alert(err.message);
    }
  };

  window.quitarFotoPerfil = function () {
    document.getElementById("pf_foto_url").value = "";
    document.getElementById("pfAvatarPreview").textContent = getIniciales(document.getElementById("pf_nombre")?.value || currentPerfil?.nombre_completo);
    const btnQ = document.getElementById("btnQuitarFotoPf");
    if (btnQ) btnQ.style.display = "none";
  };

  async function guardarDatosPropios(e) {
    e.preventDefault();
    const btn = document.getElementById("btnGuardarPerfil");
    btn.disabled = true;
    btn.textContent = "Guardando...";

    const nombre = document.getElementById("pf_nombre").value.trim();
    const telefono = document.getElementById("pf_telefono").value.trim();
    const direccion = document.getElementById("pf_direccion").value.trim();
    const foto_url = document.getElementById("pf_foto_url").value;
    const cedula = document.getElementById("pf_cedula").value.trim();

    try {
      const { data, error } = await db.rpc("actualizar_mi_perfil", {
        p_nombre: nombre,
        p_telefono: telefono,
        p_direccion: direccion,
        p_foto_url: foto_url,
        p_cedula: cedula
      });

      if (error) throw error;
      if (!data?.ok) throw new Error(data?.mensaje || "No se pudieron actualizar tus datos.");

      currentPerfil.nombre_completo = nombre;
      currentPerfil.telefono = telefono;
      currentPerfil.direccion = direccion;
      currentPerfil.foto_url = foto_url;
      if ((currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin") && cedula) {
        currentPerfil.cedula = cedula;
      }

      syncTopbarAvatar();
      if (typeof loadUsuarios === "function" && (currentPerfil.rol === "superadmin" || currentPerfil.rol === "admin")) {
        await loadUsuarios();
      }
      showToast("✔ Tus datos personales fueron actualizados");
    } catch (err) {
      alert("Error al guardar: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "💾 Guardar Mis Datos";
    }
  }

  async function cambiarContrasenaPropia(e) {
    e.preventDefault();
    const actual = document.getElementById("pf_pass_actual").value;
    const nueva = document.getElementById("pf_pass_nueva").value;
    const conf = document.getElementById("pf_pass_conf").value;

    if (nueva.length < 6) {
      alert("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (nueva !== conf) {
      alert("La nueva contraseña y su confirmación no coinciden.");
      return;
    }
    if (nueva === actual) {
      alert("La nueva contraseña debe ser diferente a tu contraseña actual.");
      return;
    }

    const btn = document.getElementById("btnCambiarClave");
    btn.disabled = true;
    btn.textContent = "Verificando y actualizando...";

    try {
      // 1. Verificar que la contraseña actual sea correcta
      const { error: verifyErr } = await db.auth.signInWithPassword({
        email: currentUser.email,
        password: actual
      });
      if (verifyErr) {
        throw new Error("La contraseña actual es incorrecta. Verifícala e intenta nuevamente.");
      }

      // 2. Actualizar a la nueva contraseña
      const { error: updErr } = await db.auth.updateUser({ password: nueva });
      if (updErr) throw updErr;

      e.target.reset();
      showToast("✔ Contraseña actualizada correctamente");
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🔑 Actualizar Contraseña";
    }
  }

  function bootstrapPerfil() {
    injectPerfilStyles();
    injectPerfilDom();

    let intentos = 0;
    const timer = setInterval(() => {
      intentos++;
      if (currentPerfil && currentUser) {
        clearInterval(timer);
        syncTopbarAvatar();
      } else if (intentos > 40) {
        clearInterval(timer);
      }
    }, 200);
  }

  bootstrapPerfil();
})();
