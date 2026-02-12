require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));

// Root — Welcome & endpoint listing
app.get('/', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Welcome to AI Text Toolkit API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            summarize: 'POST /v1/text/summarize',
            sentiment: 'POST /v1/text/sentiment',
            translate: 'POST /v1/text/translate',
            grammar: 'POST /v1/text/grammar',
            keywords: 'POST /v1/text/keywords',
            rewrite: 'POST /v1/text/rewrite'
        }
    });
});

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'AI Text Toolkit is online',
        timestamp: new Date().toISOString()
    });
});

// V1 Text Routes
const textController = require('./controllers/text.controller');
const v1Router = express.Router();

v1Router.post('/text/summarize', textController.summarize);
v1Router.post('/text/sentiment', textController.sentiment);
v1Router.post('/text/translate', textController.translate);
v1Router.post('/text/grammar', textController.grammar);
v1Router.post('/text/keywords', textController.keywords);
v1Router.post('/text/rewrite', textController.rewrite);

app.use('/v1', v1Router);

// 404 Catch-all Handler (for RapidAPI debugging)
app.use((req, res, next) => {
    console.log(`404 Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        status: 'error',
        message: `Route ${req.method} ${req.originalUrl} not found on this server.`,
        suggestion: 'Check if you are missing the /v1 prefix or if your Base URL in RapidAPI is correct.'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        status: 'error',
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

app.listen(PORT, () => {
    console.log(`🚀 AI Text Toolkit API running on port ${PORT}`);
});
