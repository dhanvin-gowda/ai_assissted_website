import { useState, useEffect, useEffectEvent } from "react"
import { useNavigate } from "react-router-dom"
import file from "/file.png"
import chaticon from "/chat.svg"
import time from "/time.png"
import badge from "/badge.png"

function Dashboard() {

    const [ishovered1, sethovered1] = useState(false);
    const [ishovered2, sethovered2] = useState(false);
    const [ishovered3, sethovered3] = useState(false);
    const [ishovered4, sethovered4] = useState(false);
    const navigate = useNavigate();

    return (<>
        <div style={{ height: "1000px", width: "91%", marginLeft: "4em" }}>
            <span style={{ fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', fontWeight: "bold", fontSize: "2.5em" }}>welcome back, John</span><br></br>
            <span style={{ fontFamily: "Calibri, Segoe UI, Arial, sans-serif", color: "#443f49", fontSize: "18px", marginTop: "10px", marginBottom: "20px" }}>Here's what's happening with your learning today.</span>
            <div style={{ display: "flex", height: "18em", width: "100%", marginTop: "50px", justifyContent: "center", alignContent: "center", gap: "1em" }}>

                <div onMouseEnter={() => sethovered1(true)} onMouseLeave={() => sethovered1(false)} style={{ height: "18em", width: "20em", borderRadius: "10%", borderStyle: "solid", borderWidth: "0.5px", borderColor: "#b0b0b0bb", boxShadow: ishovered1 ? "0px 2px 5px rgba(0, 0, 0, 0.2)" : "none" }}  >

                    <div style={{ height: "50px", width: "45px", borderRadius: "10px", marginLeft: "20px", marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "rgb(186, 186, 236)" }}><img src={file} style={{ height: "30px", width: "30px" }}></img></div>
                    <div style={{ fontWeight: "bold", fontSize: "40px", marginLeft: "20px", marginTop: "50px" }}>24</div>
                    <div style={{ fontSize: "20px", marginLeft: "20px", marginTop: "20px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', color: "#443f49" }}>Files Uploaded</div>

                </div>
                <div onMouseEnter={() => sethovered2(true)} onMouseLeave={() => sethovered2(false)} style={{ height: "18em", width: "20em", borderRadius: "10%", borderStyle: "solid", borderWidth: "0.5px", borderColor: "#b0b0b0bb", boxShadow: ishovered2 ? "0px 2px 5px rgba(0, 0, 0, 0.2)" : "none" }}>

                    <div style={{ height: "50px", width: "45px", borderRadius: "10px", marginLeft: "20px", marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center" }}><img src={chaticon} style={{ height: "30px", width: "30px" }}></img></div>
                    <div style={{ fontWeight: "bold", fontSize: "40px", marginLeft: "20px", marginTop: "50px" }}>18</div>
                    <div style={{ fontSize: "20px", marginLeft: "20px", marginTop: "20px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', color: "#443f49" }}>Chat Session</div>
                </div>
                <div onMouseEnter={() => sethovered3(true)} onMouseLeave={() => sethovered3(false)} style={{ height: "18em", width: "20em", borderRadius: "10%", borderStyle: "solid", borderWidth: "0.5px", borderColor: "#b0b0b0bb", boxShadow: ishovered3 ? "0px 2px 5px rgba(0, 0, 0, 0.2)" : "none" }}>

                    <div style={{ height: "50px", width: "45px", borderRadius: "10px", marginLeft: "20px", marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "rgb(177, 250, 190)" }}><img src={time} style={{ height: "30px", width: "30px" }}></img></div>
                    <div style={{ fontWeight: "bold", fontSize: "40px", marginLeft: "20px", marginTop: "50px" }}>47</div>
                    <div style={{ fontSize: "20px", marginLeft: "20px", marginTop: "20px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', color: "#443f49" }}>Study hours</div>
                </div>
                <div onMouseEnter={() => sethovered4(true)} onMouseLeave={() => sethovered4(false)} style={{ height: "18em", width: "20em", borderRadius: "10%", borderStyle: "solid", borderWidth: "0.5px", borderColor: "#b0b0b0bb", boxShadow: ishovered4 ? "0px 2px 5px rgba(0, 0, 0, 0.2)" : "none" }}>

                    <div style={{ height: "50px", width: "45px", borderRadius: "10px", marginLeft: "20px", marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "rgb(248, 249, 162)" }}><img src={badge} style={{ height: "30px", width: "30px" }}></img></div>
                    <div style={{ fontWeight: "bold", fontSize: "40px", marginLeft: "20px", marginTop: "50px" }}>9</div>
                    <div style={{ fontSize: "20px", marginLeft: "20px", marginTop: "20px", fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif', color: "#443f49" }}>Acheivements</div>
                </div>
            </div>

            <div style={{ height: "400px", width: "100%", marginTop: "4em", display: "flex", gap: "2em" }}>
                <div style={{ height: "400px", width: "60%", borderStyle: "solid", borderRadius: "10px" }}></div>
                <div style={{ height: "400px", width: "40%", borderStyle: "solid", borderRadius: "10px" }}></div>
            </div>
        </div>
    </>)
}

export default Dashboard