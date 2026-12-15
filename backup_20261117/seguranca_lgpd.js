(function() {
  window.gerarHashSenhaCMS = async function(senhaTexto) {
    if (!senhaTexto) return "";
    if (String(senhaTexto).startsWith("sha256:")) return senhaTexto;
    const enc = new TextEncoder().encode("CMS_SALT_2026_" + String(senhaTexto));
    const buf = await crypto.subtle.digest("SHA-256", enc);
    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    return "sha256:" + hex;
  };

  window.verificarSenhaCMS = async function(senhaDigitada, senhaSalva) {
    if (!senhaSalva) return true;
    if (!String(senhaSalva).startsWith("sha256:")) {
      return String(senhaDigitada) === String(senhaSalva);
    }
    const hashDig = await window.gerarHashSenhaCMS(senhaDigitada);
    return hashDig === senhaSalva;
  };

  window.exportarMeusDadosLGPDCMS = function() {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e) return;
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    const posts = (typeof postsCubistas !== "undefined" ? postsCubistas : []).filter(p => (p.autorEmail || "").toLowerCase() === eu.e.toLowerCase());
    const pacote = {
      plataforma: "MS AO CUBO (ACMS)",
      exportadoEm: new Date().toISOString(),
      usuario: { nome: eu.n, email: eu.e, wcaId: eu.w || "" },
      perfil: perfis[eu.e] || {},
      publicacoes: posts
    };
    const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `dados_lgpd_${eu.e.split("@")}.json`;
    a.click();
    if (window.mostrarToastCMS) window.mostrarToastCMS("Arquivo LGPD com seus dados baixado com sucesso!");
  };

  window.excluirMinhaContaLGPDCMS = function() {
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : null;
    if (!eu || !eu.e) return;
    const emailAlvo = eu.e.toLowerCase();

    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    delete perfis[eu.e];
    delete perfis[emailAlvo];
    localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));

    ["cms_usuarios_v1", "cms_u", "cms_contas_recentes_v1"].forEach(k => {
      const arr = JSON.parse(localStorage.getItem(k) || "[]").filter(x => (x.e || "").toLowerCase() !== emailAlvo);
      localStorage.setItem(k, JSON.stringify(arr));
    });

    if (window.mostrarToastCMS) window.mostrarToastCMS("Sua conta e dados foram removidos com segurança.");
    if (typeof window.sairDaContaCMS === "function") window.sairDaContaCMS();
  };

  // Migra automaticamente senhas antigas em texto puro para hash SHA-256 seguro
  async function migrarSenhasParaSHA256() {
    for (const chave of ["cms_usuarios_v1", "cms_u"]) {
      const lista = JSON.parse(localStorage.getItem(chave) || "[]");
      let mudou = false;
      for (const u of lista) {
        if (u.s && !String(u.s).startsWith("sha256:")) {
          u.s = await window.gerarHashSenhaCMS(u.s);
          mudou = true;
        }
      }
      if (mudou) localStorage.setItem(chave, JSON.stringify(lista));
    }
  }
  migrarSenhasParaSHA256();
})();
