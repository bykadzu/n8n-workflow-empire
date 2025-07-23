# Paid Advertising Automation Guide

This guide covers the complete paid advertising automation suite including campaign launching, budget tracking, and A/B testing across Google Ads, Facebook, and Instagram.

## 🎯 Overview

The Paid Advertising suite includes three integrated workflows:
1. **Ad Campaign Launcher & Optimizer** - Multi-platform campaign creation and monitoring
2. **Budget Tracking & Alerting System** - Real-time spend monitoring with smart alerts
3. **A/B Testing Automation Engine** - Automated testing with winner promotion

## 🚀 Ad Campaign Launcher & Optimizer

### Features
- **Multi-Platform Support**: Google Ads, Facebook Ads, Instagram Ads
- **Automated Campaign Creation**: Ad groups, keywords, creatives, and targeting
- **Performance Monitoring**: Real-time metrics analysis every 2 hours
- **Auto-Optimization**: Bid adjustments, budget reallocation, creative rotation

### Setup Process

#### 1. Configure Platform Credentials
```bash
# Required credentials in n8n:
- Google Ads OAuth2
- Facebook Marketing OAuth2
- Google Sheets OAuth2
```

#### 2. Campaign Launch Configuration
Use the webhook endpoint to launch new campaigns:

**Webhook URL**: `https://your-n8n-instance.com/webhook/launch-campaign`

**Required Data Structure**:
```json
{
  "campaignName": "Summer Promotion 2024",
  "budget": 3000,
  "dailyBudget": 100,
  "platforms": ["google", "facebook"],
  "objective": "conversions",
  "locations": ["United States"],
  "ageMin": 25,
  "ageMax": 55,
  "genders": ["male", "female"],
  "interests": ["Business", "Marketing", "Technology"],
  "keywords": ["marketing automation", "business software", "productivity tools"],
  "headlines": [
    "Boost Your Business Efficiency",
    "Advanced Marketing Automation",
    "Transform Your Marketing ROI"
  ],
  "descriptions": [
    "Discover powerful automation tools that save time and increase conversions.",
    "Professional marketing solutions for growing businesses."
  ],
  "images": [
    "https://yourbusiness.com/images/campaign1.jpg",
    "https://yourbusiness.com/images/campaign2.jpg"
  ],
  "callToActions": ["Learn More", "Get Quote", "Contact Us"],
  "startDate": "2024-02-01T00:00:00Z",
  "endDate": "2024-02-29T23:59:59Z",
  "biddingStrategy": "target_cpa",
  "targetCpa": 25,
  "autoOptimization": true
}
```

#### 3. Google Ads Configuration
Customize Google Ads campaign creation in the "Create Google Ads Campaign" node:

```javascript
// Campaign structure
const googleCampaign = {
  name: campaignData.campaignName + ' - Google',
  status: 'ENABLED',
  advertisingChannelType: 'SEARCH',
  campaignBudget: {
    amountMicros: campaignData.budget.daily * 1000000,
    deliveryMethod: 'STANDARD'
  },
  targetSpend: {
    targetSpendAmountMicros: campaignData.budget.daily * 1000000
  },
  networkSettings: {
    targetGoogleSearch: true,
    targetSearchNetwork: true,
    targetContentNetwork: false
  }
};
```

#### 4. Facebook Ads Configuration
Customize Facebook campaign creation in the "Create Facebook Campaign" node:

```javascript
// Facebook campaign structure
const facebookCampaign = {
  name: campaignData.campaignName + ' - Facebook',
  objective: campaignData.objective.toUpperCase(),
  status: 'ACTIVE',
  daily_budget: campaignData.budget.daily * 100, // Facebook uses cents
  targeting: {
    age_min: campaignData.demographics.ageMin,
    age_max: campaignData.demographics.ageMax,
    genders: campaignData.demographics.genders.map(g => g === 'male' ? 1 : 2),
    geo_locations: { countries: ['US'] },
    interests: campaignData.targeting.interests.map(i => ({ name: i }))
  }
};
```

### Performance Monitoring

