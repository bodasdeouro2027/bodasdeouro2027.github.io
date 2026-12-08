(() => {
  const intro = document.getElementById('envelope-abertura');
  const main = document.getElementById('convite-principal');
  const skip = document.getElementById('pular-envelope');
  const open = document.getElementById('abrir-envelope');
  const hint = document.getElementById('abrir-envelope-texto');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, encerrado = false;
  function concluir() {
    if (encerrado) return;
    encerrado = true; clearTimeout(timer);
    intro.classList.add('envelope-saindo');
    document.body.classList.remove('envelope-ativo');
    main.inert = false;
    window.scrollTo(0, 0);
    setTimeout(() => { intro.hidden = true; main.setAttribute('tabindex','-1'); main.focus({preventScroll:true}); }, reduced ? 0 : 550);
  }
  function abrir() {
    if (encerrado || intro.classList.contains('opening')) return;
    intro.classList.add('opening');
    open.disabled = hint.disabled = true;
    timer = setTimeout(concluir, reduced ? 0 : 2700);
  }
  if (intro && main && open && hint && skip) {
    intro.hidden = false; main.inert = true;
    document.body.classList.add('envelope-ativo');
    open.addEventListener('click', abrir); hint.addEventListener('click', abrir);
    skip.addEventListener('click', concluir);
    intro.addEventListener('keydown', e => {if(e.key === 'Escape') concluir();});
  }
  // Preenche a largura da data sem permitir quebra ou recorte, inclusive após carregar a fonte.
  const data = document.querySelector('.data-escrita');
  const bloco = document.querySelector('.celebracao-data');
  function ajustarData() {
    if (!data || !bloco || !bloco.clientWidth) return;
    data.style.fontSize = '';
    const largura = bloco.clientWidth - 2;
    const atual = data.getBoundingClientRect().width;
    const fonte = parseFloat(getComputedStyle(data).fontSize);
    if (atual > 0) data.style.fontSize = Math.min(110, fonte * largura * .96 / atual) + 'px';
  }
  ajustarData();
  if(document.fonts) document.fonts.ready.then(ajustarData);
  window.addEventListener('resize', ajustarData);
})();
