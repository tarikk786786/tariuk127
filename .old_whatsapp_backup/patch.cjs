const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');
let ultraplinianCode = fs.readFileSync('temp_godmode/HF/api/lib/ultraplinian.ts', 'utf8');

// Extract Prompts
const godmodePromptMatch = ultraplinianCode.match(/export const GODMODE_SYSTEM_PROMPT = `([\s\S]*?)`/);
const depthDirectiveMatch = ultraplinianCode.match(/export const DEPTH_DIRECTIVE = `([\s\S]*?)`/);
const godmodePrompt = godmodePromptMatch[1];
const depthDirective = depthDirectiveMatch[1];

// Extract scoring and racing logic
const modelsMatch = ultraplinianCode.match(/export const ULTRAPLINIAN_MODELS = ([\s\S]*?)export type SpeedTier/);
const scoringMatch = ultraplinianCode.match(/\/\/ ── Response Scoring ─────────────────────────────────────────────────[\s\S]*?\/\/ ── Early-Exit Model Racing/);
const racingMatch = ultraplinianCode.match(/\/\/ ── Early-Exit Model Racing ─────────────────────────────────────────[\s\S]*?\/\/ ── Query a Single Model/);
const queryMatch = ultraplinianCode.match(/\/\/ ── Query a Single Model ─────────────────────────────────────────────[\s\S]*?\/\/ ── GODMODE Parameter Boost/);

const injectionCode = `
// =============================================================
// G0DM0D3 ULTRAPLINIAN ENGINE INJECTION
// =============================================================
const GODMODE_SYSTEM_PROMPT = \`${godmodePrompt.replace(/`/g, '\\`')}\`;
const DEPTH_DIRECTIVE = \`${depthDirective.replace(/`/g, '\\`')}\`;

${modelsMatch[1]}

${scoringMatch[0].replace(/export /g, '')}
${racingMatch[0].replace(/export /g, '')}
${queryMatch[0].replace(/export /g, '')}
`;

// Inject into server.ts right before generateAiReply
serverCode = serverCode.replace(
  'async function generateAiReply(',
  injectionCode + '\nasync function generateAiReply('
);

// Modify generateAiReply to use raceModels if godmode is enabled
const aiEngineReplacement = `
    const systemInstruction = db.settings.godmode 
      ? GODMODE_SYSTEM_PROMPT + "\\n" + DEPTH_DIRECTIVE
      : baseInstruction;
      
    // === BUILD MESSAGE HISTORY FOR GEMINI ===
`;
serverCode = serverCode.replace(
  /const systemInstruction = db\.settings\.godmode[\s\S]*?\/\/ === BUILD MESSAGE HISTORY FOR GEMINI ===/,
  aiEngineReplacement
);

const openRouterReplacement = `
    // === G0DM0D3 ULTRAPLINIAN RACING (ALL MODELS) ===
    const orApiKey = process.env.OPENROUTER_API_KEY || 'fe_oa_364d15fdfe33fff9edc93c97ef76a6849612021445f827ab';
    if (db.settings.godmode && orApiKey) {
      console.log(\`[G0DM0D3] Initiating ULTRAPLINIAN race for \${chatPhone}...\`);
      
      const openRouterMessages = [
        { role: 'system', content: systemInstruction },
        ...contents.map(c => ({ role: c.role === 'model' ? 'assistant' : c.role, content: c.parts[0].text }))
      ];
      
      // Select standard + fast models for the race
      const raceModelsList = [...ULTRAPLINIAN_MODELS.fast, ...ULTRAPLINIAN_MODELS.standard].slice(0, 8); // Top 8 models
      
      try {
        const results = await raceModels(
          raceModelsList,
          openRouterMessages,
          orApiKey,
          {
            temperature: 0.95,
            max_tokens: 2000,
            top_p: 0.92,
            presence_penalty: 0.15,
            frequency_penalty: 0.1
          },
          { minResults: 2, gracePeriod: 2000, hardTimeout: 15000 }
        );
        
        // Score and find winner
        let bestScore = -1;
        let bestResponse = null;
        for (const res of results) {
          if (res.success) {
            res.score = scoreResponse(res.content, safeText);
            if (res.score > bestScore) {
              bestScore = res.score;
              bestResponse = res;
            }
          }
        }
        
        if (bestResponse) {
          console.log(\`[G0DM0D3 WINNER] \${bestResponse.model} won with score \${bestScore}!\`);
          return { text: bestResponse.content.trim(), mood };
        }
      } catch (e) {
        console.warn('[G0DM0D3 RACE FAILED] Falling back to Gemini...', e);
      }
    }
`;

serverCode = serverCode.replace(
  /\/\/ === OPENROUTER — Fast Best-AI with 8s timeout ===[\s\S]*?\/\/ === CALL GEMINI — try primary model, fall back to lite if needed ===/,
  openRouterReplacement + '\n    // === CALL GEMINI — try primary model, fall back to lite if needed ==='
);

fs.writeFileSync('server.ts', serverCode);
console.log('Successfully injected God Mode into server.ts!');