#### Optimization Rules
The workflow automatically monitors and optimizes based on these criteria:

```javascript
// CTR Optimization
if (campaignAnalysis.performance.ctr < 2) {
  analysis.optimizations.push({
    type: 'low_ctr',
    priority: 'high',
    recommendation: 'Improve ad copy and keywords - CTR below 2%',
    action: 'review_creatives'
  });
}

// Conversion Rate Optimization
if (campaignAnalysis.performance.conversionRate < 2 && clicks > 50) {
  analysis.optimizations.push({
    type: 'low_conversion_rate',
    priority: 'high',
    recommendation: 'Optimize landing page and targeting',
    action: 'review_landing_page'
  });
}

// Cost Per Acquisition Control
if (campaignAnalysis.performance.costPerConversion > 50) {
  analysis.optimizations.push({
    type: 'high_cpa',
    priority: 'medium',
    recommendation: 'Reduce cost per acquisition by adjusting bids',
    action: 'adjust_bidding'
  });
}
```

#### Alert Thresholds
Customize when alerts are triggered in the "Analyze Google Performance" node:

```javascript
// Budget pacing alerts
if (campaign && actualSpend > campaign.daily_budget * 0.8) {
  analysis.alerts.push({
    type: 'budget_pacing',
    severity: 'medium',
    message: 'Campaign approaching daily budget limit'
  });
}
```

### Campaign Types & Strategies

#### Search Campaigns (Google)
- **Best For**: High-intent keywords, direct response
- **Targeting**: Keyword-based with match types
- **Optimization**: Focus on Quality Score and conversion tracking

#### Display Campaigns (Google)
- **Best For**: Brand awareness, remarketing
- **Targeting**: Audience-based with demographic overlays
- **Optimization**: Creative performance and audience refinement

#### Social Campaigns (Facebook/Instagram)
- **Best For**: Visual products, lifestyle brands
- **Targeting**: Interest and behavior-based
- **Optimization**: Creative rotation and audience expansion

## 💰 Budget Tracking & Alerting System

### Features
- **Real-Time Monitoring**: Hourly budget checks across all platforms
- **Smart Alerts**: Email and Slack notifications for overspending/underspending
- **Pacing Analysis**: Ideal vs actual spend tracking
- **Daily Reports**: Comprehensive budget performance summaries

### Setup Process

#### 1. Configure Alert Thresholds
Customize budget alert triggers in the "Analyze Google Budget Performance" node:

```javascript
// Overspending alerts (90% of daily budget)
if (analysis.budgetUtilization > 90) {
  analysis.pacing = 'overspending';
  budgetAnalysis.alerts.push({
    type: 'overspending',
    severity: 'high',
    message: `Campaign has spent ${analysis.budgetUtilization.toFixed(1)}% of daily budget`,
    recommendation: 'Consider reducing bids or pausing campaign temporarily'
  });
}

// Underspending alerts (after 4 PM with <20% spend)
if (analysis.budgetUtilization < 20 && currentHour > 16) {
  analysis.pacing = 'underspending';
  budgetAnalysis.alerts.push({
    type: 'underspending',
    severity: 'medium',
    message: `Campaign has only spent ${analysis.budgetUtilization.toFixed(1)}% of daily budget`,
    recommendation: 'Consider increasing bids or expanding targeting'
  });
}

// Critical overspending (150% of budget)
if (analysis.budgetUtilization > 150) {
  analysis.pacing = 'critical_overspend';
  budgetAnalysis.alerts.push({
    type: 'critical_overspend',
    severity: 'critical',
    message: `Campaign has exceeded daily budget by ${(analysis.budgetUtilization - 100).toFixed(1)}%`,
    recommendation: 'IMMEDIATE ACTION: Pause campaign or reduce budget'
  });
}
```

#### 2. Email Alert Customization
Modify email templates in the "Send Budget Alert Email" node:

