/**
 * Context Analyzer - Analyzes webpage for dark pattern indicators
 * Categorizes pages and detects manipulation vectors
 */

class ContextAnalyzer {
    constructor() {
        this.currentContext = null;
        this.scarcityPatterns = [
            /only \d+ left/i,
            /limited stock/i,
            /selling fast/i,
            /\d+% claimed/i,
            /ends in/i,
            /last chance/i,
            /almost gone/i,
            /limited time/i,
            /while supplies last/i
        ];

        this.urgencyPatterns = [
            /expires? (in|soon)/i,
            /hurry/i,
            /act now/i,
            /don't miss/i,
            /today only/i,
            /limited time/i,
            /offer ends/i
        ];

        this.socialProofPatterns = [
            /\d+ people (bought|purchased|viewing)/i,
            /\d+ (customers|users) (love|bought)/i,
            /bestseller/i,
            /most popular/i,
            /trending/i,
            /highly rated/i
        ];
    }

    async analyzeCurrentPage() {
        console.log('[Context Analyzer] Analyzing page:', window.location.href);

        const pageData = {
            url: window.location.href,
            domain: window.location.hostname,
            title: document.title,
            category: this.categorizePage(),
            forms: this.extractFormData(),
            buttons: this.extractButtonData(),
            textContent: this.extractKeyText(),
            hasTimer: this.detectCountdownTimers(),
            hasScarcityIndicators: this.detectScarcityText(),
            hasSocialProof: this.detectSocialProofElements(),
            hasUrgency: this.detectUrgencyText(),
            riskScore: 0
        };

        // Calculate risk score
        pageData.riskScore = this.calculateRiskScore(pageData);

        // Identify manipulation vectors
        pageData.manipulationVectors = this.getManipulationVectors(pageData);

        this.currentContext = pageData;
        return pageData;
    }

    getCurrentContext() {
        return this.currentContext || this.analyzeCurrentPage();
    }

    categorizePage() {
        const url = window.location.href.toLowerCase();
        const title = document.title.toLowerCase();

        if (url.includes('shop') || url.includes('store') || url.includes('product') ||
            url.includes('cart') || url.includes('checkout')) {
            return 'e-commerce';
        }

        if (url.includes('bank') || url.includes('login') || url.includes('account') ||
            url.includes('payment') || url.includes('billing')) {
            return 'financial';
        }

        if (url.includes('social') || url.includes('feed') || url.includes('profile') ||
            url.includes('facebook') || url.includes('twitter') || url.includes('instagram')) {
            return 'social';
        }

        if (url.includes('news') || url.includes('article') || url.includes('blog')) {
            return 'content';
        }

        return 'general';
    }

    extractFormData() {
        const forms = Array.from(document.querySelectorAll('form'));
        return forms.map(form => ({
            id: form.id,
            action: form.action,
            method: form.method,
            fieldCount: form.elements.length
        }));
    }

    extractButtonData() {
        const buttons = Array.from(document.querySelectorAll('button, input[type="submit"], a.btn, [role="button"]'));
        return buttons.slice(0, 20).map(btn => ({ // Limit to first 20
            text: btn.textContent.trim().substring(0, 100),
            id: btn.id,
            classes: btn.className,
            isVisible: this.isVisible(btn)
        }));
    }

    extractKeyText() {
        // Get main content text (avoid headers, footers, nav)
        const mainContent = document.querySelector('main, article, .content, #content') || document.body;
        const text = mainContent.textContent || '';
        return text.substring(0, 5000); // First 5000 chars
    }

    detectCountdownTimers() {
        // Look for timer elements (simplified detection)
        const timerSelectors = [
            '[class*="countdown"]',
            '[class*="timer"]',
            '[id*="countdown"]',
            '[id*="timer"]'
        ];

        for (const selector of timerSelectors) {
            if (document.querySelector(selector)) {
                return true;
            }
        }

        // Check for time patterns in text
        const timePattern = /\d+:\d+:\d+/;
        const bodyText = document.body.textContent;
        return timePattern.test(bodyText);
    }

    detectScarcityText() {
        const bodyText = document.body.innerText;
        return this.scarcityPatterns.some(pattern => pattern.test(bodyText));
    }

    detectSocialProofElements() {
        const bodyText = document.body.innerText;
        return this.socialProofPatterns.some(pattern => pattern.test(bodyText));
    }

    detectUrgencyText() {
        const bodyText = document.body.innerText;
        return this.urgencyPatterns.some(pattern => pattern.test(bodyText));
    }

    getManipulationVectors(pageData) {
        const vectors = [];

        if (pageData.hasTimer || pageData.hasUrgency) {
            vectors.push('urgency');
        }

        if (pageData.hasScarcityIndicators) {
            vectors.push('scarcity');
        }

        if (pageData.hasSocialProof) {
            vectors.push('social_proof');
        }

        // Check for authority indicators
        if (this.detectAuthorityElements()) {
            vectors.push('authority');
        }

        return vectors;
    }

    detectAuthorityElements() {
        const authorityPatterns = [
            /official/i,
            /verified/i,
            /certified/i,
            /government/i,
            /trusted by/i,
            /recommended by/i
        ];

        const bodyText = document.body.innerText;
        return authorityPatterns.some(pattern => pattern.test(bodyText));
    }

    calculateRiskScore(pageData) {
        let score = 0;

        // Category risk
        const categoryRisk = {
            'e-commerce': 0.6,
            'financial': 0.8,
            'social': 0.4,
            'content': 0.2,
            'general': 0.3
        };
        score += categoryRisk[pageData.category] || 0.3;

        // Manipulation vector risk
        if (pageData.hasTimer) score += 0.15;
        if (pageData.hasScarcityIndicators) score += 0.15;
        if (pageData.hasSocialProof) score += 0.1;
        if (pageData.hasUrgency) score += 0.1;

        // Normalize to 0-1
        return Math.min(score, 1.0);
    }

    isVisible(element) {
        return element.offsetWidth > 0 &&
            element.offsetHeight > 0 &&
            window.getComputedStyle(element).visibility !== 'hidden';
    }
}
