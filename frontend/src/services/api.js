import axios from "axios";
import { clearStoredUser, getStoredUser } from "./authStorage";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_ORIGIN = new URL(API_URL, globalThis.location?.origin || "http://localhost").origin;

export const getAssetUrl = (url) =>
  url?.startsWith("/uploads/") || url?.startsWith("/api/uploads/")
    ? new URL(url, API_ORIGIN).toString()
    : url;

const knownErrorMessages = {
  "invalid email or password": "The email or password you entered is incorrect.",
  "a user with this email already exists": "An account with this email already exists.",
  "email already in use": "An account with this email already exists.",
  "your account has been deactivated. contact support.": "This account is currently unavailable. Please contact support.",
  "please provide name, email and password": "Please complete all required fields.",
  "please provide email and password": "Please enter your email and password.",
  "please provide travel date, number of travelers and contact phone": "Please add your travel date, traveler count, and contact number.",
  "please fill in all fields": "Please complete all required fields.",
  "please describe your interests": "Please tell us what you enjoy before continuing.",
  "please provide a destination and trip length": "Please enter a destination and trip length.",
  "please provide a destination": "Please enter a destination.",
  "tour not found": "We couldn't find this tour. It may have been removed.",
  "destination not found": "We couldn't find this destination. It may have been removed.",
  "booking not found": "We couldn't find this booking. It may have been removed.",
  "message not found": "We couldn't find this message. It may have been removed.",
  "user not found": "We couldn't find this account. It may have been removed.",
  "review not found": "We couldn't find this review. It may have been removed.",
  "not authorized to cancel this booking": "You don't have permission to cancel this booking.",
  "booking is already cancelled": "This booking has already been cancelled.",
  "you can only review tours you have booked": "You can leave a review after booking this tour.",
  "you have already reviewed this tour": "You've already reviewed this tour.",
  "cannot delete a destination with existing tours. remove its tours first.": "Remove this destination's tours before deleting it.",
  "at least one active admin is required.": "At least one active administrator must remain.",
  "ai response could not be parsed as json": "We couldn't create a result right now. Please try again.",
  "gemini returned an empty response. please try again.": "We couldn't create a result right now. Please try again.",
};

const statusMessages = {
  400: "Please check your information and try again.",
  401: "Please sign in again to continue.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "This information is already in use. Please check and try again.",
  413: "That file is too large. Please choose one under 4 MB.",
  422: "Please check the information you entered and try again.",
  429: "Please wait a moment before trying again.",
};

export const getErrorMessage = (error) => {
  const response = error?.response;
  const serverMessage = response?.data?.message;
  const normalizedMessage = typeof serverMessage === "string" ? serverMessage.trim().toLowerCase() : "";

  if (Object.hasOwn(knownErrorMessages, normalizedMessage)) {
    return knownErrorMessages[normalizedMessage];
  }

  if (!response) {
    if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
      return "This is taking longer than expected. Please try again.";
    }
    if (error?.isAxiosError || error?.request || error?.code === "ERR_NETWORK") {
      return "We couldn't connect. Check your internet connection and try again.";
    }
    return "Something went wrong. Please try again.";
  }

  if (response.status >= 500) {
    return "We hit a temporary issue. Please try again shortly.";
  }

  return statusMessages[response.status] || "Something went wrong. Please try again.";
};

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const stored = getStoredUser();
  if (stored) {
    const user = JSON.parse(stored);
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredUser();
    }
    return Promise.reject(error);
  }
);

export default api;
