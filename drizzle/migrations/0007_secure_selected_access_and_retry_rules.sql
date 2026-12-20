ALTER TABLE public.contact_inquiries ADD COLUMN IF NOT EXISTS retry_token_hash text;
ALTER TABLE public.career_applications ADD COLUMN IF NOT EXISTS retry_token_hash text;

CREATE OR REPLACE FUNCTION public.has_entitlement(_user_id uuid, _product_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select (
    _user_id = (select auth.uid())
    or (select auth.role()) = 'service_role'
  ) and exists (
    select 1 from public.entitlements
    where user_id = _user_id
      and product_id = _product_id
      and revoked_at is null
      and (expires_at is null or expires_at > now())
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_entitlement(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_entitlement(uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "vault documents readable by entitled customers" ON storage.objects;
CREATE POLICY "vault documents readable by entitled customers"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'vault-documents'
  AND EXISTS (
    SELECT 1
    FROM public.product_documents d
    JOIN public.entitlements e ON e.product_id = d.product_id
    WHERE d.storage_path = objects.name
      AND d.is_published = true
      AND e.user_id = (select auth.uid())
      AND e.revoked_at IS NULL
      AND (e.expires_at IS NULL OR e.expires_at > now())
  )
);