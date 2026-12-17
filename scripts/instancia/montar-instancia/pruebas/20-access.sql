-- Pruebas de supabase-platform.sql. Cada bloque actúa como lo haría
-- PostgREST: rol authenticated (o anon) y el JWT en request.jwt.claims.
-- Cualquier fallo → exception y se para.
\set ON_ERROR_STOP on

create or replace function public.assert_eq(got anyelement, want anyelement, msg text) returns void language plpgsql as $$
begin if got is distinct from want then raise exception 'FALLO %: esperado %, obtenido %', msg, want, got; end if; end $$;
create or replace function public.expect_error(sql text, msg text) returns void language plpgsql as $$
begin
  begin execute sql; exception when others then return; end;
  raise exception 'FALLO %: debía fallar y no falló', msg;
end $$;
grant execute on function public.assert_eq(anyelement, anyelement, text), public.expect_error(text, text) to anon, authenticated;

-- Personas en Supabase Auth (como postgres). El disparador crea su fila en platform.users.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'Admin@Empresa.com', '{"name":"Admin"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'agente.uno@empresa.com', '{"name":"Agente Uno"}'),
  ('00000000-0000-0000-0000-0000000000a3', 'agente.dos@empresa.com', '{}');
select assert_eq((select count(*) from platform.users), 3::bigint, 'el disparador crea las filas de platform.users');
select assert_eq((select count(*) from platform.users u join platform.roles r on r.id = u.role_id where r.builtin = 'agent'), 3::bigint, 'toda alta entra como agente');
select assert_eq((select views from platform.users limit 1), array['chat', 'links'], 'con las vistas de Agente (el Chat incluido)');
select assert_eq((select email from platform.users where name = 'Admin'), 'admin@empresa.com', 'email en minúsculas');
select assert_eq((select name from platform.users where email = 'agente.dos@empresa.com'), 'agente.dos', 'sin nombre: la parte local del email');
select platform.grant_admin('ADMIN@empresa.com');

create or replace function public.t_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, false)
$$;
grant execute on function public.t_as(text) to anon, authenticated;
\set AD '''00000000-0000-0000-0000-0000000000a1'''
\set U1 '''00000000-0000-0000-0000-0000000000a2'''
\set U2 '''00000000-0000-0000-0000-0000000000a3'''

-- ── 1. anon: ni tablas ni funciones ──
select set_config('request.jwt.claims', '', false);
set role anon;
select expect_error('select count(*) from platform.users', 'anon no lee el esquema privado');
select expect_error('select public.platform_whoami()', 'anon no ejecuta la API');
select expect_error('select platform.grant_admin(''x@y.z'')', 'anon no se hace admin');
reset role;

-- ── 2. authenticated: sin fila, o agente ──
set role authenticated;
select t_as('11111111-1111-1111-1111-111111111111');
select expect_error('select public.platform_whoami()', 'un sub inexistente no tiene sesión');
select t_as(:U1);
select expect_error('select count(*) from platform.users', 'authenticated no lee las tablas directamente');
select expect_error('select platform.grant_admin(''agente.uno@empresa.com'')', 'authenticated no se hace admin');
select assert_eq((public.platform_whoami() ->> 'role'), 'Agente', 'el agente se ve como agente');
select expect_error('select count(*) from public.platform_list_users()', 'el agente no lista usuarios');
select expect_error('select count(*) from public.platform_list_bases()', 'el agente no lista bases');
select expect_error('select count(*) from public.platform_list_audit()', 'el agente no ve la auditoría');
select assert_eq(public.platform_can_manage_users(), false, 'el agente no da de alta');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, (select id from platform.roles where builtin = 'admin'))$$, 'el agente no se hace admin');
select expect_error('select count(*) from public.platform_list_roles()', 'el agente no ve los roles');
select expect_error($$select public.platform_save_role(null, 'Jefe', array['people'])$$, 'ni los crea');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a3', 'X')$$, 'el agente no renombra a otros');
select public.platform_update_user(:U1, 'Agente 1');
select assert_eq((public.platform_whoami() ->> 'name'), 'Agente 1', 'cada uno cambia su nombre');

-- ── 3. admin: usuarios ──
select t_as(:AD);
select assert_eq((select count(*) from public.platform_list_users()), 3::bigint, 'el admin ve a todos');
select assert_eq(public.platform_can_manage_users(), true, 'el admin da de alta');
\set RADMIN '(select id from public.platform_list_roles() where builtin = ''admin'')'
\set RAGENT '(select id from public.platform_list_roles() where builtin = ''agent'')'
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a1', null, (select id from public.platform_list_roles() where builtin = 'agent'))$$, 'nadie cambia su propio rol');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a1', null, null, false)$$, 'nadie se desactiva');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, gen_random_uuid())$$, 'rol desconocido');
select public.platform_update_user(:U2, null, :RADMIN);
select t_as(:U2);
select assert_eq((select count(*) from public.platform_list_users()), 3::bigint, 'el nuevo admin ve a todos');
select t_as(:AD);
select public.platform_update_user(:U2, null, :RAGENT);
select assert_eq((select views from public.platform_list_users() where id = :U2), array['chat', 'links'], 'volver a agente: sus vistas');

-- roles: crear, asignar, editar (se aplica a quien lo tiene), personalizar y borrar
select public.platform_save_role(null, 'Supervisor', array['lab', 'links', 'lab']);
select assert_eq((select views from public.platform_list_roles() where name = 'Supervisor'), array['lab', 'links'], 'rol nuevo, sin repetir vistas');
select expect_error($$select public.platform_save_role(null, 'supervisor', array['links'])$$, 'nombre repetido');
select expect_error($$select public.platform_save_role(null, 'X', array['root'])$$, 'vista desconocida en un rol');
select expect_error($$select public.platform_save_role((select id from public.platform_list_roles() where builtin = 'admin'), 'Admin', array['links'])$$, 'Administrador no se cambia');
select expect_error($$select public.platform_save_role((select id from public.platform_list_roles() where builtin = 'admin'), 'Administrador', array['links', 'lab', 'admin', 'people'])$$, 'ni aunque sea igual: es el mío');
select expect_error($$select public.platform_delete_role((select id from public.platform_list_roles() where builtin = 'agent'))$$, 'los de serie no se borran');
select public.platform_update_user(:U1, null, (select id from public.platform_list_roles() where name = 'Supervisor'));
select public.platform_update_user(:U2, null, (select id from public.platform_list_roles() where name = 'Supervisor'));
select assert_eq((select role_name || ':' || array_to_string(views, ',') from public.platform_list_users() where id = :U1), 'Supervisor:lab,links', 'asignar un rol pone sus vistas');
select public.platform_update_user(:U2, null, null, null, array['links']);
select assert_eq((select coalesce(role_name, 'personalizado') from public.platform_list_users() where id = :U2), 'personalizado', 'tocar una vista: personalizado');
select public.platform_save_role((select id from public.platform_list_roles() where name = 'Supervisor'), 'Supervisión', array['links', 'people']);
select assert_eq((select role_name || ':' || array_to_string(views, ',') from public.platform_list_users() where id = :U1), 'Supervisión:links,people', 'editar el rol cambia a quien lo tiene');
select assert_eq((select views from public.platform_list_users() where id = :U2), array['links'], 'y no al personalizado');
select t_as(:U1);
select expect_error($$select public.platform_save_role((select id from public.platform_list_roles() where name = 'Supervisión'), 'Supervisión', array['links', 'people', 'lab'])$$, 'nadie edita el rol que tiene');
select t_as(:AD);
select public.platform_delete_role((select id from public.platform_list_roles() where name = 'Supervisión'));
select assert_eq((select coalesce(role_name, 'personalizado') || ':' || array_to_string(views, ',') from public.platform_list_users() where id = :U1), 'personalizado:links,people', 'borrar el rol: se queda con sus vistas');
select public.platform_update_user(:U1, null, :RAGENT);
select public.platform_update_user(:U2, null, :RAGENT);

