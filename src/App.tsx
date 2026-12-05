import { Suspense, lazy } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { AppLayout, MarketingLayout, PageContainer, ScrollManager } from "./components/layout";
import Intake from "./pages/Intake";
import Landing from "./pages/Landing";
import Simulation from "./pages/Simulation";

// Recharts is heavy, so the report page loads on demand.
const Report = lazy(() => import("./pages/Report"));

function NotFound() {
  return (
    <PageContainer>
      <h1 className="mb-3 font-display text-3xl font-bold">Page not found</h1>
      <Link to="/" className="font-semibold text-brand underline">Back to the home page</Link>
    </PageContainer>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<MarketingLayout />}>
          <Route index element={<Landing />} />
        </Route>
        <Route element={<AppLayout />}>
          <Route path="new" element={<Intake />} />
          <Route path="run" element={<Simulation />} />
          <Route
            path="report"
            element={
              <Suspense fallback={<PageContainer><p className="text-mute">Loading report…</p></PageContainer>}>
                <Report />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
