import axios from "axios";
// CRA env: set REACT_APP_API_URL to e.g. http://localhost:5000/api
const baseURL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
export const http = axios.create({ baseURL, withCredentials: true });