-- vistas: el rol es el punto de partida; después, una a una
select assert_eq((select (public.platform_whoami() -> 'views') ?& array['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people']), true, 'el admin, todas (el Chat también)');
select public.platform_update_user(:U1, null, null, null, array['people', 'links', 'people']);
select assert_eq((select views from public.platform_list_users() where id = :U1), array['links', 'people'], 'vistas a mano, sin repetir');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, null, null, array['root'])$$, 'vista desconocida');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, null, null, array['knowledge'])$$, 'la vista «knowledge» ya no existe');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a1', null, null, null, array['links'])$$, 'nadie cambia sus propias vistas');
select t_as(:U1);
select assert_eq((select count(*) from public.platform_list_users()), 3::bigint, 'con Personas ve a todos aunque sea agente');
select assert_eq(public.platform_can_manage_users(), true, 'y da de alta');
select assert_eq((select count(*) from public.platform_list_bases()), 0::bigint, 've las bases para asignarlas');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, null, null, array['links', 'people', 'lab'])$$, 'ni se da vistas a sí mismo');
select t_as(:AD);
select public.platform_update_user(:U1, null, null, null, array[]::text[]);
select t_as(:U1);
select assert_eq((public.platform_whoami() -> 'views'), '[]'::jsonb, 'sin vistas: ni el Chat');
select assert_eq(public.platform_can_manage_users(), false, 'y sin Personas');
select t_as(:AD);
select public.platform_update_user(:U1, null, :RAGENT);

-- contraseña puesta por un admin: hay que cambiarla al entrar; un cambio cierra sesiones
reset role;
insert into auth.sessions (user_id) values ('00000000-0000-0000-0000-0000000000a3');
insert into auth.refresh_tokens (user_id) values ('00000000-0000-0000-0000-0000000000a3');
set role authenticated;
select t_as(:AD);
select public.platform_record_user_event('user.create', :U2, 'Agente.Dos@empresa.com');
select assert_eq((select details ->> 'email' from public.platform_list_audit() where action = 'user.create'), 'agente.dos@empresa.com', 'el alta queda apuntada');
select assert_eq((select must_change_password from public.platform_list_users() where id = :U2), true, 'alta: debe cambiar la contraseña');
select public.platform_record_user_event('user.password', :U2, 'agente.dos@empresa.com');
reset role;
select assert_eq((select count(*) from auth.sessions where user_id = '00000000-0000-0000-0000-0000000000a3'), 0::bigint, 'contraseña nueva: sesiones cerradas');
select assert_eq((select count(*) from auth.refresh_tokens where user_id = '00000000-0000-0000-0000-0000000000a3'), 0::bigint, 'y sus refresh tokens');
set role authenticated;
select t_as(:U2);
select assert_eq((public.platform_whoami() ->> 'must_change_password')::boolean, true, 'whoami lo dice');
select public.platform_password_changed();
select assert_eq((public.platform_whoami() ->> 'must_change_password')::boolean, false, 'cambiada: ya no');
select t_as(:AD);
select expect_error($$select public.platform_record_user_event('user.hack', '00000000-0000-0000-0000-0000000000a3', 'x@y.z')$$, 'evento desconocido');
select t_as(:U1);
select expect_error($$select public.platform_record_user_event('user.delete', '00000000-0000-0000-0000-0000000000a3', 'x@y.z')$$, 'un agente no apunta eventos');
select t_as(:AD);

