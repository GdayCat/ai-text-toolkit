const aiService = require('../services/ai.service');
const cacheService = require('../services/cache.service');

/**
 * POST /v1/text/summarize
 * Body: { text, length?: "short" | "medium" | "long" }
 */
exports.summarize = async (req, res) => {
    try {
        const { text, length } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });

        const cacheKey = cacheService.generateKey('summarize', { text, length });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.summarize(text, { maxLength: length || 'medium' });
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

/**
 * POST /v1/text/sentiment
 * Body: { text }
 */
exports.sentiment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });

        const cacheKey = cacheService.generateKey('sentiment', { text });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.analyzeSentiment(text);
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

/**
 * POST /v1/text/translate
 * Body: { text, targetLang, sourceLang?: "auto" }
 */
exports.translate = async (req, res) => {
    try {
        const { text, targetLang, sourceLang } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });
        if (!targetLang) return res.status(400).json({ status: 'fail', message: 'Missing required field: targetLang (e.g. "Spanish", "French", "Japanese")' });

        const cacheKey = cacheService.generateKey('translate', { text, targetLang, sourceLang });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.translate(text, sourceLang || 'auto', targetLang);
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

/**
 * POST /v1/text/grammar
 * Body: { text }
 */
exports.grammar = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });

        const cacheKey = cacheService.generateKey('grammar', { text });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.fixGrammar(text);
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

/**
 * POST /v1/text/keywords
 * Body: { text, count?: 10 }
 */
exports.keywords = async (req, res) => {
    try {
        const { text, count } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });

        const keywordCount = Math.min(Math.max(parseInt(count) || 10, 1), 30);

        const cacheKey = cacheService.generateKey('keywords', { text, count: keywordCount });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.extractKeywords(text, keywordCount);
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};

/**
 * POST /v1/text/rewrite
 * Body: { text, tone?: "professional", style?: "default" }
 * Tone options: professional, casual, formal, friendly, persuasive, academic, humorous
 * Style options: default, concise, detailed, creative, technical
 */
exports.rewrite = async (req, res) => {
    try {
        const { text, tone, style } = req.body;
        if (!text) return res.status(400).json({ status: 'fail', message: 'Missing required field: text' });

        const validTones = ['professional', 'casual', 'formal', 'friendly', 'persuasive', 'academic', 'humorous'];
        const validStyles = ['default', 'concise', 'detailed', 'creative', 'technical'];

        const selectedTone = validTones.includes(tone) ? tone : 'professional';
        const selectedStyle = validStyles.includes(style) ? style : 'default';

        const cacheKey = cacheService.generateKey('rewrite', { text, tone: selectedTone, style: selectedStyle });
        const cached = cacheService.get(cacheKey);
        if (cached) {
            return res.status(200).json({ status: 'success', data: cached, source: 'cache', timestamp: new Date().toISOString() });
        }

        const result = await aiService.rewrite(text, selectedTone, selectedStyle);
        cacheService.set(cacheKey, result);
        res.status(200).json({ status: 'success', data: result, source: 'live', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};
