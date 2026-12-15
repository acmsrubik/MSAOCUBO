(function() {
  const CODIGOS_ISO = ["AF","AX","AL","DZ","AS","AD","AO","AI","AQ","AG","AR","AM","AW","AU","AT","AZ","BS","BH","BD","BB","BY","BE","BZ","BJ","BM","BT","BO","BQ","BA","BW","BV","BR","IO","BN","BG","BF","BI","CV","KH","CM","CA","KY","CF","TD","CL","CN","CX","CC","CO","KM","CG","CD","CK","CR","CI","HR","CU","CW","CY","CZ","DK","DJ","DM","DO","EC","EG","SV","GQ","ER","EE","SZ","ET","FK","FO","FJ","FI","FR","GF","PF","TF","GA","GM","GE","DE","GH","GI","GR","GL","GD","GP","GU","GT","GG","GN","GW","GY","HT","HM","VA","HN","HK","HU","IS","IN","ID","IR","IQ","IE","IM","IL","IT","JM","JP","JE","JO","KZ","KE","KI","KP","KR","KW","KG","LA","LV","LB","LS","LR","LY","LI","LT","LU","MO","MG","MW","MY","MV","ML","MT","MH","MQ","MR","MU","YT","MX","FM","MD","MC","MN","ME","MS","MA","MZ","MM","NA","NR","NP","NL","NC","NZ","NI","NE","NG","NU","NF","MK","MP","NO","OM","PK","PW","PS","PA","PG","PY","PE","PH","PN","PL","PT","PR","QA","RE","RO","RU","RW","BL","SH","KN","LC","MF","PM","VC","WS","SM","ST","SA","SN","RS","SC","SL","SG","SX","SK","SI","SB","SO","ZA","GS","SS","ES","LK","SD","SR","SJ","SE","CH","SY","TW","TJ","TZ","TH","TL","TG","TK","TO","TT","TN","TR","TM","TC","TV","UG","UA","AE","GB","US","UM","UY","UZ","VU","VE","VN","VG","VI","WF","EH","YE","ZM","ZW"];
  const IDIOMAS = [
    { code: "pt", label: "Português (Portuguese)" },
    { code: "en", label: "English (Inglês)" },
    { code: "es", label: "Español (Espanhol)" },
    { code: "ja", label: "日本語 (Japonês)" },
    { code: "fr", label: "Français (Francês)" },
    { code: "de", label: "Deutsch (Alemão)" },
    { code: "it", label: "Italiano (Italian)" },
    { code: "ko", label: "한국어 (Coreano)" },
    { code: "zh", label: "中文 (Chinês)" },
    { code: "ru", label: "Русский (Russo)" },
    { code: "ar", label: "العربية (Árabe)" },
    { code: "hi", label: "हिन्दी (Hindi)" }
  ];
  let dnPt = null, dnEn = null;
  try { dnPt = new Intl.DisplayNames(["pt-BR"], { type: "region" }); dnEn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  const PAISES = CODIGOS_ISO.map(code => ({ code, nomePt: (dnPt && dnPt.of(code)) || code, nomeEn: (dnEn && dnEn.of(code)) || code })).sort((a, b) => a.nomePt.localeCompare(b.nomePt, "pt-BR"));
  window.CMS_PAISES_ISO = PAISES;
  window.CMS_IDIOMAS = IDIOMAS;
  window.getNomePaisCMS = c => (PAISES.find(p => p.code === String(c || "").toUpperCase().trim()) || {}).nomePt || c || "";
  window.getNomeIdiomaCMS = c => (IDIOMAS.find(i => i.code === String(c || "").toLowerCase().trim()) || {}).label || c || "";
})();

(function() {
  window.migrarPaisesIdiomasCMS = function() {
    try {
      const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
      let mod = false;
      Object.keys(perfis).forEach(em => {
        if (typeof perfis[em].country === "undefined") { perfis[em].country = ""; mod = true; }
        if (typeof perfis[em].language === "undefined") { perfis[em].language = ""; mod = true; }
      });
      if (mod) localStorage.setItem("cms_perfis_v1", JSON.stringify(perfis));
    } catch (e) {}
  };

  window.renderSeletorPaisCMS = function(cid, val = "") {
    const el = document.getElementById(cid);
    if (!el) return;
    const v = (val || "").toUpperCase().trim();
    const ini = v ? `${window.getNomePaisCMS(v)} (${v})` : "";
    el.innerHTML = `<div style="position:relative;width:100%;"><input type="hidden" id="${cid}-val" value="${v}"><input type="text" id="${cid}-search" value="${ini}" placeholder="Buscar país (ex: Brasil, Japan, USA)..." autocomplete="off" style="width:100%;padding:9px 11px;border:1px solid #ccd0d5;border-radius:6px;font-size:13px;box-sizing:border-box;background:#fff;"><div id="${cid}-list" style="display:none;position:absolute;left:0;right:0;top:100%;max-height:180px;overflow-y:auto;background:#fff;border:1px solid #ccd0d5;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.18);z-index:10000010;"></div></div>`;
    const inp = document.getElementById(`${cid}-search`), hid = document.getElementById(`${cid}-val`), box = document.getElementById(`${cid}-list`);
    const filtrar = (q) => {
      const t = (q || "").toLowerCase().trim();
      const res = !t ? window.CMS_PAISES_ISO : window.CMS_PAISES_ISO.filter(p => p.nomePt.toLowerCase().includes(t) || p.nomeEn.toLowerCase().includes(t) || p.code.toLowerCase().includes(t));
      box.innerHTML = res.length ? res.map(p => `<div data-c="${p.code}" style="padding:7px 10px;cursor:pointer;font-size:13px;border-bottom:1px solid #f0f2f5;display:flex;justify-content:space-between;"><span>${p.nomePt}</span><strong>${p.code}</strong></div>`).join("") : `<div style="padding:8px;font-size:12px;color:#65676b;">Nenhum país</div>`;
      box.style.display = "block";
      box.querySelectorAll("[data-c]").forEach(it => it.onmousedown = (e) => { e.preventDefault(); const c = it.getAttribute("data-c"); hid.value = c; inp.value = `${window.getNomePaisCMS(c)} (${c})`; box.style.display = "none"; });
    };
    inp.onfocus = () => filtrar(hid.value ? "" : inp.value);
    inp.oninput = () => { hid.value = ""; filtrar(inp.value); };
    inp.onblur = () => setTimeout(() => { box.style.display = "none"; inp.value = hid.value ? `${window.getNomePaisCMS(hid.value)} (${hid.value})` : ""; }, 150);
  };

  window.renderSeletorIdiomaCMS = function(sid, val = "") {
    const v = (val || "").toLowerCase().trim();
    const opts = [`<option value="">Idioma preferido (opcional)...</option>`, ...window.CMS_IDIOMAS.map(i => `<option value="${i.code}" ${i.code === v ? "selected" : ""}>${i.label}</option>`)].join("");
    return `<select id="${sid}" style="width:100%;padding:9px 11px;border:1px solid #ccd0d5;border-radius:6px;font-size:13px;background:#fff;box-sizing:border-box;">${opts}</select>`;
  };

  window.migrarPaisesIdiomasCMS();
})();

(function() {
  const TAMANHOS = { sm: { w: 16, h: 12 }, md: { w: 20, h: 15 }, lg: { w: 28, h: 21 } };

  window.getPaisUsuarioCMS = function(email, objFallback = null) {
    if (objFallback && objFallback.country) return String(objFallback.country).toUpperCase().trim();
    if (!email) return "";
    const em = String(email).toLowerCase().trim();
    const perfis = JSON.parse(localStorage.getItem("cms_perfis_v1") || "{}");
    if (perfis[em] && perfis[em].country) return String(perfis[em].country).toUpperCase().trim();
    const listaU = JSON.parse(localStorage.getItem("cms_u") || "[]");
    const u = listaU.find(x => (x.e || "").toLowerCase().trim() === em);
    return (u && u.country) ? String(u.country).toUpperCase().trim() : "";
  };

  window.renderCountryFlagCMS = function(code, size = "sm") {
    const c = String(code || "").toLowerCase().trim();
    if (!c || !/^[a-z]{2}$/.test(c)) return "";
    const dim = TAMANHOS[size] || TAMANHOS.sm;
    const nome = window.getNomePaisCMS ? window.getNomePaisCMS(c.toUpperCase()) : c.toUpperCase();
    return `<img src="https://flagcdn.com{c}.svg" width="${dim.w}" height="${dim.h}" alt="${nome}" title="${nome}" loading="lazy" onerror="this.style.display='none'" style="display:inline-block;vertical-align:middle;border-radius:2px;object-fit:cover;box-shadow:0 0 1px rgba(0,0,0,0.35);margin-left:5px;flex-shrink:0;">`;
  };

  if (window.customElements && !customElements.get("country-flag")) {
    class CountryFlag extends HTMLElement {
      connectedCallback() {
        const code = this.getAttribute("code") || "";
        const size = this.getAttribute("size") || "sm";
        this.innerHTML = window.renderCountryFlagCMS(code, size);
      }
    }
    customElements.define("country-flag", CountryFlag);
  }
})();

window.getFlagPorNomeOuEmailCMS=function(em,nm){if(!window.renderCountryFlagCMS)return"";let c=window.getPaisUsuarioCMS?window.getPaisUsuarioCMS(em):"";if(!c&&nm){const n=String(nm).toLowerCase().trim(),ps=JSON.parse(localStorage.getItem("cms_perfis_v1")||"{}"),k=Object.keys(ps).find(x=>(ps[x].nome||"").toLowerCase().trim()===n);if(k&&ps[k].country)c=ps[k].country;}return c?window.renderCountryFlagCMS(c,"sm"):"";};

(function() {
  const obs = new MutationObserver(() => {
    const formCad = document.querySelector('#modal-cadastro-cms form, form[onsubmit*="Cadastro"]');
    if (formCad && !document.getElementById("cad-cms-pais-wrap")) {
      const btnSubmit = formCad.querySelector('button[type="submit"]');
      if (btnSubmit) {
        const divP = document.createElement("div");
        divP.id = "cad-cms-pais-wrap";
        const divI = document.createElement("div");
        divI.id = "cad-cms-idioma-wrap";
        btnSubmit.parentNode.insertBefore(divP, btnSubmit);
        btnSubmit.parentNode.insertBefore(divI, btnSubmit);
        if (window.renderSeletorPaisCMS) window.renderSeletorPaisCMS("cad-cms-pais-wrap", "");
        if (window.renderSeletorIdiomaCMS) divI.innerHTML = window.renderSeletorIdiomaCMS("cad-cms-idioma", "");
      }
    }
  });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  else window.addEventListener("DOMContentLoaded", () => obs.observe(document.body, { childList: true, subtree: true }));
})();

window.irParaCubistasAmigosCMS = function() {
  const b = document.querySelector('[data-tab="tab-amigos"]');
  if (b) b.click();
  document.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
  if (b) b.classList.add('active');
  document.querySelectorAll('.tab-view').forEach(v => v.style.display = 'none');
  const t = document.getElementById('tab-amigos');
  if (t) t.style.display = 'block';
  if (window.renderListaAmigos) window.renderListaAmigos();
};

document.addEventListener('click', function(e) {
  const btn = e.target.closest('button');
  if (btn && btn.textContent.trim() === 'Adicionar amigo') {
    e.preventDefault();
    const tabBtn = document.querySelector('[data-tab="tab-amigos"]');
    if (tabBtn) tabBtn.click();
  }
});