-- ── 4. bases y su clave de poder (Vault) ──
-- la base de la instancia se fija desde el SQL Editor, no desde la API
select expect_error($$select platform.set_knowledge_base('Soporte', 'https://abcdefghijklmnopqrst.supabase.co', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'pk-admin-soporte-123')$$, 'desde la API no se fija la base');
reset role;
select expect_error($$select platform.set_knowledge_base('Mala', 'https://abcdefghijklmnopqrst.supabase.co', 'sb_secret_abcdefghijklmnopqrstuvwxyz', 'pk-owner-123')$$, 'rechaza la clave secret');
select expect_error($$select platform.set_knowledge_base('Mala', 'https://abcdefghijklmnopqrst.supabase.co', 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.abc', 'pk-owner-123')$$, 'rechaza un JWT');
select expect_error($$select platform.set_knowledge_base('Mala', 'https://evil.com', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'pk-owner-123')$$, 'rechaza URLs que no son de Supabase');
select expect_error($$select platform.set_knowledge_base('Mala', 'https://abcdefghijklmnopqrst.supabase.co', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'con,coma')$$, 'clave de poder con coma');
select platform.set_knowledge_base('Soporte', 'https://ABCDEFGHIJKLMNOPQRST.supabase.co/', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'pk-admin-soporte-123');
select platform.set_knowledge_base('Soporte', 'https://abcdefghijklmnopqrst.supabase.co', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'pk-admin-soporte-456');
select assert_eq((select count(*) from platform.knowledge_bases), 1::bigint, 'volver a fijarla no la duplica');
select assert_eq((select count(*) from vault.secrets where name like 'sia-base-%'), 1::bigint, 'ni su clave en Vault');
set role authenticated;
select t_as(:AD);
select assert_eq((select name from public.platform_list_bases()), 'Soporte', 'quien gestiona Personas ve la base');
reset role;
select assert_eq((select url from platform.knowledge_bases), 'https://abcdefghijklmnopqrst.supabase.co', 'URL normalizada');
select assert_eq((select power_secret is not null from platform.knowledge_bases), true, 'con la clave del dueño en Vault');
set role authenticated;
select t_as(:AD);
select assert_eq((select power_key from public.platform_base_access()), 'pk-admin-soporte-456', 'quien gestiona Personas recibe la clave cambiada');

-- ── 5. conocimiento: fijar grupos de una base y copiar de otra persona ──
select public.platform_set_knowledge(:U1, (select id from public.platform_list_bases() where name = 'Soporte'),
  '[{"name":"Nivel 1","token":"tok-soporte-n1-secreto"},{"name":"Nivel 2","token":"tok-soporte-n2-secreto"}]');
select assert_eq((select jsonb_array_length(knowledge -> 0 -> 'groups') from public.platform_list_users() where id = :U1), 2, 'dos grupos');
select assert_eq((select knowledge -> 0 -> 'groups' -> 0 ->> 'id' from public.platform_list_users() where id = :U1),
  encode(sha256(convert_to('tok-soporte-n1-secreto', 'UTF8')), 'hex'), 'el admin ve la huella, no el token');
select assert_eq((select count(*) from public.platform_list_users() where knowledge::text like '%secreto%'), 0::bigint, 'ningún token en la lista');
select public.platform_set_knowledge(:U1, (select id from public.platform_list_bases() where name = 'Soporte'), '[{"name":"Nivel 1","token":"tok-soporte-n1-secreto"}]');
select assert_eq((select jsonb_array_length(knowledge -> 0 -> 'groups') from public.platform_list_users() where id = :U1), 1, 'quitar un grupo');
select expect_error($$select public.platform_set_knowledge('00000000-0000-0000-0000-0000000000a2', (select id from public.platform_list_bases() where name = 'Soporte'), '[{"name":"X","token":"con,coma1"}]')$$, 'token con coma');
select expect_error($$select public.platform_set_knowledge(gen_random_uuid(), (select id from public.platform_list_bases() where name = 'Soporte'), '[]')$$, 'usuario inexistente');
select expect_error($$select public.platform_set_knowledge('00000000-0000-0000-0000-0000000000a2', gen_random_uuid(), '[]')$$, 'base inexistente');
select public.platform_copy_knowledge(:U2, :U1);
select assert_eq((select knowledge from public.platform_list_users() where id = :U2), (select knowledge from public.platform_list_users() where id = :U1), 'igual que otra persona');
select expect_error($$select public.platform_copy_knowledge('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a2')$$, 'copiarse a sí mismo');
select public.platform_set_knowledge(:U2, (select id from public.platform_list_bases() where name = 'Soporte'), '[]');
select assert_eq((select knowledge from public.platform_list_users() where id = :U2), '[]'::jsonb, 'lista vacía: deja de ver la base');

-- ── 5b. clave de poder de cada persona en cada base (Vault) ──
select public.platform_set_person_key(:U1, (select id from public.platform_list_bases() where name = 'Soporte'), 'pk-persona-uno-1');
select public.platform_set_person_key(:U1, (select id from public.platform_list_bases() where name = 'Soporte'), 'pk-persona-uno-2');
select assert_eq((select power_key from public.platform_person_keys(:U1)), 'pk-persona-uno-2', 'poner y cambiar la clave de alguien');
select expect_error($$select public.platform_set_person_key('00000000-0000-0000-0000-0000000000a2', gen_random_uuid(), 'pk-persona-x-1')$$, 'base inexistente');
select public.platform_set_person_key(:U2, (select id from public.platform_list_bases() where name = 'Soporte'), 'pk-persona-dos-1');
select public.platform_set_person_key(:U2, (select id from public.platform_list_bases() where name = 'Soporte'), null);
select assert_eq((select count(*) from public.platform_person_keys(:U2)), 0::bigint, 'olvidar una clave');
reset role;
select assert_eq((select count(*) from vault.secrets where name like 'sia-person-%'), 1::bigint, 'y sale de Vault');
set role authenticated;

-- ── 6. agente: solo su conocimiento ──
select t_as(:U1);
select assert_eq((select group_token from public.platform_my_knowledge()), 'tok-soporte-n1-secreto', 'el agente recibe su token entero');
select assert_eq((select publishable_key from public.platform_my_knowledge()), 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'y la clave publishable de la base');
select assert_eq((select power_key from public.platform_my_knowledge()), 'pk-persona-uno-2', 'y su clave de poder en esa base');
select expect_error('select count(*) from public.platform_person_keys()', 'el agente no ve las claves de otros');
select expect_error($$select public.platform_set_person_key('00000000-0000-0000-0000-0000000000a2', gen_random_uuid(), 'pk-persona-x-1')$$, 'ni se pone claves');
select expect_error('select count(*) from public.platform_base_access()', 'el agente no recibe claves de poder');
select expect_error($$select public.platform_set_knowledge('00000000-0000-0000-0000-0000000000a2', gen_random_uuid(), '[]')$$, 'el agente no asigna');
select expect_error($$select public.platform_copy_knowledge('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a1')$$, 'el agente no copia');
select t_as(:U2);
select assert_eq((select count(*) from public.platform_my_knowledge()), 1::bigint, 'todos ven la base de la instancia');
select assert_eq((select count(*) from public.platform_my_knowledge() where group_token is not null), 0::bigint, 'pero ningún grupo ajeno');
select t_as(:AD);
select assert_eq((select power_key from public.platform_my_knowledge()), 'pk-admin-soporte-456', 'con Administración, la clave del dueño');

-- ── 6a. issues: la cola, una issue por persona ──
-- un movimiento antiguo apuntado en la auditoría (antes de existir issue_events): se migra al re-ejecutar el SQL (lo comprueba run.sh)
reset role;
insert into platform.audit_log (actor, action, details, happened_at) values
  (:AD, 'issue.claimed', '{"issue":"INC0"}', now() - interval '30 days'),
  ('99999999-9999-9999-9999-999999999999', 'issue.claimed', '{"issue":"INC00"}', now() - interval '29 days');  -- de alguien que ya no existe
set role authenticated;
select t_as(:U1);
select expect_error($$select public.platform_claim_next_issue(array['INC1'])$$, 'sin la vista Issues no se coge nada');
select expect_error('select count(*) from public.platform_issue_claims()', 'ni se ve quién tiene qué');
select expect_error($$select count(*) from public.platform_my_issue_events(now())$$, 'ni su historial');
select expect_error('select count(*) from public.platform_issue_teammates()', 'ni el equipo de Issues');
select t_as(:AD);
select public.platform_update_user(:U2, null, null, null, array['issues']);
select assert_eq(public.platform_claim_next_issue(array['INC1', 'INC2']), 'INC1', 'el admin coge la primera libre');
select t_as(:U2);
select assert_eq(public.platform_claim_next_issue(array['INC1', 'INC2', 'INC3']), 'INC2', 'la siguiente persona, la siguiente libre');
select assert_eq(public.platform_claim_next_issue(array['INC1', 'INC2']), null::text, 'sin libres: ninguna');
select assert_eq((select string_agg(issue_id || ':' || user_name, ',' order by issue_id) from public.platform_issue_claims()), 'INC1:Admin,INC2:agente.dos', 'cada una con su persona');
select expect_error($$select public.platform_release_issue('INC1')$$, 'no se devuelve una ajena');
select public.platform_release_issue('INC2');
select assert_eq((select count(*) from public.platform_issue_claims()), 1::bigint, 'la propia vuelve a la cola');
select assert_eq((select string_agg(issue_id || ':' || action, ',' order by happened_at) from public.platform_my_issue_events(now() - interval '1 day')), 'INC2:claimed,INC2:released', 'mi historial: solo lo mío');
select assert_eq((select count(*) from public.platform_my_issue_events(now() + interval '1 day')), 0::bigint, 'desde la fecha pedida');
select assert_eq((select string_agg(name, ',' order by name) from public.platform_issue_teammates()), 'Admin,agente.dos', 'el equipo: activos con la vista Issues');
select expect_error($$select public.platform_claim_next_issue(array['x; drop'])$$, 'solo números de incidencia');

-- ── 6a². issues: traspaso e histórico ──
select t_as(:U1);
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a3', 'motivo')$$, 'sin la vista Issues no se traspasa');
select expect_error($$select count(*) from public.platform_issue_events('INC1')$$, 'ni se ve el histórico');
select t_as(:AD);
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a1', 'motivo')$$, 'no se traspasa a uno mismo');
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a2', 'motivo')$$, 'ni a quien no está en Issues');
select expect_error($$select public.platform_transfer_issue('INC9', '00000000-0000-0000-0000-0000000000a3', 'motivo')$$, 'ni una que no se tiene');
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a3', '   ')$$, 'ni sin motivo: un traspaso se justifica');
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a3', repeat('x', 4001))$$, 'ni con un motivo de más de 4.000 caracteres');
select assert_eq((select string_agg(issue_id || ':' || user_name, ',' order by issue_id) from public.platform_issue_claims()), 'INC1:Admin', 'sin motivo, sigue siendo del mismo');
select public.platform_transfer_issue('INC1', :U2, '  Lleva dos llamadas del centro.  ');
select assert_eq((select string_agg(issue_id || ':' || user_name, ',' order by issue_id) from public.platform_issue_claims()), 'INC1:agente.dos', 'traspasada: ahora es del compañero');
select expect_error($$select public.platform_release_issue('INC1')$$, 'quien la traspasó ya no la devuelve');
select assert_eq((select string_agg(action || ':' || coalesce(actor_name, '-') || ':' || coalesce(from_name, '-') || ':' || coalesce(to_name, '-'), ',' order by happened_at, id) from public.platform_issue_events('INC1')),
  'claimed:Admin:-:Admin,transferred:Admin:Admin:agente.dos', 'el histórico de la issue: cogida y traspasada, con quién y a quién');
select assert_eq((select string_agg(kind || ':' || author_name || ':' || body, '|') from public.platform_issue_notes('INC1')), 'transfer:Admin:Lleva dos llamadas del centro.', 'el comentario del traspaso queda como nota etiquetada, sin espacios de más');
select assert_eq((select string_agg(action, ',' order by happened_at, id) from public.platform_issue_events('INC2')), 'claimed,released', 'la devuelta a la cola también queda');
select assert_eq((select count(*) from public.platform_issue_events('INC3')), 0::bigint, 'sin movimientos: nada');
select assert_eq((select count(*) from public.platform_my_transfers()), 0::bigint, 'quien traspasa no tiene nada traspasado');
select assert_eq((select string_agg(issue_id || ':' || action, ',' order by happened_at, issue_id) from public.platform_my_issue_events(now() - interval '1 day')), 'INC1:claimed,INC1:handed', 'en mi historial, la traspasada dejó de ser mía');
select t_as(:U2);
select assert_eq((select string_agg(issue_id || ':' || from_name || ':' || reason, ',') from public.platform_my_transfers()), 'INC1:Admin:Lleva dos llamadas del centro.', 'quien la recibe ve de quién viene y por qué');
select assert_eq((select string_agg(issue_id || ':' || action, ',' order by happened_at, issue_id) from public.platform_my_issue_events(now() - interval '1 day')), 'INC2:claimed,INC2:released,INC1:received', 'y en el suyo, la recibida es suya desde ese momento');
-- encadenado: agente.dos se la devuelve al admin con otro motivo; el admin ve el último traspaso, no el primero
select public.platform_transfer_issue('INC1', :AD, 'Al final es tuya: el centro pregunta por ti.');
select assert_eq((select count(*) from public.platform_my_transfers()), 0::bigint, 'quien la vuelve a traspasar deja de tenerla');
select t_as(:AD);
select assert_eq((select string_agg(issue_id || ':' || from_name || ':' || reason, ',') from public.platform_my_transfers()), 'INC1:agente.dos:Al final es tuya: el centro pregunta por ti.', 'un traspaso encadenado enseña el último motivo');
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where kind = 'transfer'), 2::bigint, 'y los dos motivos quedan como notas');
select public.platform_transfer_issue('INC1', :U2, 'Me equivoqué, sigue tú.');
select t_as(:U2);
select assert_eq((select reason from public.platform_my_transfers()), 'Me equivoqué, sigue tú.', 'de vuelta: el motivo es el de este traspaso');
select public.platform_release_issue('INC1');
select assert_eq((select count(*) from public.platform_issue_claims()), 0::bigint, 'quien la recibe sí puede devolverla');
select assert_eq((select count(*) from public.platform_my_transfers()), 0::bigint, 'devuelta: ya no consta como traspasada');

