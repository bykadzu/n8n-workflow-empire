/**
 * Sales Agent Workflow Setup Script
 * Run this script to configure your n8n workflow with proper credentials and settings
 */

const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const config = {
  credentials: {},
  settings: {},
  webhooks: {}
};

console.log('🚀 Welcome to the Sales Agent Workflow Setup!');
console.log('This script will help you configure your advanced sales automation workflow.\n');

async function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupCredentials() {
  console.log('📋 Setting up API Credentials...\n');
  
  // OpenAI Configuration
  config.credentials.openai = {
    apiKey: await question('Enter your OpenAI API Key: '),
    model: 'gpt-4-turbo-preview'
  };
  
  // Airtable Configuration
  console.log('\n🗃️  Airtable CRM Setup:');
  config.credentials.airtable = {
    apiKey: await question('Enter your Airtable API Key: '),
    baseId: await question('Enter your Airtable Base ID (app...): '),
    tableId: await question('Enter your Leads Table ID (tbl...): ')
  };
  
  // Email Configuration
  console.log('\n📧 Email Settings:');
  config.settings.email = {
    salesEmail: await question('Enter your sales email: '),
    managerEmail: await question('Enter your sales manager email: '),
    ceoEmail: await question('Enter your CEO email: ')
  };
  
  // Slack Configuration
  console.log('\n💬 Slack Integration:');
  config.credentials.slack = {
    webhookUrl: await question('Enter your Slack Webhook URL: '),
    alertsChannel: await question('Enter your sales alerts channel (e.g., #sales-alerts): '),
    teamChannel: await question('Enter your sales team channel (e.g., #sales-team): ')
  };
  
  // Google Services
  console.log('\n🗓️  Google Services:');
  const useGoogle = await question('Do you want to enable Google Calendar/Sheets integration? (y/n): ');
  if (useGoogle.toLowerCase() === 'y') {
    config.credentials.google = {
      enabled: true,
      sheetsId: await question('Enter your Google Sheets ID for cold leads: ')
    };
  }
  
  // HubSpot (Optional)
  console.log('\n🎯 HubSpot Integration (Optional):');
  const useHubSpot = await question('Do you want to enable HubSpot integration? (y/n): ');
  if (useHubSpot.toLowerCase() === 'y') {
    config.credentials.hubspot = {
      enabled: true,
      apiKey: await question('Enter your HubSpot API Key: ')
    };
  }
}

async function setupCompanyInfo() {
  console.log('\n🏢 Company Information:');
  config.settings.company = {
    name: await question('Enter your company name: '),
    industry: await question('Enter your industry: '),
    productName: await question('Enter your main product/service name: ')
  };
  
  console.log('\n💡 Value Propositions (Enter 3 key benefits):');
  config.settings.company.valueProps = [];
  for (let i = 1; i <= 3; i++) {
    const prop = await question(`Value Proposition ${i}: `);
    config.settings.company.valueProps.push(prop);
  }
}

async function setupThresholds() {
  console.log('\n⚙️  Lead Qualification Thresholds:');
  const useDefaults = await question('Use default thresholds? (Hot: 80+, Warm: 50-79, Cold: <50) (y/n): ');
  
  if (useDefaults.toLowerCase() === 'n') {
    config.settings.thresholds = {
      hotLead: parseInt(await question('Enter minimum score for hot leads (default 80): ') || '80'),
      warmLead: parseInt(await question('Enter minimum score for warm leads (default 50): ') || '50')
    };
  } else {
    config.settings.thresholds = {
      hotLead: 80,
      warmLead: 50
    };
  }
}

function generateWorkflowUpdates() {
  const updates = {
    credentialUpdates: [],
    nodeUpdates: [],
    webhookUrls: []
  };
  
  // Generate credential updates
  updates.credentialUpdates.push({
    type: 'OpenAI',
    apiKey: config.credentials.openai.apiKey
  });
  
  updates.credentialUpdates.push({
    type: 'Airtable',
    apiKey: config.credentials.airtable.apiKey,
    baseId: config.credentials.airtable.baseId
  });
  
  if (config.credentials.slack) {
    updates.credentialUpdates.push({
      type: 'Slack',
      webhookUrl: config.credentials.slack.webhookUrl
    });
  }
  
  // Generate node parameter updates
  updates.nodeUpdates.push({
    nodeName: 'Store in CRM',
    parameters: {
      base: config.credentials.airtable.baseId,
      table: config.credentials.airtable.tableId
    }
  });
  
  updates.nodeUpdates.push({
    nodeName: 'Send Hot Lead Email',
    parameters: {
      fromEmail: config.settings.email.salesEmail,
      ccEmail: config.settings.email.managerEmail
    }
  });
  
  // Generate webhook URLs
  updates.webhookUrls.push({
    endpoint: '/webhook/lead',
    description: 'Lead capture webhook - integrate with your forms'
  });
  
  updates.webhookUrls.push({
    endpoint: '/webhook/demo-booked',
    description: 'Demo booking webhook - integrate with your calendar'
  });
  
  return updates;
}

