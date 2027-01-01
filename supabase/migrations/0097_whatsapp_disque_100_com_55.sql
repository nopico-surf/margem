-- O link wa.me precisa do código do país: sem o 55, o DDD 61 era lido como o código da Austrália.
update servicos_publicos
set acoes = replace(acoes::text, '"61996110100"', '"5561996110100"')::jsonb
where acoes::text like '%"61996110100"%';
