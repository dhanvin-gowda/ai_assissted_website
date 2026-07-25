
import { useNavigate } from "react-router-dom"
import brainicon from "/brainicon.png"
import flash from "/flash.png"
import goal from "/goal.png"
import resource from "/book.png"
import group from "/group.png"
import performance from "/performance.png"
import summarise from "/summarise.png"
import available from "/available.png"
import brain from "/brain.svg"
import { useEffect } from "react"



function Homepage(){
  const navigate = useNavigate();

  useEffect(()=>{
  const token = localStorage.getItem("token");
  if (token){
    navigate("/dashboard")
  }
  if(!token){
    navigate("/");
  }
},[])

    return(<>
    <div className="navbar">
        <div className="box"><img src={brain} style={{height:"40px",width:"40px",marginLeft:"10px"}}></img></div>
        <span className="aihub">AI StudyHUB</span>
        <span className="fandh1">Features</span> <span className="fandh2">How It Works</span>
        <div className="sign_in" onClick={()=>{navigate("/signup")}}>Sign up</div>
        <div className="get_started"  onClick={()=>{navigate("/login")}} >Log in</div>
   </div>
   <div className="learn_div">
    <div className="power_ai">{`✦  Powered By Advanced Ai technology`}</div>
    <span className="statement">Learn Smarter, Not Harder</span>
    <p className="para" >Your personal AI tutor that adapts to your learning style, provides instant <br></br>&emsp;&emsp;feedback, and helps you master any subject at your own pace.</p>
    <div className="started" onClick={()=>{navigate("/signup")}}>Start Learning Free →</div>
    <p style={{marginTop:"100px",fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",fontSize:"50px"}}>Why Students Love AI StudyHub</p>
    <p style={{ fontFamily:  "Calibri, Segoe UI, Arial, sans-serif",color: "#443f49",fontSize:"20px",marginTop:"10px"}}>Intelligent features designed to accelerate your learning journey</p>
    <div className="feature">
        <div className="feature_in">
            <img src={brainicon} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Personalized Learning</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>AI adapts to your unique learning style and pace, creating custom study paths just for you</span>
            </div>
         <div className="feature_in"> <img src={flash} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Instant Feedback</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Get immediate answers to your questions and detailed explanations for every concept.</span>
            </div>
          <div className="feature_in"><img src={goal} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Goal Tracking</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Set learning goals and track your progress with visual insights and achievement badges.</span></div>
           <div className="feature_in"><img src={resource} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Rich Resources</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Access thousands of lessons, practice problems, and study materials across all subjects.</span></div>
            <div className="feature_in"><img src={group} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Study Groups</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Connect with peers, join study sessions, and learn together in collaborative spaces.</span></div>
             <div className="feature_in"><img src={performance} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Performance Analytics</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Understand your strengths and weaknesses with detailed analytics and insights.</span></div>
              <div className="feature_in"><img src={summarise} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>Smart Summaries</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>AI-generated summaries help you review key concepts quickly before exams.</span></div>
               <div className="feature_in"><img src={available} style={{height:"30px",width:"30px"}}></img>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",fontWeight:"bold",marginTop:"10px",fontSize:"20px"}}>24/7 Availability</span>
            <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",marginTop:"20px",fontSize:"1.1em",color:"#443f49"}}>Connect with peers, join study sessions, and learn together in collaborative spaces.</span></div>
    </div>
   </div>
   <div className="readytrans">
    <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",color:"white",fontWeight:"bold",fontSize:"70px"}}>Ready to Transform Your Learning?</span>
    <span style={{fontFamily:" Calibri, Segoe UI, Arial, sans-serif",color:"white",fontSize:"20px",marginTop:"10px"}}>Join us for your bright future</span>
    <div className="lsgetstart" onClick={()=>{navigate("/signup")}}>Get Started  →</div>
   </div>
    </>)
}

export default Homepage