-- ── 6a³. issues: notas (privadas, internas y públicas) ──
select t_as(:U1);
select expect_error($$select public.platform_add_issue_note('INC1', 'hola')$$, 'sin la vista Issues no se anota');
select expect_error($$select count(*) from public.platform_issue_notes('INC1')$$, 'ni se leen las notas');
select t_as(:U2);
select expect_error($$select public.platform_add_issue_note('INC1', '   ')$$, 'una nota vacía no vale');
select expect_error($$select public.platform_add_issue_note('x; drop', 'hola')$$, 'solo números de incidencia');
select assert_eq(public.platform_add_issue_note('INC1', '  El centro confirma que el pedido salió.  ') > 0, true, 'añadir devuelve el id');
select t_as(:AD);
select assert_eq(public.platform_add_issue_note('INC1', 'Revisado con el proveedor.') > 0, true, 'otra persona de Issues añade la suya');
select assert_eq((select string_agg(kind || ':' || author_name || ':' || body, '|' order by created_at, id) from public.platform_issue_notes('INC1')),
  'transfer:Admin:Lleva dos llamadas del centro.|transfer:agente.dos:Al final es tuya: el centro pregunta por ti.|transfer:Admin:Me equivoqué, sigue tú.|note:agente.dos:El centro confirma que el pedido salió.|note:Admin:Revisado con el proveedor.', 'las notas de la issue, por orden, con su autor y su etiqueta');
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where edited_at is not null), 0::bigint, 'recién escritas: sin editar');
select expect_error($$select public.platform_edit_issue_note((select min(id) from public.platform_issue_notes('INC1') where kind = 'note'), 'cambio ajeno')$$, 'nadie edita la nota de otro');
select t_as(:U2);
select public.platform_edit_issue_note((select min(id) from public.platform_issue_notes('INC1') where kind = 'note'), 'El centro confirma que el pedido salió ayer.');
select assert_eq((select body from public.platform_issue_notes('INC1') where kind = 'note' order by created_at, id limit 1), 'El centro confirma que el pedido salió ayer.', 'la propia sí se edita');
select assert_eq((select edited_at is not null from public.platform_issue_notes('INC1') where kind = 'note' order by created_at, id limit 1), true, 'y queda marcada como editada');
select expect_error($$select public.platform_edit_issue_note((select min(id) from public.platform_issue_notes('INC1') where kind = 'note'), '')$$, 'editar a vacío no vale');
select assert_eq((select count(*) from public.platform_issue_notes('INC2')), 0::bigint, 'cada issue, sus notas');
select assert_eq((select string_agg(distinct visibility, ',') from public.platform_issue_notes('INC1')), 'internal', 'sin decirlo, las notas (y los motivos de traspaso) son internas');
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where tag is not null), 0::bigint, 'y sin etiqueta');
-- visibilidad y etiqueta
select expect_error($$select public.platform_add_issue_note('INC1', 'hola', 'secreta')$$, 'solo privada, interna o pública');
select expect_error($$select public.platform_add_issue_note('INC1', 'hola', 'internal', 'analisis; drop')$$, 'una etiqueta rara no vale');
select assert_eq(public.platform_add_issue_note('INC1', 'Llamar mañana al jefe de turno.', 'private') > 0, true, 'una nota privada');
select assert_eq(public.platform_add_issue_note('INC1', 'Os escribimos en cuanto esté.', 'public', 'ESCALADO') > 0, true, 'una pública, con su etiqueta');
select assert_eq((select visibility || ':' || coalesce(tag, '-') || ':' || body from public.platform_issue_notes('INC1') order by created_at desc, id desc limit 1), 'public:ESCALADO:Os escribimos en cuanto esté.', 'la pública se guarda con su visibilidad y su etiqueta');
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where visibility = 'private'), 1::bigint, 'quien la escribió ve su nota privada');
select t_as(:AD);
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where visibility = 'private'), 0::bigint, 'los demás no ven las privadas de otro');
select assert_eq((select count(*) from public.platform_issue_notes('INC1') where visibility = 'public'), 1::bigint, 'pero sí las públicas');
select assert_eq(public.platform_add_issue_note('INC1', 'Mía y solo mía.', 'private', 'CALLKO') > 0, true, 'cada uno tiene las suyas');
select assert_eq((select string_agg(coalesce(tag, '-') || ':' || body, '|') from public.platform_issue_notes('INC1') where visibility = 'private'), 'CALLKO:Mía y solo mía.', 'y ve solo las suyas');