```html
<!-- Email template customization -->
<div class="header" style="background-color: #dc3545; color: white; padding: 20px;">
  <h1>🚨 Budget Alert: {{ $json.overallStatus.toUpperCase() }}</h1>
  <h2>{{ $json.platform.toUpperCase() }} Campaigns</h2>
</div>

<div class="summary">
  <h3>Summary</h3>
  <p><strong>Total Daily Budget:</strong> ${{ $json.totalDailyBudget.toFixed(2) }}</p>
  <p><strong>Total Actual Spend:</strong> ${{ $json.totalActualSpend.toFixed(2) }}</p>
  <p><strong>Budget Utilization:</strong> {{ $json.totalBudgetUtilization.toFixed(1) }}%</p>
</div>
```

#### 3. Slack Integration
Configure Slack notifications in the "Send Slack Notification" node:

```javascript
// Slack message customization
const slackMessage = {
  text: `🚨 Budget Alert: ${overallStatus.toUpperCase()} on ${platform.toUpperCase()}`,
  attachments: [{
    color: overallStatus === 'critical' ? 'danger' : overallStatus === 'warning' ? 'warning' : 'good',
    fields: [
      {
        title: 'Platform',
        value: platform.toUpperCase(),
        short: true
      },
      {
        title: 'Budget Utilization',
        value: `${totalBudgetUtilization.toFixed(1)}%`,
        short: true
      },
      {
        title: 'Total Spend',
        value: `$${totalActualSpend.toFixed(2)}`,
        short: true
      }
    ]
  }]
};
```

### Manual Budget Checks
Use the manual check webhook for on-demand budget analysis:

**Webhook URL**: `https://your-n8n-instance.com/webhook/budget-manual-check`

```json
{
  "platform": "google",
  "campaignIds": ["12345", "67890"],
  "urgencyThreshold": "high",
  "requestedBy": "marketing-manager"
}
```

### Daily Budget Reports
Automated daily summary emails include:
- Overall budget utilization percentage
- Platform-by-platform breakdown
- Alert frequency and severity
- Performance grade (A-D based on efficiency)
- Actionable recommendations

## 🧪 A/B Testing Automation Engine

### Features
- **Multi-Variant Testing**: Support for 2+ test variations
- **Statistical Significance**: Automated confidence calculation
- **Winner Promotion**: Automatic budget reallocation to winning variants
- **Test Management**: Full lifecycle from launch to completion

### Setup Process

#### 1. Launch A/B Test
Use the webhook endpoint to start new tests:

**Webhook URL**: `https://your-n8n-instance.com/webhook/start-ab-test`

```json
{
  "testName": "Summer Headlines Test",
  "campaignId": "existing-campaign-id",
  "platform": "google",
  "testType": "creative",
  "durationDays": 14,
  "totalBudget": 2000,
  "primaryMetric": "conversion_rate",
  "minimumImprovement": 15,
  "variants": [
    {
      "name": "Control",
      "headline": "Professional Marketing Services",
      "description": "Expert marketing solutions for your business.",
      "image": "https://yourbusiness.com/images/control.jpg",
      "allocation": 50
    },
    {
      "name": "Variant A",
      "headline": "Boost Your Marketing ROI Today",
      "description": "Proven strategies that increase conversions by 40%.",
      "image": "https://yourbusiness.com/images/variant-a.jpg",
      "allocation": 50
    }
  ],
  "autoOptimization": true,
  "pauseLowPerformers": true,
  "promoteWinner": true
}
```

#### 2. Test Configuration Options

##### Test Types
- **Creative Testing**: Headlines, descriptions, images, videos
- **Audience Testing**: Different demographic or interest targets
- **Bidding Testing**: CPA vs ROAS vs manual bidding strategies
- **Landing Page Testing**: Different destination URLs

##### Primary Metrics
- **Conversion Rate**: Best for lead generation and sales
- **Click-Through Rate**: Best for awareness and engagement
- **Cost Per Acquisition**: Best for cost optimization
- **Return on Ad Spend**: Best for e-commerce

#### 3. Statistical Significance Calculation
The workflow uses simplified statistical analysis in the "Analyze A/B Test Performance" node:

