import { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

function ContentSection({ heading, children }) {
  return (
    <section className="rounded-xl border border-border bg-card-bg p-4">
      <h3 className="font-semibold text-heading">{heading}</h3>
      <div className="mt-2 space-y-2 text-sm leading-6 text-body">
        {children}
      </div>
    </section>
  );
}

export default function LearningTopicModal({
  domainTitle,
  topic,
  subtopic,
  content,
  isLoading,
  error,
  isCompleted,
  progressError,
  onToggleComplete,
  onClose,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const topicContent = content?.topic;
  const concept = content?.concept;
  const lesson = content?.lesson;
  const commands = lesson?.commands?.length
    ? lesson.commands
    : Array.isArray(concept?.commands)
      ? concept.commands
      : topicContent?.commands || [];
  const commandNote =
    concept?.commandNote ||
    topicContent?.commandNote;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="learning-topic-title"
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-app-bg shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lesson details"
          className="absolute right-4 top-4 z-10 rounded-full bg-primary p-2 text-white shadow transition hover:bg-primary-dark"
        >
          <X size={20} />
        </button>

        <header className="rounded-t-2xl bg-primary p-6 pr-16 text-white">
          <p className="text-sm text-white/75">
            {domainTitle} · {topic.code} · {topic.title}
          </p>
          <h2 id="learning-topic-title" className="mt-2 text-2xl font-bold">
            {subtopic}
          </h2>
          <p className="mt-1 text-sm text-white/80">Detailed subtopic lesson</p>
        </header>

        <div className="space-y-4 p-4 sm:p-6">
          {isLoading && (
            <p className="rounded-xl border border-border bg-card-bg p-5 text-sm text-body">
              Loading lesson details…
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {topicContent && (
            <>
              {(lesson?.overview?.definition || topicContent.overview) && (
                <ContentSection heading="Topic overview">
                  <p>
                    {lesson?.overview?.definition || topicContent.overview}
                  </p>
                  {lesson?.overview?.purpose && (
                    <p>{lesson.overview.purpose}</p>
                  )}
                  {(lesson?.overview?.realWorldExample ||
                    lesson?.overview?.example) && (
                    <p>
                      <strong>Example:</strong>{" "}
                      {lesson.overview.realWorldExample ||
                        lesson.overview.example}
                    </p>
                  )}
                </ContentSection>
              )}

              {concept && (
                <ContentSection heading={subtopic}>
                  <p>{concept.brief}</p>
                  <p>{concept.detail}</p>
                </ContentSection>
              )}

              {concept?.example && (
                <ContentSection heading="Example">
                  <p>{concept.example}</p>
                </ContentSection>
              )}

              {concept?.sections?.map((section) => (
                <ContentSection key={section.heading} heading={section.heading}>
                  {section.content?.map((item) => (
                    <p key={item}>{item}</p>
                  ))}
                </ContentSection>
              ))}

              {lesson?.classification?.items?.length > 0 && (
                <ContentSection
                  heading={
                    lesson.classification.heading || "Classification"
                  }
                >
                  {lesson.classification.items.map((item) => (
                    <div key={item.name}>
                      <p className="font-semibold text-heading">{item.name}</p>
                      <p>{item.description}</p>
                      {item.example && (
                        <p>
                          <strong>Example:</strong> {item.example}
                        </p>
                      )}
                    </div>
                  ))}
                </ContentSection>
              )}

              {lesson?.working?.steps?.length > 0 && (
                <ContentSection heading={lesson.working.heading}>
                  <ol className="list-inside list-decimal">
                    {lesson.working.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </ContentSection>
              )}

              {lesson?.sections?.map((section) => (
                <ContentSection
                  key={section.heading}
                  heading={section.heading}
                >
                  <ul className="list-inside list-disc">
                    {section.content?.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </ContentSection>
              ))}

              {topicContent.sections?.map((section) => (
                <ContentSection
                  key={section.heading}
                  heading={section.heading}
                >
                  {section.content?.map((item) => (
                    <p key={item}>{item}</p>
                  ))}
                </ContentSection>
              ))}

              {commands.length > 0 ? (
                <ContentSection heading="Related commands">
                  {commands.map((item) => (
                    <div key={item.command}>
                      <code className="font-semibold text-primary">
                        {item.command}
                      </code>
                      <p>{item.description}</p>
                    </div>
                  ))}
                  {commandNote && (
                    <p className="text-xs text-muted">{commandNote}</p>
                  )}
                </ContentSection>
              ) : (
                <ContentSection heading="Related commands">
                  <p>
                    {commandNote ||
                      "No universal CLI command applies to this topic."}
                  </p>
                </ContentSection>
              )}

              {topic.subtopics?.length > 0 && (
                <ContentSection heading={`${topic.title} classification`}>
                  <div className="flex flex-wrap gap-2">
                    {topic.subtopics.map((item) => (
                      <span
                        key={item}
                        className={`rounded-lg px-3 py-2 text-xs ${
                          item === subtopic
                            ? "bg-primary text-white"
                            : "bg-primary/10 text-heading"
                        }`}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </ContentSection>
              )}
              {progressError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {progressError}
                </p>
              )}
              {concept && !isLoading && (
                <button
                  type="button"
                  aria-pressed={isCompleted}
                  onClick={onToggleComplete}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                    isCompleted
                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                      : "bg-primary text-white hover:bg-primary-dark"
                  }`}
                >
                  <CheckCircle2 size={18} />
                  {isCompleted
                    ? "Completed — mark as not complete"
                    : "Mark subtopic as complete"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
