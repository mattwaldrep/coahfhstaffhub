CREATE TABLE public.cash_giving_intakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sunday_date date NOT NULL,
  attestation_id text UNIQUE,
  submitted_by text,
  submitted_at timestamptz,
  amount_cents integer CHECK (amount_cents IS NULL OR amount_cents >= 0),
  amount_edited boolean NOT NULL DEFAULT false,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cash_giving_intakes_sunday_idx ON public.cash_giving_intakes (sunday_date DESC);

CREATE TABLE public.cash_deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deposit_date date NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  receipt_path text NOT NULL,
  notes text,
  submitted_by uuid NOT NULL,
  submitter_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cash_deposits_date_idx ON public.cash_deposits (deposit_date DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cash_giving_intakes TO authenticated;
GRANT ALL ON public.cash_giving_intakes TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cash_deposits TO authenticated;
GRANT ALL ON public.cash_deposits TO service_role;

ALTER TABLE public.cash_giving_intakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_deposits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Meeting staff read cash intakes" ON public.cash_giving_intakes FOR SELECT TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff add cash intakes" ON public.cash_giving_intakes FOR INSERT TO authenticated
  WITH CHECK ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff edit cash intakes" ON public.cash_giving_intakes FOR UPDATE TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])))
  WITH CHECK ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff delete cash intakes" ON public.cash_giving_intakes FOR DELETE TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));

CREATE POLICY "Meeting staff read cash deposits" ON public.cash_deposits FOR SELECT TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff add cash deposits" ON public.cash_deposits FOR INSERT TO authenticated
  WITH CHECK (submitted_by = (select auth.uid()) AND (select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff delete cash deposits" ON public.cash_deposits FOR DELETE TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));

CREATE TRIGGER cash_giving_intakes_set_updated_at BEFORE UPDATE ON public.cash_giving_intakes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Meeting staff read deposit receipts" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'cash-deposit-receipts' AND (select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff upload deposit receipts" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'cash-deposit-receipts' AND (select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));
CREATE POLICY "Meeting staff delete deposit receipts" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'cash-deposit-receipts' AND (select public.has_any_role((select auth.uid()), ARRAY['core','meeting']::public.app_role[])));