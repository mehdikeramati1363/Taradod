
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./page/login";
import Home from "./page/home";
/* import Admin from "./page/Admin"; */

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Login />} />

                <Route path="/home" element={<Home />} />

                {/* <Route path="/admin" element={<Admin />} /> */}

            </Routes>

        </BrowserRouter>

    );

}

export default App;