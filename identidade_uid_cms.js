(function() {
  function gerarUidSeguro() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "usr_" + window.crypto.randomUUID().replace(/-/g, "");
    }
    const arr = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(arr);
    return "usr_" + Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
  }

  function normEmail(e) { return String(e || "").toLowerCase().trim(); }

  // Migração segura: atribui um uid único e imutável a todos os usuários e perfis existentes
  window.migrarIdentidadesUidCMS = function() {
    try {
      const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
      const listaU = JSON.parse(localStorage.getItem("cms_u") || "[]");
      const usuariosV1 = JSON.parse(localStorage.getItem("cms_usuarios_v1") || "[]");
      const emailParaUid = {};
      let modP = false;

      // 1. Coletar ou gerar uid para cada perfil existente
      Object.keys(perfis).forEach(k => {
        const em = normEmail(k);
        if (!em) return;
        if (!perfis[k].uid || !String(perfis[k].uid).startsWith("usr_")) {
          perfis[k].uid = gerarUidSeguro();
          modP = true;
        }
        perfis[k].amigosUid = Array.isArray(perfis[k].amigosUid) ? perfis[k].amigosUid : [];
        perfis[k].bloqueadosUid = Array.isArray(perfis[k].bloqueadosUid) ? perfis[k].bloqueadosUid : [];
        emailParaUid[em] = perfis[k].uid;
      });

      // 2. Garantir que todos em cms_u e cms_usuarios_v1 tenham o mesmo uid
      [listaU, usuariosV1].forEach(lista => {
        lista.forEach(u => {
          const em = normEmail(u && u.e);
          if (!em) return;
          if (!emailParaUid[em]) {
            emailParaUid[em] = (u.uid && String(u.uid).startsWith("usr_")) ? u.uid : gerarUidSeguro();
          }
          u.uid = emailParaUid[em];
          if (!perfis[em]) {
            perfis[em] = { nome: u.n || "Cubista", email: em, uid: u.uid, amigos: [], amigosUid: [], bloqueadosUid: [], solicitacoes: [] };
            modP = true;
          }
        });
      });

      // 3. Sincronizar amizades antigas por e-mail para amigosUid
      Object.keys(perfis).forEach(k => {
        const p = perfis[k];
        (p.amigos || []).forEach(amEm => {
          const uidAm = emailParaUid[normEmail(amEm)];
          if (uidAm && !p.amigosUid.includes(uidAm)) {
            p.amigosUid.push(uidAm);
            modP = true;
          }
        });
      });

      if (modP) localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
      localStorage.setItem("cms_u", JSON.stringify(listaU));
      localStorage.setItem("cms_usuarios_v1", JSON.stringify(usuariosV1));

      // 4. Atualizar sessão logada com uid protegido
      ["cms_s", "cms_user_logado"].forEach(sk => {
        const s = JSON.parse(localStorage.getItem(sk) || "null");
        if (s && s.e) {
          const em = normEmail(s.e);
          if (emailParaUid[em] && s.uid !== emailParaUid[em]) {
            s.uid = emailParaUid[em];
            localStorage.setItem(sk, JSON.stringify(s));
          }
        }
      });
    } catch (e) {}
  };

  window.gerarNovoUidCMS = gerarUidSeguro;
  window.migrarIdentidadesUidCMS();
})();

