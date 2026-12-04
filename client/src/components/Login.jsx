
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Background from "./Background";
import { login } from "../services/authService";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleLogin(e) {
        e.preventDefault();
        setError("");

        try {
            await login(email, password);
            navigate("/home");
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="register-page">
            <Background />

            <div className="register-content">
                <h1>Login</h1>

                <form onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>
                </form>

                <p>
                    אין לך חשבון? <Link to="/register">להרשמה</Link>
                </p>

                {error && <p className="error">{error}</p>}
            </div>
        </div>
    );
}

export default Login;
