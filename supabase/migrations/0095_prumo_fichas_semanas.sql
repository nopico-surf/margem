-- Fichas novas das semanas 2, 3 e 5 do Prumo: decisão que leva ao uso, dia bom e pedido de ajuda.
alter table prumo_fichas drop constraint if exists prumo_fichas_ficha_check;
alter table prumo_fichas add constraint prumo_fichas_ficha_check check (ficha ~ '^(motivos|ambiente|saude|listas|dividas|continuidade|escorregar|decisao|dia_bom|pedido)$');
