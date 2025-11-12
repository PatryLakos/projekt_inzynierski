import axios from "axios";
// CRA env: set REACT_APP_API_URL to e.g. http://localhost:5000/api
const baseURL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
export const http = axios.create({ baseURL, withCredentials: true });

// Global 401 handler: wygasły lub nieprawidłowy token
http.interceptors.response.use(
	(resp) => resp,
	(error) => {
		try {
			const status = error?.response?.status;
			const msg = (error?.response?.data?.message || "").toLowerCase();
			if (status === 401 && (msg.includes("expired") || msg.includes("invalid token") || msg.includes("missing token"))) {
				// wyczyść sesję i przekieruj na logowanie
				localStorage.removeItem("token");
				localStorage.removeItem("user");
				delete http.defaults.headers.common["Authorization"];
				// unikaj pętli przekierowań
				if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
					window.location.assign("/login");
				}
			}
		} catch {}
		return Promise.reject(error);
	}
);