import { Routes, Route } from "react-router-dom";

import Loginx from "./components/auth/Loginx";
// import Home from "./pages/Home";
import Home from "./person/home";
function App() {
    return (
        <Routes>
            <Route path="/" element={<Loginx />} />
            <Route path="/home" element={<Home />} />
        </Routes>
    );
}

export default App;