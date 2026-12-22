/** Isolated PostgreSQL regression checks; never connects to hosted data.
 * Run with PGLITE_MODULE pointing to an installed @electric-sql/pglite module.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
try {
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS
      $$ SELECT current_user::text $$;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS
      $$ SELECT NULL::uuid $$;
    GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
    CREATE TYPE public.app_role AS ENUM ('admin', 'staff', 'user');
    CREATE FUNCTION public.has_role(uuid, public.app_role) RETURNS boolean LANGUAGE sql AS
      $$ SELECT coalesce(current_setting('test.is_admin', true), '') = 'true' $$;
    CREATE TABLE public.ip_blacklist(ip_address text PRIMARY KEY, expires_at timestamptz);
    CREATE FUNCTION public.ban_honeypot_attacker(text) RETURNS void
      LANGUAGE sql SECURITY DEFINER AS
      $$ INSERT INTO public.ip_blacklist VALUES ($1, now() + interval '30 days')
         ON CONFLICT (ip_address) DO UPDATE SET expires_at = excluded.expires_at $$;
    GRANT EXECUTE ON FUNCTION public.ban_honeypot_attacker(text) TO authenticated;
    CREATE TABLE public.orders(id int, amount int);
    CREATE TABLE public.appointments(id int, status text DEFAULT 'pending');
    GRANT ALL ON public.orders, public.appointments TO anon, authenticated, service_role;
  `);
  await db.exec(await readFile(new URL('../docs/critical-security-remediation.sql', import.meta.url), 'utf8'));
  const deny = async (sql) => {
    await assert.rejects(db.exec(sql), error => error.code === '42501');
  };
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`SET ROLE ${role}`);
    await deny("SELECT public.ban_honeypot_attacker('192.0.2.1')");
    await deny('INSERT INTO public.orders VALUES (1, 1)');
    await deny('UPDATE public.orders SET amount = 1');
    await db.exec("INSERT INTO public.appointments VALUES (1, 'pending')");
    await deny("INSERT INTO public.appointments VALUES (2, 'confirmed')");
    await deny("UPDATE public.appointments SET status = 'confirmed'");
    await db.exec('RESET ROLE');
  }
  await db.exec(`SET ROLE service_role;
    SELECT public.ban_honeypot_attacker('192.0.2.1');
    SELECT public.ban_honeypot_attacker('192.0.2.1');
    INSERT INTO public.orders VALUES (1, 30050);
    UPDATE public.orders SET amount = 30050;
    INSERT INTO public.appointments VALUES (3, 'confirmed');
    RESET ROLE; SET test.is_admin = 'true'; SET ROLE authenticated;
    UPDATE public.appointments SET status = 'confirmed' WHERE id = 1;
    RESET ROLE;`);
  const { rows } = await db.query('SELECT count(*)::int AS count FROM public.ip_blacklist');
  assert.equal(rows[0].count, 1);
  console.log('SQL isolado: bloqueios e prolongamentos negados ao público; preços protegidos; marcações pending permitidas; aprovação administrativa e automação preservadas.');
} finally {
  await db.close();
}