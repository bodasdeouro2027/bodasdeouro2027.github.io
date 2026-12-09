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
    mensagem.dataset.estado = "enviando";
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
      mensagem.dataset.estado = "confirmado";
      const titulo = document.createElement("strong");
      titulo.textContent = "Presença confirmada para " + envio.quantidade +
        (envio.quantidade === 1 ? " pessoa." : " pessoas.");
      const despedida = document.createElement("small");
      despedida.textContent = "Nos vemos dia 16/01!";
      mensagem.replaceChildren(titulo, despedida);
    } catch {
      mensagem.dataset.estado = "erro";
      mensagem.textContent = "Não recebemos a confirmação. Tente novamente nesta página.";
      botao.textContent = "Tentar novamente";
      botao.disabled = false;
    } finally {
      clearTimeout(prazo);
    }
  });
}
if (config.capaMobile || config.capaDesktop) {
  const picture = porId("capa");
  if (config.capaDesktop) picture.querySelector("source").srcset = config.capaDesktop;
  picture.querySelector("img").src = config.capaMobile || config.capaDesktop;
  picture.hidden = false;
}
// Contagem real até o início da festa.
const contagem = porId("contagem");
const dataEvento = new Date(document.querySelector("time").dateTime).getTime();
const tituloContagem = document.createElement("div");
tituloContagem.className = "contador-titulo";
tituloContagem.textContent = "Faltam:";
const cartoes = document.createElement("div");
cartoes.className = "contador-cartoes";
const valoresContagem = ["Dias", "Horas", "Min", "Seg"].map(rotulo => {
  const cartao = document.createElement("div");
  cartao.className = "contador-cartao";
  const valor = document.createElement("b");
  const legenda = document.createElement("span");
  legenda.textContent = rotulo;
  cartao.append(valor, legenda);
  cartoes.append(cartao);
  return valor;
});
contagem.replaceChildren(tituloContagem, cartoes);
function atualizar() {
  const restante = dataEvento - Date.now();
  if (restante <= 0) {
    contagem.hidden = false;
    tituloContagem.textContent = "Chegou o grande dia!";
    cartoes.hidden = true;
    return;
  }
  contagem.hidden = false;
  const segundos = Math.ceil(restante / 1000);
  const minutos = Math.floor(segundos / 60);
  const numeros = [Math.floor(minutos/1440), Math.floor(minutos/60)%24, minutos%60, segundos%60];
  valoresContagem.forEach((v,i) => v.textContent = String(numeros[i]).padStart(2,"0"));
}
atualizar();
setInterval(atualizar, 1000);
