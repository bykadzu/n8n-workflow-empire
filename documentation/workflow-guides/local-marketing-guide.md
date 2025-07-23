# Local Marketing Workflows Guide

This guide covers how to use and customize the local marketing automation workflows for Google My Business, Local SEO, and Review Generation.

## 🎯 Overview

The Local Marketing suite includes three powerful workflows:
1. **Google My Business Automation** - Automated posting, review management, profile updates
2. **Local SEO Tools** - Rankings monitoring, citation analysis, content suggestions
3. **Review Generation** - Customer outreach for review collection

## 📱 Google My Business Automation

### Features
- **Automated Posting**: Schedule-based content posting with dynamic templates
- **Review Management**: AI-powered response generation for customer reviews
- **Profile Monitoring**: Automated checks for outdated business information

### Setup Process

#### 1. Configure Google My Business API
```bash
# Required credentials in n8n:
- Google My Business OAuth2
- Google Sheets OAuth2
- Gmail OAuth2 (for notifications)
```

#### 2. Customize Post Templates
The workflow includes dynamic post templates for each day of the week and time period. You can customize these in the "Generate Automated Posts" node:

```javascript
const postTemplates = {
  monday: {
    morning: "Your custom Monday morning message 💪",
    afternoon: "Your custom Monday afternoon message 📞",
    evening: "Your custom Monday evening message ✨"
  },
  // ... customize other days
};
```

#### 3. Review Response Customization
Modify the AI-generated responses in the "Analyze Reviews & Generate Responses" node:

```javascript
// Positive review response (4-5 stars)
responseText = `Thank you for your ${review.starRating.value}-star review! We're delighted you had a great experience...`;

// Negative review response (1-3 stars)
responseText = `Thank you for your feedback. We apologize that your experience didn't meet expectations...`;
```

#### 4. Profile Update Rules
Configure what triggers profile updates in the "Analyze Profile Updates Needed" node:

```javascript
// Check hours (monthly)
if (daysSinceUpdate > 30) {
  updates.push({
    field: 'hours',
    action: 'verify_current_hours',
    priority: 'high'
  });
}

// Seasonal description updates
if (!hasSeasonalContent) {
  updates.push({
    field: 'description',
    action: 'add_seasonal_content',
    keywords: seasonalKeywords,
    priority: 'medium'
  });
}
```

### Execution Schedule
- **Trigger**: Every 6 hours
- **Best Times**: 9 AM, 1 PM, 5 PM, 9 PM (local time)
- **Posts Created**: 3-4 per day (morning, afternoon, evening)
- **Review Checks**: Real-time when reviews are detected

### Monitoring & Alerts
The workflow logs all activities to `GMB Automation Log` sheet:
- Posts created count
- Reviews responded to
- Urgent profile updates needed
- Execution status and timestamps

## 🔍 Local SEO Tools Automation

### Features
- **Ranking Monitoring**: Track keyword positions across search engines
- **Citation Analysis**: Monitor business listings for consistency
- **Content Suggestions**: AI-generated content ideas based on ranking data

### Setup Process

#### 1. Configure Business Locations
Add your business information to the `Business Locations` sheet:

```
location_id: unique-business-id
business_name: Your Business Name
address: 123 Main Street
city: Your City
state: Your State
zip: 12345
phone: (555) 123-4567
website: https://yourbusiness.com
categories: Service, Local Business
target_keywords: keyword1, keyword2, keyword3
```

#### 2. Set Up BrightLocal API
Configure BrightLocal credentials for professional ranking and citation data:
- Sign up for BrightLocal account
- Get API key from account settings
- Add credentials to n8n

#### 3. Customize Ranking Thresholds
Modify ranking alert thresholds in the "Analyze Ranking Changes" node:

```javascript
// Generate alerts for significant changes
const change = previousRank - currentRank;
if (Math.abs(change) >= 5) {  // Alert on 5+ position changes
  rankingAnalysis.alerts.push({
    type: change > 0 ? 'improvement' : 'decline',
    keyword: keyword,
    change: change,
    message: `${keyword} ${change > 0 ? 'improved' : 'declined'} by ${Math.abs(change)} positions`
  });
}
```

#### 4. Content Generation Rules
Customize content suggestions in the "Generate Local Content Suggestions" node:

```javascript
// Blog post ideas for poorly ranking keywords
if (currentRank > 10) {
  contentSuggestions.blogPosts.push({
    title: `Complete Guide to ${keyword} in ${location.city}, ${location.state}`,
    targetKeyword: `${keyword} ${location.city}`,
    priority: 'high',
    estimatedLength: '1500-2000 words'
  });
}
```

### Content Strategy
The workflow generates:
- **Blog Posts**: 3-5 ideas per location based on ranking gaps
- **Social Media**: 15-20 location-specific post ideas
- **Website Pages**: Landing page suggestions for local keywords
- **Local Events**: Community engagement opportunities

### Performance Tracking
Monitor SEO performance in `SEO Performance Log`:
- Daily ranking checks
- Citation count tracking
- Content suggestions generated
- Alert frequency and severity

## ⭐ Review Generation Automation

### Features
- **Smart Targeting**: Only contact satisfied customers (satisfaction score ≥ 7)
- **Multi-Channel**: Email and SMS review requests
- **Follow-up Sequences**: Automated 3-stage follow-up campaigns
- **Review Tracking**: Monitor campaign success rates

### Setup Process

#### 1. Configure Customer Data Input
Set up the webhook endpoint for customer interactions:

**Webhook URL**: `https://your-n8n-instance.com/webhook/review-trigger`

