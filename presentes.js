(() => {
  const area = document.getElementById('presentes');
  const select = area.querySelector('select');
  const field = area.querySelector('#pix-valor');
  const panel = area.querySelector('#pix-pagamento');
  const qr = area.querySelector('#pix-qr');
  const copy = area.querySelector('#pix-copiar');
  const manual = area.querySelector('#pix-manual');
  const status = area.querySelector('.orientacao');
  let payload = '';

  const numero = area.querySelector('#pix-numero');
  const cpf = numero.textContent.replace(/\D/g, '');
  area.querySelector('#copiar-cpf').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cpf);
      status.textContent = 'CPF copiado.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(numero);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Selecione e copie o CPF acima.';
    }
  });

  function tag(id, value) {
    return id + String(value.length).padStart(2, '0') + value;
  }

  function pix(amount) {
    const account = tag('00', 'br.gov.bcb.pix') + tag('01', cpf);
    const data = tag('00', '01') + tag('26', account) + tag('52', '0000') +
      tag('53', '986') + tag('54', amount) + tag('58', 'BR') +
      tag('59', 'EDNA M BATISTA VALADARES') + tag('60', 'LAGOA SANTA') +
      tag('62', tag('05', '***')) + '6304';
    let crc = 0xffff;
    for (const ch of data) {
      crc ^= ch.charCodeAt(0) << 8;
      for (let bit = 0; bit < 8; bit++) {
        crc = ((crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff);
      }
    }
    return data + crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function drawQR(data) {
    const code = new PixQR(-1, 0); // Error correction M
    code.addData(data);
    code.make();
    const size = code.getModuleCount();
    const paths = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (code.isDark(y, x)) paths.push('M' + (x+4) + ' ' + (y+4) + 'h1v1h-1z');
      }
    }
    const extent = size + 8;
    qr.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + extent + ' ' + extent +
      '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="' +
      paths.join('') + '" fill="black"/></svg>';
  }

  function update() {
    const free = select.value === 'livre';
    area.querySelector('#pix-livre').hidden = !free;
    const raw = (free ? field.value : select.value).trim();
    const valid = /^\d{1,10}([,.]\d{1,2})?$/.test(raw);
    const amount = Number(raw.replace(',', '.'));
    payload = '';
    manual.value = '';
    manual.hidden = true;
    panel.hidden = true;
    status.textContent = '';
    if (!valid || amount <= 0) {
      if (raw) status.textContent = 'Digite um valor maior que zero, como 95,50.';
      return;
    }
    payload = pix(amount.toFixed(2));
    drawQR(payload);
    copy.textContent = 'Copiar Pix de ' + amount.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
    panel.hidden = false;
  }

  select.addEventListener('change', update);
  field.addEventListener('input', update);
  copy.addEventListener('click', async () => {
    const selected = payload;
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected);
      if (payload === selected) status.textContent = 'Pix copiado. Cole no aplicativo do seu banco.';
    } catch {
      if (payload !== selected) return;
      manual.value = selected;
      manual.hidden = false;
      manual.focus();
      manual.select();
      status.textContent = 'Copie o código selecionado e cole no aplicativo do seu banco.';
    }
  });
  update();
})();
