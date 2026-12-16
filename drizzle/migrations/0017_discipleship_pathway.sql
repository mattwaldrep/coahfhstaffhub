CREATE OR REPLACE FUNCTION public.can_access_pathway(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('core', 'meeting', 'extended', 'elder')
  );
$$;
REVOKE EXECUTE ON FUNCTION public.can_access_pathway(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.can_access_pathway(uuid) TO authenticated, service_role;

CREATE TABLE public.pathway_people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 120),
  congregation text CHECK (congregation IS NULL OR char_length(congregation) <= 80),
  stage text NOT NULL DEFAULT 'discover' CHECK (stage IN ('discover', 'disciple', 'deepen', 'develop', 'deploy')),
  track text NOT NULL DEFAULT 'macro' CHECK (track IN ('macro', 'micro')),
  stage_since date NOT NULL DEFAULT CURRENT_DATE,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pathway_people_deploy_macro_only CHECK (stage <> 'deploy' OR track = 'macro')
);
CREATE INDEX pathway_people_stage_idx ON public.pathway_people (stage, track, full_name);

CREATE TABLE public.pathway_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES public.pathway_people(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('note', 'prayer', 'milestone', 'move')),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 5000),
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  from_stage text,
  from_track text,
  to_stage text,
  to_track text,
  author_id uuid,
  author_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pathway_entries_person_idx ON public.pathway_entries (person_id, entry_date DESC, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pathway_people, public.pathway_entries TO authenticated;
GRANT ALL ON public.pathway_people, public.pathway_entries TO service_role;

ALTER TABLE public.pathway_people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pathway_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff and elders read pathway people" ON public.pathway_people
  FOR SELECT TO authenticated
  USING ((select public.can_access_pathway((select auth.uid()))));
CREATE POLICY "Staff and elders add pathway people" ON public.pathway_people
  FOR INSERT TO authenticated
  WITH CHECK ((select public.can_access_pathway((select auth.uid()))));
CREATE POLICY "Staff and elders update pathway people" ON public.pathway_people
  FOR UPDATE TO authenticated
  USING ((select public.can_access_pathway((select auth.uid()))))
  WITH CHECK ((select public.can_access_pathway((select auth.uid()))));
CREATE POLICY "Staff and elders remove pathway people" ON public.pathway_people
  FOR DELETE TO authenticated
  USING ((select public.can_access_pathway((select auth.uid()))));

CREATE POLICY "Staff and elders read pathway entries" ON public.pathway_entries
  FOR SELECT TO authenticated
  USING ((select public.can_access_pathway((select auth.uid()))));
CREATE POLICY "Staff and elders add pathway entries" ON public.pathway_entries
  FOR INSERT TO authenticated
  WITH CHECK ((select public.can_access_pathway((select auth.uid()))) AND author_id = (select auth.uid()));
CREATE POLICY "Authors and core remove pathway entries" ON public.pathway_entries
  FOR DELETE TO authenticated
  USING (
    (select public.can_access_pathway((select auth.uid())))
    AND (author_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'core')))
  );

CREATE TRIGGER pathway_people_set_updated_at
  BEFORE UPDATE ON public.pathway_people
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();