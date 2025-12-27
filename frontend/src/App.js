import React, { useState } from "react";
import { postChat } from "./api";
import ReactMarkdown from "react-markdown";
import "./App.css";
import {
  recordMessage,
  recordResponseTime,
  recordError,
  pushMetrics,
} from "./Metrics";

function App() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-3.5-turbo");

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Record message & message size
    recordMessage(inputMessage);

    const userMessage = { role: "user", content: inputMessage };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputMessage("");
    setIsLoading(true);

    const start = performance.now();

    try {
      const response = await postChat(newMessages, selectedModel);

      // Record API response time
      const duration = (performance.now() - start) / 1000; // seconds
      recordResponseTime(duration);

      const assistantMessage = {
        role: "assistant",
        content: response.data.message,
      };

      setMessages([...newMessages, assistantMessage]);

      // Push updated frontend metrics
      pushMetrics("/api/frontend-metrics");

    } catch (error) {
      // Record error
      recordError();
      console.error("Error:", error);

      const errorMessage = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages([...newMessages, errorMessage]);

      // Push metrics even after error
      pushMetrics("/api/frontend-metrics");
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>LLM Chat Interface</h1>
        <div className="controls">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="model-select"
          >
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            <option value="gpt-4">GPT-4</option>
          </select>
          <button onClick={clearChat} className="clear-button">
            Clear Chat
          </button>
        </div>
      </header>

      <div className="chat-container">
        <div className="messages-container">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <div className="message-role">
                {message.role === "user" ? "You" : "Assistant"}
              </div>
              <div className="message-content">
                {message.role === "assistant" ? (
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                ) : (
                  message.content
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message assistant">
              <div className="message-role">Assistant</div>
              <div className="message-content">
                <div className="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={sendMessage} className="input-form">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="message-input"
          />
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="send-button"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
