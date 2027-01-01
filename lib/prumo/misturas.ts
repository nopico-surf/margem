// Ferramenta de misturas do Prumo: a pessoa marca o que usou junto e a tela mostra o que se sabe de cada par.
// Regra pura, sem tela, para o teste rodar direto no Node.
//
// As fontes de cada par, com link e o que a fonte diz, estão em docs/prumo/misturas-fontes.md. Não houve
// revisão clínica: onde a evidência é fraca ou é dedução a partir de bula, o próprio texto diz isso.
//
// Regras de texto desta tabela (valem para qualquer par novo):
// 1. Nenhum texto diz "seguro", "sem risco", nem dá quantidade, dose ou intervalo de uso.
// 2. `fazer` é só o que fazer depois de já ter misturado, e quando ligar 192.
// 3. Na dúvida entre dois níveis, fica o mais grave.
// 4. Texto repetido entra por constante só quando o caminho no corpo é o mesmo.
// 5. A tela que usar isto mostra o aviso dos telefones de lib/prumo/telefones.ts uma vez, fora dos cards.
// 6. Onde convulsão é sinal, o `fazer` diz o que não fazer na convulsão. Onde um dos lados é opioide, ele
//    lembra do antídoto, que quem usa é o serviço de emergência.

export type NivelMistura = "evitar" | "arriscado" | "cuidado" | "sem_informacao";

// `apelidos` só serve à busca da tela: não aparece escrito.
export type Substancia = { id: string; nome: string; exemplos?: string; apelidos?: string };

export type Mistura = { a: string; b: string; nivel: NivelMistura; acontece: string; sinais: string[]; fazer: string };

// Nomes do dia a dia, na ordem em que aparecem na tela. Cocaína e crack entram juntas porque são a mesma
// substância por caminhos diferentes, e toda mistura se comporta igual nas duas (é o mesmo par da pergunta do
// diagnóstico, "Cocaína ou crack"). Lítio e IMAO ficam separados do antidepressivo do dia a dia porque o
// risco muda muito: com IMAO a mistura pode matar, e com lítio junto de antidepressivo a combinação é receita
// comum. O antidepressivo traz também os que dão muito sono, porque com álcool e calmante a conta é outra.
export const SUBSTANCIAS: Substancia[] = [
  { id: "alcool", apelidos: "bebida, pinga, cana", nome: "Álcool", exemplos: "cerveja, vinho, vodca, whisky, cachaça" },
  { id: "cocaina", apelidos: "po, cocaína, crack", nome: "Cocaína ou crack", exemplos: "pó, farinha, branquinha, pedra, oxi" },
  { id: "maconha", apelidos: "erva, beck, baseado", nome: "Maconha", exemplos: "haxixe, skunk, óleo, comestível" },
  { id: "k2", nome: "Maconha sintética", exemplos: "K2, K4, K9, spice" },
  { id: "mdma", apelidos: "md", nome: "Ecstasy, MD ou MDMA", exemplos: "bala, comprimido, cristal de MD" },
  { id: "psicodelico", nome: "LSD, cogumelo ou ayahuasca", exemplos: "ácido, doce, selo, cogumelo, chá, DMT" },
  { id: "cetamina", nome: "Cetamina", exemplos: "K, keta, special K" },
  { id: "ghb", nome: "GHB", exemplos: "G, GBL" },
  { id: "inalante", apelidos: "lanca, loló", nome: "Lança-perfume ou outro inalante", exemplos: "loló, cheirinho, cola, tinner, gasolina" },
  {
    id: "opioide",
    nome: "Remédio forte para dor ou heroína",
    exemplos: "tramadol, codeína, morfina, oxicodona, metadona, heroína, fentanil",
  },
  {
    id: "calmante", apelidos: "rivotril, frontal, valium, lexotan, stilnox, lyrica",
    nome: "Calmante ou remédio para dormir",
    exemplos: "clonazepam, alprazolam, diazepam, zolpidem, pregabalina, gabapentina",
  },
  {
    id: "antidepressivo",
    nome: "Antidepressivo",
    exemplos:
      "fluoxetina, sertralina, escitalopram, paroxetina, venlafaxina, duloxetina, amitriptilina, mirtazapina, trazodona",
  },
  { id: "imao", apelidos: "parnate", nome: "Antidepressivo IMAO", exemplos: "tranilcipromina, moclobemida, fenelzina, selegilina" },
  { id: "litio", nome: "Lítio", exemplos: "carbonato de lítio, Carbolitium" },
  {
    id: "estimulante",
    nome: "Remédio para atenção ou rebite",
    exemplos: "metilfenidato (Ritalina, Concerta), lisdexanfetamina (Venvanse), anfepramona, femproporex",
  },
];

// --- Reações repetidas ---------------------------------------------------------------------------------
// Cada par aponta para uma destas. O que muda de par para par é sempre o `acontece`.

type Reacao = { sinais: string[]; fazer: string };

// Dito igual em todo card que tem convulsão nos sinais: segurar a pessoa ou pôr algo na boca machuca.
const CONVULSAO =
  "Se vier convulsão, tire de perto o que pode machucar, não segure a pessoa e não ponha nada na boca dela. Quando a convulsão parar, deite ela de lado.";

// Quando um dos lados é opioide. O antídoto existe, mas quem usa é o serviço de emergência, não você.
const ANTIDOTO =
  "Diga também que foi remédio forte para dor ou heroína. Existe um antídoto para opioide (o tipo de substância que inclui esses remédios e a heroína), e quem atende só usa se souber que foi opioide.";

// Ligar não é só avisar: o atendente orienta você pelo telefone até a ambulância chegar.
const NA_LINHA = "Fique na linha: se a pessoa parar de respirar, quem atende o 192 vai te orientar pelo telefone.";

// Duas coisas que deixam a respiração mais lenta, somadas.
const RESPIRACAO: Reacao = {
  sinais: [
    "Respiração lenta, rasa ou com pausas",
    "Ronco diferente do normal",
    "A pessoa não acorda quando você chama ou sacode",
    "Lábios, unhas ou pontas dos dedos arroxeados",
    "A pessoa vomita sem acordar",
  ],
  fazer: `Não coloque mais nada em cima e não fique sozinho. Quem estiver com você precisa saber o que foi usado. Se a pessoa estiver muito sonolenta, deite ela de lado, para o vômito não ir para o pulmão. Respiração lenta ou com pausas, pessoa que não acorda quando chamam, ou lábios arroxeados: ligue 192 e diga o que foi usado, porque isso muda o atendimento. ${NA_LINHA}`,
};

