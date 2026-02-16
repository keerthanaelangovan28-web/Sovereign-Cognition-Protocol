/**
 * Sovereign Cognition Protocol - Background Service Worker
 * Main orchestrator for cognitive immunization system
 */

import { GPUManager } from './gpu-manager.js';
import { StorageManager } from '../lib/storage-manager.js';

class SovereignCognitionOrchestrator {
  constructor() {
    this.gpuManager = null;
    this.storageManager = null;
    this.isInitialized = false;
    this.activeTabs = new Map();
  }

  async initialize() {
    console.log('[SCP] Initializing Sovereign Cognition Protocol...');
    
    try {
      // Initialize storage layer
      this.storageManager = new StorageManager();
      await this.storageManager.initialize();
      console.log('[SCP] Storage initialized');

      // Initialize GPU manager (if available)
      this.gpuManager = new GPUManager();
      const gpuAvailable = await this.gpuManager.initialize();
      console.log('[SCP] GPU available:', gpuAvailable);

      this.isInitialized = true;
      console.log('[SCP] Initialization complete');
      
      return true;
    } catch (error) {
      console.error('[SCP] Initialization error:', error);
      return false;
    }
  }

  async handleMessage(message, sender, sendResponse) {
    console.log('[SCP] Message received:', message.type, 'from tab:', sender.tab?.id);

    switch (message.type) {
      case 'CONTENT_READY':
        await this.onContentScriptReady(sender.tab.id);
        sendResponse({ status: 'acknowledged' });
        break;

      case 'RUN_SIMULATION':
        const results = await this.runCognitiveSimulation(message.data);
        sendResponse({ status: 'success', results });
        break;

      case 'UPDATE_PROFILE':
        await this.updateCognitiveProfile(message.profile);
        sendResponse({ status: 'success' });
        break;

      case 'GET_STATS':
        const stats = await this.storageManager.getStats();
        sendResponse({ status: 'success', stats });
        break;

      case 'BEHAVIORAL_UPDATE':
        await this.processBehavioralData(message.data, sender.tab.id);
        sendResponse({ status: 'processed' });
        break;

      default:
        console.warn('[SCP] Unknown message type:', message.type);
        sendResponse({ status: 'error', message: 'Unknown message type' });
    }
  }

  async onContentScriptReady(tabId) {
    console.log('[SCP] Content script ready in tab:', tabId);
    this.activeTabs.set(tabId, { 
      lastActivity: Date.now(),
      simulationCount: 0
    });

    // Send initial configuration
    chrome.tabs.sendMessage(tabId, {
      type: 'CONFIG_UPDATE',
      config: {
        simulationEnabled: true,
        interventionLevel: 'moderate',
        preferredModality: 'subtle'
      }
    });
  }

  async runCognitiveSimulation(data) {
    if (!this.isInitialized) {
      console.warn('[SCP] System not initialized');
      return null;
    }

    console.log('[SCP] Running cognitive simulation...');
    
    try {
      // Get current user profile
      const profile = await this.storageManager.getProfile();
      
      // Run WebGPU simulation (or CPU fallback)
      const simulationResults = await this.gpuManager.executeSimulation(
        profile,
        data.antigens,
        data.context
      );

      // Log simulation
      await this.storageManager.logSimulation({
        context: data.context,
        results: simulationResults,
        timestamp: Date.now()
      });

      return simulationResults;
    } catch (error) {
      console.error('[SCP] Simulation error:', error);
      return null;
    }
  }

  async updateCognitiveProfile(profileUpdate) {
    console.log('[SCP] Updating cognitive profile...');
    
    try {
      const currentProfile = await this.storageManager.getProfile();
      
      // Merge updates
      const updatedProfile = {
        ...currentProfile,
        biasDimensions: {
          ...currentProfile.biasDimensions,
          ...profileUpdate.biasDimensions
        }
      };

      await this.storageManager.saveProfile(updatedProfile);
      console.log('[SCP] Profile updated');
    } catch (error) {
      console.error('[SCP] Profile update error:', error);
    }
  }

  async processBehavioralData(behavioralData, tabId) {
    // Store behavioral snapshot for analysis
    const tabInfo = this.activeTabs.get(tabId);
    if (tabInfo) {
      tabInfo.lastActivity = Date.now();
    }

    // Trigger simulation if behavioral stress detected
    if (behavioralData.stressScore > 0.7) {
      console.log('[SCP] High stress detected, triggering simulation');
      chrome.tabs.sendMessage(tabId, {
        type: 'TRIGGER_SIMULATION',
        reason: 'stress_threshold_exceeded'
      });
    }
  }
}

// Initialize orchestrator
const orchestrator = new SovereignCognitionOrchestrator();

// Extension lifecycle
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[SCP] Extension installed:', details.reason);
  await orchestrator.initialize();
  
  if (details.reason === 'install') {
    // Open onboarding page
    chrome.tabs.create({ url: 'options/options.html?onboarding=true' });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  console.log('[SCP] Extension starting...');
  await orchestrator.initialize();
});

// Message handling
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  orchestrator.handleMessage(message, sender, sendResponse);
  return true; // Keep channel open for async response
});

// Tab cleanup
chrome.tabs.onRemoved.addListener((tabId) => {
  orchestrator.activeTabs.delete(tabId);
  console.log('[SCP] Tab closed:', tabId);
});

// Periodic cleanup alarm
chrome.alarms.create('cleanup', { periodInMinutes: 60 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'cleanup') {
    console.log('[SCP] Running periodic cleanup...');
    // Clean old behavioral data (>24 hours)
    // This would be implemented in storage manager
  }
});

console.log('[SCP] Service worker loaded');
