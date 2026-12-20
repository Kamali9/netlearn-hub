

const TopicFlowchart = ({
  title = "NETWORK FUNDAMENTALS",
  topics = [],
  onTopicSelect,
}) => {
  return (
    <div className="w-full space-y-8">
      {/* Main heading */}
      <div className="flex justify-center">
        <div className="rounded-xl bg-primary px-8 py-4 text-center text-white shadow-lg">
          <h2 className="text-lg font-bold tracking-wide">
            {title}
          </h2>
          <p className="mt-1 text-xs text-blue-100">
            Select a topic to start learning
          </p>
        </div>
      </div>

      {/* Connector */}
      {topics.length > 0 && (
        <div className="flex justify-center">
          <div className="h-8 w-0.5 bg-slate-300" />
        </div>
      )}

      {/* Topic flowchart */}
      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic, index) => {
          const topicTitle = topic.title || topic.name || "Untitled Topic";
          const description =
            topic.description ||
            topic.intro ||
            "Explore this networking concept.";

          return (
            <div
              key={topic.id || topicTitle || index}
              className="group relative"
            >
              {/* Topic card */}
              <button
                type="button"
                onClick={() => onTopicSelect?.(topic)}
                className="w-full rounded-xl border border-border bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary">
                    {index + 1}
                  </div>

                  <div>
                    <h3 className="font-semibold text-heading">
                      {topicTitle}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      Click to explore
                    </p>
                  </div>
                </div>
              </button>

              {/* Hover preview */}
              <div className="invisible absolute bottom-full left-1/2 z-20 mb-3 w-64 -translate-x-1/2 translate-y-2 rounded-xl border border-border bg-white p-4 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <h4 className="mb-2 font-semibold text-heading">
                  {topicTitle}
                </h4>

                <p className="text-sm leading-relaxed text-body">
                  {description}
                </p>

                <button
                  type="button"
                  onClick={() => onTopicSelect?.(topic)}
                  className="mt-3 text-sm font-semibold text-primary hover:underline"
                >
                  View More →
                </button>

                {/* Tooltip arrow */}
                <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-border bg-white" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TopicFlowchart;
