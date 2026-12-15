(function() {
  window.mostrarToastCMS = function(mensagem, tipo = "sucesso") {
    document.getElementById("cms-toast-box")?.remove();
    const cor = tipo === "erro" ? "#e41e3f" : "#42b72a";
    const icone = tipo === "erro" ? "⚠️" : "✅";
    const toast = document.createElement("div");
    toast.id = "cms-toast-box";
    toast.style.cssText = "position:fixed;bottom:24px;left:24px;z-index:99999999;background:#1c1e21;color:#fff;padding:13px 18px;border-radius:10px;border-left:4px solid " + cor + ";box-shadow:0 8px 24px rgba(0,0,0,0.28);display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;max-width:360px;";
    toast.innerHTML = `<span>${icone}</span><span style="flex:1;">${String(mensagem).replace(/^✅\s*/, "")}</span><button type="button" onclick="this.parentElement.remove()" style="background:none;border:none;color:#b0b3b8;font-size:16px;cursor:pointer;">✕</button>`;
    document.body.appendChild(toast);
    setTimeout(() => { if (toast.parentElement) toast.remove(); }, 3500);
  };

  window.alert = function(msg) {
    const txt = String(msg || "");
    const ehErro = txt.toLowerCase().includes("erro") || txt.toLowerCase().includes("incorreta");
    window.mostrarToastCMS(txt, ehErro ? "erro" : "sucesso");
  };
})();
