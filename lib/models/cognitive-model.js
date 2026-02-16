/**
 * Cognitive Model - User's psychological vulnerability profile
 * Tracks 5 core bias dimensions and decision patterns
 */

class CognitiveProfile {
    constructor(initialData = null) {
        if (initialData) {
            Object.assign(this, initialData);
        } else {
            this.biasDimensions = {
                lossAversion: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                scarcityBias: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                authorityBias: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                socialProof: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                urgencyResponse: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() }
            };
            this.decisionHistory = [];
            this.stressBaseline = {
                typingSpeed: 0,
                mouseSpeed: 0,
                hesitation: 0
            };
        }
    }

    /**
     * Update bias dimensions based on observed behavior
     */
    updateFromBehavior(behavioralSnapshot) {
        const typingVariance = this.calculateVariance(behavioralSnapshot.typingPattern || []);
        const mouseVariance = this.calculateTrajectoryEntropy(behavioralSnapshot.mousePath || []);

        // Map behavioral patterns to bias dimensions
        if (typingVariance > 0.7) {
            this.adjustBias('urgencyResponse', 0.05);
        }

        if (mouseVariance > 0.6) {
            this.adjustBias('lossAversion', 0.03);
        }

        // Hesitation patterns indicate decision difficulty
        if (behavioralSnapshot.hesitationCount > 3) {
            this.adjustBias('scarcityBias', 0.02);
        }

        // Update confidence based on consistency
        this.updateConfidence();
    }

    adjustBias(biasName, delta) {
        if (this.biasDimensions[biasName]) {
            this.biasDimensions[biasName].score += delta;
            this.biasDimensions[biasName].score = this.clamp(
                this.biasDimensions[biasName].score,
                0,
                1
            );
            this.biasDimensions[biasName].lastUpdated = Date.now();
        }
    }

    /**
     * Get the user's primary vulnerability
     */
    getPrimaryVulnerability() {
        const entries = Object.entries(this.biasDimensions);
        const sorted = entries.sort((a, b) => b[1].score - a[1].score);
        return {
            name: sorted[0][0],
            score: sorted[0][1].score,
            confidence: sorted[0][1].confidence
        };
    }

    /**
     * Get top N vulnerabilities
     */
    getTopVulnerabilities(n = 3) {
        const entries = Object.entries(this.biasDimensions);
        const sorted = entries.sort((a, b) => b[1].score - a[1].score);
        return sorted.slice(0, n).map(([name, data]) => ({
            name,
            score: data.score,
            confidence: data.confidence
        }));
    }

    /**
     * Record a decision for history
     */
    recordDecision(decision) {
        this.decisionHistory.push({
            timestamp: Date.now(),
            context: decision.context,
            choice: decision.choice,
            wasManipulated: decision.wasManipulated,
            confidenceAtTime: this.getPrimaryVulnerability().confidence
        });

        // Keep only last 50 decisions
        if (this.decisionHistory.length > 50) {
            this.decisionHistory.shift();
        }
    }

    /**
     * Update confidence scores based on prediction accuracy
     */
    updateConfidence() {
        // Increase confidence if recent decisions are consistent
        const recentDecisions = this.decisionHistory.slice(-10);
        if (recentDecisions.length < 3) return;

        const consistency = this.calculateConsistency(recentDecisions);

        Object.keys(this.biasDimensions).forEach(key => {
            const current = this.biasDimensions[key].confidence;
            this.biasDimensions[key].confidence = this.clamp(
                current + (consistency * 0.05),
                0.1,
                1.0
            );
        });
    }

    /**
     * Calculate behavioral variance (simplified)
     */
    calculateVariance(data) {
        if (data.length < 2) return 0;

        const mean = data.reduce((a, b) => a + b, 0) / data.length;
        const squaredDiffs = data.map(x => Math.pow(x - mean, 2));
        const variance = squaredDiffs.reduce((a, b) => a + b, 0) / data.length;

        return Math.sqrt(variance);
    }

    /**
     * Calculate mouse trajectory entropy (simplified)
     */
    calculateTrajectoryEntropy(mousePath) {
        if (mousePath.length < 2) return 0;

        let totalDistance = 0;
        let directDistance = 0;

        for (let i = 1; i < mousePath.length; i++) {
            const dx = mousePath[i].x - mousePath[i - 1].x;
            const dy = mousePath[i].y - mousePath[i - 1].y;
            totalDistance += Math.sqrt(dx * dx + dy * dy);
        }

        if (mousePath.length > 1) {
            const first = mousePath[0];
            const last = mousePath[mousePath.length - 1];
            const dx = last.x - first.x;
            const dy = last.y - first.y;
            directDistance = Math.sqrt(dx * dx + dy * dy);
        }

        // Entropy as ratio of actual path to direct path
        return directDistance > 0 ? totalDistance / directDistance : 0;
    }

    /**
     * Calculate decision consistency
     */
    calculateConsistency(decisions) {
        // Simple heuristic: how often does user make same type of choice
        const manipulatedCount = decisions.filter(d => d.wasManipulated).length;
        const ratio = manipulatedCount / decisions.length;

        // Consistency is how close we are to either extreme (always or never)
        return Math.abs(ratio - 0.5) * 2;
    }

    /**
     * Clamp value between min and max
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /**
     * Serialize for storage or transmission
     */
    toJSON() {
        return {
            biasDimensions: this.biasDimensions,
            decisionHistory: this.decisionHistory,
            stressBaseline: this.stressBaseline
        };
    }

    /**
     * Get immunity score (0-100)
     */
    getImmunityScore() {
        // Lower bias scores = higher immunity
        const avgBias = Object.values(this.biasDimensions)
            .reduce((acc, dim) => acc + dim.score, 0) / 5;

        const avgConfidence = Object.values(this.biasDimensions)
            .reduce((acc, dim) => acc + dim.confidence, 0) / 5;

        // Immunity = (1 - avgBias) * avgConfidence * 100
        return Math.round((1 - avgBias) * avgConfidence * 100);
    }
}
