/**
 * Storage Manager - IndexedDB operations for cognitive data
 * Manages user profile, simulation history, and behavioral data
 */

export class StorageManager {
    constructor() {
        this.dbName = 'SovereignCognitionDB';
        this.version = 1;
        this.db = null;
    }

    async initialize() {
        console.log('[Storage] Initializing IndexedDB...');

        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('[Storage] Database error:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('[Storage] Database initialized');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                console.log('[Storage] Upgrading database schema...');
                const db = event.target.result;

                // User profile store
                if (!db.objectStoreNames.contains('profile')) {
                    const profileStore = db.createObjectStore('profile', { keyPath: 'id' });

                    // Initialize default profile
                    const defaultProfile = {
                        id: 'current',
                        biasDimensions: {
                            lossAversion: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                            scarcityBias: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                            authorityBias: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                            socialProof: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() },
                            urgencyResponse: { score: 0.5, confidence: 0.1, lastUpdated: Date.now() }
                        },
                        decisionHistory: [],
                        stressBaseline: { typingSpeed: 0, mouseSpeed: 0, hesitation: 0 },
                        createdAt: Date.now(),
                        updatedAt: Date.now()
                    };

                    // Store will be populated on transaction completion
                    event.target.transaction.oncomplete = () => {
                        const transaction = db.transaction(['profile'], 'readwrite');
                        const store = transaction.objectStore('profile');
                        store.add(defaultProfile);
                    };
                }

                // Simulation history store
                if (!db.objectStoreNames.contains('simulations')) {
                    const simStore = db.createObjectStore('simulations', {
                        keyPath: 'id',
                        autoIncrement: true
                    });
                    simStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                // Intervention history store
                if (!db.objectStoreNames.contains('interventions')) {
                    const intStore = db.createObjectStore('interventions', {
                        keyPath: 'id',
                        autoIncrement: true
                    });
                    intStore.createIndex('timestamp', 'timestamp', { unique: false });
                    intStore.createIndex('outcome', 'outcome', { unique: false });
                }

                // Behavioral data store (temporary, last 24 hours)
                if (!db.objectStoreNames.contains('behavior')) {
                    const behaviorStore = db.createObjectStore('behavior', {
                        keyPath: 'timestamp'
                    });
                    behaviorStore.createIndex('domain', 'domain', { unique: false });
                }

                console.log('[Storage] Schema upgrade complete');
            };
        });
    }

    async saveProfile(profile) {
        if (!this.db) {
            console.error('[Storage] Database not initialized');
            return;
        }

        const transaction = this.db.transaction(['profile'], 'readwrite');
        const store = transaction.objectStore('profile');

        const updatedProfile = {
            ...profile,
            id: 'current',
            updatedAt: Date.now()
        };

        await store.put(updatedProfile);
        console.log('[Storage] Profile saved');
    }

    async getProfile() {
        if (!this.db) {
            console.error('[Storage] Database not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['profile'], 'readonly');
            const store = transaction.objectStore('profile');
            const request = store.get('current');

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async logSimulation(simulationData) {
        if (!this.db) return;

        const transaction = this.db.transaction(['simulations'], 'readwrite');
        const store = transaction.objectStore('simulations');

        // Keep only last 100 simulations
        const countRequest = store.count();
        countRequest.onsuccess = async () => {
            if (countRequest.result > 100) {
                // Delete oldest record
                const cursorRequest = store.openCursor();
                cursorRequest.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor) {
                        store.delete(cursor.primaryKey);
                    }
                };
            }
        };

        await store.add({
            ...simulationData,
            timestamp: Date.now()
        });

        console.log('[Storage] Simulation logged');
    }

    async logIntervention(interventionData) {
        if (!this.db) return;

        const transaction = this.db.transaction(['interventions'], 'readwrite');
        const store = transaction.objectStore('interventions');

        await store.add({
            ...interventionData,
            timestamp: Date.now()
        });

        console.log('[Storage] Intervention logged');
    }

    async logBehavior(behaviorData) {
        if (!this.db) return;

        const transaction = this.db.transaction(['behavior'], 'readwrite');
        const store = transaction.objectStore('behavior');

        const record = {
            ...behaviorData,
            timestamp: Date.now()
        };

        await store.add(record);
    }

    async cleanOldBehaviorData() {
        if (!this.db) return;

        const transaction = this.db.transaction(['behavior'], 'readwrite');
        const store = transaction.objectStore('behavior');
        const index = store.index('timestamp');

        const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago
        const range = IDBKeyRange.upperBound(cutoff);

        const request = index.openCursor(range);
        request.onsuccess = (event) => {
            const cursor = event.target.result;
            if (cursor) {
                store.delete(cursor.primaryKey);
                cursor.continue();
            }
        };

        console.log('[Storage] Old behavioral data cleaned');
    }

    async getStats() {
        if (!this.db) return null;

        return new Promise(async (resolve) => {
            const tx = this.db.transaction(['simulations', 'interventions'], 'readonly');
            const simStore = tx.objectStore('simulations');
            const intStore = tx.objectStore('interventions');

            const simulations = await this.getAllFromStore(simStore);
            const interventions = await this.getAllFromStore(intStore);

            const stats = {
                totalSimulations: simulations.length,
                totalInterventions: interventions.length,
                averageVulnerability: this.calculateAverageVulnerability(simulations),
                interventionEffectiveness: this.calculateEffectiveness(interventions),
                lastSimulation: simulations.length > 0 ? simulations[simulations.length - 1] : null
            };

            resolve(stats);
        });
    }

    getAllFromStore(store) {
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    calculateAverageVulnerability(simulations) {
        if (simulations.length === 0) return 0;

        const sum = simulations.reduce((acc, sim) => {
            return acc + (sim.analysis?.overallRisk || 0);
        }, 0);

        return sum / simulations.length;
    }

    calculateEffectiveness(interventions) {
        if (interventions.length === 0) return 0;

        const successful = interventions.filter(i =>
            i.outcome === 'action_taken' || i.outcome === 'completed'
        ).length;

        return successful / interventions.length;
    }
}
