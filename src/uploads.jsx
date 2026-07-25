import { useState, useRef } from "react"
import upload from "/uploads.png"

function Uploads() {
    const [isDragActive, setIsDragActive] = useState(false);
    const [uploadfile, setuploadfile] = useState(null);
    const [summarized, setsummarized] = useState("");
    const [sendresponse, setresponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            setuploadfile(file);
            setresponse(file.name);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setuploadfile(file);
            setresponse(file.name);
        }
    };

    const removeFile = () => {
        setuploadfile(null);
        setresponse("");
        setsummarized("");
    };

    const send_file = async (e) => {
        if (!uploadfile) return;
        setLoading(true);
        setsummarized("");
        
        const formData = new FormData();
        formData.append("file", uploadfile);

        try {
            const response = await fetch("http://localhost:8000/dashboard", {
                method: "post",
                body: formData,
            });
            const receive_summarize = await response.json();
            if (response.status === 400) {
                setsummarized(receive_summarize.invalid_response || "Error uploading file.");
            } else {
                setsummarized(receive_summarize.message || "No summary message returned.");
            }
        } catch (err) {
            console.error(err);
            setsummarized("❌ Error: Failed to connect to server. Ensure your backend is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async () => {
        if (!summarized) return;
        try {
            await navigator.clipboard.writeText(summarized);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
        }
    };

    const formatBytes = (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    // Parser helper for the summarized output text to format list items and bold tags nicely
    const renderSummaryText = (text) => {
        if (!text) return null;
        const lines = text.split("\n");
        let listItems = [];
        let inList = false;
        let listType = null;
        const renderedElements = [];

        const parseInline = (lineText) => {
            if (!lineText) return "";
            const parts = lineText.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
            return parts.map((part, index) => {
                if (part.startsWith('`') && part.endsWith('`')) {
                    return <code key={index} className="inline-code">{part.slice(1, -1)}</code>;
                } else if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={index}>{part.slice(2, -2)}</strong>;
                }
                return part;
            });
        };

        const flushList = (key) => {
            if (listItems.length > 0) {
                const ListTag = listType === 'ol' ? 'ol' : 'ul';
                renderedElements.push(
                    <ListTag key={`list-${key}`}>
                        {listItems.map((item, idx) => (
                            <li key={idx}>{parseInline(item)}</li>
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
            } else if (/^\d+\.\s/.test(trimmed)) {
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
            } else if (trimmed === "") {
                flushList(index);
            } else {
                flushList(index);
                renderedElements.push(
                    <p key={index}>
                        {parseInline(line)}
                    </p>
                );
            }
        });

        flushList(lines.length);
        return <div className="notes-markdown-body">{renderedElements}</div>;
    };

    const isImageFile = uploadfile && uploadfile.type.startsWith('image/');

    return (
        <>
            <div className="uploads-page-header">
                <h1 className="uploads-page-title">Upload Workspace</h1>
                <p className="uploads-page-subtitle">Upload images and PDFs to generate study notes and summaries automatically with AI</p>
            </div>

            <div className="uploads-workspace">
                {/* Left Panel: Upload controls */}
                <div className="upload-panel">
                    {!uploadfile ? (
                        <div 
                            className={`dropzone-card ${isDragActive ? "drag-active" : ""}`}
                            onDragEnter={handleDrag}
                            onDragOver={handleDrag}
                            onDragLeave={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div className="dropzone-icon">
                                {upload ? (
                                    <img src={upload} alt="Upload icon" style={{ width: "32px", height: "32px" }} />
                                ) : (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="17 8 12 3 7 8"></polyline>
                                        <line x1="12" y1="3" x2="12" y2="15"></line>
                                    </svg>
                                )}
                            </div>
                            <span className="dropzone-title">Drop files here or click to upload</span>
                            <span className="dropzone-subtitle">Supports PDF and image files (PNG, JPG, JPEG)</span>
                            <button type="button" className="dropzone-btn">Choose File</button>
                        </div>
                    ) : (
                        <div className="selected-file-card">
                            <div className="file-info-group">
                                <div className={`file-icon ${isImageFile ? "image" : ""}`}>
                                    {isImageFile ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                            <polyline points="21 15 16 10 5 21"></polyline>
                                        </svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                            <polyline points="14 2 14 8 20 8"></polyline>
                                        </svg>
                                    )}
                                </div>
                                <div className="file-details">
                                    <span className="file-name" title={uploadfile.name}>{uploadfile.name}</span>
                                    <span className="file-size">{formatBytes(uploadfile.size)}</span>
                                </div>
                            </div>
                            <button type="button" className="remove-file-btn" onClick={removeFile} title="Remove File">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                    )}

                    <input 
                        id="file-upload" 
                        type="file" 
                        ref={fileInputRef}
                        hidden 
                        onChange={handleChange}
                        accept=".pdf,image/png,image/jpeg,image/jpg"
                        disabled={loading}
                    />

                    <button 
                        onClick={send_file} 
                        className="submit-action-btn"
                        disabled={!uploadfile || loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Generating Summary...
                            </>
                        ) : (
                            <>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="22 2 11 13 2 9 22 2"></polyline>
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                </svg>
                                Submit & Analyze
                            </>
                        )}
                    </button>
                </div>

                {/* Right Panel: Study Notes Viewer */}
                <div className="notes-panel">
                    <div className="notes-card">
                        <div className="notes-card-header">
                            <span className="notes-card-title">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                    <polyline points="10 9 9 9 8 9"></polyline>
                                </svg>
                                AI Study Notes & Summary
                            </span>
                            {summarized && !loading && (
                                <div className="notes-header-actions">
                                    <button 
                                        className={`notes-action-btn ${copied ? "copied" : ""}`}
                                        onClick={handleCopy}
                                        title="Copy to clipboard"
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
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                                </svg>
                                                Copy
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="notes-viewport">
                            {loading ? (
                                <div className="notes-loading-container">
                                    <div className="notes-loading-spinner"></div>
                                    <span className="notes-loading-text">Analyzing your file...</span>
                                    <span className="notes-loading-subtext">This might take a moment as our AI processes the document.</span>
                                </div>
                            ) : summarized ? (
                                renderSummaryText(summarized)
                            ) : (
                                <div className="notes-empty-state">
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="notes-empty-icon">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                                    </svg>
                                    <span className="notes-empty-text">No summary generated yet. Upload a PDF or image and click submit to analyze.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Uploads;