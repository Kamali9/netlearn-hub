import { useCallback, useMemo, useState } from "react";
import { Search, Wrench } from "lucide-react";
import QuestionAdminTools, {
  QuestionActionButtons,
} from "../components/common/QuestionAdminTools";
import useQuestionCollection from "../hooks/useQuestionCollection";
import {
  createQuestion,
  deleteQuestion,
  updateQuestion,
} from "../services/questionContentService";

const Troubleshooting = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("all");
  const {
    items,
    isLoading,
    error,
    refresh,
    apiEnabled,
  } = useQuestionCollection({ troubleshooting: true, track: selectedTrack });

  const handleCreate = useCallback(
    async (track, question, token) => {
      await createQuestion(track, question, token);
      await refresh();
    },
    [refresh]
  );
  const handleUpdate = useCallback(
    async (track, id, question, token) => {
      await updateQuestion(track, id, question, token);
      await refresh();
    },
    [refresh]
  );
  const handleDelete = useCallback(
    async (track, id, token) => {
      await deleteQuestion(track, id, token);
      await refresh();
    },
    [refresh]
  );

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) =>
      [
        item.question,
        item.answer,
        item.category,
        item.scenario || "",
        item.track || "",
        ...(item.steps || []),
        ...(item.keyPoints || []),
        ...(item.commands || []).flatMap((command) => [
          command.command,
          command.purpose || command.description || "",
        ]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [items, searchTerm]);

  return (
    <QuestionAdminTools
      apiEnabled={apiEnabled}
      track="troubleshooting"
      allowTrackSelection
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    >
      {(adminActions) => (
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="rounded-2xl bg-primary p-6 text-white sm:p-8">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="hidden shrink-0 rounded-xl bg-white/10 p-3 sm:block">
                <Wrench size={26} />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-white/70">
                  Network engineer practice
                </p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Troubleshooting Scenarios
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-white/80">
                  Practice structured diagnosis for real network incidents.
                  Scenarios, expected approaches, and commands are shared with
                  the Interview Q&A content API.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-white/10 px-4 py-3 text-lg font-bold">
                {items.length} scenarios
              </span>
              <span className="text-sm text-white/75">
                Use evidence, test one hypothesis at a time, and validate recovery.
              </span>
            </div>
          </header>

          <section className="space-y-4" aria-label="Troubleshooting scenarios">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            {isLoading && (
              <p className="rounded-lg border border-border bg-card-bg p-4 text-sm text-body">
                Loading troubleshooting scenarios…
              </p>
            )}

            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card-bg p-4 sm:flex-row">
              <label className="relative block flex-1">
                <span className="sr-only">Search troubleshooting scenarios</span>
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search symptoms, commands, or scenarios..."
                  className="w-full rounded-lg border border-border bg-app-bg py-2.5 pl-10 pr-3 text-sm text-heading outline-none focus:border-primary"
                />
              </label>
              <label>
                <span className="sr-only">Filter by content track</span>
                <select
                  value={selectedTrack}
                  onChange={(event) => setSelectedTrack(event.target.value)}
                  className="w-full rounded-lg border border-border bg-app-bg px-3 py-2.5 text-sm text-heading sm:w-48"
                >
                  <option value="all">All tracks</option>
                  <option value="general">Network engineer</option>
                  <option value="ccna">CCNA</option>
                </select>
              </label>
              <p className="self-center text-sm text-body" aria-live="polite">
                Showing {filteredItems.length} of {items.length}
              </p>
            </div>

            {filteredItems.length ? (
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <article
                    key={`${item.track}-${item.id}`}
                    className="overflow-hidden rounded-xl border border-border bg-card-bg"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                          {item.category || item.domainTitle || "Troubleshooting"}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-body">
                          {item.experience}
                        </span>
                        {item.track && (
                          <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs text-violet-700">
                            {item.track === "ccna" ? "CCNA" : "Network engineer"}
                          </span>
                        )}
                        <span className="ml-auto">
                          <QuestionActionButtons item={item} actions={adminActions} />
                        </span>
                      </div>
                      <h2 className="mt-4 text-lg font-semibold leading-7 text-heading">
                        {item.question}
                      </h2>
                      {item.scenario && (
                        <section className="mt-4 rounded-lg border border-border bg-app-bg p-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Scenario
                          </h3>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-body">
                            {item.scenario}
                          </p>
                        </section>
                      )}
                      <section className="mt-4">
                        <h3 className="text-sm font-semibold text-heading">
                          Suggested approach
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-body">
                          {item.answer}
                        </p>
                      </section>
                      {item.steps?.length > 0 && (
                        <section className="mt-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Troubleshooting steps
                          </h3>
                          <ol className="mt-2 list-inside list-decimal space-y-2 text-sm leading-6 text-body">
                            {item.steps.map((step, index) => (
                              <li key={`${item.id}-step-${index}`}>{step}</li>
                            ))}
                          </ol>
                        </section>
                      )}
                      {item.keyPoints?.length > 0 && (
                        <section className="mt-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Interview focus
                          </h3>
                          <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-6 text-body">
                            {item.keyPoints.map((point, index) => (
                              <li key={`${item.id}-point-${index}`}>{point}</li>
                            ))}
                          </ul>
                        </section>
                      )}
                      {item.example && (
                        <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-xs leading-5 text-body">
                          {item.example}
                        </p>
                      )}
                      {item.commands?.length > 0 && (
                        <section className="mt-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Useful commands
                          </h3>
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {item.commands.map((command, index) => (
                              <div
                                key={`${item.id}-command-${index}`}
                                className="rounded-lg border border-border bg-white p-3"
                              >
                                <code className="break-all text-xs font-semibold text-primary">
                                  {command.command}
                                </code>
                                {(command.purpose || command.description) && (
                                  <p className="mt-1 text-xs leading-5 text-body">
                                    {command.purpose || command.description}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : !isLoading ? (
              <div className="rounded-xl border border-dashed border-border bg-card-bg px-5 py-12 text-center">
                <h2 className="font-semibold text-heading">
                  No matching scenarios
                </h2>
                <p className="mt-1 text-sm text-body">
                  Try another search or add a scenario when API editing is enabled.
                </p>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </QuestionAdminTools>
  );
};

export default Troubleshooting;
