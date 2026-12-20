
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Learning from "./pages/Learning";
import Networking from "./pages/Networking";
import NetworkingMap from "./pages/NetworkingLesson";
import InterviewQA from "./pages/InterviewQA";
import Troubleshooting from "./pages/Troubleshooting";
import Progress from "./pages/Progress";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/learning" element={<Learning />} />

          {/* Networking lessons */}
          <Route
            path="/networking"
            element={<NetworkingMap />}
          />
          <Route path="/networking/:topicId" element={<Networking />} />

          <Route path="/interview" element={<InterviewQA />} />
          <Route path="/troubleshooting" element={<Troubleshooting />} />
          {/* <Route path="/bookmarks" element={<Bookmarks />} /> */}
          <Route path="/progress" element={<Progress />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
