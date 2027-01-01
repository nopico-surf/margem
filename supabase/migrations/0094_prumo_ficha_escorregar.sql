-- Ficha "Se eu escorregar" (semana 1 do Prumo).
alter table prumo_fichas drop constraint if exists prumo_fichas_ficha_check;
alter table prumo_fichas add constraint prumo_fichas_ficha_check check (ficha ~ '^(motivos|ambiente|saude|listas|dividas|continuidade|escorregar)$');
