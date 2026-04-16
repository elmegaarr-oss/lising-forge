-- Migration 003: add mode and credits_used to generations

alter table generations
  add column if not exists mode text not null default 'text',
  add column if not exists credits_used int not null default 1;

-- Index for analytics queries (e.g. count by mode)
create index if not exists idx_generations_mode on generations(user_id, mode);

-- Comment
comment on column generations.mode is 'text | image';
comment on column generations.credits_used is 'Credits deducted for this generation (1=text, 2=image)';
