import { lazy, Suspense } from "react";
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import CreateInterview from "./pages/CreateInterview";
import CareerAssistant from "./pages/CareerAssistant";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Interview from "./pages/Interview";
import Result from "./pages/Result";
import ResumeInterview from "./pages/ResumeInterview";

const Analytics = lazy(() => import("./pages/Analytics"));

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/career" element={<CareerAssistant />} />
        <Route path="/interviews" element={<Dashboard showAll />} />
        <Route path="/analytics" element={
          <Suspense fallback={<p role="status">Loading analytics…</p>}>
            <Analytics />
          </Suspense>
        } />
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/interviews/create"
          element={<CreateInterview />}
        />

        <Route
          path="/interviews/:id"
          element={<Interview />}
        />

        <Route
          path="/result/:id"
          element={<Result />}
        />

        <Route
          path="/resume-interview"
          element={<ResumeInterview />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}

export default App;