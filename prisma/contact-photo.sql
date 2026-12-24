-- Apply to an existing PostgreSQL deployment before releasing the contact form.
ALTER TABLE "ContactSubmission" ADD COLUMN IF NOT EXISTS "imagePreview" TEXT;
