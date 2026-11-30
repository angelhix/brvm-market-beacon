CREATE TABLE public.portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.portfolios TO authenticated;
GRANT ALL ON public.portfolios TO service_role;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.portfolio_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'manager' CHECK (role IN ('owner', 'manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, user_id)
);
GRANT SELECT ON public.portfolio_members TO authenticated;
GRANT ALL ON public.portfolio_members TO service_role;
ALTER TABLE public.portfolio_members ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.purchase_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
  proposed_by UUID NOT NULL,
  symbol TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  quantity NUMERIC NOT NULL CHECK (quantity > 0),
  purchase_price NUMERIC NOT NULL CHECK (purchase_price > 0),
  target_price NUMERIC NOT NULL CHECK (target_price > 0),
  fees NUMERIC NOT NULL DEFAULT 0 CHECK (fees >= 0),
  trade_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'executed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  executed_at TIMESTAMPTZ
);
GRANT SELECT ON public.purchase_proposals TO authenticated;
GRANT ALL ON public.purchase_proposals TO service_role;
ALTER TABLE public.purchase_proposals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.proposal_approvals (
  proposal_id UUID NOT NULL REFERENCES public.purchase_proposals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, user_id)
);
GRANT SELECT ON public.proposal_approvals TO authenticated;
GRANT ALL ON public.proposal_approvals TO service_role;
ALTER TABLE public.proposal_approvals ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.transactions ADD COLUMN portfolio_id UUID REFERENCES public.portfolios(id) ON DELETE CASCADE;
ALTER TABLE public.transactions ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE public.transactions ADD COLUMN target_price NUMERIC NOT NULL DEFAULT 0 CHECK (target_price >= 0);

CREATE OR REPLACE FUNCTION public.is_portfolio_member(_portfolio_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.portfolio_members
    WHERE portfolio_id = _portfolio_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_portfolio_owner(_portfolio_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.portfolio_members
    WHERE portfolio_id = _portfolio_id AND user_id = auth.uid() AND role = 'owner'
  );
$$;

CREATE POLICY "members select portfolios" ON public.portfolios
FOR SELECT TO authenticated USING (public.is_portfolio_member(id));

CREATE POLICY "members select portfolio members" ON public.portfolio_members
FOR SELECT TO authenticated USING (public.is_portfolio_member(portfolio_id));

CREATE POLICY "members select purchase proposals" ON public.purchase_proposals
FOR SELECT TO authenticated USING (public.is_portfolio_member(portfolio_id));

CREATE POLICY "members select proposal approvals" ON public.proposal_approvals
FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.purchase_proposals p
    WHERE p.id = proposal_id AND public.is_portfolio_member(p.portfolio_id)
  )
);

CREATE POLICY "members select portfolio transactions" ON public.transactions
FOR SELECT TO authenticated USING (
  portfolio_id IS NOT NULL AND public.is_portfolio_member(portfolio_id)
);

CREATE OR REPLACE FUNCTION public.create_portfolio(_name TEXT)
RETURNS public.portfolios
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_portfolio public.portfolios;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
  IF char_length(trim(_name)) < 1 OR char_length(trim(_name)) > 80 THEN
    RAISE EXCEPTION 'Le nom doit contenir entre 1 et 80 caractères';
  END IF;
  INSERT INTO public.portfolios (name, created_by)
  VALUES (trim(_name), auth.uid()) RETURNING * INTO v_portfolio;
  INSERT INTO public.portfolio_members (portfolio_id, user_id, email, role)
  VALUES (v_portfolio.id, auth.uid(), coalesce(auth.jwt() ->> 'email', ''), 'owner');
  RETURN v_portfolio;
END;
$$;

CREATE OR REPLACE FUNCTION public.add_portfolio_member(_portfolio_id UUID, _email TEXT)
RETURNS public.portfolio_members
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_member public.portfolio_members;
BEGIN
  IF NOT public.is_portfolio_owner(_portfolio_id) THEN
    RAISE EXCEPTION 'Seul le créateur peut inviter des gestionnaires';
  END IF;
  SELECT u.id, u.email INTO v_user_id, v_user_email
  FROM auth.users u WHERE lower(u.email) = lower(trim(_email)) LIMIT 1;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Cette personne doit d''abord créer un compte avec cet e-mail';
  END IF;
  INSERT INTO public.portfolio_members (portfolio_id, user_id, email, role)
  VALUES (_portfolio_id, v_user_id, coalesce(v_user_email, trim(_email)), 'manager')
  RETURNING * INTO v_member;
  RETURN v_member;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_purchase_proposal(
  _portfolio_id UUID,
  _symbol TEXT,
  _description TEXT,
  _quantity NUMERIC,
  _purchase_price NUMERIC,
  _target_price NUMERIC,
  _fees NUMERIC,
  _trade_date DATE
)
RETURNS public.purchase_proposals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal public.purchase_proposals;
  v_required INTEGER;
