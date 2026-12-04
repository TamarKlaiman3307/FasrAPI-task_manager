import { useState } from "react";
import { register } from "../services/authService";
import { Link } from "react-router-dom";
import Background from "./Background";


function Register() {
const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [message, setMessage] = useState("");
const [error, setError] = useState("");

async function handleRegister(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
        await register(name, email, password);
        setMessage("נרשמת בהצלחה!");
        setName("");
        setEmail("");
        setPassword("");
    } catch (err) {
        setError(err.message);
    }
}

 return (

    <div className="register-page">
        <Background />

        <div className="register-content">
            <h1>Register</h1>

 <form onSubmit={handleRegister}>
        <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
        />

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


        <button type="submit">Register</button>
    </form>

<p>
    כבר יש לך חשבון? <Link to="/login">להתחברות</Link>
</p>

{message && <p className="success">{message}</p>}
{error && <p className="error">{error}</p>}
        </div>
    </div>
);

}


export default Register;