import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useAdmin } from "../../context/useAdmin";
import { ccnaDomains } from "../../data/ccna/ccnaTopics";
import { getExperienceBands } from "../../services/questionContentService";

const questionTypes = [
  "Conceptual",
  "Comparison",
  "Design",
  "Practical",
  "Troubleshooting",
  "Behavioral",
];

function toDraft(item, track) {
  return {
    track: item?.track || track || "general",
    category: item?.category || "",
    topicId: item?.topicId || "",
    experience: item?.experience || "0-2 years",
    questionType: item?.questionType || "Conceptual",
    question: item?.question || "",
    answer: item?.answer || "",
    scenario: item?.scenario || "",
    keyPoints: (item?.keyPoints || []).join("\n"),
    steps: (item?.steps || []).join("\n"),
    example: item?.example || "",
    commands: (item?.commands || [])
      .map((command) => `${command.command} | ${command.purpose || command.description || ""}`)
      .join("\n"),
  };
}

function parseLines(value) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function toPayload(draft) {
  const commands = draft.commands
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf("|");
      if (separatorIndex < 1 || separatorIndex === line.length - 1) {
        throw new Error("Enter each command as: command | purpose.");
      }
      return {
        command: line.slice(0, separatorIndex).trim(),
        purpose: line.slice(separatorIndex + 1).trim(),
      };
    });

  const payload = {
    experience: draft.experience,
    questionType: draft.questionType,
    question: draft.question.trim(),
    answer: draft.answer.trim(),
  };
  if (draft.category.trim()) payload.category = draft.category.trim();
  if (draft.scenario.trim()) payload.scenario = draft.scenario.trim();
  if (draft.example.trim()) payload.example = draft.example.trim();
  const keyPoints = parseLines(draft.keyPoints);
  const steps = parseLines(draft.steps);
  if (keyPoints.length) payload.keyPoints = keyPoints;
  if (steps.length) payload.steps = steps;
  if (commands.length) payload.commands = commands;
  if (draft.track === "ccna") payload.topicId = draft.topicId;
  return payload;
}

