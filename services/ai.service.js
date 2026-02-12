const OpenAI = require('openai');

class AIService {
    constructor() {
        this.client = null;
        this.model = 'llama-3.3-70b-versatile';
    }

    getClient() {
        if (!this.client) {
            if (!process.env.OPENAI_API_KEY) {
                console.warn('Warning: OPENAI_API_KEY is missing. AI features will fail.');
                return null;
            }
            this.client = new OpenAI({
                apiKey: process.env.OPENAI_API_KEY,
                baseURL: "https://api.groq.com/openai/v1"
            });
        }
        return this.client;
    }

    /**
     * Summarize text with configurable length
     */
    async summarize(text, options = {}) {
        const { maxLength = 'medium' } = options;

        const lengthGuide = {
            short: 'in 1-2 sentences',
            medium: 'in a concise paragraph (3-5 sentences)',
            long: 'in a detailed summary (2-3 paragraphs)'
        };

        const prompt = `Summarize the following text ${lengthGuide[maxLength] || lengthGuide.medium}.

Text: """${text}"""

Return JSON format: {
    "summary": "the summarized text",
    "originalWordCount": number,
    "summaryWordCount": number,
    "compressionRatio": "percentage as string, e.g. 75%"
}`;

        return this._callAI(prompt);
    }

    /**
     * Analyze sentiment of text
     */
    async analyzeSentiment(text) {
        const prompt = `Analyze the sentiment of the following text. Be thorough and nuanced.

Text: """${text}"""

Return JSON format: {
    "sentiment": "positive" | "negative" | "neutral" | "mixed",
    "confidence": number between 0 and 1,
    "emotions": ["list of detected emotions, e.g. joy, anger, sadness, surprise, fear, disgust, trust, anticipation"],
    "explanation": "brief explanation of the sentiment analysis"
}`;

        return this._callAI(prompt);
    }

    /**
     * Translate text between languages
     */
    async translate(text, sourceLang, targetLang) {
        const sourceInstruction = sourceLang && sourceLang !== 'auto'
            ? `from ${sourceLang}`
            : '(auto-detect the source language)';

        const prompt = `Translate the following text ${sourceInstruction} to ${targetLang}. Preserve the original tone, style, and meaning as closely as possible.

Text: """${text}"""

Return JSON format: {
    "translatedText": "the translated text",
    "detectedLanguage": "the detected source language",
    "targetLanguage": "${targetLang}",
    "confidence": number between 0 and 1
}`;

        return this._callAI(prompt);
    }

    /**
     * Fix grammar and spelling
     */
    async fixGrammar(text) {
        const prompt = `Fix all grammar, spelling, and punctuation errors in the following text. Preserve the original meaning, tone, and style. Only fix actual errors.

Text: """${text}"""

Return JSON format: {
    "correctedText": "the corrected text",
    "corrections": [
        {
            "original": "the incorrect phrase",
            "corrected": "the corrected phrase",
            "type": "grammar" | "spelling" | "punctuation"
        }
    ],
    "changeCount": number of corrections made,
    "isCorrect": boolean (true if no corrections were needed)
}`;

        return this._callAI(prompt);
    }

    /**
     * Extract SEO keywords from text
     */
    async extractKeywords(text, count = 10) {
        const prompt = `Extract the top ${count} SEO-relevant keywords and key phrases from the following text. Rank them by relevance and search potential.

Text: """${text}"""

Return JSON format: {
    "keywords": [
        {
            "keyword": "the keyword or phrase",
            "relevance": number between 0 and 1,
            "searchPotential": "high" | "medium" | "low"
        }
    ],
    "primaryTopic": "the main topic of the text",
    "suggestedMetaDescription": "a suggested meta description for SEO (under 160 characters)"
}`;

        return this._callAI(prompt);
    }

    /**
     * Rewrite text in a different tone or style
     */
    async rewrite(text, tone = 'professional', style = 'default') {
        const prompt = `Rewrite the following text in a ${tone} tone${style !== 'default' ? ` with a ${style} style` : ''}. Preserve the core meaning but transform the expression.

Text: """${text}"""

Tone: ${tone}
${style !== 'default' ? `Style: ${style}` : ''}

Return JSON format: {
    "rewrittenText": "the rewritten text",
    "tone": "${tone}",
    "style": "${style}",
    "originalWordCount": number,
    "rewrittenWordCount": number
}`;

        return this._callAI(prompt);
    }

    /**
     * Internal method to call the AI with consistent settings
     */
    async _callAI(prompt) {
        try {
            const client = this.getClient();
            if (!client) throw new Error('AI client not initialized. Check OPENAI_API_KEY.');

            const response = await client.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a precise text processing assistant. Always respond with valid JSON only. No markdown, no extra text.'
                    },
                    { role: 'user', content: prompt }
                ],
                response_format: { type: 'json_object' },
                temperature: 0.3,
                max_tokens: 4096
            });

            return JSON.parse(response.choices[0].message.content);
        } catch (error) {
            console.error('AI Service Error:', error.message);
            throw new Error(`AI processing failed: ${error.message}`);
        }
    }
}

module.exports = new AIService();
