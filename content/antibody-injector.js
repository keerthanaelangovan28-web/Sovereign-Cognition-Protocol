/**
 * Antibody Injector
 * Delivers micro-interventions to strengthen cognitive resistance
 */

class AntibodyInjector {
    constructor() {
        this.activeInterventions = new Map();
        this.interventionHistory = [];
        this.userPreference = {
            maxInterventionsPerHour: 10,
            preferredModality: 'subtle',
            doNotDisturbSites: []
        };
        this.isInterventionAllowed = true;
    }

    async injectAntibody(recommendation, context) {
        console.log('[Antibody Injector] Injecting antibody:', recommendation.type);

        // Check if intervention is allowed
        if (!this.shouldIntervene(context)) {
            return { status: 'skipped', reason: 'intervention_not_allowed' };
        }

        // Check rate limiting
        const recentCount = this.interventionHistory.filter(
            i => Date.now() - i.timestamp < 3600000
        ).length;

        if (recentCount >= this.userPreference.maxInterventionsPerHour) {
            console.log('[Antibody Injector] Rate limited');
            return { status: 'rate_limited' };
        }

        const antibody = this.createAntibody(recommendation);

        // Calculate optimal timing
        const timing = this.calculateOptimalTiming(recommendation, context);

        setTimeout(() => {
            this.deliverIntervention(antibody, context);
        }, timing.delay);

        return {
            status: 'scheduled',
            antibodyId: antibody.id,
            deliveryTime: Date.now() + timing.delay
        };
    }

    shouldIntervene(context) {
        // Don't intervene on trusted sites
        if (this.userPreference.doNotDisturbSites.includes(context.domain)) {
            return false;
        }

        // Don't intervene if user is typing
        if (document.activeElement &&
            (document.activeElement.tagName === 'INPUT' ||
                document.activeElement.tagName === 'TEXTAREA')) {
            return false;
        }

        return this.isInterventionAllowed;
    }

    calculateOptimalTiming(recommendation, context) {
        // Pre-emptive: 3-5 seconds before predicted vulnerability peak
        let baseDelay = 3000;

        // Adjust based on urgency
        if (recommendation.priority === 'critical') {
            baseDelay = 500; // Almost immediate
        } else if (recommendation.priority === 'high') {
            baseDelay = 1500;
        }

        return {
            delay: baseDelay,
            duration: recommendation.duration || 5000
        };
    }

