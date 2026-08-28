-- supabase/migrations/0002_enable_realtime.sql

-- Task 5's migration (0001_init.sql) created `messages` and `reactions` with
-- RLS enabled, but never added them to the `supabase_realtime` publication.
-- Supabase requires explicit publication membership for realtime (live push)
-- delivery via postgres_changes — enabling RLS alone does not turn it on.
-- Without this, subscribeToMessages/subscribeToReactions never receive
-- events and clients only see new rows after a manual reload/refetch.
alter publication supabase_realtime add table messages, reactions;
