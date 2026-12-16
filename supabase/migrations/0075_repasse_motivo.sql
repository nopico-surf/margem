-- Motivo da última tentativa de repasse que não deu certo (recusada ou sem resposta certa do Asaas).
-- O log da Vercel dura 1 hora no plano atual, então sem isto a causa se perde. A frase do Asaas já
-- chega sem e-mail nem números (lib/asaas.ts). Vazio quando o repasse dá certo.
alter table pagamentos_consulta add column repasse_motivo text;
