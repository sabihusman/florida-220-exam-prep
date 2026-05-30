import { useState } from "react";
import { useAppState } from "../services/storage";
import { downloadText } from "../utils/format";
import { PageHeader } from "../components/Layout";
import { Button, Card, Dialog, FieldLabel, TextArea } from "../components/ui";

export function Settings() {
  const { state, actions } = useAppState();
  const [questionImport, setQuestionImport] = useState("");
  const [progressImport, setProgressImport] = useState("");
  const [message, setMessage] = useState("");
  const [showAnalyticsConfirm, setShowAnalyticsConfirm] = useState(false);

  const runQuestionImport = () => {
    const report = actions.importQuestions(questionImport);
    setMessage(`Question import: ${report.imported} imported, ${report.rejected} rejected.`);
  };

  const runProgressImport = () => {
    const report = actions.importProgress(progressImport);
    setMessage(`Progress import: ${report.imported} records imported, ${report.rejected} rejected.`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Import, export, and preferences"
        description="Question-bank imports are validated before saving. User progress can be exported separately from question content."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Appearance</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Light and dark mode are saved locally.</p>
          <div className="mt-4 flex gap-2">
            <Button variant={state.theme === "light" ? "primary" : "secondary"} onClick={() => actions.setTheme("light")}>
              Light
            </Button>
            <Button variant={state.theme === "dark" ? "primary" : "secondary"} onClick={() => actions.setTheme("dark")}>
              Dark
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">PWA support</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            The app includes a web manifest, installable icon, and service worker registration in production builds.
          </p>
          <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
            Manifest: configured. Offline shell cache: configured. Local progress: persisted in browser storage.
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Question bank import/export</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Import an array of questions or an object with a <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">questions</code> array. Valid records are saved; invalid records are reported.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => downloadText("florida-220-question-bank.json", actions.exportQuestionBank())}
            >
              Export question bank
            </Button>
          </div>
          <div className="mt-4">
            <FieldLabel>Paste question JSON</FieldLabel>
            <TextArea
              className="mt-2 min-h-40"
              value={questionImport}
              onChange={(event) => setQuestionImport(event.target.value)}
              placeholder='{"questions":[...]}'
            />
            <Button className="mt-3" onClick={runQuestionImport} disabled={!questionImport.trim()}>
              Validate and import
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Progress import/export</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Export attempts, answer history, bookmarks, confidence ratings, notes, and missed-reason tags.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => downloadText("florida-220-progress.json", actions.exportProgress())}>
              Export progress
            </Button>
            <Button variant="danger" onClick={() => actions.resetProgress()}>
              Reset progress
            </Button>
          </div>
          <div className="mt-4">
            <FieldLabel>Paste progress JSON</FieldLabel>
            <TextArea
              className="mt-2 min-h-40"
              value={progressImport}
              onChange={(event) => setProgressImport(event.target.value)}
              placeholder='{"attempts":[...],"answerHistory":[...]}'
            />
            <Button className="mt-3" onClick={runProgressImport} disabled={!progressImport.trim()}>
              Import progress
            </Button>
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Reset analytics</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Clears all exam history, scores, and exposure counts for a clean practice restart. Your bookmarks, notes, and
          confidence ratings are preserved. This cannot be undone.
        </p>
        <div className="mt-4">
          <Button variant="danger" onClick={() => setShowAnalyticsConfirm(true)}>
            Reset analytics
          </Button>
        </div>
      </Card>

      <Dialog
        open={showAnalyticsConfirm}
        onClose={() => setShowAnalyticsConfirm(false)}
        title="Reset analytics?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAnalyticsConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                actions.resetAnalytics();
                setShowAnalyticsConfirm(false);
                setMessage("Analytics reset. All exam history and score counters have been cleared.");
              }}
            >
              Reset analytics
            </Button>
          </>
        }
      >
        <p>
          This will erase all exam attempts, answer history, and per-question score counters. Your{" "}
          <strong>bookmarks, notes, and confidence ratings</strong> will not be affected. This action cannot be undone.
        </p>
      </Dialog>

      {message || state.lastImportReport ? (
        <Card className="mt-6 p-5">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Latest import report</h2>
          {message ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p> : null}
          {state.lastImportReport ? (
            <div className="mt-3">
              <div className="text-sm text-slate-600 dark:text-slate-300">
                Imported {state.lastImportReport.imported}; rejected {state.lastImportReport.rejected}.
              </div>
              {state.lastImportReport.issues.length ? (
                <div className="mt-3 max-h-64 overflow-auto rounded-md bg-slate-50 p-3 text-sm dark:bg-slate-950">
                  {state.lastImportReport.issues.map((issue) => (
                    <div key={`${issue.index}-${issue.message}`} className="py-1 text-rose-700 dark:text-rose-300">
                      Row {issue.index + 1}: {issue.id ? `${issue.id} - ` : ""}
                      {issue.message}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>
      ) : null}
    </>
  );
}
