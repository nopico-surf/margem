"use client";

import { ModalHeader } from "./ModalHeader";
import { ModalSection } from "./ModalSection";
import { ModalFooter } from "./ModalFooter";

type DadosPrivacidadeModalProps = { onClose: (origem: "x" | "botao_fechar") => void };

export function DadosPrivacidadeModal({ onClose }: DadosPrivacidadeModalProps) {
  return (
    <div className="dados-modal" role="dialog" aria-modal="true" aria-labelledby="dados-modal-title">
      <ModalHeader onClose={onClose} />
      <div className="dados-modal-body">
        <h1 id="dados-modal-title">Como cuidamos dos seus dados</h1>

        <ModalSection titulo="Abertura">
          <p>Essa página explica o que acontece com o que você escreve na Margem. A gente tentou escrever do jeito mais direto possível, sem juridiquês. Se ficar alguma dúvida, dá pra falar com a gente pelo e-mail lá no final.</p>
        </ModalSection>

        <ModalSection titulo="O que a gente guarda">
          <p>O texto que você escreve nos campos livres e as opções que você escolhe nos cards, só se você aceitar a personalização. Um código aleatório que identifica sua visita, sem ligação nenhuma com você. Informações básicas de uso do site, tipo quais telas você abriu e quanto tempo ficou (medição anônima). Sua localização aproximada, só se você autorizar, e só pra mostrar CAPS, UBS e grupos de apoio perto de você. Confirmação de que você aceitou a personalização.</p>
        </ModalSection>

        <ModalSection titulo="O que a gente não guarda">
          <p>Fora do programa para familiares, do Prumo e do atendimento com profissionais, a gente não guarda seu nome, seu e-mail, seu telefone, seu CPF ou qualquer documento. Sua localização exata ou seu endereço. Nada que permita a gente saber quem você é ou entrar em contato com você depois.</p>
          <p>Se você escrever seu nome ou algum dado desses no campo de texto, isso fica guardado junto com o resto do que você escreveu. Por isso a gente pede pra evitar.</p>
        </ModalSection>

        <ModalSection titulo="Programa para familiares">
          <p>O programa para familiares é uma parte da Margem com login. Você entra com sua conta do Google ou do Facebook, e a Margem não recebe nem guarda senha. Do provedor, a gente recebe só seu nome e seu e-mail, e o provedor fica sabendo que você entrou na Margem com a conta dele. Você informa também seu WhatsApp, que a gente usa pra mandar o acesso ao programa e os lembretes. Junto da sua conta ficam suas respostas ao diagnóstico, o que você anota e faz ao longo das semanas e o registro do pagamento, quando houver. A pessoa de quem você cuida não é identificada: você escolhe um apelido pra ela.</p>
          <p>No Fôlego, você pode apagar a sua conta e tudo o que guardou nele quando quiser, em Configurações e privacidade, dentro do programa. O registro do pagamento continua guardado, sem ligação com a sua conta, porque a lei pede que pagamentos fiquem registrados.</p>
        </ModalSection>

        <ModalSection titulo="Prumo">
          <p>No Prumo, as respostas do diagnóstico ficam no seu aparelho, e é delas que sai o seu resultado. Quando você termina, uma cópia vem pra gente sem seu nome nem seu contato, só com o mês, pra entender o que as pessoas estão vivendo e melhorar o programa. A resposta sobre pensar em se machucar não vai nessa cópia.</p>
          <p>Na tela seguinte você informa nome, e-mail e WhatsApp pra ver o resultado, e a gente usa o contato pra dar acesso ao Prumo e falar com você sobre ele. A gente também guarda de qual botão do site você veio. Com ele fica guardada uma cópia das suas respostas, inclusive se você pensou em se machucar. Essa cópia é criptografada, o site só abre pra quem entra no programa com o mesmo e-mail, e ela é apagada assim que isso acontece. Se você entrar com Google ou Facebook, a gente recebe só seu nome e seu e-mail, e o provedor fica sabendo que você entrou na Margem.</p>
          <p>Pra apagar o seu contato e essa cópia, mande um e-mail pra vitor@somosmargem.com.br com o assunto &quot;Excluir meus dados&quot;, a partir do e-mail que você informou. As respostas guardadas sem nome a gente não consegue localizar.</p>
          <p>No Prumo, só gravamos a tela, os toques e a rolagem se você aceitar, para ver onde as pessoas têm dificuldade e melhorar o programa. Os textos ficam escondidos na gravação, mas pelo lugar do toque pode dar para imaginar a opção escolhida. O processamento é parcialmente fora do Brasil. Você aceitando ou não, sempre registramos as telas abertas e os botões tocados, sem incluir o que você escreve ou responde. Se recusar a gravação, você usa o Prumo do mesmo jeito.</p>
        </ModalSection>

        <ModalSection titulo="Atendimento com profissionais">
          <p>Quando você chama a Margem no WhatsApp pra marcar atendimento com um profissional, paga uma consulta pelo link de um profissional ou agenda pelo site, a gente guarda seu nome, seu WhatsApp e, se você mandar, seu e-mail. Junto ficam o profissional que te atende, se você procura psicologia ou psiquiatria, em que ponto está o atendimento (aguardando pagamento, em acompanhamento ou com alta, por exemplo), o histórico dessas mudanças, os pagamentos que você fez e anotações práticas da equipe, como o melhor horário pra falar com você.</p>
          <p>A gente usa isso só pra organizar o atendimento: saber de quem é cada pagamento, avisar quem te atende e acompanhar quem está em atendimento. Nada de propaganda. Quem te atende anota o motivo geral da procura, quando o atendimento começou, o valor e a frequência das sessões. O que você conta nas sessões não fica com a Margem: isso fica entre você e o profissional.</p>
          <p>O profissional que te atende vê seu nome, seu WhatsApp, em que ponto está o atendimento e os pagamentos feitos pra ele e esse cadastro. Ele não vê os pacientes dos outros profissionais. Na Margem, só o responsável pelos dados vê tudo.</p>
          <p>Pra gerar o Pix, a página de pagamento pede também seu CPF. Ele vai direto, junto com seu nome, pra empresa que processa o pagamento, e a Margem não guarda o CPF. Se você deixar marcado &quot;Lembrar neste aparelho&quot;, seu nome e seu WhatsApp ficam no seu navegador pra virem preenchidos na próxima vez; desmarcando, eles são apagados.</p>
          <p>No agendamento pelo site, os dias e horários que você indica não são guardados pela Margem. Eles ficam no seu navegador, junto com um código do pagamento e, se &quot;Lembrar neste aparelho&quot; estiver marcado, seu nome, e vão na mensagem que você manda pro profissional no WhatsApp.</p>
        </ModalSection>

        <ModalSection titulo="Se você não aceitar">
          <p>Se você tocar em &quot;Navegar sem personalização&quot;, dá pra continuar navegando pela Margem. O que você escreve e os cards que você escolhe não são guardados nem enviados pra inteligência artificial, então a gente não consegue montar uma orientação pra você. Quando você tocar num card ou enviar uma mensagem, o aviso volta pra você poder aceitar.</p>
        </ModalSection>

        <ModalSection titulo="Por que a gente guarda">
          <p>Pra montar a orientação que você recebe na hora. Pra melhorar as respostas, com revisão de psicóloga e da equipe clínica. Pra entender o que as pessoas mais buscam e onde faltam serviços, sempre olhando o conjunto e nunca uma pessoa específica. Pra medir como o site está funcionando e se está chegando em quem precisa.</p>
        </ModalSection>

        <ModalSection titulo="Armazenamento local e medição de uso">
          <p>A gente guarda no seu navegador a confirmação de que você aceitou a personalização. Isso permite que você não veja o aviso de novo toda vez que entra. Se você navegar sem personalização, a gente só lembra disso enquanto a aba estiver aberta, e o aviso volta na próxima visita.</p>
          <p>A gente também mede como você usa o site: quais telas você abriu, quanto tempo ficou, se clicou em algo, e de que cidade e país você acessa (a partir do endereço de rede, que a gente não guarda). Esses dados não mostram pra gente quem você é. A gente só quer saber se o que a gente tá fazendo tá ajudando ou se precisa mudar. Essa medição começa assim que você abre o site e continua mesmo se você navegar sem personalização. Se você aceitar a personalização, ela também registra qual card você escolheu e o tamanho do texto que você enviou, mas nunca o texto em si.</p>
          <p>Quando você busca no blog, guardamos o que foi buscado, sem nada que ligue a busca a você, pra saber que textos ainda faltam.</p>
          <p>A gente também usa a Meta, dona do Instagram e do Facebook, pra saber se os nossos anúncios estão trazendo pessoas até a Margem. Pra isso, a Meta guarda um código no seu navegador e fica sabendo quais telas você abriu e quando você toca em &quot;Agendar por WhatsApp&quot;. A Meta pode ligar essa visita à sua conta do Instagram ou do Facebook e usar isso nos anúncios dela. A Meta não recebe o que você escreve nem os cards que você escolhe.</p>
          <p>No Prumo, essa ferramenta da Meta não carrega no diagnóstico, no resultado nem na tela de contato. Mas, se você chegou por um anúncio, a gente avisa a Meta quando você envia o contato no diagnóstico, toca em &quot;Entrar no grupo do WhatsApp&quot; ou em &quot;Agendar por WhatsApp&quot;. Em todos esses avisos vão o código do anúncio, o tipo de navegador e, quando existe, um código que a Meta deixou no navegador. Seu nome, e-mail, WhatsApp, respostas e resultado não vão para a Meta. Mesmo sem nome nem e-mail, a Meta pode ligar esses avisos à sua conta do Instagram ou do Facebook e saber que você fez o diagnóstico do Prumo, quis entrar no grupo ou quis agendar. A gente também guarda, junto do seu contato, de qual anúncio você veio, para saber quais anúncios funcionam. Se o seu navegador está configurado para pedir que os sites não rastreiem você, a gente não manda esses avisos.</p>
        </ModalSection>

        <ModalSection titulo="Quem mais tem acesso">
          <p>Pra Margem funcionar, a gente usa serviços de terceiros que ajudam com armazenamento de dados, hospedagem do site, medição de uso e inteligência artificial pra gerar as respostas. Parte desse processamento acontece fora do Brasil. O que você escreve e os cards que você escolhe só vão pra inteligência artificial se você aceitar a personalização. Essas empresas tratam os dados a nosso pedido e estão sob as mesmas obrigações de confidencialidade que a Margem.</p>
          <p>Dados anonimizados (sem qualquer informação que deixe você identificável) podem ser compartilhados com órgãos públicos e pesquisadores pra entender melhor o que as pessoas mais precisam, sempre com o objetivo de melhorar serviços de saúde e redução de danos. A gente nunca compartilha dados anonimizados para venda de produtos, publicidade ou qualquer outro uso comercial.</p>
          <p>Fora a Meta, como explicado acima, a gente não compartilha dados que deixem você identificável. A única exceção é ordem judicial, que a gente é obrigada a cumprir por lei.</p>
        </ModalSection>

        <ModalSection titulo="Por quanto tempo">
          <p>O que você escreve fica guardado indefinidamente. Dados de uso do site ficam guardados indefinidamente.</p>
          <p>Os dados do atendimento com profissionais ficam guardados até você pedir pra apagar. Registros de pagamento ficam pelo prazo que a lei pede.</p>
        </ModalSection>

        <ModalSection titulo="Seus direitos">
          <p>A LGPD garante que você possa saber o que a gente tem, corrigir, pedir cópia, pedir exclusão e retirar o consentimento a qualquer momento.</p>
          <p>Tem um detalhe honesto aqui: fora do programa para familiares, do Prumo e do atendimento com profissionais, como a gente não pede nenhum dado seu, a gente não tem como achar suas informações depois que você fecha a página. Se quiser pedir exclusão, guarde o código da sua sessão, que aparece no fim da conversa, e mande pra gente. Com ele a gente localiza e apaga.</p>
          <p>Se você quiser só parar, é só fechar a página. Fora do programa para familiares, do Prumo e do atendimento com profissionais, não tem cadastro pra cancelar.</p>
        </ModalSection>

        <ModalSection titulo="Como pedir a exclusão dos seus dados" id="exclusao">
          <p>Se você entrou no programa para familiares, mande um e-mail pra vitor@somosmargem.com.br com o assunto &quot;Excluir meus dados&quot;, a partir do e-mail da conta que você usou pra entrar. A gente apaga sua conta e tudo que está ligado a ela (nome, e-mail, WhatsApp, respostas, anotações e progresso) em até 15 dias e responde confirmando. Registros que a lei obriga a guardar, como os de pagamento, ficam pelo prazo legal. Se você entrou com o Facebook, também dá pra tirar o acesso da Margem nas configurações do Facebook, em Aplicativos e sites.</p>
          <p>Se você pagou uma consulta ou chamou a Margem pra marcar atendimento, mande uma mensagem no WhatsApp da Margem, do mesmo número que usou, ou um e-mail pra vitor@somosmargem.com.br com o assunto &quot;Excluir meus dados&quot; e o número do seu WhatsApp. A gente apaga seu nome, seu WhatsApp, seu e-mail e o histórico do atendimento em até 15 dias e responde confirmando. Os registros de pagamento, inclusive os da empresa que processa o pagamento, ficam pelo prazo que a lei pede, sem ligação com o seu cadastro na Margem.</p>
        </ModalSection>

        <ModalSection titulo="Cookies e armazenamento">
          <p>A gente usa o armazenamento do seu navegador pra duas coisas:</p>
          <ul>
            <li>Guardar a sua escolha no aviso de dados e cookies. Se você toca em &quot;Aceitar personalização&quot;, a gente lembra disso pra não perguntar de novo toda vez que você entra. Se você toca em &quot;Navegar sem personalização&quot;, só lembra enquanto a aba estiver aberta.</li>
            <li>Medir de forma anônima como você usa o site (quais telas, quanto tempo, cliques). Essa medição começa assim que você abre o site e continua mesmo se você navegar sem personalização.</li>
          </ul>
        </ModalSection>

        <ModalSection titulo="Falar com a gente">
          <p>E-mail: vitor@somosmargem.com.br</p>
          <p>Responsável pelos dados na Margem: Vitor Gaudio</p>
        </ModalSection>

      </div>
      <div className="dados-modal-rodape painel-inferior-cartao">
        <ModalFooter onClose={onClose} />
      </div>
    </div>
  );
}
