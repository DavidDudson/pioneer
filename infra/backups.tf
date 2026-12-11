# Nightly dumps of the Neon database (#115, docs/backups.md). Neon Free keeps only 6 hours of history, so these are the
# recovery point for anything older. The backup workflow writes here; nothing else does.
resource "cloudflare_r2_bucket" "backups" {
  account_id = var.cloudflare_account_id
  name       = "pioneer-backups"
  location   = "oc"
}

# Retention: a dump is deleted after var.backup_retention_days. R2 applies the rule to the whole bucket.
resource "cloudflare_r2_bucket_lifecycle" "backups" {
  account_id  = var.cloudflare_account_id
  bucket_name = cloudflare_r2_bucket.backups.name

  rules = [{
    id      = "expire-dumps"
    enabled = true
    conditions = {
      prefix = "dumps/"
    }
    delete_objects_transition = {
      condition = {
        type    = "Age"
        max_age = var.backup_retention_days * 86400
      }
    }
  }]
}
