-- PENDING: apply only through the Lovable migration tool after Cloud resumes.
-- No application data is removed; guest checkout continues via create-order.

REVOKE EXECUTE ON FUNCTION public.ban_honeypot_attacker(text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ban_honeypot_attacker(text) TO service_role;

-- Public/owner read access is unchanged. Only trusted server code creates
-- orders or changes their amounts, carts, tokens and payment states.
REVOKE INSERT, UPDATE ON TABLE public.orders FROM PUBLIC, anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.orders TO service_role;

-- Preserve the public appointment form, but never let a visitor approve it.
CREATE OR REPLACE FUNCTION public.guard_appointment_approval()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'As marcações públicas devem aguardar aprovação'
        USING ERRCODE = '42501';
    END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    IF auth.role() IS DISTINCT FROM 'authenticated' THEN
      RAISE EXCEPTION 'A aprovação exige autorização' USING ERRCODE = '42501';
    END IF;
    IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
      RAISE EXCEPTION 'A aprovação exige autorização administrativa'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_appointment_approval() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_appointment_approval
BEFORE INSERT OR UPDATE ON public.appointments
FOR EACH ROW EXECUTE FUNCTION public.guard_appointment_approval();