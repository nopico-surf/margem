# E-mails do Supabase Auth para quem entra no Prumo por e-mail

Três modelos em português do Brasil, para colar no dashboard do Supabase. O visual é o mesmo dos avisos (`lib/familia/avisos-estilo.json`): corpo de 520px, Arial, texto #1b1b1b, botão arredondado #055c40, rodapé cinza. Estilos todos inline, sem CSS externo, sem imagem.

Variáveis usadas (Go template do Supabase): `{{ .RedirectTo }}`, `{{ .TokenHash }}`, `{{ .Email }}`, `{{ .NewEmail }}` (só no Change Email Address) e `{{ .SiteURL }}`.

O Supabase só tem um campo de corpo por modelo e envia em HTML. A versão em texto puro abaixo serve de referência e de conferência do conteúdo; não há onde colar separado.

Regras seguidas: zero travessão, botão no infinitivo e específico, sem culpa, sem promessa de resultado, sem prometer sigilo do número, nada de "usuário".

---

## 1. Magic Link

Quando é enviado: a pessoa escolheu entrar por e-mail e pediu o link.

**Assunto:** `Seu link para entrar no Prumo`

**Corpo (HTML):**

```html
<!doctype html>
<html lang="pt-BR">
<body>
<div style="max-width:520px;margin:0 auto;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Oi.</p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Você pediu para entrar no Prumo com o e-mail {{ .Email }}. É só tocar no botão abaixo.</p>
  <p style="margin:24px 0"><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#055c40;color:#ffffff;font-size:16px;text-decoration:none">Entrar no Prumo</a></p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">O link vale por pouco tempo e pode ser aberto em qualquer aparelho.</p>
  <p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se não foi você, pode ignorar este e-mail. Nada acontece até alguém tocar no botão.</p>
  <p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se o botão não abrir, copie este endereço e cole no navegador: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="color:#6b6b6b;word-break:break-all">{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email</a></p>
</div>
</body>
</html>
```

**Texto puro:**

```
Oi.

Você pediu para entrar no Prumo com o e-mail {{ .Email }}. É só abrir o link abaixo.

Entrar no Prumo: {{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email

O link vale por pouco tempo e pode ser aberto em qualquer aparelho.

Se não foi você, pode ignorar este e-mail. Nada acontece até alguém abrir o link.
```

---

## 2. Confirm signup

Quando é enviado: primeira vez que a pessoa entra por e-mail e o e-mail ainda não foi confirmado.

**Assunto:** `Confirme seu e-mail para entrar no Prumo`

**Corpo (HTML):**

```html
<!doctype html>
<html lang="pt-BR">
<body>
<div style="max-width:520px;margin:0 auto;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Oi.</p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Para entrar no Prumo com o e-mail {{ .Email }}, precisamos só confirmar que ele é seu. Toque no botão abaixo.</p>
  <p style="margin:24px 0"><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#055c40;color:#ffffff;font-size:16px;text-decoration:none">Confirmar e entrar no Prumo</a></p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">O link vale por pouco tempo e pode ser aberto em qualquer aparelho.</p>
  <p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se não foi você, pode ignorar este e-mail. Nada acontece até alguém tocar no botão.</p>
  <p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se o botão não abrir, copie este endereço e cole no navegador: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="color:#6b6b6b;word-break:break-all">{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email</a></p>
</div>
</body>
</html>
```

**Texto puro:**

```
Oi.

Para entrar no Prumo com o e-mail {{ .Email }}, precisamos só confirmar que ele é seu. Abra o link abaixo.

Confirmar e entrar no Prumo: {{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email

O link vale por pouco tempo e pode ser aberto em qualquer aparelho.

Se não foi você, pode ignorar este e-mail. Nada acontece até alguém abrir o link.
```

---

## 3. Change Email Address

Quando é enviado: quem fez o diagnóstico, com conta sem login, informa o e-mail. O e-mail novo entra na conta que já existe, então o aviso vai para o endereço informado.

**Assunto:** `Confirme este e-mail para entrar no Prumo`

**Corpo (HTML):**

```html
<!doctype html>
<html lang="pt-BR">
<body>
<div style="max-width:520px;margin:0 auto;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Oi.</p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">Você informou o e-mail {{ .NewEmail }} para entrar no Prumo. Para ele passar a valer, toque no botão abaixo.</p>
  <p style="margin:24px 0"><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email_change" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#055c40;color:#ffffff;font-size:16px;text-decoration:none">Confirmar e-mail no Prumo</a></p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#1b1b1b">O link vale por pouco tempo e pode ser aberto em qualquer aparelho.</p>
  <p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se não foi você, pode ignorar este e-mail. Nada muda até alguém tocar no botão.</p>
  <p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#6b6b6b">Se o botão não abrir, copie este endereço e cole no navegador: <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email_change" style="color:#6b6b6b;word-break:break-all">{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email_change</a></p>
</div>
</body>
</html>
```

**Texto puro:**

```
Oi.

Você informou o e-mail {{ .NewEmail }} para entrar no Prumo. Para ele passar a valer, abra o link abaixo.

Confirmar e-mail no Prumo: {{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email_change

O link vale por pouco tempo e pode ser aberto em qualquer aparelho.

Se não foi você, pode ignorar este e-mail. Nada muda até alguém abrir o link.
```

---

## Como aplicar

No dashboard do Supabase do projeto, abra Authentication > Emails > Templates. Para cada modelo, preencha "Subject" com o assunto e cole o HTML em "Message body" (aba Source), depois toque em Save.

1. Magic Link: aba "Magic link". Assunto e corpo da seção 1.
2. Confirm signup: aba "Confirm sign up". Assunto e corpo da seção 2.
3. Change Email Address: aba "Change email address". Assunto e corpo da seção 3.

Conferências depois de colar:

- Mandar um e-mail de teste, pedir o link num navegador e abrir em outro aparelho: o link tem que entrar.
- Checar se o remetente padrão do Supabase não limita o envio (o limite do SMTP embutido é baixo). Para produção, configurar SMTP próprio em Authentication > Emails > SMTP Settings.
- O assunto e o corpo citam o Prumo de propósito, porque a pessoa pediu para entrar nele. Se a decisão dos avisos (não nomear o programa, porque a tela e a prévia aparecem para quem estiver olhando) valer também aqui, trocar "Prumo" por "Margem" nos três modelos.
