import React, { useState, useEffect, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { MessageSquare, X, Send, Bot, User, Trash2 } from 'lucide-react';
import axios from 'axios';

const Chatbot = () => {
  const { issData, astronauts, news } = useDashboard();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chatHistory');
    return saved ? JSON.parse(saved) : [{ role: 'assistant', content: 'Hello! I am your dashboard AI. I can answer questions about the live ISS location, speed, or the latest news shown on this dashboard. How can I help you today?' }];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages.slice(-30)));
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const clearChat = () => {
    const initial = [{ role: 'assistant', content: 'Chat cleared. How can I help you today?' }];
    setMessages(initial);
    localStorage.setItem('chatHistory', JSON.stringify(initial));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      // The API key is now handled server-side in the /api/chat proxy for security and to avoid CORS issues.
      
      // Construct Dashboard Context String
      const newsContext = news.slice(0, 5).map(n => `- ${n.title} (Source: ${n.source})`).join('\n');
      const systemPrompt = `You are an AI assistant for a space and news dashboard. 
RESTRICTION: You MUST ONLY answer questions using the data provided below. Do not use outside knowledge. Do not guess. If the answer is not in the data below, say "I can only answer based on the current dashboard data, and I don't have information about that."

CURRENT DASHBOARD DATA:
ISS Status:
- Speed: ${issData.speed.toFixed(2)} km/h
- Location: Latitude ${issData.position.lat.toFixed(4)}, Longitude ${issData.position.lng.toFixed(4)}
- People in Space right now: ${astronauts.total} (${astronauts.list.map(a => a.name).join(', ')})

Latest News:
${newsContext}`;

      // Construct Mistral prompt format: <s>[INST] {instruction} [/INST] {response} </s>...
      let prompt = `<s>[INST] ${systemPrompt}\n\n`;
      
      // Add conversation history
      const recentMessages = newMessages.slice(-5); // Keep last 5 for context window limits
      recentMessages.forEach((msg, idx) => {
        if (msg.role === 'user') {
          if (idx === recentMessages.length - 1) {
             prompt += `${msg.content} [/INST]`;
          } else {
             prompt += `${msg.content} [/INST] `;
          }
        } else if (msg.role === 'assistant') {
          prompt += `${msg.content} </s><s>[INST] `;
        }
      });

      const response = await axios.post(
        '/api/chat',
        { 
          inputs: prompt,
          parameters: {
            max_new_tokens: 250,
            temperature: 0.3,
            return_full_text: false,
          }
        }
      );

      let aiText = response.data[0]?.generated_text || "I'm sorry, I couldn't generate a response.";
      // Clean up text if needed
      aiText = aiText.trim();

      setMessages([...newMessages, { role: 'assistant', content: aiText }]);
    } catch (error) {
      console.error("Chatbot error:", error);
      let errorMsg = "I encountered an error connecting to the AI. Please try again later.";
      if (error.message.includes('API key')) {
         errorMsg = error.message;
      }
      setMessages([...newMessages, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all transform hover:scale-105 z-50 ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <MessageSquare size={24} />
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[500px] max-h-[80vh] bg-card text-card-foreground rounded-2xl shadow-2xl border border-border flex flex-col z-50 transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        {/* Header */}
        <div className="p-4 bg-primary text-primary-foreground rounded-t-2xl flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bot size={20} />
            <h3 className="font-bold">Dashboard AI</h3>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={clearChat} title="Clear Chat" className="p-1 hover:bg-primary-foreground/20 rounded-md transition-colors">
              <Trash2 size={16} />
            </button>
            <button onClick={() => setIsOpen(false)} title="Close" className="p-1 hover:bg-primary-foreground/20 rounded-md transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted border border-border text-foreground rounded-tl-sm'}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-2 max-w-[85%]">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-muted text-muted-foreground">
                  <Bot size={16} />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-muted border border-border rounded-tl-sm flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-card border-t border-border rounded-b-2xl">
          <form onSubmit={handleSend} className="relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ISS or News..."
              className="w-full pl-4 pr-12 py-3 bg-muted/30 border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
              disabled={isTyping}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
