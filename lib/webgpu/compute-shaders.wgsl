// WGSL Compute Shader for Cognitive Defense Simulation
// Simulates 64 parallel decision scenarios to predict user vulnerability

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
  type_id: f32,           // 0=scarcity, 1=urgency, 2=social, 3=authority
  intensity: f32,         // 0.0 to 1.0
  target_bias: f32,       // Which bias dimension (0-4)
  context_risk: f32,      // Page category risk (0-1)
}

struct SimulationResult {
  vulnerability_score: f32,
  manipulated: f32,       // 1.0 if user would fall for it, 0.0 otherwise
  rational_choice: f32,   // 1.0 if rational choice made
  immunity_gap: f32       // How much training needed (0-1)
}

@group(0) @binding(0)
var<storage, read> user_model: UserModel;

@group(0) @binding(1)
var<storage, read> antigens: array<Antigen, 64>;

@group(0) @binding(2)
var<storage, read_write> results: array<SimulationResult, 64>;

// Sigmoid activation for decision boundary
fn sigmoid(x: f32) -> f32 {
  return 1.0 / (1.0 + exp(-x));
}

// Simulate decision under manipulation
fn simulateDecision(antigen: Antigen, model: UserModel) -> vec3<f32> {
  var manipulated_probability: f32 = 0.0;
  var rational_probability: f32 = 0.0;
  
  // Get target bias value
  var bias_value: f32 = 0.0;
  let target = u32(antigen.target_bias);
  
  if (target == 0u) { bias_value = model.loss_aversion; }
  else if (target == 1u) { bias_value = model.scarcity_bias; }
  else if (target == 2u) { bias_value = model.authority_bias; }
  else if (target == 3u) { bias_value = model.social_proof; }
  else if (target == 4u) { bias_value = model.urgency_response; }
  else { bias_value = 0.5; }
  
  // Manipulation effectiveness = intensity * target_bias_match * context
  let manipulation_strength = antigen.intensity * bias_value * antigen.context_risk;
  
  // Decision inertia resists sudden changes
  let inertia_resistance = model.decision_inertia * 0.5;
  
  // Cognitive load reduces resistance
  let cognitive_factor = 1.0 - (model.cognitive_load_capacity * 0.3);
  
  // Calculate manipulated choice probability
  manipulated_probability = sigmoid(
    (manipulation_strength * 4.0) - inertia_resistance - (model.risk_tolerance * 0.5)
  ) * cognitive_factor;
  
  // Rational choice is inverse but never zero
  rational_probability = (1.0 - manipulated_probability) * 0.8 + 0.1;
  
  // Determine outcomes
  let would_be_manipulated = manipulated_probability > 0.6;
  let would_be_rational = rational_probability > manipulated_probability;
  
  // Immunity gap = how vulnerable user is to this specific attack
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
  
  // Guard against out-of-bounds
  if (idx >= 64u) {
    return;
  }
  
  let antigen = antigens[idx];
  let outcomes = simulateDecision(antigen, user_model);
  
  // Calculate final vulnerability score (0-1)
  let vuln_score = outcomes.z * antigen.intensity;
  
  results[idx] = SimulationResult(
    vuln_score,      // vulnerability_score
    outcomes.x,      // manipulated (1.0 or 0.0)
    outcomes.y,      // rational_choice (1.0 or 0.0)
    outcomes.z       // immunity_gap
  );
}
