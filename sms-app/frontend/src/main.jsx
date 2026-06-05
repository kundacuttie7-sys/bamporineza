// Importa StrictMode kugirango React itwereke amakosa mu gihe cyo guteza imbere
import { StrictMode } from "react";
// Importa createRoot kugirango irema aho porogaramu itangira mu HTML
import { createRoot } from "react-dom/client";
// Importa BrowserRouter kugirango itange uburyo bwo kugenda mu maburasi
import { BrowserRouter } from "react-router-dom";
// Importa AuthProvider kugirango itange amakuru y'umukoresha ku porogaramu yose
import { AuthProvider } from "./context/AuthContext.jsx";
// Importa porogaramu nkuru ishinzwe gucunga inzira zose
import App from "./App.jsx";
// Importa imiterere ya Tailwind CSS n'ibara bya sisitemu
import "./index.css";

// Tangira porogaramu mu HTML element ifite id="root"
createRoot(document.getElementById("root")).render(
  // StrictMode itwereka amakosa mu gihe cyo guteza imbere
  <StrictMode>
    {/* BrowserRouter itanga uburyo bwo kugenda mu maburasi ya URL */}
    <BrowserRouter>
      {/* AuthProvider itanga amakuru y'umukoresha ku porogaramu yose */}
      <AuthProvider>
        {/* App ni porogaramu nkuru irimo inzira zose */}
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
