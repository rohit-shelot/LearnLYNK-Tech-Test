CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  stage text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT leads_email_unique UNIQUE (email),
  CONSTRAINT leads_phone_unique UNIQUE (phone),

  CONSTRAINT leads_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) 
    ON UPDATE CASCADE ON DELETE CASCADE,

  CONSTRAINT leads_owner_id_fkey 
    FOREIGN KEY (owner_id) REFERENCES owners(id) 
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL,
  tenant_id uuid NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT applications_lead_id_unique UNIQUE (lead_id),

  CONSTRAINT applications_lead_id_fkey 
    FOREIGN KEY (lead_id) REFERENCES leads(id) 
    ON UPDATE CASCADE ON DELETE CASCADE,

  CONSTRAINT applications_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) 
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  related_id uuid NOT NULL,
  tenant_id uuid NOT NULL,
  type text NOT NULL,
  description text NOT NULL,
  due_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL DEFAULT 'Task Title',
  status text NOT NULL DEFAULT 'pending',

  CONSTRAINT tasks_type_check CHECK (type IN ('call', 'email', 'review')),

  CONSTRAINT tasks_due_after_created_check CHECK (due_at >= created_at),

  CONSTRAINT tasks_related_id_fkey 
    FOREIGN KEY (related_id) REFERENCES applications(id)
    ON UPDATE CASCADE ON DELETE CASCADE,

  CONSTRAINT tasks_tenant_id_fkey 
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);



CREATE INDEX leads_tenant_idx ON public.leads (tenant_id);
CREATE INDEX leads_owner_idx ON public.leads (owner_id);

CREATE INDEX applications_tenant_idx ON public.applications (tenant_id);
CREATE INDEX applications_status_idx ON public.applications (status);

CREATE INDEX tasks_tenant_idx ON public.tasks (tenant_id);
CREATE INDEX tasks_due_at_idx ON public.tasks (due_at);
CREATE INDEX tasks_status_idx ON public.tasks (status);

CREATE INDEX tasks_today_fast_idx 
  ON public.tasks (tenant_id, due_at, status);
