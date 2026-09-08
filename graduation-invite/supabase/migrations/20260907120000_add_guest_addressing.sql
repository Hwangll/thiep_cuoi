-- Nullable configuration preserves existing guest names and invitation IDs.
-- Access remains restricted to the server's service role by existing RLS/grants.
alter table public.guests
  add column if not exists addressing jsonb;

alter table public.guests
  add constraint guests_addressing_object check (
    addressing is null or (
      jsonb_typeof(addressing) = 'object'
      and addressing - array['self', 'guest', 'opening', 'displayName'] = '{}'::jsonb
      and (not addressing ? 'self' or
        (jsonb_typeof(addressing->'self') = 'string' and char_length(addressing->>'self') <= 80))
      and (not addressing ? 'guest' or
        (jsonb_typeof(addressing->'guest') = 'string' and char_length(addressing->>'guest') <= 80))
      and (not addressing ? 'opening' or
        (jsonb_typeof(addressing->'opening') = 'string' and char_length(addressing->>'opening') <= 120))
      and (not addressing ? 'displayName' or
        (jsonb_typeof(addressing->'displayName') = 'string' and char_length(addressing->>'displayName') <= 200))
    )
  );
