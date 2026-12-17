/* Vision: interação nativa, sem bibliotecas e sem envio automático de dados. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js-ready');

  // Tema: a identidade noturna é o padrão; a escolha do visitante é lembrada.
  const themeButton = $('.theme-toggle');
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#080d18' : '#f1f4ef';
  }
  try { const saved = localStorage.getItem('vision-theme'); if (['dark', 'light'].includes(saved)) setTheme(saved); } catch { /* Preferência opcional. */ }
  themeButton.hidden = false;
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    try { localStorage.setItem('vision-theme', theme); } catch { /* Funciona sem armazenamento. */ }
  });

  const menuButton = $('.menu-toggle');
  const nav = $('.main-nav');
  menuButton.hidden = false;
  function closeMenu() { nav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu'); }
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $$('.main-nav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 851px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  // A animação é decorativa. Pode ser pausada e respeita a preferência do sistema.
  const motionButton = $('.motion-toggle');
  function setMotion(paused) {
    root.dataset.motion = paused ? 'paused' : 'playing';
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Reproduzir animação do símbolo' : 'Pausar animação do símbolo');
    $('.motion-icon').textContent = paused ? '▷' : 'Ⅱ';
  }
  setMotion(reduceMotion.matches);
  motionButton.hidden = false;
  motionButton.addEventListener('click', () => setMotion(root.dataset.motion !== 'paused'));
  reduceMotion.addEventListener('change', event => setMotion(event.matches));

  // Campo óptico pontilhado, desenhado uma vez por mudança de tamanho.
  const canvas = $('.particle-field');
  function drawField() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(pixelRatio, pixelRatio);
    const scale = Math.min(width / 520, height / 430);
    const centerX = width / 2;
    const centerY = height / 2;
    for (let y = 12; y < height; y += 5) {
      for (let x = 12; x < width; x += 5) {
        const nx = (x - centerX) / (170 * scale);
        const ny = (y - centerY) / (157 * scale);
        const radius = Math.sqrt(nx * nx + ny * ny);
        const rim = Math.exp(-Math.pow((radius - .95) * 5, 2));
        const texture = (Math.sin(x * .83 + y * .51) + Math.cos(y * .61 - x * .13) + 2) / 4;
        const opacity = rim * (.10 + texture * .35);
        if (opacity < .04) continue;
        ctx.fillStyle = `rgba(181,244,91,${opacity.toFixed(3)})`;
        ctx.fillRect(x, y, 1.2 + rim * texture, 1.2 + rim * texture);
      }
    }
  }
  drawField();
  if ('ResizeObserver' in window) new ResizeObserver(drawField).observe(canvas);

  // Filtros mantêm os projetos reais e anunciam o número de resultados.
  $('.project-filters').hidden = false;
  const projects = $$('.project');
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let count = 0;
    projects.forEach(project => { project.hidden = filter !== 'all' && !project.dataset.category.split(' ').includes(filter); if (!project.hidden) count++; });
    $$('[data-filter]').forEach(item => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active)); });
    $('.project-count').textContent = `${String(count).padStart(2, '0')} REGISTROS`;
  }));

  const galleryData = {
    vision: { title: 'Vision', category: '001 / IDENTIDADE + WEB / PROJETO PRÓPRIO', description: 'Campo de visão: enquadramento, tipografia e cor conectam a identidade às aplicações digitais.', images: [ ['assets/vision-logo-system.png', 'Direção do logotipo e suas aplicações'], ['assets/vision-direction.png', 'Direção de marca — Campo de visão'], ['assets/vision-manifesto.png', 'Manifesto — Abrir o campo'], ['assets/vision-oferta.png', 'Oferta — Ideia em sistema'], ['assets/vision-processo.png', 'Processo — Construir com intenção'] ] },
    black: { title: 'Lan House do Black', category: '002 / LANDING PAGE / ESTUDO AUTORIZADO', description: 'Estudo de desenvolvimento web publicado com autorização do proprietário. Apresentação dos serviços e presença digital de um pequeno negócio.', url: 'https://lan-house-do-black.pages.dev/', images: [ ['assets/black-web.png', 'Página inicial — Lan House do Black'] ] },
    sara: { title: 'Sára Zara', category: '003 / IDENTIDADE VISUAL', description: 'Projeto de identidade visual com logotipo, guia, paleta e materiais personalizados. Peças do portfólio original da Vision.', images: [ ['assets/sara-guia.jpg', 'Capa do guia visual'], ['assets/sara-post.jpg', 'Post — Política sem permissão'], ['assets/sara-agenda.jpg', 'Peça de agenda'], ['assets/sara-logo.png', 'Logotipo Sára Zara'] ] },
    allyah: {
      title: 'Allyah Braids',
      category: '004 / IDENTIDADE + WEB',
      description: 'A identidade visual do estúdio da Lia ganhou uma landing page em tons terrosos, com galeria de tranças e um formulário que prepara o pedido de horário para envio pelo WhatsApp.',
      url: 'https://allyah-braids.pages.dev/',
      images: [
        ['assets/allyah-web.jpg', 'Página inicial — Allyah Braids'],
        ['assets/allyah-agendamento.jpg', 'Formulário de pedido de horário pelo WhatsApp'],
        ['assets/allyah-logo.png', 'Logotipo Allyah Braids'],
        ['assets/allyah-paleta.jpg', 'Paleta do guia visual']
      ]
    },
    atelie: {
      title: 'Ateliê 27',
      category: '005 / LANDING PAGE / PROJETO CONCEITUAL',
      description: 'Estudo de landing page para barbearia com direção visual em preto e branco, apresentação dos serviços e um fluxo demonstrativo de pedido de horário.',
      url: 'https://barbearia-9lz.pages.dev/',
      images: [
        ['assets/atelie-27-web.jpg', 'Página inicial — Ateliê 27'],
        ['assets/atelie-27-agendamento.jpg', 'Demonstração do pedido de horário']
      ]
    },
    protect: {
      title: 'Solução Protect',
      category: '006 / LANDING PAGE',
      description: 'Landing page responsiva para apresentar cercas de piscina, redes de proteção e outras soluções residenciais. Fotos de instalações e cartões de serviços ajudam o visitante a entender a oferta e pedir um orçamento pelo WhatsApp.',
      images: [
        ['assets/solucao-protect-web.jpg', 'Página inicial — Solução Protect'],
        ['assets/solucao-protect-servicos.jpg', 'Serviços e chamadas para orçamento']
      ]
    }
  };
  const dialog = $('.project-dialog');
  let currentProject;
  let imageIndex = 0;
  function showImage() {
    const [src, caption] = currentProject.images[imageIndex];
    $('#gallery-image').src = src;
    $('#gallery-image').alt = caption;
    $('#gallery-caption').textContent = `${imageIndex + 1} / ${currentProject.images.length} — ${caption}`;
    $('#gallery-prev').hidden = $('#gallery-next').hidden = currentProject.images.length < 2;
  }
  $$('[data-project]').forEach(button => button.addEventListener('click', () => {
    currentProject = galleryData[button.dataset.project]; imageIndex = 0;
    $('#dialog-title').textContent = currentProject.title;
    $('#dialog-category').textContent = currentProject.category;
    $('#dialog-description').textContent = currentProject.description;
    $('#project-external').hidden = !currentProject.url;
    if (currentProject.url) $('#project-external').href = currentProject.url;
    showImage(); dialog.showModal(); document.body.classList.add('dialog-open');
  }));
  function stepImage(direction) { imageIndex = (imageIndex + direction + currentProject.images.length) % currentProject.images.length; showImage(); }
  $('#gallery-prev').addEventListener('click', () => stepImage(-1));
  $('#gallery-next').addEventListener('click', () => stepImage(1));
  $('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.addEventListener('keydown', event => { if (event.key === 'ArrowLeft') stepImage(-1); if (event.key === 'ArrowRight') stepImage(1); });

  // Briefing local: prepara uma mensagem; o visitante confirma o envio no WhatsApp.
  const form = $('#briefing-form');
  let briefingMessage = '';
  $$('[data-interest]').forEach(link => link.addEventListener('click', () => { const radio = form.querySelector(`input[name="area"][value="${link.dataset.interest}"]`); if (radio) radio.checked = true; }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = key => String(data.get(key) || '').trim();
    if (!value('nome') || value('ideia').length < 10) { $('#briefing-preview').textContent = 'Preencha seu nome e conte sua ideia com pelo menos 10 caracteres.'; $('.briefing-result').hidden = false; $('#briefing-whatsapp').hidden = true; return; }
    briefingMessage = `Oi, Luiz! Quero conversar com a Vision.\n\nNome: ${value('nome')}\nE-mail: ${value('email')}\nÁrea: ${value('area')}\n\nIdeia ou desafio:\n${value('ideia')}\n\nPrazo: ${value('prazo') || 'A definir'}`;
    $('#briefing-preview').textContent = briefingMessage;
    $('#briefing-whatsapp').href = `https://wa.me/5511985169622?text=${encodeURIComponent(briefingMessage)}`;
    $('#briefing-whatsapp').hidden = false;
    $('.copy-status').textContent = '';
    $('.briefing-result').hidden = false;
    $('.briefing-result').focus({ preventScroll: true });
    $('.briefing-result').scrollIntoView({ behavior: reduceMotion.matches ? 'instant' : 'smooth', block: 'nearest' });
  });
  $('#copy-briefing').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(briefingMessage); $('.copy-status').textContent = 'Mensagem copiada.'; }
    catch { $('.copy-status').textContent = 'Selecione a mensagem acima e copie para enviar.'; }
  });
  form.addEventListener('input', () => { $('.briefing-result').hidden = true; });
  $('#year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('reveal-enter'); observer.unobserve(entry.target); } }), { threshold: .12 });
    $$('.section-heading, .service-row, .studio-grid, .process-grid, .faq').forEach(element => observer.observe(element));
  }

  // ── Rolagem: celular da Allyah e linha do processo ──────────────────
  // Padrões do Ruixen UI (MIT): phone-scroll-hero e milestone-stepper, reescritos sem React.
  // A rolagem vira um número de 0 a 1 (progresso); o CSS usa esse número nas variáveis --p e --s.
  const stage = $('[data-phone-stage]');
  const phone = $('[data-phone]');
  const phonePage = $('[data-phone-page]');
  const processGrid = $('.process-grid');
  const steps = processGrid ? [...processGrid.querySelectorAll('article')] : [];
  if (processGrid) {
    const track = document.createElement('div');
    track.className = 'process-track';
    track.setAttribute('aria-hidden', 'true');
    track.innerHTML = '<span></span>';
    processGrid.prepend(track);
  }
  // FAQ: cada pergunta entra um pouco depois da anterior (--i = posição na lista)
  $$('.faq details').forEach((item, index) => item.style.setProperty('--i', index));

  const clamp01 = (value) => Math.min(1, Math.max(0, value));
  const motionOff = () => reduceMotion.matches || root.dataset.motion === 'paused';
  let frame = 0;

  function updateScroll() {
    frame = 0;
    const viewport = window.innerHeight;
    if (stage && phone && phonePage) {
      const rect = stage.getBoundingClientRect();
      // 0 quando o topo da seção encosta no topo da tela; 1 quando o fim da seção encosta no fim da tela
      const progress = clamp01(-rect.top / Math.max(1, rect.height - viewport));
      phone.style.setProperty('--p', clamp01(progress / 0.35).toFixed(4)); // endireita no primeiro terço
      phone.style.setProperty('--s', clamp01((progress - 0.15) / 0.85).toFixed(4)); // a página rola dentro da tela
      phone.style.setProperty('--travel', `${Math.max(0, phonePage.offsetHeight - phonePage.parentElement.clientHeight)}px`);
    }
    if (processGrid) {
      const rect = processGrid.getBoundingClientRect();
      // a linha enche enquanto o processo sobe da parte de baixo da tela até perto do meio
      const progress = clamp01((viewport * 0.85 - rect.top) / (rect.height + viewport * 0.35));
      processGrid.style.setProperty('--p', progress.toFixed(4));
      steps.forEach((step, index) => step.classList.toggle('is-active', progress === 1 || progress >= index / steps.length + 0.02));
    }
  }
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(updateScroll); };

  function setScrollEffects() {
    const off = motionOff();
    root.classList.toggle('phone-static', off);
    processGrid?.classList.toggle('is-tracking', !off);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (off) {
      // sem animação: celular reto, tela rolável com o dedo e todas as etapas acesas
      phone?.style.setProperty('--p', 1);
      phone?.style.setProperty('--s', 0);
      processGrid?.style.setProperty('--p', 1);
      steps.forEach((step) => step.classList.add('is-active'));
      return;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScroll();
  }
  setScrollEffects();
  phonePage?.addEventListener('load', onScroll);
  reduceMotion.addEventListener('change', setScrollEffects);
  new MutationObserver(setScrollEffects).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
})();

