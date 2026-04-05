const axios = require('axios');
require('dotenv').config();

/**
 * AI Service - Handles communication with LLM APIs (Gemini / OpenAI)
 * for ticket classification and resolution suggestions
 */
class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'gemini';
    this._cache = new Map(); // Simple in-memory cache
    this._cacheTTL = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Retry helper with exponential backoff for rate-limited requests
   */
  async _withRetry(fn, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (error) {
        const status = error.response?.status;
        if (status === 429 && i < retries - 1) {
          const delay = Math.pow(2, i) * 2000; // 2s, 4s, 8s
          console.log(`⏳ Rate limited, retrying in ${delay / 1000}s...`);
          await new Promise(r => setTimeout(r, delay));
        } else {
          throw error;
        }
      }
    }
  }

  /**
   * Cache helper — returns cached response if available
   */
  _getCached(key) {
    const entry = this._cache.get(key);
    if (entry && Date.now() - entry.time < this._cacheTTL) return entry.data;
    this._cache.delete(key);
    return null;
  }

  _setCache(key, data) {
    this._cache.set(key, { data, time: Date.now() });
  }

  /**
   * Classify a ticket based on its description
   * Returns: { category, priority, summary }
   */
  async classifyTicket(title, description) {
    const cacheKey = `classify:${title}:${description}`;
    const cached = this._getCached(cacheKey);
    if (cached) return cached;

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
      const result = this._parseJSON(response);
      this._setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('⚠️ AI Classification failed:', error.message);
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
    const cacheKey = `suggest:${ticket.id || ticket.title}`;
    const cached = this._getCached(cacheKey);
    if (cached) return cached;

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
      const result = this._parseJSON(response);
      this._setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('⚠️ AI API unavailable, using local fallback:', error.message);
      const fallback = this._generateLocalSuggestions(ticket);
      this._setCache(cacheKey, fallback);
      return fallback;
    }
  }

  /**
   * Local fallback: generates category-specific troubleshooting suggestions
   * when the AI API is unavailable (e.g. rate limited)
   */
  _generateLocalSuggestions(ticket) {
    const text = `${ticket.title} ${ticket.description}`.toLowerCase();
    const category = (ticket.category || 'Other').toLowerCase();

    const knowledgeBase = {
      hardware: {
        default: {
          steps: [
            'Step 1: Power cycle the device — turn it off completely, wait 30 seconds, then turn it back on.',
            'Step 2: Check all cable connections (power, display, peripherals) and reseat if loose.',
            'Step 3: Run built-in hardware diagnostics (e.g., Dell: F12 at boot → Diagnostics, HP: F2 at boot).',
            'Step 4: Check Device Manager for error indicators (yellow exclamation marks).',
            'Step 5: If the issue persists, document the hardware model, serial number, and exact symptoms for escalation.'
          ],
          estimated_time: '30-60 minutes',
          additional_notes: 'If hardware replacement is needed, the support engineer will arrange it through the procurement process.'
        },
        boot: {
          steps: [
            'Step 1: Perform a hard reset — unplug power, remove battery (if laptop), hold power button 15 seconds, reconnect and try booting.',
            'Step 2: Check if the display works by connecting an external monitor.',
            'Step 3: Listen for beep codes during boot — these indicate specific hardware failures.',
            'Step 4: Try booting into Safe Mode (press F8 / Shift+F8 during startup).',
            'Step 5: Run hardware diagnostics from the BIOS/UEFI menu.',
            'Step 6: If no display at all, this may indicate a failed GPU, motherboard, or RAM issue — escalate for hardware inspection.'
          ],
          estimated_time: '30-60 minutes',
          additional_notes: 'Black screen with power LED on often indicates a display/GPU issue or RAM failure. Try reseating RAM modules if possible.'
        },
        printer: {
          steps: [
            'Step 1: Power cycle the printer and check paper/toner levels.',
            'Step 2: Ensure the printer is connected (USB/Network) and shows online status.',
            'Step 3: Clear the print queue: open Services → restart Print Spooler.',
            'Step 4: Remove and re-add the printer in Settings → Devices → Printers.',
            'Step 5: Download and install the latest printer drivers from the manufacturer website.'
          ],
          estimated_time: '20-40 minutes',
          additional_notes: 'For network printers, ensure the printer IP has not changed. Check with the network team if needed.'
        }
      },
      software: {
        default: {
          steps: [
            'Step 1: Close the application completely and restart it.',
            'Step 2: Clear application cache and temporary files.',
            'Step 3: Check for pending application updates and install them.',
            'Step 4: Verify system requirements are met (RAM, disk space, OS version).',
            'Step 5: Try running the application as Administrator.',
            'Step 6: If crashing persists, uninstall and perform a clean reinstall of the application.'
          ],
          estimated_time: '20-45 minutes',
          additional_notes: 'Check Event Viewer (eventvwr.msc) for application error details before reinstalling.'
        },
        install: {
          steps: [
            'Step 1: Verify software license availability and approval from the IT team.',
            'Step 2: Check system requirements against the current machine specs.',
            'Step 3: Download the installer from the official/company-approved source.',
            'Step 4: Run the installer as Administrator and follow the setup wizard.',
            'Step 5: Restart the computer after installation if prompted.',
            'Step 6: Verify the application launches and activates successfully.'
          ],
          estimated_time: '30-60 minutes',
          additional_notes: 'Software installations may require admin approval. Ensure the request has been authorized before proceeding.'
        },
        crash: {
          steps: [
            'Step 1: Note the exact error message or crash dialog that appears.',
            'Step 2: Check Event Viewer → Windows Logs → Application for crash details.',
            'Step 3: Try launching the application in Safe Mode or Compatibility Mode.',
            'Step 4: Clear the application\'s local data/cache (AppData folder).',
            'Step 5: Check for conflicting software (antivirus, VPN, overlay apps).',
            'Step 6: Repair or reinstall the application if the above steps don\'t resolve the issue.'
          ],
          estimated_time: '30-60 minutes',
          additional_notes: 'Document the crash frequency and any patterns (e.g., crashes only when performing specific actions).'
        }
      },
      network: {
        default: {
          steps: [
            'Step 1: Run network diagnostics — open CMD and run: ping 8.8.8.8 and ping your-gateway-ip.',
            'Step 2: Flush DNS cache: open CMD as Admin → run ipconfig /flushdns.',
            'Step 3: Release and renew IP: ipconfig /release then ipconfig /renew.',
            'Step 4: Try disabling and re-enabling the network adapter in Network Connections.',
            'Step 5: Restart the router/switch if this affects multiple users in the same area.',
            'Step 6: Check with the network team if there are any ongoing outages or maintenance.'
          ],
          estimated_time: '15-30 minutes',
          additional_notes: 'If multiple users in the same area are affected, this may be an infrastructure issue — escalate immediately.'
        },
        vpn: {
          steps: [
            'Step 1: Restart the VPN client application completely.',
            'Step 2: Check your internet connection — ensure you can browse websites normally without VPN.',
            'Step 3: Try connecting to a different VPN server/gateway if available.',
            'Step 4: Temporarily disable Windows Firewall and any third-party firewall, then retry.',
            'Step 5: Clear VPN client cache/logs and attempt reconnection.',
            'Step 6: If on a home network, try restarting your router or switching to a mobile hotspot to rule out ISP issues.'
          ],
          estimated_time: '15-30 minutes',
          additional_notes: 'VPN timeouts are often caused by ISP blocking, firewall rules, or expired VPN certificates.'
        },
        slow: {
          steps: [
            'Step 1: Run a speed test at fast.com or speedtest.net to measure current bandwidth.',
            'Step 2: Check if the issue is WiFi-specific by testing with a wired Ethernet connection.',
            'Step 3: Close bandwidth-heavy applications (streaming, large downloads, cloud sync).',
            'Step 4: Flush DNS and reset Winsock: netsh winsock reset in Admin CMD.',
            'Step 5: Move closer to the WiFi router or switch to 5GHz band if available.',
            'Step 6: Report to the network team with speed test results for further investigation.'
          ],
          estimated_time: '15-30 minutes',
          additional_notes: 'Compare speed results with expected bandwidth. WiFi interference from nearby devices can significantly impact performance.'
        }
      },
      access: {
        default: {
          steps: [
            'Step 1: Verify the exact resource/system the user needs access to.',
            'Step 2: Check if the user\'s account is active and not locked out (Active Directory).',
            'Step 3: Verify the user\'s group memberships match the required access permissions.',
            'Step 4: Request access approval from the resource owner or manager if needed.',
            'Step 5: Grant the necessary permissions via Active Directory or the application\'s admin panel.',
            'Step 6: Have the user sign out and sign back in for group policy changes to take effect.'
          ],
          estimated_time: '15-30 minutes',
          additional_notes: 'Access changes may require manager approval per company security policy. Verify authorization before granting access.'
        }
      }
    };

    // Determine sub-category from keywords
    let subKey = 'default';
    if (category === 'hardware') {
      if (text.includes('boot') || text.includes('black screen') || text.includes('not turning on') || text.includes('power')) subKey = 'boot';
      else if (text.includes('printer') || text.includes('print')) subKey = 'printer';
    } else if (category === 'software') {
      if (text.includes('install') || text.includes('setup') || text.includes('request')) subKey = 'install';
      else if (text.includes('crash') || text.includes('crashing') || text.includes('not responding') || text.includes('freeze')) subKey = 'crash';
    } else if (category === 'network') {
      if (text.includes('vpn') || text.includes('remote') || text.includes('connection timed out')) subKey = 'vpn';
      else if (text.includes('slow') || text.includes('speed') || text.includes('buffering') || text.includes('lag')) subKey = 'slow';
    }

    const categoryData = knowledgeBase[category] || knowledgeBase.hardware;
    const result = categoryData[subKey] || categoryData.default;

    return {
      ...result,
      additional_notes: result.additional_notes + ' (Generated from local knowledge base — AI API was temporarily rate-limited.)'
    };
  }

  /**
   * Internal: Call the configured LLM API
   */
  async _callLLM(prompt) {
    return this._withRetry(() => {
      if (this.provider === 'gemini') {
        return this._callGemini(prompt);
      } else if (this.provider === 'openai') {
        return this._callOpenAI(prompt);
      }
      throw new Error(`Unknown AI provider: ${this.provider}`);
    });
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
