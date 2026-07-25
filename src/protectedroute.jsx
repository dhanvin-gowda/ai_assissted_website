import { Outlet,Navigate } from "react-router-dom";

function Protectedhomepage(){
    const token = localStorage.getItem("token");
    return token?  <Outlet/>:<Navigate to="/"/>
}



export {Protectedhomepage}