(function() {
  window.sairDaContaCMS = function() {
    localStorage.removeItem("cms_user_logado");
    localStorage.removeItem("cms_s");
    localStorage.setItem("cms_deslogado", "1");
    document.getElementById("fb-account-dropdown")?.remove();
    document.getElementById("modal-config-conta-cms")?.remove();
    window.mostrarTelaLoginFacebookCMS();
  };

  window.entrarNaContaCMS = function(usuarioObj) {
    localStorage.removeItem("cms_deslogado");
    const uidExist = usuarioObj.uid || (window.getUidPorEmailCMS ? window.getUidPorEmailCMS(usuarioObj.e) : "") || (window.gerarNovoUidCMS ? window.gerarNovoUidCMS() : "");
    const uSeguro = {
      uid: uidExist,
      n: usuarioObj.n || "Cubista MS",
      e: (usuarioObj.e || "cubista@msaocubo.com").toLowerCase().trim(),
      w: usuarioObj.w || ""
    };
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    if (!perfis[uSeguro.e]) {
      perfis[uSeguro.e] = {
        uid: uSeguro.uid,
        nome: uSeguro.n,
        email: uSeguro.e,
        bio: "Membro da comunidade MS AO CUBO 🧊",
        cuboPrincipal: "3x3x3",
        trabalho: "",
        estudo: "",
        cidade: "Campo Grande, MS",
        origem: "Campo Grande, MS",
        country: usuarioObj.country || "",
        language: usuarioObj.language || "",
        wcaId: "",
        amigos: [],
        solicitacoes: []
      };
      localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    }
    localStorage.setItem("cms_user_logado", JSON.stringify(uSeguro));
    localStorage.setItem("cms_s", JSON.stringify(uSeguro));
    const listaU = JSON.parse(localStorage.getItem("cms_u") || "[]");
    if (!listaU.some(u => (u.e || "").toLowerCase() === uSeguro.e)) {
      listaU.push(uSeguro);
      localStorage.setItem("cms_u", JSON.stringify(listaU));
    }
    let recentes = JSON.parse(localStorage.getItem("cms_contas_recentes_v1") || "[]");
    const vistosE = new Set();
    recentes = recentes.filter(c => {
      const k = (c.e || "").toLowerCase().trim();
      if (!k || vistosE.has(k)) return false;
      vistosE.add(k);
      return true;
    });
    localStorage.setItem("cms_contas_recentes_v1", JSON.stringify(recentes));
    const filtradas = [usuarioObj, ...recentes.filter(c => c.e !== usuarioObj.e)].slice(0, 4);
    localStorage.setItem("cms_contas_recentes_v1", JSON.stringify(filtradas));
    document.getElementById("cms-login-screen")?.remove();
    window.location.reload();
  };

  window.selecionarLoginRecenteIdx = function(idx) {
    const recentes = JSON.parse(localStorage.getItem("cms_contas_recentes_v1") || "[]");
    const c = recentes[idx];
    if (!c) return;
    const usuarios = JSON.parse(localStorage.getItem("cms_usuarios_v1") || "[]");
    const achado = usuarios.find(u => (u.e || "").toLowerCase() === (c.e || "").toLowerCase());
    if (achado && achado.s) {
      const inpEmail = document.getElementById("login-cms-email");
      const inpSenha = document.getElementById("login-cms-senha");
      if (inpEmail) inpEmail.value = achado.e;
      if (inpSenha) { inpSenha.value = ""; inpSenha.focus(); }
      return;
    }
    window.entrarNaContaCMS(c);
  };

  window.mostrarTelaLoginFacebookCMS = function() {
    document.getElementById("cms-login-screen")?.remove();
    const recentes = JSON.parse(localStorage.getItem("cms_contas_recentes_v1") || "[]");
    if (!recentes.length) {
      recentes.push({ n: "Jefferson Feitosa Almeida", e: "jefferson@cubomagicoms.com.br" });
      localStorage.setItem("cms_contas_recentes_v1", JSON.stringify(recentes));
    }

    const cardsRecentesHtml = recentes.map((c, idx) => {
      const partes = (c.n || "JF").trim().split(" ");
      const ini = partes.map(p => p[0] || "").slice(0, 2).join("").toUpperCase();
      const primeiroNome = partes[0] || "Cubista";
      const av = window.getAvatarUsuarioCMS
        ? window.getAvatarUsuarioCMS(c.e, c.n, ini, 110, "#1877f2")
        : `<div style="width:110px;height:110px;border-radius:10px;background:#1877f2;color:#fff;font-size:34px;font-weight:900;display:flex;align-items:center;justify-content:center;">${ini}</div>`;
      return `<div onclick="window.selecionarLoginRecenteIdx(${idx})" style="width:140px;background:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.12);overflow:hidden;cursor:pointer;text-align:center;border:1px solid #dddfe2;"><div style="padding:14px 14px 6px;display:flex;justify-content:center;">${av}</div><div style="padding:8px 10px 12px;font-size:14px;font-weight:700;color:#1c1e21;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${primeiroNome}</div></div>`;
    }).join("");

    const wrap = document.createElement("div");
    wrap.id = "cms-login-screen";
    wrap.style.cssText = "position:fixed;inset:0;background:#f0f2f5;z-index:9999999;overflow-y:auto;display:flex;flex-direction:column;justify-content:space-between;font-family:inherit;";
    wrap.innerHTML = `<div style="max-width:980px;width:100%;margin:auto;padding:40px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:36px;"><div style="flex:1;min-width:290px;"><div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:12px;"><span style="background:#1877f2;color:#fff;font-weight:900;font-size:28px;padding:6px 16px;border-radius:12px;">CMS</span><span style="font-size:32px;font-weight:900;color:#1877f2;">MS AO CUBO</span></div><h2 style="margin:0 0 8px;font-size:24px;font-weight:600;color:#1c1e21;">Logins recentes</h2><p style="margin:0 0 20px;font-size:15px;color:#606770;">Clique na sua foto ou entre com outra conta.</p><div style="display:flex;gap:14px;flex-wrap:wrap;">${cardsRecentesHtml}</div></div><div style="width:100%;max-width:396px;background:#fff;border-radius:12px;padding:20px;box-shadow:0 4px 16px rgba(0,0,0,0.12);display:flex;flex-direction:column;gap:12px;"><form onsubmit="window.processarLoginFacebookCMS(event)" style="display:flex;flex-direction:column;gap:12px;"><input id="login-cms-email" type="email" required placeholder="E-mail do cubista" style="padding:14px 16px;border:1px solid #dddfe2;border-radius:8px;font-size:16px;"><input id="login-cms-senha" type="password" required placeholder="Senha" style="padding:14px 16px;border:1px solid #dddfe2;border-radius:8px;font-size:16px;"><button type="submit" style="padding:13px;background:#1877f2;color:#fff;border:none;border-radius:8px;font-size:19px;font-weight:800;cursor:pointer;">Entrar</button></form><a href="#" onclick="event.preventDefault();window.mostrarToastCMS('Para recuperar senha, envie e-mail para aocuboms@gmail.com','info')" style="text-align:center;color:#1877f2;font-size:14px;font-weight:600;text-decoration:none;">Esqueceu a senha?</a><div style="height:1px;background:#dadde1;margin:4px 0;"></div><div style="text-align:center;"><button type="button" onclick="window.abrirCadastroFacebookCMS()" style="padding:13px 22px;background:#42b72a;color:#fff;border:none;border-radius:8px;font-size:16px;font-weight:800;cursor:pointer;">Criar nova conta</button></div></div></div><footer style="background:#fff;padding:18px 20px;border-top:1px solid #dddfe2;text-align:center;font-size:12px;color:#737373;">MS AO CUBO (ACMS) © 2026 • Suporte: <strong>aocuboms@gmail.com</strong></footer>`;
    document.body.appendChild(wrap);
  };

  window.processarLoginFacebookCMS = async function(e) {
    e.preventDefault();
    const email = document.getElementById("login-cms-email").value.trim().toLowerCase();
    const senha = document.getElementById("login-cms-senha").value.trim();
    const usuarios = JSON.parse(localStorage.getItem("cms_usuarios_v1") || "[]");
    const achado = usuarios.find(u => (u.e || "").toLowerCase() === email);
    if (achado) {
      const okSenha = window.verificarSenhaCMS ? await window.verificarSenhaCMS(senha, achado.s) : (achado.s === senha);
      if (achado.s && !okSenha) return window.mostrarToastCMS("Senha incorreta! Tente novamente.", "erro");
      return window.entrarNaContaCMS({ n: achado.n, e: achado.e });
    }
    const nomeAuto = email.split("@").replace(/[._]/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    window.entrarNaContaCMS({ n: nomeAuto, e: email });
  };

  window.abrirCadastroFacebookCMS = function() {
    document.getElementById("modal-cadastro-cms")?.remove();
    const m = document.createElement("div");
    m.id = "modal-cadastro-cms";
    m.style.cssText = "position:fixed;inset:0;background:rgba(255,255,255,0.85);z-index:10000000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit;";
    m.innerHTML = `<form onsubmit="window.concluirCadastroFacebookCMS(event)" style="background:#fff;width:100%;max-width:432px;border-radius:12px;padding:20px;box-shadow:0 8px 28px rgba(0,0,0,0.22);border:1px solid #dddfe2;display:flex;flex-direction:column;gap:12px;"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #dadde1;padding-bottom:10px;"><div><h2 style="margin:0;font-size:24px;font-weight:900;color:#1c1e21;">Cadastre-se</h2><div style="font-size:13px;color:#606770;">Crie seu perfil independente no MS AO CUBO.</div></div><button type="button" onclick="document.getElementById('modal-cadastro-cms').remove()" style="width:32px;height:32px;border-radius:50%;border:none;background:#e4e6eb;font-weight:bold;cursor:pointer;">✕</button></div><input id="cad-cms-nome" required placeholder="Nome completo" style="padding:11px 14px;border:1px solid #ccd0d5;border-radius:8px;font-size:15px;"><input id="cad-cms-email" type="email" required placeholder="E-mail" style="padding:11px 14px;border:1px solid #ccd0d5;border-radius:8px;font-size:15px;"><input id="cad-cms-senha" type="password" required placeholder="Nova senha" style="padding:11px 14px;border:1px solid #ccd0d5;border-radius:8px;font-size:15px;"><input id="cad-cms-cidade" placeholder="Cidade / Estado (ex: Campo Grande, MS)" style="padding:11px 14px;border:1px solid #ccd0d5;border-radius:8px;font-size:14px;"><input id="cad-cms-wca" placeholder="WCA ID (opcional - ex: 2024ALME13)" style="padding:11px 14px;border:1px solid #ccd0d5;border-radius:8px;font-size:14px;"><div id="cad-cms-pais-wrap"></div><div id="cad-cms-idioma-wrap"></div><button type="submit" style="margin-top:4px;padding:12px;background:#00a400;color:#fff;border:none;border-radius:8px;font-size:17px;font-weight:800;cursor:pointer;">Cadastre-se</button></form>`;
    document.body.appendChild(m);
    if(window.renderSeletorPaisCMS) window.renderSeletorPaisCMS("cad-cms-pais-wrap","");
    const iw=document.getElementById("cad-cms-idioma-wrap"); if(iw&&window.renderSeletorIdiomaCMS) iw.innerHTML=window.renderSeletorIdiomaCMS("cad-cms-idioma","");
  };

  window.concluirCadastroFacebookCMS = async function(e) {
    e.preventDefault();
    const n = document.getElementById("cad-cms-nome").value.trim();
    const email = document.getElementById("cad-cms-email").value.trim().toLowerCase();
    const sRaw = document.getElementById("cad-cms-senha").value.trim();
    const s = window.gerarHashSenhaCMS ? await window.gerarHashSenhaCMS(sRaw) : sRaw;
    const cidade = (document.getElementById("cad-cms-cidade")?.value || "Campo Grande, MS").trim();
    const wcaId = (document.getElementById("cad-cms-wca")?.value || "").trim().toUpperCase();
    const country = (document.getElementById("cad-cms-pais-wrap-val")?.value || "").trim().toUpperCase();
    const language = (document.getElementById("cad-cms-idioma")?.value || "").trim().toLowerCase();

    const usuarios = JSON.parse(localStorage.getItem("cms_usuarios_v1") || "[]").filter(u => (u.e || "").toLowerCase() !== email);
    usuarios.push({ n, e: email, s, w: wcaId, country, language });
    localStorage.setItem("cms_usuarios_v1", JSON.stringify(usuarios));

    const listaU = JSON.parse(localStorage.getItem("cms_u") || "[]").filter(u => (u.e || "").toLowerCase() !== email);
    listaU.push({ n, e: email, s, w: wcaId, country, language });
    localStorage.setItem("cms_u", JSON.stringify(listaU));

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    perfis[email] = {
      uid: (window.gerarNovoUidCMS ? window.gerarNovoUidCMS() : ""),
      nome: n,
      email: email,
      avatar: "",
      capa: "",
      bio: "Novo(a) membro(a) da comunidade MS AO CUBO! 🧊",
      cuboPrincipal: "3x3x3",
      trabalho: "",
      estudo: "",
      cidade: cidade,
      origem: cidade,
      country,
      language,
      wcaId: wcaId,
      amigos: [],
      solicitacoes: []
    };
    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));

    document.getElementById("modal-cadastro-cms")?.remove();
    window.entrarNaContaCMS({ n, e: email, w: wcaId, country, language });
  };

  const temSessao = JSON.parse(localStorage.getItem("cms_user_logado") || localStorage.getItem("cms_s") || "null");
  if (!temSessao || !temSessao.e || localStorage.getItem("cms_deslogado") === "1") {
    localStorage.setItem("cms_deslogado", "1");
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", window.mostrarTelaLoginFacebookCMS);
    } else {
      window.mostrarTelaLoginFacebookCMS();
    }
  }

  const origGetUser = window.getUsuarioAtualCMS;
  window.getUsuarioAtualCMS = function() {
    if (localStorage.getItem("cms_deslogado") === "1") return { n: "", e: "", w: "" };
    const logado = JSON.parse(localStorage.getItem("cms_user_logado") || localStorage.getItem("cms_s") || "null");
    if (logado && logado.e) return logado;
    return { n: "", e: "", w: "" };
  };
  setInterval(() => {
    const s = localStorage.getItem("cms_s");
    if (s) {
      document.querySelectorAll("button").forEach(b => {
        if ((b.textContent || "").includes("ENTRAR / CONTA")) b.style.display = "none";
      });
    }
  }, 400);

  function montarBotaoPerfilTopo() {
    const navRight = document.querySelector(".fb-nav-right");
    if (!navRight || document.getElementById("twist-top-avatar-btn")) return;
    const u = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!u || !u.e) return;
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const av = perfis[u.e]?.avatar || "";
    const iniciais = (u.n || "TW").slice(0, 2).toUpperCase();

    const wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;display:inline-flex;align-items:center;";
    wrap.innerHTML = `
      <button id="twist-top-avatar-btn" title="${u.n}" style="width:40px;height:40px;border-radius:50%;border:2px solid #e4e6eb;padding:0;overflow:hidden;background:#1877f2;color:#fff;font-weight:800;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
        ${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;">` : iniciais}
      </button>
      <div id="twist-top-menu" style="display:none;position:absolute;top:48px;right:0;width:250px;background:#fff;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,0.18);border:1px solid #e4e6eb;padding:8px;z-index:9999;">
        <div onclick="document.getElementById('twist-top-menu').style.display='none';if(window.abrirPerfilCubista)window.abrirPerfilCubista('${u.e}')" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:8px;cursor:pointer;font-weight:700;color:#050505;border-bottom:1px solid #e4e6eb;margin-bottom:6px;" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
          <div style="width:36px;height:36px;border-radius:50%;overflow:hidden;background:#1877f2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0;">
            ${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;">` : iniciais}
          </div>
          <div style="overflow:hidden;">
            <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.n}</div>
            <div style="font-size:12px;font-weight:500;color:#65676b;">Ver seu perfil</div>
          </div>
        </div>
        <button onclick="window.sairDaContaCMS()" style="width:100%;display:flex;align-items:center;gap:10px;padding:10px;border:none;background:transparent;border-radius:8px;cursor:pointer;font-weight:700;font-size:14px;color:#e30613;text-align:left;" onmouseover="this.style.background='#fee2e2'" onmouseout="this.style.background='transparent'">
          🚪 Sair da conta
        </button>
      </div>
    `;
    navRight.appendChild(wrap);
    document.getElementById("twist-top-avatar-btn").onclick = function(ev) {
      ev.stopPropagation();
      const m = document.getElementById("twist-top-menu");
      m.style.display = m.style.display === "none" ? "block" : "none";
    };
    document.addEventListener("click", () => {
      const m = document.getElementById("twist-top-menu");
      if (m) m.style.display = "none";
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montarBotaoPerfilTopo);
  } else {
    montarBotaoPerfilTopo();
  }

  

  // 1. Garante bloqueio imediato se nao estiver logado
  function verificarBloqueioLogin() {
    const u = JSON.parse(localStorage.getItem("cms_user_logado") || localStorage.getItem("cms_s") || "null");
    const deslogado = localStorage.getItem("cms_deslogado") === "1";
    if (!u || !u.e || deslogado) {
      if (!document.getElementById("cms-login-screen") && typeof window.mostrarTelaLoginFacebookCMS === "function") {
        window.mostrarTelaLoginFacebookCMS();
      }
      const scr = document.getElementById("cms-login-screen");
      if (scr) {
        scr.style.position = "fixed";
        scr.style.inset = "0";
        scr.style.zIndex = "999999";
        scr.style.background = "#f0f2f5";
      }
    }
  }

  // 2. Desenha o Avatar com setinha no canto superior direito (.fb-nav-right)
  function garantirAvatarTopoFB() {
    const navRight = document.querySelector(".fb-nav-right");
    if (!navRight) return;
    const u = JSON.parse(localStorage.getItem("cms_user_logado") || localStorage.getItem("cms_s") || "null");
    if (!u || !u.e) return;

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const av = perfis[u.e]?.avatar || "";
    const ini = (u.n || "JE").slice(0, 2).toUpperCase();

    let btnWrap = document.getElementById("twist-avatar-dropdown-wrap");
    if (!btnWrap) {
      btnWrap = document.createElement("div");
      btnWrap.id = "twist-avatar-dropdown-wrap";
      btnWrap.style.cssText = "position:relative;display:inline-flex;align-items:center;margin-left:4px;cursor:pointer;";
      navRight.appendChild(btnWrap);
    }

    btnWrap.innerHTML = `
      <div id="twist-avatar-trigger" title="Conta" style="position:relative;width:40px;height:40px;">
        <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:#1877f2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;border:1px solid #dddfe2;">
          ${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;">` : ini}
        </div>
        <span style="position:absolute;bottom:-2px;right:-2px;width:15px;height:15px;border-radius:50%;background:#e4e6eb;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:9px;color:#050505;font-weight:900;">▼</span>
      </div>
    `;

    btnWrap.onclick = function(ev) {
      ev.stopPropagation();
      const old = document.getElementById("twist-fb-account-menu");
      if (old) { old.remove(); return; }

      const menu = document.createElement("div");
      menu.id = "twist-fb-account-menu";
      menu.style.cssText = "position:fixed;top:54px;right:16px;width:320px;background:#fff;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,0.22);border:1px solid #e4e6eb;padding:12px;z-index:100000;font-family:'Segoe UI',Helvetica,Arial,sans-serif;";
      menu.innerHTML = `
        <div style="background:#fff;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,0.1);padding:6px;margin-bottom:10px;">
          <div onclick="document.getElementById('twist-fb-account-menu').remove();if(window.abrirPerfilCubista)window.abrirPerfilCubista('${u.e}')" style="display:flex;align-items:center;gap:12px;padding:8px;border-radius:8px;cursor:pointer;" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
            <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:#1877f2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;">
              ${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;">` : ini}
            </div>
            <div style="overflow:hidden;">
              <div style="font-weight:700;font-size:15px;color:#050505;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.n}</div>
              <div style="font-size:13px;color:#1877f2;font-weight:600;">Ver seu perfil</div>
            </div>
          </div>
        </div>

        <div onclick="document.getElementById('twist-fb-account-menu').remove();if(window.abrirEditorApresentacao)window.abrirEditorApresentacao('${u.e}')" style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:8px;cursor:pointer;font-weight:600;font-size:15px;color:#050505;" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
          <span style="width:36px;height:36px;border-radius:50%;background:#e4e6eb;display:flex;align-items:center;justify-content:center;font-size:17px;">⚙️</span>
          <span>Editar detalhes do perfil</span>
        </div>

        <div onclick="document.getElementById('twist-fb-account-menu').remove();window.sairDaContaCMS()" style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:8px;cursor:pointer;font-weight:600;font-size:15px;color:#050505;margin-top:2px;" onmouseover="this.style.background='#f0f2f5'" onmouseout="this.style.background='transparent'">
          <span style="width:36px;height:36px;border-radius:50%;background:#e4e6eb;display:flex;align-items:center;justify-content:center;font-size:17px;">🚪</span>
          <span>Sair</span>
        </div>
      `;
      document.body.appendChild(menu);
    };
  }

  document.addEventListener("click", function(e) {
    if (!e.target.closest("#twist-fb-account-menu") && !e.target.closest("#twist-avatar-dropdown-wrap")) {
      document.getElementById("twist-fb-account-menu")?.remove();
    }
  });

  setInterval(function() {
    verificarBloqueioLogin();
    garantirAvatarTopoFB();
  }, 500);
})();