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
if (config.capaMobile || config.capaDesktop) {
  const picture = porId("capa");
  if (config.capaDesktop) picture.querySelector("source").srcset = config.capaDesktop;
  picture.querySelector("img").src = config.capaMobile || config.capaDesktop;
  picture.hidden = false;
}
// Dias de calendário, no fuso da celebração (sem horas ou segundos).
const contagem = porId("contagem");
const formatoDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit"
});
function diaUTC(data) {
  const partes = Object.fromEntries(formatoDia.formatToParts(data).map(p => [p.type, p.value]));
  return Date.UTC(Number(partes.year), Number(partes.month)-1, Number(partes.day));
}
const dataEvento = new Date(document.querySelector("time").dateTime);
function atualizar() {
  const dias = Math.round((diaUTC(dataEvento)-diaUTC(new Date()))/86400000);
  contagem.hidden = dias < 0;
  if (dias < 0) return;
  contagem.textContent = dias === 0 ? "É hoje!" : dias === 1 ? "Falta 1 dia" : `Faltam ${dias} dias`;
}
atualizar();
setInterval(atualizar, 60000);