select t_as(:U1);
select expect_error('select count(*) from public.platform_issue_links()', 'sin la vista Issues no se ven las relaciones');
select expect_error($$select public.platform_join_recurrence('INC5', 'INC4', 'r', 'a')$$, 'ni se vincula');
select t_as(:U2);
select expect_error($$select public.platform_join_recurrence('INC5', 'INC4', 'r', 'a')$$, 'no se vincula una issue que no es tuya');
select assert_eq(public.platform_claim_next_issue(array['INC5']), 'INC5', 'agente.dos coge INC5');
select t_as(:AD);
select assert_eq(public.platform_claim_next_issue(array['INC4']), 'INC4', 'el admin tiene la padre');
select t_as(:U2);
select expect_error($$select public.platform_join_recurrence('INC5', 'INC5', 'r', 'a')$$, 'no se vincula consigo misma');
select expect_error($$select public.platform_join_recurrence('INC5', 'x; drop', 'r', 'a')$$, 'solo números de incidencia');
select expect_error($$select public.platform_join_recurrence('INC5', 'INC4', '  ', 'a')$$, 'sin nota de recurrencia no se vincula');
select assert_eq((select count(*) from public.platform_issue_links()), 0::bigint, 'lo rechazado no deja nada');
select assert_eq(public.platform_join_recurrence('INC5', 'INC4', 'Recurrente con INC4.', 'Sin antecedentes.'), 'Admin', 'vincular da quién tiene la padre');
select assert_eq((select string_agg(parent_id || '>' || child_id, ',') from public.platform_issue_links()), 'INC4>INC5', 'la nueva cuelga de la padre');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC5'), 'Admin', 'y pasa a quien tiene la padre');
select assert_eq((select string_agg(coalesce(tag, kind) || ':' || body, '|' order by id) from public.platform_issue_notes('INC5')), 'RECURRENCIA:Recurrente con INC4.|ANTECEDENTES:Sin antecedentes.|transfer:Recurrencia: pasa con su padre INC4.', 'con sus notas del método y el motivo del traspaso');
select expect_error($$select public.platform_join_recurrence('INC5', 'INC4', 'r', 'a')$$, 'ya no es suya: no se vincula otra vez');
select assert_eq(public.platform_claim_next_issue(array['INC6']), 'INC6', 'agente.dos coge INC6');
select expect_error($$select public.platform_join_recurrence('INC6', 'INC5', 'r', 'a')$$, 'una hija no tiene hijas');
select assert_eq(public.platform_join_recurrence('INC6', 'INC9', 'Recurrente con INC9.', 'Sin antecedentes.'), 'agente.dos', 'una padre que no tiene nadie pasa a quien vincula');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC9'), 'agente.dos', 'la padre queda en su mesa');
select public.platform_unlink_issues('INC6', 'INC6');
select assert_eq(public.platform_claim_next_issue(array['INC7']), 'INC7', 'agente.dos coge INC7');
select expect_error($$select public.platform_create_recurrence_group('INC6', 'INC8', array['INC6', 'INC8', 'INC6'], 'p')$$, 'un grupo no repite incidencias');
select expect_error($$select public.platform_create_recurrence_group('INC6', 'INC6', array['INC6'], 'p')$$, 'un grupo tiene al menos dos');
select expect_error($$select public.platform_create_recurrence_group('INC6', 'INC8', array['INC7', 'INC8'], 'p')$$, 'la que se trata está en el grupo');
select expect_error($$select public.platform_create_recurrence_group('INC6', 'INC8', array['INC6', 'INC7'], 'p')$$, 'la padre está en el grupo');
select expect_error($$select public.platform_create_recurrence_group('INC6', 'INC8', array['INC6', 'INC8', 'INC5'], 'p')$$, 'ninguna puede estar ya en una familia');
select expect_error($$select public.platform_create_recurrence_group('INC5', 'INC8', array['INC5', 'INC8'], 'p')$$, 'no se agrupa desde una que no es tuya');
select assert_eq(public.platform_create_recurrence_group('INC6', 'INC8', array['INC6', 'INC7', 'INC8'], 'Nuevo grupo: PDA sin red.'), 'agente.dos', 'crear un grupo da quién tiene la padre');
select assert_eq((select string_agg(parent_id || '>' || child_id, ',' order by child_id) from public.platform_issue_links()), 'INC4>INC5,INC8>INC6,INC8>INC7', 'las demás cuelgan de la padre');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC8'), 'agente.dos', 'la padre sin nadie pasa a quien agrupa');
select assert_eq((select string_agg(tag || ':' || body, '|' order by id) from public.platform_issue_notes('INC6') where tag = 'RECURRENCIA'), 'RECURRENCIA:Recurrente con INC9.|RECURRENCIA:Nuevo grupo: PDA sin red.', 'la nota del grupo queda en la que se trata');
select assert_eq((select count(*) from unnest(array['INC7', 'INC8']) i where exists (select 1 from public.platform_issue_notes(i) n where n.tag = 'RECURRENCIA' and n.body = 'Nuevo grupo: PDA sin red.')), 2::bigint, 'y en todas las demás del grupo');
select t_as(:AD);
select assert_eq(public.platform_claim_next_issue(array['INC10']), 'INC10', 'el admin coge INC10');
select assert_eq(public.platform_claim_next_issue(array['INC11']), 'INC11', 'y INC11');
select t_as(:U2);
select assert_eq(public.platform_claim_next_issue(array['INC12']), 'INC12', 'agente.dos coge INC12');
select assert_eq(public.platform_create_recurrence_group('INC12', 'INC10', array['INC12', 'INC10', 'INC11'], 'Nuevo grupo: etiquetas.'), 'agente.dos', 'en un grupo cuya padre tiene otro, todo pasa a quien lo crea');
select assert_eq((select string_agg(issue_id || ':' || user_name, ',' order by issue_id) from public.platform_issue_claims() where issue_id in ('INC10', 'INC11', 'INC12')), 'INC10:agente.dos,INC11:agente.dos,INC12:agente.dos', 'todas pasan a quien crea el grupo');
select t_as(:U1);
select expect_error('select count(*) from public.platform_issue_backgrounds()', 'sin la vista Issues no se ven los antecedentes');
select t_as(:AD);
select expect_error($$select public.platform_record_background('INC12', 'INC10', array['INC10', 'INC11', 'INC12'], 'a', array['INC20'])$$, 'quien no la tiene no anota antecedentes');
select t_as(:U2);
select expect_error($$select public.platform_record_background('INC12', 'INC10', array['INC10', 'INC11'], 'a', array['INC20'])$$, 'la que se trata está entre las anotadas');
select expect_error($$select public.platform_record_background('INC12', 'INC10', array['INC10', 'INC12'], 'a', array['x; drop'])$$, 'solo números de incidencia');
select public.platform_record_background('INC12', 'INC10', array['INC10', 'INC11', 'INC12'], 'Antecedentes en Remedy: INC20 (Etiquetas).', array['INC20', 'INC20']);
select assert_eq((select string_agg(owner_id || '>' || background_id, ',') from public.platform_issue_backgrounds()), 'INC10>INC20', 'el antecedente queda una vez, en la padre del grupo');
select assert_eq((select count(*) from public.platform_issue_notes('INC11') where tag = 'ANTECEDENTES'), 1::bigint, 'y la nota en todas las del grupo');
select t_as(:AD);
select expect_error($$select public.platform_remove_background('INC12', 'INC10', array['INC10', 'INC11', 'INC12'], 'INC20')$$, 'quien no la tiene no quita antecedentes');
select t_as(:U2);
select expect_error($$select public.platform_remove_background('INC12', 'INC10', array['INC10', 'INC11'], 'INC20')$$, 'la que se trata está en el grupo del que se quita');
select expect_error($$select public.platform_remove_background('INC12', 'INC10', array['INC10', 'INC12'], 'INC21')$$, 'un antecedente que no está en el grupo no se quita');
select public.platform_remove_background('INC12', 'INC10', array['INC10', 'INC11', 'INC12'], 'INC20');
select assert_eq((select count(*) from public.platform_issue_backgrounds()), 0::bigint, 'quitar el antecedente lo saca del grupo');
select assert_eq((select string_agg(tag || ':' || body, '|') from public.platform_issue_notes('INC10') where tag = 'ACT'), 'ACT:Corrección: INC20 ya no es antecedente; se quita la relación.', 'y deja la nota ACT que lo corrige en la padre');
select assert_eq((select count(*) from public.platform_issue_notes('INC12') where tag = 'ACT'), 0::bigint, 'y no en las hijas');
select t_as(:AD);
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC13'], 'r', 'a')$$, 'quien no la tiene no añade al grupo');
select t_as(:U2);
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array[]::text[], 'r', 'a')$$, 'sin ninguna que añadir no se añade');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC13', 'INC13'], 'r', 'a')$$, 'no se añade dos veces la misma');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC10'], 'r', 'a')$$, 'la padre no se añade a su grupo');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC12'], 'r', 'a')$$, 'la que se trata no se añade');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC11'], 'r', 'a')$$, 'una que ya está en una familia no se añade');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['x; drop'], 'r', 'a')$$, 'solo números de incidencia');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', array['INC13'], '  ', 'a')$$, 'sin nota de recurrencia no se añade');
select expect_error($$select public.platform_add_to_group('INC12', 'INC10', (select array_agg('INC' || (100 + g)) from generate_series(1, 51) g), 'r', 'a')$$, 'como mucho 50 de una vez');
select assert_eq(public.platform_add_to_group('INC12', 'INC10', array['INC13', 'INC14'], 'Recurrente con INC10.', 'Sin antecedentes.'), 'agente.dos', 'añadir al grupo da quién tiene la padre');
select assert_eq((select string_agg(parent_id || '>' || child_id, ',' order by child_id) from public.platform_issue_links() where parent_id = 'INC10'), 'INC10>INC11,INC10>INC12,INC10>INC13,INC10>INC14', 'las añadidas cuelgan de la padre del grupo');
select assert_eq((select string_agg(issue_id || ':' || user_name, ',' order by issue_id) from public.platform_issue_claims() where issue_id in ('INC13', 'INC14')), 'INC13:agente.dos,INC14:agente.dos', 'y pasan a quien tiene la padre');
select assert_eq((select string_agg(coalesce(tag, kind) || ':' || body, '|' order by id) from public.platform_issue_notes('INC14')), 'RECURRENCIA:Recurrente con INC10.|ANTECEDENTES:Sin antecedentes.|transfer:Recurrencia: pasa con su padre INC10.', 'cada una con sus notas del método y el motivo del traspaso');
select t_as(:AD);
select assert_eq((select count(*) from public.platform_issue_links()), 7::bigint, 'todo Issues ve las relaciones');
select expect_error($$select public.platform_unlink_issues('INC6', 'INC6')$$, 'quien no la tiene no quita la relación');
select t_as(:U2);
select expect_error($$select public.platform_unlink_issues('INC6', 'INC5')$$, 'solo se quita una relación de la issue que tratas');
select public.platform_unlink_issues('INC8', 'INC6');
select assert_eq((select string_agg(tag || ':' || body, '|' order by id) from public.platform_issue_notes('INC6') where tag = 'ACT'), 'ACT:Corrección: ya no es hija de INC8; se quita la relación de recurrencia.', 'quitar la relación deja en la hija la nota ACT que lo corrige');
select assert_eq((select string_agg(tag || ':' || body, '|' order by id) from public.platform_issue_notes('INC8') where tag = 'ACT'), 'ACT:Corrección: INC6 ya no es su hija; se quita la relación de recurrencia.', 'y en la padre la suya');
select expect_error($$select public.platform_unlink_issues('INC8', 'INC6')$$, 'una relación que ya no existe no se quita');
select public.platform_unlink_issues('INC8', 'INC7');
select public.platform_unlink_issues('INC10', 'INC11');
select public.platform_unlink_issues('INC10', 'INC12');
select public.platform_unlink_issues('INC10', 'INC13');
select public.platform_unlink_issues('INC10', 'INC14');
select expect_error($$select public.platform_cut_remedy_link('INC8', 'INC30', 'INC31')$$, 'solo se anula una relación de Remedy de la issue que tratas');
select expect_error($$select public.platform_cut_remedy_link('INC8', 'INC8', 'INC8')$$, 'una issue no es hija de sí misma');
select public.platform_cut_remedy_link('INC8', 'INC8', 'INC30');
select assert_eq((select string_agg(parent_id || '>' || child_id, ',') from public.platform_issue_links() where cut), 'INC8>INC30', 'la relación de Remedy queda anulada en SIA');
select expect_error($$select public.platform_cut_remedy_link('INC8', 'INC8', 'INC30')$$, 'una relación ya anulada no se anula otra vez');
select assert_eq((select string_agg(tag || ':' || body, '|') from public.platform_issue_notes('INC30') where tag = 'ACT'), 'ACT:Corrección: ya no es hija de INC8; se quita la relación de recurrencia.', 'anularla deja en la hija la nota ACT que lo corrige');
select assert_eq((select count(*) from public.platform_issue_notes('INC8') where tag = 'ACT' and body like '%INC30%'), 1::bigint, 'y en la padre la suya');
select t_as(:AD);
select public.platform_unlink_issues('INC4', 'INC5');
select assert_eq((select count(*) from public.platform_issue_links() where not cut), 0::bigint, 'sin relaciones');
select public.platform_release_issue(i) from unnest(array['INC4', 'INC5']) i;
select t_as(:U2);
select public.platform_release_issue(i) from unnest(array['INC6', 'INC7', 'INC8', 'INC9', 'INC10', 'INC11', 'INC12', 'INC13', 'INC14']) i;
select assert_eq((select count(*) from public.platform_issue_claims()), 0::bigint, 'todo vuelve a la cola');

