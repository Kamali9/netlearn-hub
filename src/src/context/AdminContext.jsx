import { useState } from "react";
import { AdminContext } from "./adminContextInstance";
import { authenticateQuestionAdmin } from "../services/questionContentService";

export const AdminProvider = ({ children }) => {
  const [token, setToken] = useState("");

  const login = async (adminToken) => {
    await authenticateQuestionAdmin(adminToken);
    setToken(adminToken);
  };

  const logout = () => {
    setToken("");
  };

  return (
    <AdminContext.Provider
      value={{
        token,
        isAdmin: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};