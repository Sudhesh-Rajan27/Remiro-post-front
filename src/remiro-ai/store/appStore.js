// src/store/appStore.js
// Centralised reactive state for the Remiro AI app

export const initialCareerBrain = {
  identityStructure: {
    archetype: 'Strategic Builder',
    stabilityIndex: 92,
    confidenceScore: 88,
    coreAnchors: ['Systems Thinking', 'Impact Scale'],
  },
  capabilityStructure: {
    'Technical Execution': 95,
    'System Design': 80,
    'GTM Strategy': 15,
    'User Psychology': 60,
    'Cross-functional Auth': 50,
  },
  motivationDrivers: {
    primary: 'Strategic Product Ownership',
    intrinsicScore: 88,
    burnoutRisk: 12,
  },
  constraintStructure: {
    autonomy: 'High Requirement',
    location: 'Remote/Hybrid',
    compensation: '150k+',
    currentViolation: 'Low Autonomy',
  },
  trajectoryState: {
    currentRole: 'Senior Frontend Engineer',
    velocity: 'Stagnating',
    healthScore: 84,
  },
  environmentAlignment: {
    compatibility: 45,
    warning: 'Current workplace violates core autonomy constraint.',
  },
  strategicCoherence: { score: 70 },
};

export const initialSystemState = {
  tokens: 10.0,
  identityData: {
    completion: 65,
    matrix: [
      { id: 'professional_bg', name: 'Professional Background & Skills', completed: true, agent: 'Capability & Growth Engineer' },
      { id: 'personality', name: 'Big 5 Personality Trait Mapping', completed: true, agent: 'Core Identity Architect' },
      { id: 'cognitive_style', name: 'Cognitive Style & Flow States', completed: true, agent: 'Core Identity Architect' },
      { id: 'motivation', name: 'Intrinsic Motivation Drivers', completed: false, agent: 'Purpose & Motivation Navigator' },
      { id: 'constraints', name: 'Environment Constraints & Dealbreakers', completed: false, agent: 'Workplace Dynamics & Culture Coach' },
      { id: 'north_star', name: '10-Year Strategic North Star', completed: false, agent: 'Grand Strategy Director' },
    ],
  },
  coreAgents: [
    { name: 'Orchestrator Node', icon: 'Cpu' },
    { name: 'Core Identity Architect', icon: 'Fingerprint' },
    { name: 'Purpose & Motivation Navigator', icon: 'Compass' },
    { name: 'Grand Strategy Director', icon: 'Map' },
    { name: 'Capability & Growth Engineer', icon: 'Wrench' },
    { name: 'Workplace Dynamics Coach', icon: 'Users' },
    { name: 'Career CMO', icon: 'Megaphone' },
  ],
};

// ---- Signal Interpreter ----
export function interpretSignal(userInput) {
  const lower = userInput.toLowerCase();
  if (lower.includes('gap')) return { category: 'tool_trigger', tool: 'gap', agent: 'Capability & Growth Engineer', icon: 'Wrench' };
  if (lower.includes('resume') || lower.includes('cv')) return { category: 'tool_trigger', tool: 'resume', agent: 'Career CMO', icon: 'Megaphone' };
  if (lower.includes('cover letter') || lower.includes('narrative')) return { category: 'tool_trigger', tool: 'cover-letter', agent: 'Career CMO', icon: 'Megaphone' };
  if (lower.includes('simulate') || lower.includes('path')) return { category: 'tool_trigger', tool: 'trajectory', agent: 'Grand Strategy Director', icon: 'Map' };
  if (/who am i|strengths|weakness|archetype|personality|flow state/.test(lower)) return { category: 'identity', agent: 'Core Identity Architect', icon: 'Fingerprint' };
  if (/purpose|motivation|why|values|interest|bored/.test(lower)) return { category: 'motivation', agent: 'Purpose & Motivation Navigator', icon: 'Compass' };
  if (/learn|study|course|skill|improve/.test(lower)) return { category: 'capability', agent: 'Capability & Growth Engineer', icon: 'Wrench' };
  if (/quit|leave|new job|pivot|transition|move|plan|10 years/.test(lower)) return { category: 'trajectory', agent: 'Grand Strategy Director', icon: 'Map' };
  if (/resume|cv|cover letter|portfolio|apply|interview|brand|linkedin/.test(lower)) return { category: 'market', agent: 'Career CMO', icon: 'Megaphone' };
  if (/burnt out|manager|culture|boss|team|remote|stress|conflict/.test(lower)) return { category: 'environment', agent: 'Workplace Dynamics Coach', icon: 'Users' };
  return { category: 'general', agent: 'Orchestrator Node', icon: 'Cpu' };
}

