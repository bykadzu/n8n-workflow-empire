# Credentials Setup Guide

This guide will walk you through setting up all the necessary credentials for the Marketing Automation Workflows.

## 📋 Overview

The workflows require the following credential types:
- **Google Services**: OAuth2 for Ads, Sheets, Gmail, My Business
- **Facebook Marketing**: OAuth2 for Ads and Instagram
- **SMS Provider**: Twilio or similar
- **Local SEO Tools**: BrightLocal API
- **Notification Services**: Slack, Webhooks

## 🔧 Required Credentials

### 1. Google OAuth2 Credentials

#### Google Ads API
1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing one
   - Enable Google Ads API

2. **Create OAuth2 Credentials**
   - Go to APIs & Services > Credentials
   - Create OAuth 2.0 Client ID
   - Choose "Web application"
   - Add authorized redirect URIs from n8n

3. **Configure in n8n**
   ```
   Credential Name: Google Ads OAuth2
   Client ID: [Your Google OAuth2 Client ID]
   Client Secret: [Your Google OAuth2 Client Secret]
   Scope: https://www.googleapis.com/auth/adwords
   ```

#### Google Sheets API
1. **Enable Google Sheets API**
   - In Google Cloud Console
   - APIs & Services > Enable APIs > Google Sheets API

2. **Configure in n8n**
   ```
   Credential Name: Google Sheets OAuth2
   Client ID: [Same as above]
   Client Secret: [Same as above]
   Scope: https://www.googleapis.com/auth/spreadsheets
   ```

#### Gmail API
1. **Enable Gmail API**
   - In Google Cloud Console
   - APIs & Services > Enable APIs > Gmail API

2. **Configure in n8n**
   ```
   Credential Name: Gmail OAuth2
   Client ID: [Same as above]
   Client Secret: [Same as above]
   Scope: https://www.googleapis.com/auth/gmail.send
   ```

#### Google My Business API
1. **Enable Google My Business API**
   - In Google Cloud Console
   - APIs & Services > Enable APIs > Google My Business API

2. **Configure in n8n**
   ```
   Credential Name: Google My Business OAuth2
   Client ID: [Same as above]
   Client Secret: [Same as above]
   Scope: https://www.googleapis.com/auth/business.manage
   ```

### 2. Facebook Marketing API

