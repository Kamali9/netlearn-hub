
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "../common/Header";
import { AdminProvider } from "../../context/AdminContext";

const pageTitles = {
  "/": "Dashboard",
  "/learning": "Learning",
  "/networking": "Networking Concepts",
  "/interview": "Interview Questions & Answers",
  "/troubleshooting": "Troubleshooting",
  "/bookmarks": "My Bookmarks",
  "/progress": "My Progress",
};

const MainLayout = () => {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "NetLearn Hub";

  return (
    <AdminProvider>
      <div className="min-h-screen w-full bg-app-bg">
        <Sidebar />

        <div className="ml-64 min-h-screen">
          <Header
            title={title}
            description="Welcome to your networking learning space"
          />

          <main className="p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminProvider>
  );
};

export default MainLayout;
