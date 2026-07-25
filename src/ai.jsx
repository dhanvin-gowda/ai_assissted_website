import { useState, useEffect, useRef } from "react"


// Custom Code Block component that handles copy state locally
function CodeBlock({ lang, code }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy code: ", err);
        }
    };

    return (
        <div className="code-block-container">
            <div className="code-block-header">
                <span className="code-block-lang">{lang || "code"}</span>
                <button
                    onClick={handleCopy}
                    className={`code-block-copy-btn ${copied ? "copied" : ""}`}
                >
                    {copied ? (
                        <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Copied
                        </>
                    ) : (
                        <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                            Copy
                        </>
                    )}
                </button>
            </div>
            <pre className="code-block-pre">
                <code className="code-block-code">{code}</code>
            </pre>
        </div>
    );
}

// Inline element parser: detects bold (**text**) and inline code (`code`)
const parseInlineElements = (text) => {
    if (!text) return "";
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={index} className="inline-code">{part.slice(1, -1)}</code>;
        } else if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};

// Line parser: handles lists (ordered & unordered) and paragraphs
const parseTextBlock = (blockText) => {
    const lines = blockText.split("\n");
    let listItems = [];
    let inList = false;
    let listType = null; // 'ul' or 'ol'
    const renderedElements = [];

    const flushList = (key) => {
        if (listItems.length > 0) {
            const ListTag = listType === 'ol' ? 'ol' : 'ul';
            renderedElements.push(
                <ListTag key={`list-${key}`} className="chat-list">
                    {listItems.map((item, idx) => (
                        <li key={idx}>{parseInlineElements(item)}</li>
                    ))}
                </ListTag>
            );
            listItems = [];
            inList = false;
            listType = null;
        }
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            if (!inList || listType !== 'ul') {
                flushList(index);
                inList = true;
                listType = 'ul';
            }
            listItems.push(trimmed.substring(2));
        }
        else if (/^\d+\.\s/.test(trimmed)) {
            const match = trimmed.match(/^(\d+)\.\s(.*)/);
            if (!inList || listType !== 'ol') {
                flushList(index);
                inList = true;
                listType = 'ol';
            }
            if (match) {
                listItems.push(match[2]);
            } else {
                listItems.push(trimmed);
            }
        }
        else if (trimmed === "") {
            flushList(index);
        }
        else {
            flushList(index);
            renderedElements.push(
                <p key={index}>
                    {parseInlineElements(line)}
                </p>
            );
        }
    });

    flushList(lines.length);
    return renderedElements;
};

// High level markdown formatter: separates code blocks and paragraphs
const renderMessageText = (text) => {
    if (!text) return "";

    const parts = text.split("```");

    return parts.map((part, index) => {
        if (index % 2 !== 0) {
            const lines = part.split("\n");
            let lang = lines[0].trim();
            let codeLines = lines.slice(1);

            if (lang === "" || lang.length > 20 || lang.includes(" ") || lang.includes("(") || lang.includes("=") || lang.includes(";")) {
                lang = "code";
                codeLines = lines;
            }

            const code = codeLines.join("\n").replace(/^\n/, "").replace(/\n$/, "");
            return <CodeBlock key={index} lang={lang} code={code} />;
        } else {
            return <div key={index} className="ai-response-html">{parseTextBlock(part)}</div>;
        }
    });
};