// Estimulante com estimulante, ou qualquer mistura em que o peso maior cai no coração.
const CORACAO: Reacao = {
  sinais: [
    "Dor ou aperto no peito",
    "Coração muito acelerado ou batendo descompassado",
    "Falta de ar",
    "Corpo muito quente, com confusão",
    "Convulsão",
    "Fala enrolada ou fraqueza de um lado do corpo",
  ],
  fazer: `Pare por aí e não coloque mais nada em cima. Sente em lugar fresco, beba água aos poucos e fique com alguém que saiba o que você usou. Café e energético pesam ainda mais no coração. Dor no peito, coração descompassado, corpo muito quente, convulsão ou fala enrolada: ligue 192 e conte o que foi usado. ${CONVULSAO}`,
};

// Estimulante junto de algo que dá sono: um esconde o outro, e o perigo chega quando o estimulante passa.
const MASCARA: Reacao = {
  sinais: [
    "Sono forte ou apagão quando o efeito do estimulante passa",
    "Respiração lenta, rasa ou com pausas",
    "A pessoa não acorda quando você chama",
    "Lábios ou pontas dos dedos arroxeados",
    "Dor no peito ou coração descompassado",
  ],
  fazer: `Não coloque mais nada em cima. O risco maior vem depois, quando o efeito do estimulante passa e o resto continua agindo, então fique com alguém por perto nesse tempo. Se a pessoa estiver muito sonolenta, deite ela de lado. Respiração lenta, pessoa que não acorda, lábios arroxeados ou dor no peito: ligue 192 e diga tudo o que foi usado. ${NA_LINHA}`,
};

// Duas coisas que mexem na serotonina. A febre é o que mata: lugar fresco entra no `fazer`.
const SEROTONINA: Reacao = {
  sinais: [
    "Tremor, músculo duro ou solavancos no corpo",
    "Febre ou pele muito quente",
    "Agitação e confusão",
    "Convulsão",
    "Coração acelerado",
    "Enjoo, vômito ou diarreia",
    "Suor e pupila grande",
  ],
  fazer: `Pare e fique em lugar fresco, com alguém por perto. Se o corpo estiver muito quente, tire roupa a mais e molhe a pele com água fria. Conte para quem receita o seu remédio, mesmo depois de passar. Não mude nem pare o remédio por conta própria. Tremor com febre, músculo duro, agitação, confusão ou convulsão: ligue 192 e diga quais remédios você toma. ${CONVULSAO}`,
};

// Opioide junto de algo que mexe na serotonina: os dois riscos ao mesmo tempo, serotonina e respiração.
const SEROTONINA_OPIOIDE: Reacao = {
  sinais: [
    "Tremor, músculo duro ou solavancos no corpo",
    "Febre ou pele muito quente",
    "Agitação e confusão",
    "Convulsão",
    "Respiração lenta, rasa ou com pausas",
    "A pessoa não acorda quando você chama",
    "Lábios ou pontas dos dedos arroxeados",
  ],
  fazer: `Pare e fique em lugar fresco, com alguém que saiba o que foi usado. Se a pessoa estiver muito sonolenta, deite ela de lado. Conte para quem receita o seu remédio, mesmo depois de passar. Não mude nem pare o remédio por conta própria. Tremor com febre, músculo duro, agitação, confusão, convulsão, respiração lenta ou pessoa que não acorda: ligue 192 e diga o que foi usado. ${CONVULSAO}`,
};

// GHB: a margem entre relaxar e apagar é muito pequena, e qualquer mistura mexe nela.
const GHB_REACAO: Reacao = {
  sinais: [
    "A pessoa dorme fundo e não responde",
    "Respiração lenta ou com pausas",
    "A pessoa vomita sem acordar",
    "Convulsão",
  ],
  fazer: `Não coloque mais nada em cima e fique com alguém que saiba o que foi usado. Se a pessoa apagar, deite ela de lado e fique junto. Pessoa que não acorda, respiração lenta ou com pausas, vômito sem acordar ou convulsão: ligue 192 e diga que foi GHB, porque isso muda o atendimento. ${CONVULSAO}`,
};

// Inalante: o coração fica sensível, esforço ou susto logo depois é parte do risco, e socorro na hora muda
// muito a chance de sobreviver.
const INALANTE_REACAO: Reacao = {
  sinais: ["Desmaio", "Dor no peito", "Coração acelerado ou descompassado", "Falta de ar", "Convulsão"],
  fazer: `Pare e fique em lugar arejado, sentado. Nada de corrida, dança forte ou susto logo depois, porque isso é parte do risco. Não corra atrás de quem está sob efeito. Desmaio, dor no peito, coração descompassado ou convulsão: ligue 192 na hora e diga que foi inalante, porque isso muda o atendimento. Quem desmaia aqui tem muito mais chance de sobreviver quando alguém socorre na mesma hora. Então fique na linha e faça o que o 192 falar. ${CONVULSAO}`,
};

// Maconha sintética: ninguém sabe o que tem dentro.
const K2_REACAO: Reacao = {
  sinais: [
    "Convulsão",
    "Agitação forte ou confusão que não passa",
    "Coração muito acelerado",
    "Dor no peito",
    "Sonolência forte ou respiração lenta",
    "Vômito que não para",
  ],
  fazer: `Não coloque mais nada em cima e fique com alguém por perto. Guarde a embalagem, porque ela ajuda quem for te atender. Convulsão, dor no peito, agitação que não passa, confusão forte, sonolência forte ou respiração lenta: ligue 192 e diga o que foi usado. ${CONVULSAO}`,
};

// Psicodélico: o risco maior costuma ser o que acontece em volta.
const PSICODELICO_REACAO: Reacao = {
  sinais: [
    "Medo que não passa, mesmo depois do efeito",
    "Fala desconexa e agitação que continuam depois",
    "Vontade de sair andando, subir ou entrar na água",
    "Confusão sobre onde está",
    "Coração acelerado com aperto no peito",
  ],
  fazer:
    "Mude para um lugar conhecido e tranquilo, sente e fique com alguém sóbrio. Longe de escada, janela, água e volante. Se o medo não passar, ou se vier agitação forte e fala desconexa que continua depois do efeito, procure uma UPA ou ligue 192.",
};

// Maconha no meio: enjoo, tontura e pânico são o que mais aparece.
const MACONHA_REACAO: Reacao = {
  sinais: [
    "Vômito que não para",
    "Tontura forte, suor frio e vista escurecendo",
    "Coração muito acelerado",
    "Pânico ou paranoia fortes",
    "Apagão, sem lembrar o que aconteceu",
  ],
  fazer:
    "Pare e sente, ou deite de lado, em lugar fresco e com alguém por perto. Água aos poucos. Vômito que não para, desmaio, dor no peito, coração descompassado ou pânico muito forte: ligue 192 e diga o que foi usado.",
};

