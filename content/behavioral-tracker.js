/**
 * Behavioral Tracker - "Cognitive Seismograph"
 * Tracks micro-behavioral patterns: mouse movement, keyboard dynamics, hesitation
 */

class BehavioralTracker {
    constructor() {
        this.mouseData = [];
        this.keyboardData = [];
        this.hesitations = [];
        this.corrections = 0;
        this.isTracking = false;
        this.lastMousePos = { x: 0, y: 0, timestamp: 0 };
        this.lastKeyTime = 0;
        this.maxDataPoints = 100; // Keep last 100 points
    }

    start() {
        if (this.isTracking) return;

        console.log('[Behavioral Tracker] Starting tracking...');

        // Mouse movement tracking
        document.addEventListener('mousemove', this.handleMouseMove.bind(this), { passive: true });

        // Keyboard dynamics tracking
        document.addEventListener('keydown', this.handleKeyDown.bind(this), { passive: true });
        document.addEventListener('keyup', this.handleKeyUp.bind(this), { passive: true });

        // Click hesitation detection
        document.addEventListener('mousedown', this.handleMouseDown.bind(this), { passive: true });

        this.isTracking = true;
        console.log('[Behavioral Tracker] Tracking active');
    }

    stop() {
        this.isTracking = false;
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        document.removeEventListener('mousedown', this.handleMouseDown);
        console.log('[Behavioral Tracker] Tracking stopped');
    }

    handleMouseMove(event) {
        const now = performance.now();
        const pos = { x: event.clientX, y: event.clientY, timestamp: now };

        // Calculate velocity if we have previous position
        if (this.lastMousePos.timestamp > 0) {
            const dt = now - this.lastMousePos.timestamp;
            if (dt > 0) {
                const dx = pos.x - this.lastMousePos.x;
                const dy = pos.y - this.lastMousePos.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const velocity = distance / dt;

                this.mouseData.push({
                    x: pos.x,
                    y: pos.y,
                    velocity,
                    timestamp: now
                });
            }
        }

        this.lastMousePos = pos;

        // Keep only recent data
        if (this.mouseData.length > this.maxDataPoints) {
            this.mouseData.shift();
        }
    }

    handleKeyDown(event) {
        const now = performance.now();

        // Track time between keystrokes (typing rhythm)
        const timeSinceLastKey = this.lastKeyTime > 0 ? now - this.lastKeyTime : 0;

        // Detect corrections (backspace/delete)
        if (event.key === 'Backspace' || event.key === 'Delete') {
            this.corrections++;
        }

        this.keyboardData.push({
            key: event.key,
            timestamp: now,
            interval: timeSinceLastKey,
            isCorrection: event.key === 'Backspace' || event.key === 'Delete'
        });

        this.lastKeyTime = now;

        // Keep only recent data
        if (this.keyboardData.length > this.maxDataPoints) {
            this.keyboardData.shift();
        }
    }

    handleKeyUp(event) {
        // Could track key hold duration if needed
    }

    handleMouseDown(event) {
        const now = performance.now();

        // Detect hesitation: mouse stopped near clickable element
        const target = event.target;
        if (this.isClickableElement(target)) {
            // Calculate hover time (simplified: time since last mouse movement)
            const timeSinceMovement = this.lastMousePos.timestamp > 0
                ? now - this.lastMousePos.timestamp
                : 0;

            if (timeSinceMovement > 500) { // > 500ms hover = hesitation
                this.hesitations.push({
                    element: this.getElementInfo(target),
                    hoverTime: timeSinceMovement,
                    timestamp: now
                });
            }
        }
    }

    isClickableElement(element) {
        const clickableTags = ['A', 'BUTTON', 'INPUT', 'SELECT'];
        const clickableRole = element.getAttribute('role');

        return clickableTags.includes(element.tagName) ||
            clickableRole === 'button' ||
            clickableRole === 'link' ||
            element.onclick !== null;
    }

    getElementInfo(element) {
        return {
            tag: element.tagName,
            id: element.id,
            class: element.className,
            text: element.textContent ? element.textContent.substring(0, 50) : ''
        };
    }

    getSnapshot() {
        const now = performance.now();
        const recentWindow = 5000; // Last 5 seconds

        // Filter recent data
        const recentMouse = this.mouseData.filter(d => now - d.timestamp < recentWindow);
        const recentKeys = this.keyboardData.filter(d => now - d.timestamp < recentWindow);
        const recentHesitations = this.hesitations.filter(h => now - h.timestamp < recentWindow);

        // Calculate metrics
        const avgMouseVelocity = recentMouse.length > 0
            ? recentMouse.reduce((sum, d) => sum + d.velocity, 0) / recentMouse.length
            : 0;

        const mouseVariance = this.calculateVariance(recentMouse.map(d => d.velocity));

        const avgTypingSpeed = recentKeys.length > 1
            ? this.calculateTypingSpeed(recentKeys)
            : 0;

        const typingPattern = recentKeys.map(k => k.interval);

        return {
            avgMouseVelocity,
            mouseVariance,
            mousePath: recentMouse.map(d => ({ x: d.x, y: d.y })),
            avgTypingSpeed,
            typingPattern,
            hesitationCount: recentHesitations.length,
            correctionCount: this.corrections,
            timestamp: now
        };
    }

    calculateVariance(data) {
        if (data.length < 2) return 0;

        const mean = data.reduce((a, b) => a + b, 0) / data.length;
        const squaredDiffs = data.map(x => Math.pow(x - mean, 2));
        const variance = squaredDiffs.reduce((a, b) => a + b, 0) / data.length;

        return Math.sqrt(variance);
    }

    calculateTypingSpeed(keyData) {
        if (keyData.length < 2) return 0;

        const totalTime = keyData[keyData.length - 1].timestamp - keyData[0].timestamp;
        const keyCount = keyData.length;

        // Characters per minute
        return totalTime > 0 ? (keyCount / totalTime) * 60000 : 0;
    }

    reset() {
        this.mouseData = [];
        this.keyboardData = [];
        this.hesitations = [];
        this.corrections = 0;
    }
}
