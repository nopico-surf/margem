# Avisos do Fôlego: configuração externa (fila N13, T06)

O código está no ar desligado. Nada sai e nada quebra até as variáveis abaixo serem ligadas na Vercel.

## 1. E-mail (Resend)
1. Criar a conta no Resend e adicionar o domínio `somosmargem.com.br`.
2. Copiar os registros de DNS que o Resend mostra (SPF, DKIM e DMARC). Se o DNS do domínio estiver na Vercel: `vercel dns add somosmargem.com.br <nome> <tipo> <valor>`. Se estiver em outro lugar, criar os mesmos registros lá.
3. Gerar a chave de API e colocar em `RESEND_API_KEY`. Remetente em `AVISOS_EMAIL_REMETENTE` (padrão: `Fôlego <avisos@somosmargem.com.br>`).
4. Quando o domínio aparecer como verificado: `AVISOS_EMAIL_ATIVO=1`.

## 2. WhatsApp (API oficial da Meta)
1. Conta Business verificada, app com o produto WhatsApp e um número só para os avisos. O número da central de agendamento não serve: ao entrar na API, ele sai do aplicativo do WhatsApp.
2. Enviar os dois modelos para aprovação (categoria utilidade, idioma pt_BR), com os textos exatamente assim:
   - `folego_acesso_liberado`. Corpo: `Oi! O seu acesso ao Fôlego está liberado. Para entrar, use o mesmo login da compra: {{1}}`. Rodapé: `Para não receber mais, desligue em Configurações, no Fôlego.`
   - `folego_modulo_novo`. Corpo: `O módulo {{1}} do Fôlego já está liberado. Leva de 5 a 7 minutos, para ler ou ouvir: {{2}}`. Mesmo rodapé.
3. Criar um token permanente de usuário do sistema. Colocar `WHATSAPP_TOKEN` e `WHATSAPP_NUMERO_ID` na Vercel.
4. Quando os dois modelos forem aprovados: `AVISOS_WHATSAPP_ATIVO=1`.

## 3. Cron e primeira sessão
- `CRON_SECRET` na Vercel (qualquer texto longo). O `vercel.json` já agenda a rota para as 9h de Brasília.
- `AVISOS_EMAIL_MARGEM`: e-mail que recebe a escolha do psicólogo na primeira sessão paga (T07).

## 4. Se o login com a Apple for ligado (T11)
Registrar o domínio de envio no serviço de e-mail privado da Apple (Sign in with Apple, "Email Communication"). Sem isso, o e-mail para o endereço escondido da Apple não chega.

---

# Login com a Apple: configuração externa (fila N13, T11)

O código está pronto e desligado. O botão só aparece com `NEXT_PUBLIC_FAMILIA_LOGIN_APPLE=1`, e a FAQ da LP passa a citar a Apple junto.

1. Apple Developer Program (pago, anual), na conta da Margem.
2. Criar um App ID com "Sign in with Apple" e um Services ID (por exemplo, `br.com.somosmargem.login`), com o domínio `somosmargem.com.br` e o retorno `https://<projeto>.supabase.co/auth/v1/callback`.
3. Criar uma chave com "Sign in with Apple" e baixar o `.p8` (só baixa uma vez). Não commitar.
4. Gerar o segredo e colar no Supabase, em Auth, Providers, Apple (Services ID como client ID):
   `node scripts/apple-client-secret.mjs <AuthKey.p8> <KEY_ID> <TEAM_ID> <SERVICES_ID>`
5. Ligar `NEXT_PUBLIC_FAMILIA_LOGIN_APPLE=1` na Vercel.
6. Pôr na agenda a renovação do segredo, 5 meses depois de gerado (ele vale no máximo 6 meses).
7. A Apple pode mandar um e-mail escondido (`@privaterelay.appleid.com`). Ele é aceito como e-mail normal; para o aviso chegar, fazer o item 4 da configuração dos avisos acima.