// Lítio: a quantidade que trata e a que intoxica ficam perto uma da outra.
const LITIO_REACAO: Reacao = {
  sinais: [
    "Tremor nas mãos mais forte que o de sempre",
    "Enjoo, vômito ou diarreia",
    "Fala arrastada e desequilíbrio",
    "Sonolência e confusão",
    "Convulsão",
  ],
  fazer: `Beba água aos poucos e conte para quem receita o lítio, mesmo depois de passar. Não mude nem pare o lítio por conta própria. Tremor forte com vômito, fala arrastada, desequilíbrio, confusão ou convulsão: ligue 192 e diga que você toma lítio. ${CONVULSAO}`,
};

// IMAO: o corpo deixa de dar conta do que sobe a pressão.
const IMAO_REACAO: Reacao = {
  sinais: [
    "Dor de cabeça forte e latejante",
    "Pescoço duro",
    "Coração disparado",
    "Suor frio e enjoo",
    "Vista embaçada",
    "Dor no peito",
  ],
  fazer:
    "Pare e fique sentado, com alguém por perto. Conte para quem receita o IMAO, mesmo depois de passar. Dor de cabeça forte e latejante com pescoço duro, dor no peito, vista embaçada ou coração disparado: ligue 192 e diga que você toma IMAO.",
};

// Dois remédios de receita: quem resolve é quem prescreve.
const REMEDIO_REACAO: Reacao = {
  sinais: [
    "Sono demais de dia",
    "Tontura e desequilíbrio",
    "Buraco na memória",
    "Tremor, febre, agitação ou confusão",
    "Sono do qual a pessoa não acorda, ou respiração lenta",
  ],
  fazer:
    "Quem decide o que combina com o quê é o médico que receita. Conte os dois remédios para ele. Não mude nem pare nenhum por conta própria. Se a pessoa estiver muito sonolenta, deite ela de lado. Tremor com febre, músculo duro, agitação, confusão, respiração lenta ou pessoa que não acorda: ligue 192 e diga quais remédios você toma.",
};

// MDMA: temperatura do corpo e sal do sangue são os dois riscos de vida dele.
const MDMA_REACAO: Reacao = {
  sinais: [
    "Pele muito quente com confusão",
    "Rigidez no corpo ou convulsão",
    "Dor de cabeça forte com vômito e sonolência",
    "Coração muito acelerado",
    "Desmaio",
  ],
  fazer: `Pare, saia do calor e descanse em lugar fresco. Se o corpo estiver muito quente, tire roupa a mais, molhe a pele com água fria e abane. Beba água aos poucos, sem encher de uma vez. Fique com alguém que saiba o que foi usado. Pele muito quente com confusão, convulsão, rigidez no corpo, ou dor de cabeça forte com vômito e sonolência: ligue 192 e diga que foi MDMA, porque o atendimento muda. ${CONVULSAO}`,
};

// Par que não tem estudo e em que nenhuma das duas carrega um risco próprio que mande no texto.
const DESCONHECIDO: Reacao = {
  sinais: [
    "Qualquer coisa diferente do que você já viu com cada uma sozinha",
    "Sonolência forte ou respiração lenta",
    "Dor no peito ou coração descompassado",
    "Convulsão",
    "Confusão forte",
  ],
  fazer: `Como não dá para saber o que esperar, o cuidado é não ficar sozinho e contar para alguém o que foi usado. Não coloque mais nada em cima. Sonolência forte, respiração lenta, dor no peito, convulsão ou confusão forte: ligue 192 e diga o que foi usado. ${CONVULSAO}`,
};

// --- Textos repetidos ----------------------------------------------------------------------------------

const K2_BASE =
  "O que é vendido como K2 ou K4 muda de fórmula o tempo todo, e a mesma embalagem pode vir muito mais forte de uma vez para outra. Como não se sabe o que tem dentro, também não dá para saber o que ela faz junto de outra coisa. Convulsão e agitação forte aparecem bem mais do que com a maconha.";
const K2_DEPRESSOR = `${K2_BASE} Em dezembro de 2024, a Polícia Federal desmontou em Mogi das Cruzes um laboratório que fazia K2 e usava nitazeno. Esse nitazeno é um opioide bem mais forte que a heroína. Se vier opioide dentro da maconha sintética, ele soma sono e respiração lenta ao que a outra substância já faz.`;
const K2_ESTIMULANTE = `${K2_BASE} Com um estimulante junto, o coração leva a carga dos dois, e a agitação de uma soma com a da outra.`;
const K2_REMEDIO = `${K2_BASE} Quem prescreve o seu remédio precisa saber que você usa isso, porque nem quem vende sabe o que tem dentro.`;

const COCAETILENO =
  "Juntas, o fígado forma uma terceira substância: o cocaetileno, que não existe com nenhuma das duas sozinha. Ele dura mais no corpo e pesa mais no coração. Uma revisão de 2024 liga a presença dele a um risco de 18 a 25 vezes maior de morte súbita. A cocaína ainda disfarça a sensação de estar bêbado, então dá para beber muito mais sem perceber.";

const GHB_MASCARADO =
  "O estimulante esconde a sonolência do GHB, então você não sente que está indo embora. Nessa substância, a diferença entre relaxar e apagar é muito pequena e muda de frasco para frasco. Quando o estimulante passa, o GHB continua agindo.";

const INALANTE_ADRENALINA =
  "O solvente deixa o coração sensível à adrenalina. O estimulante é justamente o que enche o corpo de adrenalina. Uma revisão publicada na Addiction em 2025 diz que o colapso quase sempre vem com esforço ou susto durante ou logo depois do uso, e que a chance de sobreviver é bem maior quando alguém socorre na hora. O NIDA lembra que a morte súbita por inalante pode acontecer mesmo na primeira vez.";

// --- A tabela ------------------------------------------------------------------------------------------

const mistura = (a: string, b: string, nivel: NivelMistura, acontece: string, reacao: Reacao): Mistura => ({
  a,
  b,
  nivel,
  acontece,
  sinais: reacao.sinais,
  fazer: reacao.fazer,
});

// Par em que um dos lados é opioide: o mesmo caminho no corpo, mais a frase do antídoto.
const comAntidoto = (reacao: Reacao): Reacao => ({ sinais: reacao.sinais, fazer: `${reacao.fazer} ${ANTIDOTO}` });