function Ai_page() {
    const [messages, setMessages] = useState(() => {
        return [{
            id: "welcome",
            sender: "ai",
            text: "Hello! I am your **AI Study Hub Assistant**. 📚✨\n\nI can help you:\n- Summarize notes or prepare exam study plans\n- Write, debug, or explain programming code\n- Answer general educational questions and solve problems\n\nWhat would you like to learn today?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }];
    });

    const [postmsg, setpostmsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [attachedFile, setAttachedFile] = useState(null);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSendMessage = async (textToSend) => {
        if (!textToSend.trim() && !attachedFile) return;

        const fileData = attachedFile ? {
            name: attachedFile.name,
            type: attachedFile.type,
            size: attachedFile.size,
            url: attachedFile.type.startsWith("image/") ? URL.createObjectURL(attachedFile) : null
        } : null;

        const userMessage = {
            id: Date.now().toString(),
            sender: "user",
            text: textToSend,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            file: fileData
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        const currentFile = attachedFile;
        setAttachedFile(null);

        try {
            let response;
            if (currentFile) {
                const formData = new FormData();
                formData.append("file", currentFile);
                response = await fetch("http://localhost:8000/dashboard", {
                    method: "POST",
                    body: formData
                });
            } else {
                response = await fetch("http://localhost:8000/dashboard", {
                    method: "POST",
                    headers: {"Authorization":`Bearer ${localStorage.getItem("token")}`,
                        "content-type": "application/json" },
                    body: JSON.stringify({
                        type: "ai_chat",
                        message: textToSend,
                    })
                });
            }

            if (!response.ok) {
                throw new Error("Failed to get response");
            }

            const response_back = await response.json();
            const aiMessage = {
                id: (Date.now() + 1).toString(),
                sender: "ai",
                text: response_back.messages || response_back.message || "Sorry, I couldn't get a proper answer. Please try again.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, aiMessage]);
        } catch (err) {
            console.error(err);
            const errorMessage = {
                id: (Date.now() + 1).toString(),
                sender: "ai",
                text: "❌ **Error**: Connection failed. Please ensure your backend server is running and try again.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = (event) => {
        event.preventDefault();
        if (!postmsg.trim() && !attachedFile) return;
        const msg = postmsg;
        setpostmsg("");
        handleSendMessage(msg);
    };

    const handleSuggestionClick = (suggestionText) => {
        handleSendMessage(suggestionText);
    };

    const handleClearChat = () => {
        if (window.confirm("Are you sure you want to clear this conversation?")) {
            setMessages([{
                id: "welcome",
                sender: "ai",
                text: "Hello! Chat cleared. How else can I assist with your studies today?",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
    };

    const suggestions = [
        "Explain React Hooks in simple terms",
        "Write a Python function to bubble sort an array",
        "Help me create a study schedule for exam week",
        "Explain the difference between SQL and NoSQL"
    ];

    return (
        <>
            <div className="chat-page-header">
                <h1 className="chat-page-title">AI Chat Assistant</h1>
                <p className="chat-page-subtitle">Ask questions and get help with your studies in real-time</p>
            </div>

            <div className="chat-container">
                <div className="chat-header">
                    <div className="chat-header-info">
                        <div className="chat-bot-avatar">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                                <path d="M7 11.5V14m5-2.5V18m5-6.5V14"></path>
                                <path d="M2 17l10 5 10-5"></path>
                            </svg>
                        </div>
                        <div className="chat-bot-meta">
                            <span className="chat-bot-name">AI Study Buddy</span>
                            <span className="chat-bot-status">
                                <span className="status-dot"></span>
                                Online
                            </span>
                        </div>
                    </div>
                    <div className="chat-header-actions">
                        <button className="clear-chat-btn" onClick={handleClearChat} title="Clear Chat">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="chat-messages-panel">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message-row ${msg.sender}`}>
                            <div className="message-bubble">
                                <div className="message-text">
                                    {msg.file && (
                                        <div className="message-file-preview">
                                            {msg.file.type.startsWith("image/") ? (
                                                <img 
                                                    src={msg.file.url} 
                                                    alt={msg.file.name} 
                                                    className="message-preview-image" 
                                                />
                                            ) : (
                                                <div className="message-preview-file">
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="message-file-icon">
                                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                                        <polyline points="14 2 14 8 20 8"></polyline>
                                                    </svg>
                                                    <div className="message-file-info">
                                                        <span className="message-file-name" title={msg.file.name}>{msg.file.name}</span>
                                                        <span className="message-file-size">{(msg.file.size / 1024).toFixed(1)} KB</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {msg.text && (
                                        <div className="message-text-content">
                                            {msg.sender === "ai" ? renderMessageText(msg.text) : msg.text}
                                        </div>
                                    )}
                                </div>
                                <span className="message-timestamp">{msg.timestamp}</span>
                            </div>
                        </div>
                    ))}

                    {/* Show Suggestion Chips if only welcome message exists */}
                    {messages.length === 1 && (
                        <div className="chat-welcome-container">
                            <div className="chat-welcome-icon">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path>
                                    <line x1="9" y1="18" x2="15" y2="18"></line>
                                    <line x1="10" y1="22" x2="14" y2="22"></line>
                                </svg>
                            </div>
                            <h3 className="chat-welcome-title">Need some inspiration?</h3>
                            <p className="chat-welcome-subtitle">Select one of these topics to start learning or type your own question below.</p>
                            <div className="suggestion-chips-grid">
                                {suggestions.map((sug, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSuggestionClick(sug)}
                                        className="suggestion-chip"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "#3b82f6" }}>
                                            <polyline points="9 18 15 12 9 6"></polyline>
                                        </svg>
                                        <span>{sug}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {isLoading && (
                        <div className="message-row ai">
                            <div className="typing-container">
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                <div className="chat-input-bar">
                    {attachedFile && (
                        <div className="chat-attachment-preview-container">
                            <div className="chat-attachment-preview-card">
                                {attachedFile.type.startsWith("image/") ? (
                                    <div className="chat-attachment-preview-thumb">
                                        <img src={URL.createObjectURL(attachedFile)} alt="Preview" />
                                    </div>
                                ) : (
                                    <div className="chat-attachment-preview-icon">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                            <polyline points="14 2 14 8 20 8"></polyline>
                                        </svg>
                                    </div>
                                )}
                                <div className="chat-attachment-preview-details">
                                    <span className="chat-attachment-preview-name">{attachedFile.name}</span>
                                    <span className="chat-attachment-preview-size">{(attachedFile.size / 1024).toFixed(1)} KB</span>
                                </div>
                                <button
                                    type="button"
                                    className="chat-attachment-preview-remove"
                                    onClick={() => setAttachedFile(null)}
                                    title="Remove attachment"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}
                    <form onSubmit={handleFormSubmit} className="chat-input-form">
                        <button
                            type="button"
                            className="chat-attach-button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            title="Attach image or file"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    setAttachedFile(e.target.files[0]);
                                }
                                e.target.value = null;
                            }}
                            accept=".pdf,image/png,image/jpeg,image/jpg"
                        />
                        <input
                            value={postmsg}
                            onChange={(e) => setpostmsg(e.target.value)}
                            className="chat-text-input"
                            type="text"
                            placeholder="Ask a question or request study help..."
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            className="chat-send-button"
                            disabled={isLoading || (!postmsg.trim() && !attachedFile)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Ai_page