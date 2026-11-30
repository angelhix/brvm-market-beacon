CREATE TABLE public.portfolio_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at TIMESTAMPTZ,
  accepted_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.portfolio_invitations TO authenticated;
GRANT ALL ON public.portfolio_invitations TO service_role;
ALTER TABLE public.portfolio_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners select portfolio invitations" ON public.portfolio_invitations
FOR SELECT TO authenticated USING (public.is_portfolio_owner(portfolio_id));

CREATE OR REPLACE FUNCTION public.create_portfolio_invitation(_portfolio_id UUID)
RETURNS public.portfolio_invitations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation public.portfolio_invitations;
BEGIN
  IF NOT public.is_portfolio_owner(_portfolio_id) THEN
    RAISE EXCEPTION 'Seul le créateur peut générer un lien d''invitation';
  END IF;
  INSERT INTO public.portfolio_invitations (portfolio_id, invited_by)
  VALUES (_portfolio_id, auth.uid()) RETURNING * INTO v_invitation;
  RETURN v_invitation;
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_portfolio_invitation(_token UUID)
RETURNS public.portfolio_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation public.portfolio_invitations;
  v_member public.portfolio_members;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  SELECT * INTO v_invitation FROM public.portfolio_invitations
  WHERE token = _token AND accepted_at IS NULL AND expires_at > now() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ce lien est invalide, expiré ou déjà utilisé'; END IF;
  INSERT INTO public.portfolio_members (portfolio_id, user_id, email, role)
  VALUES (v_invitation.portfolio_id, auth.uid(), coalesce(auth.jwt() ->> 'email', ''), 'manager')
  ON CONFLICT (portfolio_id, user_id) DO NOTHING;
  SELECT * INTO v_member FROM public.portfolio_members
  WHERE portfolio_id = v_invitation.portfolio_id AND user_id = auth.uid();
  UPDATE public.portfolio_invitations SET accepted_at = now(), accepted_by = auth.uid()
  WHERE id = v_invitation.id;
  RETURN v_member;
END;
$$;

REVOKE ALL ON FUNCTION public.create_portfolio_invitation(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_portfolio_invitation(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_portfolio_invitation(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.accept_portfolio_invitation(UUID) TO authenticated, service_role;
COMMENT ON FUNCTION public.add_portfolio_member(UUID, TEXT) IS 'DEPRECATED: replaced by single-use portfolio invitation links.';
