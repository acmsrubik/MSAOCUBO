(function() {
  function norm(e) { return String(e || "").toLowerCase().trim(); }

  window.enviarSolicitacaoAmizadeCMS = function(emailDestino) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailDestino) return;
    const de = norm(eu.e), para = norm(emailDestino);
    if (de === para) return;
    const meuUid = window.getMeuUidCMS ? window.getMeuUidCMS() : "";
    const alvoUid = window.getUidPorEmailCMS ? window.getUidPorEmailCMS(para) : "";
    if (meuUid && alvoUid && window.ehBloqueadoEntreUidsCMS && window.ehBloqueadoEntreUidsCMS(meuUid, alvoUid)) return;

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kPara = Object.keys(perfis).find(k => norm(k) === para) || para;
    perfis[kPara] = perfis[kPara] || { uid: alvoUid, amigos: [], amigosUid: [], solicitacoes: [] };
    perfis[kPara].solicitacoes = Array.isArray(perfis[kPara].solicitacoes) ? perfis[kPara].solicitacoes : [];

    if (!perfis[kPara].solicitacoes.some(s => norm(s.email || s) === de)) {
      perfis[kPara].solicitacoes.push({ uid: meuUid, email: de, nome: eu.n, data: new Date().toISOString() });
      localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    }
    const notifs = JSON.parse(localStorage.getItem("cms_notificacoes_v1") || "[]");
    notifs.unshift({ id: Date.now(), tipo: "amizade", paraEmail: para, paraUid: alvoUid, deNome: eu.n, deEmail: de, deUid: meuUid, texto: `${eu.n} enviou uma solicitação de amizade para você.`, lida: false, data: new Date().toISOString() });
    localStorage.setItem("cms_notificacoes_v1", JSON.stringify(notifs.slice(0, 80)));
    window.dispatchEvent(new Event("cms_nova_notificacao"));
    if (window.mostrarToastCMS) window.mostrarToastCMS("Solicitação de amizade enviada!", "sucesso");
    if (window.renderListaAmigos) window.renderListaAmigos();
  };

  window.cancelarSolicitacaoAmizadeCMS = function(emailDestino) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailDestino) return;
    const de = norm(eu.e), para = norm(emailDestino);
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kPara = Object.keys(perfis).find(k => norm(k) === para);
    if (kPara && perfis[kPara]?.solicitacoes) {
      perfis[kPara].solicitacoes = perfis[kPara].solicitacoes.filter(s => norm(s.email || s) !== de);
      localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    }
    if (window.mostrarToastCMS) window.mostrarToastCMS("Solicitação cancelada.", "info");
    if (window.renderListaAmigos) window.renderListaAmigos();
  };

  window.aceitarSolicitacaoAmizadeCMS = function(emailRemetente) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailRemetente) return;
    const meuEm = norm(eu.e), remEm = norm(emailRemetente);
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(k => norm(k) === meuEm) || meuEm;
    const kRem = Object.keys(perfis).find(k => norm(k) === remEm) || remEm;
    perfis[kEu] = perfis[kEu] || { amigos: [], amigosUid: [], solicitacoes: [] };
    perfis[kRem] = perfis[kRem] || { amigos: [], amigosUid: [], solicitacoes: [] };

    const meuUid = perfis[kEu].uid || (window.getUidPorEmailCMS ? window.getUidPorEmailCMS(meuEm) : "");
    const remUid = perfis[kRem].uid || (window.getUidPorEmailCMS ? window.getUidPorEmailCMS(remEm) : "");

    perfis[kEu].solicitacoes = (perfis[kEu].solicitacoes || []).filter(s => norm(s.email || s) !== remEm);
    perfis[kEu].amigos = Array.from(new Set([...(perfis[kEu].amigos || []).map(norm), remEm]));
    perfis[kRem].amigos = Array.from(new Set([...(perfis[kRem].amigos || []).map(norm), meuEm]));
    if (remUid) perfis[kEu].amigosUid = Array.from(new Set([...(perfis[kEu].amigosUid || []), remUid]));
    if (meuUid) perfis[kRem].amigosUid = Array.from(new Set([...(perfis[kRem].amigosUid || []), meuUid]));

    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    const notifs = JSON.parse(localStorage.getItem("cms_notificacoes_v1") || "[]");
    notifs.unshift({ id: Date.now(), tipo: "amizade_aceita", paraEmail: remEm, paraUid: remUid, deNome: eu.n, deEmail: meuEm, deUid: meuUid, texto: `${eu.n} aceitou sua solicitação de amizade!`, lida: false, data: new Date().toISOString() });
    localStorage.setItem("cms_notificacoes_v1", JSON.stringify(notifs.slice(0, 80)));
    window.dispatchEvent(new Event("cms_nova_notificacao"));
    if (window.mostrarToastCMS) window.mostrarToastCMS("Amizade confirmada!", "sucesso");
    if (window.renderListaAmigos) window.renderListaAmigos();
    if (typeof window.renderFeed === "function") window.renderFeed();
  };

  window.recusarSolicitacaoAmizadeCMS = function(emailRemetente) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailRemetente) return;
    const meuEm = norm(eu.e), remEm = norm(emailRemetente);
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(k => norm(k) === meuEm);
    if (kEu && perfis[kEu]?.solicitacoes) {
      perfis[kEu].solicitacoes = perfis[kEu].solicitacoes.filter(s => norm(s.email || s) !== remEm);
      localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    }
    if (window.mostrarToastCMS) window.mostrarToastCMS("Solicitação recusada.", "info");
    if (window.renderListaAmigos) window.renderListaAmigos();
  };

  window.desfazerAmizadeCMS = function(emailAmigo) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailAmigo) return;
    const meuEm = norm(eu.e), amEm = norm(emailAmigo);
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(k => norm(k) === meuEm);
    const kAm = Object.keys(perfis).find(k => norm(k) === amEm);
    const amUid = kAm ? perfis[kAm].uid : "";
    const meuUid = kEu ? perfis[kEu].uid : "";
    if (kEu) {
      perfis[kEu].amigos = (perfis[kEu].amigos || []).filter(a => norm(a) !== amEm);
      perfis[kEu].amigosUid = (perfis[kEu].amigosUid || []).filter(id => id !== amUid);
    }
    if (kAm) {
      perfis[kAm].amigos = (perfis[kAm].amigos || []).filter(a => norm(a) !== meuEm);
      perfis[kAm].amigosUid = (perfis[kAm].amigosUid || []).filter(id => id !== meuUid);
    }
    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    if (window.mostrarToastCMS) window.mostrarToastCMS("Amizade desfeita.", "info");
    if (window.renderListaAmigos) window.renderListaAmigos();
    if (typeof window.renderFeed === "function") window.renderFeed();
  };

  window.alternarAmizade = function(emailAlvo) { window.enviarSolicitacaoAmizadeCMS(emailAlvo); };

  window.renderListaAmigos = function() {
    const grid = document.getElementById("grid-encontrar-amigos");
    if (!grid) return;
    const termo = (document.getElementById("busca-amigos-input")?.value || "").toLowerCase();
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "", e: "" };
    const meuEm = norm(eu.e);
    const meuUid = window.getMeuUidCMS ? window.getMeuUidCMS() : "";
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const kEu = Object.keys(perfis).find(k => norm(k) === meuEm) || meuEm;
    const meuPerfil = perfis[kEu] || { amigos: [], amigosUid: [], solicitacoes: [] };
    const meusAmigosUid = new Set(meuPerfil.amigosUid || []);
    const meusAmigosEm = new Set((meuPerfil.amigos || []).map(norm));
    const minhasSol = Array.isArray(meuPerfil.solicitacoes) ? meuPerfil.solicitacoes : [];

    let boxSol = document.getElementById("box-solicitacoes-recebidas-cms");
    if (!boxSol) {
      boxSol = document.createElement("div");
      boxSol.id = "box-solicitacoes-recebidas-cms";
      grid.parentNode.insertBefore(boxSol, grid);
    }

    boxSol.innerHTML = minhasSol.length > 0 ? `
      <div style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid #e4e6eb;">
        <h3 style="margin:0 0 12px;font-size:17px;color:#050505;">Solicitações de amizade (${minhasSol.length})</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(220px, 1fr));gap:16px;">
          ${minhasSol.map(sol => {
            const remEm = norm(sol.email || sol);
            const kRem = Object.keys(perfis).find(k => norm(k) === remEm) || remEm;
            const exRem = perfis[kRem] || {};
            const remNome = sol.nome || exRem.nome || remEm.split("@");
            const ini = remNome.split(" ").map(x => x || "").join("").slice(0, 2).toUpperCase();
            const av = exRem.avatar ? `<img src="${exRem.avatar}" style="width:100%;height:150px;object-fit:cover;">` : `<div style="width:100%;height:150px;background:linear-gradient(135deg,#1877f2,#42a5f5);color:#fff;font-size:42px;font-weight:900;display:flex;align-items:center;justify-content:center;">${ini}</div>`;
            return `<div style="background:#fff;border:1px solid #dddfe2;border-radius:8px;overflow:hidden;"><div onclick="window.abrirPerfilCubista('${remEm}')" style="cursor:pointer;">${av}</div><div style="padding:12px;"><div onclick="window.abrirPerfilCubista('${remEm}')" style="font-weight:700;font-size:15px;cursor:pointer;margin-bottom:8px;">${remNome}</div><div style="display:flex;flex-direction:column;gap:6px;"><button type="button" onclick="window.aceitarSolicitacaoAmizadeCMS('${remEm}')" style="width:100%;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">Confirmar</button><button type="button" onclick="window.recusarSolicitacaoAmizadeCMS('${remEm}')" style="width:100%;background:#e4e6eb;color:#050505;border:none;padding:8px;border-radius:6px;font-weight:600;cursor:pointer;">Excluir</button></div></div></div>`;
          }).join("")}
        </div>
      </div>` : "";

    const cadastrados = JSON.parse(localStorage.getItem("cms_u") || "[]");
    const mapa = new Map();
    cadastrados.forEach(u => { if (u && u.e) mapa.set(norm(u.e), u); });
    if (eu && eu.e && !mapa.has(meuEm)) mapa.set(meuEm, eu);

    const cubistas = Array.from(mapa.values()).filter(c => {
      const cEm = norm(c.e);
      const kC = Object.keys(perfis).find(k => norm(k) === cEm) || cEm;
      const cUid = perfis[kC]?.uid || c.uid || "";
      if (meuUid && cUid && window.ehBloqueadoEntreUidsCMS && window.ehBloqueadoEntreUidsCMS(meuUid, cUid)) return false;
      return (c.n || "").toLowerCase().includes(termo) || (c.w && c.w.toLowerCase().includes(termo));
    });

    grid.innerHTML = cubistas.map(c => {
      const cEm = norm(c.e);
      const kC = Object.keys(perfis).find(k => norm(k) === cEm) || cEm;
      const extra = perfis[kC] || {};
      const cUid = extra.uid || c.uid || "";
      const isMe = cEm === meuEm || (meuUid && cUid && cUid === meuUid);
      const isFriend = (cUid && meusAmigosUid.has(cUid)) || meusAmigosEm.has(cEm);
      const jaEnviei = Array.isArray(extra.solicitacoes) && extra.solicitacoes.some(s => norm(s.email || s) === meuEm);
      const eleMeEnviou = minhasSol.some(s => norm(s.email || s) === cEm);
      const ini = (c.n || "CM").split(" ").map(x => x || "").join("").slice(0, 2).toUpperCase();
      const av = extra.avatar ? `<img src="${extra.avatar}" style="width:100%;height:170px;object-fit:cover;">` : `<div style="width:100%;height:170px;background:linear-gradient(135deg,#1877f2,#42a5f5);color:#fff;font-size:48px;font-weight:900;display:flex;align-items:center;justify-content:center;">${ini}</div>`;

      let acao = isMe ? `` : `<button type="button" onclick="window.enviarSolicitacaoAmizadeCMS('${c.e}')" style="width:100%;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">+ Adicionar amigo</button>`;
      if (!isMe && isFriend) acao = `<div style="display:flex;gap:6px;"><button type="button" style="flex:1;background:#e7f3ff;color:#1877f2;border:none;padding:8px;border-radius:6px;font-weight:700;">✓ Amigos</button><button type="button" onclick="window.desfazerAmizadeCMS('${c.e}')" title="Desfazer amizade" style="background:#e4e6eb;color:#050505;border:none;padding:8px 10px;border-radius:6px;font-weight:600;cursor:pointer;">✕</button></div>`;
      else if (!isMe && eleMeEnviou) acao = `<div style="display:flex;gap:6px;"><button type="button" onclick="window.aceitarSolicitacaoAmizadeCMS('${c.e}')" style="flex:1;background:#1877f2;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:700;cursor:pointer;">Confirmar</button><button type="button" onclick="window.recusarSolicitacaoAmizadeCMS('${c.e}')" style="background:#e4e6eb;color:#050505;border:none;padding:8px 10px;border-radius:6px;font-weight:600;cursor:pointer;">Excluir</button></div>`;
      else if (!isMe && jaEnviei) acao = `<div style="display:flex;flex-direction:column;gap:6px;"><button type="button" disabled style="width:100%;background:#e4e6eb;color:#65676b;border:none;padding:8px;border-radius:6px;font-weight:700;">⏳ Solicitação enviada</button><button type="button" onclick="window.cancelarSolicitacaoAmizadeCMS('${c.e}')" style="width:100%;background:#f0f2f5;color:#050505;border:none;padding:6px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">Cancelar solicitação</button></div>`;

      return `<div style="background:#fff;border:1px solid #dddfe2;border-radius:8px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,0.08);display:flex;flex-direction:column;"><div onclick="window.abrirPerfilCubista('${c.e}')" style="cursor:pointer;">${av}</div><div style="padding:12px;flex:1;display:flex;flex-direction:column;justify-content:space-between;"><div><div onclick="window.abrirPerfilCubista('${c.e}')" style="font-weight:700;font-size:16px;color:#050505;cursor:pointer;margin-bottom:4px;display:flex;align-items:center;">${c.n}${window.renderCountryFlagCMS ? window.renderCountryFlagCMS(extra.country, "sm") : ""}</div><div style="font-size:12px;color:#65676b;margin-bottom:10px;">${extra.cidade || "Comunidade MS AO CUBO"} ${c.w ? `• WCA: ${c.w}` : ""}</div></div>${acao}</div></div>`;
    }).join("");
  };
  setTimeout(() => { if (document.getElementById("grid-encontrar-amigos")) window.renderListaAmigos(); }, 250);
})();
