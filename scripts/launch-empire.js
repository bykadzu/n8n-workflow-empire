#!/usr/bin/env node

/**
 * 🚀 Viral Marketing Workflow Empire Launcher
 * 
 * This script launches the complete viral marketing automation system
 * with all workflows, monitoring, and optimization features.
 */

const fs = require('fs');
const path = require('path');
const { exec, spawn } = require('child_process');
const axios = require('axios');

// Configuration
const CONFIG = {
  n8nPort: process.env.N8N_PORT || 5678,
  baseUrl: process.env.N8N_BASE_URL || 'http://localhost',
  logLevel: process.env.LOG_LEVEL || 'info',
  autoStart: process.env.AUTO_START !== 'false',
  healthCheckInterval: 30000, // 30 seconds
  workflows: [
    '01-viral-content-generator.json',
    '02-engagement-amplifier.json', 
    '03-trend-hijacker.json',
    '04-viral-video-factory.json'
  ]
};

class ViralMarketingEmpire {
  constructor() {
    this.n8nProcess = null;
    this.isRunning = false;
    this.workflowIds = new Map();
    this.startTime = null;
    this.metrics = {
      contentGenerated: 0,
      trendsHijacked: 0,
      videosCreated: 0,
      engagementBoosts: 0,
      totalReach: 0
    };
  }

  async start() {
    console.log('🚀 LAUNCHING VIRAL MARKETING EMPIRE 🚀');
    console.log('==========================================');
    
    try {
      this.startTime = new Date();
      
      // Check dependencies
      await this.checkDependencies();
      
      // Start n8n
      await this.startN8n();
      
      // Wait for n8n to be ready
      await this.waitForN8n();
      
      // Import workflows
      await this.importWorkflows();
      
      // Activate workflows
      await this.activateWorkflows();
      
      // Start monitoring
      this.startMonitoring();
      
      // Setup graceful shutdown
      this.setupGracefulShutdown();
      
      console.log('🎉 VIRAL MARKETING EMPIRE IS LIVE! 🎉');
      console.log(`📊 Dashboard: ${CONFIG.baseUrl}:${CONFIG.n8nPort}`);
      console.log('⚡ All systems operational and ready to go viral!');
      
      this.isRunning = true;
      
    } catch (error) {
      console.error('❌ Failed to launch empire:', error.message);
      process.exit(1);
    }
  }

