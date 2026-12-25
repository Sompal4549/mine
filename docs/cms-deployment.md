# Website CMS deployment

The CMS is database-backed and does not write to the Vercel or Render filesystem.
That makes page publishing safe on serverless and free-tier deployments.

## Recommended setup

- Deploy this Next.js app to Vercel.
- Create a PostgreSQL database on Render.
- Add the Render database's external `DATABASE_URL` to Vercel and to local `.env`.
- Add a strong `ADMIN_API_TOKEN` to Vercel. Never expose it as a `NEXT_PUBLIC_` variable.
- Set `NEXT_PUBLIC_SITE_URL` to the production website URL.

The API routes, CMS admin and public renderer live in the same Next.js app. Vercel runs
the API routes close to the frontend, while Render stores persistent CMS data.

## First database setup

After setting `DATABASE_URL`, run:

```bash
npm run db:push
npm run build
```

For a production migration workflow, use a reviewed Prisma migration and then:

```bash
npm run db:migrate
```

## Admin workflow

Open `/admin/cms` and sign in with `ADMIN_API_TOKEN`.

- Pages: create a draft or publish a page, edit SEO fields, add section templates and edit section JSON.
- Header, Footer & SEO: update navigation JSON, footer links JSON and global social-preview SEO JSON.
- Published pages render from a safe allow-list of component IDs. Arbitrary HTML/JS is not rendered.
- Every page save creates a `CmsPageRevision` snapshot for recovery/audit history.

## Section document format

Each page stores:

```json
{
  "version": 1,
  "sections": [
    {
      "id": "hero-1",
      "type": "hero",
      "enabled": true,
      "data": {
        "title": "Page title",
        "description": "Page description",
        "image": "/images/og/og-default.jpg"
      }
    }
  ]
}
```

Supported section IDs are `hero`, `rich-text`, `feature-grid`, `image-text`, `gallery`,
`faq` and `cta`. New section components can be added to
`src/components/cms/CmsPageRenderer.tsx` without changing the database schema.
