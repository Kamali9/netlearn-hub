import { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  Network,
  Clock,
  GraduationCap,
  Layers,
  Route,
  Router,
  Shield,
  Wifi,
  Cable,
  Globe,
} from "lucide-react";
import { ccnaDomains } from "../data/ccna/ccnaTopics";
import LearningTopicModal from "../components/learning/LearningTopicModal";
import { getLearningSubtopicDetails } from "../services/learningContentService";
import useLearningProgress, {
  getSubtopicProgressId,
} from "../hooks/useLearningProgress";

const categoryIcons = {
  "Network Components": Network,
  "Network Topologies": Layers,
  "OSI and TCP/IP Models": Globe,
  "IP Addressing": Route,
  "Wireless Fundamentals": Wifi,
  "Switching": Cable,
  "Routing": Router,
  "Network Security": Shield,
};

const Learning = () => {
  const [certification, setCertification] = useState("CCNA");
  const [expandedDomain, setExpandedDomain] = useState(
    "network-fundamentals"
  );
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const {
    completedSubtopicIds,
    toggleSubtopic,
    error: progressError,
  } = useLearningProgress();

  const [expandedTopic, setExpandedTopic] = useState(null);

  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [lessonContent, setLessonContent] = useState(null);
  const [isLessonLoading, setIsLessonLoading] = useState(false);
  const [lessonError, setLessonError] = useState(null);
  const lessonRequestId = useRef(0);

  const filteredDomains = useMemo(() => {
    if (!searchTerm.trim()) return ccnaDomains;

    return ccnaDomains
      .map((domain) => ({
        ...domain,
        topics: domain.topics.filter((topic) =>
          `${topic.code} ${topic.title} ${topic.subtopics.join(" ")}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        ),
      }))
      .filter((domain) => domain.topics.length > 0);
  }, [searchTerm]);

  const totalTopics = ccnaDomains.reduce(
    (total, domain) => total + domain.topics.length,
    0
  );
  const totalSubtopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.reduce(
        (topicTotal, topic) => topicTotal + topic.subtopics.length,
        0
      ),
    0
  );
  const completedSubtopicsCount = ccnaDomains.reduce(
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
  const completedTopicsCount = ccnaDomains.reduce(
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

  const progress =
    totalSubtopics > 0
      ? Math.round((completedSubtopicsCount / totalSubtopics) * 100)
      : 0;

  const getTopicProgress = (topic) => {
    const completed = topic.subtopics.filter((subtopic) =>
      completedSubtopicIds.has(getSubtopicProgressId(topic.id, subtopic))
    ).length;

    return { completed, total: topic.subtopics.length };
  };

  const handleDomainClick = (domainId) => {
    setExpandedDomain((prev) =>
      prev === domainId ? null : domainId
    );
    setSelectedTopic(null);
  };

  const handleOpenSubtopic = async (topic, subtopic, domainTitle) => {
    const requestId = ++lessonRequestId.current;
    setSelectedTopic({ ...topic, domainTitle });
    setSelectedSubtopic(subtopic);
    setIsLessonModalOpen(true);
    setIsLessonLoading(true);
    setLessonError(null);
    setLessonContent(null);

    try {
      const content = await getLearningSubtopicDetails(topic.id, subtopic);
      if (lessonRequestId.current === requestId) setLessonContent(content);
    } catch (error) {
      if (lessonRequestId.current === requestId) {
        setLessonError(
          error instanceof Error
            ? error.message
            : "Unable to load lesson details."
        );
      }
    } finally {
      if (lessonRequestId.current === requestId) setIsLessonLoading(false);
    }
  };

  const handleCloseLesson = () => {
    lessonRequestId.current += 1;
    setIsLessonModalOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2">
          <GraduationCap size={25} className="text-primary" />
          <h1 className="text-2xl font-bold text-heading">
            Learning Path
          </h1>
        </div>
        <p className="mt-1 text-sm text-body">
          Build your networking knowledge step by step.
        </p>
      </div>

      {/* Certification Selector */}
      <section className="rounded-xl bg-primary p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-white/70">
              Choose your certification
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              {certification} Learning Path
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Explore networking concepts, practical topics and exam domains.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 rounded-lg bg-white/10 p-1 sm:w-auto sm:flex">
            {["CCNA", "CCNP"]?.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setCertification(item);
                  setSelectedTopic(null);
                  setExpandedDomain(
                    item === "CCNA" ? "network-fundamentals" : null
                  );
                }}
                className={`rounded-md px-5 py-2 text-sm font-semibold transition ${certification === item
                  ? "bg-white text-primary"
                  : "text-white hover:bg-white/10"
                  }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white/10 p-3">
            <BookOpen size={19} />
            <p className="mt-2 text-xl font-bold">
              {certification === "CCNA" ? "6" : "Core"}
            </p>
            <p className="text-xs text-white/70">
              Exam domains
            </p>
          </div>

          <div className="rounded-lg bg-white/10 p-3">
            <Layers size={19} />
            <p className="mt-2 text-xl font-bold">
              {certification === "CCNA" ? totalTopics : "Advanced"}
            </p>
            <p className="text-xs text-white/70">
              {certification === "CCNA" ? "Listed topics" : "Learning path"}
            </p>
          </div>

          <div className="rounded-lg bg-white/10 p-3">
            <Clock size={19} />
            <p className="mt-2 text-xl font-bold">Self-paced</p>
            <p className="text-xs text-white/70">
              Learning mode
            </p>
          </div>
        </div>
      </section>

      {/* Progress Overview */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-body">Overall Progress</p>
              <h2 className="mt-1 text-2xl font-bold text-heading">
                {progress}%
              </h2>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <GraduationCap size={24} />
            </div>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-app-bg">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-muted">
            {completedSubtopicsCount} of {totalSubtopics} subtopics completed
            {" · "}
            {completedTopicsCount} topics fully completed
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-body">Learning Goal</p>
              <h2 className="mt-1 text-lg font-bold text-heading">
                Learn consistently
              </h2>
              <p className="mt-2 text-xs text-muted">
                Explore one topic at a time and track your progress.
              </p>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <BookOpen size={24} />
            </div>
          </div>
        </div>
      </section>
      {progressError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {progressError}
        </p>
      )}

      {/* Curriculum */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-heading">
              {certification} Curriculum
            </h2>
            <p className="mt-1 text-sm text-body">
              Select a domain to explore its learning topics.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search topics..."
              className="w-full rounded-lg border border-border bg-card-bg py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredDomains.map((domain) => {
            const isExpanded = expandedDomain === domain.id;
            const domainSubtopicCount = domain.topics.reduce(
              (total, topic) => total + topic.subtopics.length,
              0
            );
            const domainCompletedSubtopics = domain.topics.reduce(
              (total, topic) =>
                total + getTopicProgress(topic).completed,
              0
            );

            return (
              <div
                key={domain.id}
                className="overflow-hidden rounded-xl border border-border bg-card-bg"
              >
                <button
                  onClick={() => handleDomainClick(domain.id)}
                  className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-app-bg sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary">
                    {domain.number}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-heading">
                        {domain.title}
                      </h3>
                      <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                        {domain.weight}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-body">
                      {domain.description}
                    </p>
                    <p className="mt-2 text-xs text-muted">
                      {domain.topics.length} topics ·{" "}
                      {domainCompletedSubtopics}/{domainSubtopicCount} subtopics complete
                    </p>
                  </div>

                  {isExpanded
                    ? <ChevronDown className="shrink-0 text-primary" />
                    : <ChevronRight className="shrink-0 text-muted" />
                  }
                </button>

                {isExpanded && (
                  <div className="border-t border-border bg-app-bg p-4">
                    <div className="grid gap-3 md:grid-cols-2">




                      {domain.topics.map((topic) => {
                        const Icon =
                          categoryIcons[topic.title] || Network;
                        const topicProgress = getTopicProgress(topic);

                        return (
                          <div
                            key={topic.id}
                            className="overflow-hidden rounded-lg border border-border bg-card-bg"
                          >
                            <button
                              onClick={() => {
                                setExpandedTopic((prev) =>
                                  prev === topic.id ? null : topic.id
                                );

                                setSelectedTopic({
                                  ...topic,
                                  domainTitle: domain.title,
                                });
                              }}
                              className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-app-bg"
                            >
                              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <Icon size={19} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-primary">
                                  {topic.code}
                                </p>
                                <p className="mt-1 text-sm font-semibold text-heading">
                                  {topic.title}
                                </p>
                                <p className="mt-1 text-xs text-muted">
                                  {topicProgress.completed}/{topicProgress.total} subtopics complete
                                </p>
                              </div>

                              {expandedTopic === topic.id ? (
                                <ChevronDown size={18} className="text-primary" />
                              ) : (
                                <ChevronRight size={18} className="text-muted" />
                              )}
                            </button>

                            {expandedTopic === topic.id && (
                              <div className="border-t border-border bg-app-bg p-3">
                                <div className="space-y-2">
                                  {topic?.subtopics?.map((subtopic, index) => {
                                    const isComplete =
                                      completedSubtopicIds.has(
                                        getSubtopicProgressId(
                                          topic.id,
                                          subtopic
                                        )
                                      );

                                    return (
                                      <button
                                        key={subtopic}
                                        onClick={() =>
                                          handleOpenSubtopic(
                                            topic,
                                            subtopic,
                                            domain.title
                                          )
                                        }
                                        className="flex w-full items-center gap-3 rounded-lg bg-card-bg p-3 text-left transition hover:border-primary hover:bg-primary/5"
                                      >
                                        <span
                                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                                            isComplete
                                              ? "bg-emerald-100 text-emerald-700"
                                              : "bg-primary/10 text-primary"
                                          }`}
                                        >
                                          {isComplete ? (
                                            <CheckCircle2 size={16} />
                                          ) : (
                                            index + 1
                                          )}
                                        </span>

                                        <span className="flex-1 text-sm text-heading">
                                          {subtopic}
                                        </span>

                                        {isComplete && (
                                          <span className="text-xs font-medium text-emerald-700">
                                            Complete
                                          </span>
                                        )}
                                        <ChevronRight size={16} className="text-muted" />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredDomains.length === 0 && (
            <div className="rounded-xl border border-border bg-card-bg p-8 text-center">
              <Search className="mx-auto text-muted" size={28} />
              <p className="mt-3 font-medium text-heading">
                No topics found
              </p>
              <p className="mt-1 text-sm text-body">
                Try searching with another keyword.
              </p>
            </div>
          )}
        </div>
      </section>

      {isLessonModalOpen && selectedTopic && selectedSubtopic && (
        <LearningTopicModal
          domainTitle={selectedTopic.domainTitle}
          topic={selectedTopic}
          subtopic={selectedSubtopic}
          content={lessonContent}
          isLoading={isLessonLoading}
          error={lessonError}
          progressError={progressError}
          isCompleted={
            completedSubtopicIds.has(
              getSubtopicProgressId(
                selectedTopic.id,
                selectedSubtopic
              )
            )
          }
          onToggleComplete={() =>
            toggleSubtopic(
              getSubtopicProgressId(selectedTopic.id, selectedSubtopic)
            )
          }
          onClose={handleCloseLesson}
        />
      )}

    </div>
  );
};

export default Learning;
