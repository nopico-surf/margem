// Espessura do traço dos glifos (components/icons/glifos.tsx). Todo glifo é desenhado numa grade de 24
// e o `size` o escala, então a espessura na grade é `espessura na tela * 24 / size`. Assim a linha
// parece da mesma grossura em qualquer tamanho, e cresce devagar nos ícones grandes.
//
// Primeira coluna: tamanho do ícone. Segunda: espessura na tela, em pixels.
const PONTOS: ReadonlyArray<readonly [number, number]> = [
  [12, 1.1],
  [16, 1.33],
  [20, 1.54],
  [24, 1.75],
  [32, 2],
  [40, 2.25],
  [48, 2.5],
  [64, 3],
  [72, 3.25],
  [96, 4],
  [128, 5],
  [144, 5.5],
  [180, 6.5],
  [192, 7],
  [256, 8],
  [384, 10],
  [512, 12],
];

// Espessura na tela, em pixels. Entre dois pontos da tabela, interpola; abaixo do primeiro e acima do
// último, repete o do limite.
function espessuraNaTela(size: number): number {
  const primeiro = PONTOS[0];
  const ultimo = PONTOS[PONTOS.length - 1];
  if (size <= primeiro[0]) return primeiro[1];
  if (size >= ultimo[0]) return ultimo[1];
  for (let i = 1; i < PONTOS.length; i += 1) {
    const [tamanhoB, espessuraB] = PONTOS[i];
    if (size <= tamanhoB) {
      const [tamanhoA, espessuraA] = PONTOS[i - 1];
      return espessuraA + ((espessuraB - espessuraA) * (size - tamanhoA)) / (tamanhoB - tamanhoA);
    }
  }
  return ultimo[1];
}

// Espessura na grade de 24, para o `strokeWidth` do <svg>. Arredondada em 6 casas só para o atributo
// não sair com 15 dígitos.
export function traco(size: number): number {
  return Math.round(((espessuraNaTela(size) * 24) / size) * 1000000) / 1000000;
}
