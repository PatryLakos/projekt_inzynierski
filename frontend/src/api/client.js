import axios from "axios";
const baseURL = process.env.REACT_APP_API_URL || "http://localhost:3001";
export const http = axios.create({ baseURL });