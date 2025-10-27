import axios from "axios";
import { Poll, Option, Vote, Like, AuthCredentials, NewPoll } from "../types";

const authApi = axios.create({
  baseURL: "http://localhost:8080",
  withCredentials: true,
});

const mainApi = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
});

mainApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    const accessToken = JSON.parse(token).accessToken;
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else {
    const deviceId = localStorage.getItem("user");
    if (deviceId && config.headers) {
      config.headers["X-Device-ID"] = deviceId;
      config.headers.Authorization = `Bearer ${deviceId}`;
    }
  }
  return config;
});

mainApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Unauthorized - redirect to login or refresh token");
    }
    return Promise.reject(error);
  }
);

// Centralized API export
const api = {
  auth: {
    login: (credentials: AuthCredentials) =>
      authApi.post("/api/auth/login", credentials),
    register: (userData: any) => authApi.post("/api/auth/register", userData),
    logout: () => authApi.post("/api/auth/logout"),
    sendOtp: (email: string) => authApi.post("/api/auth/send-otp", { email }),
    verifyOtp: (email: string, otp: string) =>
      authApi.post("/api/auth/verify-otp", { email, otp }),
  },
  polls: {
    getAll: (): Promise<{ data: Poll[] }> => mainApi.get("/api/polls"),
    getById: (id: string): Promise<{ data: Poll }> =>
      mainApi.get(`/api/polls/${id}`),
    create: (poll: NewPoll): Promise<{ data: Poll }> =>
      mainApi.post("/api/polls", poll),
    delete: (id: string) => mainApi.delete(`/api/polls/${id}`),
    getDetailsById: (id: string): Promise<{ data: any }> =>
      mainApi.get(`/api/polls/${id}/details`),
  },
  options: {
    getByPoll: (pollId: string): Promise<{ data: Option[] }> =>
      mainApi.get(`/api/polls/${pollId}/options`),
    add: (pollId: string, option: Option) =>
      mainApi.post(`/api/polls/${pollId}/options`, option),
    delete: (id: string) => mainApi.delete(`/api/options/${id}`),
  },
  votes: {
    add: (pollId: string, optionId: string) =>
      mainApi.post(`/api/votes`, { poll_id: pollId,option_id: optionId }),
    getByPoll: (pollId: string): Promise<{ data: Vote[] }> =>
      mainApi.get(`/api/polls/${pollId}/votes`),
    getPollData: (pollId: string) => mainApi.get(`/api/votes/poll/${pollId}`),
  },
  likes: {
    add: (pollId: string) => mainApi.post(`/api/likes/`,{poll_id : pollId}),
    remove: (pollId: string) => mainApi.delete(`/api/polls/${pollId}/like`),
    getByPoll: (pollId: string): Promise<{ data: Like[] }> =>
      mainApi.get(`/api/polls/${pollId}/likes`),
  },
  users: {
    getProfile: (): Promise<{ data: any }> => mainApi.get("/api/user/profile"),
    updateProfile: (formData: any) =>
      mainApi.post("/api/user/profile", formData),
    getCurrentUser: (): Promise<{ data: any }> => mainApi.get("/api/user/me"),
  },
};

export default api;