export const MISTURAS: Mistura[] = [
  // Álcool
  mistura("alcool", "cocaina", "evitar", COCAETILENO, CORACAO),
  mistura(
    "alcool",
    "maconha",
    "arriscado",
    "Um estudo publicado na Clinical Chemistry mediu o sangue de quem bebeu antes de usar maconha. Ele viu o THC subir bem mais do que sem o álcool. Na prática, a maconha bate mais forte do que você esperava. O que mais aparece é enjoo, vômito, tontura e apagão. A coordenação também fica pior do que com cada uma sozinha.",
    MACONHA_REACAO,
  ),
  mistura("alcool", "k2", "evitar", K2_DEPRESSOR, K2_REACAO),
  mistura(
    "alcool",
    "mdma",
    "arriscado",
    "O álcool desidrata, e o MDMA já mexe com a temperatura do corpo e com o sal do sangue, que são os dois riscos de vida dele. O NIDA cita o álcool entre o que aumenta a chance de efeito grave com o MDMA. Junto, também fica mais difícil perceber o próprio estado.",
    MDMA_REACAO,
  ),
  mistura(
    "alcool",
    "psicodelico",
    "arriscado",
    "O álcool não corta o efeito e mexe justamente no que mais importa aqui, que é o controle. Isso traz risco de queda, acidente, trânsito e decisão tomada no meio do efeito. Enjoo e vômito também ficam mais comuns, e a memória do que aconteceu pode sumir.",
    PSICODELICO_REACAO,
  ),
  mistura(
    "alcool",
    "cetamina",
    "evitar",
    "As duas tiram a noção do corpo e deixam a respiração mais lenta. A bula da cetamina diz que, junto de álcool, calmante ou opioide, pode vir sedação profunda, respiração lenta, coma e morte. Além disso, a cetamina tira a dor, então dá para se machucar sem perceber.",
    RESPIRACAO,
  ),
  mistura(
    "alcool",
    "ghb",
    "evitar",
    "A diferença entre a quantidade de GHB que relaxa e a que apaga já é muito pequena. Ela muda de frasco para frasco, e o álcool empurra para o mesmo lado. A bula do GHB usado como remédio proíbe o uso junto de álcool. Ela avisa que outro depressor junto aumenta o risco de respiração lenta, pressão baixa, desmaio e morte.",
    GHB_REACAO,
  ),
  mistura(
    "alcool",
    "inalante",
    "evitar",
    "As duas derrubam a consciência e deixam a respiração mais lenta. O inalante ainda deixa o coração sensível. Segundo o NIDA, ele pode causar batimento descompassado e parada do coração em minutos. Com álcool junto, vomitar enquanto está apagado vira um risco grande.",
    INALANTE_REACAO,
  ),
  mistura(
    "alcool",
    "opioide",
    "evitar",
    "É a mistura com o aviso mais forte que existe em bula. A FDA obriga o alerta sobre juntar opioide com álcool ou outro remédio que dá sono. Isso pode causar sonolência extrema, respiração lenta, coma e morte. Tramadol e codeína contam, mesmo na quantidade da receita.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "alcool",
    "calmante",
    "evitar",
    "As duas deixam a respiração mais lenta pelo mesmo caminho, e uma puxa a outra. O que separadas pareceria pouco, junto dá apagão, buraco na memória, queda e respiração lenta demais. A FDA avisa que o álcool aumenta o risco de efeito grave e de morte com calmante.",
    RESPIRACAO,
  ),
  mistura(
    "alcool",
    "antidepressivo",
    "arriscado",
    "O NHS diz para não beber durante o tratamento, porque o álcool atrapalha o remédio a funcionar. Junto, o sono e a tontura aumentam. Com antidepressivo que dá muito sono, como amitriptilina, mirtazapina ou trazodona, a conta fica maior ainda. Dá para apagar antes de perceber. E o álcool piora justamente a ansiedade e a tristeza que o remédio está tratando.",
    REMEDIO_REACAO,
  ),
  mistura(
    "alcool",
    "imao",
    "evitar",
    "Com IMAO, o corpo deixa de dar conta da tiramina, uma substância da comida e da bebida. Ela existe em cerveja artesanal, em cerveja e vinho caseiros e em alguns vinhos. Uma revisão sobre interações com IMAO diz que basta pouca tiramina para o sangue subir de pressão a ponto de ameaçar a vida.",
    IMAO_REACAO,
  ),
  mistura(
    "alcool",
    "litio",
    "arriscado",
    "A bula do lítio diz que a conta é apertada. A quantidade que trata e a que intoxica ficam perto. Além disso, suor, vômito e diarreia derrubam a tolerância. O álcool desidrata, então o lítio pode subir no sangue. Isso é dedução nossa a partir da bula, não um estudo sobre beber tomando lítio.",
    LITIO_REACAO,
  ),
  mistura(
    "alcool",
    "estimulante",
    "arriscado",
    "Um não corta o outro. O CDC é direto: misturar estimulante e depressor não equilibra nem cancela nada. Isso só esconde o efeito de um ou dos dois. Você se sente menos bêbado do que está e bebe mais. A bula do remédio para atenção lembra que ele sobe a pressão e acelera o coração.",
    MASCARA,
  ),

  // Cocaína ou crack
  mistura(
    "cocaina",
    "maconha",
    "arriscado",
    "As duas aceleram o coração e sobem a pressão, e esse peso soma. A chance de ansiedade, pânico e paranoia também cresce. É um par pouco estudado em gente: o que está firme é o efeito de cada uma no coração, que o NIDA descreve nas duas.",
    CORACAO,
  ),
  mistura("cocaina", "k2", "evitar", K2_ESTIMULANTE, K2_REACAO),
  mistura(
    "cocaina",
    "mdma",
    "evitar",
    "São dois estimulantes usados juntos. O coração trabalha no limite por mais tempo, e a temperatura do corpo sobe mais, que é o risco de vida do MDMA. Não junte MDMA com outro estimulante.",
    MDMA_REACAO,
  ),
  mistura(
    "cocaina",
    "psicodelico",
    "arriscado",
    "A cocaína aumenta o batimento e a tensão, e o psicodélico mexe no que você entende do que está acontecendo. Junto, pânico e paranoia ficam bem mais prováveis, e no meio disso é mais fácil se machucar ou tomar uma decisão ruim.",
    PSICODELICO_REACAO,
  ),
  mistura(
    "cocaina",
    "cetamina",
    "arriscado",
    "A cetamina tira a noção do corpo e da dor, e a cocaína faz o coração trabalhar forte. Dá para cair, se afogar ou se machucar sem perceber, com o coração no limite. Quando a cocaína passa, o que sobra é a cetamina deixando a respiração mais lenta.",
    MASCARA,
  ),
  mistura("cocaina", "ghb", "evitar", GHB_MASCARADO, GHB_REACAO),
  mistura("cocaina", "inalante", "evitar", INALANTE_ADRENALINA, INALANTE_REACAO),
  mistura(
    "cocaina",
    "opioide",
    "evitar",
    "O NIDA diz que essa combinação é muito perigosa. A cocaína disfarça a sonolência, então dá para usar muito mais opioide sem sentir, e a cocaína passa antes: o opioide fica agindo sozinho depois, com a respiração lenta.",
    comAntidoto(MASCARA),
  ),
  mistura(
    "cocaina",
    "calmante",
    "arriscado",
    "Um esconde o outro nos dois sentidos: o calmante não corta a cocaína, e a cocaína não corta o calmante. Quando a cocaína passa, o que sobra é o calmante deixando a respiração mais lenta, muitas vezes com a pessoa já dormindo.",
    MASCARA,
  ),
  mistura(
    "cocaina",
    "antidepressivo",
    "sem_informacao",
    "Não achei estudo bom sobre esse par em gente, só relato solto. Falta de informação não quer dizer que não acontece nada. O que está firme é o resto. O antidepressivo não protege o coração do que a cocaína faz com ele.",
    CORACAO,
  ),
  mistura(
    "cocaina",
    "imao",
    "evitar",
    "Com IMAO, o corpo não dá conta do que sobe a pressão, e a cocaína sobe a pressão. Pela mesma razão, a bula do remédio para atenção proíbe o uso junto de IMAO. O risco é de crise de pressão. Com cocaína não existe bula, mas o caminho no corpo é o mesmo.",
    IMAO_REACAO,
  ),
  mistura(
    "cocaina",
    "litio",
    "sem_informacao",
    "Não achei estudo sobre essas duas juntas. O que a bula do lítio diz é que suor, vômito e diarreia fazem o lítio subir no sangue, e uma noite de cocaína costuma ter os três.",
    LITIO_REACAO,
  ),
  mistura(
    "cocaina",
    "estimulante",
    "evitar",
    "São dois estimulantes somados, pelo mesmo caminho. A bula do remédio para atenção avisa que ele sobe a pressão e acelera o coração. Ela também relata morte súbita em quem tinha problema no coração. A cocaína faz a mesma coisa.",
    CORACAO,
  ),

  // Maconha
  mistura(
    "maconha",
    "k2",
    "evitar",
    "K2 não é maconha, apesar do nome. Ela age bem mais forte no mesmo lugar do cérebro, muda de fórmula o tempo todo e traz convulsão e agitação forte muito mais do que a maconha. Usar as duas no mesmo rolê faz você pôr na conta da maconha um efeito que é da outra, e demorar a pedir ajuda.",
    K2_REACAO,
  ),
  mistura(
    "maconha",
    "mdma",
    "arriscado",
    "Muita gente junta esperando segurar o enjoo. O que vem junto é mais ansiedade, paranoia e confusão, com o coração acelerado pelas duas. A maconha não muda nada do risco principal do MDMA, que é a temperatura do corpo. Nos dias seguintes, a queda de humor costuma pesar igual.",
    MDMA_REACAO,
  ),
  mistura(
    "maconha",
    "psicodelico",
    "arriscado",
    "A maconha costuma puxar o efeito do psicodélico para cima, principalmente no fim, quando a pessoa acha que já passou. Pânico, confusão sobre onde está e perda de controle ficam mais prováveis.",
    PSICODELICO_REACAO,
  ),
  mistura(
    "maconha",
    "cetamina",
    "arriscado",
    "As duas tiram a noção do corpo, e a cetamina ainda tira a dor. O risco é cair, se machucar ou vomitar sem perceber. A maconha também deixa mais difícil saber o quanto da cetamina já fez efeito.",
    MACONHA_REACAO,
  ),
  mistura(
    "maconha",
    "ghb",
    "arriscado",
    "A maconha dá sono e enjoo, e o GHB apaga. Se o apagão vier com enjoo, o vômito pode ir para o pulmão. A maconha também atrapalha perceber o quanto o GHB já está agindo. Aí a margem, que já é pequena, fica menor ainda.",
    GHB_REACAO,
  ),
  mistura(
    "maconha",
    "inalante",
    "arriscado",
    "As duas derrubam a coordenação, e o risco do inalante continua inteiro. O coração fica sensível, e esforço ou susto logo depois pode pará-lo. Chapado, é mais fácil não perceber o quanto já inalou.",
    INALANTE_REACAO,
  ),
  mistura(
    "maconha",
    "opioide",
    "arriscado",
    "O opioide é o que deixa a respiração mais lenta, e a maconha soma sono e tontura por cima. Com enjoo das duas, vomitar dormindo vira um risco. A maconha não diminui o perigo do opioide, mesmo quando parece acalmar.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "maconha",
    "calmante",
    "arriscado",
    "Sono em cima de sono. O que mais aparece é apagão, buraco na memória e queda. Separadas, as duas pareceriam pouco. Juntas, a conta é outra, principalmente se entrar álcool.",
    RESPIRACAO,
  ),
  mistura(
    "maconha",
    "antidepressivo",
    "sem_informacao",
    "Não achei estudo bom sobre esse par. O que aparece em relato é mais ansiedade e coração acelerado. O NIDA lembra que a maconha pode interagir com outros remédios que a pessoa toma. Quem receita precisa saber que você usa.",
    REMEDIO_REACAO,
  ),
  mistura(
    "maconha",
    "imao",
    "sem_informacao",
    "Não achei estudo sobre maconha com IMAO. Como o IMAO muda a conta de quase tudo que passa pelo corpo, não dá para supor que não acontece nada. Conte para quem receita.",
    IMAO_REACAO,
  ),
  mistura(
    "maconha",
    "litio",
    "sem_informacao",
    "Não achei estudo sobre esse par. O que a bula do lítio diz é que vômito e diarreia fazem o lítio subir no sangue, e o NIDA descreve vômito forte e repetido em quem usa maconha há muito tempo.",
    LITIO_REACAO,
  ),
  mistura(
    "maconha",
    "estimulante",
    "arriscado",
    "As duas aceleram o coração. A bula do remédio para atenção avisa da pressão e do batimento, e a maconha soma. Ansiedade e pânico também ficam mais prováveis.",
    CORACAO,
  ),

  // Maconha sintética
  mistura("k2", "mdma", "evitar", K2_ESTIMULANTE, K2_REACAO),
  mistura(
    "k2",
    "psicodelico",
    "evitar",
    `${K2_BASE} Com psicodélico junto, fica impossível saber o que é efeito de qual, e é mais fácil demorar a pedir ajuda quando algo sai do esperado.`,
    K2_REACAO,
  ),
  mistura("k2", "cetamina", "evitar", K2_DEPRESSOR, K2_REACAO),
  mistura("k2", "ghb", "evitar", K2_DEPRESSOR, K2_REACAO),
  mistura("k2", "inalante", "evitar", K2_DEPRESSOR, K2_REACAO),
  mistura(
    "k2",
    "opioide",
    "evitar",
    `${K2_BASE} E aqui as duas pontas se encontram. Em dezembro de 2024, a Polícia Federal desmontou em Mogi das Cruzes um laboratório que fazia K2 e usava nitazeno. Esse nitazeno é um opioide bem mais forte que a heroína. Pode haver opioide dos dois lados da mistura, sem você saber.`,
    comAntidoto(K2_REACAO),
  ),
  mistura("k2", "calmante", "evitar", K2_DEPRESSOR, K2_REACAO),
  mistura("k2", "antidepressivo", "evitar", K2_REMEDIO, K2_REACAO),
  mistura("k2", "imao", "evitar", K2_REMEDIO, K2_REACAO),
  mistura("k2", "litio", "evitar", K2_REMEDIO, K2_REACAO),
  mistura("k2", "estimulante", "evitar", K2_ESTIMULANTE, K2_REACAO),

  // MDMA
  mistura(
    "mdma",
    "psicodelico",
    "arriscado",
    "Os dois mexem na serotonina, e a temperatura do corpo é o risco de vida do MDMA. Junto, o efeito fica mais longo e mais difícil de ler, e confusão e pânico aparecem mais.",
    MDMA_REACAO,
  ),
  mistura(
    "mdma",
    "cetamina",
    "arriscado",
    "O MDMA acelera e esquenta, a cetamina derruba e tira a noção do corpo. Você não sente o quanto cada uma já fez. A cetamina ainda deixa a respiração mais lenta, e isso continua quando o MDMA passa.",
    MASCARA,
  ),
  mistura("mdma", "ghb", "evitar", GHB_MASCARADO, GHB_REACAO),
  mistura("mdma", "inalante", "evitar", INALANTE_ADRENALINA, INALANTE_REACAO),
  mistura(
    "mdma",
    "opioide",
    "evitar",
    "São dois problemas de uma vez. Tramadol e codeína mexem na serotonina como o MDMA. A bula do tramadol lista justamente isso: excesso de serotonina, que pode ameaçar a vida. Em cima disso, o opioide deixa a respiração mais lenta. Isso continua depois que o MDMA passa.",
    comAntidoto(SEROTONINA_OPIOIDE),
  ),
  mistura(
    "mdma",
    "calmante",
    "arriscado",
    "Um não corta o outro. O calmante esconde o quanto o MDMA ainda está agindo. Quando o MDMA passa, o calmante continua deixando a respiração mais lenta. Muitas vezes, isso acontece com a pessoa já dormindo.",
    MASCARA,
  ),
  mistura(
    "mdma",
    "antidepressivo",
    "evitar",
    "Os dois mexem na serotonina. Num levantamento de casos registrados pela FDA, a agência de remédios dos Estados Unidos, todos os 20 casos de excesso de serotonina em quem usou MDMA tinham outra substância que mexe na serotonina junto. Nenhum foi só MDMA. O NIDA cita antidepressivo do tipo ISRS como risco.",
    SEROTONINA,
  ),
  mistura(
    "mdma",
    "imao",
    "evitar",
    "Com IMAO, a serotonina que o MDMA solta não tem para onde ir. Uma revisão sobre interações com IMAO cita o MDMA justamente como substância que solta serotonina. O aviso dela é evitar o que sobe serotonina ou pressão. O excesso de serotonina pode ser grave.",
    SEROTONINA,
  ),
  mistura(
    "mdma",
    "litio",
    "evitar",
    "A bula do lítio diz que suor, vômito e diarreia derrubam a tolerância ao lítio. O MDMA costuma trazer os três, além de mexer com o sal do sangue. Em cima disso, um estudo que leu relatos de internet ligou psicodélico com lítio a convulsão. O MDMA não é psicodélico clássico, então essa última parte é dedução nossa.",
    LITIO_REACAO,
  ),
  mistura(
    "mdma",
    "estimulante",
    "evitar",
    "São dois estimulantes. O coração trabalha no limite por mais tempo, e a temperatura sobe mais, que é o risco de vida do MDMA. A bula do remédio para atenção já avisa da pressão e do batimento.",
    MDMA_REACAO,
  ),

  // LSD, cogumelo ou ayahuasca
  mistura(
    "psicodelico",
    "cetamina",
    "arriscado",
    "As duas mudam o que você percebe, de jeitos diferentes. A cetamina ainda tira a dor e a noção do corpo. Fica difícil saber onde você está e o que está acontecendo. Por isso, é mais fácil cair, se machucar ou se afogar.",
    PSICODELICO_REACAO,
  ),
  mistura(
    "psicodelico",
    "ghb",
    "evitar",
    "Apagar no meio de um efeito que já tira o chão é perigoso por si só. Quem está em volta pode achar que é só o psicodélico e demorar a chamar ajuda. E no GHB a diferença entre relaxar e apagar é muito pequena, e muda de frasco para frasco.",
    GHB_REACAO,
  ),
  mistura(
    "psicodelico",
    "inalante",
    "arriscado",
    "O inalante deixa o coração sensível e a consciência instável. O psicodélico tira a referência do que é real. Susto, corrida e queda ficam mais prováveis, e são justamente o que mais mata no inalante.",
    INALANTE_REACAO,
  ),
  mistura(
    "psicodelico",
    "opioide",
    "arriscado",
    "O opioide dá sono e deixa a respiração mais lenta. No meio do efeito do psicodélico, é mais difícil perceber que a sonolência passou do ponto. Quem está junto pode achar que é só o efeito.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "psicodelico",
    "calmante",
    "arriscado",
    "O calmante derruba o medo e derruba você junto: sono forte, desequilíbrio, queda e buraco na memória. Se já tiver álcool ou outra coisa que dá sono na conta, o risco passa a ser a respiração.",
    RESPIRACAO,
  ),
  mistura(
    "psicodelico",
    "antidepressivo",
    "evitar",
    "Com ayahuasca, o risco é concreto. A bebida tem efeito de IMAO e, junto de antidepressivo, pode causar excesso de serotonina. Com LSD e cogumelo, o que mais se vê é o efeito ficar fraco ou estranho, e estudo quase não existe. Como ayahuasca, LSD e cogumelo estão juntos numa escolha só, vale o pior dos três.",
    SEROTONINA,
  ),
  mistura(
    "psicodelico",
    "imao",
    "evitar",
    "O IMAO muda a conta de tudo que mexe na serotonina, e psicodélico mexe. A ayahuasca já tem IMAO dentro dela. Somar mais um é somar duas vezes o mesmo efeito.",
    SEROTONINA,
  ),
  mistura(
    "psicodelico",
    "litio",
    "evitar",
    "Esse é o par com o sinal mais claro entre remédio e psicodélico. Num estudo que leu relatos de internet, 47% dos 62 relatos de lítio com psicodélico tinham convulsão. Além disso, 39% acabaram em atendimento médico. Os autores dizem que é indício, não prova.",
    LITIO_REACAO,
  ),
  mistura(
    "psicodelico",
    "estimulante",
    "arriscado",
    "O estimulante acelera o coração e aumenta a tensão, e o psicodélico mexe no que você entende do que está acontecendo. Junto, pânico e paranoia ficam mais prováveis.",
    PSICODELICO_REACAO,
  ),

  // Cetamina
  mistura(
    "cetamina",
    "ghb",
    "evitar",
    "As duas derrubam a consciência e deixam a respiração mais lenta pelo mesmo lado. A bula do GHB usado como remédio proíbe juntar com o que dá sono. A bula da cetamina avisa de sedação profunda, respiração lenta, coma e morte com depressor junto.",
    GHB_REACAO,
  ),
  mistura(
    "cetamina",
    "inalante",
    "evitar",
    "As duas tiram a noção do corpo e deixam a respiração mais lenta. Em cima disso, o inalante deixa o coração sensível, e a cetamina tira a dor: dá para se machucar sem perceber.",
    INALANTE_REACAO,
  ),
  mistura(
    "cetamina",
    "opioide",
    "evitar",
    "A bula da cetamina diz, com todas as letras, que junto de opioide pode vir sedação profunda, respiração lenta, coma e morte. A cetamina ainda não deixa a garganta se proteger direito. Então o vômito pode ir para o pulmão.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "cetamina",
    "calmante",
    "evitar",
    "A mesma coisa que a bula da cetamina avisa para opioide vale para calmante: sedação profunda, respiração lenta, coma e morte. E você não sente isso chegando.",
    RESPIRACAO,
  ),
  mistura(
    "cetamina",
    "antidepressivo",
    "sem_informacao",
    "Fora do uso médico da escetamina, não achei estudo bom sobre esse par. O que se sabe é que a cetamina sobe a pressão. Também se sabe que o antidepressivo não muda nada do risco de cair ou de se machucar. Se a cetamina é receitada, a dúvida é com quem receita.",
    REMEDIO_REACAO,
  ),
  mistura(
    "cetamina",
    "imao",
    "sem_informacao",
    "Não achei estudo sobre cetamina com IMAO. O que se sabe é que a cetamina sobe a pressão, e que o IMAO atrapalha o corpo a dar conta do que sobe a pressão. Juntar as duas coisas é dedução nossa, não um estudo.",
    IMAO_REACAO,
  ),
  mistura(
    "cetamina",
    "litio",
    "sem_informacao",
    "Não achei estudo sobre esse par. O que a bula do lítio diz é que a diferença entre tratar e intoxicar é apertada. Vômito e desidratação fazem o lítio subir.",
    LITIO_REACAO,
  ),
  mistura(
    "cetamina",
    "estimulante",
    "arriscado",
    "O estimulante acelera o coração, e a cetamina tira a noção do corpo e da dor. Você fica no limite sem sentir. Quando o estimulante passa, a cetamina continua deixando a respiração mais lenta.",
    MASCARA,
  ),

  // GHB
  mistura(
    "ghb",
    "inalante",
    "evitar",
    "As duas apagam a consciência e deixam a respiração mais lenta. No GHB, a margem já é muito pequena. Com o coração sensível pelo solvente, e com vômito enquanto a pessoa está apagada, o risco é alto.",
    GHB_REACAO,
  ),
  mistura(
    "ghb",
    "opioide",
    "evitar",
    "As duas deixam a respiração mais lenta. A bula do GHB usado como remédio proíbe juntar com o que dá sono. A FDA obriga o aviso de que opioide com outro depressor pode causar coma e morte. É o tipo de mistura mais ligado a overdose.",
    comAntidoto(GHB_REACAO),
  ),
  mistura(
    "ghb",
    "calmante",
    "evitar",
    "A bula do GHB usado como remédio proíbe, com todas as letras, o uso junto de calmante e de remédio para dormir. Juntos, a respiração cai e a pressão cai. Dá para apagar sem conseguir acordar.",
    GHB_REACAO,
  ),
  mistura(
    "ghb",
    "antidepressivo",
    "sem_informacao",
    "Não achei estudo bom sobre esse par. O que se sabe é do GHB sozinho: a diferença entre a quantidade que relaxa e a que apaga é muito pequena. Ela muda de frasco para frasco. Antidepressivo que dá sono empurra para o mesmo lado, mas isso é dedução nossa.",
    GHB_REACAO,
  ),
  mistura(
    "ghb",
    "imao",
    "sem_informacao",
    "Não achei estudo sobre GHB com IMAO. Com IMAO, muita coisa muda de conta no corpo, e no GHB a margem já é muito pequena. Conte para quem receita.",
    GHB_REACAO,
  ),
  mistura(
    "ghb",
    "litio",
    "sem_informacao",
    "Não achei estudo sobre esse par. O que vale é o que se sabe de cada um: a margem do GHB é muito pequena, e o lítio intoxica em quantidade perto da que trata.",
    GHB_REACAO,
  ),
  mistura("ghb", "estimulante", "evitar", GHB_MASCARADO, GHB_REACAO),

  // Lança-perfume ou outro inalante
  mistura(
    "inalante",
    "opioide",
    "evitar",
    "As duas deixam a respiração mais lenta. O inalante ainda faz faltar oxigênio por conta própria. Com o opioide junto, a respiração lenta chega mais cedo. A pessoa não acorda para pedir ajuda.",
    comAntidoto(INALANTE_REACAO),
  ),
  mistura(
    "inalante",
    "calmante",
    "evitar",
    "Sono em cima de sono, com a respiração no meio. O inalante já deixa o coração sensível, e o calmante faz a pessoa apagar antes de perceber o quanto inalou.",
    INALANTE_REACAO,
  ),
  mistura(
    "inalante",
    "antidepressivo",
    "sem_informacao",
    "Não achei estudo sobre esse par. O risco que continua inteiro é o do inalante sozinho. O coração fica sensível. Esforço ou susto logo depois pode pará-lo, inclusive numa primeira vez.",
    INALANTE_REACAO,
  ),
  mistura(
    "inalante",
    "imao",
    "sem_informacao",
    "Não achei estudo sobre inalante com IMAO. O IMAO deixa o corpo mais sensível ao que mexe com pressão e batimento, e o inalante mexe com os dois. Isso é dedução nossa.",
    INALANTE_REACAO,
  ),
  mistura(
    "inalante",
    "litio",
    "sem_informacao",
    "Não achei estudo sobre esse par. O que continua valendo é o risco do inalante no coração, e a conta apertada do lítio.",
    INALANTE_REACAO,
  ),
  mistura("inalante", "estimulante", "evitar", INALANTE_ADRENALINA, INALANTE_REACAO),

  // Remédio forte para dor ou heroína
  mistura(
    "opioide",
    "calmante",
    "evitar",
    "A FDA obriga o alerta de que opioide junto de calmante pode causar sonolência extrema, respiração lenta, coma e morte. Ela pede cautela especial para receitar os dois juntos. Vale para tramadol e codeína também.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "opioide",
    "antidepressivo",
    "evitar",
    "A bula do tramadol lista antidepressivo do tipo ISRS, IRSN e tricíclico entre o que pode causar excesso de serotonina junto com ele. Ela também lista esses remédios entre o que aumenta o risco de convulsão. O tramadol já pode dar convulsão sozinho, na quantidade da bula.",
    comAntidoto(SEROTONINA_OPIOIDE),
  ),
  mistura(
    "opioide",
    "imao",
    "evitar",
    "A bula do tramadol cita IMAO nos dois avisos ao mesmo tempo: excesso de serotonina e risco de convulsão. É uma das combinações que a medicina evita há mais tempo.",
    comAntidoto(SEROTONINA_OPIOIDE),
  ),
  mistura(
    "opioide",
    "litio",
    "sem_informacao",
    "Não achei estudo bom sobre esse par. O risco que continua inteiro é o do opioide. A respiração pode ficar lenta demais, ainda mais depois de dias sem usar. Nesse tempo, o corpo perde parte da tolerância.",
    comAntidoto(RESPIRACAO),
  ),
  mistura(
    "opioide",
    "estimulante",
    "evitar",
    "Um não cancela o outro. O estimulante esconde a sonolência, então dá para usar muito mais opioide sem sentir. Quando ele passa, o opioide fica agindo sozinho. O CDC diz que é esse disfarce que facilita a overdose. Segundo o CDC, quase metade das mortes por overdose em 2022 envolveu mais de uma substância.",
    comAntidoto(MASCARA),
  ),

  // Calmante ou remédio para dormir
  mistura(
    "calmante",
    "antidepressivo",
    "arriscado",
    "Os dois dão sono. Junto, o sono, a tontura e o buraco na memória aumentam. Com antidepressivo que dá muito sono, como amitriptilina, mirtazapina ou trazodona, isso pesa mais. Queda é o que mais aparece, principalmente em pessoa mais velha. O risco sério chega quando entra álcool ou opioide na conta.",
    REMEDIO_REACAO,
  ),
  mistura(
    "calmante",
    "imao",
    "cuidado",
    "O que se sabe é o sono somado. Não achei aviso de bula para esse par, mas o IMAO muda a conta de muita coisa. Então quem receita precisa saber de tudo que você toma.",
    REMEDIO_REACAO,
  ),
  mistura(
    "calmante",
    "litio",
    "sem_informacao",
    "Não achei estudo nem aviso de bula para esse par. Um médico pode receitar os dois e acompanhar. Não junte por conta própria.",
    REMEDIO_REACAO,
  ),
  mistura(
    "calmante",
    "estimulante",
    "arriscado",
    "Um esconde o outro. O CDC diz que misturar estimulante e depressor não equilibra nada. Você se sente menos afetado do que está. Quando o estimulante passa, o calmante continua deixando a respiração mais lenta.",
    MASCARA,
  ),

  // Antidepressivo
  mistura(
    "antidepressivo",
    "imao",
    "evitar",
    "É a combinação que a psiquiatria evita há mais tempo entre remédios. Juntos, a serotonina sobe demais e pode vir o excesso de serotonina, com tremor, rigidez, febre e confusão. Por isso se espera um intervalo entre um e outro. Quem define esse intervalo é o médico.",
    SEROTONINA,
  ),
  mistura(
    "antidepressivo",
    "litio",
    "cuidado",
    "Essa dupla costuma ser receita de propósito: muito psiquiatra usa lítio junto do antidepressivo. O cuidado não é com a mistura em si. É com somar, mudar ou parar por conta própria, e com reparar em tremor, vômito ou confusão.",
    LITIO_REACAO,
  ),
  mistura(
    "antidepressivo",
    "estimulante",
    "cuidado",
    "Também é combinação receitada de propósito em muita gente. O que soma é pressão, batimento e insônia. Fora da receita, essa soma fica sem ninguém olhando.",
    REMEDIO_REACAO,
  ),

  // Antidepressivo IMAO
  mistura(
    "imao",
    "litio",
    "cuidado",
    "As duas coisas podem ser receitadas juntas em depressão difícil de tratar, e aí quem conduz é o médico. O que não dá é juntar por conta própria, nem trocar uma pela outra sem o intervalo que o médico define.",
    REMEDIO_REACAO,
  ),
  mistura(
    "imao",
    "estimulante",
    "evitar",
    "A bula do remédio para atenção proíbe o uso junto de IMAO. Ela também proíbe nos 14 dias depois de parar o IMAO, por risco de crise de pressão. É um dos avisos mais antigos e mais firmes que existem em bula.",
    IMAO_REACAO,
  ),

  // Lítio
  mistura(
    "litio",
    "estimulante",
    "sem_informacao",
    "Não achei estudo bom sobre esse par, e só um médico deve decidir se os dois vão juntos. O que a bula do lítio lembra é que a conta é apertada, e que suor e desidratação fazem o lítio subir no sangue.",
    LITIO_REACAO,
  ),
];