BEGIN
  IF NOT public.is_portfolio_member(_portfolio_id) THEN
    RAISE EXCEPTION 'Vous ne gérez pas ce portefeuille';
  END IF;
  IF _quantity <= 0 OR _purchase_price <= 0 OR _target_price <= 0 OR _fees < 0 THEN
    RAISE EXCEPTION 'Quantité, prix et frais invalides';
  END IF;
  INSERT INTO public.purchase_proposals (
    portfolio_id, proposed_by, symbol, description, quantity,
    purchase_price, target_price, fees, trade_date
  ) VALUES (
    _portfolio_id, auth.uid(), upper(trim(_symbol)), coalesce(_description, ''),
    _quantity, _purchase_price, _target_price, _fees, _trade_date
  ) RETURNING * INTO v_proposal;
  INSERT INTO public.proposal_approvals (proposal_id, user_id)
  VALUES (v_proposal.id, auth.uid());
  SELECT count(*) INTO v_required FROM public.portfolio_members WHERE portfolio_id = _portfolio_id;
  IF v_required = 1 THEN
    INSERT INTO public.transactions (
      user_id, portfolio_id, kind, symbol, quantity, price, target_price,
      fees, amount, trade_date, description
    ) VALUES (
      v_proposal.proposed_by, v_proposal.portfolio_id, 'achat', v_proposal.symbol,
      v_proposal.quantity, v_proposal.purchase_price, v_proposal.target_price,
      v_proposal.fees, 0, v_proposal.trade_date, v_proposal.description
    );
    UPDATE public.purchase_proposals SET status = 'executed', executed_at = now()
    WHERE id = v_proposal.id RETURNING * INTO v_proposal;
  END IF;
  RETURN v_proposal;
END;
$$;

CREATE OR REPLACE FUNCTION public.approve_purchase_proposal(_proposal_id UUID)
RETURNS public.purchase_proposals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal public.purchase_proposals;
  v_required INTEGER;
  v_approved INTEGER;
BEGIN
  SELECT * INTO v_proposal FROM public.purchase_proposals WHERE id = _proposal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Proposition introuvable'; END IF;
  IF NOT public.is_portfolio_member(v_proposal.portfolio_id) THEN
    RAISE EXCEPTION 'Vous ne gérez pas ce portefeuille';
  END IF;
  IF v_proposal.status <> 'pending' THEN RETURN v_proposal; END IF;
  INSERT INTO public.proposal_approvals (proposal_id, user_id)
  VALUES (_proposal_id, auth.uid()) ON CONFLICT DO NOTHING;
  SELECT count(*) INTO v_required FROM public.portfolio_members WHERE portfolio_id = v_proposal.portfolio_id;
  SELECT count(*) INTO v_approved FROM public.proposal_approvals WHERE proposal_id = _proposal_id;
  IF v_approved = v_required THEN
    INSERT INTO public.transactions (
      user_id, portfolio_id, kind, symbol, quantity, price, target_price,
      fees, amount, trade_date, description
    ) VALUES (
      v_proposal.proposed_by, v_proposal.portfolio_id, 'achat', v_proposal.symbol,
      v_proposal.quantity, v_proposal.purchase_price, v_proposal.target_price,
      v_proposal.fees, 0, v_proposal.trade_date, v_proposal.description
    );
    UPDATE public.purchase_proposals SET status = 'executed', executed_at = now()
    WHERE id = v_proposal.id RETURNING * INTO v_proposal;
  END IF;
  RETURN v_proposal;
END;
$$;

REVOKE ALL ON FUNCTION public.is_portfolio_member(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_portfolio_owner(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_portfolio(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.add_portfolio_member(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_purchase_proposal(UUID, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, NUMERIC, DATE) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.approve_purchase_proposal(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_portfolio_member(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_portfolio_owner(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_portfolio(TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.add_portfolio_member(UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_purchase_proposal(UUID, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, NUMERIC, DATE) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.approve_purchase_proposal(UUID) TO authenticated, service_role;

INSERT INTO public.portfolios (name, created_by)
SELECT 'Portefeuille principal', u.user_id
FROM (SELECT DISTINCT user_id FROM public.transactions) u;

INSERT INTO public.portfolio_members (portfolio_id, user_id, email, role)
SELECT p.id, p.created_by, coalesce(u.email, ''), 'owner'
FROM public.portfolios p
LEFT JOIN auth.users u ON u.id = p.created_by;

UPDATE public.transactions t
SET portfolio_id = p.id
FROM public.portfolios p
WHERE t.portfolio_id IS NULL AND p.created_by = t.user_id;

DROP POLICY "own insert" ON public.transactions;
CREATE POLICY "own insert" ON public.transactions
FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = user_id AND (
    portfolio_id IS NULL OR (
      public.is_portfolio_member(portfolio_id) AND (
        kind <> 'achat' OR (
          SELECT count(*) = 1 FROM public.portfolio_members pm
          WHERE pm.portfolio_id = transactions.portfolio_id
        )
      )
    )
  )
);
