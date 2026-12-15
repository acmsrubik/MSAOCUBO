(function() {
  try { localStorage.removeItem("cms_copa_ms_cache_v1"); localStorage.removeItem("cms_copa_ms_cache_v2"); localStorage.removeItem("cms_copa_ms_cache_v3"); } catch(e) {}

  const CIDADES_MS = ["campo grande", "dourados", "três lagoas", "tres lagoas", "corumbá", "corumba", "ponta porã", "ponta pora", "naviraí", "navirai", "nova andradina", "aquidauana", "sidrolândia", "sidrolandia", "paranaíba", "paranaiba", "maracaju", "coxim", "amambai", "mato grosso do sul"];
  const BASE_WCA = "https:" + "//www.worldcubeassociation." + "org/api/v0";
  const CACHE_KEY = "cms_copa_ms_cache_v4";

  function ehCompeticaoMS(comp) {
    const txt = `${comp.city || ""} ${comp.venue || ""} ${comp.name || ""} ${comp.id || ""}`.toLowerCase();
    return (comp.country_iso2 === "BR" || !comp.country_iso2) && CIDADES_MS.some(c => txt.includes(c));
  }

  function calcularPontosPosicao(pos) {
    if (pos >= 1 && pos <= 3) return 3;
    if (pos >= 4 && pos <= 6) return 1;
    return 0;
  }

  window.formatarTempoCopaMS = function(cs) {
    if (!cs || cs <= 0 || cs >= 9999999) return "-";
    const s = cs / 100;
    if (s < 60) return s.toFixed(2) + "s";
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(2).padStart(5, "0");
    return `${m}:${r}`;
  };

  window.carregarDadosCopaMS = async function(forcar = false) {
    if (!forcar) {
      try {
        const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
        if (c && Array.isArray(c.compsMS) && c.compsMS.length > 0 && Array.isArray(c.resultados) && c.resultados.length > 0 && (Date.now() - c.ts < 900000)) return c;
      } catch (e) {}
    }

    const mapaComps = new Map();

    // 1. Ler competicoes_br.json local (estrutura { competicoes: [{ id, nome, uf, estado, ano, mes }] })
    try {
      const rLoc = await fetch("competicoes_br.json?t=" + Date.now());
      if (rLoc.ok) {
        const jsonLoc = await rLoc.json();
        const arrLoc = Array.isArray(jsonLoc) ? jsonLoc : (jsonLoc.competicoes || []);
        arrLoc.forEach(cp => {
          const uf = String(cp.uf || "").toUpperCase().trim();
          const ano = Number(cp.ano) || 0;
          if ((uf === "MS" || ehCompeticaoMS(cp)) && ano >= 2026) {
            mapaComps.set(cp.id, {
              id: cp.id,
              name: cp.nome || cp.name || cp.id,
              city: "Mato Grosso do Sul (MS)",
              start_date: `${ano}-${String(cp.mes || 1).padStart(2, "0")}-01`,
              end_date: `${ano}-${String(cp.mes || 1).padStart(2, "0")}-28`
            });
          }
        });
      }
    } catch (e) {}

    // 2. Complementar com API oficial da WCA (2026+ em diante, incluindo novas lançadas)
    try {
      const resComps = await fetch(`${BASE_WCA}/competitions?country_iso2=BR&start=2026-01-01&per_page=100`);
      if (resComps.ok) {
        const todas = await resComps.json();
        todas.filter(ehCompeticaoMS).forEach(cp => {
          mapaComps.set(cp.id, {
            id: cp.id,
            name: cp.name,
            city: cp.city || "Mato Grosso do Sul",
            start_date: cp.start_date,
            end_date: cp.end_date || cp.start_date
          });
        });
      }
    } catch (e) {}

    if (!mapaComps.has("PantanalCubing2026") && !mapaComps.has("PantanalCubingMS2026")) {
      mapaComps.set("PantanalCubing2026", { id: "PantanalCubing2026", name: "Pantanal Cubing 2026", city: "Mato Grosso do Sul (MS)", start_date: "2026-12-20", end_date: "2026-12-20" });
    }
    mapaComps.delete("UFMSSpaceRubik2026");
    const compsMS = Array.from(mapaComps.values()).sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""));
    const resultados = [];

    for (const comp of compsMS) {
      try {
        const r = await fetch(`${BASE_WCA}/competitions/${encodeURIComponent(comp.id)}/results`);
        if (!r.ok) continue;
        const lista = await r.json();
        if (!Array.isArray(lista) || lista.length === 0) continue;
        lista.forEach(item => {
          const ehFinal = item.round_type_id === "f" || item.round_type_id === "c";
          resultados.push({
            compId: comp.id,
            compName: comp.name,
            compDate: comp.start_date,
            eventId: item.event_id,
            pos: ehFinal ? (Number(item.pos) || 99) : 99,
            name: item.name,
            wcaId: item.wca_id || "",
            bestSingle: Number(item.best) > 0 ? Number(item.best) : 9999999
          });
        });
      } catch (e) {}
    }

    const pacote = { ts: Date.now(), compsMS, resultados };
    if (compsMS.length > 0) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(pacote));
    }
    return pacote;
  };

  window.calcularClassificacaoCopaMS = function(resultados, modalidade = "333", busca = "") {
    const mapa = new Map();
    const compsPorPessoa = new Map();

    resultados.forEach(r => {
      const chave = r.wcaId || r.name;
      if (!compsPorPessoa.has(chave)) compsPorPessoa.set(chave, new Set());
      compsPorPessoa.get(chave).add(r.compId);

      if (modalidade !== "geral" && r.eventId !== modalidade) return;

      if (!mapa.has(chave)) {
        mapa.set(chave, {
          name: r.name,
          wcaId: r.wcaId,
          pontos: 0,
          podios: 0,
          melhorSingle: 9999999,
          compsEvento: new Set()
        });
      }
      const p = mapa.get(chave);
      p.pontos += calcularPontosPosicao(r.pos);
      if (r.pos >= 1 && r.pos <= 3) p.podios += 1;
      if (r.eventId === "333" && r.bestSingle > 0 && r.bestSingle < p.melhorSingle) p.melhorSingle = r.bestSingle;
      p.compsEvento.add(r.compId);
    });

    const q = (busca || "").toLowerCase().trim();
    return Array.from(mapa.values())
      .map(p => ({
        ...p,
        totalComps: modalidade === "geral"
          ? (compsPorPessoa.get(p.wcaId || p.name)?.size || p.compsEvento.size)
          : p.compsEvento.size
      }))
      .filter(p => !q || p.name.toLowerCase().includes(q) || (p.wcaId && p.wcaId.toLowerCase().includes(q)))
      .sort((a, b) => {
        if (b.pontos !== a.pontos) return b.pontos - a.pontos;
        if (b.podios !== a.podios) return b.podios - a.podios;
        if (a.melhorSingle !== b.melhorSingle) return a.melhorSingle - b.melhorSingle;
        return b.totalComps - a.totalComps;
      });
  };

  window.renderCuboMontandoCopaMS = function() {
    const cores = ["#ffffff", "#ffd500", "#009b48", "#0045ad", "#ff5900", "#b90000"];
    const celulas = Array.from({ length: 9 }, (_, i) => {
      const delay = (i * 0.14).toFixed(2);
      const corFinal = i === 4 ? "#0045ad" : (i % 2 === 0 ? "#ffd500" : "#009b48");
      return `<div class="cms-cube-cell" style="--cor-ini:${cores[i % 6]};--cor-fim:${corFinal};animation-delay:${delay}s;"></div>`;
    }).join("");
    return `
      <style>
        @keyframes cmsSolveCell { 0% { transform: rotateY(180deg) scale(0.75); background: var(--cor-ini); } 55% { transform: rotateY(20deg) scale(1.05); background: var(--cor-ini); } 100% { transform: rotateY(0deg) scale(1); background: var(--cor-fim); } }
        @keyframes cmsCubeFloat { 0%, 100% { transform: rotateX(14deg) rotateY(-18deg); } 50% { transform: rotateX(20deg) rotateY(18deg); } }
        .cms-cube-stage { width: 78px; height: 78px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 6px; background: #111827; border-radius: 10px; box-shadow: 0 10px 24px rgba(0,36,84,0.28); animation: cmsCubeFloat 4.5s ease-in-out infinite; cursor: pointer; }
        .cms-cube-cell { border-radius: 4px; animation: cmsSolveCell 1.6s cubic-bezier(.22,1,.36,1) forwards; }
      </style>
      <div class="cms-cube-stage" title="Clique para embaralhar e montar novamente" onclick="this.querySelectorAll('.cms-cube-cell').forEach(c=>{c.style.animation='none';c.offsetHeight;c.style.animation='';})">${celulas}</div>
    `;
  };

  let estadoCopaMS = { modalidade: "geral", busca: "", dados: JSON.parse(localStorage.getItem(CACHE_KEY) || "null") };

  window.compartilharCopaMSNoFeed = function() {
    const mod = estadoCopaMS.modalidade;
    const lista = window.calcularClassificacaoCopaMS(estadoCopaMS.dados?.resultados || [], mod, "");
    const top3 = lista.slice(0, 3).map((p, i) => `${i + 1}º ${p.name} (${p.pontos} pts • ${p.podios} pódios)`).join("\n");
    const texto = `Classificação atualizada da Copa MS de Cubo Mágico (Geral):\n\n${top3 || "Disputa oficial em Mato Grosso do Sul!"}`;
    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Cubista", e: "" };
    const uid = eu.uid || (eu.e && window.getUidPorEmailCMS ? window.getUidPorEmailCMS(eu.e) : "");
    const posts = JSON.parse(localStorage.getItem("cms_feed_v2") || "[]");
    posts.unshift({ id: Date.now(), autorUid: uid, autor: eu.n || "Cubista", autorEmail: eu.e || "", iniciais: (eu.n || "CM").slice(0, 2).toUpperCase(), data: "Agora mesmo", texto, reacoes: { "👍": 0, "❤️": 0, "🔥": 0, "🤯": 0, "👏": 0 }, comentarios: [] });
    localStorage.setItem("cms_feed_v2", JSON.stringify(posts));
    if (typeof postsCubistas !== "undefined") { postsCubistas.length = 0; posts.forEach(x => postsCubistas.push(x)); }
    if (window.mostrarToastCMS) window.mostrarToastCMS("Classificação da Copa MS compartilhada no feed!", "sucesso");
    if (typeof window.renderFeed === "function") window.renderFeed();
    document.querySelector('[data-tab="tab-feed"]')?.click();
  };

  window.salvarVideoCopaMS = function() {
    const url = (document.getElementById("copa-ms-video-input")?.value || "").trim();
    localStorage.setItem("cms_copa_ms_video", url);
    window.renderPaginaCopaMS();
  };

  function extrairEmbedYoutube(url) {
    if (!url) return "";
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
    return m ? `https://youtube.com{m[1]}` : "";
  }

  window.renderPaginaCopaMS = function() {
    const view = document.getElementById("tab-copa-ms");
    if (!view) return;
    const dados = estadoCopaMS.dados || { compsMS: [], resultados: [] };
    const lista = window.calcularClassificacaoCopaMS(dados.resultados || [], estadoCopaMS.modalidade, estadoCopaMS.busca);
    const compsMS = dados.compsMS || [];
    const videoUrl = localStorage.getItem("cms_copa_ms_video") || "";
    const embedSrc = extrairEmbedYoutube(videoUrl);

    const mods = [
      { id: "333", label: "3x3x3" },
      { id: "geral", label: "Geral (Todas)" },
      { id: "222", label: "2x2x2" },
      { id: "444", label: "4x4x4" },
      { id: "333oh", label: "3x3 OH" },
      { id: "pyram", label: "Pyraminx" },
      { id: "skewb", label: "Skewb" }
    ];

    const etapasHtml = compsMS.length > 0 ? `
      <div style="margin-bottom:16px;">
        <div style="font-size:12px;font-weight:800;color:#65676b;text-transform:uppercase;margin-bottom:8px;">Etapas Oficiais WCA • Mato Grosso do Sul (2026+)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
          ${compsMS.map(cp => {
            const encerrada = new Date(cp.end_date || cp.start_date) <= new Date();
            const badge = encerrada ? `<span style="background:#e7f3ff;color:#1877f2;font-size:11px;font-weight:700;padding:2px 8px;border-radius:12px;">Pontuando</span>` : `<span style="background:#e6f4ea;color:#137333;font-size:11px;font-weight:700;padding:2px 8px;border-radius:12px;">Em breve • WCA</span>`;
            const urlComp = ["https:", "", "www.worldcubeassociation.org", "competitions", encodeURIComponent(cp.id)].join("/");
            return `<a href="${urlComp}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;background:#f8f9fa;border:1px solid #dddfe2;border-radius:8px;padding:10px 12px;display:block;color:#050505;"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;"><strong style="font-size:13px;color:#002454;">${cp.name}</strong>${badge}</div><div style="font-size:12px;color:#65676b;">${cp.city} • ${cp.start_date}</div></a>`;
          }).join("")}
        </div>
      </div>` : "";

    const linhasHtml = lista.length === 0
      ? `<tr><td colspan="6" style="padding:24px;text-align:center;color:#65676b;">Nenhum competidor encontrado nesta modalidade ou filtro.</td></tr>`
      : lista.map((p, idx) => {
          const pos = idx + 1;
          const bordaZona = pos <= 3 ? "border-left:4px solid #1877f2;" : pos <= 6 ? "border-left:4px solid #00a400;" : "border-left:4px solid transparent;";
          const linkWca = p.wcaId ? ["https:", "", "www.worldcubeassociation.org", "persons", encodeURIComponent(p.wcaId)].join("/") : ("https:" + "https://worldcubeassociation.org" + encodeURIComponent(p.name));
          return `<tr style="border-bottom:1px solid #e4e6eb;${bordaZona}background:${idx % 2 === 0 ? '#fff' : '#fafbfc'};"><td style="padding:11px 12px;font-weight:800;color:${pos <= 3 ? '#1877f2' : '#050505'};width:48px;">${pos}º</td><td style="padding:11px 12px;"><a href="${linkWca}" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#050505;text-decoration:none;display:inline-flex;align-items:center;gap:6px;" onmouseover="this.style.color='#1877f2';this.style.textDecoration='underline'" onmouseout="this.style.color='#050505';this.style.textDecoration='none'">${p.name}${p.wcaId ? `<span style="font-size:11px;font-weight:600;color:#65676b;background:#f0f2f5;padding:2px 6px;border-radius:4px;">${p.wcaId}</span>` : ""}</a></td><td style="padding:11px 12px;text-align:center;font-weight:900;font-size:15px;color:#002454;background:#f0f4ff;">${p.pontos}</td><td style="padding:11px 12px;text-align:center;font-weight:700;color:#1c1e21;">${p.podios}</td><td style="padding:11px 12px;text-align:center;font-family:monospace;font-weight:700;color:#1877f2;">${window.formatarTempoCopaMS(p.melhorSingle)}</td><td style="padding:11px 12px;text-align:center;color:#65676b;font-weight:600;">${p.totalComps}</td></tr>`;
        }).join("");

    view.innerHTML = `
      <div class="card-section" style="padding:20px;margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding-bottom:16px;border-bottom:1px solid #e4e6eb;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:16px;">
            ${window.renderCuboMontandoCopaMS()}
            <div>
              <h2 style="margin:0;font-size:21px;font-weight:900;color:#002454;">Copa MS de Cubo Mágico</h2>
              <p style="margin:4px 0 0;font-size:13px;color:#65676b;">Ranking oficial WCA exclusivo de Mato Grosso do Sul • ${compsMS.length} etapas MS registradas</p>
              <div style="margin-top:6px;font-size:12px;color:#1c1e21;"><strong>Pontuação:</strong> 1º ao 3º = 3 pts • 4º ao 6º = 1 pt • 7º+ = 0 pts | <strong>Desempate:</strong> 1º Pódios, 2º Menor Single 3x3, 3º Competições</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.abrirCopaMS(true)" style="padding:8px 14px;border:none;border-radius:6px;background:#e4e6eb;color:#050505;font-weight:700;font-size:13px;cursor:pointer;">Atualizar WCA</button>
            <button type="button" onclick="window.compartilharCopaMSNoFeed()" style="padding:8px 16px;border:none;border-radius:6px;background:#1877f2;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">Compartilhar no Feed</button>
          </div>
        </div>
        ${etapasHtml}
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div></div>
          <input id="copa-ms-busca-input" type="text" value="${estadoCopaMS.busca}" oninput="window.filtrarNomeCopaMS(this.value)" placeholder="Filtrar nome ou WCA ID..." style="background:#f0f2f5;border:none;border-radius:20px;padding:8px 16px;font-size:13px;width:240px;outline:none;">
        </div>
        <div style="overflow-x:auto;border:1px solid #dddfe2;border-radius:8px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:left;">
            <thead><tr style="background:#002454;color:#ffffff;font-size:12px;text-transform:uppercase;"><th style="padding:10px 12px;">POS</th><th style="padding:10px 12px;">COMPETIDOR (CLIQUE P/ WCA)</th><th style="padding:10px 12px;text-align:center;color:#ffffff;">PTS</th><th style="padding:10px 12px;text-align:center;">POD</th><th style="padding:10px 12px;text-align:center;">SINGLE 3x3</th><th style="padding:10px 12px;text-align:center;">COMP</th></tr></thead>
            <tbody>${linhasHtml}</tbody>
          </table>
        </div>
      </div>
      <div class="card-section" style="padding:20px;">
        <h3 style="margin:0 0 8px;font-size:17px;font-weight:800;color:#050505;">Vídeo Destaque da Copa MS</h3>
        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <input id="copa-ms-video-input" type="text" value="${videoUrl}" placeholder="Cole o link do YouTube da etapa ou final da Copa MS..." style="flex:1;min-width:240px;padding:9px 12px;border:1px solid #ccd0d5;border-radius:8px;font-size:13px;">
          <button type="button" onclick="window.salvarVideoCopaMS()" style="padding:9px 16px;border:none;border-radius:8px;background:#1877f2;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">Salvar vídeo</button>
        </div>
        ${embedSrc ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;background:#000;"><iframe src="${embedSrc}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe></div>` : `<div style="background:#f0f2f5;padding:24px;border-radius:8px;text-align:center;color:#65676b;font-size:13px;">Nenhum vídeo adicionado ainda. Cole um link do YouTube acima para exibir aqui.</div>`}
      </div>`;
  };

  window.setModalidadeCopaMS = function(mod) { estadoCopaMS.modalidade = mod; window.renderPaginaCopaMS(); };
  window.filtrarNomeCopaMS = function(val) { estadoCopaMS.busca = val; window.renderPaginaCopaMS(); const inp = document.getElementById("copa-ms-busca-input"); if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); } };
  window.abrirCopaMS = async function(forcar = false) {
    const view = document.getElementById("tab-copa-ms"); if (!view) return;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-view").forEach(v => v.style.display = "none");
    if (view.parentElement) view.parentElement.style.display = "";
    view.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.renderPaginaCopaMS();
    if (!estadoCopaMS.dados || forcar) { estadoCopaMS.dados = await window.carregarDadosCopaMS(forcar); window.renderPaginaCopaMS(); }
  };
  setTimeout(async () => { try { estadoCopaMS.dados = await window.carregarDadosCopaMS(false); const v = document.getElementById("tab-copa-ms"); if (v && v.style.display === "block") window.renderPaginaCopaMS(); } catch (e) {} }, 300);
})();
