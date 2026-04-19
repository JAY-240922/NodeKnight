import axios from "axios";

const newRequest = axios.create({
  baseURL: `http://${window.location.hostname}:8800/api/`,
  withCredentials: true,
});

newRequest.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default newRequest;
