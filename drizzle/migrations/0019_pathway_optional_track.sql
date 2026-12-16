ALTER TABLE public.pathway_people ADD COLUMN placement_track text;
UPDATE public.pathway_people SET placement_track = track;
ALTER TABLE public.pathway_people ADD CONSTRAINT pathway_people_placement_track_check CHECK (placement_track IS NULL OR placement_track IN ('macro', 'micro'));
ALTER TABLE public.pathway_people ADD CONSTRAINT pathway_people_deploy_placement_check CHECK (stage <> 'deploy' OR placement_track IS NULL OR placement_track = 'macro');
COMMENT ON COLUMN public.pathway_people.track IS 'DEPRECATED: replaced by nullable placement_track; retained for older app compatibility.';