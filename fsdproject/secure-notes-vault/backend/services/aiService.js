// AI Service for processing natural language commands
// This service can work with OpenAI API or provide a fallback

export class AIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.useOpenAI = !!this.apiKey;
  }

  // Parse user command to determine intent
  parseCommand(command) {
    const lowerCommand = command.toLowerCase().trim();
    
    // Create note patterns
    if (lowerCommand.match(/create|make|add|new note|write/i)) {
      return { action: 'create', confidence: 0.9 };
    }
    
    // Edit note patterns
    if (lowerCommand.match(/edit|update|change|modify|fix/i)) {
      return { action: 'edit', confidence: 0.8 };
    }
    
    // Search patterns
    if (lowerCommand.match(/search|find|show|list|get|what|where/i)) {
      return { action: 'search', confidence: 0.85 };
    }
    
    // Delete patterns
    if (lowerCommand.match(/delete|remove|clear|erase/i)) {
      return { action: 'delete', confidence: 0.9 };
    }
    
    // Organize patterns
    if (lowerCommand.match(/organize|sort|group|categorize|tag/i)) {
      return { action: 'organize', confidence: 0.8 };
    }
    
    // Generate content
    if (lowerCommand.match(/generate|write|create content|make content|draft/i)) {
      return { action: 'generate', confidence: 0.85 };
    }
    
    // Default to search
    return { action: 'search', confidence: 0.5 };
  }

  // Extract note details from command
  extractNoteDetails(command, action) {
    const details = {
      title: null,
      content: null,
      category: null,
      tags: [],
      isEncrypted: false
    };

    // Extract title (usually after "create note" or "title:")
    const titleMatch = command.match(/(?:title|subject|about)[:\s]+(.+?)(?:\n|$|content|with)/i) ||
                       command.match(/(?:create|make|add|new)\s+note[:\s]+(.+?)(?:\n|$|about|with|content)/i) ||
                       command.match(/^(.+?)(?:\s+about|\s+with|\s+content|$)/i);
    
    if (titleMatch) {
      details.title = titleMatch[1].trim();
    }

    // Extract content
    const contentMatch = command.match(/(?:content|body|text|about|with|that|says)[:\s]+(.+)$/i) ||
                          command.match(/about\s+(.+)$/i);
    
    if (contentMatch) {
      details.content = contentMatch[1].trim();
    }

    // Extract category
    const categoryMatch = command.match(/(?:category|in|under)[:\s]+([a-z]+)/i);
    if (categoryMatch) {
      details.category = categoryMatch[1].trim();
    }

    // Extract tags
    const tagMatches = command.match(/#(\w+)/g);
    if (tagMatches) {
      details.tags = tagMatches.map(tag => tag.replace('#', ''));
    }

    // Check for encryption
    if (command.match(/encrypt|secure|private|secret/i)) {
      details.isEncrypted = true;
    }

    // If no explicit content but has description, use it as content
    if (!details.content && details.title && command.length > details.title.length + 20) {
      const parts = command.split(/title|subject|about/i);
      if (parts.length > 1) {
        details.content = parts.slice(1).join(' ').trim();
      }
    }

    return details;
  }

  // Generate content using AI (if OpenAI is available) or template
  async generateContent(prompt, notes = []) {
    if (this.useOpenAI && this.apiKey) {
      try {
        // Try to use native fetch (Node 18+) or require node-fetch
        let fetch;
        try {
          // Check if native fetch is available (Node 18+)
          if (globalThis.fetch) {
            fetch = globalThis.fetch;
          } else {
            // Try to import node-fetch
            const nodeFetch = await import('node-fetch');
            fetch = nodeFetch.default;
          }
        } catch (importError) {
          console.log('Fetch not available, using fallback content generation');
          return this.generateFallbackContent(prompt);
        }
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are a helpful assistant that creates and manages notes. Generate concise, well-structured content based on user requests.'
              },
              {
                role: 'user',
                content: `Context: User has ${notes.length} existing notes. ${prompt}`
              }
            ],
            max_tokens: 500,
            temperature: 0.7
          })
        });

        const data = await response.json();
        if (data.choices && data.choices[0]) {
          return data.choices[0].message.content.trim();
        }
      } catch (error) {
        console.error('OpenAI API error:', error.message);
        // Fall through to fallback
      }
    }

    // Fallback: Generate content based on prompt
    return this.generateFallbackContent(prompt);
  }

  // Fallback content generation
  generateFallbackContent(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    // Template-based generation
    if (lowerPrompt.includes('meeting')) {
      return `Meeting Notes:
- Date: ${new Date().toLocaleDateString()}
- Attendees: [To be filled]
- Agenda: [To be filled]
- Action Items: [To be filled]
- Notes: ${prompt}`;
    }
    
    if (lowerPrompt.includes('todo') || lowerPrompt.includes('task')) {
      return `Task List:
- [ ] ${prompt}
- [ ] [Add more tasks]`;
    }
    
    if (lowerPrompt.includes('idea') || lowerPrompt.includes('brainstorm')) {
      return `Idea: ${prompt}

Details:
- Concept: [Expand on the idea]
- Benefits: [List benefits]
- Implementation: [How to implement]
- Next Steps: [What to do next]`;
    }
    
    // Default response
    return `Note: ${prompt}

Additional Information:
[Add more details here]`;
  }

  // Process AI command and return structured response
  async processCommand(command, userNotes = []) {
    const parsed = this.parseCommand(command);
    const details = this.extractNoteDetails(command, parsed.action);
    
    let response = {
      action: parsed.action,
      details,
      message: '',
      data: null
    };

    switch (parsed.action) {
      case 'create':
        if (!details.title && !details.content) {
          // Try to generate from the entire command
          details.title = command.split('\n')[0].substring(0, 50) || 'New Note';
          details.content = await this.generateContent(command, userNotes);
        } else if (!details.title) {
          details.title = 'New Note';
        } else if (!details.content) {
          details.content = await this.generateContent(`Create content for a note titled: ${details.title}`, userNotes);
        }
        response.message = `I'll create a note titled "${details.title}"`;
        response.data = details;
        break;

      case 'edit':
        response.message = `I'll help you edit the note. ${details.title ? `Looking for note: ${details.title}` : 'Please specify which note to edit.'}`;
        response.data = details;
        break;

      case 'search':
        const searchTerms = command.replace(/search|find|show|list|get|what|where/gi, '').trim();
        response.message = `Searching for: ${searchTerms || 'all notes'}`;
        response.data = { searchQuery: searchTerms };
        break;

      case 'generate':
        const generatedContent = await this.generateContent(command, userNotes);
        response.message = 'I\'ve generated content for you';
        response.data = { content: generatedContent, ...details };
        break;

      case 'organize':
        response.message = 'I\'ll help organize your notes';
        response.data = details;
        break;

      default:
        response.message = 'I understand. Let me help you with that.';
        response.data = details;
    }

    return response;
  }

  // Analyze notes and provide insights
  async analyzeNotes(notes) {
    if (notes.length === 0) {
      return {
        summary: 'You have no notes yet.',
        insights: ['Start creating notes to get insights'],
        suggestions: ['Create your first note', 'Organize notes by category', 'Use tags for better organization']
      };
    }

    const categories = {};
    const tags = {};
    let totalWords = 0;

    notes.forEach(note => {
      // Count categories
      const cat = note.category || 'Uncategorized';
      categories[cat] = (categories[cat] || 0) + 1;

      // Count tags
      if (note.tags && note.tags.length > 0) {
        note.tags.forEach(tag => {
          tags[tag] = (tags[tag] || 0) + 1;
        });
      }

      // Count words
      totalWords += (note.content || '').split(/\s+/).length;
    });

    const topCategory = Object.keys(categories).reduce((a, b) => categories[a] > categories[b] ? a : b, 'General');
    const topTag = Object.keys(tags).reduce((a, b) => tags[a] > tags[b] ? a : b, null);

    return {
      summary: `You have ${notes.length} notes with ${totalWords} total words.`,
      insights: [
        `Most used category: ${topCategory}`,
        topTag ? `Most used tag: #${topTag}` : 'No tags used yet',
        `${notes.filter(n => n.isFavorite).length} favorite notes`,
        `${notes.filter(n => n.isArchived).length} archived notes`
      ],
      suggestions: [
        notes.length < 5 ? 'Create more notes to build your knowledge base' : 'Consider organizing notes by topic',
        !topTag ? 'Start using tags to categorize your notes' : 'Continue using tags for organization',
        notes.filter(n => !n.category || n.category === 'General').length > notes.length / 2 
          ? 'Organize notes into specific categories' 
          : 'Your notes are well organized!'
      ]
    };
  }
}

export default new AIService();