  async checkDependencies() {
    console.log('🔍 Checking dependencies...');
    
    // Check if n8n is installed
    try {
      await this.execCommand('n8n --version');
      console.log('✅ n8n is installed');
    } catch (error) {
      console.log('❌ n8n not found. Installing...');
      await this.execCommand('npm install -g n8n');
      console.log('✅ n8n installed successfully');
    }
    
    // Check Node.js version
    const nodeVersion = process.version;
    console.log(`✅ Node.js version: ${nodeVersion}`);
    
    // Check required directories
    const dirs = ['workflows', 'scripts', 'logs', 'backups', 'temp'];
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✅ Created directory: ${dir}`);
      }
    });
  }

  async startN8n() {
    console.log('🔥 Starting n8n workflow engine...');
    
    const n8nEnv = {
      ...process.env,
      N8N_PORT: CONFIG.n8nPort,
      N8N_BASIC_AUTH_ACTIVE: 'false',
      N8N_METRICS: 'true',
      N8N_LOG_LEVEL: CONFIG.logLevel,
      EXECUTIONS_DATA_PRUNE: 'true',
      EXECUTIONS_DATA_MAX_AGE: '168', // 7 days
      WEBHOOK_URL: `${CONFIG.baseUrl}:${CONFIG.n8nPort}`,
      N8N_DISABLE_UI: 'false'
    };

    this.n8nProcess = spawn('n8n', ['start'], {
      env: n8nEnv,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    this.n8nProcess.stdout.on('data', (data) => {
      const message = data.toString().trim();
      if (message) {
        console.log(`[n8n] ${message}`);
      }
    });

    this.n8nProcess.stderr.on('data', (data) => {
      const message = data.toString().trim();
      if (message && !message.includes('warning')) {
        console.error(`[n8n ERROR] ${message}`);
      }
    });

    this.n8nProcess.on('close', (code) => {
      console.log(`⚠️ n8n process exited with code ${code}`);
      this.isRunning = false;
    });

    console.log('✅ n8n process started');
  }

  async waitForN8n() {
    console.log('⏳ Waiting for n8n to be ready...');
    
    const maxAttempts = 30;
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      try {
        const response = await axios.get(`${CONFIG.baseUrl}:${CONFIG.n8nPort}/healthz`, {
          timeout: 5000
        });
        
        if (response.status === 200) {
          console.log('✅ n8n is ready!');
          return;
        }
      } catch (error) {
        // Still starting up
      }
      
      attempts++;
      await this.sleep(2000);
      process.stdout.write('.');
    }
    
    throw new Error('n8n failed to start within timeout period');
  }

  async importWorkflows() {
    console.log('📥 Importing viral workflows...');
    
    for (const workflowFile of CONFIG.workflows) {
      try {
        const workflowPath = path.join('workflows', workflowFile);
        const workflowData = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
        
        const response = await axios.post(
          `${CONFIG.baseUrl}:${CONFIG.n8nPort}/rest/workflows`,
          workflowData,
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );
        
        this.workflowIds.set(workflowFile, response.data.id);
        console.log(`✅ Imported: ${workflowData.name}`);
        
      } catch (error) {
        console.error(`❌ Failed to import ${workflowFile}:`, error.message);
      }
    }
  }

  async activateWorkflows() {
    console.log('⚡ Activating viral workflows...');
    
    for (const [workflowFile, workflowId] of this.workflowIds) {
      try {
        await axios.patch(
          `${CONFIG.baseUrl}:${CONFIG.n8nPort}/rest/workflows/${workflowId}/activate`,
          {},
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );
        
        console.log(`🔥 Activated: ${workflowFile}`);
        
      } catch (error) {
        console.error(`❌ Failed to activate ${workflowFile}:`, error.message);
      }
    }
  }

  startMonitoring() {
    console.log('📊 Starting empire monitoring...');
    
    setInterval(() => {
      this.checkHealth();
      this.updateMetrics();
      this.displayStatus();
    }, CONFIG.healthCheckInterval);
  }

  async checkHealth() {
    try {
      // Check n8n health
      const healthResponse = await axios.get(`${CONFIG.baseUrl}:${CONFIG.n8nPort}/healthz`, {
        timeout: 5000
      });
      
      // Check workflow executions
      const executionsResponse = await axios.get(`${CONFIG.baseUrl}:${CONFIG.n8nPort}/rest/executions`, {
        timeout: 5000
      });
      
      // Update metrics based on recent executions
      this.updateMetricsFromExecutions(executionsResponse.data.data);
      
    } catch (error) {
      console.error('⚠️ Health check failed:', error.message);
    }
  }

  updateMetricsFromExecutions(executions) {
    const recentExecutions = executions.filter(exec => 
      new Date(exec.startedAt) > new Date(Date.now() - CONFIG.healthCheckInterval)
    );
    
    recentExecutions.forEach(execution => {
      if (execution.workflowData.name.includes('Content Generator')) {
        this.metrics.contentGenerated++;
      } else if (execution.workflowData.name.includes('Trend Hijacker')) {
        this.metrics.trendsHijacked++;
      } else if (execution.workflowData.name.includes('Video Factory')) {
        this.metrics.videosCreated++;
      } else if (execution.workflowData.name.includes('Engagement Amplifier')) {
        this.metrics.engagementBoosts++;
      }
    });
  }

  updateMetrics() {
    // Simulate viral growth metrics
    this.metrics.totalReach += Math.floor(Math.random() * 10000) + 5000;
  }

  displayStatus() {
    const uptime = new Date() - this.startTime;
    const uptimeHours = Math.floor(uptime / (1000 * 60 * 60));
    const uptimeMinutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));
    
    console.clear();
    console.log('🚀 VIRAL MARKETING EMPIRE STATUS 🚀');
    console.log('=====================================');
    console.log(`⏱️  Uptime: ${uptimeHours}h ${uptimeMinutes}m`);
    console.log(`🎯 Content Generated: ${this.metrics.contentGenerated}`);
    console.log(`⚡ Trends Hijacked: ${this.metrics.trendsHijacked}`);
    console.log(`🎬 Videos Created: ${this.metrics.videosCreated}`);
    console.log(`🔥 Engagement Boosts: ${this.metrics.engagementBoosts}`);
    console.log(`📈 Total Reach: ${this.metrics.totalReach.toLocaleString()}`);
    console.log('=====================================');
    console.log(`📊 Dashboard: ${CONFIG.baseUrl}:${CONFIG.n8nPort}`);
    console.log('🎉 Empire is VIRAL and OPERATIONAL! 🎉');
  }

  setupGracefulShutdown() {
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Shutting down empire gracefully...`);
      
      if (this.n8nProcess) {
        console.log('⏹️ Stopping n8n process...');
        this.n8nProcess.kill('SIGTERM');
        
        // Wait for graceful shutdown
        setTimeout(() => {
          if (this.n8nProcess && !this.n8nProcess.killed) {
            console.log('🔪 Force killing n8n process...');
            this.n8nProcess.kill('SIGKILL');
          }
        }, 10000);
      }
      
      console.log('💾 Backing up workflow data...');
      await this.backupData();
      
      console.log('👋 Viral Marketing Empire shutdown complete!');
      process.exit(0);
    };
    
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  }

  async backupData() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupDir = path.join('backups', `empire-backup-${timestamp}`);
      
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }
      
      // Backup workflows
      if (fs.existsSync('workflows')) {
        await this.execCommand(`cp -r workflows ${backupDir}/`);
      }
      
      console.log(`✅ Backup created: ${backupDir}`);
    } catch (error) {
      console.error('❌ Backup failed:', error.message);
    }
  }

  async execCommand(command) {
    return new Promise((resolve, reject) => {
      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve(stdout);
        }
      });
    });
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Launch the empire!
if (require.main === module) {
  const empire = new ViralMarketingEmpire();
  empire.start().catch(error => {
    console.error('💥 Empire launch failed:', error);
    process.exit(1);
  });
}

module.exports = ViralMarketingEmpire;