// ---- Capability Engine ----
export function analyzeCapabilityGap(targetRole, capabilityStructure) {
  const targets = {
    'Product Manager': { 'Technical Execution': 70, 'System Design': 60, 'GTM Strategy': 85, 'User Psychology': 80, 'Cross-functional Auth': 90 },
    'Staff Engineer': { 'Technical Execution': 98, 'System Design': 95, 'GTM Strategy': 30, 'User Psychology': 50, 'Cross-functional Auth': 80 },
    Founder: { 'Technical Execution': 80, 'System Design': 70, 'GTM Strategy': 90, 'User Psychology': 85, 'Cross-functional Auth': 85 },
  };
  const reqs = targets[targetRole] || targets['Product Manager'];
  const gaps = {};
  for (const skill in reqs) {
    const diff = reqs[skill] - (capabilityStructure[skill] || 0);
    if (diff > 0) gaps[skill] = diff;
  }
  const biggestGap = Object.keys(gaps).reduce((a, b) => (gaps[a] > gaps[b] ? a : b), '');
  const pathway =
    biggestGap === 'GTM Strategy'
      ? ['Data Analytics', 'User Psychology', 'Market Sizing (Current)', 'Pricing Strategy', 'GTM Execution']
      : ['Theory', 'Sandbox Project', 'Cross-functional Collab', 'Live Implementation'];
  return { missingCapabilities: gaps, learningPathway: pathway, timeEstimate: '6 Months' };
}

// ---- Trajectory Engine ----
export function simulateTrajectory(targetRole, timeHorizon, riskTolerance, careerBrain) {
  const gaps = analyzeCapabilityGap(targetRole, careerBrain.capabilityStructure).missingCapabilities;
  const totalGap = Object.values(gaps).reduce((a, b) => a + b, 0);
  let baseProb = 100 - totalGap * 0.5;
  if (riskTolerance > 70) baseProb -= 10;
  if (baseProb < 10) baseProb = 10;
  const nodes = [{ month: 0, title: careerBrain.trajectoryState.currentRole, desc: 'Current State.', type: 'current' }];
  if (timeHorizon > 12) {
    nodes.push({ month: Math.floor(timeHorizon / 2), title: 'Capability Acquisition Phase', desc: `Bridging ${Object.keys(gaps).length} identified structural gaps via 70-20-10 learning loop.`, type: 'transition' });
  }
  nodes.push({ month: timeHorizon, title: targetRole, desc: `Probability of success: ${Math.round(baseProb)}%. Alignment with archetype: High.`, type: 'target' });
  return { probability: Math.round(baseProb), nodes, targetRole };
}

// ---- Gemini API ----
export async function callGemini(sysPrompt, userPrompt) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: sysPrompt }] },
  };
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      let aiText = data.candidates[0].content.parts[0].text;
      aiText = aiText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return aiText;
    } catch (e) {
      if (i === 4) return `<p>Error communicating with Cognitive Core. Ensure your VITE_GEMINI_API_KEY is set in the .env file.</p>`;
      await new Promise((r) => setTimeout(r, Math.pow(2, i) * 1000));
    }
  }
}
