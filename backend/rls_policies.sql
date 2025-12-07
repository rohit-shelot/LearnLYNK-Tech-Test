-- LearnLynk Tech Test - Task 2: RLS Policies on leads

alter table public.leads enable row level security;

CREATE POLICY "leads_select_policy"
ON public.leads
FOR SELECT
USING (
  (
    auth.jwt() ->> 'role' = 'admin'
    AND tenant_id = (auth.jwt() ->> 'tenant_id')
  )
  OR
  owner_id = auth.uid()
  OR
  EXISTS (
    SELECT 1
    FROM teams myteam
    JOIN teams otherteam
      ON myteam.team_id = otherteam.team_id
    WHERE myteam.user_id = auth.uid()
      AND otherteam.user_id = leads.owner_id
  )
);

CREATE POLICY "leads_insert_policy"
ON public.leads
FOR INSERT
WITH CHECK (
  (auth.jwt() ->> 'role') IN ('admin', 'counselor')
  AND
  tenant_id = (auth.jwt() ->> 'tenant_id')
);

CREATE POLICY "leads_update_policy"
ON public.leads
FOR UPDATE
USING (
  (
    auth.jwt() ->> 'role' = 'admin'
    AND tenant_id = (auth.jwt() ->> 'tenant_id')
  )
  OR
  owner_id = auth.uid()
)
WITH CHECK (
  tenant_id = (auth.jwt() ->> 'tenant_id')
);
