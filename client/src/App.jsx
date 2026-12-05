import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import useAutoLogout from "./hooks/useAutoLogout";
import Tasks from "./components/Tasks";
import Home from "./components/Home";

function App() {
    useAutoLogout();

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/home" element={<Home />} />
        </Routes>
    );
}

export default App;