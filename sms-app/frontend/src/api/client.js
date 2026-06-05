// Importa axios kugirango isabe API ya backend
import axios from "axios";

// Rema imbonezamubano ya axios hamwe n'aderesi nkuru ya API
const api = axios.create({ baseURL: "http://localhost:5555/api" });

// Shyiramo token mu bisabwa byose mbere yo koherezwa ku seriveri
api.interceptors.request.use((config) => {
  // Fata token ivuye mu bubiko bwa maburasi (localStorage)
  const token = localStorage.getItem("sms_token");
  // Niba token ihari, iyongeraho mu umutwaro w'inyandiko Authorization
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Suzuma ibisubizo bya seriveri: niba token yarangiye (401), sohoka vuba
api.interceptors.response.use(
  (response) => response, // Ibisubizo biza neza bisubizwa neza
  (error) => {
    // Niba seriveri isubije 401 (token yarangiye cg iya binyoma), sohoka
    if (error.response?.status === 401) {
      localStorage.removeItem("sms_token");
      localStorage.removeItem("sms_user");
      // Subiza ku paji yo kwinjira
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Ohereza imbonezamubano ya API nk'ibanze
export default api;