function generateCustomPrompts() {
  const prompts = {
    qualification: `You are a sales qualification AI for ${config.settings.company.name}, a ${config.settings.company.industry} company. 
    
Our main product/service: ${config.settings.company.productName}

Key value propositions:
${config.settings.company.valueProps.map((prop, i) => `${i + 1}. ${prop}`).join('\n')}

Analyze the lead data and provide a qualification score (1-100) and key insights. Consider:
- Budget indicators and financial capacity
- Decision-making authority and role influence  
- Need urgency and timeline requirements
- Fit with our ${config.settings.company.productName} solution
- Industry alignment with ${config.settings.company.industry}

Respond in JSON format with: {"score": number, "qualification": "hot/warm/cold", "insights": "string", "nextAction": "string"}`,

    hotLeadEmail: `You are a professional sales representative for ${config.settings.company.name}. 
    
Our company specializes in ${config.settings.company.productName} for the ${config.settings.company.industry} industry.

Our key value propositions:
${config.settings.company.valueProps.map((prop, i) => `• ${prop}`).join('\n')}

Create a personalized email for this hot lead. Be professional, value-focused, and reference specific pain points. Include a clear call-to-action for scheduling a demo of ${config.settings.company.productName}. Keep it concise and compelling.`,

    reengagement: `Create a re-engagement email for a cold lead interested in ${config.settings.company.productName}.

The email should:
- Provide new value or industry insights relevant to ${config.settings.company.industry}
- Reference helpful resources or case studies
- Be helpful and consultative, not pushy
- Include a soft call-to-action
- Mention ${config.settings.company.name} as a thought leader in the space`
  };
  
  return prompts;
}

async function generateOutputFiles() {
  console.log('\n📁 Generating configuration files...');
  
  // Generate updated workflow configuration
  const workflowUpdates = generateWorkflowUpdates();
  const customPrompts = generateCustomPrompts();
  
  const fullConfig = {
    ...config,
    workflowUpdates,
    customPrompts,
    setupDate: new Date().toISOString(),
    version: '1.0'
  };
  
  // Write configuration file
  fs.writeFileSync('sales-agent-config.json', JSON.stringify(fullConfig, null, 2));
  
  // Generate setup instructions
  const instructions = `
# Sales Agent Workflow - Setup Complete! 🎉

## Configuration Summary
- Company: ${config.settings.company.name}
- Industry: ${config.settings.company.industry}
- Product: ${config.settings.company.productName}
- Lead Thresholds: Hot ${config.settings.thresholds.hotLead}+, Warm ${config.settings.thresholds.warmLead}+

## Next Steps:

### 1. Import Workflow to n8n
1. Open your n8n instance
2. Import the \`sales-agent-workflow.json\` file
3. The workflow will be created with default settings

### 2. Configure Credentials
Update these credentials in n8n:
${workflowUpdates.credentialUpdates.map(cred => `- ${cred.type}: ${cred.apiKey ? 'Configured' : 'Needs setup'}`).join('\n')}

### 3. Update Node Parameters
The following nodes need parameter updates:
${workflowUpdates.nodeUpdates.map(node => `- ${node.nodeName}: Update with your specific IDs`).join('\n')}

### 4. Webhook URLs
Your workflow will create these webhook endpoints:
${workflowUpdates.webhookUrls.map(webhook => `- ${webhook.endpoint}: ${webhook.description}`).join('\n')}

### 5. Test the Workflow
1. Activate the workflow in n8n
2. Send a test lead to your webhook endpoint
3. Monitor the execution and verify integrations

## Custom AI Prompts
Your industry-specific prompts have been generated and saved in the configuration file.
Copy these to your respective OpenAI nodes for optimized performance.

## Support
- Check the workflow execution logs for any errors
- Verify all API credentials are correctly configured
- Test each integration individually before running the full workflow

Happy selling! 🚀
`;
  
  fs.writeFileSync('SETUP_COMPLETE.md', instructions);
  
  console.log('\n✅ Setup complete! Files generated:');
  console.log('- sales-agent-config.json (Your configuration)');
  console.log('- SETUP_COMPLETE.md (Next steps guide)');
}

async function main() {
  try {
    await setupCredentials();
    await setupCompanyInfo();
    await setupThresholds();
    await generateOutputFiles();
    
    console.log('\n🎉 Setup completed successfully!');
    console.log('Please check the generated files for your next steps.');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

// Run the setup
main();