**Required Data Structure**:
```json
{
  "customerName": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "serviceDate": "2024-01-15T10:00:00Z",
  "serviceType": "Consultation",
  "serviceValue": 150,
  "customerSatisfaction": 8,
  "preferredContactMethod": "email"
}
```

#### 2. Customize Review Request Templates
Modify email templates in the "Generate Review Request Content" node:

```javascript
// Email template customization
const emailTemplate = `
<div style="font-family: Arial, sans-serif;">
  <h2>Hi ${customer.customerName},</h2>
  <p>Thank you for choosing ${businessName} for your recent ${customer.serviceType.toLowerCase()}!</p>
  
  <!-- Add your custom messaging here -->
  
  <div style="text-align: center; margin: 30px 0;">
    <a href="${reviewLinks.google}" style="background-color: #4285f4; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
      Review on Google
    </a>
  </div>
</div>
`;
```

#### 3. SMS Template Customization
Update SMS messages for brevity and effectiveness:

```javascript
// SMS template (160 characters max recommended)
const smsMessage = `Hi ${customer.customerName}! Thanks for choosing ${businessName}. Quick review? ${reviewLinks.google} - Thanks!`;
```

#### 4. Follow-up Schedule Configuration
Adjust follow-up timing in the "Generate Review Request Content" node:

```javascript
const followUpSchedule = {
  firstFollowUp: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days
  secondFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week
  finalFollowUp: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 2 weeks
};
```

### Review Platform Setup

#### Google My Business Reviews
```javascript
const reviewLinks = {
  google: `https://g.page/r/YOUR_GOOGLE_PLACE_ID/review`,
  // Replace YOUR_GOOGLE_PLACE_ID with your actual Google Place ID
};
```

#### Facebook Reviews
```javascript
const reviewLinks = {
  facebook: `https://www.facebook.com/YOUR_PAGE/reviews`,
  // Replace YOUR_PAGE with your Facebook page name
};
```

### Campaign Performance Metrics
Track review generation success in `Review Campaign Log`:
- Campaign success rate
- Platform preferences (Google vs Facebook)
- Response times by contact method
- Follow-up effectiveness

## 🎛️ Advanced Customization

### Conditional Logic Examples

#### Service-Based Messaging
```javascript
// Customize messages based on service type
let serviceMessage = '';
switch (customer.serviceType) {
  case 'Emergency Repair':
    serviceMessage = 'We hope we could help during your emergency!';
    break;
  case 'Consultation':
    serviceMessage = 'We enjoyed working with you on your consultation.';
    break;
  default:
    serviceMessage = 'Thank you for choosing our services.';
}
```

#### Seasonal Adjustments
```javascript
// Adjust content for seasons
const currentMonth = new Date().getMonth() + 1;
const isHolidaySeason = [11, 12, 1].includes(currentMonth);

if (isHolidaySeason) {
  seasonalKeywords = ['holiday', 'festive', 'year-end'];
  reviewMessage += ' Happy Holidays from our team!';
}
```

### Integration Points

#### CRM Integration
Connect with your CRM system by modifying the webhook data structure:

```javascript
// Add CRM-specific fields
const processedCustomer = {
  ...customerData,
  crmId: customerData.crmId,
  customerTier: customerData.customerTier,
  lifetimeValue: customerData.lifetimeValue
};
```

#### Marketing Automation Platform
Integrate with platforms like HubSpot or Mailchimp:

```javascript
// Send customer data to external platform
const marketingData = {
  email: customer.email,
  lastInteraction: customer.serviceDate,
  satisfaction: customer.customerSatisfaction,
  reviewRequested: true
};
```

## 📊 Analytics & Reporting

### Key Performance Indicators

#### Google My Business Metrics
- Posts published per week
- Review response rate
- Profile update frequency
- Engagement growth

#### Local SEO Metrics
- Keyword ranking improvements
- Citation consistency score
- Content suggestions implemented
- Local visibility score

#### Review Generation Metrics
- Review request conversion rate
- Platform preference distribution
- Follow-up effectiveness
- Customer satisfaction correlation

### Custom Dashboards
Create Google Sheets dashboards pulling from workflow logs:

```javascript
// Dashboard formulas
=COUNTIFS(GMB_Log!A:A,">=TODAY()-7",GMB_Log!E:E,"completed")  // Posts this week
=AVERAGEIFS(Review_Log!G:G,Review_Log!H:H,"yes")              // Success rate
=SUMIFS(SEO_Log!D:D,SEO_Log!C:C,">=TODAY()-30")              // Monthly citations
```

## 🔧 Troubleshooting

### Common Issues

#### Review Requests Not Sending
1. Check customer email/phone validity
2. Verify Twilio/Gmail credentials
3. Confirm satisfaction score threshold
4. Review webhook data format

#### GMB Posts Failing
1. Verify Google My Business API permissions
2. Check business location access
3. Confirm post content length limits
4. Review OAuth token expiration

#### SEO Data Not Updating
1. Confirm BrightLocal API credits
2. Check business location data completeness
3. Verify target keywords format
4. Review API rate limits

### Performance Optimization
- Monitor workflow execution times
- Optimize Google Sheets queries
- Implement caching for API responses
- Use parallel processing where possible

---

**Next Steps**: After setting up local marketing workflows, proceed to the [Paid Advertising Guide](paid-advertising-guide.md) for complete marketing automation coverage.