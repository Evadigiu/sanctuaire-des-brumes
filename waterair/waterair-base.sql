-- =====================================================================
-- Jeu « Où est passée l'eau ? » · Waterair 16/12/2026 · base Supabase
-- À lancer UNE FOIS dans Supabase > SQL Editor > New query > Run.
-- Ne touche à aucune table du Sanctuaire (tout est préfixé wa_).
-- =====================================================================

create table if not exists wa_jeu (
  id int primary key default 1 check (id = 1),
  etat jsonb not null default '{"phase":"accueil","round":0,"roundEnd":0,"pausedLeft":null,"script":"brief","ligne":-1,"v":0}'
);
create table if not exists wa_equipes (
  id int primary key check (id between 1 and 7),
  nom text not null default '',
  joueurs jsonb not null default '[]',
  inscrite boolean not null default false,
  fin jsonb,
  ajust int not null default 0
);
create table if not exists wa_resultats (
  equipe int not null references wa_equipes(id) on delete cascade,
  tab int not null check (tab between 1 and 7),
  gouttes int not null check (gouttes between 1 and 3),
  score int not null default 0,
  max int not null default 0,
  par text not null default 'equipe',
  primary key (equipe, tab)
);
create table if not exists wa_config (cle text primary key, valeur text not null);

alter table wa_jeu enable row level security;
alter table wa_equipes enable row level security;
alter table wa_resultats enable row level security;
alter table wa_config enable row level security;   -- aucune policy : illisible depuis le site

insert into wa_jeu (id) values (1) on conflict do nothing;
insert into wa_equipes (id) select g from generate_series(1, 7) g on conflict do nothing;

-- ----------------------------- lecture -----------------------------
create or replace function wa_etat() returns json language sql security definer set search_path = public as $$
  select json_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'g', (select etat from wa_jeu where id = 1),
    'equipes', (select json_agg(json_build_object(
        'id', e.id, 'nom', e.nom, 'joueurs', e.joueurs, 'inscrite', e.inscrite, 'fin', e.fin, 'ajust', e.ajust,
        'res', coalesce((select json_object_agg(r.tab::text, json_build_object('gouttes', r.gouttes, 'score', r.score, 'max', r.max, 'par', r.par))
                         from wa_resultats r where r.equipe = e.id), '{}'::json)
      ) order by e.id) from wa_equipes e)
  );
$$;

-- ----------------------------- équipes -----------------------------
create or replace function wa_inscrire(p_id int, p_nom text, p_joueurs jsonb) returns json
language plpgsql security definer set search_path = public as $$
begin
  update wa_equipes set nom = left(coalesce(p_nom, ''), 40),
    joueurs = coalesce((select jsonb_agg(jsonb_build_object('n', left(j->>'n', 24), 'l', case when j->>'l' = 'en' then 'en' else 'fr' end))
                        from jsonb_array_elements(p_joueurs) j where coalesce(j->>'n', '') <> ''), '[]'),
    inscrite = true
  where id = p_id;
  return wa_etat();
end $$;

create or replace function wa_resultat(p_id int, p_table int, p_gouttes int, p_score int, p_max int) returns json
language plpgsql security definer set search_path = public as $$
begin
  insert into wa_resultats (equipe, tab, gouttes, score, max)
  values (p_id, p_table, greatest(1, least(3, p_gouttes)), coalesce(p_score, 0), coalesce(p_max, 0))
  on conflict (equipe, tab) do update set gouttes = excluded.gouttes, score = excluded.score, max = excluded.max, par = 'equipe'
    where excluded.gouttes > wa_resultats.gouttes;
  return wa_etat();
end $$;

create or replace function wa_finale(p_id int, p_rep jsonb, p_justes jsonb) returns json
language plpgsql security definer set search_path = public as $$
begin
  update wa_equipes set fin = jsonb_build_object('rep', p_rep, 'justes', p_justes) where id = p_id and fin is null;
  return wa_etat();
end $$;

-- ----------------------------- animateurs -----------------------------
create or replace function wa_pin(p_pin text) returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from wa_config where cle = 'pin' and valeur = p_pin);
$$;

