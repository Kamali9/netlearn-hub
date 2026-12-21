
import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const title = pageTitles[location.pathname] || "NetLearn Hub";

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <AdminProvider>
      <div className="min-h-screen w-full bg-app-bg">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="min-h-screen lg:ml-64">
          <Header
            title={title}
            description="Welcome to your networking learning space"
            onMenuClick={() => setIsSidebarOpen(true)}
          />

          <main className="min-w-0 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminProvider>
  );
};

export default MainLayout;
