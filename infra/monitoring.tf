# Uptime, error alarms and paging (#116, docs/monitoring.md). Everything pages one email address through SNS.
#
# Route 53 publishes health-check metrics only in us-east-1, and a CloudWatch alarm must live in its metric's region,
# so the uptime alarm and its topic are there; the Lambda alarms and their topic are in the function's region.

provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = {
      project     = "pioneer"
      environment = "production"
      managed-by  = "opentofu"
    }
  }
}

resource "aws_sns_topic" "alerts" {
  name = "pioneer-alerts"
}

resource "aws_sns_topic" "alerts_global" {
  provider = aws.us_east_1
  name     = "pioneer-alerts"
}

# Each subscription is confirmed once, from the link AWS emails to var.alert_email.
resource "aws_sns_topic_subscription" "alerts" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

resource "aws_sns_topic_subscription" "alerts_global" {
  provider  = aws.us_east_1
  topic_arn = aws_sns_topic.alerts_global.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

# Probes the public route end to end (Worker, Function URL, Lambda, API) every 30 seconds from several regions.
resource "aws_route53_health_check" "api" {
  fqdn              = var.domain
  type              = "HTTPS_STR_MATCH"
  search_string     = "ok"
  port              = 443
  resource_path     = "/api/health"
  request_interval  = 30
  failure_threshold = 3
  measure_latency   = false
  # A body match, so a Worker that answers 200 with an error page still counts as down. HTTPS_STR_MATCH reads the
  # first 5120 bytes of the response.

  tags = {
    Name = "pioneer-api-health"
  }
}

resource "aws_cloudwatch_metric_alarm" "down" {
  provider            = aws.us_east_1
  alarm_name          = "pioneer-down"
  alarm_description   = "https://${var.domain}/api/health failed from most Route 53 checkers for 3 minutes."
  namespace           = "AWS/Route53"
  metric_name         = "HealthCheckStatus"
  dimensions          = { HealthCheckId = aws_route53_health_check.api.id }
  statistic           = "Minimum"
  period              = 60
  evaluation_periods  = 3
  comparison_operator = "LessThanThreshold"
  threshold           = 1
  treat_missing_data  = "breaching"
  alarm_actions       = [aws_sns_topic.alerts_global.arn]
  ok_actions          = [aws_sns_topic.alerts_global.arn]
}

# Lambda-level failures: the function crashed, timed out or was throttled. Application errors that still return a 500
# are caught by the log filter below.
resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  alarm_name          = "pioneer-lambda-errors"
  alarm_description   = "pioneer-api failed or was throttled in the last 5 minutes."
  comparison_operator = "GreaterThanOrEqualToThreshold"
  threshold           = 1
  evaluation_periods  = 1
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  ok_actions          = [aws_sns_topic.alerts.arn]

  metric_query {
    id          = "failures"
    expression  = "errors + throttles"
    label       = "Errors and throttles"
    return_data = true
  }
  metric_query {
    id = "errors"
    metric {
      namespace   = "AWS/Lambda"
      metric_name = "Errors"
      dimensions  = { FunctionName = aws_lambda_function.api.function_name }
      period      = 300
      stat        = "Sum"
    }
  }
  metric_query {
    id = "throttles"
    metric {
      namespace   = "AWS/Lambda"
      metric_name = "Throttles"
      dimensions  = { FunctionName = aws_lambda_function.api.function_name }
      period      = 300
      stat        = "Sum"
    }
  }
}

# Counts error-level log lines so a burst of 500s pages even while the function itself stays healthy.
resource "aws_cloudwatch_log_metric_filter" "api_errors" {
  name           = "pioneer-api-errors"
  log_group_name = aws_cloudwatch_log_group.api.name
  # The API writes unexpected failures with console.error (libs/shared/server/src/problem-handler.ts), which Lambda's
  # text log format passes through unchanged; stack traces and "health check failed" lines all contain one of these.
  pattern = "?Error ?error ?ERROR"

  metric_transformation {
    name          = "ApiErrorLogs"
    namespace     = "Pioneer"
    value         = "1"
    default_value = "0"
  }
}

resource "aws_cloudwatch_metric_alarm" "api_error_logs" {
  alarm_name          = "pioneer-api-error-logs"
  alarm_description   = "pioneer-api logged ${var.error_log_threshold} or more errors in 5 minutes."
  namespace           = "Pioneer"
  metric_name         = aws_cloudwatch_log_metric_filter.api_errors.metric_transformation[0].name
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  threshold           = var.error_log_threshold
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  ok_actions          = [aws_sns_topic.alerts.arn]
}
