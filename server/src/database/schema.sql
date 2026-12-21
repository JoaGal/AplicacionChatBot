-- Esquema de la base de datos (Supabase / PostgreSQL)
-- Cómo aplicarlo: Supabase → SQL Editor → pegar todo → Run

-- Una conversación por repositorio y por navegador (client_id anónimo, sin login)
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  client_id text not null,
  repo_full_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, repo_full_name)
);

create index if not exists conversations_client_idx on conversations (client_id, updated_at desc);

-- Mensajes del chat. `content` guarda los bloques del mensaje (texto, tabla de issues, etc.)
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_idx on messages (conversation_id, created_at);

-- Clasificación de cada issue hecha por el LLM (JSON validado con Zod antes de guardarse).
-- Única por repo + issue: si el issue no cambió (issue_updated_at), se reutiliza sin llamar al LLM.
create table if not exists issue_classifications (
  id uuid primary key default gen_random_uuid(),
  repo_full_name text not null,
  issue_number integer not null,
  issue_updated_at timestamptz not null,
  title text not null,
  url text not null,
  type text not null check (type in ('bug', 'feature', 'docs', 'question')),
  priority text not null check (priority in ('high', 'medium', 'low')),
  area text not null,
  reason text not null,
  confidence numeric(3, 2) not null check (confidence between 0 and 1),
  suggested_labels text[] not null default '{}',
  model text not null,
  created_at timestamptz not null default now(),
  unique (repo_full_name, issue_number)
);

-- Feedback 👍/👎 sobre las respuestas del asistente (uno por mensaje y por navegador)
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages (id) on delete cascade,
  client_id text not null,
  value text not null check (value in ('up', 'down')),
  created_at timestamptz not null default now(),
  unique (message_id, client_id)
);

-- Seguridad: RLS activado y sin políticas = nadie accede desde el navegador.
-- Solo el server, con la service_role key, puede leer y escribir.
alter table conversations enable row level security;
alter table messages enable row level security;
alter table issue_classifications enable row level security;
alter table feedback enable row level security;
