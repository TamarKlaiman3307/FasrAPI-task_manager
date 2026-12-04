
import { refreshAccessToken } from "./authService";

const API_URL = "http://127.0.0.1:8000";

export async function apiRequest(path, method = "GET", body = null) {
    let token = localStorage.getItem("access_token");

    const options = {
        method,
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    let response = await fetch(`${API_URL}${path}`, options);

    if (response.status === 401) {
        token = await refreshAccessToken();

        options.headers.Authorization = `Bearer ${token}`;

        response = await fetch(`${API_URL}${path}`, options);
    }

    if (!response.ok) {
        let message = "הבקשה נכשלה";

        try {
            const errorData = await response.json();
            message = errorData.detail || message;
        } catch {
            // לא התקבלה הודעת שגיאה בפורמט JSON
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}
