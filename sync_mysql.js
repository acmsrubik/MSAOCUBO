(function() {
  const CHAVES_SYNC = ["cms_u", "cms_usuarios_v1", "cms_perfis_v1", "cms_posts_v1", "cms_stories_v1"];
  let bloqueadoSync = false;

  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v) {
    origSetItem(k, v);
    if (!bloqueadoSync && CHAVES_SYNC.includes(k)) {
      fetch("/api.php?rota=sync_set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chave: k, valor: v })
      }).catch(() => {});
    }
  };

  async function puxarDoMySQL() {
    try {
      const r = await fetch("/api.php?rota=sync_get");
      if (!r.ok) return;
      const j = await r.json();
      if (j.ok && j.dados) {
        bloqueadoSync = true;
        let mudou = false;
        CHAVES_SYNC.forEach(k => {
          if (j.dados[k] && j.dados[k] !== localStorage.getItem(k)) {
            origSetItem(k, j.dados[k]);
            mudou = true;
          }
        });
        bloqueadoSync = false;
        if (mudou) {
          if (typeof window.renderFeed === "function") window.renderFeed();
          if (typeof window.renderBarraStories === "function") window.renderBarraStories();
          if (typeof window.renderPerfil === "function" && document.getElementById("tab-perfil")?.style.display !== "none") window.renderPerfil();
        }
      }
    } catch (e) { bloqueadoSync = false; }
  }

  puxarDoMySQL();
  setInterval(puxarDoMySQL, 8000);
})();
