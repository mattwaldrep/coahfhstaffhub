ALTER TABLE public.pathway_people ADD COLUMN pco_person_id text;
CREATE UNIQUE INDEX pathway_people_pco_person_id_key ON public.pathway_people (pco_person_id);