
import { Routes, Route, Navigate } from "react-router-dom";

import Loginx from "./components/auth/Loginx";
import Home from "./person/home";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Loginx />} />
            <Route path="/login" element={<Loginx />} />
            <Route path="/home/*" element={<Home />} />

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />
        </Routes>
    );
}

export default App;
