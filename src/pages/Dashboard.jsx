
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Bookmark,
  Network,
  MessageCircle,
  Wrench,
  ArrowRight,
  TrendingUp,
  Clock,
  Target,
  Layers,
  Hand,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { ccnaDomains } from "../data/ccna/ccnaTopics";
import useLearningProgress, {
  getSubtopicProgressId,
} from "../hooks/useLearningProgress";

const Dashboard = () => {
  const navigate = useNavigate();
  const {
    completedSubtopicIds,
    error: progressError,
  } = useLearningProgress();

  const totalTopics = ccnaDomains.reduce(
    (total, domain) => total + domain.topics.length,
    0
  );
  const totalSubtopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.reduce(
        (count, topic) => count + topic.subtopics.length,
        0
      ),
    0
  );
  const completedSubtopics = ccnaDomains.reduce(
    (total, domain) =>
      total +
      domain.topics.reduce(
        (count, topic) =>
          count +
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
  const overallProgress =
    totalSubtopics > 0
      ? Math.round((completedSubtopics / totalSubtopics) * 100)
      : 0;

  const stats = [
    {
      title: "Total Topics",
      value: totalTopics,
      subtitle: "Available to learn",
      icon: BookOpen,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Completed",
      value: completedTopics,
      subtitle: "Topics fully completed",
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Learning Streak",
      value: "0 Days",
      subtitle: "Keep learning daily",
      icon: Flame,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Bookmarks",
      value: "0",
      subtitle: "Saved topics",
      icon: Bookmark,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  const domainIcons = {
    "Network Fundamentals": Network,
    "Network Access": Layers,
    "IP Connectivity": Network,
    "IP Services": Target,
    "Security Fundamentals": CheckCircle2,
    "Automation and Programmability": TrendingUp,
  };
  const domains = ccnaDomains.map((domain) => {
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
      icon: domainIcons[domain.title] || Network,
      totalSubtopics: total,
      completedSubtopics: completed,
      progress: total ? Math.round((completed / total) * 100) : 0,
    };
  });

  const quickLinks = [
    {
      title: "Networking Concepts",
      description: "Explore CCNA and CCNP topics",
      icon: Network,
      path: "/networking",
    },
    {
      title: "Interview Q&A",
      description: "Prepare for networking interviews",
      icon: MessageCircle,
      path: "/interview",
    },
    {
      title: "Troubleshooting",
      description: "Practice real-world scenarios",
      icon: Wrench,
      path: "/troubleshooting",
    },
    {
      title: "My Bookmarks",
      description: "Access your saved topics",
      icon: Bookmark,
      path: "/bookmarks",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <div className="rounded-2xl bg-primary p-6 md:p-8 text-white relative overflow-hidden gap-4">
        <div className="relative z-10 max-w-2xl gap-4">
          <span className="text-xs font-semibold tracking-wider text-color-[#cceeff] uppercase gap-4">
            NetLearn Hub
          </span>

          <span className="inline-flex items-center gap-2">
            Welcome Back!
            <Hand size={24} color="#cceeff" className="text-blue-200" />
          </span>

          <p className="text-sm md:text-base text-blue-100 mt-2">
            Build your networking knowledge step by step.
            Learn concepts, practice interview questions, and
            improve your troubleshooting skills.
          </p>

          <button
            onClick={() => navigate("/networking")}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary hover:bg-blue-50 transition"
          >
            Continue Learning
            <ArrowRight size={16} />
          </button>
        </div>

        <Network
          size={180}
          className="absolute -right-8 -bottom-12 text-white/10"
        />
      </div>

      {progressError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {progressError}
        </p>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-card-bg border border-border rounded-xl p-5 hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-body">{item.title}</p>
                  <h2 className="text-2xl font-bold text-heading mt-2">
                    {item.value}
                  </h2>
                </div>

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>

              <p className="text-xs text-muted mt-3">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Learning Progress */}
        <div className="xl:col-span-2 space-y-6">

          <div className="bg-card-bg border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-heading">
                  Your Learning Progress
                </h2>
                <p className="text-sm text-body mt-1">
                  Track your CCNA preparation.
                </p>
              </div>

              <button
                onClick={() => navigate("/progress")}
                className="text-sm font-semibold text-primary hover:underline"
              >
                View Progress
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full p-[7px]"
                style={{
                  background: `conic-gradient(#18325a ${overallProgress}%, #e2e8f0 ${overallProgress}% 100%)`,
                }}
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-card-bg text-lg font-bold text-heading">
                  {overallProgress}%
                </span>
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-heading">
                  {completedSubtopics === 0
                    ? "Let's get started!"
                    : `${completedSubtopics} subtopics completed`}
                </h3>

                <p className="text-sm text-body mt-1">
                  {completedSubtopics === 0
                    ? "Mark a lesson complete to start tracking your CCNA progress."
                    : `${completedTopics} of ${totalTopics} curriculum topics fully completed.`}
                </p>

                <button
                  onClick={() => navigate("/networking")}
                  className="text-sm font-semibold text-primary mt-2 hover:underline"
                >
                  Start learning →
                </button>
              </div>
            </div>
          </div>

          {/* CCNA Domains */}
          <div className="bg-card-bg border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-heading">
                  CCNA Learning Domains
                </h2>
                <p className="text-sm text-body mt-1">
                  Explore the six certification domains.
                </p>
              </div>

              <span className="text-xs font-semibold bg-primary/10 text-primary px-3 py-1.5 rounded-full">
                CCNA
              </span>
            </div>

            <div className="space-y-4">
              {domains.map((domain) => {
                const Icon = domain.icon;

                return (
                  <button
                    key={domain.title}
                    onClick={() =>
                      navigate(
                        `/networking?domain=${domain.id}&topic=${domain.topics[0].id}`
                      )
                    }
                    className="w-full flex items-center gap-3 text-left group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon size={19} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <h3 className="text-sm font-semibold text-heading group-hover:text-primary transition">
                          {domain.title}
                        </h3>

                        <span className="text-xs text-muted shrink-0">
                          {domain.weight} exam weight
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-1.5">
                        <p className="text-xs text-muted">
                          {domain.topics.length} topics · {domain.completedSubtopics}/{domain.totalSubtopics} subtopics
                        </p>
                        <p className="text-xs text-muted">
                          {domain.progress === 100
                            ? "Complete"
                            : `${domain.progress}% complete`}
                        </p>
                      </div>

                      <div className="h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${domain.progress}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">

          {/* Quick Access */}
          <div className="bg-card-bg border border-border rounded-xl p-5">
            <h2 className="text-lg font-bold text-heading mb-4">
              Quick Access
            </h2>

            <div className="space-y-3">
              {quickLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => navigate(item.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition text-left group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon size={19} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-heading group-hover:text-primary">
                        {item.title}
                      </h3>

                      <p className="text-xs text-muted mt-1">
                        {item.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={16}
                      className="text-muted group-hover:text-primary"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Learning Goal */}
          <div className="bg-card-bg border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target size={20} className="text-primary" />
              <h2 className="font-bold text-heading">
                Daily Learning Goal
              </h2>
            </div>

            <div className="text-center py-3">
              <p className="text-3xl font-bold text-heading">
                0 / 30
              </p>
              <p className="text-xs text-muted mt-1">
                Minutes learned today
              </p>
            </div>

            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-0 bg-primary rounded-full" />
            </div>

            <p className="text-xs text-body mt-3 text-center">
              Spend 30 minutes daily to build a strong networking foundation.
            </p>
          </div>

          {/* Recent Activity */}
          <div className="bg-card-bg border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={19} className="text-primary" />
              <h2 className="font-bold text-heading">
                Recent Activity
              </h2>
            </div>

            <div className="text-center py-5">
              <BookOpen
                size={30}
                className="mx-auto text-muted mb-2"
              />

              <p className="text-sm font-medium text-heading">
                No activity yet
              </p>

              <p className="text-xs text-muted mt-1">
                Your learning activity will appear here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