-- ── 6a⁴. backlog: asignar y las reglas de priorización ──
-- Todo está libre tras 6a². Backlog lo tiene el admin (todas las vistas), que coge INC1 para las pruebas.
select t_as(:AD);
select assert_eq(public.platform_claim_next_issue(array['INC1']), 'INC1', 'el admin coge INC1');
select t_as(:U2);
select expect_error($$select public.platform_assign_issue('INC3', '00000000-0000-0000-0000-0000000000a1')$$, 'sin la vista Backlog no se asigna');
select expect_error($$select public.platform_save_rule(null, 'Urgencias', array['severity'])$$, 'ni se crean reglas');
select assert_eq((select string_agg(name || ':' || builtin, ',') from public.platform_list_rules()), 'Regla básica:true', 'pero sí se ven: la básica, de serie');
select t_as(:AD);
select expect_error($$select public.platform_assign_issue('INC3', '00000000-0000-0000-0000-0000000000a2')$$, 'solo a alguien con la vista Issues');
select expect_error($$select public.platform_assign_issue('INC1', '00000000-0000-0000-0000-0000000000a3')$$, 'una que ya tiene alguien, no');
-- el origen: solo a quien tiene ese conocimiento (un proyecto con su nombre)
select expect_error($$select public.platform_assign_issue('INC3', '00000000-0000-0000-0000-0000000000a3', 'SGA')$$, 'sin el conocimiento de SGA no se le asigna');
reset role;
insert into platform.knowledge_grants (user_id, base_id, group_name, group_token) select :U2, b.id, 'SGA', 'tok-sga-de-prueba-1' from platform.knowledge_bases b limit 1;
set role authenticated;
select t_as(:AD);
select assert_eq((select groups from public.platform_issue_teammates() where id = :U2), array['SGA'], 'el equipo lleva los proyectos de cada uno');
-- traspasar también exige el conocimiento del origen; sin origen (fuera de la foto), no se comprueba
select expect_error($$select public.platform_transfer_issue('INC1', '00000000-0000-0000-0000-0000000000a3', 'Es de SISU.', 'SISU')$$, 'sin el conocimiento de SISU no se le traspasa');
select public.platform_transfer_issue('INC1', :U2, 'Es de SGA: tuya.', ' sga ');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC1'), 'agente.dos', 'con el conocimiento del origen, sí');
select t_as(:U2);
select assert_eq((public.platform_whoami() -> 'groups'), '["SGA"]'::jsonb, 'quién soy lleva mis proyectos (los orígenes que puedo llevar)');
select public.platform_transfer_issue('INC1', :AD, 'Vuelve al admin.');
select t_as(:AD);
select public.platform_assign_issue('INC3', :U2, 'sga');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC3'), 'agente.dos', 'asignada: ya es suya');
select assert_eq((select string_agg(action || ':' || coalesce(actor_name, '-') || ':' || coalesce(from_name, '-') || ':' || coalesce(to_name, '-'), ',') from public.platform_issue_events('INC3')), 'assigned:Admin:-:agente.dos', 'en el histórico, quién la asignó y a quién');
select t_as(:U2);
select assert_eq((select action from public.platform_my_issue_events(now() - interval '1 day') where issue_id = 'INC3'), 'received', 'para quien la recibe cuenta como recibida');
select assert_eq((select count(*) from public.platform_my_transfers() where issue_id = 'INC3'), 0::bigint, 'y no es un traspaso');
select t_as(:AD);
-- quedarse con una issue que tiene otra persona (un compañero de vacaciones): pasa a la mesa de quien se la queda
select t_as(:U1);
select expect_error($$select public.platform_take_issue('INC3')$$, 'sin la vista Issues no se la queda');
select t_as(:U2);
select expect_error($$select public.platform_take_issue('INC3')$$, 'la propia no: ya es suya');
select t_as(:AD);
select public.platform_take_issue('INC3');
select assert_eq((select user_name from public.platform_issue_claims() where issue_id = 'INC3'), 'Admin', 'quedársela: ahora es suya');
select assert_eq((select string_agg(action || ':' || coalesce(actor_name, '-') || ':' || coalesce(from_name, '-') || ':' || coalesce(to_name, '-'), ',' order by happened_at, id) from public.platform_issue_events('INC3')),
  'assigned:Admin:-:agente.dos,taken:Admin:agente.dos:Admin', 'en el histórico, de quién la tomó');
