import { useCallback, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock3,
  Network,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import useQuestionCollection from "../hooks/useQuestionCollection";
import QuestionAdminTools, {
  QuestionActionButtons,
} from "../components/common/QuestionAdminTools";
import {
  createQuestion,
  deleteQuestion,
  getExperienceBands,
  updateQuestion,
} from "../services/questionContentService";

const experienceBands = getExperienceBands();
const getQuestionType = (item) => item.questionType || "Troubleshooting";

const InterviewQA = () => {
  const [selectedTrack, setSelectedTrack] = useState("ccna");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExperience, setSelectedExperience] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [expandedAnswers, setExpandedAnswers] = useState({});
  const {
    items: questionBank,
    isLoading,
    error: loadError,
    refresh,
    apiEnabled,
  } = useQuestionCollection({ track: selectedTrack });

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

  const categories = useMemo(
    () => [...new Set(questionBank.map((item) => item.category))].sort(),
    [questionBank]
  );
  const questionTypes = useMemo(
    () => [...new Set(questionBank.map(getQuestionType))].sort(),
    [questionBank]
  );

  const filteredQuestions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return questionBank.filter((item) => {
      const matchesExperience =
        selectedExperience === "all" ||
        item.experience === selectedExperience;
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesType =
        selectedType === "all" || getQuestionType(item) === selectedType;
      const searchableContent = [
        item.question,
        item.answer,
        item.scenario || "",
        item.category,
        getQuestionType(item),
        item.topicCode || "",
        item.topicTitle || "",
        item.domainTitle || "",
        ...(item.keyPoints || []),
        ...(item.steps || []),
        ...(item.commands || []).map(
          ({ command, purpose }) => `${command} ${purpose}`
        ),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesExperience &&
        matchesCategory &&
        matchesType &&
        (!query || searchableContent.includes(query))
      );
    });
  }, [questionBank, searchTerm, selectedCategory, selectedExperience, selectedType]);

  const toggleAnswer = (questionId) => {
    setExpandedAnswers((current) => ({
      ...current,
      [questionId]: !current[questionId],
    }));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedExperience("all");
    setSelectedCategory("all");
    setSelectedType("all");
  };

  const changeTrack = (track) => {
    setSelectedTrack(track);
    clearFilters();
  };

  return (
    <QuestionAdminTools
      apiEnabled={apiEnabled}
      track={selectedTrack}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    >
      {(adminActions) => (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="rounded-2xl bg-primary p-6 text-white sm:p-8">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="hidden shrink-0 rounded-xl bg-white/10 p-3 sm:block">
            <BookOpen size={26} />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white/70">
              {selectedTrack === "ccna"
                ? "CCNA preparation"
                : "Career preparation"}
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              {selectedTrack === "ccna"
                ? "CCNA Interview Q&A"
                : "Network Engineer Interview Q&A"}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-white/80">
              {selectedTrack === "ccna"
                ? "Practice interview questions mapped to all six CCNA domains and 53 curriculum topics."
                : "Prepare across networking concepts, comparisons, real-world scenarios, and behavioral questions for roles from entry level through six years of experience."}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
            <Network size={20} className="shrink-0 text-white/80" />
            <div>
              <p className="text-xl font-bold">{questionBank.length}</p>
              <p className="text-xs text-white/70">Practice questions</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
            <Clock3 size={20} className="shrink-0 text-white/80" />
            <div>
              <p className="text-xl font-bold">0-6 years</p>
              <p className="text-xs text-white/70">Experience range</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
            <Wrench size={20} className="shrink-0 text-white/80" />
            <div>
              <p className="text-xl font-bold">
                {selectedTrack === "ccna"
                  ? "6 exam domains"
                  : "Concepts + scenarios"}
              </p>
              <p className="text-xs text-white/70">
                {selectedTrack === "ccna"
                  ? "Mapped to the CCNA curriculum"
                  : "Technical and behavioral prep"}
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card-bg p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-heading">Choose an interview track</h2>
          <p className="mt-1 text-sm text-body">
            Switch between CCNA curriculum questions and broader network-engineer practice.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={selectedTrack === "ccna"}
            onClick={() => changeTrack("ccna")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              selectedTrack === "ccna"
                ? "bg-primary text-white"
                : "border border-border text-heading hover:bg-app-bg"
            }`}
          >
            CCNA curriculum
          </button>
          <button
            type="button"
            aria-pressed={selectedTrack === "general"}
            onClick={() => changeTrack("general")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              selectedTrack === "general"
                ? "bg-primary text-white"
                : "border border-border text-heading hover:bg-app-bg"
            }`}
          >
            Network engineer 0-6 years
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card-bg p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={21} />
          <div>
            <h2 className="font-semibold text-heading">
              A practical interview approach
            </h2>
            <p className="mt-1 text-sm leading-6 text-body">
              State the scope, gather evidence, isolate the failing layer,
              explain your hypothesis, make the smallest approved change, then
              validate and communicate the result. Treat commands as examples
              and check the syntax for your device and software version.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4" aria-label="Interview questions">
        {loadError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {loadError}
          </p>
        )}
        {isLoading && (
          <p className="rounded-lg border border-border bg-card-bg p-4 text-sm text-body">
            Loading interview questions…
          </p>
        )}
        <div className="rounded-xl border border-border bg-card-bg p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_175px_190px_190px]">
            <label className="relative block">
              <span className="sr-only">Search interview questions</span>
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search questions, scenarios, or commands..."
                className="w-full rounded-lg border border-border bg-app-bg py-2.5 pl-10 pr-3 text-sm text-heading outline-none focus:border-primary"
              />
            </label>

            <label>
              <span className="sr-only">Filter by experience</span>
              <select
                value={selectedExperience}
                onChange={(event) => setSelectedExperience(event.target.value)}
                className="w-full rounded-lg border border-border bg-app-bg px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
              >
                <option value="all">All experience levels</option>
                {experienceBands.map((band) => (
                  <option key={band} value={band}>
                    {band}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">
                {selectedTrack === "ccna"
                  ? "Filter by CCNA domain"
                  : "Filter by category"}
              </span>
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="w-full rounded-lg border border-border bg-app-bg px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
              >
                <option value="all">
                  {selectedTrack === "ccna" ? "All CCNA domains" : "All categories"}
                </option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Filter by question type</span>
              <select
                value={selectedType}
                onChange={(event) => setSelectedType(event.target.value)}
                className="w-full rounded-lg border border-border bg-app-bg px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
              >
                <option value="all">All question types</option>
                {questionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <p className="text-sm text-body" aria-live="polite">
              Showing{" "}
              <span className="font-semibold text-heading">
                {filteredQuestions.length}
              </span>{" "}
              of {questionBank.length} questions
            </p>
            {(searchTerm ||
              selectedExperience !== "all" ||
              selectedCategory !== "all" ||
              selectedType !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {filteredQuestions.length ? (
          <div className="space-y-3">
            {filteredQuestions.map((item, index) => {
              const questionId = item.id || item.topicId;
              const isExpanded = Boolean(expandedAnswers[questionId]);
              const answerId = `answer-${questionId}`;

              return (
                <article
                  key={questionId}
                  className="overflow-hidden rounded-xl border border-border bg-card-bg"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        {item.category}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-body">
                        {item.experience}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        {getQuestionType(item)}
                      </span>
                      {item.topicCode && (
                        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
                          {item.topicCode} · {item.topicTitle}
                        </span>
                      )}
                      <span className="ml-auto text-xs text-muted">
                        Question {index + 1}
                      </span>
                      <QuestionActionButtons item={item} actions={adminActions} />
                    </div>

                    <h2 className="mt-4 text-base font-semibold leading-7 text-heading sm:text-lg">
                      {item.question}
                    </h2>

                    <button
                      type="button"
                      onClick={() => toggleAnswer(questionId)}
                      aria-expanded={isExpanded}
                      aria-controls={answerId}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
                    >
                      {isExpanded ? "Hide answer" : "Show answer"}
                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      id={answerId}
                      className="space-y-5 border-t border-border bg-slate-50/70 p-5 sm:p-6"
                    >
                      <section>
                        <h3 className="text-sm font-semibold text-heading">
                          Suggested answer
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-body">
                          {item.answer}
                        </p>
                      </section>

                      {item.keyPoints?.length > 0 && (
                        <section>
                          <h3 className="text-sm font-semibold text-heading">
                            Key points
                          </h3>
                          <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-6 text-body">
                            {item.keyPoints.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {item.example && (
                        <section className="rounded-lg border border-primary/10 bg-white p-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Example
                          </h3>
                          <p className="mt-2 whitespace-pre-wrap break-words font-mono text-sm leading-6 text-body">
                            {item.example}
                          </p>
                        </section>
                      )}

                      {item.scenario && (
                        <section className="rounded-lg border border-primary/10 bg-white p-4">
                          <h3 className="text-sm font-semibold text-heading">
                            Real-world scenario
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-body">
                            {item.scenario}
                          </p>
                        </section>
                      )}

                      {item.steps?.length > 0 && (
                        <section>
                          <h3 className="text-sm font-semibold text-heading">
                            Troubleshooting approach
                          </h3>
                          <ol className="mt-2 list-inside list-decimal space-y-2 text-sm leading-6 text-body">
                            {item.steps.map((step) => (
                              <li key={step}>{step}</li>
                            ))}
                          </ol>
                        </section>
                      )}

                      {item.commands?.length > 0 && (
                        <section>
                          <h3 className="text-sm font-semibold text-heading">
                            Useful commands
                          </h3>
                          <div className="mt-2 space-y-2">
                            {item.commands.map(({ command, purpose }) => (
                              <div
                                key={command}
                                className="rounded-lg border border-border bg-white p-3"
                              >
                                <code className="break-all text-xs font-semibold text-primary sm:text-sm">
                                  {command}
                                </code>
                                <p className="mt-1 text-xs leading-5 text-body">
                                  {purpose}
                                </p>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card-bg px-5 py-12 text-center">
            <Search className="mx-auto text-muted" size={28} />
            <h2 className="mt-3 font-semibold text-heading">
              No matching questions
            </h2>
            <p className="mt-1 text-sm text-body">
              Try a different search term or clear your filters.
            </p>
          </div>
        )}
      </section>
    </div>
      )}
    </QuestionAdminTools>
  );
};

export default InterviewQA;