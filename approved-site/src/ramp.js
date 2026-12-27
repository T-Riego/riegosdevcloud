const target = document.querySelector("#target");
const fields = Object.fromEntries(
  ["h", "c", "i"].map((key) => [key, document.getElementById(key)]),
);
const result = document.querySelector("#result");
const equation = document.querySelector("#equation");
const format = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 4,
  useGrouping: false,
});
const print = (value) => String(value).replace(".", ",");
const examples = {
  i: ["0,50", "6", ""],
  c: ["0,50", "", "5"],
  h: ["", "6", "5"],
};

function update() {
  const mode = target.value;
  const input = {};
  for (const [key, field] of Object.entries(fields)) {
    field.parentElement.hidden = key === mode;
    const text = field.value.trim();
    const value = Number(text.replace(",", "."));
    const valid = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text) && value > 0;
    field.setAttribute("aria-invalid", String(!valid && key !== mode));
    if (key !== mode && valid) input[key] = value;
  }
  document.querySelector("#quantity").textContent =
    target.selectedOptions[0].textContent.split(" (")[0];
  if (Object.keys(input).length !== 2) {
    fields[mode].value = "";
    result.value = "—";
    equation.textContent =
      "Preencha os dois campos com valores positivos. Use vírgula ou ponto para decimais.";
    return;
  }
  const { h, c, i } = input;
  const [value, formula] =
    mode === "i"
      ? [(100 * h) / c, "100 × " + print(h) + " ÷ " + print(c)]
      : mode === "c"
        ? [(100 * h) / i, "100 × " + print(h) + " ÷ " + print(i)]
        : [(c * i) / 100, print(c) + " × " + print(i) + " ÷ 100"];
  fields[mode].value = value
    .toFixed(10)
    .replace(/\.?0+$/, "")
    .replace(".", ",");
  result.value =
    (value < 0.0001 ? "< 0,0001" : format.format(value)) +
    (mode === "i" ? "%" : " m");
  equation.textContent = formula;
}

function restore() {
  Object.values(fields).forEach((field, index) => {
    field.value = examples[target.value][index];
  });
  update();
}

target.addEventListener("change", update);
for (const field of Object.values(fields))
  field.addEventListener("input", update);
document.querySelector("#reset").addEventListener("click", restore);
document.querySelector(".ramp").hidden = false;
const share = document.querySelector("#share");
share.hidden = false;
share.addEventListener("click", async () => {
  const url = location.origin + "/calculadora-rampa";
  const message = document.querySelector("#copied");
  try {
    await navigator.clipboard.writeText(url);
    message.textContent = "Link copiado.";
  } catch {
    message.textContent = url;
  }
});
restore();