    createAntibody(recommendation) {
        const id = `ab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const antibodyTypes = {
            'preemptive_training': this.createTrainingAntibody.bind(this),
            'urgent_block': this.createBlockingAntibody.bind(this),
            'micro_friction': this.createFrictionAntibody.bind(this),
            'information_rebalance': this.createInfoAntibody.bind(this)
        };

        const creator = antibodyTypes[recommendation.type] || this.createTrainingAntibody;

        return creator(recommendation, id);
    }

    createTrainingAntibody(recommendation, id) {
        const bias = recommendation.targetBias;
        const content = this.generateTrainingContent(bias);

        return {
            id: id,
            type: 'training',
            targetBias: bias,
            content: content,
            duration: 5000,
            dismissable: true,
            trackEngagement: true
        };
    }

    createBlockingAntibody(recommendation, id) {
        return {
            id: id,
            type: 'blocking',
            content: {
                title: "⚠️ Cognitive Alert",
                message: "High manipulation risk detected. Taking a 10-second pause.",
                technique: "temporal_distancing"
            },
            duration: 10000,
            dismissable: false,
            trackEngagement: true
        };
    }

    createFrictionAntibody(recommendation, id) {
        return {
            id: id,
            type: 'friction',
            content: {
                title: "🤔 Quick Check",
                message: "Before you proceed, ask yourself: Do I really need this?",
                technique: "self_reflection"
            },
            duration: recommendation.duration || 3000,
            dismissable: true,
            trackEngagement: true
        };
    }

    createInfoAntibody(recommendation, id) {
        return {
            id: id,
            type: 'info',
            content: {
                title: "ℹ️ Manipulation Detected",
                message: `This page uses: ${recommendation.vectors?.join(', ')}`,
                technique: "awareness_building"
            },
            duration: 4000,
            dismissable: true,
            trackEngagement: true
        };
    }

    generateTrainingContent(bias) {
        const contentLibrary = {
            'scarcityBias': {
                title: "🛡️ Scarcity Check",
                message: "You tend to act quickly when items seem limited. Take a breath—this pressure is often artificial.",
                technique: "temporal_distancing",
                action: "Show me the rational choice"
            },
            'urgencyResponse': {
                title: "⏰ Urgency Alert",
                message: "Your response to urgency is high. This 'limited time' offer is designed to bypass thinking.",
                technique: "physiological_awareness",
                action: "Give me 10 seconds to decide"
            },
            'lossAversion': {
                title: "⚖️ Loss vs. Gain",
                message: "You're focusing on what you might lose. Consider what you gain by waiting.",
                technique: "reframing",
                action: "Show opportunity cost"
            },
            'socialProof': {
                title: "👥 Social Proof Check",
                message: "'People bought this' can be faked. Make this decision based on your needs, not others'.",
                technique: "individuality_affirmation",
                action: "Hide social signals"
            },
            'authorityBias': {
                title: "🔍 Authority Question",
                message: "This looks official, but verify independently. Scammers mimic authority symbols.",
                technique: "verification_prompt",
                action: "Help me verify"
            }
        };

        return contentLibrary[bias] || contentLibrary['scarcityBias'];
    }

    deliverIntervention(antibody, context) {
        console.log('[Antibody Injector] Delivering intervention:', antibody.id);

        // Create intervention element (simplified - full UI would be more complex)
        const container = document.createElement('div');
        container.id = `scp-intervention-${antibody.id}`;
        container.className = 'scp-antibody-container';
        container.innerHTML = `
      <div class="scp-antibody ${antibody.type}">
        <div class="scp-antibody-header">
          <span class="scp-icon">🛡️</span>
          <span class="scp-title">${antibody.content.title}</span>
          ${antibody.dismissable ? '<button class="scp-close">×</button>' : ''}
        </div>
        <div class="scp-antibody-body">
          <p>${antibody.content.message}</p>
          <small class="scp-technique">${antibody.content.technique}</small>
        </div>
      </div>
    `;

        // Add styles inline (in real implementation, would use shadow DOM)
        container.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 360px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    `;

        const antibodyEl = container.querySelector('.scp-antibody');
        antibodyEl.style.cssText = `
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease-out;
    `;

        document.body.appendChild(container);

        // Track intervention start
        this.trackInterventionStart(antibody);

        // Auto-remove after duration
        setTimeout(() => {
            this.removeIntervention(antibody.id);
        }, antibody.duration);

        // Store reference
        this.activeInterventions.set(antibody.id, {
            element: container,
            antibody: antibody,
            startTime: Date.now()
        });

        // Add dismiss handler if applicable
        if (antibody.dismissable) {
            const closeBtn = container.querySelector('.scp-close');
            if (closeBtn) {
                closeBtn.onclick = () => this.dismissIntervention(antibody.id);
            }
        }
    }

    dismissIntervention(id) {
        console.log('[Antibody Injector] Intervention dismissed:', id);
        this.removeIntervention(id);
        this.trackEngagement(id, 'dismissed');
    }

    removeIntervention(id) {
        const intervention = this.activeInterventions.get(id);
        if (intervention) {
            intervention.element.remove();
            this.activeInterventions.delete(id);
        }
    }

    trackInterventionStart(antibody) {
        this.interventionHistory.push({
            id: antibody.id,
            type: antibody.type,
            targetBias: antibody.targetBias,
            timestamp: Date.now()
        });
    }

    trackEngagement(id, action) {
        const history = this.interventionHistory.find(i => i.id === id);
        if (history) {
            history.outcome = action;
            history.engagementTime = Date.now() - history.timestamp;
        }
    }

    getInterventionStats() {
        return {
            total: this.interventionHistory.length,
            byType: this.groupByType(),
            effectiveness: this.calculateEffectiveness()
        };
    }

    groupByType() {
        const groups = {};
        this.interventionHistory.forEach(i => {
            groups[i.type] = (groups[i.type] || 0) + 1;
        });
        return groups;
    }

    calculateEffectiveness() {
        if (this.interventionHistory.length === 0) return 0;

        const successful = this.interventionHistory.filter(i =>
            i.outcome === 'action_taken' || i.outcome === 'completed'
        ).length;

        return successful / this.interventionHistory.length;
    }
}