create or replace function wa_staff(p_pin text, p_action text, p_a jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare
  g jsonb; maintenant bigint := floor(extract(epoch from clock_timestamp()) * 1000); duree bigint := 15 * 60 * 1000; r int;
begin
  if not wa_pin(p_pin) then raise exception 'Code animateur incorrect'; end if;
  select etat into g from wa_jeu where id = 1 for update;
  if p_action = 'phase' then
    g := g || jsonb_build_object('phase', p_a->>'phase');
    if p_a ? 'script' and p_a->>'script' is not null then g := g || jsonb_build_object('script', p_a->>'script', 'ligne', -1); end if;
  elsif p_action = 'manche' then
    r := greatest(0, least(7, (p_a->>'round')::int));
    g := g || jsonb_build_object('round', r, 'roundEnd', maintenant + duree, 'pausedLeft', null, 'phase', 'jeu');
  elsif p_action = 'temps' then
    if g->'pausedLeft' is not null and jsonb_typeof(g->'pausedLeft') = 'number' then
      g := g || jsonb_build_object('pausedLeft', greatest(0, (g->>'pausedLeft')::bigint + (p_a->>'ms')::bigint));
    else
      g := g || jsonb_build_object('roundEnd', greatest(maintenant, (g->>'roundEnd')::bigint) + (p_a->>'ms')::bigint);
    end if;
  elsif p_action = 'pause' then
    if jsonb_typeof(g->'pausedLeft') is distinct from 'number' then
      g := g || jsonb_build_object('pausedLeft', greatest(0, (g->>'roundEnd')::bigint - maintenant));
    end if;
  elsif p_action = 'reprise' then
    if jsonb_typeof(g->'pausedLeft') = 'number' then
      g := g || jsonb_build_object('roundEnd', maintenant + (g->>'pausedLeft')::bigint, 'pausedLeft', null);
    end if;
  elsif p_action = 'ligne' then
    g := g || jsonb_build_object('ligne', (p_a->>'ligne')::int);
    if p_a ? 'script' then g := g || jsonb_build_object('script', p_a->>'script'); end if;
  elsif p_action = 'resultat' then
    insert into wa_resultats (equipe, tab, gouttes, score, max, par)
    values ((p_a->>'equipe')::int, (p_a->>'table')::int, greatest(1, least(3, (p_a->>'gouttes')::int)),
            coalesce((p_a->>'score')::int, 0), coalesce((p_a->>'max')::int, 0), 'anim')
    on conflict (equipe, tab) do update set gouttes = excluded.gouttes, score = excluded.score, max = excluded.max, par = 'anim';
  elsif p_action = 'effacer' then
    delete from wa_resultats where equipe = (p_a->>'equipe')::int and tab = (p_a->>'table')::int;
  elsif p_action = 'ajuster' then
    update wa_equipes set ajust = ajust + coalesce((p_a->>'delta')::int, 0) where id = (p_a->>'equipe')::int;
  elsif p_action = 'reset' then
    delete from wa_resultats;
    update wa_equipes set nom = '', joueurs = '[]', inscrite = false, fin = null, ajust = 0;
    g := '{"phase":"accueil","round":0,"roundEnd":0,"pausedLeft":null,"script":"brief","ligne":-1,"v":0}';
  else
    raise exception 'action inconnue';
  end if;
  g := g || jsonb_build_object('v', coalesce((g->>'v')::int, 0) + 1);
  update wa_jeu set etat = g where id = 1;
  return wa_etat();
end $$;

revoke all on function wa_etat(), wa_inscrire(int, text, jsonb), wa_resultat(int, int, int, int, int),
  wa_finale(int, jsonb, jsonb), wa_pin(text), wa_staff(text, text, jsonb) from public;
grant execute on function wa_etat(), wa_inscrire(int, text, jsonb), wa_resultat(int, int, int, int, int),
  wa_finale(int, jsonb, jsonb), wa_pin(text), wa_staff(text, text, jsonb) to anon, authenticated;
