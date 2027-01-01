// Toques no Prumo (31/12/2026): o evento prumo_toque leva só nomes desta lista ou o destino do link.

// Só nomes de ação. Opção de resposta (meta, motivo, atividade) e texto com nome de gente ficam de fora: o que
// não está aqui vai como "outro".
const BOTOES = new Set(
  `Abrir Meu SUS Digital|Abrir a Vontade|Abrir plano para vontade|Abrir programa|Adicionar|Adicionar linha|Adicionar passo|Adicionar pessoa|Anotar meu dia|Apagar deste aparelho|Apagar minha conta|Apagar para sempre|Apagar respostas|Avisar também pelo WhatsApp|Baixar meus dados|Baixar seu resumo|Cancelar|Começar o programa|Começar o treino|Concluir a semana|Concluir e seguir|Concluir leitura|Conferir|Contar como foi|Contar mais detalhes|Contar minha semana|Continuar|Copiar|Copiar plano|Criar meu cuidado|Detalhar|Editar|Editar cuidado|Editar plano|Editar meu plano|Entrar|Entrar com Facebook|Entrar com Google|Entrar no Prumo|Entrar no Prumo grátis|Mapear meu uso|Entrar no grupo|Enviar check-in|Escolher|Escolher a sua meta|Escolher meu apoio|Escolher outra área|Escolher psicólogo|Escolher quem chamar|Escolher um cuidado|Escolher uma situação|Escrever frase|Escrever meu passo|Escrever meus motivos|Escrever motivo|Escrever outro|Fazer cadastro|Fazer diagnóstico grátis|Fazer exercícios|Fazer meu check-in|Fazer meu combinado|Fazer minha lista|Fechar|Ligar 188|Ligar 192|Ligar para alguém|Ligar para o 188|Manter as respostas|Manter como está|Marcar como feito|Marcar que fui|Marcar que mandei|Montar meu plano|Montar plano|Montar um plano|Mudar meu combinado|Parar a contagem|Pedir outro link|Preencher|Preencher a ficha|Pular estas perguntas|Receber link|Refazer notas|Registrar outro dia|Repetir os passos|Responder 5 perguntas|Responder perguntas|Rever meu combinado|Sair da conta|Salvar|Salvar combinado|Salvar este dia|Salvar frase|Salvar frases|Salvar meta|Salvar meu cuidado|Salvar meu plano|Salvar minha lista|Salvar motivo|Salvar passo|Salvar pessoas|Salvar plano|Salvar resposta|Seguir|Tentar de novo|Terminar o treino|Terminar os passos|Tirar passo|Tirar do plano|Trocar meta|Voltar|Voltar ao início|Voltar ao plano|Voltar ao programa|Voltar ao site|Voltar para o início|Voltar por outro caminho|Voltar à semana|Voltar às 8 semanas|Voltar às configurações|Voltar às ferramentas|Voltar às mensagens|Ler o texto|Ver UBS próxima|Ver a comparação|Ver ajuda|Ver ajuda agora|Ver as 8 semanas|Ver como escolher|Ver como fica|Ver contatos de ajuda|Ver detalhes|Ver e editar|Ver mais ideias|Ver mais sugestões|Ver mapa|Ver meu apoio|Ver meu mapa|Ver meu plano|Ver meu resultado|Ver minha lista|Ver minha rede|Ver minhas frases|Ver no mapa|Ver o meu mapa|Ver o que fazer|Ver outra mensagem|Ver outros cuidados|Ver partes|Ver política de privacidade|Ver primeiro passo|Ver próxima semana|Ver psicólogos parceiros|Ver psiquiatras parceiros|Ver um exemplo|Ver unidades próximas|Ver como a gente cuida dos seus dados|Entendi|Aceitar personalização|Navegar sem personalização|Próximo passo|Esperar 15 minutos|Pular esta pergunta|Dar as notas|Deixar mais fácil|Continuar, já melhorei|Montar meu mapa|Pensar no último uso|Mandar outra mensagem|Ver todas as substâncias|Trocar de psicólogo|Escolher a data|Ver mais passos|Ver o programa|Copiado|Plano copiado|Abrir menu|Fechar menu|Psicólogos|Psiquiatras|Médicos e psiquiatras|Públicas|Independentes|Blog|Mochila|Prumo|Quem somos|Agendar por WhatsApp|Agendar pelo site|Falar com a Margem|Avisos importantes|Conhecer o Prumo|Começar a montar|Receber orientação gratuita|Acessar tratamento|Ver psicólogos|Ver psiquiatras|Ver todos os textos`.split(
    "|",
  ),
);

export function nomeDoBotao(rotulo: string) {
  // "Salvar frases (2)" e "Ver mais passos (3)" valem pelo nome sem o número.
  const texto = rotulo.replace(/\s+/g, " ").trim().replace(/ \(\d+\)$/, "");
  return BOTOES.has(texto) ? texto : "outro";
}

// Link: só o caminho dentro do site, ou o domínio de fora (o endereço do WhatsApp leva número e mensagem).
export function destinoDoLink(href: string, origem: string) {
  try {
    const url = new URL(href, origem);
    if (url.protocol === "tel:") return "telefone";
    if (url.protocol === "mailto:") return "email";
    return url.origin === origem ? url.pathname : url.hostname;
  } catch {
    return "outro";
  }
}
