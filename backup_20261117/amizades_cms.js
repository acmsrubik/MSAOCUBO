(function() {
  window.enviarSolicitacaoAmizadeCMS = function(emailDestino) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailDestino) return;
    const de = eu.e.toLowerCase().trim();
    const para = emailDestino.toLowerCase().trim();
    if (de === para) return;

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    perfis[para] = perfis[para] || { amigos: [], solicitacoes: [] };
    perfis[para].solicitacoes = Array.isArray(perfis[para].solicitacoes) ? perfis[para].solicitacoes : [];

    if (!perfis[para].solicitacoes.some(s => (s.email || s).toLowerCase() === de)) {
      perfis[para].solicitacoes.push({ email: de, nome: eu.n, data: new Date().toISOString() });
      localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    }

    const notifs = JSON.parse(localStorage.getItem("cms_notificacoes_v1") || "[]");
    notifs.unshift({
      id: Date.now(),
      tipo: "amizade",
      paraEmail: para,
      deNome: eu.n,
      deEmail: de,
      texto: `${eu.n} enviou uma solicitação de amizade para você.`,
      lida: false,
      data: new Date().toISOString()
    });
    localStorage.setItem("cms_notificacoes_v1", JSON.stringify(notifs.slice(0, 80)));

    if (window.mostrarToastCMS) window.mostrarToastCMS("Solicitação de amizade enviada!");
    if (typeof window.renderPerfilUsuario === "function") window.renderPerfilUsuario();
  };

  window.aceitarSolicitacaoAmizadeCMS = function(emailSolicitante) {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e || !emailSolicitante) return;
    const meuEm = eu.e.toLowerCase().trim();
    const solEm = emailSolicitante.toLowerCase().trim();

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    perfis[meuEm] = perfis[meuEm] || { amigos: [], solicitacoes: [] };
    perfis[solEm] = perfis[solEm] || { amigos: [], solicitacoes: [] };

    perfis[meuEm].solicitacoes = (perfis[meuEm].solicitacoes || []).filter(s => (s.email || s).toLowerCase() !== solEm);
    perfis[meuEm].amigos = Array.from(new Set([...(perfis[meuEm].amigos || []), solEm]));
    perfis[solEm].amigos = Array.from(new Set([...(perfis[solEm].amigos || []), meuEm]));

    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    if (window.tocarSomMessengerCMS) window.tocarSomMessengerCMS("receber");
    if (window.mostrarToastCMS) window.mostrarToastCMS("Vocês agora são amigos! Já podem conversar no Messenger.");
    if (typeof window.renderPerfilUsuario === "function") window.renderPerfilUsuario();
  };
})();
