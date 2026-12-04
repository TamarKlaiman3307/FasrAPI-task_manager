import { useEffect } from "react";
import { logout } from "../services/authService";

function useAutoLogout() {
    useEffect(() => {
        let timer;

        function resetTimer() {
            clearTimeout(timer);

            const token = localStorage.getItem("access_token");

            if (!token) return;

            timer = setTimeout(() => {
                logout();
                window.location.href = "/login";
            }, 15 * 60 * 1000);
        }

        const events = ["mousemove", "keydown", "click", "scroll"];

        events.forEach(event => {
            window.addEventListener(event, resetTimer);
        });

        window.addEventListener("auth-change", resetTimer);

        resetTimer();

        return () => {
            clearTimeout(timer);

            events.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });

            window.removeEventListener("auth-change", resetTimer);
        };
    }, []);
}

export default useAutoLogout;