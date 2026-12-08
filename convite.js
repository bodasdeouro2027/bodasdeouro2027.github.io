const porId = id => document.getElementById(id);
const config = conviteConfig;
if (config.formulario) {
  porId("formulario").src = config.formulario;
  porId("alternativa").href = config.formulario;
  porId("formulario").hidden = porId("alternativa").hidden = false;
  porId("aguarde").hidden = true;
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
