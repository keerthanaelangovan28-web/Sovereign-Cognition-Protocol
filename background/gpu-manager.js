/**
 * GPU Manager - WebGPU pipeline orchestration
 * Handles WebGPU initialization, buffer management, and simulation execution
 */

import { WebGPUPipelineManager } from '../lib/webgpu/pipeline-manager.js';

export class GPUManager {
    constructor() {
        this.pipelineManager = null;
        this.isGPUAvailable = false;
        this.fallbackMode = false;
    }

    async initialize() {
        console.log('[GPU] Initializing WebGPU...');

        if (!('gpu' in navigator)) {
            console.warn('[GPU] WebGPU not supported in this browser');
            this.fallbackMode = true;
            return false;
        }

        try {
            this.pipelineManager = new WebGPUPipelineManager();
            this.isGPUAvailable = await this.pipelineManager.initialize();

            if (!this.isGPUAvailable) {
                console.warn('[GPU] WebGPU adapter not available, using CPU fallback');
                this.fallbackMode = true;
            } else {
                console.log('[GPU] WebGPU initialized successfully');
            }

            return this.isGPUAvailable;
        } catch (error) {
            console.error('[GPU] Initialization error:', error);
            this.fallbackMode = true;
            return false;
        }
    }

    async executeSimulation(userProfile, antigens, context) {
        if (this.isGPUAvailable && !this.fallbackMode) {
            return await this.executeGPUSimulation(userProfile, antigens, context);
        } else {
            return await this.executeCPUFallback(userProfile, antigens, context);
        }
    }

    async executeGPUSimulation(userProfile, antigens, context) {
        console.log('[GPU] Running WebGPU simulation with', antigens.length, 'antigens');

        try {
            // Create buffers for this simulation
            this.pipelineManager.createBuffers(userProfile, antigens);

            // Execute parallel simulation
            const results = await this.pipelineManager.executeSimulation();

            console.log('[GPU] Simulation complete, processed', results.length, 'scenarios');
            return {
                method: 'gpu',
                scenarioCount: results.length,
                results: results,
                executionTime: performance.now()
            };
        } catch (error) {
            console.error('[GPU] Simulation error, falling back to CPU:', error);
            this.fallbackMode = true;
            return await this.executeCPUFallback(userProfile, antigens, context);
        }
    }

    async executeCPUFallback(userProfile, antigens, context) {
        console.log('[GPU] Running CPU fallback simulation (reduced scenario count)');

        const startTime = performance.now();
        const results = [];

        // Reduced to 8 scenarios instead of 64 for CPU performance
        const reducedAntigens = antigens.slice(0, 8);

        for (let i = 0; i < reducedAntigens.length; i++) {
            const antigen = reducedAntigens[i];
            const outcome = this.simulateDecisionCPU(antigen, userProfile);
            results.push({
                scenarioId: i,
                vulnerabilityScore: outcome.vulnerabilityScore,
                manipulatedChoice: outcome.manipulated,
                rationalChoice: outcome.rational,
                immunityGap: outcome.immunityGap
            });
        }

        const executionTime = performance.now() - startTime;
        console.log('[GPU] CPU simulation complete in', executionTime.toFixed(2), 'ms');

        return {
            method: 'cpu',
            scenarioCount: results.length,
            results: results,
            executionTime: executionTime
        };
    }

    simulateDecisionCPU(antigen, userProfile) {
        // Simple decision simulation logic (mirrors WGSL shader logic)

        // Get target bias value
        const biasMap = {
            'lossAversion': userProfile.biasDimensions.lossAversion.score,
            'scarcityBias': userProfile.biasDimensions.scarcityBias.score,
            'authorityBias': userProfile.biasDimensions.authorityBias.score,
            'socialProof': userProfile.biasDimensions.socialProof.score,
            'urgencyResponse': userProfile.biasDimensions.urgencyResponse.score
        };

        const targetBias = antigen.targetBias || 'scarcityBias';
        const biasValue = biasMap[targetBias] || 0.5;

        // Calculate manipulation strength
        const intensity = antigen.intensity || 0.5;
        const contextRisk = antigen.contextRisk || 0.5;
        const manipulationStrength = intensity * biasValue * contextRisk;

        // Apply cognitive factors
        const decisionInertia = 0.5; // Could come from profile
        const riskTolerance = 0.5;
        const cognitiveLoadCapacity = 0.7;

        const inertiaResistance = decisionInertia * 0.5;
        const cognitiveFactor = 1.0 - (cognitiveLoadCapacity * 0.3);

        // Sigmoid activation
        const sigmoid = (x) => 1.0 / (1.0 + Math.exp(-x));

        // Calculate manipulated choice probability
        const manipulatedProbability = sigmoid(
            (manipulationStrength * 4.0) - inertiaResistance - (riskTolerance * 0.5)
        ) * cognitiveFactor;

        // Rational choice is inverse
        const rationalProbability = (1.0 - manipulatedProbability) * 0.8 + 0.1;

        // Determine outcomes
        const wouldBeManipulated = manipulatedProbability > 0.6;
        const wouldBeRational = rationalProbability > manipulatedProbability;

        // Immunity gap
        const immunityGap = wouldBeRational ? 0.0 : manipulatedProbability;

        // Vulnerability score
        const vulnerabilityScore = immunityGap * intensity;

        return {
            vulnerabilityScore: vulnerabilityScore,
            manipulated: wouldBeManipulated,
            rational: wouldBeRational,
            immunityGap: immunityGap
        };
    }

    getStatus() {
        return {
            gpuAvailable: this.isGPUAvailable,
            fallbackMode: this.fallbackMode,
            method: this.fallbackMode ? 'cpu' : 'gpu'
        };
    }
}
