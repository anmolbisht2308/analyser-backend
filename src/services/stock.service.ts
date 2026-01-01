import axios from 'axios';
import config from '../config/config';

interface StockAnalysisResult {
    winner: string;
    analysis: Array<{
        symbol: string;
        metrics: Record<string, any>;
        pros: string[];
        cons: string[];
    }>;
    reasoning: string;
    riskAnalysis: string;
}

const analyzeStocks = async (symbols: string[]): Promise<any> => {
    const prompt = `
    Role: Expert Financial Analyst.
    Task: Analyze these stocks: ${symbols.join(', ')}. Identify the BEST investment.
    
    Requirements:
    1. Compare on: P/E, EPS Growth, RSI, Market Cap, Beta.
    2. Select ONE "Winner".
    3. JSON ONLY OUTPUT. No simple text or markdown.

    Format:
    {
        "winner": "SYMBOL",
        "analysis": [
            {
                "symbol": "SYMBOL",
                "metrics": { "PE": "val", "EPS": "val", "RSI": "val", "Beta": "val" },
                "pros": ["short pro"],
                "cons": ["short con"]
            }
        ],
        "reasoning": "Concise justification.",
        "riskAnalysis": "Risk assessment."
    }
    `;

    try {
        if (config.openRouter.apiKey) {
            // OpenRouter API Call
            const response = await axios.post(
                'https://openrouter.ai/api/v1/chat/completions',
                {
                    model: 'google/gemini-2.0-flash-exp:free', // Fast & Free model
                    messages: [{ role: 'user', content: prompt }],
                    response_format: { type: 'json_object' },
                    stream: true
                },
                {
                    headers: {
                        'Authorization': `Bearer ${config.openRouter.apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': 'http://localhost:3000',
                    },
                    responseType: 'stream'
                }
            );
            return response.data;
        } else {
            // Local Ollama Fallback
            const response = await axios.post(
                `${config.ollama.host}/api/chat`,
                {
                    model: config.ollama.model,
                    messages: [{ role: 'user', content: prompt }],
                    format: 'json',
                    stream: true,
                },
                {
                    headers: { 'Content-Type': 'application/json' },
                    responseType: 'stream'
                }
            );
            return response.data;
        }

    } catch (error: any) {
        console.error('Analysis attempt failed:', error.message);
        throw new Error('Failed to perform stock analysis');
    }
};

export default {
    analyzeStocks,
};
