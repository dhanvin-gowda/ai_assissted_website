import brain from "/brain.svg"
import Dashboard_content from "./dashboard"
import { useState } from "react";
import Ai_page from "./ai";
import Uploads from "./uploads";
function Dashboard() {
    const [render, isrender] = useState("dashboard");


    return (<>
        <style>{`
            .dashboard-header {
                height: 80px;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-evenly;
                background-color: #ffffff;
                border-bottom: 1px solid rgba(0, 0, 0, 0.1);
                box-sizing: border-box;
                padding: 0 2rem;
                position: sticky;
                top: 0;
                z-index: 1000;
            }

            .dashboard-brand {
                display: flex;
                align-items: center;
                gap: 12px;
                cursor: pointer;
            }

            .dashboard-brand-img {
                height: 45px;
                width: 45px;
                
            }


            .dashboard-brand-text {
                font-family: Calibri, "Segoe UI", Arial, sans-serif;
                font-weight: 800;
                font-size: 24px;
                background: linear-gradient(to right, #1d4ed8, #2563eb);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                letter-spacing: 0.5px;
            }

            .dashboard-brand-accent {
                font-weight: 800;
            }

            .dashboard-nav-btn {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 10px 20px;
                border: none;
                border-radius: 10px;
                background-color: transparent;
                color: #475569;
                font-family: Calibri, "Segoe UI", Arial, sans-serif;
                font-weight: 600;
                font-size: 16px;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            .dashboard-nav-btn:hover {
                color: #2563eb;
                background-color: #eff6ff;
                transform: translateY(-1px);
            }

            .dashboard-nav-btn.active {
                color: #ffffff;
                background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
                box-shadow: 0 4px 10px rgba(59, 130, 246, 0.25);
            }

            .dashboard-user-profile {
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .profile-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background-color: #eff6ff;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 700;
                color: #2563eb;
                font-size: 0.95rem;
                border: 2px solid #2563eb;
                cursor: pointer;
                font-family: sans-serif;
                transition: all 0.2s ease;
            }

           
        `}</style>

        <header className="dashboard-header">
            <div className="dashboard-brand" onClick={() => isrender("dashboard")}>
                <img src={brain} className="dashboard-brand-img" alt="AI Logo" />
                <span className="dashboard-brand-text">
                    AI <span className="dashboard-brand-accent">STUDYHUB</span>
                </span>
            </div>

            <button
                className={`dashboard-nav-btn ${render === "dashboard" ? "active" : ""}`}
                onClick={() => isrender("dashboard")}
            >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7"></rect>
                    <rect x="14" y="3" width="7" height="7"></rect>
                    <rect x="14" y="14" width="7" height="7"></rect>
                    <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
                Dashboard
            </button>

            <button
                className={`dashboard-nav-btn ${render === "ai_chat" ? "active" : ""}`}
                onClick={() => isrender("ai_chat")}
            >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                Ai Chat
            </button>

            <button
                className={`dashboard-nav-btn ${render === "uploads" ? "active" : ""}`}
                onClick={() => isrender("uploads")}
            >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                Uploads
            </button>

            <div className="dashboard-user-profile">
                <div className="profile-avatar">
                    U
                </div>
            </div>
        </header>

        {render === "dashboard" && <Dashboard_content />}
        {render === "ai_chat" && <Ai_page />}
        {render === "uploads" && <Uploads />}
    </>)

}

export default Dashboard