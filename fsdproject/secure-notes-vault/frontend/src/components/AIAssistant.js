import React, { useState, useRef, useEffect } from "react";
import API from "../services/api";
import "./AIAssistant.css";

function AIAssistant({ onNoteCreated, onNotesUpdated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Hi! I'm your AI assistant. I can help you create, edit, search, and organize notes. Try saying:\n• 'Create a note about...'\n• 'Search for notes about...'\n• 'Generate content about...'\n• 'Show me my notes'\n\nWhat would you like to do?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await API.post("/ai/command", { command: input.trim() });
      
      const assistantMessage = {
        role: "assistant",
        content: response.data.message,
        action: response.data.action,
        data: response.data.data,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle actions that require UI updates
      if (response.data.action === "create" && response.data.data?.created) {
        if (onNoteCreated) onNoteCreated();
        if (onNotesUpdated) onNotesUpdated();
      } else if (response.data.action === "edit" && response.data.data?.updated) {
        if (onNotesUpdated) onNotesUpdated();
      } else if (response.data.action === "search" && response.data.data?.notes) {
        // Show search results
        const notesList = response.data.data.notes
          .map(note => `• ${note.title} (${note.category || 'General'})`)
          .join('\n');
        if (notesList) {
          setMessages(prev => [...prev, {
            role: "assistant",
            content: `Here are the notes I found:\n\n${notesList}`,
            timestamp: new Date()
          }]);
        }
      } else if (response.data.action === "generate" && response.data.data?.content) {
        // Show generated content with option to use it
        setMessages(prev => [...prev, {
          role: "assistant",
          content: `Here's the generated content:\n\n${response.data.data.content}\n\nWould you like me to create a note with this content?`,
          timestamp: new Date(),
          generatedContent: response.data.data.content
        }]);
      }
    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: `❌ ${error.response?.data?.message || "Sorry, I couldn't process that request. Please try again."}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = async (action) => {
    setInput(action);
    // Simulate form submission
    setTimeout(async () => {
      if (!action.trim() || loading) return;
      
      const userMessage = {
        role: "user",
        content: action.trim(),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage]);
      setInput("");
      setLoading(true);

      try {
        const response = await API.post("/ai/command", { command: action.trim() });
        
        const assistantMessage = {
          role: "assistant",
          content: response.data.message,
          action: response.data.action,
          data: response.data.data,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, assistantMessage]);

        if (response.data.action === "create" && response.data.data?.created) {
          if (onNoteCreated) onNoteCreated();
          if (onNotesUpdated) onNotesUpdated();
        } else if (response.data.action === "edit" && response.data.data?.updated) {
          if (onNotesUpdated) onNotesUpdated();
        } else if (response.data.action === "search" && response.data.data?.notes) {
          const notesList = response.data.data.notes
            .map(note => `• ${note.title} (${note.category || 'General'})`)
            .join('\n');
          if (notesList) {
            setMessages(prev => [...prev, {
              role: "assistant",
              content: `Here are the notes I found:\n\n${notesList}`,
              timestamp: new Date()
            }]);
          }
        }
      } catch (error) {
        const errorMessage = {
          role: "assistant",
          content: `❌ ${error.response?.data?.message || "Sorry, I couldn't process that request. Please try again."}`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setLoading(false);
      }
    }, 100);
  };

  const createNoteFromContent = async (content) => {
    setLoading(true);
    try {
      await API.post("/ai/command", { 
        command: `Create a note with this content: ${content}` 
      });
      if (onNoteCreated) onNoteCreated();
      if (onNotesUpdated) onNotesUpdated();
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "✅ Note created successfully!",
        timestamp: new Date()
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `❌ Failed to create note: ${error.response?.data?.message || "Unknown error"}`,
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    "Create a note about today's tasks",
    "Show me all my notes",
    "Generate a meeting notes template",
    "What notes do I have?"
  ];

  return (
    <>
      <button
        className="ai-assistant-button"
        onClick={() => setIsOpen(!isOpen)}
        title="AI Assistant"
      >
        🤖 AI
      </button>

      {isOpen && (
        <div className="ai-assistant-panel">
          <div className="ai-assistant-header">
            <h3>🤖 AI Assistant</h3>
            <button
              className="ai-close-button"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="ai-messages-container">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`ai-message ai-message-${message.role}`}
              >
                <div className="ai-message-content">
                  {message.content.split('\n').map((line, lineIdx) => (
                    <React.Fragment key={lineIdx}>
                      {line}
                      {lineIdx < message.content.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
                {message.generatedContent && (
                  <button
                    className="btn-use-content"
                    onClick={() => createNoteFromContent(message.generatedContent)}
                  >
                    📝 Create Note from This
                  </button>
                )}
                <div className="ai-message-time">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
            {loading && (
              <div className="ai-message ai-message-assistant">
                <div className="ai-message-content">
                  <span className="typing-indicator">AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-quick-actions">
            <div className="quick-actions-label">Quick Actions:</div>
            <div className="quick-actions-buttons">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  className="quick-action-btn"
                  onClick={() => handleQuickAction(action)}
                  disabled={loading}
                >
                  {action}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSend} className="ai-chat-form">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything or give me a command..."
              className="ai-input"
              disabled={loading}
            />
            <button
              type="submit"
              className="ai-send-button"
              disabled={loading || !input.trim()}
            >
              {loading ? "⏳" : "➤"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default AIAssistant;

