// Importa ibikenewe bya React kugirango irema no gukoresha imbonezamubano
import { createContext, useContext, useEffect, useState } from "react";

// Rema imbonezamubano y'umukoresha izatangwa ku porogaramu yose
const AuthContext = createContext(null);

// Porogaramu itanga amakuru y'umukoresha ku porogaramu yose (Provider)
export function AuthProvider({ children }) {
  // Amakuru y'umukoresha uzinjiye (null niba atarayinjira)
  const [user, setUser] = useState(null);
  // Token y'umukoresha uzinjiye
  const [token, setToken] = useState(null);
  // Imiterere yo gutunganya: true mu gihe porogaramu itangira
  const [loading, setLoading] = useState(true);

  // Mu gihe porogaramu itangira, suzuma niba amakuru y'umukoresha asanzwe abitswe
  useEffect(() => {
    const savedUser = localStorage.getItem("sms_user");
    const savedToken = localStorage.getItem("sms_token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setLoading(false);
  }, []);

  // Porogaramu yo kwinjira: bika amakuru y'umukoresha na token
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("sms_user", JSON.stringify(userData));
    localStorage.setItem("sms_token", authToken);
  };

  // Porogaramu yo gusohoka: siba amakuru yose y'umukoresha
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("sms_user");
    localStorage.removeItem("sms_token");
  };

  // Ifasha kumenya vuba niba umukoresha ufite uruhare rwa admin
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider value={{
      user, token, login, logout, loading,
      isAuthenticated: !!token,
      isAdmin, // Erekana niba umukoresha ari admin
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook ifasha gutunga amakuru y'umukoresha aho ari hose mu porogaramu
export const useAuth = () => useContext(AuthContext);
