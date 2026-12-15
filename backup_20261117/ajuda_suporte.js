(function() {
  const FAQS_CMS = [
    { cat: "Conta e WCA", p: "1. Como vinculo meu WCA ID oficial no meu perfil?", r: "Acesse seu Perfil, clique no botão azul 'Vincular / Atualizar WCA ID' (ou abra Configurações e privacidade no menu superior direito) e digite seu código WCA (ex: 2024ALME13). Seus tempos oficiais e competições são sincronizados automaticamente." },
    { cat: "Feed e Solves", p: "2. Como publico um tempo (Solve) ou vídeo no Feed?", r: "Na caixa 'No que você está treinando hoje?' no topo do Feed, escreva seu comentário, clique em 'Tempo / PB' para anexar a modalidade e o tempo exato, ou em 'Foto / Vídeo' para enviar mídia ou colar um link do YouTube." },
    { cat: "Reels", p: "3. Como funcionam os Reels de Speedcubing?", r: "Clique no ícone de Reels na barra superior para assistir a vídeos curtos verticais (9:16). Role a rodinha do mouse para baixo ou deslize no celular para trocar de vídeo, ou clique em '+ Criar Reel' para publicar seus próprios vídeos." },
    { cat: "Stories", p: "4. Como publicar Stories com música ou gravar na hora?", r: "No topo do Feed, clique em 'Criar story'. Você pode escolher uma foto ou vídeo do dispositivo, usar a câmera ao vivo ou pesquisar uma música para tocar junto com o seu Story por 24 horas." },
    { cat: "Marketplace", p: "5. Como anunciar ou comprar cubos no Marketplace?", r: "Clique no ícone de loja (Marketplace) na barra superior, clique em '+ Vender Cubo', informe o modelo, estado de conservação, preço e fotos para negociar diretamente com outros cubistas." },
    { cat: "Segurança", p: "6. Como altero minha senha, nome ou foto de capa?", r: "Clique na sua foto no canto superior direito -> 'Configurações e privacidade' para editar nome, cidade, biografia, WCA ID e senha. Para capa ou avatar, passe o mouse sobre a imagem no seu Perfil e clique em 'Editar'." },
    { cat: "Comunidade", p: "7. O MS AO CUBO é gratuito?", r: "Sim! O MS AO CUBO é uma plataforma comunitária gratuita criada para conectar cubistas de Mato Grosso do Sul, do Brasil e do mundo inteiro." }
  ];

  function gerarHtmlFaqs(filtro = "") {
    const f = filtro.toLowerCase().trim();
    const lista = f ? FAQS_CMS.filter(x => x.p.toLowerCase().includes(f) || x.r.toLowerCase().includes(f) || x.cat.toLowerCase().includes(f)) : FAQS_CMS;
    return lista.map(item => `
      <div style="background:#fff;border:1px solid #e4e6eb;border-radius:12px;padding:16px 18px;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
        <span style="display:inline-block;background:#e7f3ff;color:#1877f2;font-size:11px;font-weight:800;padding:3px 10px;border-radius:12px;margin-bottom:6px;">${item.cat}</span>
        <h4 style="margin:0 0 8px;font-size:16px;font-weight:800;color:#050505;">${item.p}</h4>
        <p style="margin:0;font-size:14px;line-height:1.55;color:#4b4f56;">${item.r}</p>
      </div>
    `).join("") || `<div style="background:#fff;padding:30px;border-radius:12px;text-align:center;color:#65676b;">Nenhuma dúvida encontrada para "${filtro}".</div>`;
  }

  window.abrirCentralAjudaSuporteCMS = function(abaInicial = "faq") {
    document.getElementById("fb-account-dropdown")?.remove();
    document.querySelectorAll(".tab-view").forEach(v => v.style.display = "none");
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    const vp = document.getElementById("view-perfil");
    if (vp) vp.style.display = "none";

    let page = document.getElementById("view-ajuda-suporte");
    if (!page) {
      page = document.createElement("div");
      page.id = "view-ajuda-suporte";
      page.className = "tab-view";
      const ref = document.getElementById("tab-feed") || document.body.lastElementChild;
      ref.parentNode.insertBefore(page, ref);
    }
    page.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });

    const eu = window.getUsuarioAtualCMS ? window.getUsuarioAtualCMS() : { n: "Cubista", e: "" };
    page.innerHTML = `
      <div style="background:linear-gradient(135deg,#1877f2,#0d47a1);color:#fff;padding:34px 20px;margin-bottom:24px;">
        <div style="max-width:1040px;margin:0 auto;">
          <button type="button" onclick="document.querySelector('.tab-btn[data-tab=tab-feed]')?.click()" style="background:rgba(255,255,255,0.18);color:#fff;border:none;padding:7px 14px;border-radius:20px;font-size:13px;font-weight:700;cursor:pointer;margin-bottom:14px;">← Voltar para o Feed</button>
          <h1 style="margin:0 0 8px;font-size:28px;font-weight:900;">Central de Ajuda & Privacidade — MS AO CUBO</h1>
          <p style="margin:0 0 18px;font-size:15px;opacity:0.92;">Tire suas dúvidas sobre WCA ID, Feed, Reels, Stories, Marketplace e Política de Privacidade.</p>
          <input id="inp-busca-ajuda-page" type="text" placeholder="🔍 Pesquisar uma dúvida (ex: WCA ID, senha, Reels, Marketplace...)" style="width:100%;max-width:560px;padding:12px 16px;border-radius:24px;border:none;font-size:14px;outline:none;box-shadow:0 4px 14px rgba(0,0,0,0.18);">
        </div>
      </div>

      <div style="max-width:1040px;margin:0 auto;padding:0 16px 40px;display:grid;grid-template-columns:260px 1fr;gap:20px;align-items:start;">
        <aside style="background:#fff;border-radius:12px;padding:12px;box-shadow:0 1px 4px rgba(0,0,0,0.08);display:flex;flex-direction:column;gap:6px;">
          <button type="button" id="nav-ajuda-faq" style="text-align:left;padding:11px 14px;border:none;border-radius:8px;font-size:14px;font-weight:800;cursor:pointer;background:#e7f3ff;color:#1877f2;">❓ Perguntas Frequentes (FAQ)</button>
          <button type="button" id="nav-ajuda-termos" style="text-align:left;padding:11px 14px;border:none;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;background:transparent;color:#050505;">📜 Termos e Privacidade</button>
          <button type="button" id="nav-ajuda-suporte" style="text-align:left;padding:11px 14px;border:none;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;background:transparent;color:#050505;">✉️ Contato com o Suporte</button>
        </aside>

        <main style="display:flex;flex-direction:column;gap:14px;">
          <section id="sec-ajuda-faq" style="display:flex;flex-direction:column;gap:12px;">${gerarHtmlFaqs()}</section>
          <section id="sec-ajuda-termos" style="display:none;background:#fff;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.08);line-height:1.65;color:#222;font-size:14px;">
            <div style="background:#e7f3ff;padding:10px 14px;border-radius:8px;color:#1877f2;font-weight:700;margin-bottom:14px;">Última atualização: Novembro de 2026 • Plataforma MS AO CUBO (ACMS)</div>
            <h2 style="margin:0 0 12px;font-size:20px;color:#050505;">Termos de Uso e Política de Privacidade</h2>
            <h4 style="margin:14px 0 4px;">1. Aceitação e Finalidade da Plataforma</h4>
            <p style="margin:0;">O <strong>MS AO CUBO</strong> é uma rede social dedicada à comunidade de cubo mágico e speedcubing, permitindo o compartilhamento de resultados, vídeos, eventos, treinos e trocas entre praticantes.</p>
            <h4 style="margin:14px 0 4px;">2. Coleta e Proteção de Dados Pessoais</h4>
            <p style="margin:0;">Coletamos apenas as informações fornecidas voluntariamente no cadastro e perfil (nome, e-mail, cidade, foto de perfil, publicações e WCA ID). Seus dados nunca são vendidos nem repassados a terceiros.</p>
            <h4 style="margin:14px 0 4px;">3. Integração com Dados Públicos da WCA</h4>
            <p style="margin:0;">Ao vincular um WCA ID, resultados oficiais de competições públicas da World Cube Association podem ser exibidos no seu perfil e nos rankings da comunidade.</p>
            <h4 style="margin:14px 0 4px;">4. Conduta da Comunidade</h4>
            <p style="margin:0;">É proibido publicar conteúdo ofensivo, spam, anúncios fraudulentos no Marketplace ou materiais que violem direitos autorais.</p>
            <h4 style="margin:14px 0 4px;">5. Direitos do Usuário e Exclusão</h4>
            <p style="margin:0;">Você pode editar suas informações em <em>Configurações e privacidade</em> ou solicitar a exclusão da sua conta pelo e-mail oficial <strong>aocuboms@gmail.com</strong>.</p>
          </section>
          <section id="sec-ajuda-suporte" style="display:none;background:#fff;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.08);">
            <h2 style="margin:0 0 8px;font-size:20px;color:#050505;">✉️ Atendimento Oficial MS AO CUBO</h2>
            <p style="margin:0 0 16px;font-size:14px;color:#4b4f56;">Precisa recuperar sua conta, reportar um problema técnico ou falar com a organização do MS AO CUBO? Entre em contato pelo canal oficial:</p>
            <div style="background:#f0f2f5;padding:18px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div>
                <div style="font-size:12px;font-weight:700;color:#65676b;">E-MAIL OFICIAL DE SUPORTE</div>
                <div style="font-size:18px;font-weight:900;color:#1877f2;margin-top:2px;">aocuboms@gmail.com</div>
              </div>
              <div style="display:flex;gap:10px;">
                <button type="button" onclick="navigator.clipboard.writeText('aocuboms@gmail.com');alert('✅ E-mail aocuboms@gmail.com copiado!')" style="padding:10px 16px;border-radius:8px;border:1px solid #ccc;background:#fff;color:#050505;font-size:13px;font-weight:700;cursor:pointer;">📋 Copiar e-mail</button>
                <a href="mailto:aocuboms@://gmail.com{encodeURIComponent(eu.n || 'Cubista')}" style="padding:10px 18px;border-radius:8px;border:none;background:#1877f2;color:#fff;font-size:13px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">Enviar E-mail Agora ↗</a>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    const ativarSecao = (sec) => {
      ["faq", "termos", "suporte"].forEach(k => {
        document.getElementById("sec-ajuda-" + k).style.display = (k === sec) ? (k === "faq" ? "flex" : "block") : "none";
        const btn = document.getElementById("nav-ajuda-" + k);
        btn.style.background = (k === sec) ? "#e7f3ff" : "transparent";
        btn.style.color = (k === sec) ? "#1877f2" : "#050505";
      });
    };

    document.getElementById("nav-ajuda-faq").onclick = () => ativarSecao("faq");
    document.getElementById("nav-ajuda-termos").onclick = () => ativarSecao("termos");
    document.getElementById("nav-ajuda-suporte").onclick = () => ativarSecao("suporte");
    document.getElementById("inp-busca-ajuda-page").oninput = (e) => {
      ativarSecao("faq");
      document.getElementById("sec-ajuda-faq").innerHTML = gerarHtmlFaqs(e.target.value);
    };
    ativarSecao(abaInicial);
  };
})();
