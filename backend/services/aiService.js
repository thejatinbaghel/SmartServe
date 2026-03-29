const axios = require('axios');
require('dotenv').config();

/**
 * AI Service - Handles communication with LLM APIs (Gemini / OpenAI)
 * for ticket classification and resolution suggestions
 */
class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'gemini';
  }

  /**
   * Classify a ticket based on its description
   * Returns: { category, priority, summary }
   */
  async classifyTicket(title, description) {
    const prompt = `You are an IT service desk assistant.
Given this IT support ticket:
Title: ${title}
Description: ${description}

Classify the ticket into:
1. Category (Hardware, Software, Network, Access)
2. Priority (Low, Medium, High, Critical)
3. Short summary (1 line)

Return JSON only in this exact format:
{"category": "...", "priority": "...", "summary": "..."}`;

    try {
      const response = await this._callLLM(prompt);
      return this._parseJSON(response);
    } catch (error) {
      console.error('⚠️ AI Classification failed:', error.message);
      // Return sensible defaults if AI fails
      return {
        category: 'Other',
        priority: 'Medium',
        summary: title
      };
    }
  }

  /**
   * Generate resolution suggestions for a ticket
   * Returns: { steps: string[], estimated_time: string }
   */
  async suggestResolution(ticket) {
    const prompt = `You are an IT service desk assistant providing troubleshooting guidance.

Ticket Details:
- Title: ${ticket.title}
- Description: ${ticket.description}
- Category: ${ticket.category}
- Priority: ${ticket.priority}

Provide troubleshooting steps for this IT issue. Return JSON only in this exact format:
{
  "steps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
  "estimated_time": "X minutes/hours",
  "additional_notes": "Any additional context or warnings"
}`;

    try {
      const response = await this._callLLM(prompt);
      return this._parseJSON(response);
    } catch (error) {
      console.error('⚠️ AI Suggestion failed:', error.message);
      return {
        steps: ['Unable to generate AI suggestions at this time. Please try again later.'],
        estimated_time: 'Unknown',
        additional_notes: 'AI service temporarily unavailable.'
      };
    }
  }

  /**
   * Internal: Call the configured LLM API
   */
  async _callLLM(prompt) {
    if (this.provider === 'gemini') {
      return this._callGemini(prompt);
    } else if (this.provider === 'openai') {
      return this._callOpenAI(prompt);
    }
    throw new Error(`Unknown AI provider: ${this.provider}`);
  }

  /**
   * Call Google Gemini API
   */
  async _callGemini(prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new Error('Gemini API key not configured');
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
          responseMimeType: 'application/json'
        }
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      }
    );

    const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini API');
    return text;
  }

  /**
   * Call OpenAI API
   */
  async _callOpenAI(prompt) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key not configured');
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are an IT service desk assistant. Always respond in valid JSON only.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 1024
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        timeout: 30000
      }
    );

    const text = response.data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from OpenAI API');
    return text;
  }

  /**
   * Parse JSON from LLM response (handles markdown code blocks)
   */
  _parseJSON(text) {
    // Remove markdown code blocks if present
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.slice(7);
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.slice(3);
    }
    if (cleaned.endsWith('```')) {
      cleaned = cleaned.slice(0, -3);
    }
    cleaned = cleaned.trim();

    try {
      return JSON.parse(cleaned);
    } catch (error) {
      console.error('⚠️ Failed to parse AI response as JSON:', cleaned);
      throw new Error('Invalid JSON response from AI');
    }
  }
}

module.exports = new AIService();
