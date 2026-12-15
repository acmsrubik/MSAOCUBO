(function() {
  const API_WCA = "/api/wca/";

  function getPerfilExtra(email) {
    const all = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    return all[email] || { capa: "", avatar: "", bio: "Cubista apaixonado por speedcubing!", cidade: "Campo Grande, MS", amigos: [], wcaData: null };
  }

  function savePerfilExtra(email, data) {
    const all = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    all[email] = data;
    localStorage.setItem("cms_perfis_v1", JSON.stringify(all));
  }

  window.getUsuarioAtualCMS = function() {
    if (localStorage.getItem("cms_deslogado") === "1") return { n: "", e: "", w: "" };
    const s = JSON.parse(localStorage.getItem("cms_s") || localStorage.getItem("cms_user_logado") || "null");
    if (s && s.e) return s;
    return { n: "Jefferson", e: "jefferson@cubomagicoms.com.br", w: "" };
  };

  function getTodosCubistas() {
    const cadastrados = JSON.parse(localStorage.getItem("cms_u") || "[]");
    const base = [];
    const mapa = new Map();
    [...base, ...cadastrados].forEach(u => { if (u && u.e) mapa.set(u.e, u); });
    const atual = window.getUsuarioAtualCMS();
    if (atual && atual.e && !mapa.has(atual.e)) mapa.set(atual.e, atual);
    return Array.from(mapa.values());
  }

  let perfilVisualizadoEmail = window.getUsuarioAtualCMS().e;
  let subAbaPerfil = "publicacoes";
  const mainContainer = document.querySelector("main.container");
  if (!mainContainer) return;

  const viewsDiv = document.createElement("div");
  viewsDiv.innerHTML = `
    <div id="tab-perfil" class="tab-view" style="display: none;">
      <div id="perfil-render-area"></div>
    </div>
    <div id="tab-amigos" class="tab-view" style="display: none;">
      <div class="card-section">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div>
            <h2 style="margin:0;font-size:20px;color:#050505;">Cubistas & Amigos</h2>
            <p style="margin:4px 0 0;color:#65676b;font-size:14px;">Encontre competidores, visite perfis e adicione amigos da comunidade.</p>
          </div>
          <input id="busca-amigos-input" type="text" placeholder="Filtrar por nome ou WCA ID..." style="background:#f0f2f5;border:none;border-radius:20px;padding:10px 16px;font-size:14px;width:260px;outline:none;" oninput="window.renderListaAmigos()">
        </div>
        <div id="grid-encontrar-amigos" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(220px, 1fr));gap:16px;"></div>
      </div>
    </div>
  `;
  mainContainer.appendChild(viewsDiv);

  const navTabs = document.querySelector(".tabs");
  if (navTabs && !document.querySelector('[data-tab="tab-amigos"]')) {
    const btnAmigos = document.createElement("button");
    btnAmigos.className = "tab-btn";
    btnAmigos.setAttribute("data-tab", "tab-amigos");
    btnAmigos.title = "Amigos e Cubistas";
    btnAmigos.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`;
    navTabs.appendChild(btnAmigos);
  }

  const navRight = document.querySelector(".fb-nav-right");
  if (navRight && !document.getElementById("btn-topo-meu-perfil")) {
    const eu = window.getUsuarioAtualCMS();
    const iniciais = eu.n.split(" ").map(x => x).join("").slice(0, 2).toUpperCase();
    const btnMeuPerfil = document.createElement("button");
    btnMeuPerfil.id = "btn-topo-meu-perfil";
    btnMeuPerfil.className = "fb-circle-btn";
    btnMeuPerfil.title = "Meu Perfil";
    const extraEu = getPerfilExtra(eu.e);
    if (extraEu.avatar) {
      btnMeuPerfil.style.cssText = "padding:0;overflow:hidden;border:2px solid #1877f2;";
      btnMeuPerfil.innerHTML = `<img src="${extraEu.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      btnMeuPerfil.style.cssText = "background:#1877f2;color:#fff;font-weight:bold;font-size:13px;";
      btnMeuPerfil.textContent = iniciais;
    }
    btnMeuPerfil.onclick = () => window.abrirPerfilCubista(window.getUsuarioAtualCMS().e);
    navRight.appendChild(btnMeuPerfil);
  }

  const topSearchInput = document.querySelector(".fb-search-box input");
  if (topSearchInput) {
    topSearchInput.placeholder = "Pesquisar cubistas ou WCA ID...";
    topSearchInput.addEventListener("input", (e) => {
      const btnAm = document.querySelector('[data-tab="tab-amigos"]');
      if (btnAm) btnAm.click();
      const filtro = document.getElementById("busca-amigos-input");
      if (filtro) {
        filtro.value = e.target.value;
        window.renderListaAmigos();
      }
    });
  }
  document.querySelectorAll(".fb-left .fb-side-card > div:first-child").forEach(el => {
    el.style.cursor = "pointer";
    el.title = "Abrir meu perfil";
    el.onclick = () => window.abrirPerfilCubista(window.getUsuarioAtualCMS().e);
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    const target = btn.getAttribute("data-tab");
    if (!target) return;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".tab-view").forEach(v => v.style.display = "none");
    const view = document.getElementById(target);
    if (view) view.style.display = "block";
    if (target === "tab-amigos") window.renderListaAmigos();
    if (target === "tab-perfil") window.renderPerfil();
  });

  window.sincronizarWCA = async function(email, wcaIdInput) {
    const wcaId = (wcaIdInput || "").trim().toUpperCase();
    if (!wcaId) return alert("Digite um WCA ID válido (ex: 2024ALME13).");
    const statusEl = document.getElementById("wca-sync-status");
    if (statusEl) statusEl.textContent = "⏳ Buscando dados oficiais na WCA...";

    try {
      const baseApi = "https:" + "//www.worldcubeassociation." + "org/api/v0";
            const wcaNorm = wcaId.trim().toUpperCase();
      const todosPerfisWca = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
      const donoExistente = Object.entries(todosPerfisWca).find(([em, d]) => em.toLowerCase() !== email.toLowerCase() && ((d.wcaId || "").toUpperCase() === wcaNorm || (d.wcaData?.id || "").toUpperCase() === wcaNorm));
      if (donoExistente) {
        throw new Error("Este WCA ID já está vinculado a outra conta oficial no MS AO CUBO. Cada WCA ID é único por perfil.");
      }
      const resp = await fetch(`${baseApi}/persons/${encodeURIComponent(wcaNorm)}`);
      if (!resp.ok) throw new Error("Atleta não encontrado na base oficial.");
      const data = await resp.json();
      const p = data.person;

      const atual = window.getUsuarioAtualCMS();
      if (atual.e === email) {
        atual.w = wcaId;
        localStorage.setItem("cms_s", JSON.stringify(atual));
      }
      const listaU = JSON.parse(localStorage.getItem("cms_u") || "[]");
      const idx = listaU.findIndex(x => x.e === email);
      if (idx >= 0) { listaU[idx].w = wcaId; localStorage.setItem("cms_u", JSON.stringify(listaU)); }

      const extra = getPerfilExtra(email);
      extra.wcaData = {
        id: p.wca_id,
        nome: p.name,
        pais: p.country_iso2,
        competicoes: data.competition_count || 0,
        medalhas: data.medals || { gold: 0, silver: 0, bronze: 0 },
        recordes: data.personal_records || {}
      };
      savePerfilExtra(email, extra);

      if (statusEl) statusEl.textContent = "✅ Dados oficiais sincronizados!";
      window.renderPerfil();
    } catch (err) {
      if (statusEl) statusEl.textContent = "❌ " + err.message;
      alert("Erro ao consultar WCA: " + err.message);
    }
  };

  window.salvarDetalhesApresentacao = function(email) {
    const extra = getPerfilExtra(email);
    const bioEl = document.getElementById("edit-bio");
    if (bioEl) extra.bio = bioEl.value.trim();
    extra.country = (document.getElementById("edit-perfil-pais-wrap-val")?.value || "").trim().toUpperCase();
    extra.language = (document.getElementById("edit-perfil-idioma")?.value || "").trim().toLowerCase();
        extra.cidade = document.getElementById("edit-cidade")?.value.trim() || "";
    extra.origem = document.getElementById("edit-origem")?.value.trim() || "";
    extra.trabalho = document.getElementById("edit-trabalho")?.value.trim() || "";
    extra.estudo = document.getElementById("edit-estudo")?.value.trim() || "";
    extra.cuboMain = document.getElementById("edit-cubo")?.value.trim() || "";
    extra.nascimento = document.getElementById("edit-nascimento")?.value || "";
    extra.inicio = document.getElementById("edit-inicio")?.value.trim() || "";
    extra.clube = document.getElementById("edit-clube")?.value.trim() || "";
    extra.visibilidade = {
      cubo: document.getElementById("vis-cubo")?.checked ?? true,
      trabalho: document.getElementById("vis-trabalho")?.checked ?? true,
      estudo: document.getElementById("vis-estudo")?.checked ?? true,
      cidade: document.getElementById("vis-cidade")?.checked ?? true,
      origem: document.getElementById("vis-origem")?.checked ?? true,
      idade: document.getElementById("vis-idade")?.checked ?? true,
      inicio: document.getElementById("vis-inicio")?.checked ?? true,
      clube: document.getElementById("vis-clube")?.checked ?? true
    };
    extra.editandoBio = false;
    savePerfilExtra(email, extra);
    window.renderPerfil();
  };

  window.abrirEditorApresentacao = function(email) {
    const extra = getPerfilExtra(email);
    extra.editandoBio = true;
    savePerfilExtra(email, extra);
    window.renderPerfil();
  };

  window.fecharEditorApresentacao = function(email) {
    const extra = getPerfilExtra(email);
    extra.editandoBio = false;
    savePerfilExtra(email, extra);
    window.renderPerfil();
  };

  window.uploadImagemPerfil = function(input, tipo, email) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const extra = getPerfilExtra(email);
      extra[tipo] = e.target.result;
      savePerfilExtra(email, extra);
      window.renderPerfil();
      if (typeof renderFeed === "function") renderFeed();
      if (window.aplicarFotoPerfilGlobal) window.aplicarFotoPerfilGlobal();
    };
    reader.readAsDataURL(file);
  };

  window.alternarAmizade = function(emailAlvo) {
    const eu = window.getUsuarioAtualCMS();
    if (eu.e === emailAlvo) return;
    const meuExtra = getPerfilExtra(eu.e);
    if (!meuExtra.amigos) meuExtra.amigos = [];
    const pos = meuExtra.amigos.indexOf(emailAlvo);
    if (pos >= 0) meuExtra.amigos.splice(pos, 1);
    else meuExtra.amigos.push(emailAlvo);
    savePerfilExtra(eu.e, meuExtra);
    window.renderPerfil();
    window.renderListaAmigos();
  };

  window.abrirPerfilCubista = function(email) {
    perfilVisualizadoEmail = email;
    subAbaPerfil = "publicacoes";
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-view").forEach(v => v.style.display = "none");
    const tabP = document.getElementById("tab-perfil");
    if (tabP) tabP.style.display = "block";
    window.renderPerfil();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.mudarSubAbaPerfil = function(aba) {
    subAbaPerfil = aba;
    window.renderPerfil();
  };
  function formatarCentissegundos(cs) {
    if (!cs || cs <= 0) return "-";
    const totalSec = cs / 100;
    if (totalSec < 60) return totalSec.toFixed(2) + "s";
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2).padStart(5, "0");
    return `${mins}:${secs}`;
  }

  window.renderListaAmigos = function() {
    const grid = document.getElementById("grid-encontrar-amigos");
    if (!grid) return;
    const termo = (document.getElementById("busca-amigos-input")?.value || "").toLowerCase();
    const eu = window.getUsuarioAtualCMS();
    const meuEm = (eu.e || "").toLowerCase().trim();
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const meuPerfil = perfis[meuEm] || getPerfilExtra(eu.e);
    const meusAmigosSet = new Set((meuPerfil.amigos || []).map(a => String(a).toLowerCase().trim()));
    const minhasSolicitacoes = Array.isArray(meuPerfil.solicitacoes) ? meuPerfil.solicitacoes : [];

    // Bloco de Solicitações Recebidas (igual Facebook)
    let boxSol = document.getElementById("box-solicitacoes-recebidas-cms");
    if (!boxSol) {
      boxSol = document.createElement("div");
      boxSol.id = "box-solicitacoes-recebidas-cms";
      grid.parentNode.insertBefore(boxSol, grid);
    }

    if (minhasSolicitacoes.length > 0) {
      boxSol.innerHTML = `
        <div style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid #e4e6eb;">
          <h3 style="margin:0 0 12px;font-size:17px;color:#050505;">Solicitações de amizade (${minhasSolicitacoes.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(220px, 1fr));gap:16px;">
            ${minhasSolicitacoes.map(sol => {
              const remEm = (sol.email || sol).toLowerCase().trim();
              const remNome = sol.nome || (perfis[remEm]?.nome) || remEm.split("@")[0];
              const exRem = perfis[remEm] || {};
              const ini = remNome.split(" ").map(x => x[0] || "").join("").slice(0, 2).toUpperCase();
              const av = exRem.avatar
                ? `<img src="${exRem.avatar}" style="width:100%;height:150px;object-fit:cover;">`
                : `<div style="width:100%;height:150px;background:linear-gradient(135deg,#1877f2,#42a5f5);color:#fff;font-size:42px;font-weight:900;display:flex;align-items:center;justify-content:center;">${ini}</div>`;
              return `
                <div style="background:#fff;border:1px solid #dddfe2;border-radius:8px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,0.08);">
                  <div onclick="window.abrirPerfilCubista('${remEm}')" style="cursor:pointer;">${av}</div>
                  <div style="padding:12px;">
                    <div onclick="window.abrirPerfilCubista('${remEm}')" style="font-weight:700;font-size:15px;color:#050505;cursor:pointer;margin-bottom:8px;">${remNome}</div>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button type="button" onclick="window.aceitarSolicitacaoAmizadeCMS('${remEm}')" style="width:100%;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">Confirmar</button>
                      <button type="button" onclick="window.recusarSolicitacaoAmizadeCMS('${remEm}')" style="width:100%;background:#e4e6eb;color:#050505;border:none;padding:8px;border-radius:6px;font-weight:600;cursor:pointer;">Excluir</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    } else {
      boxSol.innerHTML = "";
    }

    const cubistas = getTodosCubistas().filter(c =>
      c.n.toLowerCase().includes(termo) || (c.w && c.w.toLowerCase().includes(termo))
    );

    grid.innerHTML = cubistas.map(c => {
      const cEm = (c.e || "").toLowerCase().trim();
      const extra = perfis[cEm] || getPerfilExtra(c.e);
      const isMe = cEm === meuEm;
      const isFriend = meusAmigosSet.has(cEm);
      const jaEnviei = Array.isArray(extra.solicitacoes) && extra.solicitacoes.some(s => (s.email || s).toLowerCase().trim() === meuEm);
      const eleMeEnviou = minhasSolicitacoes.some(s => (s.email || s).toLowerCase().trim() === cEm);

      const iniciais = c.n.split(" ").map(x => x[0] || "").join("").slice(0, 2).toUpperCase();
      const avatarHtml = extra.avatar
        ? `<img src="${extra.avatar}" style="width:100%;height:170px;object-fit:cover;">`
        : `<div style="width:100%;height:170px;background:linear-gradient(135deg,#1877f2,#42a5f5);color:#fff;font-size:48px;font-weight:900;display:flex;align-items:center;justify-content:center;">${iniciais}</div>`;

      let acaoHtml = "";
      if (isMe) {
        acaoHtml = ``;
      } else if (isFriend) {
        acaoHtml = `
          <div style="display:flex;gap:6px;">
            <button type="button" style="flex:1;background:#e7f3ff;color:#1877f2;border:none;padding:8px;border-radius:6px;font-weight:700;">✓ Amigos</button>
            <button type="button" onclick="window.desfazerAmizadeCMS('${c.e}')" title="Desfazer amizade" style="background:#e4e6eb;color:#050505;border:none;padding:8px 10px;border-radius:6px;font-weight:600;cursor:pointer;">✕</button>
          </div>
        `;
      } else if (eleMeEnviou) {
        acaoHtml = `
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="window.aceitarSolicitacaoAmizadeCMS('${c.e}')" style="flex:1;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">Confirmar</button>
            <button type="button" onclick="window.recusarSolicitacaoAmizadeCMS('${c.e}')" style="background:#e4e6eb;color:#050505;border:none;padding:8px 10px;border-radius:6px;font-weight:600;cursor:pointer;">Excluir</button>
          </div>
        `;
      } else if (jaEnviei) {
        acaoHtml = `
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" disabled style="width:100%;background:#e4e6eb;color:#65676b;border:none;padding:8px;border-radius:6px;font-weight:700;">⏳ Solicitação enviada</button>
            <button type="button" onclick="window.cancelarSolicitacaoAmizadeCMS('${c.e}')" style="width:100%;background:#f0f2f5;color:#050505;border:none;padding:6px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">Cancelar solicitação</button>
          </div>
        `;
      } else {
        acaoHtml = `<button type="button" onclick="window.enviarSolicitacaoAmizadeCMS('${c.e}')" style="width:100%;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">+ Adicionar amigo</button>`;
      }

      return `
        <div style="background:#fff;border:1px solid #dddfe2;border-radius:8px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,0.08);display:flex;flex-direction:column;">
          <div onclick="window.abrirPerfilCubista('${c.e}')" style="cursor:pointer;">${avatarHtml}</div>
          <div style="padding:12px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div onclick="window.abrirPerfilCubista('${c.e}')" style="font-weight:700;font-size:16px;color:#050505;cursor:pointer;margin-bottom:4px;display:flex;align-items:center;">${c.n}${window.renderCountryFlagCMS ? window.renderCountryFlagCMS(extra.country, "sm") : ""}</div>
              <div style="font-size:12px;color:#65676b;margin-bottom:10px;">${extra.cidade || "Comunidade MS AO CUBO"} ${c.w ? `• WCA: ${c.w}` : ""}</div>
            </div>
            ${acaoHtml}
          </div>
        </div>
      `;
    }).join("");
  };

  window.renderPerfil = function() {
    const area = document.getElementById("perfil-render-area");
    if (!area) return;
    const eu = window.getUsuarioAtualCMS();
    const todos = getTodosCubistas();
    const alvo = todos.find(x => (x.e || '').toLowerCase().trim() === (perfilVisualizadoEmail || '').toLowerCase().trim()) || eu;
    const extra = getPerfilExtra(alvo.e);
    const meuExtra = getPerfilExtra(eu.e);
    const isMe = alvo.e === eu.e;
    const isFriend = (meuExtra.amigos || []).includes(alvo.e);
    const iniciais = alvo.n.split(" ").map(x => x).join("").slice(0, 2).toUpperCase();

    const todosPosts = typeof postsCubistas !== "undefined" ? postsCubistas : JSON.parse(localStorage.getItem("cms_feed_v2") || "[]");
    const postsDoUsuario = todosPosts.filter(p => (p.autorEmail || "").toLowerCase() === (alvo.e || "").toLowerCase());
    const fotosDoUsuario = postsDoUsuario.filter(p => p.midia && p.tipoMidia === "imagem");
    const videosDoUsuario = postsDoUsuario.filter(p => p.midia && (p.tipoMidia === "video" || p.tipoMidia === "youtube"));

    const capaStyle = extra.capa
      ? `background-image:url('${extra.capa}');background-size:cover;background-position:center ${extra.capaPosY ?? 50}%;`
      : `background:linear-gradient(135deg, #1877f2 0%, #002454 100%);`;

    const avatarHtml = extra.avatar
      ? `<img src="${extra.avatar}" style="width:168px;height:168px;border-radius:50%;object-fit:cover;border:4px solid #fff;background:#fff;">`
      : `<div style="width:168px;height:168px;border-radius:50%;background:#002454;color:#fff;font-size:52px;font-weight:900;display:flex;align-items:center;justify-content:center;border:4px solid #fff;">${iniciais}</div>`;

    const meuUid = window.getMeuUidCMS ? window.getMeuUidCMS() : "";
    const alvoUid = extra.uid || alvo.uid || (window.getUidPorEmailCMS ? window.getUidPorEmailCMS(alvo.e) : "");
    const bloqueadoUid = (meuUid && alvoUid && window.ehBloqueadoEntreUidsCMS) ? window.ehBloqueadoEntreUidsCMS(meuUid, alvoUid) : false;
    const amigoUid = isMe || ((meuUid && alvoUid && window.saoAmigosPorUidCMS) ? window.saoAmigosPorUidCMS(meuUid, alvoUid) : isFriend);

    if (bloqueadoUid && !isMe) {
      area.innerHTML = `<div class="card-section" style="max-width:680px;margin:20px auto;text-align:center;padding:40px 20px;"><h3 style="margin:0 0 8px;color:#050505;">Este conteúdo não está disponível no momento</h3><p style="color:#65676b;font-size:14px;margin:0;">Este perfil está restrito ou bloqueado.</p></div>`;
      return;
    }

    let conteudoSubAba = "";

    if (subAbaPerfil === "publicacoes") {
      const wcaResumo = extra.wcaData ? `
        <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e4e6eb;font-size:13px;">
          <div>🏅 <strong>WCA ID:</strong> ${extra.wcaData.id} (${extra.wcaData.pais})</div>
          <div style="margin-top:4px;">🏆 <strong>Competições:</strong> ${extra.wcaData.competicoes}</div>
          <div style="margin-top:4px;">🥇 ${extra.wcaData.medalhas.gold} • 🥈 ${extra.wcaData.medalhas.silver} • 🥉 ${extra.wcaData.medalhas.bronze}</div>
        </div>` : "";

      const postsHtml = window.renderPostsDoPerfil ? window.renderPostsDoPerfil(postsDoUsuario, iniciais) : "";

      conteudoSubAba = `
        <div style="display:grid;grid-template-columns:380px 1fr;gap:16px;">
          <div style="position:sticky;bottom:16px;align-self:end;">${window.renderColunaEsquerdaPerfil ? window.renderColunaEsquerdaPerfil(alvo, extra, isMe, fotosDoUsuario) : ""}</div>
          <div>${postsHtml}</div>
        </div>
      `;
    }
    else if (subAbaPerfil === "sobre") {
      const recs = extra.wcaData?.recordes || {};
      const linhasWca = Object.keys(recs).map(ev => `
        <tr style="border-bottom:1px solid #e4e6eb;">
          <td style="padding:10px;font-weight:700;text-transform:uppercase;">${ev}</td>
          <td style="padding:10px;color:#1877f2;font-weight:700;">${formatarCentissegundos(recs[ev]?.single?.best)}</td>
          <td style="padding:10px;">#${recs[ev]?.single?.national_rank || "-"}</td>
          <td style="padding:10px;color:#002454;font-weight:700;">${formatarCentissegundos(recs[ev]?.average?.best)}</td>
          <td style="padding:10px;">#${recs[ev]?.average?.national_rank || "-"}</td>
        </tr>
      `).join("");

      const idadeSobre = window.calcularIdadeCubista ? window.calcularIdadeCubista(extra.nascimento) : null;
      const dataBr = extra.nascimento ? extra.nascimento.split("-").reverse().join("/") : "";
      conteudoSubAba = `
        <div class="social-card" style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-size:18px;">Sobre ${alvo.n}</h3>
            ${isMe ? `<button onclick="window.abrirEditorApresentacao('${alvo.e}')" style="padding:6px 12px;border:none;border-radius:6px;background:#e4e6eb;font-weight:700;cursor:pointer;font-size:13px;">✏️ Editar detalhes</button>` : ""}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;font-size:14px;color:#1c1e21;">
            <div>🧊 <strong>Cubo principal:</strong> ${extra.cuboMain || "Não informado"}</div>
            <div>💼 <strong>Cargo / Trabalho:</strong> ${extra.trabalho || "Não informado"}</div>
            <div>🏆 <strong>Clube / Equipe:</strong> ${extra.clube || "Não informado"}</div>
            <div>🎓 <strong>Formação:</strong> ${extra.estudo || "Não informado"}</div>
            <div>🏠 <strong>Mora em:</strong> ${extra.cidade || "Não informado"}</div>
            <div>📍 <strong>Cidade natal:</strong> ${extra.origem || "Não informado"}</div>
            <div>🎂 <strong>Idade / Nascimento:</strong> ${idadeSobre !== null ? `${idadeSobre} anos (${dataBr})` : "Não informado"}</div>
            <div>⏱️ <strong>Cubista desde:</strong> ${extra.inicio || "Não informado"}</div>
          </div>
          ${isMe ? (window.renderColunaEsquerdaPerfil ? "" : "") : ""}
        </div>
        <div class="social-card">
          <h3 style="margin:0 0 12px;font-size:18px;">Dados Oficiais WCA & Cadastro</h3>
          ${isMe ? `
            <div style="background:#f0f2f5;padding:14px;border-radius:8px;margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <input id="inp-wca-sync" value="${alvo.w || ""}" placeholder="Digite seu WCA ID (ex: 2012PONC02)" style="padding:10px 14px;border:1px solid #ccc;border-radius:6px;font-size:14px;width:240px;">
              <button onclick="window.sincronizarWCA('${alvo.e}', document.getElementById('inp-wca-sync').value)" class="btn-social-red">🔄 Puxar Dados Oficiais da API WCA</button>
              <span id="wca-sync-status" style="font-size:13px;font-weight:600;color:#1877f2;"></span>
            </div>
          ` : ""}
          ${extra.wcaData ? `
            <div style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:16px;background:#f8f9fa;padding:14px;border-radius:8px;">
              <div><strong>Nome Oficial WCA:</strong> ${extra.wcaData.nome}</div>
              <div><strong>WCA ID:</strong> ${extra.wcaData.id}</div>
              <div><strong>País:</strong> ${extra.wcaData.pais}</div>
              <div><strong>Competições:</strong> ${extra.wcaData.competicoes}</div>
              <div><strong>Medalhas:</strong> 🥇 ${extra.wcaData.medalhas.gold} | 🥈 ${extra.wcaData.medalhas.silver} | 🥉 ${extra.wcaData.medalhas.bronze}</div>
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:left;">
              <thead>
                <tr style="background:#f0f2f5;">
                  <th style="padding:10px;">Modalidade</th>
                  <th style="padding:10px;">Single PB</th>
                  <th style="padding:10px;">Rank Nac.</th>
                  <th style="padding:10px;">Average PB</th>
                  <th style="padding:10px;">Rank Nac.</th>
                </tr>
              </thead>
              <tbody>${linhasWca}</tbody>
            </table>
          ` : `<p style="color:#65676b;">Nenhum WCA ID sincronizado neste perfil ainda. ${isMe ? "Informe seu WCA ID acima para importar seus recordes oficiais!" : ""}</p>`}
        </div>
      `;
    } else if (subAbaPerfil === "amigos") {
      const listaIds = extra.amigos || [];
      const amigosObjs = todos.filter(u => listaIds.includes(u.e));
      conteudoSubAba = `
        <div class="social-card">
          <h3 style="margin:0 0 14px;font-size:18px;">Amigos (${amigosObjs.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:12px;">
            ${amigosObjs.map(am => `
              <div onclick="window.abrirPerfilCubista('${am.e}')" style="display:flex;align-items:center;gap:12px;padding:10px;border:1px solid #e4e6eb;border-radius:8px;cursor:pointer;">
                <div style="width:54px;height:54px;border-radius:8px;background:#1877f2;color:#fff;font-weight:bold;display:flex;align-items:center;justify-content:center;">${am.n.slice(0,2).toUpperCase()}</div>
                <div>
                  <div style="font-weight:700;font-size:15px;">${am.n}</div>
                  <div style="font-size:12px;color:#65676b;">${am.w || "Comunidade MS"}</div>
                </div>
              </div>
            `).join("") || `<p style="color:#65676b;">Nenhum amigo adicionado ainda. Clique no ícone de Amigos na barra superior para encontrar cubistas!</p>`}
          </div>
        </div>
      `;
    } else if (subAbaPerfil === "fotos") {
      conteudoSubAba = window.renderGaleriaComAlbuns ? window.renderGaleriaComAlbuns(extra, fotosDoUsuario) : "";
    } else if (subAbaPerfil === "videos") {
      conteudoSubAba = `
        <div class="social-card">
          <h3 style="margin:0 0 14px;font-size:18px;">Vídeos de Solves (${videosDoUsuario.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(300px, 1fr));gap:14px;">
            ${videosDoUsuario.map(v => v.tipoMidia === "video"
              ? `<video src="${v.midia}" controls style="width:100%;border-radius:8px;background:#000;"></video>`
              : `<a href="${v.midia}" target="_blank" style="display:block;padding:20px;background:#f0f2f5;border-radius:8px;font-weight:700;color:#1877f2;">▶️ Assistir Vídeo Externo</a>`
            ).join("") || `<p style="color:#65676b;">Nenhum vídeo publicado ainda.</p>`}
          </div>
        </div>
      `;
    }
    const avisoPais = (isMe && !extra.country) ? `<div style="max-width:1120px;margin:0 auto 14px;background:#fff;border:1px solid #dddfe2;border-left:4px solid #1877f2;color:#1c1e21;padding:12px 18px;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,0.06);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;"><div style="font-size:14px;"><strong>País e idioma não definidos</strong><div style="font-size:13px;color:#65676b;margin-top:2px;">Selecione seu país e idioma preferido para exibir sua bandeira no perfil.</div></div><button type="button" onclick="window.abrirEditorApresentacao('${alvo.e}')" style="background:#e7f3ff;color:#1877f2;border:none;padding:8px 16px;border-radius:6px;font-weight:700;font-size:13px;cursor:pointer;">Definir agora</button></div>` : "";
    if (extra.editandoBio && isMe && window.renderSeletorPaisCMS) setTimeout(() => window.renderSeletorPaisCMS("edit-perfil-pais-wrap", extra.country || ""), 30);
    area.innerHTML = `${avisoPais}
      <div style="background:#fff;border-radius:0 0 8px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.1);margin:-16px -16px 16px -16px;overflow:hidden;">
        <div style="max-width:1080px;margin:0 auto;">
          <div onclick="if(event.target===this && '${extra.capa || ""}' && window.abrirFotoFacebook) window.abrirFotoFacebook('${extra.capa || ""}')" title="Clique para ver a foto da capa" style="height:360px;${capaStyle}border-radius:0 0 8px 8px;position:relative;cursor:${extra.capa ? "pointer" : "default"};">
            ${isMe ? `
              <label style="position:absolute;bottom:14px;right:16px;background:#fff;color:#050505;padding:8px 14px;border-radius:6px;font-weight:600;font-size:14px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                📷 Editar foto da capa
                <input type="file" accept="image/*" style="display:none;" onchange="window.abrirModalFotoPerfilCapa(this, 'capa', '${alvo.e}')">
              </label>
            ` : ""}
          </div>

          <div style="padding:0 24px 16px;display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px;margin-top:-36px;position:relative;">
            <div style="display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap;">
              <div style="position:relative;">
                ${avatarHtml}
                ${isMe ? `
                  <label title="Trocar foto de perfil" style="position:absolute;bottom:8px;right:8px;width:36px;height:36px;border-radius:50%;background:#e4e6eb;display:flex;align-items:center;justify-content:center;cursor:pointer;border:2px solid #fff;">
                    📷
                    <input type="file" accept="image/*" style="display:none;" onchange="window.abrirModalFotoPerfilCapa(this, 'avatar', '${alvo.e}')">
                  </label>
                ` : ""}
              </div>
              <div style="padding-bottom:8px;">
                <h1 style="margin:0;font-size:28px;font-weight:800;color:#050505;">${alvo.n}</h1>
                <div style="color:#65676b;font-weight:600;font-size:15px;margin-top:2px;">
                  ${(extra.amigos || []).length} amigos ${alvo.w ? `• 🏅 WCA ID: ${alvo.w}` : ""}
                </div>
              </div>
            </div>

            <div style="padding-bottom:8px;display:flex;gap:8px;">
              ${isMe
                ? `<button onclick="window.mudarSubAbaPerfil('sobre')" style="background:#1877f2;color:#fff;border:none;padding:9px 16px;border-radius:6px;font-weight:600;cursor:pointer;">🏅 Vincular / Atualizar WCA ID</button>`
                : `<button onclick="window.alternarAmizade('${alvo.e}')" style="background:${isFriend ? "#e4e6eb" : "#1877f2"};color:${isFriend ? "#050505" : "#fff"};border:none;padding:9px 18px;border-radius:6px;font-weight:600;cursor:pointer;">${isFriend ? "✓ Amigos" : "+ Adicionar amigo"}</button>`
              }
            </div>
          </div>

          <div style="border-top:1px solid #e4e6eb;padding:0 24px;display:flex;gap:6px;overflow-x:auto;">
            ${[
              ["publicacoes", "Publicações"],
              ["sobre", "Sobre & WCA Oficial"],
              ["amigos", "Amigos"],
              ["fotos", "Fotos"],
              ["videos", "Vídeos"]
            ].map(([id, label]) => `
              <button onclick="window.mudarSubAbaPerfil('${id}')" style="padding:14px 16px;border:none;background:transparent;font-weight:600;font-size:15px;cursor:pointer;color:${subAbaPerfil === id ? "#1877f2" : "#65676b"};border-bottom:3px solid ${subAbaPerfil === id ? "#1877f2" : "transparent"};">
                ${label}
              </button>
            `).join("")}
          </div>
        </div>
      </div>

      <div style="max-width:1080px;margin:0 auto;">
        ${conteudoSubAba}
      </div>
    `;
  };

  const oldBtn = document.getElementById("btn-login-cms");
  if (oldBtn) oldBtn.style.display = "none";

  if (!document.getElementById("fb-new-msg-btn")) {
    const msgBtn = document.createElement("button");
    msgBtn.id = "fb-new-msg-btn";
    msgBtn.title = "Nova mensagem";
    msgBtn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M16.75 2.5a2.12 2.12 0 0 1 3 3L8.5 16.75l-4 1 1-4L16.75 2.5zM4 20h16v2H4v-2z"/></svg>`;
    msgBtn.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:9999;width:48px;height:48px;border-radius:50%;background:#fff;color:#050505;border:none;box-shadow:0 2px 12px rgba(0,0,0,0.2);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:0.15s;";
    msgBtn.onmouseover = () => msgBtn.style.background = "#f0f2f5";
    msgBtn.onmouseout = () => msgBtn.style.background = "#fff";
    msgBtn.onclick = () => alert("💬 Chat entre cubistas amigos em breve!");
    document.body.appendChild(msgBtn);
  }

  window.abrirConfiguracoesContaCMS = function() {
    document.getElementById("modal-config-conta-cms")?.remove();
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Jefferson", e: "jefferson@cubomagicoms.com.br" };
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const p = perfis[eu.e] || {};

    const m = document.createElement("div");
    m.id = "modal-config-conta-cms";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit;";
    m.innerHTML = `
      <form onsubmit="window.salvarConfiguracoesContaCMS(event)" style="background:#fff;width:100%;max-width:460px;border-radius:14px;padding:20px;box-shadow:0 12px 36px rgba(0,0,0,0.3);display:flex;flex-direction:column;gap:12px;max-height:90vh;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e4e6eb;padding-bottom:10px;">
          <h3 style="margin:0;font-size:18px;font-weight:800;color:#050505;">⚙️ Configurações da Conta</h3>
          <button type="button" onclick="document.getElementById('modal-config-conta-cms').remove()" style="width:32px;height:32px;border-radius:50%;border:none;background:#e4e6eb;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:12px;color:#65676b;background:#f0f2f5;padding:8px 12px;border-radius:8px;">E-mail da conta: <strong>${eu.e}</strong></div>
        <label style="font-size:12px;font-weight:700;color:#050505;">Nome de exibição
          <input id="cfg-nome" value="${(eu.n || "").replace(/"/g, "&quot;")}" required style="width:100%;margin-top:4px;padding:9px 12px;border:1px solid #ccc;border-radius:8px;font-size:14px;box-sizing:border-box;">
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label style="font-size:12px;font-weight:700;color:#050505;">Cidade / Estado
            <input id="cfg-cidade" value="${(p.cidade || "Campo Grande, MS").replace(/"/g, "&quot;")}" style="width:100%;margin-top:4px;padding:9px 12px;border:1px solid #ccc;border-radius:8px;font-size:13px;box-sizing:border-box;">
          </label>
          <label style="font-size:12px;font-weight:700;color:#050505;">ID WCA Oficial
            <input id="cfg-wca" value="${(p.wcaId || "").replace(/"/g, "&quot;")}" placeholder="Ex: 2023SILV01" style="width:100%;margin-top:4px;padding:9px 12px;border:1px solid #ccc;border-radius:8px;font-size:13px;box-sizing:border-box;">
          </label>
        </div>
        <label style="font-size:12px;font-weight:700;color:#050505;">Biografia do Cubista
          <textarea id="cfg-bio" rows="2" style="width:100%;margin-top:4px;padding:9px 12px;border:1px solid #ccc;border-radius:8px;font-size:13px;box-sizing:border-box;">${(p.bio || "").replace(/</g, "&lt;")}</textarea>
        </label>
        <label style="font-size:12px;font-weight:700;color:#050505;">Alterar Senha (deixe em branco para manter)
          <input id="cfg-senha" type="password" placeholder="Nova senha..." style="width:100%;margin-top:4px;padding:9px 12px;border:1px solid #ccc;border-radius:8px;font-size:13px;box-sizing:border-box;">
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;border-top:1px solid #e4e6eb;">
          <button type="button" onclick="localStorage.removeItem('cms_reels_vistos_v2');alert('✅ Histórico de Reels limpo!')" style="flex:1;padding:8px;border:none;border-radius:8px;background:#f0f2f5;color:#050505;font-size:12px;font-weight:700;cursor:pointer;">🔄 Resetar Reels vistos</button>
          <button type="button" onclick="window.sairDaContaCMS()" style="flex:1;padding:8px;border:none;border-radius:8px;background:#fee2e2;color:#dc2626;font-size:12px;font-weight:800;cursor:pointer;">🚪 Sair da Conta</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;border-top:1px solid #e4e6eb;">
          <button type="button" onclick="window.exportarMeusDadosLGPDCMS()" style="flex:1;padding:8px;border:1px solid #1877f2;border-radius:8px;background:#e7f3ff;color:#1877f2;font-size:12px;font-weight:700;cursor:pointer;">📥 Baixar meus dados (LGPD)</button>
          <button type="button" onclick="if(confirm('Tem certeza que deseja excluir permanentemente sua conta e dados?'))window.excluirMinhaContaLGPDCMS()" style="flex:1;padding:8px;border:1px solid #dc2626;border-radius:8px;background:#fff;color:#dc2626;font-size:12px;font-weight:700;cursor:pointer;">🗑️ Excluir minha conta</button>
        </div>
        <button type="submit" style="padding:11px;border:none;border-radius:8px;background:#1877f2;color:#fff;font-size:14px;font-weight:800;cursor:pointer;">Salvar Alterações</button>
      </form>
    `;
    document.body.appendChild(m);
  };

  window.salvarConfiguracoesContaCMS = async function(e) {
    e.preventDefault();
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Jefferson", e: "jefferson@cubomagicoms.com.br" };
    const novoNome = document.getElementById("cfg-nome").value.trim() || eu.n;
    const cidade = document.getElementById("cfg-cidade").value.trim();
    const wcaId = document.getElementById("cfg-wca").value.trim().toUpperCase();
    const bio = document.getElementById("cfg-bio").value.trim();
    const novaSenhaRaw = document.getElementById("cfg-senha").value.trim();
    const novaSenha = (novaSenhaRaw && window.gerarHashSenhaCMS) ? await window.gerarHashSenhaCMS(novaSenhaRaw) : novaSenhaRaw;

    eu.n = novoNome;
    localStorage.setItem("cms_user_logado", JSON.stringify(eu));

    const usuarios = JSON.parse(localStorage.getItem("cms_usuarios_v1") || "[]");
    const uIdx = usuarios.findIndex(u => (u.e || "").toLowerCase() === (eu.e || "").toLowerCase());
    if (uIdx !== -1) {
      usuarios[uIdx].n = novoNome;
      if (novaSenha) usuarios[uIdx].s = novaSenha;
    } else {
      usuarios.push({ n: novoNome, e: eu.e, s: novaSenha || "" });
    }
    localStorage.setItem("cms_usuarios_v1", JSON.stringify(usuarios));

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    perfis[eu.e] = { ...(perfis[eu.e] || {}), cidade, wcaId, bio };
    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));

    document.getElementById("modal-config-conta-cms")?.remove();
    if (typeof renderPerfilUsuario === "function") renderPerfilUsuario();
    if (typeof renderFeed === "function") renderFeed();
    alert("✅ Configurações salvas com sucesso!");
  };

  window.sairDaContaCMS = function() {
    
    localStorage.removeItem("cms_user_logado");
    sessionStorage.clear();
    document.getElementById("modal-config-conta-cms")?.remove();
    localStorage.removeItem("cms_s");
    localStorage.setItem("cms_deslogado", "1");
    window.location.reload();
  };

  // Injeta barra de Configuracoes & Sair da Conta no topo do Perfil
  setInterval(() => {
    const vp = document.getElementById("view-perfil");
    if (vp && vp.style.display === "block" && !document.getElementById("perfil-bar-config-sair")) {
      const bar = document.createElement("div");
      bar.id = "perfil-bar-config-sair";
      bar.style.cssText = "max-width:1080px;margin:0 auto 12px auto;display:flex;justify-content:flex-end;gap:10px;padding:0 12px;";
      bar.innerHTML = `
        <button type="button" onclick="window.abrirConfiguracoesContaCMS()" style="padding:8px 16px;border-radius:8px;border:none;background:#e4e6eb;color:#050505;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">⚙️ Configurações da Conta</button>
        <button type="button" onclick="window.sairDaContaCMS()" style="padding:8px 16px;border-radius:8px;border:none;background:#fee2e2;color:#dc2626;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:6px;">🚪 Sair da Conta</button>
      `;
      vp.prepend(bar);
    }
  }, 500);


  window.abrirCentralAjudaSuporteCMS = function(abaInicial = "faq") {
    document.getElementById("modal-ajuda-suporte-cms")?.remove();
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Cubista", e: "" };
    const m = document.createElement("div");
    m.id = "modal-ajuda-suporte-cms";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.68);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit;";

    const faqs = [
      { p: "1. Como vinculo meu WCA ID oficial no meu perfil?", r: "Acesse seu Perfil, clique no botão azul 'Vincular / Atualizar WCA ID' (ou abra Configurações e privacidade no menu superior direito) e digite seu código WCA (ex: 2024ALME13). Seus tempos oficiais e competições são sincronizados automaticamente." },
      { p: "2. Como publico um tempo (Solve) ou vídeo no Feed?", r: "Na caixa 'No que você está treinando hoje?' no topo do Feed, escreva seu comentário, clique em 'Tempo / PB' para anexar a modalidade e o tempo exato, ou em 'Foto / Vídeo' para enviar mídia ou colar um link do YouTube." },
      { p: "3. Como funcionam os Reels de Speedcubing?", r: "Clique no ícone de Reels na barra superior para assistir a vídeos curtos verticais (9:16). Role a rodinha do mouse para baixo ou deslize no celular para trocar de vídeo, ou clique em '+ Criar Reel' para publicar seus próprios vídeos." },
      { p: "4. Como publicar Stories com música ou gravar na hora?", r: "No topo do Feed, clique em 'Criar story'. Você pode escolher uma foto ou vídeo do dispositivo, usar a câmera ao vivo ou pesquisar uma música para tocar junto com o seu Story por 24 horas." },
      { p: "5. Como anunciar ou comprar cubos no Marketplace?", r: "Clique no ícone de loja (Marketplace) na barra superior, clique em '+ Vender Cubo', informe o modelo, estado de conservação, preço e fotos para negociar diretamente com outros cubistas." },
      { p: "6. Como altero minha senha, nome ou foto de capa?", r: "Clique na sua foto no canto superior direito -> 'Configurações e privacidade' para editar nome, cidade, biografia, WCA ID e senha. Para capa ou avatar, passe o mouse sobre a imagem no seu Perfil e clique em 'Editar'." },
      { p: "7. O MS AO CUBO é gratuito?", r: "Sim! O MS AO CUBO é uma plataforma comunitária gratuita criada para conectar cubistas de Mato Grosso do Sul, do Brasil e do mundo inteiro." }
    ];

    const faqHtml = faqs.map(f => `
      <details style="background:#f0f2f5;border-radius:10px;padding:12px 14px;cursor:pointer;">
        <summary style="font-weight:800;font-size:14px;color:#050505;outline:none;">${f.p}</summary>
        <p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:#333;">${f.r}</p>
      </details>
    `).join("");

    const termosHtml = `
      <div style="font-size:13px;line-height:1.6;color:#222;display:flex;flex-direction:column;gap:10px;">
        <div style="background:#e7f3ff;padding:10px 12px;border-radius:8px;color:#1877f2;font-weight:700;">Última atualização: Novembro de 2026 • Plataforma MS AO CUBO (ACMS)</div>
        <h4 style="margin:4px 0 0;font-size:15px;">1. Aceitação e Finalidade da Plataforma</h4>
        <p style="margin:0;">O <strong>MS AO CUBO</strong> é uma rede social dedicada à comunidade de cubo mágico e speedcubing, permitindo o compartilhamento de resultados, vídeos, eventos, treinos e trocas entre praticantes.</p>
        <h4 style="margin:4px 0 0;font-size:15px;">2. Coleta e Uso de Dados Pessoais</h4>
        <p style="margin:0;">Coletamos apenas as informações fornecidas voluntariamente no cadastro e perfil (nome, e-mail, cidade, foto de perfil, publicações e WCA ID). Seus dados não são vendidos nem repassados a terceiros para fins comerciais.</p>
        <h4 style="margin:4px 0 0;font-size:15px;">3. Integração com Dados Públicos da WCA</h4>
        <p style="margin:0;">Ao vincular um WCA ID, resultados oficiais de competições públicas da World Cube Association podem ser exibidos no seu perfil e nos rankings da comunidade.</p>
        <h4 style="margin:4px 0 0;font-size:15px;">4. Conduta da Comunidade e Conteúdo</h4>
        <p style="margin:0;">É proibido publicar conteúdo ofensivo, spam, anúncios fraudulentos no Marketplace ou materiais que violem direitos autorais. A moderação poderá remover conteúdos que descumpram estas diretrizes.</p>
        <h4 style="margin:4px 0 0;font-size:15px;">5. Direitos do Usuário e Exclusão</h4>
        <p style="margin:0;">Você pode editar suas informações a qualquer momento em <em>Configurações e privacidade</em> ou solicitar a exclusão completa da sua conta pelo e-mail oficial <strong>aocuboms@gmail.com</strong>.</p>
      </div>
    `;

    m.innerHTML = `
      <div style="background:#fff;width:100%;max-width:640px;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,0.32);display:flex;flex-direction:column;max-height:88vh;overflow:hidden;">
        <div style="padding:16px 20px;border-bottom:1px solid #e4e6eb;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:36px;height:36px;border-radius:50%;background:#e7f3ff;color:#1877f2;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;">?</span>
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:800;color:#050505;">Central de Ajuda, Suporte e Privacidade</h3>
              <div style="font-size:12px;color:#65676b;">MS AO CUBO • Comunidade Oficial de Speedcubing</div>
            </div>
          </div>
          <button type="button" onclick="document.getElementById('modal-ajuda-suporte-cms').remove()" style="width:34px;height:34px;border-radius:50%;border:none;background:#e4e6eb;font-weight:bold;cursor:pointer;font-size:15px;">✕</button>
        </div>

        <div style="display:flex;gap:8px;padding:12px 20px;background:#f8f9fa;border-bottom:1px solid #e4e6eb;">
          <button type="button" id="tab-btn-faq" onclick="document.getElementById('box-faq-cms').style.display='flex';document.getElementById('box-termos-cms').style.display='none';this.style.background='#1877f2';this.style.color='#fff';document.getElementById('tab-btn-termos').style.background='#e4e6eb';document.getElementById('tab-btn-termos').style.color='#050505';" style="padding:8px 16px;border-radius:20px;border:none;font-size:13px;font-weight:700;cursor:pointer;background:#1877f2;color:#fff;">❓ Dúvidas Frequentes (FAQ)</button>
          <button type="button" id="tab-btn-termos" onclick="document.getElementById('box-faq-cms').style.display='none';document.getElementById('box-termos-cms').style.display='block';this.style.background='#1877f2';this.style.color='#fff';document.getElementById('tab-btn-faq').style.background='#e4e6eb';document.getElementById('tab-btn-faq').style.color='#050505';" style="padding:8px 16px;border-radius:20px;border:none;font-size:13px;font-weight:700;cursor:pointer;background:#e4e6eb;color:#050505;">📜 Termos e Privacidade</button>
        </div>

        <div style="padding:18px 20px;overflow-y:auto;flex:1;">
          <div id="box-faq-cms" style="display:flex;flex-direction:column;gap:10px;">${faqHtml}</div>
          <div id="box-termos-cms" style="display:none;">${termosHtml}</div>
        </div>

        <div style="padding:14px 20px;background:#f0f2f5;border-top:1px solid #dddfe2;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <div style="font-size:12px;color:#65676b;font-weight:700;">Precisa de atendimento direto da equipe?</div>
            <div style="font-size:14px;font-weight:800;color:#1877f2;">✉️ aocuboms@gmail.com</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="navigator.clipboard.writeText('aocuboms@gmail.com');alert('✅ E-mail aocuboms@gmail.com copiado!')" style="padding:8px 14px;border-radius:8px;border:1px solid #ccc;background:#fff;color:#050505;font-size:12px;font-weight:700;cursor:pointer;">📋 Copiar e-mail</button>
            <a href="mailto:aocuboms@://gmail.com{encodeURIComponent(eu.n || 'Cubista')}" style="padding:8px 14px;border-radius:8px;border:none;background:#1877f2;color:#fff;font-size:12px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">Enviar E-mail ↗</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  
  function garantirAvatarMenuTopo() {
    const navRight = document.querySelector(".fb-nav-right");
    if (!navRight) return;
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e) {
      document.getElementById("cms-top-account-btn")?.remove();
      return;
    }
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const av = perfis[eu.e]?.avatar || "";
    const ini = (eu.n || "JF").split(" ").map(x => x[0]).slice(0, 2).join("").toUpperCase();

    let btn = document.getElementById("cms-top-account-btn");
    if (!btn) {
      btn = document.createElement("div");
      btn.id = "cms-top-account-btn";
      btn.style.cssText = "position:relative;width:40px;height:40px;cursor:pointer;flex-shrink:0;margin-left:4px;";
      btn.onclick = (ev) => window.toggleMenuContaFacebook(ev);
      navRight.appendChild(btn);
    }
    const htmlNovo = `
      <div title="Conta" style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:#1877f2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;border:1px solid #dddfe2;">
        ${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;">` : ini}
      </div>
      <span style="position:absolute;bottom:-2px;right:-2px;width:15px;height:15px;border-radius:50%;background:#e4e6eb;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:9px;color:#050505;font-weight:900;">▼</span>
    `;
    if (btn.getAttribute("data-av") !== (av || ini)) {
      btn.innerHTML = htmlNovo;
      btn.setAttribute("data-av", av || ini);
    }
  }
  setInterval(garantirAvatarMenuTopo, 600);
  document.addEventListener("DOMContentLoaded", garantirAvatarMenuTopo);

  window.toggleMenuContaFacebook = function(e) {
    if (e) e.stopPropagation();
    const existente = document.getElementById("fb-account-dropdown");
    if (existente) { existente.remove(); return; }

    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Jefferson", e: "jefferson@cubomagicoms.com.br" };
    const iniciais = (eu.n || "JF").split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
    const avatarHtml = window.getAvatarUsuarioCMS
      ? window.getAvatarUsuarioCMS(eu.e, eu.n, iniciais, 40, "#1877f2")
      : `<div style="width:40px;height:40px;border-radius:50%;background:#1877f2;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;">${iniciais}</div>`;

    const menu = document.createElement("div");
    menu.id = "fb-account-dropdown";
    menu.onclick = (ev) => ev.stopPropagation();
    menu.style.cssText = "position:fixed;top:56px;right:16px;width:330px;background:#fff;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,0.22);border:1px solid #e4e6eb;z-index:999999;padding:12px;font-family:inherit;color:#050505;";

    const itemStyle = "width:100%;display:flex;align-items:center;gap:12px;padding:10px;border:none;background:transparent;border-radius:8px;cursor:pointer;text-align:left;font-size:14px;font-weight:600;color:#050505;transition:0.15s;";
    const iconBg = "width:36px;height:36px;border-radius:50%;background:#e4e6eb;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;";

    menu.innerHTML = `
      <div onclick="document.getElementById('fb-account-dropdown').remove();const u=window.getUsuarioAtualCMS?window.getUsuarioAtualCMS():null;if(u&&u.e&&window.abrirPerfilCubista){window.abrirPerfilCubista(u.e);}else{document.querySelectorAll('.tab-view').forEach(v=>v.style.display='none');const vp=document.getElementById('view-perfil');if(vp){vp.style.display='block';if(window.renderPerfilUsuario)window.renderPerfilUsuario();}}" style="padding:10px;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,0.1);margin-bottom:10px;cursor:pointer;background:#fff;" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='#fff'">
        <div style="display:flex;align-items:center;gap:10px;">
          ${avatarHtml}
          <div style="min-width:0;">
            <div style="font-weight:800;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${eu.n}</div>
            <div style="font-size:12px;color:#1877f2;font-weight:700;">Ver seu perfil</div>
          </div>
        </div>
      </div>

      <button type="button" onclick="document.getElementById('fb-account-dropdown').remove();window.abrirConfiguracoesContaCMS()" style="${itemStyle}" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
        <span style="${iconBg}">⚙️</span>
        <span style="flex:1;">Configurações e privacidade</span>
        <span style="color:#65676b;font-size:18px;">›</span>
      </button>

      <button type="button" onclick="document.getElementById('fb-account-dropdown').remove();window.alternarModoEscuroCMS()" style="${itemStyle}" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
        <span style="${iconBg}">🌙</span>
        <span style="flex:1;">Tela e acessibilidade</span>
        <span style="color:#65676b;font-size:12px;font-weight:700;">Alternar</span>
      </button>

      <button type="button" onclick="document.getElementById('fb-account-dropdown').remove();window.abrirCentralAjudaSuporteCMS()" style="${itemStyle}" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
        <span style="${iconBg}">❓</span>
        <span style="flex:1;">Ajuda e suporte</span>
        <span style="color:#65676b;font-size:18px;">›</span>
      </button>

      <div style="height:1px;background:#e4e6eb;margin:6px 0;"></div>

      <button type="button" onclick="document.getElementById('fb-account-dropdown').remove();window.sairDaContaCMS()" style="${itemStyle}" onmouseover="this.style.background='#fee2e2'" onmouseout="this.style.background='transparent'">
        <span style="${iconBg}">🚪</span>
        <span style="flex:1;color:#dc2626;font-weight:700;">Sair</span>
      </button>
    `;
    document.body.appendChild(menu);
  };

  window.alternarModoEscuroCMS = function() {
    const ativo = document.body.classList.toggle("cms-dark-mode");
    let st = document.getElementById("cms-dark-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "cms-dark-style";
      st.textContent = "body.cms-dark-mode{filter:invert(0.9) hue-rotate(180deg);background:#18191a;} body.cms-dark-mode img, body.cms-dark-mode video, body.cms-dark-mode iframe{filter:invert(1) hue-rotate(180deg);}";
      document.head.appendChild(st);
    }
    localStorage.setItem("cms_dark_mode", ativo ? "1" : "0");
  };
  if (localStorage.getItem("cms_dark_mode") === "1") setTimeout(window.alternarModoEscuroCMS, 200);

  document.addEventListener("click", () => document.getElementById("fb-account-dropdown")?.remove());

  // Conecta o clique do avatar no topo direito ao Menu Conta estilo Facebook
  setInterval(() => {
    const navRight = document.querySelector(".fb-nav-right");
    if (!navRight) return;
    const ultimoItem = navRight.lastElementChild;
    if (ultimoItem && !ultimoItem.dataset.fbMenuBound) {
      ultimoItem.dataset.fbMenuBound = "1";
      ultimoItem.style.cursor = "pointer";
      ultimoItem.title = "Conta";
      ultimoItem.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.toggleMenuContaFacebook(e);
      }, true);
    }
  }, 600);

  function atualizarIdentidadeNaTelaCMS() {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e) return;
    const partes = (eu.n || "Cubista").trim().split(" ");
    const primeiro = partes || "Cubista";
    const ini = partes.map(p => p || "").slice(0, 2).join("").toUpperCase();

    const inpPost = document.querySelector("#tab-feed input[placeholder*='treinando hoje']");
    if (inpPost) inpPost.placeholder = `No que você está treinando hoje, ${primeiro}?`;

    document.querySelectorAll(".fb-left a, .fb-left div").forEach(el => {
      if (el.children.length === 0 && el.textContent.trim() === "Jefferson" && eu.e !== "jefferson@cubomagicoms.com.br") {
        el.textContent = primeiro;
      }
      if (el.children.length === 0 && el.textContent.trim() === "JF" && eu.e !== "jefferson@cubomagicoms.com.br") {
        el.textContent = ini;
      }
    });
  }
  setTimeout(atualizarIdentidadeNaTelaCMS, 300);
  setTimeout(atualizarIdentidadeNaTelaCMS, 1000);
})();
