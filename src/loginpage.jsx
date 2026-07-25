import { useState } from "react"
import { useNavigate } from "react-router-dom"
import library from "/library.png"
import google from "/google.svg"


function Login() {
    const [getemail, setemail] = useState("");
    const [getpassword, setpassword] = useState("");
    const [sendemailmsg, setemailmsg] = useState("");
    const [sendpasswordmsg, setpasswordmsg] = useState("");
    const [sendresponse, setresponse] = useState("");
    const navigate = useNavigate();

    const get_data = async (event) => {
        event.preventDefault();
        if (getemail === "") {
            setemailmsg("enter the email")
            return;
        }
        if (getpassword === "") {
            setpasswordmsg("enter the password");
            return;
        }

        try {
            const send_data = await fetch("http://localhost:8000/login",
                {
                    method: "post",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        email: getemail,
                        password: getpassword,
                    })
                }
            )
            const resp = await send_data.json();

            if (send_data.status === 400 && resp.message === "invalid email") {
                setemailmsg(resp.message);
                return
            }
            if (send_data.status === 400 && resp.message === "incorrect password") {
                setpasswordmsg(resp.message);
                return
            }
            if (send_data.status === 200) {
                localStorage.setItem("token", resp.token)
                navigate("/dashboard");
            }
            setresponse(resp.message);


        }
        catch (err) {
            console.log(err)
        }
    }

    return (<>
        <div style={{ width: "100%", height: "800px", display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
            <img src={library} style={{ height: "100px", width: "100px" }}></img>
            <span className="login_text">AI Study Assistent</span>
            <span style={{ fontFamily: "Calibri, Segoe UI, Arial, sans-serif", color: "#87838c", fontSize: "20px" }}>Empowering students with intelligent learning</span>
            <div className="loginbox" style={{ height: "500px", width: "500px", marginTop: "30px", borderRadius: "20px" }}>
                <div style={{ marginLeft: "40px", marginTop: "20px", fontFamily: "Calibri, Segoe UI, Arial, sans-serif", fontSize: "25px", fontWeight: "bold" }}>welcome</div>
                <form>
                    <div style={{ marginLeft: "50px", marginTop: "30px", fontFamily: "Calibri, Segoe UI, Arial, sans-serif", fontSize: "20px", fontWeight: "bold", marginBottom: "5px", color: "black" }}>Email</div>

                    <input type="Email" placeholder="Email" value={getemail} onChange={(e) => { setemail(e.target.value) }} autoFocus style={{ height: "40px", width: "400px", marginLeft: "40px", textAlign: "center", borderRadius: "10px", color: "#0a0909fd" }}></input><br></br>
                    <span style={{ color: "red", marginLeft: "3em" }}>{sendemailmsg}</span>
                    <div style={{ marginLeft: "50px", marginTop: "30px", fontFamily: "Calibri, Segoe UI, Arial, sans-serif", fontSize: "20px", fontWeight: "bold", marginBottom: "5px" }}>Password</div>

                    <input type="password" placeholder="Password" value={getpassword} onChange={(e) => { setpassword(e.target.value) }} autoFocus style={{ height: "40px", width: "400px", marginLeft: "40px", textAlign: "center", borderRadius: "10px" }}></input><br></br>
                    <span style={{ color: "red", marginLeft: "3em" }}>{sendpasswordmsg}</span>
                    <span style={{ fontFamily: "Calibri, Segoe UI, Arial, sans-serif", color: "#1d38e7fd", fontWeight: "bold", marginLeft: "130px", marginTop: "10px", cursor: "pointer" }}>Forgot password?</span>

                    <span style={{ color: "red", marginLeft: "3em" }}>{sendresponse}</span>
                    <button className="signup" onClick={get_data}>Login &nbsp; →</button>
                </form>
                <div className="google_signup" type="submit" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1em", fontFamily: "Calibri, Segoe UI, Arial, sans-serif", fontSize: "20px", fontWeight: "bold", height: "40px", width: "380px", borderStyle: "solid", borderWidth: "1px", borderColor: "#b4aeaeea", marginLeft: "50px", marginTop: "30px", borderRadius: "10px" }}><img src={google} style={{ height: "20px", width: "20px" }}></img>Continue with Google</div>
                <div style={{ color: "#443f49", marginLeft: "60px", marginTop: "30px" }}>Don't have an account?<a style={{ cursor: "pointer", color: "blue" }} onClick={() => { navigate("/signup") }} >&nbsp;Signup</a></div>
            </div>

        </div>
    </>)
}

export default Login