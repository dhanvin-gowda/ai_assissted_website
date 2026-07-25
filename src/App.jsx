import {BrowserRouter,Routes,Route} from "react-router-dom"
import Homepage from "./homepage"
import Signup from "./signuppage"
import Login from "./loginpage"
import Dashboard from "./dashboardmain"
import {Protectedhomepage} from "./protectedroute"
function App() {
    return(<>
    <BrowserRouter>
    <Routes>
        <Route path="/" element={<Homepage/>}/>
     
        <Route path="/signup" element={<Signup/>}/>
   
        <Route path="/login" element={<Login/>}/>

        <Route element={<Protectedhomepage/>}>
        <Route path="/dashboard" element={<Dashboard/>}/>
        </Route>

        
    </Routes>
    </BrowserRouter>
        </>
    )
}
export default App
