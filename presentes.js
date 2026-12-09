// Insira a chave Pix do casal entre as aspas.
const chavePix = "";

const listaPresentes = document.getElementById("presentes");
const escolha = listaPresentes.querySelector("select");
const orientacao = listaPresentes.querySelector(".orientacao");
const copiar = listaPresentes.querySelector("button");
const chaveExibida = listaPresentes.querySelector("code");

escolha.addEventListener("change", () => {
  const selecionado = escolha.value !== "";
  const disponivel = selecionado && Boolean(chavePix.trim());
  chaveExibida.textContent = disponivel ? chavePix.trim() : "";
  chaveExibida.hidden = !disponivel;
  copiar.hidden = !disponivel;
  orientacao.textContent = "";
  if (!selecionado) return;
  if (!disponivel) {
    orientacao.textContent = "A chave Pix estará disponível em breve.";
    return;
  }
  const valor = escolha.value === "livre" ? "o valor que desejar" : "R$ " + escolha.value;
  orientacao.textContent = "No aplicativo do seu banco, envie " + valor + " para a chave Pix abaixo.";
});

copiar.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(chavePix.trim());
    orientacao.textContent = "Chave Pix copiada.";
  } catch {
    orientacao.textContent = "Selecione a chave abaixo e copie para usar no aplicativo do seu banco.";
  }
});
