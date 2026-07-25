import { useState } from "react"

function Progress() {
   const [question, setQuestion] = useState("");
   const [loading, setLoading] = useState(false);
   const [phase, setPhase] = useState("input");
   const [topic, setTopic] = useState("");
   const [teaching, setTeaching] = useState("");
   const [miniQuestion, setMiniQuestion] = useState("");
   const [answer, setAnswer] = useState("");
   const [evaluating, setEvaluating] = useState(false);
   const [result, setResult] = useState(null);
   const [history, setHistory] = useState([]);

   const handleStart = async () => {
      if (!question.trim()) return;
      setLoading(true);
      setPhase("loading");
      try {
         const token = localStorage.getItem("token");
         const res = await fetch("http://localhost:8000/dashboard", {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ type: "start_session", message: question }),
         });
         const data = await res.json();
         if (res.ok) {
            setTopic(data.topic);
            setTeaching(data.teaching);
            setMiniQuestion(data.miniQuestion);
            setPhase("teach");
         } else {
            setPhase("input");
         }
      } catch (err) {
         console.log("Start session error:", err);
         setPhase("input");
      } finally {
         setLoading(false);
      }
   };

   const handleSubmitAnswer = async () => {
      if (!answer.trim()) return;
      setEvaluating(true);
      try {
         const token = localStorage.getItem("token");
         const res = await fetch("http://localhost:8000/dashboard", {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ type: "submit_answer", topic, miniQuestion, answer }),
         });
         const data = await res.json();
         if (res.ok) {
            setResult(data);
            setPhase("result");
            setHistory((prev) => [...prev, { question, topic, correct: data.correct, score: data.updatedScore }]);
         }
      } catch (err) {
         console.log("Submit answer error:", err);
      } finally {
         setEvaluating(false);
      }
   };

   const handleNext = () => {
      setQuestion("");
      setTopic("");
      setTeaching("");
      setMiniQuestion("");
      setAnswer("");
      setResult(null);
      setPhase("input");
   };

   const inputContainer = {
      width: "100%", maxWidth: "800px", margin: "0 auto",
   };

   const textareaStyle = {
      width: "100%", minHeight: "120px", padding: "16px", fontSize: "16px",
      borderRadius: "12px", border: "1px solid #d1d5db", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif',
      resize: "vertical", outline: "none", boxSizing: "border-box",
   };

   const btnStyle = (bg) => ({
      padding: "12px 28px", fontSize: "16px", fontWeight: "600", color: "#fff",
      backgroundColor: bg, border: "none", borderRadius: "10px", cursor: "pointer",
      fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', marginTop: "16px",
   });

   const cardStyle = {
      backgroundColor: "#fff", borderRadius: "16px", padding: "28px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginTop: "20px",
   };

   return (
      <div style={{ width: "91%", marginLeft: "4em", minHeight: "1000px" }}>
         <style>{`
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            .progress-fade { animation: fadeIn 0.4s ease; }
         `}</style>

         <span style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontWeight: "bold", fontSize: "2.5em" }}>
            Learning Session
         </span>
         <br />
         <span style={{ fontFamily: "Calibri, Segoe UI, Arial, sans-serif", color: "#443f49", fontSize: "18px" }}>
            Ask a question, learn the concept, and test your understanding.
         </span>

         {phase === "input" && (
            <div className="progress-fade" style={{ ...inputContainer, marginTop: "40px" }}>
               <div style={cardStyle}>
                  <label style={{ fontWeight: "600", fontSize: "16px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif' }}>
                     What would you like to learn?
                  </label>
                  <textarea
                     style={{ ...textareaStyle, marginTop: "12px" }}
                     value={question}
                     onChange={(e) => setQuestion(e.target.value)}
                     placeholder="e.g. How does photosynthesis work? What is recursion? Explain Newton's laws..."
                  />
                  <button style={btnStyle("#2563eb")} onClick={handleStart}>
                     Start Learning
                  </button>
               </div>

               {history.length > 0 && (
                  <div style={{ ...cardStyle, marginTop: "20px" }}>
                     <div style={{ fontWeight: "600", fontSize: "16px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', marginBottom: "12px" }}>
                        Session History
                     </div>
                     {history.map((h, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
                           <span style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "14px", color: "#443f49" }}>{h.question}</span>
                           <span style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "14px", fontWeight: "600", color: h.correct ? "#16a34a" : "#dc2626", textTransform: "capitalize" }}>
                              {h.topic} | {h.correct ? "Correct" : "Incorrect"} | {h.score}%
                           </span>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         )}

         {phase === "loading" && (
            <div className="progress-fade" style={{ ...inputContainer, marginTop: "40px", textAlign: "center" }}>
               <div style={cardStyle}>
                  <div style={{ fontSize: "18px", color: "#666", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif' }}>
                     Analyzing your question and preparing lesson...
                  </div>
                  <div style={{ marginTop: "20px", fontSize: "28px" }}>...</div>
               </div>
            </div>
         )}

         {phase === "teach" && (
            <div className="progress-fade" style={{ ...inputContainer, marginTop: "40px" }}>
               <div style={{ ...cardStyle, borderLeft: "4px solid #2563eb" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                     <div style={{ fontWeight: "700", fontSize: "18px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', textTransform: "capitalize", color: "#2563eb" }}>
                        Topic: {topic}
                     </div>
                  </div>
                  <div style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "16px", lineHeight: "1.7", color: "#334155", whiteSpace: "pre-wrap" }}>
                     {teaching}
                  </div>
               </div>

               {miniQuestion && (
                  <div style={{ ...cardStyle, borderLeft: "4px solid #f59e0b" }}>
                     <div style={{ fontWeight: "700", fontSize: "18px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', marginBottom: "12px", color: "#b45309" }}>
                        Mini Quiz
                     </div>
                     <div style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "16px", lineHeight: "1.6", color: "#334155", whiteSpace: "pre-wrap" }}>
                        {miniQuestion}
                     </div>
                     <textarea
                        style={{ ...textareaStyle, marginTop: "16px", minHeight: "80px" }}
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer (e.g. A, B, C, or D)"
                     />
                     <button style={btnStyle("#f59e0b")} onClick={handleSubmitAnswer} disabled={evaluating}>
                        {evaluating ? "Evaluating..." : "Submit Answer"}
                     </button>
                  </div>
               )}
            </div>
         )}

         {phase === "result" && result && (
            <div className="progress-fade" style={{ ...inputContainer, marginTop: "40px" }}>
               <div style={{ ...cardStyle, borderLeft: `4px solid ${result.correct ? "#16a34a" : "#dc2626"}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                     <div style={{
                        width: "48px", height: "48px", borderRadius: "50%", display: "flex",
                        alignItems: "center", justifyContent: "center", fontSize: "24px",
                        backgroundColor: result.correct ? "#dcfce7" : "#fee2e2", color: result.correct ? "#16a34a" : "#dc2626",
                     }}>
                        {result.correct ? "✓" : "✗"}
                     </div>
                     <div>
                        <div style={{ fontWeight: "700", fontSize: "20px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', color: result.correct ? "#16a34a" : "#dc2626" }}>
                           {result.correct ? "Correct!" : "Not quite right"}
                        </div>
                        <div style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "14px", color: "#666" }}>
                           Topic: {result.topic} | Score: {result.updatedScore}%
                        </div>
                     </div>
                  </div>
                  <div style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontSize: "15px", lineHeight: "1.6", color: "#475569" }}>
                     {result.explanation}
                  </div>
               </div>

               <button style={btnStyle("#2563eb")} onClick={handleNext}>
                  Ask Another Question
               </button>
            </div>
         )}
      </div>
   );
}

export default Progress