function Field({ label, children, required = false }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-heading">
        {label}{required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}

const fieldClassName =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-heading outline-none focus:border-primary";
const textAreaClassName = `${fieldClassName} min-h-24 resize-y`;

export default function QuestionAdminTools({
  apiEnabled,
  track,
  allowTrackSelection = false,
  onCreate,
  onUpdate,
  onDelete,
  children,
}) {
  const { token, isAdmin } = useAdmin();
  const [draft, setDraft] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [adminError, setAdminError] = useState("");

  const openCreate = () => {
    setAdminError("");
    setEditingItem(null);
    setDraft({
      ...toDraft(null, track === "troubleshooting" ? "general" : track),
      questionType: track === "troubleshooting" ? "Troubleshooting" : "Conceptual",
    });
  };

  const openEdit = (item) => {
    setAdminError("");
    setEditingItem(item);
    setDraft(toDraft(item, item.track || track));
  };

  // const authenticate = async (event) => {
  //   event.preventDefault();
  //   setIsBusy(true);
  //   setAdminError("");
  //   try {
  //     await authenticateQuestionAdmin(tokenInput);
  //     setToken(tokenInput);
  //     setTokenInput("");
  //     setIsAuthOpen(false);
  //   } catch (error) {
  //     setAdminError(
  //       error instanceof Error ? error.message : "Admin authentication failed."
  //     );
  //   } finally {
  //     setIsBusy(false);
  //   }
  // };

  const saveDraft = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setAdminError("");
    try {
      const payload = toPayload({
        ...draft,
        questionType:
          track === "troubleshooting" ? "Troubleshooting" : draft.questionType,
      });
      if (editingItem) {
        await onUpdate(editingItem.track || track, editingItem.id, payload, token);
      } else {
        await onCreate(draft.track, payload, token);
      }
      setDraft(null);
      setEditingItem(null);
    } catch (error) {
      setAdminError(
        error instanceof Error ? error.message : "Unable to save this question."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const deleteItem = async (item) => {
    if (!window.confirm("Delete this question permanently?")) return;
    setIsBusy(true);
    setAdminError("");
    try {
      await onDelete(item.track || track, item.id, token);
    } catch (error) {
      setAdminError(
        error instanceof Error ? error.message : "Unable to delete this question."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const actions = {
    canManage: Boolean(isAdmin && apiEnabled),
    openCreate,
    openEdit,
    deleteItem,
    isBusy,
    track,
  };

  return (
    <>
      {typeof children === "function" ? children(actions) : children}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-bg p-4">
        <p className="text-sm text-body">
          {apiEnabled
            ? token
              ? "Shared API editing is enabled for this session."
              : "Content is shared through the API. Admin authentication is required to edit."
            : "Showing bundled questions. Configure VITE_CONTENT_API_URL and run the content API to enable shared CRUD."}
        </p>
        <div className="flex flex-wrap gap-2">
          {isAdmin && apiEnabled ? (
            <>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                <Plus size={16} />
                {track === "troubleshooting" ? "Add scenario" : "Add question"}
              </button>
            </>

          ) : apiEnabled ? (
            <p className="text-sm text-muted">
              Login using the Header admin icon to enable editing.
            </p>
          ) : null}
        </div>
      </div>

      {adminError && !draft && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {adminError}
        </p>
      )}

      {/* {isAuthOpen && (
        <div
          className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-900/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsAuthOpen(false);
          }}
        >
          <form
            onSubmit={authenticate}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-access-title"
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="admin-access-title" className="text-lg font-bold text-heading">
                  Admin access
                </h2>
                <p className="mt-1 text-sm text-body">
                  Enter the API admin token to manage shared question content.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthOpen(false)}
                aria-label="Close admin access"
                className="rounded-lg p-1 text-muted hover:bg-app-bg"
              >
                <X size={20} />
              </button>
            </div>
            <Field label="API admin token" required>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                className={fieldClassName}
              />
            </Field>
            {adminError && (
              <p role="alert" className="text-sm text-red-700">{adminError}</p>
            )}
            <button
              type="submit"
              disabled={isBusy}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isBusy ? "Checking…" : "Authenticate"}
            </button>
          </form>
        </div>
      )} */}

      {draft && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-900/60 p-3 sm:p-6">
          <form
            onSubmit={saveDraft}
            role="dialog"
            aria-modal="true"
            aria-labelledby="question-editor-title"
            className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-app-bg shadow-2xl"
          >
            <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-primary px-5 py-4 text-white">
              <div>
                <h2 id="question-editor-title" className="font-bold">
                  {editingItem ? "Edit question" : track === "troubleshooting" ? "Add scenario" : "Add question"}
                </h2>
                <p className="text-xs text-white/75">Changes are saved to the shared content API.</p>
              </div>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Close question editor"
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </header>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
              {allowTrackSelection && !editingItem && (
                <Field label="Content track" required>
                  <select
                    value={draft.track}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        track: event.target.value,
                        topicId: "",
                      }))
                    }
                    className={fieldClassName}
                  >
                    <option value="general">Network engineer</option>
                    <option value="ccna">CCNA</option>
                  </select>
                </Field>
              )}
              {draft.track === "ccna" ? (
                <Field label="CCNA topic" required>
                  <select
                    required
                    value={draft.topicId}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        topicId: event.target.value,
                      }))
                    }
                    className={fieldClassName}
                  >
                    <option value="">Select a topic</option>
                    {ccnaDomains.map((domain) => (
                      <optgroup key={domain.id} label={domain.title}>
                        {domain.topics.map((topic) => (
                          <option key={topic.id} value={topic.id}>
                            {topic.code} · {topic.title}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </Field>
              ) : (
                <Field label="Category" required>
                  <input
                    required
                    maxLength={120}
                    value={draft.category}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        category: event.target.value,
                      }))
                    }
                    placeholder="Fundamentals, Routing, Services…"
                    className={fieldClassName}
                  />
                </Field>
              )}
              <Field label="Experience" required>
                <select
                  required
                  value={draft.experience}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      experience: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                >
                  {getExperienceBands().map((band) => (
                    <option key={band} value={band}>{band}</option>
                  ))}
                </select>
              </Field>
              {track === "troubleshooting" ? (
                <Field label="Question type">
                  <input
                    disabled
                    value="Troubleshooting"
                    className={fieldClassName}
                  />
                </Field>
              ) : (
                <Field label="Question type" required>
                  <select
                    required
                    value={draft.questionType}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        questionType: event.target.value,
                      }))
                    }
                    className={fieldClassName}
                  >
                    {questionTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </Field>
              )}
              <div className="sm:col-span-2">
                <Field label="Question" required>
                  <textarea
                    required
                    maxLength={10000}
                    value={draft.question}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        question: event.target.value,
                      }))
                    }
                    className={textAreaClassName}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Suggested answer" required>
                  <textarea
                    required
                    maxLength={10000}
                    value={draft.answer}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        answer: event.target.value,
                      }))
                    }
                    className={textAreaClassName}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Scenario">
                  <textarea
                    value={draft.scenario}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        scenario: event.target.value,
                      }))
                    }
                    className={textAreaClassName}
                  />
                </Field>
              </div>
              <Field label="Key points (one per line)">
                <textarea
                  value={draft.keyPoints}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      keyPoints: event.target.value,
                    }))
                  }
                  className={textAreaClassName}
                />
              </Field>
              <Field label="Troubleshooting steps (one per line)">
                <textarea
                  value={draft.steps}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      steps: event.target.value,
                    }))
                  }
                  className={textAreaClassName}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Example">
                  <textarea
                    value={draft.example}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        example: event.target.value,
                      }))
                    }
                    className={textAreaClassName}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Commands (one per line: command | purpose)">
                  <textarea
                    value={draft.commands}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        commands: event.target.value,
                      }))
                    }
                    placeholder={"show ip route | Inspect the routing table"}
                    className={`${textAreaClassName} min-h-28 font-mono text-xs`}
                  />
                </Field>
              </div>
            </div>

            {adminError && (
              <p role="alert" className="mx-5 mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {adminError}
              </p>
            )}
            <footer className="sticky bottom-0 flex justify-end gap-2 border-t border-border bg-white p-4">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-heading"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isBusy ? "Saving…" : editingItem ? "Save changes" : "Create"}
              </button>
            </footer>
          </form>
        </div>
      )}

    </>
  );
}

export function QuestionActionButtons({ item, actions }) {
  if (!actions.canManage) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={actions.isBusy}
        onClick={() => actions.openEdit(item)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-heading hover:bg-app-bg disabled:opacity-50"
      >
        <Pencil size={14} /> Edit
      </button>
      <button
        type="button"
        disabled={actions.isBusy}
        onClick={() => actions.deleteItem(item)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        <Trash2 size={14} /> Delete
      </button>
    </div>
  );
}
