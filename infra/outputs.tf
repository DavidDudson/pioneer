output "public_origin" {
  description = "Where Pioneer is served; register OAuth callbacks under it."
  value       = "https://${var.domain}"
}

output "ecr_repository_url" {
  description = "Push arm64 images here; the function runs one of them."
  value       = aws_ecr_repository.api.repository_url
}

output "function_name" {
  description = "Lambda function to point at a new image on deploy."
  value       = aws_lambda_function.api.function_name
}

output "function_url" {
  description = "Signed requests only; browsers go through the Worker at public_origin."
  value       = aws_lambda_function_url.api.function_url
}

output "database_url" {
  description = "Direct (session) connection to Neon, for `pioneer-api migrate`."
  value       = neon_project.pioneer.connection_uri
  sensitive   = true
}

output "backup_bucket" {
  description = "R2 bucket the nightly backup workflow writes to; set it as BACKUP_BUCKET on the production environment."
  value       = cloudflare_r2_bucket.backups.name
}

output "backup_endpoint" {
  description = "R2 S3 endpoint for the backup bucket; set it as BACKUP_S3_ENDPOINT on the production environment."
  value       = "https://${var.cloudflare_account_id}.r2.cloudflarestorage.com"
}

output "deploy_role_arn" {
  description = "Role the deploy workflow assumes; set it as AWS_DEPLOY_ROLE_ARN on the production environment."
  value       = aws_iam_role.deploy.arn
}
