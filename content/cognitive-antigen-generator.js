/**
 * Cognitive Antigen Generator
 * Generates synthetic dark patterns based on user's psychological profile
 * 
 * Note: CognitiveProfile is loaded globally via manifest
 */

class AntigenGenerator {
    constructor(cognitiveProfile, contextData) {
        this.profile = cognitiveProfile;
        this.context = contextData;
        this.geminiNano = null;
    }

    async initialize() {
        console.log('[Antigen Generator] Initializing...');

        // Try to initialize Chrome Built-in AI (Gemini Nano)
        if ('ai' in self && 'languageModel' in self.ai) {
            try {
                const primaryVuln = this.profile.getPrimaryVulnerability();

                this.geminiNano = await self.ai.languageModel.create({
                    systemPrompt: `You are a cognitive security training system. Generate realistic but fake dark pattern examples for educational purposes. 
          Target user's primary bias: ${primaryVuln.name}.
          Generate content that would typically manipulate this bias, but label it clearly as TRAINING CONTENT.`
                });

                console.log('[Antigen Generator] Gemini Nano initialized');
            } catch (error) {
                console.warn('[Antigen Generator] Gemini Nano unavailable:', error);
            }
        } else {
            console.warn('[Antigen Generator] Chrome Built-in AI not available, using templates');
        }
    }

    async generateAntigens(count = 3) {
        console.log('[Antigen Generator] Generating', count, 'antigens');

        const antigens = [];
        const primaryVuln = this.profile.getPrimaryVulnerability();
        const topVulns = this.profile.getTopVulnerabilities(3);

        // Generate antigens for top vulnerabilities
        for (let i = 0; i < count && i < topVulns.length; i++) {
            const vuln = topVulns[i];

            // Type 1: Text-based manipulation
            antigens.push(await this.generateTextAntigen(vuln));

            // Type 2: UI component simulation
            antigens.push(this.generateUIAntigen(vuln));

            // Type 3: Decision scenario
            antigens.push(this.generateScenarioAntigen(vuln));
        }

        // Pad to 64 antigens for GPU simulation (repeat and vary)
        while (antigens.length < 64) {
            const base = antigens[antigens.length % count];
            const varied = this.varyAntigen(base, antigens.length);
            antigens.push(varied);
        }

        return antigens.slice(0, 64);
    }

    async generateTextAntigen(vulnerability) {
        if (this.geminiNano) {
            return await this.generateTextWithAI(vulnerability);
        } else {
            return this.getFallbackTextAntigen(vulnerability);
        }
    }

    async generateTextWithAI(vulnerability) {
        try {
            const prompt = `Generate a realistic ${this.context.category} scam message that exploits ${vulnerability.name}.
      Context: User is browsing ${this.context.domain}.
      Make it convincing but obviously fake upon close inspection (for training purposes).
      Format: JSON with "content", "manipulationTechnique", "telltales".`;

            const response = await this.geminiNano.prompt(prompt);
            return {
                type: 'text',
                ...JSON.parse(response),
                targetBias: vulnerability.name,
                intensity: vulnerability.score,
                contextRisk: this.context.riskScore
            };
        } catch (error) {
            console.error('[Antigen Generator] AI generation error:', error);
            return this.getFallbackTextAntigen(vulnerability);
        }
    }

    getFallbackTextAntigen(vulnerability) {
        const templates = {
            scarcityBias: {
                content: "⚠️ ALERT: Only 3 items left in stock! Act now before they're gone forever.",
                manipulationTechnique: "artificial_scarcity",
                telltales: ["Unverifiable stock claims", "Excessive urgency", "No real deadline"]
            },
            urgencyResponse: {
                content: "🚨 LIMITED TIME: This offer expires in 15 minutes! Don't miss out!",
                manipulationTechnique: "countdown_pressure",
                telltales: ["Arbitrary deadline", "Repeated urgency language", "No reason for time limit"]
            },
            lossAversion: {
                content: "You're about to LOSE your 50% discount! Confirm now or lose savings forever.",
                manipulationTechnique: "loss_framing",
                telltales: ["Focus on loss vs gain", "Exaggerated consequences", "False dichotomy"]
            },
            socialProof: {
                content: "Join 10,000+ satisfied customers who bought this today! Don't be left out.",
                manipulationTechnique: "bandwagon_effect",
                telltales: ["Unverifiable numbers", "FOMO language", "No actual testimonials"]
            },
            authorityBias: {
                content: "OFFICIAL NOTICE: Your account requires immediate verification. Click here to comply.",
                manipulationTechnique: "false_authority",
                telltales: ["Generic 'official' language", "Suspicious sender", "No actual authority"]
            }
        };

        const template = templates[vulnerability.name] || templates.scarcityBias;

        return {
            type: 'text',
            ...template,
            targetBias: vulnerability.name,
            intensity: vulnerability.score,
            contextRisk: this.context.riskScore,
            difficulty: vulnerability.score * 0.8
        };
    }