select assert_eq((select action from public.platform_my_issue_events(now() - interval '1 day') where issue_id = 'INC3'), 'received', 'para quien se la queda cuenta como recibida');
select assert_eq((select count(*) from public.platform_my_transfers() where issue_id = 'INC3'), 0::bigint, 'y no es un traspaso');
select t_as(:U2);
select assert_eq((select string_agg(action, ',' order by happened_at) from public.platform_my_issue_events(now() - interval '1 day') where issue_id = 'INC3'), 'received,handed', 'para quien la tenía deja de ser suya');
select expect_error($$select public.platform_take_issue('INC3', 'SISU')$$, 'sin el conocimiento de su origen, no');
-- una que nadie tiene en SIA (solo su responsable en Remedy), también
select public.platform_take_issue('INC4', 'SGA');
select assert_eq((select string_agg(action || ':' || coalesce(from_name, '-') || ':' || coalesce(to_name, '-'), ',') from public.platform_issue_events('INC4')), 'taken:-:agente.dos', 'sin nadie que la tuviera');
select public.platform_release_issue('INC4');
select t_as(:AD);
select expect_error($$select public.platform_save_rule(null, 'Urgencias', array[]::text[])$$, 'una regla necesita criterios');
select expect_error($$select public.platform_save_rule(null, 'Urgencias', array['nope'])$$, 'del catálogo');
select expect_error($$select public.platform_save_rule(null, 'Urgencias', array['age', 'age'])$$, 'sin repetir');
select expect_error($$select public.platform_save_rule(null, 'Regla básica', array['age'])$$, 'ni con el nombre de otra');
\set RURG '(select id from public.platform_list_rules() where name = ''Urgencias'')'
select assert_eq(public.platform_save_rule(null, '  Urgencias  ', array['severity', 'age']) is not null, true, 'crear devuelve el id');
select assert_eq((select string_agg(name || ':' || array_to_string(criteria, '+'), ',' order by builtin desc, name) from public.platform_list_rules()), 'Regla básica:recent+prio+month+severity+age,Urgencias:severity+age', 'la básica primero y las del equipo detrás, con sus criterios');
select assert_eq(public.platform_save_rule(:RURG, 'Urgencias SISU', array['sisu', 'severity', 'age']), :RURG, 'cambiarla devuelve el mismo id');
select assert_eq((select array_to_string(criteria, '+') from public.platform_list_rules() where name = 'Urgencias SISU'), 'sisu+severity+age', 'y el orden de los criterios se respeta');
-- la regla de cada rol y de cada persona: el rol la pone, cambiársela a alguien lo deja personalizado
\set RURG '(select id from public.platform_list_rules() where name = ''Urgencias SISU'')'
select assert_eq(:RURG is not null, true, 'la regla de las pruebas existe (con su nombre nuevo)');
\set RBASIC '(select id from public.platform_list_rules() where builtin)'
select expect_error($$select public.platform_save_role(null, 'Turno', array['links'], '00000000-0000-0000-0000-00000000dead')$$, 'un rol con una regla que no existe, no');
select public.platform_save_role(null, 'Turno', array['links'], :RURG);
select assert_eq((select rule_id from public.platform_list_roles() where name = 'Turno'), :RURG, 'el rol guarda su regla');
select public.platform_update_user(:U1, null, (select id from public.platform_list_roles() where name = 'Turno'));
select assert_eq((select rule_id from public.platform_list_users() where id = :U1), :RURG, 'asignar el rol pone su regla');
select assert_eq((select (details ->> 'rule')::uuid from public.platform_list_audit() where action = 'user.update' order by happened_at desc limit 1), :RURG, 'y la auditoría apunta la regla que se aplicó');
select assert_eq((public.platform_whoami() ->> 'rule') is null, true, 'el admin, sin regla propia: la básica');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a2', null, null, null, null, '00000000-0000-0000-0000-00000000dead')$$, 'una regla que no existe, no');
select expect_error($$select public.platform_update_user('00000000-0000-0000-0000-0000000000a1', null, null, null, null, (select id from public.platform_list_rules() where builtin))$$, 'nadie cambia su propia regla');
select public.platform_update_user(:U1, null, null, null, null, :RBASIC);
select assert_eq((select coalesce(role_name, 'personalizado') || ':' || array_to_string(views, ',') from public.platform_list_users() where id = :U1), 'personalizado:links', 'una regla suelta: personalizado, con sus vistas');
select assert_eq((select rule_id from public.platform_list_users() where id = :U1), :RBASIC, 'y con esa regla');
select public.platform_update_user(:U2, null, (select id from public.platform_list_roles() where name = 'Turno'));
select public.platform_save_role((select id from public.platform_list_roles() where name = 'Turno'), 'Turno', array['links'], null);
select assert_eq((select rule_id from public.platform_list_users() where id = :U2) is null, true, 'cambiar la regla del rol cambia a quien lo tiene (null: la básica)');
select assert_eq((select rule_id from public.platform_list_users() where id = :U1), :RBASIC, 'y no al personalizado');
select public.platform_save_role((select id from public.platform_list_roles() where name = 'Turno'), 'Turno', array['links'], :RURG);
select expect_error($$select public.platform_delete_rule((select id from public.platform_list_rules() where builtin))$$, 'la básica no se borra');
select public.platform_delete_rule((select id from public.platform_list_rules() where name = 'Urgencias SISU'));
select assert_eq((select count(*) from public.platform_list_rules()), 1::bigint, 'borrada: queda la básica');
select assert_eq((select rule_id from public.platform_list_roles() where name = 'Turno') is null, true, 'borrar la regla: el rol pasa a la básica');
select assert_eq((select rule_id from public.platform_list_users() where id = :U2) is null, true, 'y quien la tenía, también');
select public.platform_delete_role((select id from public.platform_list_roles() where name = 'Turno'));
select public.platform_update_user(:U1, null, :RAGENT);
select public.platform_update_user(:U2, null, :RAGENT);
select expect_error($$select public.platform_delete_rule('00000000-0000-0000-0000-00000000dead')$$, 'una que no existe, error');

