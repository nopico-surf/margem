-- Origem do anúncio e conversões da Meta do Prumo (campanha paga, 29/12/2026).
-- origem: utm_source, utm_medium, utm_campaign, utm_content e fbclid da chegada. Fica no nosso banco, não vai como
-- parâmetro de evento. meta_*: identificadores de clique e navegador que o aviso de pagamento precisa (ele chega do
-- Asaas, sem navegador). meta_*_em: quando o evento foi enviado, para não enviar de novo.
alter table public.prumo_contatos
  add column if not exists origem jsonb,
  add column if not exists meta_lead_em timestamptz;

alter table public.apoios
  add column if not exists origem jsonb,
  add column if not exists meta_fbc text,
  add column if not exists meta_fbp text,
  add column if not exists meta_navegador text,
  add column if not exists meta_checkout_em timestamptz,
  add column if not exists meta_compra_em timestamptz;
