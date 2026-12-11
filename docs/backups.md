# Backups and restore

Neon Free keeps 6 hours of history (ADR-0015), so the recovery point beyond that is a nightly dump. The
[Backup workflow](../.github/workflows/backup.yml) runs at 02:17 Sydney time in the `production` environment: it reads
`DATABASE_URL` from the function, runs `pg_dump --format=custom` with the Postgres 18 client, checks the dump lists
with `pg_restore --list`, and uploads `dumps/pioneer-YYYY-MM-DD.dump` to the R2 bucket `pioneer-backups`
([`infra/backups.tf`](../infra/backups.tf)). A lifecycle rule deletes dumps after `backup_retention_days` (30). R2 encrypts
objects at rest; the R2 keys can write the one bucket and nothing else.

**Failure alert.** Any failed step fails the run, and GitHub emails the repository owner about a failed scheduled
workflow. The run also fails if the dump is under 1 KiB. Other alerts are in [monitoring](monitoring.md).

## One-time setup

After `tofu apply` creates the bucket:

1. In Cloudflare, create an R2 API token with Object Read & Write on `pioneer-backups` only.
2. On the GitHub `production` environment, set:

   ```sh
   gh variable set BACKUP_BUCKET --env production --body "$(tofu output -raw backup_bucket)"
   gh variable set BACKUP_S3_ENDPOINT --env production --body "$(tofu output -raw backup_endpoint)"
   gh secret set BACKUP_R2_ACCESS_KEY_ID --env production
   gh secret set BACKUP_R2_SECRET_ACCESS_KEY --env production
   ```

3. Run it once: `gh workflow run backup.yml`, and confirm the object is in the bucket.

Until `BACKUP_BUCKET` is set the workflow skips with a warning.

## Restore

Restore into a scratch database, never over production. For a real recovery, create a new Neon branch or project, restore
into it, check it, then point `DATABASE_URL` at it (`tofu apply`, or the Lambda console in an emergency).

```sh
export AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... AWS_REGION=auto   # the backup R2 keys
endpoint=$(cd infra && tofu output -raw backup_endpoint)

aws s3 ls s3://pioneer-backups/dumps/ --endpoint-url "$endpoint"          # pick a dump
aws s3 cp s3://pioneer-backups/dumps/pioneer-2026-12-11.dump . --endpoint-url "$endpoint"

# Scratch database: a local container, or a throwaway Neon branch (copy its connection string).
docker run -d --name pioneer-restore -e POSTGRES_PASSWORD=drill -p 5433:5432 postgres:18
docker exec pioneer-restore createdb -U postgres pioneer
pg_restore --no-owner --no-privileges --exit-on-error \
  --dbname "postgres://postgres:drill@localhost:5433/pioneer" pioneer-2026-12-11.dump

# Check it: tables and rows, then the API's own migrations find nothing to apply.
psql "postgres://postgres:drill@localhost:5433/pioneer" -c '\dt'
docker run --rm --network host -e DATABASE_URL="postgres://postgres:drill@localhost:5433/pioneer" \
  ghcr.io/daviddudson/pioneer:sha-0000000 migrate                          # the deployed tag; applies nothing
docker rm -f pioneer-restore
```

## Drill log

The epic requires one drill from the latest backup, recorded here. Add a row each time one is run.

| Date          | Dump | Restored into | Duration | Checked | By  |
| ------------- | ---- | ------------- | -------- | ------- | --- |
| _not yet run_ |      |               |          |         |     |
