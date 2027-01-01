-- Add composite index for organization_applications to optimize pending applications query
CREATE INDEX IF NOT EXISTS organization_applications_org_status_idx
ON organization_applications (organization_id, status);