(function() {
  function normEmail(e) { return String(e || "").toLowerCase().trim(); }

  window.getUidPorEmailCMS = function(email) {
    const em = normEmail(email);
    if (!em) return "";
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const k = Object.keys(perfis).find(x => normEmail(x) === em);
    return (k && perfis[k].uid) ? perfis[k].uid : "";
  };

  window.getPerfilPorUidCMS = function(uid) {
    if (!uid) return null;
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const k = Object.keys(perfis).find(x => perfis[x]?.uid === uid);
    return k ? { email: k, ...perfis[k] } : null;
  };

  window.getMeuUidCMS = function() {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e) return "";
    return eu.uid || window.getUidPorEmailCMS(eu.e);
  };

  window.ehBloqueadoEntreUidsCMS = function(uidA, uidB) {
    if (!uidA || !uidB || uidA === uidB) return false;
    const pA = window.getPerfilPorUidCMS(uidA);
    const pB = window.getPerfilPorUidCMS(uidB);
    const blA = Array.isArray(pA?.bloqueadosUid) && pA.bloqueadosUid.includes(uidB);
    const blB = Array.isArray(pB?.bloqueadosUid) && pB.bloqueadosUid.includes(uidA);
    return blA || blB;
  };

  window.saoAmigosPorUidCMS = function(uidA, uidB) {
    if (!uidA || !uidB) return false;
    if (uidA === uidB) return true;
    if (window.ehBloqueadoEntreUidsCMS(uidA, uidB)) return false;
    const pA = window.getPerfilPorUidCMS(uidA);
    return Array.isArray(pA?.amigosUid) && pA.amigosUid.includes(uidB);
  };

  window.bloquearUsuarioPorUidCMS = function(uidAlvo) {
    const meuUid = window.getMeuUidCMS();
    if (!meuUid || !uidAlvo || meuUid === uidAlvo) return;
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(x => perfis[x]?.uid === meuUid);
    const kAlvo = Object.keys(perfis).find(x => perfis[x]?.uid === uidAlvo);
    if (!kEu || !kAlvo) return;

    perfis[kEu].bloqueadosUid = Array.from(new Set([...(perfis[kEu].bloqueadosUid || []), uidAlvo]));
    // Remove amizade mútua ao bloquear
    perfis[kEu].amigosUid = (perfis[kEu].amigosUid || []).filter(id => id !== uidAlvo);
    perfis[kEu].amigos = (perfis[kEu].amigos || []).filter(em => normEmail(em) !== normEmail(kAlvo));
    perfis[kAlvo].amigosUid = (perfis[kAlvo].amigosUid || []).filter(id => id !== meuUid);
    perfis[kAlvo].amigos = (perfis[kAlvo].amigos || []).filter(em => normEmail(em) !== normEmail(kEu));

    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    if (window.mostrarToastCMS) window.mostrarToastCMS("Usuário bloqueado por ID com sucesso.", "info");
    if (window.renderListaAmigos) window.renderListaAmigos();
    if (typeof window.renderFeed === "function") window.renderFeed();
  };

  window.desbloquearUsuarioPorUidCMS = function(uidAlvo) {
    const meuUid = window.getMeuUidCMS();
    if (!meuUid || !uidAlvo) return;
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(x => perfis[x]?.uid === meuUid);
    if (!kEu) return;
    perfis[kEu].bloqueadosUid = (perfis[kEu].bloqueadosUid || []).filter(id => id !== uidAlvo);
    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    if (window.mostrarToastCMS) window.mostrarToastCMS("Usuário desbloqueado.", "sucesso");
    if (window.renderListaAmigos) window.renderListaAmigos();
  };
})();

(function() {
  try {
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const posts = JSON.parse(localStorage.getItem("cms_feed_v2") || "[]");
    const norm = s => String(s || "").toLowerCase().trim();
    let mod = false;
    posts.forEach(p => {
      if (p.autorUid && Object.values(perfis).some(x => x.uid === p.autorUid)) return;
      let kAchado = null;
      if (p.autorEmail) {
        kAchado = Object.keys(perfis).find(k => norm(k) === norm(p.autorEmail));
      }
      if (!kAchado && p.autor) {
        kAchado = Object.keys(perfis).find(k => norm(perfis[k]?.nome) === norm(p.autor));
      }
      if (kAchado && perfis[kAchado]?.uid) {
        p.autorUid = perfis[kAchado].uid;
        p.autorEmail = kAchado;
        p.autor = perfis[kAchado].nome || p.autor;
        mod = true;
      }
    });
    if (mod) localStorage.setItem("cms_feed_v2", JSON.stringify(posts));
  } catch (e) {}
})();

(function() {
  try {
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const posts = JSON.parse(localStorage.getItem("cms_feed_v2") || "[]");
    let mod = false;
    posts.forEach(p => {
      const kExato = Object.keys(perfis).find(k => k.toLowerCase().trim() === (p.autorEmail || "").toLowerCase().trim());
      if (kExato && perfis[kExato]) {
        p.autorUid = perfis[kExato].uid || p.autorUid;
        p.autor = perfis[kExato].nome || p.autor;
        mod = true;
      }
    });
    if (mod) localStorage.setItem("cms_feed_v2", JSON.stringify(posts));
  } catch (e) {}
})();
