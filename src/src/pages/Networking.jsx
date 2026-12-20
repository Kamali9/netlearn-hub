
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import dagre from "@dagrejs/dagre";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
} from "@xyflow/react";
import {
  Router,
  Network,
  ArrowRight,
  BookOpen,
  Lightbulb,
  Layers,
  Terminal,
  CheckCircle2,
  ChevronRight,
  Globe,
  Shield,
  Wifi,
  Server,
} from "lucide-react";

import networkingDetails from "../data/networking/networkingDetails.json";
import TopicHoverCard from "../components/common/TopicHoverCard";

const classificationIcons = {
  "Core Router": Network,
  "Edge Router": Globe,
  "Wireless Router": Wifi,
  "Virtual Router": Server,
};

function ClassificationNode({ data }) {
  const Icon = data.icon || Router;
  const isMain = data.kind === "main";

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-primary" />
      <TopicHoverCard
        title={data.label}
        description={data.description}
        placement={isMain ? "bottom" : "top"}
        details={
          !isMain ? (
            <div>
              <p className="font-semibold text-primary">
                {data.classificationHeading}
              </p>
              {data.example && (
                <>
                  <p className="mt-2 font-semibold text-primary">Example</p>
                  <p className="mt-1">{data.example}</p>
                </>
              )}
            </div>
          ) : undefined
        }
      >
        <button
          type="button"
          className={
            isMain
              ? "flex h-[160px] w-[160px] flex-col items-center justify-center rounded-full bg-primary px-4 text-center text-white shadow-xl transition hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-primary/30"
              : "flex min-h-[120px] w-[200px] flex-col items-center justify-center rounded-2xl border-2 border-blue-200 bg-sky-50 px-4 py-3 text-center shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
          }
        >
          <Icon size={isMain ? 27 : 23} className={isMain ? "" : "text-primary"} />
          <span
            className={`mt-2 font-bold ${
              isMain ? "text-lg text-white" : "text-sm text-heading"
            }`}
          >
            {data.label}
          </span>
          <span
            className={`mt-1 text-xs ${
              isMain ? "text-white/80" : "leading-5 text-body"
            }`}
          >
            {isMain ? "Main concept" : data.description}
          </span>
        </button>
      </TopicHoverCard>
      <Handle type="source" position={Position.Bottom} className="!bg-primary" />
    </>
  );
}

const classificationNodeTypes = { classificationNode: ClassificationNode };
const emptyClassificationItems = [];

