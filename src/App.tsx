import { useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { ActiveExam } from "./screens/ActiveExam";
import { Analytics } from "./screens/Analytics";
import { Dashboard } from "./screens/Dashboard";
import { MockExams } from "./screens/MockExams";
import { PracticeBySection } from "./screens/PracticeBySection";
import { QuestionBank } from "./screens/QuestionBank";
import { ResultsReview } from "./screens/ResultsReview";
import { Settings } from "./screens/Settings";
import { useAppState } from "./services/storage";
import { EmptyState, Button, Card } from "./components/ui";

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return hash || "dashboard";
}

export function App() {
  const { questionBankStatus, questionBankMessage } = useAppState();
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(currentRoute());
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.location.hash = "dashboard";
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (nextRoute: string) => {
    window.location.hash = nextRoute;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const path = route.split("?")[0];
  const [root, id] = path.split("/");

  let screen;
  if (root === "dashboard") screen = <Dashboard navigate={navigate} />;
  else if (root === "mock-exams") screen = <MockExams navigate={navigate} />;
  else if (root === "practice") screen = <PracticeBySection route={route} navigate={navigate} />;
  else if (root === "question-bank") screen = <QuestionBank navigate={navigate} />;
  else if (root === "analytics") screen = <Analytics navigate={navigate} />;
  else if (root === "settings") screen = <Settings />;
  else if (root === "exam" && id) screen = <ActiveExam attemptId={id} navigate={navigate} />;
  else if (root === "results" && id) screen = <ResultsReview attemptId={id} navigate={navigate} />;
  else {
    screen = (
      <EmptyState
        title="Page not found"
        body="That route is not part of the exam prep app."
        action={<Button onClick={() => navigate("dashboard")}>Back to dashboard</Button>}
      />
    );
  }

  return (
    <Layout route={route} navigate={navigate}>
      {questionBankStatus === "fallback" ? (
        <Card className="mb-5 border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <div className="font-bold">Question bank fallback active</div>
          <div className="mt-1 leading-6">
            {questionBankMessage ??
              "The full runtime question bank could not be loaded. The app is using the demo fallback until the asset is available."}
          </div>
        </Card>
      ) : null}
      {screen}
    </Layout>
  );
}
