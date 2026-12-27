-- "O que te faz bem" do Prumo passa a guardar até 6 coisas (a partir da semana 7; antes disso a rota limita a 2).
alter table prumo_lista_gosta drop constraint if exists prumo_lista_gosta_itens_check;
alter table prumo_lista_gosta add constraint prumo_lista_gosta_itens_check check (cardinality(itens) between 1 and 6);
