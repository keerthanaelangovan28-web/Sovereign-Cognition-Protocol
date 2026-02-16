/**
 * Digital Twin Arena
 * Orchestrates cognitive simulations and generates recommendations
 * 
 * Note: All dependencies (CognitiveProfile, AntigenGenerator) are loaded globally via manifest
 */

class DigitalTwinArena {
    constructor() {
        this.simulationHistory = [];
        this.currentAntigens = [];
        this.profile = null;
    }

    async runSimulation(userProfile, contextData, gpuManager) {
        console.log('[Digital Twin] Running simulation...');

        this.profile = new CognitiveProfile(userProfile);

        // Step 1: Generate antigens
        const antigenGen = new AntigenGenerator(this.profile, contextData);
        await antigenGen.initialize();
        this.currentAntigens = await antigenGen.generateAntigens(3);

        console.log('[Digital Twin] Generated', this.currentAntigens.length, 'antigens');

        // Step 2: Run simulation (GPU or CPU)
        const simulationResults = await gpuManager.executeSimulation(
            userProfile,
            this.currentAntigens,
            contextData
        );

        // Step 3: Analyze results
        const analysis = this.analyzeResults(simulationResults.results);

        // Step 4: Generate recommendations
        const recommendations = this.generateRecommendations(analysis, contextData);

        // Step 5: Store for learning
        this.simulationHistory.push({
            timestamp: Date.now(),
            context: contextData,
            results: simulationResults.results,
            analysis: analysis,
            method: simulationResults.method
        });

        // Keep only last 100 simulations
        if (this.simulationHistory.length > 100) {
            this.simulationHistory.shift();
        }

        return {
            antigens: this.currentAntigens,
            results: simulationResults.results,
            analysis: analysis,
            recommendations: recommendations,
            executionMethod: simulationResults.method,
            executionTime: simulationResults.executionTime
        };
    }

    analyzeResults(results) {
        console.log('[Digital Twin] Analyzing', results.length, 'simulation results');

        // Calculate key metrics
        const vulnerableScenarios = results.filter(r => r.vulnerabilityScore > 0.6);
        const avgVulnerability = results.reduce((a, b) => a + b.vulnerabilityScore, 0) / results.length;
        const maxVulnerability = Math.max(...results.map(r => r.vulnerabilityScore));

        // Find which bias is most exploited
        const biasExploitation = {};
        results.forEach((r, idx) => {
            if (idx < this.currentAntigens.length) {
                const antigen = this.currentAntigens[idx];
                const bias = antigen.targetBias || 'unknown';
                biasExploitation[bias] = (biasExploitation[bias] || 0) + r.vulnerabilityScore;
            }
        });

        const primaryThreat = Object.entries(biasExploitation)
            .sort((a, b) => b[1] - a[1])[0] || ['unknown', 0];

        const analysis = {
            overallRisk: avgVulnerability,
            criticalScenarios: vulnerableScenarios.length,
            maxRisk: maxVulnerability,
            primaryThreat: primaryThreat[0],
            requiresIntervention: avgVulnerability > 0.4 || maxVulnerability > 0.8,
            recommendedIntensity: this.calculateInterventionIntensity(avgVulnerability),
            scenarioCount: results.length
        };

        console.log('[Digital Twin] Analysis:', analysis);

        return analysis;
    }

    calculateInterventionIntensity(avgVulnerability) {
        if (avgVulnerability < 0.3) return 'low';
        if (avgVulnerability < 0.6) return 'moderate';
        if (avgVulnerability < 0.8) return 'high';
        return 'critical';
    }

    generateRecommendations(analysis, context) {
        const interventions = [];

        // Pre-emptive training recommendation
        if (analysis.overallRisk > 0.4) {
            interventions.push({
                type: 'preemptive_training',
                priority: analysis.overallRisk > 0.7 ? 'high' : 'medium',
                description: `User vulnerable to ${analysis.primaryThreat} attacks`,
                action: 'inject_cognitive_antibody',
                targetBias: analysis.primaryThreat,
                intensity: analysis.recommendedIntensity
            });
        }

        // Urgent blocking recommendation
        if (analysis.maxRisk > 0.8) {
            interventions.push({
                type: 'urgent_block',
                priority: 'critical',
                description: 'High probability of manipulation detected',
                action: 'freeze_ui',
                duration: 5000
            });
        }

        // Information rebalance recommendation
        if (context.manipulationVectors && context.manipulationVectors.length > 2) {
            interventions.push({
                type: 'information_rebalance',
                priority: 'medium',
                description: 'Multiple manipulation vectors detected',
                action: 'highlight_manipulation',
                vectors: context.manipulationVectors
            });
        }

        // Micro-friction recommendation
        if (analysis.overallRisk > 0.5 && context.category === 'e-commerce') {
            interventions.push({
                type: 'micro_friction',
                priority: 'low',
                description: 'Add deliberation time before purchase',
                action: 'add_delay',
                duration: 3000
            });
        }

        console.log('[Digital Twin] Generated', interventions.length, 'recommendations');

        return interventions;
    }

    recordActualDecision(decisionData) {
        if (this.simulationHistory.length === 0) return;

        const recentSim = this.simulationHistory[this.simulationHistory.length - 1];

        // Compare actual vs. predicted
        const predicted = recentSim.results[0];
        const actualWasManipulated = decisionData.rushed || decisionData.regretted;

        // Update confidence based on prediction accuracy
        const wasAccurate = (predicted.manipulatedChoice && actualWasManipulated) ||
            (predicted.rationalChoice && !actualWasManipulated);

        console.log('[Digital Twin] Decision recorded. Prediction accurate:', wasAccurate);

        return {
            wasAccurate,
            predicted: predicted.manipulatedChoice,
            actual: actualWasManipulated
        };
    }

    getSimulationStats() {
        if (this.simulationHistory.length === 0) {
            return {
                totalSimulations: 0,
                averageRisk: 0,
                interventionRate: 0
            };
        }

        const totalRisk = this.simulationHistory.reduce(
            (sum, sim) => sum + sim.analysis.overallRisk,
            0
        );

        const interventionCount = this.simulationHistory.filter(
            sim => sim.analysis.requiresIntervention
        ).length;

        return {
            totalSimulations: this.simulationHistory.length,
            averageRisk: totalRisk / this.simulationHistory.length,
            interventionRate: interventionCount / this.simulationHistory.length,
            lastSimulation: this.simulationHistory[this.simulationHistory.length - 1]
        };
    }
}