```javascript
// Statistical significance calculation
if (winner.performance.conversions >= 50 && control.performance.conversions >= 50) {
  const improvementRate = ((winner.score - control.score) / control.score) * 100;
  const sampleSizeAdequate = winner.performance.impressions >= 1000 && control.performance.impressions >= 1000;
  
  analysis.winner = winner;
  analysis.significance = Math.min(99, Math.max(0, 70 + improvementRate)); // Simplified calculation
  analysis.readyForPromotion = sampleSizeAdequate && analysis.significance >= 95 && improvementRate >= 10;
}
```

#### 4. Winner Promotion Strategy
When a winner is detected, the workflow automatically:

```javascript
// Promotion actions
const promotionActions = [
  {
    action: 'pause_losing_variants',
    description: 'Pause underperforming variants to focus budget on winner',
    priority: 'high'
  },
  {
    action: 'increase_winner_budget',
    description: `Increase budget for ${winner.variantName} by 50%`,
    priority: 'high'
  },
  {
    action: 'expand_winner_targeting',
    description: 'Expand targeting for winning variant',
    priority: 'medium'
  },
  {
    action: 'create_winner_variations',
    description: 'Create new test variants based on winning elements',
    priority: 'low'
  }
];
```

### Advanced Testing Strategies

#### Sequential Testing
For ongoing optimization:
1. Run initial A/B test (Control vs Variant A)
2. Winner becomes new control
3. Test new variation against winning control
4. Repeat for continuous improvement

#### Multivariate Testing
Test multiple elements simultaneously:
```json
{
  "variants": [
    {
      "name": "Headline1_Image1",
      "headline": "Boost Your Business",
      "image": "image1.jpg"
    },
    {
      "name": "Headline1_Image2", 
      "headline": "Boost Your Business",
      "image": "image2.jpg"
    },
    {
      "name": "Headline2_Image1",
      "headline": "Transform Your Marketing",
      "image": "image1.jpg"
    },
    {
      "name": "Headline2_Image2",
      "headline": "Transform Your Marketing", 
      "image": "image2.jpg"
    }
  ]
}
```

#### Holdout Testing
Reserve control group for long-term impact measurement:
```json
{
  "variants": [
    {
      "name": "Control (Holdout)",
      "allocation": 10
    },
    {
      "name": "Current Winner",
      "allocation": 90
    }
  ]
}
```

### Test Termination
End tests manually using the webhook:

**Webhook URL**: `https://your-n8n-instance.com/webhook/end-ab-test`

```json
{
  "testId": "abtest_1234567890",
  "reason": "statistical_significance_achieved",
  "endedBy": "marketing-manager",
  "preserveWinner": true,
  "archiveVariants": true,
  "notes": "Clear winner after 10 days, 95% confidence"
}
```

## 📊 Cross-Workflow Integration

### Campaign → Budget → Testing Flow
1. **Launch Campaign**: Create campaigns across platforms
2. **Monitor Budget**: Track spend and performance
3. **Identify Opportunities**: Find underperforming elements
4. **Run A/B Tests**: Test improvements
5. **Scale Winners**: Increase budget for winning variants

### Data Flow Between Workflows
- Campaign Tracker feeds Budget Tracking
- Budget insights trigger A/B test creation
- A/B test winners update Campaign optimization
- All workflows log to shared Google Sheets

### Automated Optimization Pipeline
```mermaid
graph TD
    A[Campaign Launch] --> B[Budget Monitoring]
    B --> C{Budget Issues?}
    C -->|Yes| D[Optimize/Pause]
    C -->|No| E[Performance Check]
    E --> F{Low Performance?}
    F -->|Yes| G[Launch A/B Test]
    F -->|No| H[Continue Monitoring]
    G --> I[Analyze Results]
    I --> J{Winner Found?}
    J -->|Yes| K[Promote Winner]
    J -->|No| L[Extend Test]
    K --> H
    L --> I
```

## 🎛️ Advanced Configuration

### Custom Bidding Strategies
Implement advanced bidding logic in campaign creation:

```javascript
// Dynamic bidding based on time and performance
const getBiddingStrategy = (campaignData, currentHour) => {
  if (currentHour >= 9 && currentHour <= 17) {
    // Business hours - higher bids
    return {
      strategy: 'target_cpa',
      targetCpa: campaignData.targetCpa * 0.8
    };
  } else {
    // Off hours - lower bids
    return {
      strategy: 'target_cpa', 
      targetCpa: campaignData.targetCpa * 1.2
    };
  }
};
```

### Audience Layering
Combine multiple targeting criteria:

```javascript
// Advanced audience targeting
const buildAudienceTargeting = (campaignData) => {
  return {
    demographics: {
      ageMin: campaignData.ageMin,
      ageMax: campaignData.ageMax,
      genders: campaignData.genders
    },
    interests: campaignData.interests,
    behaviors: campaignData.behaviors,
    customAudiences: [
      'website_visitors_30_days',
      'email_subscribers',
      'past_customers'
    ],
    excludeAudiences: [
      'current_customers',
      'employees'
    ]
  };
};
```

### Dynamic Creative Optimization
Automatically rotate creatives based on performance:

```javascript
// Creative rotation logic
const rotateCreatives = (performanceData) => {
  const topPerformers = performanceData.creatives
    .filter(c => c.ctr > averageCTR * 1.2)
    .sort((a, b) => b.conversionRate - a.conversionRate);
    
  const poorPerformers = performanceData.creatives
    .filter(c => c.ctr < averageCTR * 0.8);
    
  return {
    promoteCreatives: topPerformers.slice(0, 3),
    pauseCreatives: poorPerformers,
    createVariations: topPerformers[0] // Base new creatives on best performer
  };
};
```

## 📈 Performance Optimization

### Workflow Efficiency
- **Parallel Processing**: Run platform checks simultaneously
- **Batch Operations**: Group API calls to reduce latency
- **Caching**: Store frequently accessed data locally
- **Error Handling**: Implement retry logic for API failures

### API Rate Limiting
Manage API quotas across all workflows:

```javascript
// Rate limiting implementation
const apiLimiter = {
  google: { calls: 0, limit: 1000, resetTime: Date.now() + 3600000 },
  facebook: { calls: 0, limit: 500, resetTime: Date.now() + 3600000 }
};

const makeAPICall = (platform, endpoint, data) => {
  if (apiLimiter[platform].calls >= apiLimiter[platform].limit) {
    const waitTime = apiLimiter[platform].resetTime - Date.now();
    throw new Error(`Rate limit exceeded. Wait ${waitTime}ms`);
  }
  
  apiLimiter[platform].calls++;
  return callAPI(endpoint, data);
};
```

### Data Retention
Manage historical data storage:
- Keep detailed logs for 90 days
- Archive summary data for 2 years
- Implement automated cleanup routines
- Export reports before data deletion

## 🔧 Troubleshooting

### Common Issues

#### Campaign Creation Failures
1. **Invalid Targeting**: Check location, demographic, and interest targeting
2. **Budget Issues**: Verify minimum budget requirements per platform
3. **Creative Specifications**: Ensure images/videos meet platform requirements
4. **API Permissions**: Confirm account access and API scopes

#### Budget Tracking Inaccuracies
1. **Time Zone Mismatches**: Ensure consistent timezone settings
2. **Currency Conversions**: Verify exchange rates for multi-currency accounts
3. **API Delays**: Account for reporting delays (up to 3 hours)
4. **Attribution Windows**: Understand conversion attribution settings

#### A/B Test Issues
1. **Insufficient Traffic**: Ensure adequate traffic for statistical significance
2. **External Factors**: Account for seasonality, events, or market changes
3. **Test Overlap**: Avoid running conflicting tests simultaneously
4. **Winner Bias**: Don't end tests too early due to temporary performance

### Performance Monitoring
- Set up Google Sheets dashboards for real-time metrics
- Configure Slack alerts for critical failures
- Monitor API usage and costs
- Regular workflow execution time analysis

---

**Next Steps**: With both local marketing and paid advertising workflows configured, you have a complete marketing automation system. Consider setting up custom dashboards and advanced integrations based on your specific business needs.