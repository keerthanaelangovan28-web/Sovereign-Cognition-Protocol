# 🛡️ Sovereign Cognition Protocol

**Cognitive Immune System for Browser Security**

A Chrome extension that acts as your personal cognitive defense system, protecting you from dark patterns and manipulation through real-time WebGPU-powered simulations and pre-emptive micro-interventions.

## 🎯 What It Does

Instead of blocking dark patterns *after* detection, Sovereign Cognition Protocol **pre-emptively trains** you to resist manipulation through:

1. **Behavioral Tracking** - Monitors your micro-behavioral patterns (mouse velocity, typing rhythm, hesitation)
2. **Vulnerability Analysis** - Builds a psychological profile identifying your cognitive biases
3. **Parallel Simulation** - Runs 64 WebGPU simulations predicting how you'd react to manipulation
4. **Micro-Interventions** - Delivers targeted "cognitive antibodies" 3-5 seconds before exposure

## 🏗️ Architecture

### Core Components

```
├── Background Layer (Service Worker)
│   ├── service-worker.js       # Main orchestrator
│   └── gpu-manager.js          # WebGPU pipeline manager
│
├── Content Layer (Injected into pages)
│   ├── content-script.js       # Main client coordinator
│   ├── behavioral-tracker.js   # "Cognitive Seismograph"
│   ├── context-analyzer.js     # Dark pattern detector
│   ├── cognitive-antigen-generator.js  # Synthetic attack generator
│   ├── digital-twin-arena.js   # Simulation orchestrator
│   └── antibody-injector.js    # Intervention delivery
│
└── Libraries
    ├── storage-manager.js      # IndexedDB operations
    ├── webgpu/
    │   ├── pipeline-manager.js # GPU buffer & shader management
    │   └── compute-shaders.wgsl # Parallel simulation shader
    └── models/
        ├── cognitive-model.js  # User psychological profile
        └── dark-pattern-library.json
```

## 🚀 Quick Start

### Prerequisites

- Chrome 120+ (for WebGPU support)
- Chrome Built-in AI (optional, for Gemini Nano)

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/sovereign-cognition-protocol.git
   cd sovereign-cognition-protocol
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Load extension in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `sovereign-cognition-protocol` directory

4. The extension icon will appear in your toolbar 🛡️

### Development

```bash
# Watch for changes (if using build system)
npm run watch

# Build for production
npm run build
```

## 🧠 How It Works

### The Cognitive Seismograph

The **Behavioral Tracker** monitors:
- **Mouse velocity & trajectory** - Detects stress and hesitation
- **Typing rhythm & speed** - Identifies urgency responses
- **Decision hesitation** - Tracks hover time before clicks
- **Correction patterns** - Counts backspaces and edits

### The Digital Twin

Uses WebGPU to run **64 parallel simulations** of your decision-making:

```wgsl
@compute @workgroup_size(64)
fn simulateCognitiveDefense() {
  // Each thread simulates one "what-if" scenario
  // Predicts: Will you fall for this dark pattern?
}
```

### The Antibody System

Delivers **5 types of micro-interventions**:

1. **Preemptive Training** - "You tend to act quickly on scarcity. This pressure is artificial."
2. **Urgent Blocking** - 10-second cooling-off period
3. **Micro-Friction** - "Do you really need this?"
4. **Information Rebalance** - Highlights hidden manipulation
5. **Reality Fork Visualization** - Shows parallel decision outcomes

## 🎨 Key Features

### ✅ Implemented (Core Logic)

- [x] Manifest V3 configuration
- [x] Service worker orchestration
- [x] IndexedDB storage with cognitive profile schema
- [x] Behavioral tracking (mouse, keyboard, hesitation)
- [x] Context analyzer (dark pattern detection)
- [x] Cognitive model with 5 bias dimensions:
  - Loss Aversion
  - Scarcity Bias
  - Authority Bias
  - Social Proof
  - Urgency Response
- [x] WebGPU pipeline manager with WGSL shaders
- [x] CPU fallback for non-WebGPU browsers
- [x] Antigen generator (synthetic dark patterns)
- [x] Digital twin simulation arena
- [x] Antibody injector (intervention delivery)
- [x] Basic popup UI
- [x] Settings/options page

### 🚧 UI Components (Not Yet Implemented)

- [ ] Immunity dashboard with charts
- [ ] Reality fork visualizer (split-screen comparison)
- [ ] Onboarding flow
- [ ] Intervention animations and styling

## 🔒 Privacy & Security