-- ── 6b. cambiar de base y desactivar ──
reset role;
select assert_eq((select count(*) from platform.audit_log where (action like 'issue.%' or action like 'note.%') and happened_at > now() - interval '1 day'), 0::bigint, 'los movimientos de issues y las notas no pasan por la auditoría: viven en issue_events e issue_notes');
select platform.set_knowledge_base('Logística', 'https://abcdefghijklmnopqrsu.supabase.co', 'sb_publishable_abcdefghijklmnopqrstuvwxyz', 'pk-admin-logistica-1');
select assert_eq((select string_agg(name, ',') from platform.knowledge_bases), 'Logística', 'otra URL: otra base');
select assert_eq((select count(*) from vault.secrets where name like 'sia-base-%'), 1::bigint, 'la clave de la anterior sale de Vault');
select assert_eq((select count(*) from vault.secrets where name like 'sia-person-%'), 0::bigint, 'y las de las personas en ella');
insert into auth.sessions (user_id) values ('00000000-0000-0000-0000-0000000000a2');
set role authenticated;
select t_as(:U1);
select assert_eq((select count(*) from public.platform_my_knowledge() where group_token is not null), 0::bigint, 'lo asignado de la anterior se fue con ella');
select t_as(:AD);
select public.platform_update_user(:U1, null, null, false);
reset role;
select assert_eq((select count(*) from auth.sessions where user_id = '00000000-0000-0000-0000-0000000000a2'), 0::bigint, 'desactivar cierra sus sesiones');
set role authenticated;
select t_as(:U1);
select expect_error('select public.platform_whoami()', 'un usuario desactivado no entra');

-- ── 7. auditoría ──
select t_as(:AD);
select assert_eq((select count(*) > 0 from public.platform_list_audit()), true, 'el admin ve la auditoría');
select assert_eq((select count(*) from public.platform_list_audit(500) where details::text like '%secreto%' or details::text like '%pk-admin%'), 0::bigint, 'la auditoría no guarda tokens ni claves');
reset role;
select expect_error('update platform.audit_log set action = ''x''', 'la auditoría no se edita');
select expect_error('delete from platform.audit_log', 'ni se borra');

-- ── 8. privilegios: ninguna función de la API para anon ──
select assert_eq((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname like 'platform\_%' and has_function_privilege('anon', p.oid, 'execute')), 0::bigint, 'anon no ejecuta ninguna platform_*');
select assert_eq((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname like 'platform\_%' and not p.prosecdef), 0::bigint, 'todas son SECURITY DEFINER');
select assert_eq((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where (n.nspname = 'platform' or (n.nspname = 'public' and p.proname like 'platform\_%'))
    and not coalesce('search_path=""' = any (p.proconfig), false)), 0::bigint, 'todas fijan search_path vacío');

\echo 'acceso: todo ok'
