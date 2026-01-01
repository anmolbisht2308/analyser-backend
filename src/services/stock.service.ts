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

const analyzeStocks = async (symbols: string[]): Promise<StockAnalysisResult> => {
    const prompt = `
    Role: You are an Expert Financial Analyst and Stock Market Strategist with decades of experience.
    Task: Analyze the following list of stock symbols and identify the BEST investment opportunity.
    Stocks: ${symbols.join(', ')}

    Requirements:
    1. Perform a deep dive analysis on each stock using valid, up-to-date simulated data (or real knowledge if available).
    2. Compare them on key metrics: P/E Ratio, EPS Growth, RSI (Relative Strength Index), Market Cap, Volatility (Beta), and Recent Performance.
    3. Select the ONE single best stock ("Winner") for a medium-to-long term investment.
    4. Provide detailed reasoning for the choice.
    5. Analyze risks associated with the winner and others.
    
    Output Format: ONLY JSON. No markdown formatting.
    {
        "winner": "SYMBOL",
        "analysis": [
            {
                "symbol": "SYMBOL",
                "metrics": { "PE": "...", "EPS": "...", "RSI": "...", "Beta": "..." },
                "pros": ["..."],
                "cons": ["..."]
            }
        ],
        "reasoning": "Detailed explanation...",
        "riskAnalysis": "Risk assessment..."
    }
    `;

    try {
        const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: config.openRouter.model,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                response_format: { type: 'json_object' } // Request JSON output if supported
            },
            {
                headers: {
                    'Authorization': `Bearer ${config.openRouter.apiKey}`,
                    'HTTP-Referer': 'https://analyser.com', // Required by OpenRouter
                    'X-Title': 'Analyser Backend', // Optional
                    'Content-Type': 'application/json',
                },
            }
        );

        const content = response.data.choices[0].message.content;

        let result: StockAnalysisResult;
        try {
            // Handle cases where model might wrap json in markdown code blocks
            const jsonString = content.replace(/```json\n?|```/g, '').trim();
            result = JSON.parse(jsonString);
        } catch (parseError) {
            console.error('Failed to parse LLM response:', content);
            throw new Error('Failed to parse stock analysis result');
        }

        return result;

    } catch (error) {
        console.error('Stock analysis failed:', error);
        throw new Error('Failed to perform stock analysis');
    }
};

export default {
    analyzeStocks,
};