// 07 / Veja antes: a mini prévia troca de área e de estilo, e o botão leva as escolhas ao gerador.
// Os textos são os mesmos do gerador (vision-lab); só o que muda entre as áreas fica aqui.
(() => {
  const lab = document.querySelector('.preview-lab');
  if (!lab) return;
  const GERADOR = 'https://vision-lab-cje.pages.dev/';
  const SVG = 'http://www.w3.org/2000/svg';
  const unha = x => `M${x + 23} 3C${x + 30} 3 ${x + 32} 9 ${x + 32} 13L${x + 32} 22Q${x + 32} 25 ${x + 29} 25L${x + 17} 25Q${x + 14} 25 ${x + 14} 22L${x + 14} 13C${x + 14} 9 ${x + 16} 3 ${x + 23} 3Z`;
  const AREAS = {
    trancas: {
      profissao: 'Trancista',
      frase: 'Sua trança do jeito que você imaginou.',
      servicos: ['Knotless', 'Box braids', 'Nagô'],
      motivo: ['M0 14C20 2 40 2 60 14S100 26 120 14S160 2 180 14S220 26 240 14', 'M0 14C20 26 40 26 60 14S100 2 120 14S160 26 180 14S220 2 240 14']
    },
    unhas: {
      profissao: 'Nail designer',
      frase: 'Unhas feitas com calma, capricho e hora marcada.',
      servicos: ['Fibra de vidro', 'Esmaltação em gel', 'Nail art'],
      motivo: [[0, 48, 96, 144, 192].map(unha).join('')]
    },
    olhar: {
      profissao: 'Lash e brow designer',
      frase: 'Um olhar natural, do jeito que é seu.',
      servicos: ['Design de sobrancelha', 'Lash lifting', 'Volume russo'],
      motivo: ['M20 22Q120 -2 220 22', 'M44.0 16.9L41.5 7.9M68.0 13.2L67.2 4.2M92.0 10.9L92.8 1.9M116.0 10.0L118.5 1.0M140.0 10.5L144.2 1.5M164.0 12.3L169.9 3.3M188.0 15.5L195.6 6.5']
    },
    salao: {
      profissao: 'Hair stylist',
      frase: 'Seu cabelo do corte à cor, com cuidado.',
      servicos: ['Corte', 'Escova', 'Coloração'],
      motivo: [0, 7, 14].map(y => `M0 ${y + 6}C40 ${y} 80 ${y + 14} 120 ${y + 7}S200 ${y} 240 ${y + 6}`)
    }
  };
  const page = lab.querySelector('#lab-page');
  const link = lab.querySelector('#lab-link');
  const escolha = name => lab.querySelector(`input[name="${name}"]:checked`).value;

  function render() {
    const area = escolha('lab-area');
    const estilo = escolha('lab-estilo');
    const a = AREAS[area];
    page.dataset.nicho = area;
    page.dataset.paleta = estilo;
    lab.querySelector('#lab-eyebrow').textContent = a.profissao;
    lab.querySelector('#lab-title').textContent = a.frase;
    lab.querySelector('#lab-services').replaceChildren(...a.servicos.map((nome) => {
      const li = document.createElement('li');
      li.textContent = nome;
      return li;
    }));
    lab.querySelector('#lab-motif').replaceChildren(...a.motivo.map((d) => {
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('d', d);
      return path;
    }));
    link.href = `${GERADOR}?${new URLSearchParams({ nicho: area, estilo })}`;
  }

  lab.addEventListener('change', render);
  render();
})();
