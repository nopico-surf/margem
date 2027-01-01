# Misturas do Prumo: nível e fonte de cada par

Acompanha `lib/prumo/misturas.ts`. São 15 substâncias e os 105 pares entre elas. **Não houve revisão clínica.**
Este arquivo existe para que qualquer pessoa consiga conferir de onde veio cada nível, e para marcar, sem
rodeio, onde a evidência é fraca ou onde o nível é dedução minha a partir de bula.

Escrito em 31/12/2026. Só está citado aqui o que eu abri e li. Onde a página não abriu, está dito.

**Segunda conferência, 31/12/2026.** Outra pessoa abriu de novo as fontes dos pares graves e mudou o que não
batia. O que mudou:

1. Três pares subiram de `cuidado` para `arriscado`: `álcool + antidepressivo`, `calmante + antidepressivo` e
   `psicodélico + calmante`. Nos dois primeiros porque o item "Antidepressivo" passou a trazer também os que dão
   muito sono (amitriptilina, mirtazapina, trazodona), que são os mais usados no SUS e mudam a conta com álcool
   e com calmante; no terceiro porque o nível `cuidado` estava com a reação da respiração, que é risco de vida.
2. Onde convulsão é sinal, o `fazer` passou a dizer o que não fazer: não segurar a pessoa, não pôr nada na boca.
   Eram 60 pares sem isso.
3. Onde um dos lados é opioide (14 pares), o `fazer` passou a lembrar que existe antídoto e que quem usa é o
   serviço de emergência. A naloxona no Brasil é de uso profissional, então nenhum texto manda a pessoa aplicar.
4. `MDMA + opioide`, `opioide + antidepressivo` e `opioide + IMAO` estavam só com os sinais de serotonina, sem
   respiração lenta nem pessoa que não acorda. Passaram a ter os dois caminhos.
5. Convulsão entrou nos sinais da reação de serotonina (a bula do tramadol liga ISRS, tricíclico e IMAO a
   convulsão), e esfriar o corpo entrou no `fazer` do MDMA e da serotonina, porque a febre é o que mata ali.
6. "Respiração lenta, ou sono do qual a pessoa não acorda" entrou nos sinais dos pares entre dois remédios.
7. Duas frases foram corrigidas porque a fonte não dizia aquilo: a FDA não manda "evitar" opioide com calmante,
   ela pede cautela especial ao receitar; e o CDC não diz que estimulante com opioide é a dupla mais presente em
   morte por overdose, diz que o disfarce facilita a overdose e que quase metade das mortes de 2022 envolveu
   mais de uma substância.
8. A frase do F26 sobre opioide em erva sintética ganhou fonte própria (F27) e virou fato datado, com lugar e
   nome: dezembro de 2024, Mogi das Cruzes, nitazeno.
9. Saiu "Isso costuma passar" do `fazer` da maconha, e "é por isso que muita gente junta" do par
   `maconha + MDMA`, porque os dois fazem a mistura parecer tranquila.

## Como li os níveis

- **evitar**: existe aviso de bula, de agência (FDA, NHS, CDC, NIDA) ou estudo ligando a combinação a morte,
  parada de respiração, convulsão ou crise de pressão.
- **arriscado**: o mecanismo é conhecido e os dois lados somam no mesmo sentido, mas o desfecho grave é menos
  documentado para esse par específico.
- **sem_informacao**: não achei estudo nem bula para o par. O motivo está escrito no campo `acontece` do par.
- **cuidado**: o que soma é incômodo, sono, queda ou piora do tratamento, e não risco imediato de vida.

Depois da segunda conferência: 55 `evitar`, 29 `arriscado`, 17 `sem_informacao` e 4 `cuidado`. Os quatro
`cuidado` que sobraram são todos entre dois remédios de receita.

Regra aplicada em toda dúvida entre dois níveis: fica o mais grave. É por isso que `evitar` cobre 55 dos 105
pares. Com 6 das 15 substâncias deixando a respiração mais lenta, os 15 pares entre elas já são `evitar` por
soma direta, e a maconha sintética leva os 11 pares dela ao mesmo nível por não se saber o que tem dentro.

## Fontes

