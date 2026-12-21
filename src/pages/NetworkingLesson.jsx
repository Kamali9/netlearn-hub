
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
} from "@xyflow/react";
import { Network, Router, Layers, Globe, BookOpen } from "lucide-react";
import { ccnaDomains } from "../data/ccna/ccnaTopics";
import networkingDetails from "../data/networking/networkingDetails.json";
import TopicHoverCard from "../components/common/TopicHoverCard";
import { getLearningSubtopicDetails } from "../services/learningContentService";

const ccnaTopicTrees = Object.fromEntries(
  ccnaDomains.flatMap((domain) =>
    domain.topics.map((topic) => [
      topic.id,
      {
        title: topic.title,
        code: topic.code,
        domainTitle: domain.title,
        description: domain.description,
        concepts: topic.subtopics.map((name) => ({
          name,
          description: `CCNA ${topic.code} subtopic under ${topic.title}.`,
        })),
      },
    ])
  )
);

const ccnpTopicTrees = {
  "Architecture": {
    description: "Explore enterprise network architecture and design principles.",
    concepts: [
      { name: "Campus Design", description: "Design a scalable and resilient campus network." },
      { name: "WAN Design", description: "Connect enterprise sites using modern WAN technologies." },
      { name: "SD-WAN", description: "Centrally manage and optimize software-defined WAN paths." },
      { name: "High Availability", description: "Improve resilience with redundant devices and links." },
      { name: "Cloud Connectivity", description: "Connect enterprise networks with cloud environments." },
    ],
  },
  "Virtualization": {
    description: "Understand network virtualization technologies used in enterprise networks.",
    concepts: [
      { name: "VRF", description: "Maintain separate routing tables on a shared router." },
      { name: "GRE Tunnels", description: "Encapsulate network traffic to create logical point-to-point links." },
      { name: "VXLAN", description: "Extend Layer 2 networks across a Layer 3 fabric." },
      { name: "LISP", description: "Separate endpoint identity from its location in the network." },
      { name: "Network Functions Virtualization", description: "Run network services as software on virtualized infrastructure." },
    ],
  },
  "Infrastructure": {
    description: "Build and operate enterprise routing, switching and wireless infrastructure.",
    concepts: [
      { name: "OSPF", description: "Use a link-state routing protocol within an autonomous system." },
      { name: "BGP", description: "Exchange routing information between autonomous systems." },
      { name: "EIGRP", description: "Use a composite metric to select routes within an enterprise network." },
      { name: "QoS", description: "Classify and prioritize traffic to meet application requirements." },
      { name: "Multicast", description: "Deliver traffic efficiently to multiple interested receivers." },
    ],
  },
  "Assurance & Automation": {
    description: "Monitor, secure and automate enterprise network operations.",
    concepts: [
      { name: "Telemetry", description: "Collect operational data from network devices for monitoring." },
      { name: "NetFlow", description: "Analyze traffic flows to understand network usage." },
      { name: "REST APIs", description: "Access network services programmatically over HTTP." },
      { name: "NETCONF and RESTCONF", description: "Configure and retrieve structured data from network devices." },
      { name: "Infrastructure as Code", description: "Use repeatable automation to manage network configuration." },
    ],
  },
};

const topicIcons = {
  "Network Fundamentals": BookOpen,
  "Network Access": Layers,
  "IP Connectivity": Router,
  "IP Services": Globe,
  "Security Fundamentals": Network,
  "Automation and Programmability": BookOpen,
  "Architecture": Network,
  "Virtualization": Layers,
  "Infrastructure": Router,
  "Assurance & Automation": BookOpen,
};

