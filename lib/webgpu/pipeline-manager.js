/**
 * WebGPU Pipeline Manager
 * Manages WebGPU initialization, buffer creation, and shader execution
 */

export class WebGPUPipelineManager {
    constructor() {
        this.device = null;
        this.context = null;
        this.pipeline = null;
        this.buffers = {};
        this.isInitialized = false;
        this.shaderModule = null;
    }

    async initialize() {
        console.log('[WebGPU] Checking for WebGPU support...');

        if (!navigator.gpu) {
            console.warn('[WebGPU] WebGPU not supported in this browser');
            return false;
        }

        try {
            const adapter = await navigator.gpu.requestAdapter({
                powerPreference: 'high-performance'
            });

            if (!adapter) {
                console.warn('[WebGPU] No WebGPU adapter found');
                return false;
            }

            console.log('[WebGPU] Adapter obtained, requesting device...');
            this.device = await adapter.requestDevice();

            // Load shader module
            const shaderCode = await this.loadShaderCode();
            this.shaderModule = this.device.createShaderModule({ code: shaderCode });

            // Create compute pipeline
            this.pipeline = this.device.createComputePipeline({
                layout: 'auto',
                compute: {
                    module: this.shaderModule,
                    entryPoint: 'simulateCognitiveDefense'
                }
            });

            this.isInitialized = true;
            console.log('[WebGPU] Pipeline initialized successfully');
            return true;

        } catch (error) {
            console.error('[WebGPU] Initialization error:', error);
            return false;
        }
    }

    async loadShaderCode() {
        // In a real extension, this would load from chrome.runtime.getURL
        // For now, return inline shader code
        return `
// WGSL Compute Shader for Cognitive Simulation
struct UserModel {
  loss_aversion: f32,
  scarcity_bias: f32,
  authority_bias: f32,
  social_proof: f32,
  urgency_response: f32,
  decision_inertia: f32,
  risk_tolerance: f32,
  cognitive_load_capacity: f32,
}

struct Antigen {
  type_id: f32,
  intensity: f32,
  target_bias: f32,
  context_risk: f32,
}

struct SimulationResult {
  vulnerability_score: f32,
  manipulated: f32,
  rational_choice: f32,
  immunity_gap: f32,
}

@group(0) @binding(0)
var<storage, read> user_model: UserModel;

@group(0) @binding(1)
var<storage, read> antigens: array<Antigen, 64>;

@group(0) @binding(2)
var<storage, read_write> results: array<SimulationResult, 64>;

fn sigmoid(x: f32) -> f32 {
  return 1.0 / (1.0 + exp(-x));
}

fn simulateDecision(antigen: Antigen, model: UserModel) -> vec3<f32> {
  var bias_value: f32 = 0.0;
  let target = u32(antigen.target_bias);
  
  if (target == 0u) { bias_value = model.loss_aversion; }
  else if (target == 1u) { bias_value = model.scarcity_bias; }
  else if (target == 2u) { bias_value = model.authority_bias; }
  else if (target == 3u) { bias_value = model.social_proof; }
  else if (target == 4u) { bias_value = model.urgency_response; }
  else { bias_value = 0.5; }
  
  let manipulation_strength = antigen.intensity * bias_value * antigen.context_risk;
  let inertia_resistance = model.decision_inertia * 0.5;
  let cognitive_factor = 1.0 - (model.cognitive_load_capacity * 0.3);
  
  let manipulated_probability = sigmoid(
    (manipulation_strength * 4.0) - inertia_resistance - (model.risk_tolerance * 0.5)
  ) * cognitive_factor;
  
  let rational_probability = (1.0 - manipulated_probability) * 0.8 + 0.1;
  let would_be_manipulated = manipulated_probability > 0.6;
  let would_be_rational = rational_probability > manipulated_probability;
  let immunity_gap = select(manipulated_probability, 0.0, would_be_rational);
  
  return vec3<f32>(
    select(0.0, 1.0, would_be_manipulated),
    select(0.0, 1.0, would_be_rational),
    immunity_gap
  );
}

@compute @workgroup_size(64)
fn simulateCognitiveDefense(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let idx = global_id.x;
  
  if (idx >= 64u) { return; }
  
  let antigen = antigens[idx];
  let outcomes = simulateDecision(antigen, user_model);
  let vuln_score = outcomes.z * antigen.intensity;
  
  results[idx] = SimulationResult(
    vuln_score,
    outcomes.x,
    outcomes.y,
    outcomes.z
  );
}
    `;
    }

