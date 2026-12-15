window.calcularIdadeCubista = function(dataNasc) {
  if (!dataNasc) return null;
  const hoje = new Date();
  const nasc = new Date(dataNasc + "T00:00:00");
  if (isNaN(nasc.getTime())) return null;
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade >= 0 ? idade : null;
};

window.renderColunaEsquerdaPerfil = function(alvo, extra, isMe, fotosDoUsuario) {
  const recs = extra.wcaData?.recordes || {};
  const nomes = {"333":"3x3x3","222":"2x2x2","444":"4x4x4","555":"5x5x5","666":"6x6x6","777":"7x7x7","333bf":"3x3 BLD","333fm":"FMC","333oh":"3x3 OH","clock":"Clock","minx":"Megaminx","pyram":"Pyraminx","skewb":"Skewb","sq1":"Square-1","444bf":"4x4 BLD","555bf":"5x5 BLD","333mbf":"Multi-BLD"};
  const fmt = (cs) => !cs || cs <= 0 ? "-" : (cs/100 < 60 ? (cs/100).toFixed(2)+"s" : Math.floor(cs/6000)+":"+((cs/100)%60).toFixed(2).padStart(5,"0"));
  const cards = Object.keys(recs).filter(ev => recs[ev]?.single).map(ev => `
    <div style="background:#f0f2f5;border:1px solid #dddfe2;border-radius:8px;padding:8px;text-align:center;">
      <div style="font-size:11px;font-weight:800;color:#65676b;">${nomes[ev] || ev.toUpperCase()}</div>
      <div style="font-size:17px;font-weight:900;color:#1877f2;">${fmt(recs[ev].single.best)}</div>
      <div style="font-size:10px;color:#002454;font-weight:700;">SINGLE • BR #${recs[ev].single.national_rank || "-"}</div>
    </div>`).join("");

  const vis = extra.visibilidade || {};
  const showCubo = vis.cubo !== false, showTrabalho = vis.trabalho !== false, showEstudo = vis.estudo !== false;
  const showCidade = vis.cidade !== false, showOrigem = vis.origem !== false, showIdade = vis.idade !== false;
  const showInicio = vis.inicio !== false, showClube = vis.clube !== false;
  const idadeCalculada = window.calcularIdadeCubista(extra.nascimento);

  const modal = (isMe && extra.editandoBio) ? `
    <div id="pagina-editar-detalhes-cms" style="position:fixed;inset:56px 0 0 0;background:#f0f2f5;z-index:850;overflow-y:auto;padding:20px 16px 40px;">
      <div class="card-section" style="max-width:1120px;margin:0 auto;padding:24px;border:1px solid #dddfe2;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:16px;margin-bottom:20px;border-bottom:1px solid #e4e6eb;">
          <div>
            <h2 style="margin:0;font-size:20px;font-weight:800;color:#050505;">Editar detalhes do perfil</h2>
            <p style="margin:4px 0 0;font-size:14px;color:#65676b;">Os campos marcados serão exibidos na sua Apresentação pública.</p>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="button" onclick="window.fecharEditorApresentacao('${alvo.e}')" style="padding:9px 16px;border:none;border-radius:6px;background:#e4e6eb;color:#050505;font-weight:700;font-size:14px;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="window.salvarDetalhesApresentacao('${alvo.e}')" style="padding:9px 20px;border:none;border-radius:6px;background:#1877f2;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">Salvar alterações</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:18px;font-size:14px;color:#050505;">
          <div style="grid-column:1 / -1;">
            <label style="font-weight:700;display:block;margin-bottom:6px;color:#1c1e21;">Bio / Apresentação</label>
            <textarea id="edit-bio" rows="2" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-family:inherit;font-size:14px;background:#fff;">${extra.bio || ""}</textarea>
          </div>

          <div>
            <label style="font-weight:700;display:block;margin-bottom:6px;color:#1c1e21;">País</label>
            <div id="edit-perfil-pais-wrap"></div>
          </div>

          <div>
            <label style="font-weight:700;display:block;margin-bottom:6px;color:#1c1e21;">Idioma preferido</label>
            ${window.renderSeletorIdiomaCMS ? window.renderSeletorIdiomaCMS("edit-perfil-idioma", extra.language || "") : ""}
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Cubo principal</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-cubo" ${showCubo ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-cubo" value="${extra.cuboMain || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Equipe ou Clube</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-clube" ${showClube ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-clube" value="${extra.clube || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Cargo / Trabalho</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-trabalho" ${showTrabalho ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-trabalho" value="${extra.trabalho || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Formação acadêmica</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-estudo" ${showEstudo ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-estudo" value="${extra.estudo || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Cidade atual</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-cidade" ${showCidade ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-cidade" value="${extra.cidade || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Cidade natal</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-origem" ${showOrigem ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input id="edit-origem" value="${extra.origem || ""}" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Data de nascimento</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-idade" ${showIdade ? "checked" : ""}> Exibir idade</label>
            </div>
            <input type="date" id="edit-nascimento" value="${extra.nascimento || ""}" style="width:100%;padding:9px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-weight:700;color:#1c1e21;">Cubista desde (ano)</label>
              <label style="font-size:12px;color:#65676b;cursor:pointer;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="vis-inicio" ${showInicio ? "checked" : ""}> Exibir no perfil</label>
            </div>
            <input type="number" id="edit-inicio" value="${extra.inicio || ""}" min="1980" max="2030" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #ccd0d5;box-sizing:border-box;font-size:14px;">
          </div>
        </div>
      </div>
    </div>` : "";

  const svgGlobe = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`;
  const svgCube  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M21 16.5c0 .38-.21.71-.53.88l-7.9 4.44c-.16.12-.36.18-.57.18-.21 0-.41-.06-.57-.18l-7.9-4.44A.991.991 0 0 1 3 16.5v-9c0-.38.21-.71.53-.88l7.9-4.44c.16-.12.36-.18.57-.18.21 0 .41.06.57.18l7.9 4.44c.32.17.53.5.53.88v9zM12 4.15L6.04 7.5 12 10.85l5.96-3.35L12 4.15zM5 15.91l6 3.38v-6.71L5 9.21v6.7zm14 0v-6.7l-6 3.37v6.71l6-3.38z"/></svg>`;
  const svgWork  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>`;
  const svgClub  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`;
  const svgGrad  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>`;
  const svgHome  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`;
  const svgPin   = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
  const svgTime  = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>`;
  const svgWca   = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#8c939d" style="flex-shrink:0;"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>`;

  return `
    <div class="social-card" style="padding:16px;">
      <h3 style="margin:0 0 12px;font-size:20px;font-weight:800;color:#050505;">Apresentação</h3>
      ${extra.bio ? `<p style="margin:0 0 12px;font-size:15px;line-height:1.35;text-align:center;color:#050505;">${extra.bio}</p>` : ""}
      ${isMe ? `<button type="button" onclick="window.abrirEditorApresentacao('${alvo.e}')" style="width:100%;margin-bottom:14px;padding:8px 12px;background:#e4e6eb;border:none;border-radius:6px;font-weight:600;font-size:14px;color:#050505;cursor:pointer;">Editar bio</button>` : ""}

      <div style="display:flex;flex-direction:column;gap:12px;font-size:15px;color:#050505;border-top:${extra.bio || isMe ? "1px solid #e4e6eb" : "none"};padding-top:12px;">
        ${(showTrabalho && extra.trabalho) ? `<div style="display:flex;align-items:center;gap:10px;">${svgWork}<span>Trabalha na empresa <strong>${extra.trabalho}</strong></span></div>` : ""}
        ${(showEstudo && extra.estudo) ? `<div style="display:flex;align-items:center;gap:10px;">${svgGrad}<span>Estudou em <strong>${extra.estudo}</strong></span></div>` : ""}
        ${(showCidade && extra.cidade) ? `<div style="display:flex;align-items:center;gap:10px;">${svgHome}<span>Mora em <strong>${extra.cidade}</strong></span></div>` : ""}
        ${(showOrigem && extra.origem) ? `<div style="display:flex;align-items:center;gap:10px;">${svgPin}<span>De <strong>${extra.origem}</strong></span></div>` : ""}
        ${(showClube && extra.clube) ? `<div style="display:flex;align-items:center;gap:10px;">${svgClub}<span>Equipe/Clube <strong>${extra.clube}</strong></span></div>` : ""}
        ${(showCubo && extra.cuboMain) ? `<div style="display:flex;align-items:center;gap:10px;">${svgCube}<span>Cubo principal <strong>${extra.cuboMain}</strong></span></div>` : ""}
        ${extra.country ? `<div style="display:flex;align-items:center;gap:10px;">${svgGlobe}<span>País <strong>${window.getNomePaisCMS ? window.getNomePaisCMS(extra.country) : extra.country}</strong> ${window.renderCountryFlagCMS ? window.renderCountryFlagCMS(extra.country, "sm") : ""}</span></div>` : ""}
        ${(showInicio && extra.inicio) ? `<div style="display:flex;align-items:center;gap:10px;">${svgTime}<span>Cubista desde <strong>${extra.inicio}</strong></span></div>` : ""}
        ${extra.wcaData ? `<div style="display:flex;align-items:center;gap:10px;">${svgWca}<span>WCA ID <strong>${extra.wcaData.id}</strong> (${extra.wcaData.competicoes} competições)</span></div>` : ""}
      </div>

      ${isMe ? `<button type="button" onclick="window.abrirEditorApresentacao('${alvo.e}')" style="width:100%;margin-top:16px;padding:8px 12px;background:#e4e6eb;border:none;border-radius:6px;font-weight:600;font-size:14px;color:#050505;cursor:pointer;">Editar detalhes</button>` : ""}
      ${modal}

      <div style="margin-top:16px;padding-top:14px;border-top:1px solid #e4e6eb;">
        <strong style="font-size:16px;font-weight:700;color:#050505;display:block;margin-bottom:10px;">Em Destaque (Singles WCA)</strong>
        ${cards ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${cards}</div>` : `<div style="font-size:13px;color:#65676b;background:#f0f2f5;padding:10px;border-radius:8px;text-align:center;">Vincule seu WCA ID na aba Sobre para mostrar seus Singles aqui.</div>`}
      </div>
    </div>`;
};
