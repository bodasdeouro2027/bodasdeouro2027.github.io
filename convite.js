const porId = id => document.getElementById(id);
const config = conviteConfig;
if (config.formulario) {
  const form = porId("formulario");
  const mensagem = porId("resposta");
  form.hidden = false;
  porId("aguarde").hidden = true;
  let envio;
  form.addEventListener("submit", async evento => {
    evento.preventDefault();
    const botao = form.querySelector("button");
    if (botao.disabled) return;
    const nome = form.elements.nome.value.trim();
    if (!nome) {
      mensagem.textContent = "Informe seu nome completo.";
      form.elements.nome.focus();
      return;
    }
    envio ??= {nome, quantidade:form.elements.quantidade.valueAsNumber, chave:crypto.randomUUID()};
    form.elements.nome.readOnly = form.elements.quantidade.readOnly = true;
    botao.disabled = true;
    mensagem.textContent = "Registrando sua presença…";
    const controle = new AbortController();
    const prazo = setTimeout(() => controle.abort(), 45000);
    try {
      const resposta = await fetch(config.formulario, {
        method:"POST", credentials:"omit", signal:controle.signal,
        headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:JSON.stringify(envio)
      });
      if (!resposta.ok) throw Error();
      const recibo = await resposta.json();
      if (recibo.ok !== true || recibo.chave !== envio.chave) throw Error();
      form.hidden = true;
      mensagem.textContent = "Presença confirmada para " + envio.quantidade +
        (envio.quantidade === 1 ? " pessoa. Nos vemos dia 16/01!" : " pessoas. Nos vemos dia 16/01!");
    } catch {
      mensagem.textContent = "Não recebemos a confirmação. Tente novamente nesta página.";
      botao.textContent = "Tentar novamente";
      botao.disabled = false;
    } finally {
      clearTimeout(prazo);
    }
  });
}
if (config.mapa) {
  porId("mapa").href = config.mapa;
  porId("mapa").hidden = false;
}
if (config.capaMobile || config.capaDesktop) {
  const picture = porId("capa");
  if (config.capaDesktop) picture.querySelector("source").srcset = config.capaDesktop;
  picture.querySelector("img").src = config.capaMobile || config.capaDesktop;
  picture.hidden = false;
}
const encerramento = Date.parse(document.querySelector("time").dateTime);
const contagem = porId("contagem");
const campos = ["Dias","Horas","Min","Seg"].map(rotulo => {
  const grupo = document.createElement("span");
  const valor = document.createElement("b");
  grupo.append(valor, rotulo);
  contagem.append(grupo);
  return valor;
});
function atualizar() {
  const segundos = Math.floor((encerramento - Date.now()) / 1000);
  if (segundos <= 0) {
    contagem.hidden = true;
    clearInterval(relogio);
    return;
  }
  const valores = [Math.floor(segundos/86400), Math.floor(segundos/3600)%24, Math.floor(segundos/60)%60, segundos%60];
  campos.forEach((campo,i) => campo.textContent = String(valores[i]).padStart(2,"0"));
  contagem.hidden = false;
}
const relogio = setInterval(atualizar,1000);
atualizar();
