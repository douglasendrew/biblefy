const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const axios = require('axios');

const analyzeStudy = async (query, version = 'NVI') => {
    const prompt = `
    Você é um teólogo erudito e professor de hermenêutica bíblica. 
    Sua tarefa é realizar um estudo profundo sobre o seguinte tema ou versículo: "${query}".
    
    IMPORTANTE: O estudo deve ser focado EXCLUSIVAMENTE no tema ou versículo informado: "${query}". 
    Use a versão bíblica "${version}" para todas as citações e análises.
    
    Responda EXCLUSIVAMENTE em formato JSON VÁLIDO. 
    Estrutura obrigatória:
    {
      "title": "Título do Estudo",
      "summary": "Resumo geral focado no tema/versículo ${query} sob uma perspectiva bíblica (máximo 400 caracteres).",
      "steps": [
        { "title": "Contexto", "content": "Análise histórica e literária específica de ${query}..." },
        { "title": "Exegese", "content": "Análise do texto original e gramática de ${query}..." },
        { "title": "Hermenêutica", "content": "Princípios de interpretação de ${query}..." },
        { "title": "Teologia", "content": "Implicações doutrinárias de ${query}..." },
        { "title": "Aplicação", "content": "Como aplicar ${query} hoje..." }
      ],
      "relatedVerses": [
        { "id": 1, "reference": "Livro Cap:Ver", "text": "Texto do versículo na versão ${version}..." },
        { "id": 2, "reference": "Livro Cap:Ver", "text": "Texto do versículo na versão ${version}..." },
        { "id": 3, "reference": "Livro Cap:Ver", "text": "Texto do versículo na versão ${version}..." }
      ]
    }
    
    Atenção: Não inclua introduções, conclusões ou textos fora do JSON.
    `;

    try {
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: "openai/gpt-oss-120b:free",
            messages: [
                { role: "system", content: "Você é um assistente teológico que responde apenas em JSON estruturado focado no tema solicitado." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" },
            max_tokens: 3000
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Biblefy',
                'Content-Type': 'application/json'
            }
        });

        const content = response.data.choices[0].message.content;
        try {
            return JSON.parse(content);
        } catch (e) {
            console.error('Erro ao parsear JSON da IA:', content);
            throw new Error('A IA gerou um formato inválido. Por favor, tente novamente.');
        }
    } catch (error) {
        console.error('Erro na API do OpenRouter:', error.response?.data || error.message);
        throw error;
    }
};

app.post('/api/analyze', async (req, res) => {
    const { query, version } = req.body;
    if (!query) {
        return res.status(400).json({ error: "Query is required" });
    }
    
    try {
        const analysis = await analyzeStudy(query, version);
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
