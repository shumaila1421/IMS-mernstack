import { createContext, useCallback, useState } from "react";
import { MANAGER_ROLES } from "../lib/constants";

export const UserStore = createContext();

export default function UserContext({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Login ke baad token aur user dono save karo (pehle ye Login page mein tha)
  // useCallback: function har render par naya na bane. Warna DashboardLayout ka
  // useEffect (jis ki dependency updateUser hai) bar bar chalta rahta.
  const login = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  // User ki maloomat badli (profile edit, role refresh) to state aur storage dono update
  const updateUser = useCallback((userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  // Logout ka code pehle Sidebar mein tha
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // admin ya manager hai? Pehle ye line 3 pages mein copy thi
  const canManage = MANAGER_ROLES.includes(user?.role);

  return (
    <UserStore.Provider
      value={{ user, setUser, login, updateUser, logout, canManage }}
    >
      {children}
    </UserStore.Provider>
  );
}
