
const API_URL = "http://127.0.0.1:8000";

export async function login(email, password) {
    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: formData
    });

    if (!response.ok) {
        throw new Error("שם משתמש או סיסמה שגויים");
    }

    const data = await response.json();

    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);

    window.dispatchEvent(new Event("auth-change"));

    return data;
}

export async function refreshAccessToken() {
    const refreshToken = localStorage.getItem("refresh_token");

    const response = await fetch(`${API_URL}/refresh`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            refresh_token: refreshToken
        })
    });

    if (!response.ok) {
        logout();
        throw new Error("ההתחברות פגה, צריך להתחבר מחדש");
    }

    const data = await response.json();

    localStorage.setItem("access_token", data.access_token);

    return data.access_token;
}

export async function register(name, email, password) {
    const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "שגיאה בהרשמה");
    }

    return await response.json();
}

export function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    window.dispatchEvent(new Event("auth-change"));
}

export function getUserInfo() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return null;
    }

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));

        return {
            role: payload.role,
            id: Number(payload.sub)
        };
    } catch {
        return null;
    }
}

export function getUserRole() {
    return getUserInfo()?.role ?? null;
}