    createBuffers(userModel, antigens) {
        console.log('[WebGPU] Creating buffers...');

        // Clean up old buffers if they exist
        this.destroyBuffers();

        // Buffer 1: User cognitive model (32 bytes = 8 floats)
        const userModelArray = new Float32Array(8);
        userModelArray[0] = userModel.biasDimensions.lossAversion.score;
        userModelArray[1] = userModel.biasDimensions.scarcityBias.score;
        userModelArray[2] = userModel.biasDimensions.authorityBias.score;
        userModelArray[3] = userModel.biasDimensions.socialProof.score;
        userModelArray[4] = userModel.biasDimensions.urgencyResponse.score;
        userModelArray[5] = 0.5; // decision_inertia
        userModelArray[6] = 0.5; // risk_tolerance
        userModelArray[7] = 0.7; // cognitive_load_capacity

        this.buffers.userModel = this.device.createBuffer({
            size: userModelArray.byteLength,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
            mappedAtCreation: true
        });
        new Float32Array(this.buffers.userModel.getMappedRange()).set(userModelArray);
        this.buffers.userModel.unmap();

        // Buffer 2: Antigen scenarios (64 scenarios * 4 floats = 1024 bytes)
        const antigenArray = new Float32Array(64 * 4);
        const biasMap = {
            'lossAversion': 0,
            'scarcityBias': 1,
            'authorityBias': 2,
            'socialProof': 3,
            'urgencyResponse': 4
        };

        for (let i = 0; i < 64; i++) {
            const antigen = antigens[i % antigens.length];
            const baseIdx = i * 4;

            antigenArray[baseIdx + 0] = 0; // type_id (not used)
            antigenArray[baseIdx + 1] = antigen.intensity || 0.5;
            antigenArray[baseIdx + 2] = biasMap[antigen.targetBias] !== undefined
                ? biasMap[antigen.targetBias]
                : 1;
            antigenArray[baseIdx + 3] = antigen.contextRisk || 0.5;
        }

        this.buffers.antigens = this.device.createBuffer({
            size: antigenArray.byteLength,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
            mappedAtCreation: true
        });
        new Float32Array(this.buffers.antigens.getMappedRange()).set(antigenArray);
        this.buffers.antigens.unmap();

        // Buffer 3: Results (64 scenarios * 4 floats = 1024 bytes)
        this.buffers.results = this.device.createBuffer({
            size: 64 * 4 * 4,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
        });

        // Buffer 4: Readback buffer
        this.buffers.readback = this.device.createBuffer({
            size: 64 * 4 * 4,
            usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST
        });

        console.log('[WebGPU] Buffers created');
    }

    async executeSimulation() {
        if (!this.isInitialized) {
            throw new Error('Pipeline not initialized');
        }

        console.log('[WebGPU] Executing simulation...');
        const startTime = performance.now();

        const commandEncoder = this.device.createCommandEncoder();
        const computePass = commandEncoder.beginComputePass();

        // Create bind group
        const bindGroup = this.device.createBindGroup({
            layout: this.pipeline.getBindGroupLayout(0),
            entries: [
                { binding: 0, resource: { buffer: this.buffers.userModel } },
                { binding: 1, resource: { buffer: this.buffers.antigens } },
                { binding: 2, resource: { buffer: this.buffers.results } }
            ]
        });

        computePass.setPipeline(this.pipeline);
        computePass.setBindGroup(0, bindGroup);
        computePass.dispatchWorkgroups(1); // 64 threads in one workgroup
        computePass.end();

        // Copy results to readback buffer
        commandEncoder.copyBufferToBuffer(
            this.buffers.results, 0,
            this.buffers.readback, 0,
            64 * 4 * 4
        );

        this.device.queue.submit([commandEncoder.finish()]);

        // Read results
        await this.buffers.readback.mapAsync(GPUMapMode.READ);
        const resultsData = new Float32Array(this.buffers.readback.getMappedRange().slice(0));
        this.buffers.readback.unmap();

        const executionTime = performance.now() - startTime;
        console.log('[WebGPU] Simulation complete in', executionTime.toFixed(2), 'ms');

        return this.parseResults(resultsData);
    }

    parseResults(resultsArray) {
        const scenarios = [];

        for (let i = 0; i < 64; i++) {
            const baseIdx = i * 4;
            scenarios.push({
                scenarioId: i,
                vulnerabilityScore: resultsArray[baseIdx + 0],
                manipulatedChoice: resultsArray[baseIdx + 1] > 0.5,
                rationalChoice: resultsArray[baseIdx + 2] > 0.5,
                immunityGap: resultsArray[baseIdx + 3]
            });
        }

        return scenarios;
    }

    destroyBuffers() {
        if (this.buffers.userModel) this.buffers.userModel.destroy();
        if (this.buffers.antigens) this.buffers.antigens.destroy();
        if (this.buffers.results) this.buffers.results.destroy();
        if (this.buffers.readback) this.buffers.readback.destroy();
        this.buffers = {};
    }

    destroy() {
        this.destroyBuffers();
        if (this.device) {
            this.device.destroy();
        }
        this.isInitialized = false;
    }
}