const Networking = ({ topicId: topicIdProp }) => {
  // const { topicId = "router" } = useParams();
  // const topic = networkingDetails[topicId];

 const { topicId: routeTopicId } = useParams();

  const topicId = topicIdProp || routeTopicId || "router";
  const topic = networkingDetails[topicId];

  const [selectedAnswer, setSelectedAnswer] = useState({});
  const [showAnswers, setShowAnswers] = useState({});

  const classificationItems =
    topic?.classification?.items || emptyClassificationItems;
  const classificationHeading = topic?.classification?.heading;
  const { nodes, edges } = useMemo(() => {
    const graph = new dagre.graphlib.Graph();
    graph.setDefaultEdgeLabel(() => ({}));
    graph.setGraph({
      rankdir: "TB",
      nodesep: 14,
      ranksep: 60,
      marginx: 30,
      marginy: 20,
    });

    graph.setNode("main", { width: 160, height: 160 });
    classificationItems.forEach((item, index) => {
      const id = `classification-${index}`;
      graph.setNode(id, { width: 200, height: 120 });
      graph.setEdge("main", id);
    });
    dagre.layout(graph);

    const nodes = [
      {
        id: "main",
        type: "classificationNode",
        position: {
          x: graph.node("main").x - 80,
          y: graph.node("main").y - 80,
        },
        data: {
          kind: "main",
          label: topic?.title || "Networking concept",
          icon: Network,
          description: topic?.overview?.definition,
        },
      },
      ...classificationItems.map((item, index) => {
        const id = `classification-${index}`;
        const position = graph.node(id);
        return {
          id,
          type: "classificationNode",
          position: { x: position.x - 100, y: position.y - 60 },
          data: {
            label: item.name,
            description: item.description,
            example: item.example,
            classificationHeading,
            icon: classificationIcons[item.name] || Router,
          },
        };
      }),
    ];

    const edges = classificationItems.map((_, index) => ({
      id: `classification-edge-${index}`,
      source: "main",
      target: `classification-${index}`,
      type: "smoothstep",
      style: { stroke: "#9bb4c8", strokeWidth: 2 },
    }));

    return { nodes, edges };
  }, [
    classificationHeading,
    classificationItems,
    topic?.overview?.definition,
    topic?.title,
  ]);

  if (!topic) {
    return (
      <div className="rounded-xl border border-border bg-card-bg p-8 text-center">
        <h2 className="text-xl font-bold text-heading">
          Topic not found
        </h2>
        <p className="mt-2 text-sm text-body">
          The requested networking lesson is not available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span>CCNA</span>
        <ChevronRight size={14} />
        <span>Network Fundamentals</span>
        <ChevronRight size={14} />
        <span>Network Components</span>
        <ChevronRight size={14} />
        <span className="font-semibold text-primary">
          {topic.title}
        </span>
      </div>

      {/* Topic Header */}
      <section className="overflow-hidden rounded-xl bg-primary text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-white/10 p-4">
              <Router size={34} />
            </div>

            <div>
              <p className="text-sm text-white/70">
                Network Components
              </p>
              <h1 className="mt-1 text-3xl font-bold">
                {topic.title}
              </h1>
              <p className="mt-1 text-sm text-white/70">
                Understand, explore and learn
              </p>
            </div>
          </div>

          <span className="rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold">
            CCNA 200-301
          </span>
        </div>

        <div className="border-t border-white/10 bg-white/5 px-6 py-4">
          <p className="text-sm leading-6 text-white/85">
            {topic.overview.definition}
          </p>
        </div>
      </section>

      {/* Overview */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-2">
            <BookOpen size={20} className="text-primary" />
            <h2 className="font-semibold text-heading">
              What is a Router?
            </h2>
          </div>

          <p className="mt-3 text-sm leading-6 text-body">
            {topic.overview.definition}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-2">
            <Lightbulb size={20} className="text-primary" />
            <h2 className="font-semibold text-heading">
              Why do we need it?
            </h2>
          </div>

          <p className="mt-3 text-sm leading-6 text-body">
            {topic.overview.purpose}
          </p>

          <div className="mt-3 rounded-lg bg-app-bg p-3">
            <p className="text-xs font-semibold text-primary">
              REAL-WORLD EXAMPLE
            </p>
            <p className="mt-1 text-sm text-body">
              {topic.overview.realWorldExample}
            </p>
          </div>
        </div>
      </section>

      {/* Classification */}
      {topic.classification && (
        <section className="rounded-xl border border-border bg-card-bg p-5">
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <Layers size={21} className="text-primary" />
              <h2 className="text-xl font-bold text-heading">
                {topic.classification.heading}
              </h2>
            </div>

            <p className="mt-1 text-sm text-body">
              Hover over a concept for a brief. Use View more in its popup to see its example and classification.
            </p>
          </div>

          <div className="mt-4 h-[min(65vh,520px)] min-h-[340px] overflow-hidden rounded-xl border border-border bg-white">
            <ReactFlow
              key={topicId}
              nodes={nodes}
              edges={edges}
              nodeTypes={classificationNodeTypes}
              fitView
              fitViewOptions={{ padding: 0.12 }}
              minZoom={0.2}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable
            >
              <Background color="#dbe5ed" gap={20} />
              <Controls />
            </ReactFlow>
          </div>
        </section>
      )}

      {/* How Router Works */}
      {topic.working && (
        <section className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-2">
            <Network size={21} className="text-primary" />
            <h2 className="text-xl font-bold text-heading">
              {topic.working.heading}
            </h2>
          </div>

          <p className="mt-1 text-sm text-body">
            Follow the steps to understand how a router forwards
            packets between networks.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-5">
            {topic.working.steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="h-full rounded-xl border border-border bg-app-bg p-4">
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                    {index + 1}
                  </div>

                  <p className="text-sm font-medium leading-5 text-heading">
                    {step}
                  </p>
                </div>

                {index !== topic.working.steps.length - 1 && (
                  <ArrowRight
                    size={17}
                    className="absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 text-primary md:block"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Sections */}
      {topic.sections?.map((section, index) => (
        <section
          key={section.id || section.heading}
          className="rounded-xl border border-border bg-card-bg p-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
              {index + 1}
            </div>

            <h2 className="text-lg font-bold text-heading">
              {section.heading}
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {section.content?.map((item, itemIndex) => (
              <div
                key={itemIndex}
                className="flex items-start gap-3 text-sm leading-6 text-body"
              >
                <CheckCircle2
                  size={17}
                  className="mt-1 shrink-0 text-primary"
                />
                <p>{item}</p>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* CLI Commands */}
      {topic.commands?.length > 0 && (
        <section className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-2">
            <Terminal size={21} className="text-primary" />
            <h2 className="text-xl font-bold text-heading">
              Practical Cisco CLI Commands
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {topic.commands.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-border bg-app-bg p-4"
              >
                <code className="text-sm font-semibold text-primary">
                  {item.command}
                </code>

                <p className="mt-2 text-sm text-body">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quiz */}
      {topic.quiz?.length > 0 && (
        <section className="rounded-xl border border-border bg-card-bg p-5">
          <div className="flex items-center gap-2">
            <Shield size={21} className="text-primary" />
            <h2 className="text-xl font-bold text-heading">
              Test Your Understanding
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            {topic.quiz.map((question, index) => {
              const isAnswered = showAnswers[index];

              return (
                <div
                  key={index}
                  className="rounded-xl bg-app-bg p-4"
                >
                  <p className="font-semibold text-heading">
                    Q{index + 1}. {question.question}
                  </p>

                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const isCorrect =
                        optionIndex === question.answer;

                      const isSelected =
                        selectedAnswer[index] === optionIndex;

                      return (
                        <button
                          key={optionIndex}
                          onClick={() =>
                            setSelectedAnswer((prev) => ({
                              ...prev,
                              [index]: optionIndex,
                            }))
                          }
                          className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition ${isSelected
                              ? "border-primary bg-primary/5"
                              : "border-border bg-card-bg hover:border-primary/40"
                            } ${isAnswered && isCorrect
                              ? "border-emerald-500 bg-emerald-50"
                              : ""
                            }`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    disabled={selectedAnswer[index] === undefined}
                    onClick={() =>
                      setShowAnswers((prev) => ({
                        ...prev,
                        [index]: true,
                      }))
                    }
                    className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Check Answer
                  </button>

                  {isAnswered && (
                    <div className="mt-3 rounded-lg border border-border bg-card-bg p-3">
                      <p className={`text-sm font-semibold ${selectedAnswer[index] === question.answer
                          ? "text-emerald-600"
                          : "text-red-600"
                        }`}>
                        {selectedAnswer[index] === question.answer
                          ? "Correct answer!"
                          : "Incorrect answer"}
                      </p>

                      <p className="mt-2 text-sm text-body">
                        {question.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
};

export default Networking;