// --- Avaliação -----------------------------------------------------------------------------------------

// Pior primeiro. `sem_informacao` fica acima de `cuidado` de propósito: não saber é motivo de mais atenção,
// não de menos.
const ORDEM: NivelMistura[] = ["evitar", "arriscado", "sem_informacao", "cuidado"];

const CHAVES = new Set(SUBSTANCIAS.map((substancia) => substancia.id));

const POR_PAR = new Map<string, Mistura>();
for (const item of MISTURAS) {
  POR_PAR.set(`${item.a}|${item.b}`, item);
  POR_PAR.set(`${item.b}|${item.a}`, item);
}

// Par que não está na tabela. Só acontece se entrar substância nova sem o par correspondente.
const semInformacao = (a: string, b: string): Mistura => ({
  a,
  b,
  nivel: "sem_informacao",
  acontece:
    "Não achei estudo nem bula sobre essas duas juntas. Falta de informação não quer dizer que não acontece nada: quer dizer que ninguém sabe o que acontece.",
  sinais: DESCONHECIDO.sinais,
  fazer: DESCONHECIDO.fazer,
});

// Todos os pares da seleção, do pior nível para o menor. Id que não existe na lista fica de fora, e a ordem
// dentro de um mesmo nível é a da tabela de substâncias.
export function avaliar(ids: string[]): Mistura[] {
  const escolhidos = SUBSTANCIAS.map((substancia) => substancia.id).filter((id) => ids.includes(id));
  const pares: Mistura[] = [];
  for (let i = 0; i < escolhidos.length; i += 1) {
    for (let j = i + 1; j < escolhidos.length; j += 1) {
      const a = escolhidos[i];
      const b = escolhidos[j];
      pares.push(POR_PAR.get(`${a}|${b}`) ?? semInformacao(a, b));
    }
  }
  return pares.sort((um, outro) => ORDEM.indexOf(um.nivel) - ORDEM.indexOf(outro.nivel));
}

// Útil para a tela e para o teste: confere se a tabela cobre todos os pares das substâncias da lista.
export function paresQueFaltam(): string[] {
  const ids = [...CHAVES];
  const faltando: string[] = [];
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      if (!POR_PAR.has(`${ids[i]}|${ids[j]}`)) faltando.push(`${ids[i]} + ${ids[j]}`);
    }
  }
  return faltando;
}