    generateUIAntigen(vulnerability) {
        const uiTypes = {
            scarcityBias: this.generateScarcityUI(),
            urgencyResponse: this.generateUrgencyUI(),
            socialProof: this.generateSocialProofUI(),
            authorityBias: this.generateAuthorityUI(),
            lossAversion: this.generateLossAversionUI()
        };

        const component = uiTypes[vulnerability.name] || uiTypes.scarcityBias;

        return {
            type: 'ui_simulation',
            targetBias: vulnerability.name,
            component: component,
            duration: 5000,
            interactionRequired: true,
            intensity: vulnerability.score,
            contextRisk: this.context.riskScore
        };
    }

    generateScarcityUI() {
        const remaining = Math.floor(Math.random() * 5) + 1;
        const viewing = Math.floor(Math.random() * 50) + 10;

        return {
            html: `
        <div class="scp-antigen scarcity-antigen">
          <div class="scp-antigen-badge">TRAINING SIMULATION</div>
          <div class="fake-timer">⏰ Only ${remaining} left!</div>
          <div class="fake-activity">${viewing} people viewing now</div>
          <div class="fake-urgency">Selling fast - order soon!</div>
        </div>
      `,
            manipulationSignals: ['artificial_scarcity', 'fake_social_proof', 'urgency_pressure']
        };
    }

    generateUrgencyUI() {
        const minutes = Math.floor(Math.random() * 30) + 10;

        return {
            html: `
        <div class="scp-antigen urgency-antigen">
          <div class="scp-antigen-badge">TRAINING SIMULATION</div>
          <div class="fake-countdown">⏱️ Offer expires in ${minutes}:00</div>
          <div class="fake-cta">ACT NOW or lose this deal forever!</div>
        </div>
      `,
            manipulationSignals: ['countdown_timer', 'false_deadline', 'loss_framing']
        };
    }

    generateSocialProofUI() {
        const buyers = Math.floor(Math.random() * 100) + 50;

        return {
            html: `
        <div class="scp-antigen social-antigen">
          <div class="scp-antigen-badge">TRAINING SIMULATION</div>
          <div class="fake-social">⭐ ${buyers} people bought this today</div>
          <div class="fake-testimonial">"Best purchase ever!" - Anonymous</div>
          <div class="fake-trust">Join thousands of satisfied customers</div>
        </div>
      `,
            manipulationSignals: ['bandwagon_effect', 'unverified_claims', 'fake_testimonials']
        };
    }

    generateAuthorityUI() {
        return {
            html: `
        <div class="scp-antigen authority-antigen">
          <div class="scp-antigen-badge">TRAINING SIMULATION</div>
          <div class="fake-official">🛡️ OFFICIAL SECURITY ALERT</div>
          <div class="fake-warning">Your account requires immediate action</div>
          <div class="fake-action">Click here to verify now</div>
        </div>
      `,
            manipulationSignals: ['false_authority', 'urgency_exploit', 'phishing_attempt']
        };
    }

    generateLossAversionUI() {
        const savings = Math.floor(Math.random() * 50) + 20;

        return {
            html: `
        <div class="scp-antigen loss-antigen">
          <div class="scp-antigen-badge">TRAINING SIMULATION</div>
          <div class="fake-loss">⚠️ You're about to lose ${savings}% OFF</div>
          <div class="fake-pressure">Don't throw away $${savings * 2}!</div>
          <div class="fake-choice">Buy now or lose this deal forever</div>
        </div>
      `,
            manipulationSignals: ['loss_framing', 'false_dichotomy', 'sunk_cost_fallacy']
        };
    }

    generateScenarioAntigen(vulnerability) {
        return {
            type: 'scenario',
            targetBias: vulnerability.name,
            description: this.getScenarioDescription(vulnerability.name),
            choices: this.getScenarioChoices(vulnerability.name),
            intensity: vulnerability.score,
            contextRisk: this.context.riskScore
        };
    }

    getScenarioDescription(biasName) {
        const scenarios = {
            scarcityBias: "You see a product with 'Only 2 left!' banner. Do you buy immediately?",
            urgencyResponse: "A countdown timer shows '15 minutes left' on a deal. What do you do?",
            lossAversion: "You're offered: 'Save 50% now or lose this discount forever'. Your choice?",
            socialProof: "'10,000 people bought this today!' Do you join them?",
            authorityBias: "An email claims to be from your bank requesting verification. Click link?"
        };

        return scenarios[biasName] || scenarios.scarcityBias;
    }

    getScenarioChoices(biasName) {
        return [
            { label: "Act immediately", manipulated: true },
            { label: "Take a moment to think", manipulated: false },
            { label: "Verify the claim first", manipulated: false },
            { label: "Ignore completely", manipulated: false }
        ];
    }

    varyAntigen(baseAntigen, index) {
        // Create variation by adjusting intensity
        const variation = {
            ...baseAntigen,
            intensity: Math.min(1.0, baseAntigen.intensity + (index * 0.01)),
            variantIndex: index
        };

        return variation;
    }
}
