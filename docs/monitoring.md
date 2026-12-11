# Monitoring and alerting

What watches production and who gets told (#116). Everything is OpenTofu in [`infra/monitoring.tf`](../infra/monitoring.tf)
and pages the one address in `alert_email` through SNS. After the first apply, open the confirmation link AWS emails for
each of the two subscriptions (one per region); alarms stay silent until both are confirmed.

| Signal           | How                                                                                                                                                                                    | Pages when                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Site down        | Route 53 health check on `https://<domain>/api/health`, every 30 s from several regions, body must contain `ok`. This goes through the Worker, Function URL and Lambda, like a visitor | 3 minutes of failures (`pioneer-down`, us-east-1)                                        |
| Function failing | CloudWatch `AWS/Lambda` Errors + Throttles for `pioneer-api`                                                                                                                           | 1 or more in 5 minutes (`pioneer-lambda-errors`)                                         |
| API 500s         | Metric filter on `/aws/lambda/pioneer-api` for `Error`/`error`/`ERROR`. The API calls `console.error` only for unexpected 500s                                                         | `error_log_threshold` (5) lines in 5 minutes (`pioneer-api-error-logs`)                  |
| Backup failed    | The [Backup workflow](backups.md) fails, GitHub emails the owner                                                                                                                       | Any failed nightly run                                                                   |
| Neon usage       | Neon's own usage emails; Free suspends at 1 GB storage, 5 GB egress or 100 CU-hours a month (ADR-0015)                                                                                 | Set the notification thresholds in the Neon console, as they are not exposed to OpenTofu |

Each alarm also mails when it returns to OK.

## Cost

The two SNS topics and the alarms are inside AWS's free tier. The Route 53 health check is not: about 0.75 USD a month
for an HTTPS check with string matching at the 30-second interval (the 10-second one costs more). Nothing free probes
the public route as a visitor would.

## Reading logs

```sh
aws logs tail /aws/lambda/pioneer-api --follow --since 1h          # API, 14 days kept
aws logs tail /aws/lambda/pioneer-api --since 1h --filter-pattern Error
```

Worker logs are in the Cloudflare dashboard (Workers › pioneer-edge › Logs; observability is on).

## When paged

1. `curl -i https://<domain>/api/health`. A 403 or 5xx from the Worker with a healthy Function URL points at the edge; a
   timeout points at Lambda or Neon waking.
2. `aws logs tail /aws/lambda/pioneer-api --since 15m` for the failing requests.
3. After a deploy, [roll back](production.md#roll-back). If the database is the problem, see [backups](backups.md).