// Custom diagram node
function DiagramNode({ data }) {
  const isMain = data.kind === "main";

  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-[#17649a]"
      />

      <TopicHoverCard
        title={data.label}
        description={data.description}
        details={data.details}
        placement={isMain ? "bottom" : "top"}
        horizontalPlacement={data.horizontalPlacement}
        usePortal
      >
        <div
          className={
            isMain
              ? "flex h-[160px] w-[160px] flex-col items-center justify-center rounded-full border-4 border-white bg-[#17649a] px-3 text-center text-white shadow-xl"
              : "flex min-h-[90px] w-[190px] flex-col items-center justify-center rounded-xl border-2 border-[#cbdde8] bg-[#f5fafc] p-3 text-center shadow-sm transition hover:border-[#17649a] hover:shadow-lg"
          }
        >
          {isMain && <Network size={28} />}
          <h2 className={`mt-2 font-bold ${isMain ? "text-lg" : "text-sm text-[#18325a]"}`}>
            {data.label}
          </h2>
          {/* {isMain && (
            <p className="mt-1 text-xs text-white/80">Main concept</p>
          )} */}
        </div>
      </TopicHoverCard>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-[#17649a]"
      />
    </>
  );
}

const nodeTypes = {
  diagramNode: DiagramNode,
};

function createLayout(
  concepts,
  selectedTopic,
  description,
  classification,
  topicDetails
) {
  const rootId = "root";
  const columns = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(concepts.length))));
  const nodeWidth = 220;
  const nodeHeight = 110;
  const horizontalGap = 32;
  const verticalGap = 28;
  const rootWidth = 160;
  const rootHeight = 160;
  const gridWidth =
    columns * nodeWidth + Math.max(0, columns - 1) * horizontalGap;
  const layoutWidth = Math.max(gridWidth, rootWidth);
  const gridOffset = (layoutWidth - gridWidth) / 2;
  const gridTop = rootHeight + 64;

  const hierarchyDetails = (
    <div className="space-y-2">
      {topicDetails?.overview && <p>{topicDetails.overview}</p>}
      <p>
        Classification:{" "}
        {classification.domainTitle
          ? `CCNA ${classification.code} · ${classification.domainTitle} · `
          : "CCNP · "}
        {selectedTopic}
      </p>
      <p className="mt-2 font-semibold text-primary">
        Concepts in this topic
      </p>
      <ul className="mt-1 list-inside list-disc">
        {concepts.map((concept) => (
          <li key={concept.name}>{concept.name}</li>
        ))}
      </ul>
    </div>
  );

  const conceptDetails = (concept) => {
    const details = topicDetails?.concepts?.[concept.name];
    if (!details) return hierarchyDetails;
    const lesson =
      details.lesson ||
      (details.lessonId ? networkingDetails[details.lessonId] : undefined);
    const relatedCommands = lesson?.commands?.length
      ? lesson.commands
      : details.commands;
    const commandNote = details.commandNote || lesson?.commandNote;

    return (
      <div className="space-y-3">
        {lesson && (
          <>
            <div>
              <p className="font-semibold text-primary">Lesson overview</p>
              {lesson.overview?.definition && (
                <p className="mt-1">{lesson.overview.definition}</p>
              )}
              {lesson.overview?.purpose && (
                <p className="mt-1">{lesson.overview.purpose}</p>
              )}
              {(lesson.overview?.realWorldExample ||
                lesson.overview?.example) && (
                <p className="mt-1">
                  Example:{" "}
                  {lesson.overview.realWorldExample ||
                    lesson.overview.example}
                </p>
              )}
            </div>
            {lesson.classification?.items?.length > 0 && (
              <div>
                <p className="font-semibold text-primary">
                  {lesson.classification.heading}
                </p>
                <ul className="mt-1 space-y-2">
                  {lesson.classification.items.map((item) => (
                    <li key={item.name}>
                      <p className="font-semibold text-heading">{item.name}</p>
                      <p>{item.description}</p>
                      {item.example && <p>Example: {item.example}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {lesson.working?.steps?.length > 0 && (
              <div>
                <p className="font-semibold text-primary">
                  {lesson.working.heading}
                </p>
                <ol className="mt-1 list-inside list-decimal">
                  {lesson.working.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
            {lesson.sections?.map((section) => (
              <div key={section.heading}>
                <p className="font-semibold text-primary">{section.heading}</p>
                <ul className="mt-1 list-inside list-disc">
                  {section.content?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
        <div>
          <p className="font-semibold text-primary">
            {classification.domainTitle} · {classification.code} ·{" "}
            {selectedTopic}
          </p>
          <p className="mt-1">{topicDetails.overview}</p>
        </div>
        <div>
          <p className="font-semibold text-primary">{concept.name}</p>
          <p className="mt-1">{details.detail}</p>
        </div>
        {details.example && (
          <div>
            <p className="font-semibold text-primary">Example</p>
            <p className="mt-1">{details.example}</p>
          </div>
        )}
        {details.sections?.map((section) => (
          <div key={section.heading}>
            <p className="font-semibold text-primary">{section.heading}</p>
            <ul className="mt-1 list-inside list-disc">
              {section.content?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="font-semibold text-primary">
            Subtopics in {selectedTopic}
          </p>
          <ul className="mt-1 list-inside list-disc">
            {concepts.map((item) => (
              <li key={item.name}>{item.name}</li>
            ))}
          </ul>
        </div>
        {relatedCommands?.length > 0 ? (
          <div>
            <p className="font-semibold text-primary">Related commands</p>
            <ul className="mt-1 space-y-2">
              {relatedCommands.map((item) => (
                <li key={item.command}>
                  <code className="font-semibold text-heading">
                    {item.command}
                  </code>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>
            {commandNote ||
              "No standard command applies to this concept."}
          </p>
        )}
        {commandNote && relatedCommands?.length > 0 && (
          <p className="text-muted">{commandNote}</p>
        )}
      </div>
    );
  };

  const nodes = [
    {
      id: rootId,
      type: "diagramNode",
      position: {
        x: (layoutWidth - rootWidth) / 2,
        y: 0,
      },
      data: {
        label: selectedTopic,
        description,
        details: hierarchyDetails,
        kind: "main",
      },
    },
    ...concepts.map((concept, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);

      return {
        id: `concept-${index}`,
        type: "diagramNode",
        position: {
          x: gridOffset + column * (nodeWidth + horizontalGap),
          y: gridTop + row * (nodeHeight + verticalGap),
        },
        data: {
          label: concept.name,
          description:
            topicDetails?.concepts?.[concept.name]?.brief ||
            concept.description,
          details: conceptDetails(concept),
          kind: "concept",
          horizontalPlacement:
            column === 0
              ? "left"
              : column === columns - 1
                ? "right"
                : "center",
        },
      };
    }),
  ];

  const edges = concepts.map((concept, index) => ({
    id: `edge-${index}`,
    source: rootId,
    target: `concept-${index}`,
    type: "smoothstep",
    style: { stroke: "#9bb4c8", strokeWidth: 2 },
  }));

  return { nodes, edges };
}

export default function Networking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [certification, setCertification] = useState("CCNA");
  const [selectedDomain, setSelectedDomain] = useState(() => {
    const requestedDomain = searchParams.get("domain");
    return ccnaDomains.some((domain) => domain.id === requestedDomain)
      ? requestedDomain
      : ccnaDomains[0].id;
  });
  const [selectedTopic, setSelectedTopic] = useState(() => {
    const requestedDomain = searchParams.get("domain");
    const domain =
      ccnaDomains.find((item) => item.id === requestedDomain) ||
      ccnaDomains[0];
    const requestedTopic = searchParams.get("topic");
    return domain.topics.some((topic) => topic.id === requestedTopic)
      ? requestedTopic
      : domain.topics[0].id;
  });
  const [topicDetailsState, setTopicDetailsState] = useState(null);

  const selectCcnaTopic = (domainId, topicId) => {
    setSelectedDomain(domainId);
    setSelectedTopic(topicId);
    setSearchParams({ domain: domainId, topic: topicId }, { replace: true });
  };

  const currentTopicTrees =
    certification === "CCNA" ? ccnaTopicTrees : ccnpTopicTrees;
  const currentTree = currentTopicTrees[selectedTopic];
  const currentDomain = ccnaDomains.find(
    (domain) => domain.id === selectedDomain
  );
  const currentTopic = currentDomain?.topics.find(
    (topic) => topic.id === selectedTopic
  );
  const selectedTopicLabel = currentTree.title || selectedTopic;
  const currentTopicDetailsState =
    topicDetailsState?.topicId === selectedTopic ? topicDetailsState : null;
  const topicDetails =
    currentTopicDetailsState?.status === "loaded"
      ? currentTopicDetailsState.data
      : undefined;
  const topicDetailsLoading =
    certification === "CCNA" && Boolean(currentTopic) && !currentTopicDetailsState;
  const topicDetailsError =
    currentTopicDetailsState?.status === "error"
      ? currentTopicDetailsState.error
      : "";

  useEffect(() => {
    let cancelled = false;
    if (certification !== "CCNA" || !currentTopic) return undefined;

    Promise.all(
      currentTopic.subtopics.map((subtopic) =>
        getLearningSubtopicDetails(currentTopic.id, subtopic)
      )
    )
      .then((results) => {
        if (cancelled) return;

        const sourceOverview = results[0]?.topic?.overview;
        const overview =
          typeof sourceOverview === "string"
            ? sourceOverview
            : sourceOverview?.definition || "";
        const concepts = Object.fromEntries(
          results.map(({ concept, lesson }, index) => [
            currentTopic.subtopics[index],
            { ...concept, lesson },
          ])
        );

        setTopicDetailsState({
          topicId: currentTopic.id,
          status: "loaded",
          data: { overview, concepts },
        });
      })
      .catch((error) => {
        if (!cancelled) {
          setTopicDetailsState({
            topicId: currentTopic.id,
            status: "error",
            error:
              error instanceof Error
                ? error.message
                : "Unable to load CCNA concept details.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [certification, currentTopic]);

  const { nodes, edges } = useMemo(
    () =>
      createLayout(
        currentTree.concepts,
        selectedTopicLabel,
        currentTree.description,
        currentTree,
        topicDetails
      ),
    [selectedTopicLabel, currentTree, topicDetails]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-heading">
          Networking
        </h1>
        <p className="mt-1 text-sm text-body">
          Explore networking concepts through interactive classification diagrams.
        </p>
      </div>

      {/* Certification tabs */}
      <div className="flex flex-wrap gap-3">
        {["CCNA", "CCNP"].map((item) => (
          <button
            key={item}
            onClick={() => {
              setCertification(item);
              if (item === "CCNA") {
                selectCcnaTopic(
                  ccnaDomains[0].id,
                  ccnaDomains[0].topics[0].id
                );
              } else {
                setSelectedTopic("Architecture");
              }
            }}
            className={`rounded-lg px-6 py-3 text-sm font-semibold transition ${
              certification === item
                ? "bg-primary text-white shadow"
                : "border border-border bg-card-bg text-body hover:border-primary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card-bg p-5">
        <h2 className="mb-4 text-lg font-bold text-heading">
          {certification === "CCNA" ? "CCNA Domains" : "CCNP Main Topics"}
        </h2>

        <div className="flex flex-wrap gap-3">
          {(certification === "CCNA"
            ? ccnaDomains
            : Object.keys(ccnpTopicTrees)
          ).map((item) => {
            const isCcna = certification === "CCNA";
            const key = isCcna ? item.id : item;
            const label = isCcna ? item.title : item;
            const Icon = topicIcons[label] || Network;

            return (
              <button
                key={key}
                onClick={() => {
                  if (isCcna) {
                    selectCcnaTopic(item.id, item.topics[0].id);
                  } else {
                    setSelectedTopic(item);
                  }
                }}
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                  (isCcna ? selectedDomain === key : selectedTopic === key)
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-app-bg text-heading hover:border-primary"
                }`}
              >
                <Icon size={18} />
                {label}
                {isCcna && (
                  <span className="text-xs opacity-75">
                    {item.topics.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {certification === "CCNA" && currentDomain && (
        <section className="rounded-xl border border-border bg-card-bg p-5">
          <h2 className="mb-1 text-lg font-bold text-heading">
            {currentDomain.title} topics
          </h2>
          <p className="mb-4 text-sm text-body">
            Choose a topic to view its subtopics in the classification tree.
          </p>
          <div className="flex flex-wrap gap-2">
            {currentDomain.topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => selectCcnaTopic(currentDomain.id, topic.id)}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                  selectedTopic === topic.id
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-app-bg text-heading hover:border-primary"
                }`}
              >
                <span className="mr-2 text-xs opacity-75">{topic.code}</span>
                {topic.title}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card-bg">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold text-heading">
            {selectedTopicLabel} – Classification Diagram
          </h2>
          <p className="mt-1 text-sm text-body">
            Hover over a subtopic for its explanation. Select View more for the full details, related subtopics, and commands.
          </p>
          {topicDetailsLoading && (
            <p role="status" className="mt-2 text-sm text-primary">
              Loading concept explanations and commands…
            </p>
          )}
          {topicDetailsError && (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Unable to load concept details: {topicDetailsError}
            </p>
          )}
        </div>

        <div className="h-[58vh] min-h-[360px] w-full sm:h-[min(62vh,560px)]">
          <ReactFlow
            key={`${certification}-${selectedTopic}`}
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.12 }}
            minZoom={0.12}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable
          >
            <Background color="#dbe5ed" gap={20} />
            <Controls />
          </ReactFlow>
        </div>
      </section>
    </div>
  );
}