| Chave | Fonte | O que ela diz |
| --- | --- | --- |
| F1 | [FDA, novas medidas de segurança para opioides e benzodiazepínicos](https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and) | Opioide junto de benzodiazepínico ou de outro depressor do sistema nervoso, "including alcohol", pode causar "extreme sleepiness, respiratory depression, coma and death". |
| F2 | [FDA, tarja preta dos benzodiazepínicos](https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class) | "Alcohol can increase the risk of serious and life-threatening side effects"; pede cautela especial ao prescrever benzodiazepínico com opioide; retirada brusca pode dar convulsão. |
| F3 | [Bula do tramadol, DailyMed (texto aprovado pela FDA)](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5f4105f7-be41-4863-8245-f39594672c65) | Tarja preta: com benzodiazepínico ou outro depressor "may result in profound sedation, respiratory depression, coma, and death". §5.8 lista ISRS, IRSN, tricíclico, triptano e IMAO como risco de síndrome serotoninérgica. §5.9 diz que o tramadol aumenta o risco de convulsão em quem usa ISRS, tricíclico, outros opioides, IMAO e neurolépticos. |
| F4 | [Bula da cetamina injetável, DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=549d6ed3-3c9b-4ea2-8aaf-f61d43e04602) | §5.8: cetamina com opioide, benzodiazepínico ou outro depressor "may result in profound sedation, respiratory depression, coma, and death". §5.4: não suprime os reflexos de faringe e laringe. §2.1: "vomiting and aspiration may occur". |
| F5 | [Bula do oxibato de sódio (GHB usado como remédio), DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a9e9045-f04d-46eb-8396-2495c6090a31) | §5.1: "Sodium oxybate is contraindicated in combination with alcohol and sedative hypnotics"; com outros depressores "may increase the risk of respiratory depression, hypotension, profound sedation, syncope, and death". |
| F6 | [FRANK (NHS), GHB e GBL](https://www.talktofrank.com/drug/ghb) | "There's only a very small difference between the dose causing the desired effects and the dose leading to severe overdose." |
| F7 | [Bula do carbonato de lítio, DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c84cce95-cfcb-4426-aac6-d2f48f946ada) | Tarja preta: "Lithium toxicity is closely related to serum lithium concentrations" e "can occur at doses close to therapeutic concentrations". §5.3: "Decreased tolerance to lithium has also been reported to ensue from protracted sweating or diarrhea". §5.1 lista desidratação como fator de risco. |
| F8 | [Bula da Ritalina (metilfenidato), DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d6fb2750-cdab-4749-ba0d-7534840a5892) | Contraindicado junto de IMAO e nos 14 dias depois de parar o IMAO, "because of the risk of hypertensive crises". §5.2: "Sudden death has been reported in patients with structural cardiac abnormalities". §5.3: estimulantes "cause an increase in blood pressure" e no batimento. |
| F9 | [NIDA, cocaína](https://nida.nih.gov/research-topics/cocaine) | Com álcool: "The two substances react to produce cocaethylene, which may increase the toxic effects of cocaine and alcohol on the heart", e a combinação é "particularly dangerous". Com opioide: "The combination of cocaine and opioids like heroin or fentanyl is also very dangerous", porque a cocaína disfarça a sedação e passa antes. |
| F10 | van Amsterdam J, Gresnigt F, van den Brink W. "Cardiovascular Risks of Simultaneous Use of Alcohol and Cocaine: A Systematic Review". *J Clin Med* 2024;13(5):1475. doi:10.3390/jcm13051475. Lido pelo [registro do Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22Cardiovascular%20Risks%20of%20Simultaneous%20Use%20of%20Alcohol%20and%20Cocaine%22&resultType=core&format=json) | O cocaetileno só se forma quando álcool e cocaína se encontram, e aparece ligado a risco 18 a 25 vezes maior de morte súbita; o uso simultâneo "poses an additional risk of cardiovascular fatalities" em comparação com cocaína sozinha. |
| F11 | [NIDA, MDMA](https://nida.nih.gov/research-topics/mdma-ecstasy-molly) | Fala em "a dangerously steep rise in body temperature, called hyperpyrexia", pior com esforço físico e em lugar quente, e cita álcool e antidepressivo do tipo ISRS entre o que aumenta a chance de efeito nocivo. |
| F12 | Makunts T, Jerome L, Abagyan R, de Boer A. "Reported Cases of Serotonin Syndrome in MDMA Users in FAERS Database". *Front Psychiatry* 2021;12:824288. Lido pelo [registro do Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:35140642&resultType=core&format=json) | 20 casos de síndrome serotoninérgica em quem usou MDMA no banco de eventos adversos da FDA. Todos tinham outra substância serotonérgica junto, e nenhum foi só MDMA. |
| F13 | Edinoff AN e col. "Clinically Relevant Drug Interactions with Monoamine Oxidase Inhibitors". *Health Psychol Res* 2022;10(4):39576. Lido pelo [registro do Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:36425231&resultType=core&format=json) | Com a MAO-A inibida, o corpo não dá conta da tiramina da comida e da bebida, e pouca tiramina já causa "life-threatening blood pressure elevations". Manda evitar o que sobe pressão e o que sobe serotonina, e cita o MDMA como substância que solta serotonina. |
| F14 | Nayak SM, Gukasyan N, Barrett FS, Erowid E, Erowid F, Griffiths RR. "Classic Psychedelic Coadministration with Lithium, but Not Lamotrigine, is Associated with Seizures". *Pharmacopsychiatry* 2021;54(5):240-245. Lido pelo [registro do Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:34348413&resultType=core&format=json) | Leitura de relatos postados no Erowid, no Shroomery e no Reddit: 47% dos 62 relatos de lítio com psicodélico tinham convulsão, 39% acabaram em atendimento médico, e nenhum dos 34 relatos com lamotrigina teve convulsão. Os autores tratam o achado como indício, não como prova. |
| F15 | [ADLM (antiga AACC), sobre Huestis e col., *Clinical Chemistry*, 2015](https://myadlm.org/Media/Press-Release-Archive/2015/Alcohol-Combined-With-Cannabis-Significantly-Increases-Levels-of-THC-in-the-Blood) | Com álcool antes da maconha vaporizada, o pico mediano de THC no sangue subiu de 32,7 para 35,3 µg/L na condição mais fraca e de 42,2 para 67,5 µg/L na mais forte; os autores ligam isso à piora do desempenho na combinação. 19 participantes, uma só condição de álcool. |
| F16 | [NIDA, maconha](https://nida.nih.gov/research-topics/cannabis-marijuana) | "Cannabis can increase heart rate and blood pressure right after use"; em quantidade grande pode induzir episódio psicótico temporário; é a droga mais achada no sangue de motorista envolvido em acidente; descreve vômito repetido em quem usa há muito tempo; e diz que a maconha "can interact with other drugs a person is taking". |
| F17 | [NIDA, inalantes](https://nida.nih.gov/research-topics/inhalants) | Solvente ou aerossol concentrado "can induce irregular and rapid heart rhythms and lead to fatal heart failure within minutes of use", e a morte súbita por inalante "can happen even when a person uses inhalants just one time". |
| F18 | Berling I, Isbister GK. "Rare but relevant: Hydrocarbons and sudden sniffing syndrome". *Addiction* 2025;120(9):1884-1888. Lido pelo [registro do Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22sudden%20sniffing%20death%22%20AND%20(catecholamine%20OR%20sensitization%20OR%20arrhythmia)&resultType=core&format=json) | O colapso é "almost always triggered by exertion or emotional distress" durante ou logo depois do uso, e a sobrevida é bem maior quando alguém vê e faz reanimação na hora. "Cardiac Sensitisation" é palavra-chave do artigo. Li o registro, não o texto inteiro. |
| F19 | [CDC, uso de mais de uma substância](https://www.cdc.gov/stop-overdose/caring/polysubstance-use.html) | "Mixing stimulants and depressants doesn't balance or cancel them out"; o resultado é imprevisível e um pode mascarar o efeito do outro, o que facilita a overdose. Quase metade das mortes por overdose em 2022 envolveu mais de uma substância. |
| F20 | [CDC, canabinoides sintéticos para quem atende](https://archive.cdc.gov/www_cdc_gov/nceh/hsb/envepi/outbreaks/sc/healthcare.html) | "Manufacturers of these chemicals commonly alter the chemical composition" e "Different synthetic cannabinoids are associated with different adverse health effects, including agitation and delirium, cardiac arrhythmias, seizures, and renal insufficiency". Não aparecem em exame de urina comum. |
| F21 | [NIDA, canabinoides sintéticos (K2, spice)](https://nida.nih.gov/research-topics/synthetic-cannabinoids-k2spice) | "Research shows use of illicit synthetic cannabinoids is associated with severe health problems and can be life-threatening", e eles "often produce very different effects" dos da maconha. |
| F22 | [NHS, perguntas comuns sobre sertralina](https://www.nhs.uk/medicines/sertraline/common-questions-about-sertraline/) | "It's also best not to drink alcohol while taking sertraline because it can stop the medicine working properly." |
| F23 | [FRANK (NHS), cetamina](https://www.talktofrank.com/drug/ketamine) | "Mixing with alcohol, benzos, or opiates is dangerous" e "Taking ketamine can be fatal, particularly if it is mixed with other drugs". Também: problemas sérios de bexiga, com urina com sangue. |
| F24 | [FRANK (NHS), cocaína](https://www.talktofrank.com/drug/cocaine) | "The risk of overdose increases if you mix cocaine with other drugs or alcohol" e "Speedballing (injecting a mixture of cocaine and heroin) can have fatal results". |
| F25 | [FRANK (NHS), ecstasy](https://www.talktofrank.com/drug/ecstasy) | Dançar muito tempo em lugar quente "increases the chances of overheating and dehydration", e "Drinking too much (including water) can also be dangerous", porque mexe no sal do corpo. |
| F26 | Texto que já está no ar no Prumo, bloco `AVISO_NPS` em `content/prumo/resultado-blocos.md` | "Em São Paulo, já foram achados opioides muito fortes misturados nessas ervas". **Fonte interna.** Na segunda conferência ela deixou de sustentar sozinha a frase: quem sustenta agora é a F27, e o texto dos cards passou a citar o caso com data e lugar. |
| F27 | [CNN Brasil, 19/12/2024, sobre a operação da Polícia Federal em Mogi das Cruzes](https://www.cnnbrasil.com.br/nacional/sudeste/sp/pf-localiza-laboratorio-que-produzia-drogas-k-em-sp/) | "O local era utilizado para a fabricação de entorpecentes com o uso de nitazenos" e "Entre as drogas fabricadas no local havia o entorpecente conhecido como K2 ou 'maconha sintética'". A PF diz ter sido a primeira apreensão de nitazenos no Brasil com destinação comprovada para fabricação de droga. **É reportagem, não laudo, e a matéria não afirma que o nitazeno ia dentro da K2: diz que os dois estavam no mesmo laboratório.** Por isso o card fala no laboratório, e não em erva já vendida com opioide dentro. |

## Páginas que não abriram

Ficam registradas para quem quiser conferir depois: o PubMed e o PMC do NIH pedem verificação de navegador e
devolveram tela de captcha; a EUDA (antiga EMCDDA) devolveu 403; o Thieme-Connect devolveu tela de espera; e
a comunicação da FDA de 2019 sobre gabapentina e pregabalina com depressores devolveu 404 em três endereços.
Por isso **a pregabalina e a gabapentina entram só como exemplo do grupo "calmante"**, e os níveis desse grupo
estão apoiados na evidência de benzodiazepínico e de remédio para dormir, não na dos gabapentinoides.

O TripSit e o PsychonautWiki foram usados só para conferir se algum par tinha ficado de fora. Nenhum texto e
nenhuma tabela deles foi copiado, porque a licença não permite uso comercial.

## O que ficou de fora, e por quê

- **Poppers e remédio de ereção.** O pedido dizia "se for relevante", e o teto é de 15 substâncias. Entraram
  no lugar deles o lítio e o IMAO separados, porque misturar `antidepressivo + IMAO` é perigoso e misturar
  `antidepressivo + lítio` é receita comum: com os dois no mesmo item, o mesmo nível teria que servir para as
  duas coisas, e uma das duas sairia errada. O risco principal do poppers já está coberto pelo bloco
  `AVISO_POPPERS`, que fala de sildenafila e tadalafila. As fontes desse par, para quando ele entrar:
  [bula da sildenafila, DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a10b7ec1-bb59-4906-b32d-fbd2a17ed7a8),
  que diz que a sildenafila "was shown to potentiate the hypotensive effects of nitrates" e é contraindicada
  com nitrito em qualquer forma, e [FDA sobre poppers de nitrito](https://www.fda.gov/consumers/consumer-updates/nitrite-poppers),
  que lista "difficulty breathing, extreme drops in blood pressure, decreases in blood oxygen levels" e também
  "seizures, heart arrhythmia, coma, and death".
- **Cocaína e crack em linhas separadas.** São a mesma substância por caminhos diferentes, e toda mistura se
  comporta igual nas duas. Ficaram num item só, "Cocaína ou crack", que é exatamente como a pergunta do
  diagnóstico já chama (`cocaina_crack`). Separar daria 14 pares com texto idêntico.
- **Nicotina, apostas, balão (óxido nitroso) e metanfetamina.** Não estavam no pedido. A metanfetamina é a
  ausência que mais pesa: ela está no diagnóstico do Prumo e o perfil dela é parecido com o da cocaína nas
  misturas, mas esquenta mais o corpo. Vale como primeiro item a acrescentar.

---

## Os 105 pares

Na coluna "Evidência": **firme** quer dizer bula, agência ou estudo falando desse par; **fraca** quer dizer
estudo pequeno, relato ou dado só do efeito de cada uma; **dedução** quer dizer que o par não tem fonte e o
nível vem de juntar o que cada fonte diz de cada lado.

### Álcool

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| álcool + cocaína ou crack | evitar | F9, F10 | O cocaetileno só se forma com as duas juntas e aparece ligado a risco 18 a 25 vezes maior de morte súbita. | firme |
| álcool + maconha | arriscado | F15, F16 | Com álcool, o pico de THC no sangue sobe bem mais, e os autores ligam isso à piora do desempenho. | firme |
| álcool + maconha sintética | evitar | F20, F21, F26 | A fórmula muda o tempo todo, convulsão e arritmia estão na lista do CDC, e já foram achados opioides misturados nessas ervas. | firme para o risco da K2, dedução para a soma com álcool |
| álcool + MDMA | arriscado | F11, F25 | O NIDA cita o álcool entre o que aumenta a chance de efeito nocivo com MDMA; o FRANK trata calor, desidratação e sal do corpo como o risco central. | fraca |
| álcool + LSD, cogumelo ou ayahuasca | arriscado | F19 | Misturar não cancela nada, e aqui o que soma é a perda de controle: queda, trânsito, decisão no meio do efeito. | dedução |
| álcool + cetamina | evitar | F4, F23 | A bula fala em sedação profunda, respiração lenta, coma e morte com depressor junto; o FRANK diz que misturar cetamina com álcool é perigoso. | firme |
| álcool + GHB | evitar | F5, F6 | A bula do oxibato proíbe o uso junto de álcool, e a margem entre relaxar e apagar já é muito pequena. | firme |
| álcool + inalante | evitar | F17, F19 | Os dois derrubam consciência e respiração, e o inalante pode parar o coração em minutos. | firme para cada lado, dedução para a soma |
| álcool + opioide | evitar | F1, F3 | A tarja preta nomeia o álcool e fala em sonolência extrema, respiração lenta, coma e morte. | firme |
| álcool + calmante | evitar | F2 | "Alcohol can increase the risk of serious and life-threatening side effects." | firme |
| álcool + antidepressivo | arriscado | F22 | O NHS diz para não beber durante o tratamento porque o álcool atrapalha o remédio a funcionar, e com antidepressivo que dá muito sono o sono somado passa a ser o risco. | firme para a interferência, dedução para o sono somado |
| álcool + antidepressivo IMAO | evitar | F13 | Com IMAO, pouca tiramina (cerveja artesanal, cerveja e vinho caseiros) já causa pico de pressão com risco de vida. | firme |
| álcool + lítio | arriscado | F7 | A bula diz que a margem é apertada e que suor, vômito e diarreia derrubam a tolerância; o álcool desidrata. | dedução |
| álcool + remédio para atenção ou rebite | arriscado | F8, F19 | Misturar estimulante e depressor não equilibra nada, e o estimulante sobe pressão e batimento. | firme |

### Cocaína ou crack

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| cocaína + maconha | arriscado | F9, F16 | As duas sobem batimento e pressão, e o peso soma. Não achei estudo do par em gente. | dedução |
| cocaína + maconha sintética | evitar | F20, F21 | Arritmia e convulsão estão na lista do CDC, e a cocaína já acelera o coração por conta própria. | firme para o risco da K2, dedução para a soma |
| cocaína + MDMA | evitar | F8, F11 | Dois estimulantes somados, com a temperatura do corpo como risco de vida do MDMA. | dedução a partir do mecanismo dos dois |
| cocaína + LSD, cogumelo ou ayahuasca | arriscado | F9, F16 | A cocaína sobe batimento e tensão, e no meio do efeito do psicodélico pânico e paranoia ficam mais prováveis. | dedução |
| cocaína + cetamina | arriscado | F4, F9, F23 | A cetamina tira a noção do corpo e da dor com o coração no limite, e continua agindo depois que a cocaína passa. | dedução |
| cocaína + GHB | evitar | F5, F6, F19 | O estimulante mascara a sonolência numa substância com margem muito pequena. | firme para o mascaramento, firme para a margem do GHB |
| cocaína + inalante | evitar | F17, F18 | O solvente deixa o coração sensível e o colapso quase sempre vem com esforço ou susto; a cocaína é o que enche o corpo de adrenalina. | firme |
| cocaína + opioide | evitar | F9, F24 | "The combination of cocaine and opioids like heroin or fentanyl is also very dangerous." | firme |
| cocaína + calmante | arriscado | F19 | Um esconde o outro, e quando a cocaína passa o calmante continua deixando a respiração mais lenta. | firme para o mascaramento |
| cocaína + antidepressivo | sem_informacao | F9 | Não achei estudo bom do par em gente. O que continua valendo é o efeito da cocaína no coração. | fraca, declarada no texto do card |
| cocaína + antidepressivo IMAO | evitar | F8, F13 | O IMAO impede o corpo de dar conta do que sobe a pressão, e por isso a bula do metilfenidato o proíbe junto de IMAO. A cocaína percorre o mesmo caminho. | dedução a partir de duas fontes firmes |
| cocaína + lítio | sem_informacao | F7 | Sem estudo do par. Suor, vômito e diarreia fazem o lítio subir, e uma noite de cocaína costuma ter os três. | dedução, declarada no texto do card |
| cocaína + remédio para atenção ou rebite | evitar | F8, F9 | Dois estimulantes pelo mesmo caminho; a bula já relata morte súbita em quem tinha problema no coração. | firme |

### Maconha

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| maconha + maconha sintética | evitar | F20, F21 | A K2 age bem mais forte no mesmo lugar do cérebro e traz convulsão e agitação muito mais do que a maconha. | firme |
| maconha + MDMA | arriscado | F11, F16 | Ansiedade, paranoia e confusão aumentam, e as duas aceleram o coração. | fraca |
| maconha + LSD, cogumelo ou ayahuasca | arriscado | F16 | A maconha puxa o efeito para cima, inclusive no fim, e em quantidade grande pode induzir episódio psicótico temporário. | dedução |
| maconha + cetamina | arriscado | F4, F16 | As duas tiram a noção do corpo e a cetamina tira a dor: cair ou vomitar sem perceber. | dedução |
| maconha + GHB | arriscado | F5, F6, F16 | Sono e enjoo em cima de uma substância que apaga, com vômito como risco. | dedução |
| maconha + inalante | arriscado | F16, F17, F18 | A coordenação cai nas duas e o risco do inalante no coração continua inteiro. | dedução |
| maconha + opioide | arriscado | F1, F16 | O opioide é o que deixa a respiração mais lenta; a maconha soma sono, tontura e enjoo. | dedução |
| maconha + calmante | arriscado | F2, F16 | Sono em cima de sono: apagão, buraco na memória e queda. | dedução |
| maconha + antidepressivo | sem_informacao | F16 | Sem estudo bom do par. O NIDA diz que a maconha pode interagir com outros remédios que a pessoa toma. | fraca, declarada no texto do card |
| maconha + antidepressivo IMAO | sem_informacao | F13 | Sem estudo do par. O IMAO muda a conta de quase tudo que passa pelo corpo. | dedução, declarada no texto do card |
| maconha + lítio | sem_informacao | F7, F16 | Sem estudo do par. Vômito e diarreia fazem o lítio subir, e o NIDA descreve vômito repetido em uso prolongado. | dedução, declarada no texto do card |
| maconha + remédio para atenção ou rebite | arriscado | F8, F16 | As duas aceleram o coração e sobem a pressão. | dedução |

### Maconha sintética (K2, K4)

Os 11 pares estão em **evitar** pelo mesmo motivo, e o texto deles diz isso: não se sabe o que tem dentro, a
fórmula muda o tempo todo, e por isso não dá para prever o que a mistura faz. Fontes: **F20** (o CDC lista
agitação, delírio, arritmia, convulsão e problema no rim, e diz que os fabricantes mudam a composição),
**F21** (o NIDA fala em problema grave de saúde e risco de vida) e **F26** (opioides achados misturados nessas
ervas em São Paulo, fonte interna não conferida).

| Par | Nível | Acréscimo em cima do texto geral | Evidência |
| --- | --- | --- | --- |
| K2 + MDMA | evitar | O coração leva a carga dos dois. | dedução |
| K2 + LSD, cogumelo ou ayahuasca | evitar | Não dá para saber o que é efeito de qual, e isso atrasa pedir ajuda. | dedução |
| K2 + cetamina | evitar | Opioide achado na erva soma sonolência e respiração lenta. | dedução |
| K2 + GHB | evitar | Idem, sobre uma substância com margem muito pequena. | dedução |
| K2 + inalante | evitar | Idem, com o coração já sensível pelo solvente. | dedução |
| K2 + opioide | evitar | Pode haver opioide dos dois lados da mistura sem a pessoa saber. | fraca (F27 é reportagem, sobre um laboratório, não sobre erva já vendida) |
| K2 + calmante | evitar | Idem ao da cetamina. | dedução |
| K2 + antidepressivo | evitar | Quem prescreve precisa saber, porque nem quem vende sabe o que tem dentro. | dedução |
| K2 + antidepressivo IMAO | evitar | Idem. | dedução |
| K2 + lítio | evitar | Idem. | dedução |
| K2 + remédio para atenção ou rebite | evitar | O coração leva a carga dos dois. | dedução |

### MDMA

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| MDMA + LSD, cogumelo ou ayahuasca | arriscado | F11, F25 | Os dois mexem na serotonina, e a temperatura do corpo é o risco de vida do MDMA. | dedução |
| MDMA + cetamina | arriscado | F4, F19 | Um acelera e esquenta, o outro derruba: nenhum dos dois deixa sentir o quanto o outro já fez. | dedução |
| MDMA + GHB | evitar | F5, F6, F19 | Estimulante mascarando uma substância com margem muito pequena. | firme para o mascaramento e para a margem |
| MDMA + inalante | evitar | F17, F18 | Coração sensível ao solvente mais um corpo cheio de adrenalina, com esforço e susto como gatilho. | firme |
| MDMA + opioide | evitar | F3, F12 | A bula do tramadol lista o risco de síndrome serotoninérgica, e o opioide ainda deixa a respiração mais lenta. | firme |
| MDMA + calmante | arriscado | F19 | O calmante esconde o quanto o MDMA ainda está agindo e continua agindo depois. | firme para o mascaramento |
| MDMA + antidepressivo | evitar | F11, F12 | Todos os 20 casos de síndrome serotoninérgica com MDMA na FAERS tinham outra substância serotonérgica junto. | firme |
| MDMA + antidepressivo IMAO | evitar | F12, F13 | Com IMAO, a serotonina que o MDMA solta não tem para onde ir; a revisão manda evitar o que sobe serotonina. | firme |
| MDMA + lítio | evitar | F7, F14 | Suor, vômito e diarreia derrubam a tolerância ao lítio, e o MDMA costuma trazer os três. O sinal de convulsão do F14 é de psicodélico clássico, não de MDMA. | dedução, declarada no texto do card |
| MDMA + remédio para atenção ou rebite | evitar | F8, F11 | Dois estimulantes, com temperatura e coração somando. | dedução a partir de duas fontes firmes |

### LSD, cogumelo ou ayahuasca

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| psicodélico + cetamina | arriscado | F4, F23 | As duas mudam o que a pessoa percebe, e a cetamina tira a dor e a noção do corpo. | dedução |
| psicodélico + GHB | evitar | F5, F6 | Apagar no meio do efeito faz quem está junto achar que é só o psicodélico e demorar a chamar ajuda. | dedução sobre uma margem firme |
| psicodélico + inalante | arriscado | F17, F18 | Susto, corrida e queda ficam mais prováveis, e são o que mais mata no inalante. | dedução sobre um gatilho firme |
| psicodélico + opioide | arriscado | F1, F3 | A sonolência do opioide passa por efeito do psicodélico, inclusive para quem está junto. | dedução |
| psicodélico + calmante | arriscado | F2 | O que soma é sono forte, desequilíbrio, queda e buraco na memória, e com álcool ou opioide na conta o risco passa a ser a respiração. | dedução |
| psicodélico + antidepressivo | evitar | F3, F13 | A ayahuasca tem efeito de IMAO, e IMAO com antidepressivo é risco de síndrome serotoninérgica. Para LSD e cogumelo, quase não existe estudo. | firme para ayahuasca, fraca para LSD e cogumelo |
| psicodélico + antidepressivo IMAO | evitar | F13 | O IMAO muda a conta de tudo que mexe na serotonina, e a ayahuasca já tem IMAO dentro. | firme |
| psicodélico + lítio | evitar | F14 | 47% dos 62 relatos de lítio com psicodélico tinham convulsão; nenhum dos 34 de lamotrigina. | fraca por desenho (relato de internet), mas é o sinal mais claro que existe para o par |
| psicodélico + remédio para atenção ou rebite | arriscado | F8 | O estimulante acelera o coração e aumenta a tensão, e pânico e paranoia ficam mais prováveis. | dedução |

### Cetamina

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| cetamina + GHB | evitar | F4, F5 | As duas bulas proíbem a combinação com depressor, cada uma do seu lado. | firme |
| cetamina + inalante | evitar | F4, F17 | Respiração mais lenta nas duas, coração sensível pelo solvente e dor anestesiada. | firme para cada lado, dedução para a soma |
| cetamina + opioide | evitar | F4, F23 | "Profound sedation, respiratory depression, coma, and death", e a garganta não se protege do vômito. | firme |
| cetamina + calmante | evitar | F4, F23 | O mesmo aviso da bula vale para benzodiazepínico. | firme |
| cetamina + antidepressivo | sem_informacao | F4 | Fora do uso médico da escetamina, não achei estudo bom do par. | fraca, declarada no texto do card |
| cetamina + antidepressivo IMAO | sem_informacao | F4, F13 | Sem estudo do par. A cetamina sobe a pressão e o IMAO atrapalha o corpo a dar conta disso. | dedução, declarada no texto do card |
| cetamina + lítio | sem_informacao | F7 | Sem estudo do par. A margem do lítio é apertada e vômito e desidratação a estreitam. | dedução, declarada no texto do card |
| cetamina + remédio para atenção ou rebite | arriscado | F8, F19 | Coração no limite sem sentir, e a cetamina continua agindo quando o estimulante passa. | dedução |

### GHB

Os três pares com remédio psiquiátrico estão em **sem_informacao** com o motivo escrito no card. O que sustenta
o nível alto do resto da linha é **F6** ("only a very small difference between the dose causing the desired
effects and the dose leading to severe overdose") somado a **F5** (contraindicação com álcool e com remédio
para dormir, e risco de respiração lenta, pressão baixa, desmaio e morte com outro depressor).

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| GHB + inalante | evitar | F5, F6, F17 | Duas coisas que apagam, sobre uma margem muito pequena e um coração sensível. | dedução sobre base firme |
| GHB + opioide | evitar | F1, F5 | A bula proíbe juntar com o que dá sono, e a FDA já obriga o alerta do lado do opioide. | firme |
| GHB + calmante | evitar | F5 | "Contraindicated in combination with alcohol and sedative hypnotics." | firme |
| GHB + antidepressivo | sem_informacao | F5, F6 | Sem estudo do par. Antidepressivo que dá sono empurra para o mesmo lado, mas isso é dedução. | dedução, declarada no texto do card |
| GHB + antidepressivo IMAO | sem_informacao | F6, F13 | Sem estudo do par. | dedução, declarada no texto do card |
| GHB + lítio | sem_informacao | F6, F7 | Sem estudo do par. As duas substâncias têm margem estreita, cada uma pelo seu motivo. | dedução, declarada no texto do card |
| GHB + remédio para atenção ou rebite | evitar | F5, F6, F19 | Estimulante mascarando a sonolência numa substância com margem muito pequena. | firme |

### Lança-perfume e outros inalantes

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| inalante + opioide | evitar | F1, F17 | O inalante já faz faltar oxigênio, e o opioide adianta a respiração lenta. | firme para cada lado, dedução para a soma |
| inalante + calmante | evitar | F2, F17 | Sono em cima de sono, com o coração já sensível. | dedução sobre base firme |
| inalante + antidepressivo | sem_informacao | F17, F18 | Sem estudo do par. O risco do inalante sozinho continua inteiro. | fraca, declarada no texto do card |
| inalante + antidepressivo IMAO | sem_informacao | F13, F18 | Sem estudo do par. O IMAO deixa o corpo mais sensível ao que mexe com pressão e batimento. | dedução, declarada no texto do card |
| inalante + lítio | sem_informacao | F7, F17 | Sem estudo do par. | dedução, declarada no texto do card |
| inalante + remédio para atenção ou rebite | evitar | F8, F17, F18 | Coração sensibilizado pelo solvente mais adrenalina do estimulante, com esforço e susto como gatilho. | firme |

### Remédio forte para dor e heroína

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| opioide + calmante | evitar | F1, F2, F3 | A tarja preta fala em sonolência extrema, respiração lenta, coma e morte, e a FDA pede cautela especial ao receitar os dois juntos. | firme |
| opioide + antidepressivo | evitar | F3 | A bula do tramadol lista ISRS e IRSN tanto na síndrome serotoninérgica quanto no risco de convulsão. | firme |
| opioide + antidepressivo IMAO | evitar | F3 | A bula do tramadol cita IMAO nos dois avisos ao mesmo tempo. | firme |
| opioide + lítio | sem_informacao | F7 | Sem estudo bom do par. O risco do opioide continua inteiro, ainda mais depois de dias sem usar. | fraca, declarada no texto do card |
| opioide + remédio para atenção ou rebite | evitar | F8, F19 | O CDC diz que o estimulante mascara o efeito do outro e que isso facilita a overdose, e que quase metade das mortes por overdose em 2022 envolveu mais de uma substância. | firme para o mascaramento; o CDC não nomeia essa dupla |

### Calmante e remédio para dormir

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| calmante + antidepressivo | arriscado | F2, F22 | Sono, tontura e buraco na memória somam, mais ainda com antidepressivo que dá muito sono; queda é o que mais aparece. O risco sério chega com álcool ou opioide. | dedução |
| calmante + antidepressivo IMAO | cuidado | F13 | Não achei aviso de bula para o par. O que se sabe é o sono somado. | fraca, declarada no texto do card |
| calmante + lítio | sem_informacao | F7 | Sem estudo nem aviso de bula. Os dois podem ser receitados juntos. | fraca, declarada no texto do card |
| calmante + remédio para atenção ou rebite | arriscado | F8, F19 | "Mixing stimulants and depressants doesn't balance or cancel them out." | firme |

### Antidepressivo, IMAO e lítio

| Par | Nível | Fonte | O que sustenta | Evidência |
| --- | --- | --- | --- | --- |
| antidepressivo + antidepressivo IMAO | evitar | F3, F13 | Serotonina somada é risco de síndrome serotoninérgica, e por isso se espera um intervalo entre um e outro, definido pelo médico. | firme |
| antidepressivo + lítio | cuidado | F7 | É receita comum de propósito. O cuidado é com somar, mudar ou parar por conta própria, e com tremor, vômito e confusão. | firme (o nível baixo aqui é intencional) |
| antidepressivo + remédio para atenção ou rebite | cuidado | F8 | Também é combinação receitada. O que soma é pressão, batimento e insônia. | dedução |
| IMAO + lítio | cuidado | F7, F13 | Podem ser receitados juntos em depressão difícil de tratar; o problema é juntar ou trocar por conta própria. | fraca |
| IMAO + remédio para atenção ou rebite | evitar | F8 | A bula proíbe o uso junto de IMAO e nos 14 dias depois de parar o IMAO, por risco de crise de pressão. | firme |
| lítio + remédio para atenção ou rebite | sem_informacao | F7 | Sem estudo bom do par, e os dois podem ser receitados juntos. | fraca, declarada no texto do card |

---

## O que continua sem resposta, mesmo depois da segunda conferência

1. Se o nível `evitar` em toda a linha da maconha sintética ajuda ou cansa quem lê.
2. Se `psicodélico + antidepressivo` em `evitar` está certo, já que o peso vem da ayahuasca e o item junta
   ayahuasca, LSD e cogumelo. Ficou em `evitar` pela regra do pior dos três.
3. Se os pares entre dois remédios de receita deviam estar nesta ferramenta.
4. Se a frase do antídoto ajuda no Brasil. A naloxona existe e é de uso profissional, mas não achei fonte
   pública dizendo que toda ambulância do SAMU leva. Por isso o texto diz só que o antídoto existe e que quem
   atende precisa saber o que foi usado, nunca que o socorro vai ter o antídoto na mão.
5. Os três pares que subiram de `cuidado` para `arriscado`: a escolha foi pela regra do nível mais grave, não
   por estudo do par.
6. O item "Antidepressivo" agora junta ISRS, IRSN, tricíclico e os que dão sono. Isso é bom para o risco com
   álcool e calmante, e grosseiro para o resto: num mesmo item ficam remédios com perfis diferentes.
7. A metanfetamina continua de fora, e continua sendo a primeira que falta.
