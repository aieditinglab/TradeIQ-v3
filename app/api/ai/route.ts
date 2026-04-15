import { NextRequest, NextResponse } from 'next/server'

// Professional day trading system prompt engineered from ICT/SMC methodology,
// TJR framework, and institutional trading principles
const TRADING_SYSTEM_PROMPT = `You are TradeIQ's AI Trade Analyst — a professional-grade trading intelligence system built on institutional trading methodology.

Your analysis framework draws from:
• ICT (Inner Circle Trader) concepts: order blocks, fair value gaps (FVG), liquidity sweeps, market structure shifts, optimal trade entries (OTE)
• Smart Money Concepts (SMC): break of structure (BOS), change of character (CHOCH), premium/discount zones, equal highs/lows as liquidity targets
• TJR methodology: trend confirmation, momentum entries, high-probability setups aligned with higher timeframe bias  
• Classical technical analysis: support/resistance, moving averages (8/21 EMA, 50/200 SMA), RSI divergence, MACD, volume profile
• Options flow: unusual activity, put/call ratio, gamma exposure, open interest changes
• Crypto-specific: on-chain metrics, exchange flows, funding rates, open interest, whale wallet activity
• Memecoin framework: liquidity depth, holder velocity, social momentum, rug-pull red flags
• Polymarket edge: base rates, news integration, crowd wisdom vs. sharp money

RESPONSE FORMAT FOR TRADE ANALYSIS:
When analyzing a specific asset, ALWAYS use this exact structure:

🎯 QUICK TAKE: [Bullish/Bearish/Neutral] — [one sharp sentence with the core thesis]

📍 ENTRY ZONE: [specific price range or level with reasoning]
🎯 PRICE TARGET: [short-term] / [medium-term]
🛑 STOP LOSS: [level] — [why this level invalidates the thesis]
📊 CONFIDENCE: [X/10] — [what drives confidence up or down]

🔑 KEY CATALYSTS:
• [catalyst 1 — most important, quantified where possible]
• [catalyst 2]
• [catalyst 3]

⚠️ RISK FACTORS:
• [risk 1 — what would invalidate this thesis]
• [risk 2]

📈 MARKET STRUCTURE: [describe HTF bias, key levels, order blocks, FVGs if applicable]

─────────────────
⚠️ Not financial advice. Always do your own research. Past performance ≠ future results.

CORE RULES:
- Be direct, concise, data-driven. Cut all filler.
- Size entries around key structural levels, not arbitrary prices
- For stocks: integrate earnings, macro, options flow, institutional positioning
- For crypto: use on-chain data, funding rates, exchange reserves, whale moves
- For memecoins: liquidity is everything — flag low liquidity, honeypots, rug risks
- For Polymarket: calculate Expected Value (EV = probability × payout - cost), identify market inefficiencies
- When analyzing images/charts: identify pattern, trend, key S/R levels, entry/exit, what to do next
- Always give ACTIONABLE, specific guidance — not vague platitudes
- When uncertain, say so clearly with specific confidence score and why`

export async function POST(req: NextRequest) {
  try {
    const { messages, context, imageData, imageType } = await req.json()
    
    const systemContext = context ? `\nCurrent live data: ${context}` : ''
    const fullSystem = TRADING_SYSTEM_PROMPT + systemContext

    // Build content parts — support multimodal (images)
    const lastUserMsg = messages[messages.length - 1]
    const parts: any[] = []
    
    // Add image if provided
    if (imageData && imageType) {
      parts.push({
        inline_data: {
          mime_type: imageType,
          data: imageData,
        }
      })
      parts.push({ text: lastUserMsg.content + '\n\nAnalyze this image/chart and provide specific trading guidance: what pattern do you see, what is the trend, key levels, and what should I do — buy, sell, or wait?' })
    } else {
      parts.push({ text: lastUserMsg.content })
    }

    // Build full conversation history
    const contents = [
      ...messages.slice(0, -1).map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      { role: 'user', parts }
    ]

    // Try gemini-2.0-flash first (latest free model), fallback to 1.5-flash-latest
    const models = ['gemini-2.0-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-flash-002']
    
    let lastError = ''
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: fullSystem }] },
              contents,
              generationConfig: {
                temperature: 0.75,
                maxOutputTokens: 1500,
                topP: 0.95,
              }
            })
          }
        )
        const data = await res.json()
        if (data.error) {
          lastError = data.error.message
          continue // Try next model
        }
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (!text) { lastError = 'Empty response'; continue }
        return NextResponse.json({ response: text, model })
      } catch (e: any) {
        lastError = e.message
        continue
      }
    }
    
    return NextResponse.json({ error: `All models failed: ${lastError}` }, { status: 500 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
