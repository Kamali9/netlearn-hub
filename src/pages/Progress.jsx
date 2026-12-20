import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ccnaDomains } from "../data/ccna/ccnaTopics";
import useLearningProgress, {
  getSubtopicProgressId,
} from "../hooks/useLearningProgress";

const Progress = () => {
  const [expandedDomain, setExpandedDomain] = useState(ccnaDomains[0].id);
  const {
    completedSubtopicIds,
    updatedAt,
    error,
  } = useLearningProgress();

  const totalSubtopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.reduce(
        (topicTotal, topic) => topicTotal + topic.subtopics.length,
        0
      ),
    0
  );
  const completedSubtopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.reduce(
        (topicTotal, topic) =>
          topicTotal +
          topic.subtopics.filter((subtopic) =>
            completedSubtopicIds.has(
              getSubtopicProgressId(topic.id, subtopic)
            )
          ).length,
        0
      ),
    0
  );
  const completedTopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.filter((topic) =>
        topic.subtopics.every((subtopic) =>
          completedSubtopicIds.has(
            getSubtopicProgressId(topic.id, subtopic)
          )
        )
      ).length,
    0
  );
  const partialTopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.filter((topic) => {
        const completed = topic.subtopics.filter((subtopic) =>
          completedSubtopicIds.has(
            getSubtopicProgressId(topic.id, subtopic)
          )
        ).length;
        return completed > 0 && completed < topic.subtopics.length;
      }).length,
    0
  );
  const overallProgress =
    totalSubtopics > 0
      ? Math.round((completedSubtopics / totalSubtopics) * 100)
      : 0;

  const domainProgress = useMemo(
    () =>
      ccnaDomains.map((domain) => {
        const total = domain.topics.reduce(
          (count, topic) => count + topic.subtopics.length,
          0
        );
        const completed = domain.topics.reduce(
          (count, topic) =>
            count +
            topic.subtopics.filter((subtopic) =>
              completedSubtopicIds.has(
                getSubtopicProgressId(topic.id, subtopic)
              )
            ).length,
          0
        );

        return {
          ...domain,
          total,
          completed,
          percentage: total ? Math.round((completed / total) * 100) : 0,
        };
      }),
    [completedSubtopicIds]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap size={25} className="text-primary" />
            <h1 className="text-2xl font-bold text-heading">My Progress</h1>
          </div>
          <p className="mt-1 text-sm text-body">
            Track completed CCNA subtopic lessons across all six domains.
          </p>
        </div>
        <Link
          to="/learning"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          <BookOpen size={17} />
          Continue learning
        </Link>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <section className="rounded-2xl bg-primary p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-white/75">
              CCNA learning path
            </p>
            <h2 className="mt-1 text-3xl font-bold">{overallProgress}%</h2>
            <p className="mt-2 text-sm text-white/80">
              {completedSubtopics} of {totalSubtopics} subtopics completed
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <Target size={30} />
          </div>
        </div>
        <div
          className="mt-5 h-3 overflow-hidden rounded-full bg-white/20"
          role="progressbar"
          aria-label="Overall CCNA learning progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallProgress}
        >
          <div
            className="h-full rounded-full bg-white transition-all"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-white/70">
          {updatedAt
            ? `Last updated ${new Date(updatedAt).toLocaleString()}`
            : "Open a lesson and mark a subtopic complete to begin tracking."}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-emerald-600" size={21} />
            <p className="text-sm text-body">Topics completed</p>
          </div>
          <p className="mt-3 text-2xl font-bold text-heading">
            {completedTopics}
          </p>
          <p className="mt-1 text-xs text-muted">All subtopics finished</p>
        </div>
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-3">
            <BookOpen className="text-primary" size={21} />
            <p className="text-sm text-body">Subtopics completed</p>
          </div>
          <p className="mt-3 text-2xl font-bold text-heading">
            {completedSubtopics}
          </p>
          <p className="mt-1 text-xs text-muted">Across 53 curriculum topics</p>
        </div>
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-3">
            <Target className="text-amber-600" size={21} />
            <p className="text-sm text-body">In progress</p>
          </div>
          <p className="mt-3 text-2xl font-bold text-heading">
            {partialTopics}
          </p>
          <p className="mt-1 text-xs text-muted">Topics with some lessons done</p>
        </div>
      </section>

      {completedSubtopics === 0 && !error && (
        <section className="rounded-xl border border-dashed border-border bg-card-bg p-6 text-center">
          <h2 className="font-semibold text-heading">Your progress starts with a lesson</h2>
          <p className="mt-2 text-sm text-body">
            Open any CCNA subtopic in Learning and choose “Mark subtopic as complete” when you finish.
          </p>
          <Link
            to="/learning"
            className="mt-4 inline-flex rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/5"
          >
            Browse CCNA curriculum
          </Link>
        </section>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold text-heading">Progress by domain</h2>
          <p className="mt-1 text-sm text-body">
            Expand a domain to see completion for each topic.
          </p>
        </div>

        {domainProgress.map((domain) => {
          const isExpanded = expandedDomain === domain.id;

          return (
            <section
              key={domain.id}
              className="overflow-hidden rounded-xl border border-border bg-card-bg"
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpandedDomain(isExpanded ? null : domain.id)
                }
                className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-app-bg sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {domain.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-heading">
                      {domain.title}
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {domain.percentage}%
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {domain.completed} of {domain.total} subtopics complete ·{" "}
                    {domain.topics.length} topics · {domain.weight} exam weight
                  </span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-app-bg">
                    <span
                      className="block h-full rounded-full bg-primary transition-all"
                      style={{ width: `${domain.percentage}%` }}
                    />
                  </span>
                </span>
                {isExpanded ? (
                  <ChevronDown size={19} className="shrink-0 text-primary" />
                ) : (
                  <ChevronRight size={19} className="shrink-0 text-muted" />
                )}
              </button>

              {isExpanded && (
                <div className="space-y-3 border-t border-border bg-app-bg p-4">
                  {domain.topics.map((topic) => {
                    const completed = topic.subtopics.filter((subtopic) =>
                      completedSubtopicIds.has(
                        getSubtopicProgressId(topic.id, subtopic)
                      )
                    ).length;
                    const percentage = Math.round(
                      (completed / topic.subtopics.length) * 100
                    );

                    return (
                      <div
                        key={topic.id}
                        className="rounded-lg border border-border bg-card-bg p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium text-heading">
                            <span className="mr-2 text-xs font-semibold text-primary">
                              {topic.code}
                            </span>
                            {topic.title}
                          </p>
                          <p className="text-xs text-muted">
                            {completed}/{topic.subtopics.length} subtopics
                          </p>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-app-bg">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </section>
    </div>
  );
};

export default Progress;
