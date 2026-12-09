// import { useEffect, useState } from "react";
// import { AuthContext } from "./AuthContext";

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [token, setToken] = useState(null);
//   const [loading, setIsLoading] = useState(true);

//   const setIsLoadingDone = async () => {
//     setIsLoading(false);
//   };

//   useEffect(() => {
//     async function loadData() {
//       const storedUser = localStorage.getItem("user");
//       const storedToken = localStorage.getItem("token");

//       if (storedUser && storedToken) {
//         try {
//           setUser(JSON.parse(storedUser));
//           setToken(JSON.parse(storedToken));
//         } catch (error) {
//           console.error("Erro ao ler sessao salva:", error);
//           localStorage.removeItem("user");
//           localStorage.removeItem("token");
//         }
//       }

//       await setIsLoadingDone();
//     }

//     loadData();
//   }, []);

//   function signIn(userData, token) {
//     localStorage.setItem("user", JSON.stringify(userData));
//     localStorage.setItem("token", JSON.stringify(token));
//     setUser(userData);
//   }

//   function signOut() {
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
//     setUser(null);
//   }

//   const isAdmin = user?.profile === "ADMIN";
//   const isAuthenticated = !!user;
//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         token,
//         isAdmin,
//         isAuthenticated,
//         signIn,
//         signOut,
//         loading,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { api } from "../src/services/api";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  const signOut = useCallback(async () => {
    try {
      // Avisa o backend para limpar o cookie httpOnly
      await api("POST", "/users/logout");
    } catch {
      // Ignora erro se a sessão já tiver caído
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    function loadData() {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");

      if (storedUser && storedToken) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(JSON.parse(storedToken));
        } catch (error) {
          console.error("Erro ao ler sessao salva:", error);
          localStorage.removeItem("user");
          localStorage.removeItem("token");
        }
      }

      setIsLoading(false);
    }

    loadData();
  }, []);

  // Mantém o estado do React sincronizado quando o api.js renovar o token em segundo plano
  useEffect(() => {
    function handleTokenRefreshed(event) {
      const { token: newToken, user: refreshedUser } = event.detail;
      setToken(newToken);
      if (refreshedUser) {
        setUser(refreshedUser);
      }
    }

    function handleSessionExpired() {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
      setToken(null);

      toast.info("Sua sessão expirou por inatividade. Faça login novamente.", {
        toastId: "session-expired",
        autoClose: 5000,
      });

      if (location.pathname !== "/login") {
        navigate("/login", {
          state: { from: location.pathname },
          replace: true,
        });
      }
    }

    window.addEventListener("auth:token-refreshed", handleTokenRefreshed);
    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:token-refreshed", handleTokenRefreshed);
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [navigate, location.pathname]);

  function signIn(userData, newToken) {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", JSON.stringify(newToken));
    setUser(userData);
    setToken(newToken);
  }

  const isAdmin = user?.profile === "ADMIN";
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin,
        isAuthenticated,
        signIn,
        signOut,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