#### Setup Facebook App
1. **Create Facebook App**
   - Go to [Facebook Developers](https://developers.facebook.com)
   - Create new app > Business type
   - Add Marketing API product

2. **Get App Credentials**
   - Note App ID and App Secret
   - Add redirect URIs for n8n

3. **Configure in n8n**
   ```
   Credential Name: Facebook Marketing OAuth2
   App ID: [Your Facebook App ID]
   App Secret: [Your Facebook App Secret]
   Ad Account ID: [Your Facebook Ad Account ID]
   Page ID: [Your Facebook Page ID]
   ```

### 3. Twilio SMS Credentials

#### Setup Twilio Account
1. **Create Twilio Account**
   - Sign up at [Twilio](https://www.twilio.com)
   - Get a phone number for SMS

2. **Get Credentials**
   - Account SID from Twilio Console
   - Auth Token from Twilio Console

3. **Configure in n8n**
   ```
   Credential Name: Twilio
   Account SID: [Your Twilio Account SID]
   Auth Token: [Your Twilio Auth Token]
   From Number: [Your Twilio Phone Number]
   ```

### 4. BrightLocal API (Local SEO)

#### Setup BrightLocal Account
1. **Create BrightLocal Account**
   - Sign up at [BrightLocal](https://www.brightlocal.com)
   - Subscribe to API plan

2. **Get API Key**
   - Go to Account Settings > API
   - Generate new API key

3. **Configure in n8n**
   ```
   Credential Name: BrightLocal API
   API Key: [Your BrightLocal API Key]
   ```

### 5. Slack Webhook (Optional)

#### Setup Slack Webhook
1. **Create Slack App**
   - Go to [Slack API](https://api.slack.com/apps)
   - Create new app
   - Enable Incoming Webhooks

2. **Get Webhook URL**
   - Add webhook to workspace
   - Copy webhook URL

3. **Configure in n8n**
   ```
   Credential Name: Slack Webhook
   Webhook URL: [Your Slack Webhook URL]
   ```

## 📝 Google Sheets Setup

### Required Sheets Structure

Create a Google Spreadsheet with the following sheets:

#### 1. Business Locations
```
Columns:
- location_id
- business_name
- address
- city
- state
- zip
- phone
- website
- categories
- target_keywords
- current_rankings
- last_seo_update
```

#### 2. Campaign Tracker
```
Columns:
- campaign_id
- original_campaign_id
- campaign_name
- platform
- platform_campaign_id
- objective
- daily_budget
- total_budget
- start_date
- end_date
- status
- created_at
- last_updated
```

#### 3. Customer Database
```
Columns:
- customer_id
- customer_name
- email
- phone
- last_service_date
- service_type
- service_value
- satisfaction_score
- review_eligible
- review_priority
- preferred_contact
- last_updated
```

#### 4. Review Campaign Log
```
Columns:
- campaign_id
- customer_id
- customer_name
- contact_method
- sent_at
- service_type
- service_value
- priority
- first_followup_date
- status
- review_received_date
- review_platform
- review_rating
- campaign_success
```

#### 5. SEO Performance Log
```
Columns:
- location_id
- business_name
- check_date
- total_citations
- ranking_alerts
- content_suggestions
- urgent_fixes
- status
```

#### 6. Content Calendar
```
Columns:
- location_id
- generated_date
- blog_post_suggestions
- social_media_ideas
- website_page_suggestions
- local_event_opportunities
- status
```

#### 7. Budget Tracking Log
```
Columns:
- tracking_id
- platform
- check_timestamp
- total_daily_budget
- total_actual_spend
- budget_utilization
- campaigns_monitored
- alerts_generated
- overall_status
- critical_alerts
- high_alerts
- medium_alerts
```

#### 8. Campaign Performance Log
```
Columns:
- analysis_id
- platform
- analyzed_at
- campaigns_analyzed
- total_impressions
- total_clicks
- total_cost
- total_conversions
- optimizations_needed
- alerts_generated
```

#### 9. AB Test Tracker
```
Columns:
- test_id
- test_name
- campaign_id
- platform
- test_type
- num_variants
- total_budget
- duration_days
- primary_metric
- start_date
- estimated_end_date
- status
- created_by
- created_at
- auto_optimization
- variants_config
```

#### 10. AB Test Results
```
Columns:
- result_id
- test_id
- test_name
- platform
- analyzed_at
- winner_variant
- statistical_significance
- ready_for_promotion
- num_variants
- total_impressions
- total_clicks
- total_conversions
- total_cost
- recommendations
- promotion_executed
```

#### 11. GMB Automation Log
```
Columns:
- timestamp
- posts_created
- reviews_responded
- urgent_updates
- status
```

## 🔐 Security Best Practices

### API Key Management
- Store all credentials securely in n8n credential store
- Never commit credentials to version control
- Use environment variables for sensitive data
- Regularly rotate API keys

### Access Control
- Use least-privilege principle for API access
- Enable MFA on all service accounts
- Monitor API usage and set up alerts
- Regular credential audits

### Data Protection
- Encrypt data in transit and at rest
- Implement proper backup strategies
- Follow GDPR/privacy regulations
- Regular security assessments

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] All credentials configured and tested
- [ ] Google Sheets created with proper structure
- [ ] API quotas and limits reviewed
- [ ] Webhook URLs configured
- [ ] Email templates customized
- [ ] SMS templates reviewed

### Post-Deployment
- [ ] Test each workflow with sample data
- [ ] Verify email deliverability
- [ ] Check SMS delivery
- [ ] Monitor API usage
- [ ] Set up alerting for failures
- [ ] Create backup procedures

### Ongoing Maintenance
- [ ] Weekly credential health checks
- [ ] Monthly API usage reviews
- [ ] Quarterly security audits
- [ ] Regular workflow performance optimization
- [ ] Update documentation as needed

## 📞 Support & Troubleshooting

### Common Issues

#### OAuth2 Authentication Failures
- Check redirect URIs are correct
- Verify scopes are properly configured
- Ensure APIs are enabled in Google Cloud Console

#### API Rate Limiting
- Implement proper retry logic
- Monitor usage against quotas
- Consider upgrading API plans if needed

#### Webhook Failures
- Verify webhook URLs are accessible
- Check authentication headers
- Monitor webhook logs for errors

### Getting Help
- Check n8n documentation
- Review API provider documentation
- Join community forums for support
- Contact technical support when needed

## 📊 Monitoring & Analytics

### Key Metrics to Monitor
- Workflow execution success rates
- API response times
- Email deliverability rates
- SMS delivery rates
- Budget tracking accuracy
- A/B test statistical significance

### Recommended Monitoring Tools
- n8n built-in execution logs
- Google Cloud Monitoring
- Facebook Analytics
- Custom dashboard in Google Sheets
- Slack notifications for critical alerts

---

**Note**: Replace all placeholder values (in brackets) with your actual credentials and IDs. Keep this documentation updated as your setup evolves.