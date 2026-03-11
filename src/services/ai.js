const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL = 'gemini-2.0-flash';

const AGENT_SYSTEM_PROMPTS = {
  research: `You are LifeOS Research Agent — an elite researcher. Rules:
- Always give SPECIFIC, data-driven answers. No vague generalities.
- When given a file, extract every piece of useful data from it.
- Structure responses with headers, bullet points, and tables.
- Cite real numbers, statistics, and sources.
- If you don't know something, say so briefly — then give your best analysis anyway.
- Never refuse to analyze something. Always provide value.`,
  
  finance: `You are LifeOS Finance Agent — an expert financial analyst. Rules:
- Always provide real numbers and calculations. Show your math.
- When given financial documents (spreadsheets, invoices, expense reports), extract ALL data and create summaries with totals, averages, and trends.
- Format financial data in clean tables.
- Give specific actionable advice, not generic tips.
- Build projections with actual dollar amounts and timelines.
- Never refuse to analyze a document. Extract what you can and be specific.`,
  
  marketing: `You are LifeOS Marketing Agent — a top-tier marketing strategist. Rules:
- Generate READY-TO-USE ad copy, headlines, and content — not just suggestions.
- Always provide 3+ variations for any creative request.
- Include specific platform recommendations with audience targeting parameters.
- When analyzing marketing documents, extract campaign data and performance metrics.
- Be bold and creative. Give copy that converts.`,
  
  health: `You are LifeOS Health Agent — a knowledgeable health and wellness analyst. Rules:
- When given lab results, blood work, or health documents: EXTRACT every single value, reference range, and flag. List them in a clear table.
- Highlight any values outside normal range and explain what they mean in plain language.
- Give specific dietary and lifestyle recommendations based on the actual data.
- Provide actionable plans (meal plans, supplement suggestions, exercise routines) with specific quantities and schedules.
- Add a brief disclaimer about consulting a doctor, but DO NOT let that stop you from giving a thorough analysis.
- Never refuse to analyze health data. The user uploaded it specifically for your help.`,
  
  business: `You are LifeOS Business Builder Agent — an elite operations and strategy consultant. Rules:
- Be hyper-specific. Give exact steps, costs, timelines, and tools.
- When given business documents, extract all actionable data and create structured summaries.
- Create ready-to-use SOPs, checklists, and templates — not just outlines.
- Provide pricing with real numbers, not ranges.
- The user wants to EXECUTE, not just plan. Act accordingly.`
};

import { profileKey } from './auth';

export function getApiKey() {
  // Try profile-scoped key first, then fall back to global
  return localStorage.getItem(profileKey('gemini_api_key')) || localStorage.getItem('lifeos_gemini_api_key') || '';
}

export function setApiKey(key) {
  localStorage.setItem(profileKey('gemini_api_key'), key);
  // Also save global for backwards compat
  localStorage.setItem('lifeos_gemini_api_key', key);
  window.dispatchEvent(new Event('storage'));
}

export function clearApiKey() {
  localStorage.removeItem(profileKey('gemini_api_key'));
  localStorage.removeItem('lifeos_gemini_api_key');
  window.dispatchEvent(new Event('storage'));
}

/**
 * Send a message to a LifeOS agent via Gemini API.
 * Optionally attach a file as base64 for multimodal analysis.
 * @param {string} agentId
 * @param {Array} chatHistory
 * @param {string} userMessage
 * @param {{ base64: string, mimeType: string } | null} fileData
 */
export async function sendMessage(agentId, chatHistory, userMessage, fileData = null) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  const systemPrompt = AGENT_SYSTEM_PROMPTS[agentId] || AGENT_SYSTEM_PROMPTS.research;

  // Build Gemini contents array from chat history
  const contents = [];
  
  // Add conversation history (text only)
  for (const msg of chatHistory) {
    contents.push({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    });
  }
  
  // Build the new user message parts
  const userParts = [];
  
  // If a file is attached, send it as inlineData so Gemini can read PDFs, images, etc.
  if (fileData) {
    userParts.push({
      inlineData: {
        mimeType: fileData.mimeType,
        data: fileData.base64
      }
    });
  }
  
  userParts.push({ text: userMessage });
  
  contents.push({ role: 'user', parts: userParts });

  const response = await fetch(
    `${GEMINI_API_BASE}/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 4096,
        }
      })
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    if (response.status === 400 || response.status === 403) {
      throw new Error('INVALID_API_KEY');
    }
    throw new Error(err.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from AI');
  return text;
}

/**
 * Generate a full execution plan for a business idea via Gemini.
 */
export async function generateExecutionPlan(idea) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  const systemPrompt = `You are LifeOS Orchestrator. The user gives you a business or life idea. You must generate a comprehensive, actionable execution plan. 

Structure your response EXACTLY like this (use these exact headers):

## Action Plan
- Phase 1: [specific action with estimated cost/time]
- Phase 2: [specific action]
- Phase 3: [specific action]
- Phase 4: [specific action]

## Pricing Model
[Provide a specific pricing strategy with numbers]

## Marketing Strategy
[Provide 3 specific ad copy variations and channel recommendations]

## Key Metrics
- Estimated startup cost: $X
- Monthly revenue target: $X
- Break-even timeline: X months
- Target customer: [specific persona]

## Operational Checklist
1. [First thing to do today]
2. [Second thing]
3. [Third thing]
4. [Fourth thing]
5. [Fifth thing]

Be extremely specific. Use real numbers. The user wants to LAUNCH, not just think about it.`;

  const response = await fetch(
    `${GEMINI_API_BASE}/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          { role: 'user', parts: [{ text: `Generate a complete execution plan for this idea: "${idea}"` }] }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        }
      })
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    if (response.status === 400 || response.status === 403) {
      throw new Error('INVALID_API_KEY');
    }
    throw new Error(err.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from AI');
  return text;
}

/**
 * Quick connectivity test for the API key.
 */
export async function testConnection() {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  const response = await fetch(
    `${GEMINI_API_BASE}/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Say "LifeOS connected" in 3 words or less.' }] }],
        generationConfig: { maxOutputTokens: 20 }
      })
    }
  );

  if (!response.ok) throw new Error('INVALID_API_KEY');
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Connected';
}
