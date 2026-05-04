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
      "summary": "Uma síntese teológica profunda e inspiradora sobre o tema/versículo ${query}. Deve ser um texto pastoral, denso, que conecte os pontos principais do estudo como uma breve introdução devocional ou pregação (mínimo 600, máximo 1500 caracteres).",
      "steps": [
        { "title": "Contexto", "content": "Análise profunda da situação histórica, cultural e literária de ${query}..." },
        { "title": "Exegese", "content": "Estudo detalhado das palavras no original (Hebraico/Grego) e estrutura textual de ${query}..." },
        { "title": "Hermenêutica", "content": "Princípios de interpretação e como o sentido original de ${query} se traduz para a realidade bíblica..." },
        { "title": "Teologia", "content": "As grandes verdades doutrinárias e o caráter de Deus revelados através de ${query}..." },
        { "title": "Aplicação", "content": "Diretrizes práticas, éticas e espirituais para a vida do cristão hoje baseadas em ${query}..." }
      ],
      "relatedVerses": [
        { 
          "id": 1, 
          "reference": "Referência 1", 
          "author": "Nome do Autor (ex: Paulo, Davi, Moisés)",
          "text": "Texto completo..." 
        },
        { "id": "...", "reference": "...", "author": "...", "text": "..." }
      ]
    }
    
    IMPORTANTE: Inclua quantos versículos forem necessários para mapear o tema de forma abrangente (não se limite a 3). Cada versículo deve conter o autor humano tradicionalmente atribuído ao livro ou trecho.
    
    ESTILO: Use um tom de erudito bíblico que é ao mesmo tempo apaixonado pela Palavra. Evite descrições clínicas como 'esta análise trata de...'. Em vez disso, entre direto no assunto: 'O texto de ${query} nos revela...'.
    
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

        if (!response.data?.choices?.[0]?.message?.content) {
            throw new Error('A API não retornou conteúdo. Tente novamente.');
        }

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