- **Zero external servers** - Everything runs locally
- **On-device processing** - WebGPU + Gemini Nano (optional)
- **No tracking** - Behavioral data auto-deletes after 24 hours
- **Transparent** - View all stored data in IndexedDB

## 📊 Tech Stack

| Component | Technology | Reason |
|-----------|-----------|--------|
| Extension Framework | Chrome Manifest V3 | Required for WebGPU |
| Compute Engine | WebGPU | 64 parallel sims at <5ms |
| AI (Optional) | Gemini Nano | On-device text generation |
| Storage | IndexedDB | Structured data, large capacity |
| UI | Vanilla JS + Shadow DOM | Lightweight, no deps |
| Shaders | WGSL | WebGPU Shading Language |

## 🧪 Testing

### Manual Testing

1. Visit a site with dark patterns (e.g., booking.com, shopping sites)
2. Open DevTools Console
3. Look for `[SCP]` logs showing:
   - Behavioral tracking
   - Context analysis
   - Simulation execution
   - Intervention delivery

### Check Extension Status

- Click extension icon to see:
  - Current immunity score
  - Simulation count
  - Intervention statistics
  - Page risk level

### WebGPU Verification

Open console and run:
```javascript
navigator.gpu ? console.log('✅ WebGPU available') : console.log('❌ CPU fallback')
```

## 🎯 Hackathon Demo Script

1. **Show Empty State** - Fresh install, immunity score ~50
2. **Browse Dark Pattern Site** - E-commerce with countdown timers
3. **Show Detection** - Console logs analyzing scarcity/urgency
4. **Trigger Simulation** - 64 scenarios run in <5ms
5. **Watch Intervention** - Antibody pops up pre-emptively
6. **Show Dashboard** - Immunity score improved to 75+

## 📁 Project Structure

```
sovereign-cognition-protocol/
├── manifest.json                 # MV3 configuration
├── package.json                  # Dependencies
├── background/                   # Service worker
│   ├── service-worker.js
│   └── gpu-manager.js
├── content/                      # Content scripts
│   ├── content-script.js
│   ├── behavioral-tracker.js
│   ├── context-analyzer.js
│   ├── cognitive-antigen-generator.js
│   ├── digital-twin-arena.js
│   └── antibody-injector.js
├── lib/                          # Core libraries
│   ├── storage-manager.js
│   ├── webgpu/
│   │   ├── pipeline-manager.js
│   │   └── compute-shaders.wgsl
│   └── models/
│       ├── cognitive-model.js
│       └── dark-pattern-library.json
├── popup/                        # Extension popup
│   ├── popup.html
│   ├── popup.js
│   └── styles.css
├── options/                      # Settings page
│   └── options.html
└── assets/                       # Icons, images
    └── icons/
```

## 🛠️ Implementation Notes

### WebGPU Fallback

If WebGPU is unavailable, the system automatically:
- Switches to CPU-based simulation
- Reduces scenario count from 64 to 8
- Maintains same API interface
- Performance: ~20-50ms instead of <5ms

### Gemini Nano Integration

Chrome Built-in AI is optional:
- Used for natural language antigen generation
- Falls back to template library if unavailable
- No API keys required
- Fully on-device

### Storage Schema

**Profile Store:**
```javascript
{
  id: 'current',
  biasDimensions: {
    lossAversion: { score: 0.5, confidence: 0.1 },
    scarcityBias: { score: 0.5, confidence: 0.1 },
    // ... 3 more
  },
  decisionHistory: [...],
  stressBaseline: { typingSpeed, mouseSpeed, hesitation }
}
```

**Simulation Store:** Last 100 simulations  
**Intervention Store:** All interventions with outcomes  
**Behavior Store:** Rolling 24-hour window

## 🔮 Future Enhancements

- [ ] Machine learning model training from decision history
- [ ] Cross-device profile sync
- [ ] Community-sourced dark pattern database
- [ ] Browser-agnostic WebExtension version
- [ ] Advanced visualization with D3.js
- [ ] A/B testing framework for interventions
- [ ] Accessibility improvements (screen reader support)

## 📝 License

MIT License - See LICENSE file

## 👥 Credits

Built as part of [Hackathon Name]

**Core Technologies:**
- WebGPU Compute Shaders
- Chrome Built-in AI (Gemini Nano)
- IndexedDB
- Chrome Extensions Manifest V3

---

**⚠️ Disclaimer:** This is a research prototype demonstrating cognitive security concepts. Always verify information independently and exercise critical thinking when browsing online.
