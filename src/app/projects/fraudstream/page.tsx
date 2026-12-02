import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/content/projects";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";
import { ImageLightbox } from "@/components/ImageLightbox";
import { CompareSlider } from "@/components/CompareSlider";
import { PipelineFlow } from "@/components/PipelineFlow";
import { SqlConsole } from "@/components/SqlConsole";

const project = getProjectBySlug("fraudstream");

export const metadata: Metadata = {
  title: "FraudStream | Dat Mai",
  description: project?.tagline,
};

const RESULTS: [string, string][] = [
  ["Serving", "p95 200 ms against a 500 ms SLA; 120 req/s with 0 of 46,714 requests failed"],
  ["Releases", "2,000 of 2,000 requests served through a failed release and its automatic rollback"],
  ["Canary", "a new model promoted from 20% to 100% in 47 minutes, rolled back on failures"],
  ["LLM latency", "median time to first token 4.4x faster (47.0 → 10.7 s) with llm-d’s cache-aware routing"],
  ["RAG", "12 of 12 golden questions retrieved, 11 of them at rank 1"],
  ["Model", "test PR-AUC 1.77x the fraud base rate on 500K payments, on a time-ordered split"],
  ["Lookups", "PostgreSQL up to 4,500x faster (335 → 0.075 ms) on 7.06M rows, indexed from query plans"],
  ["Streaming", "54% fewer too-late events (61% → 28%) with a watermark set at measured p95 lateness"],
  ["Spark", "Silver sort 17x faster per task (665 → 39 s) with AQE and right-sized shuffle partitions"],
  ["Tests", "100% branch coverage over 250 API tests, 89.6% mutation score"],
];

function Figure({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}) {
  return (
    <figure className="mt-8">
      <div className="overflow-hidden rounded-lg border border-border bg-white">
        <ImageLightbox src={src} alt={alt} width={width} height={height} className="w-full" />
      </div>
      <figcaption className="mt-2.5 text-[0.9375rem] text-muted">{caption}</figcaption>
    </figure>
  );
}

export default function FraudStreamPage() {
  if (!project) notFound();

  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      default="none"
    >
    <CaseStudyLayout project={project}>
      <section>
        <h2 className="article-h2">What it is</h2>
        <p className="article-p">
          A fraud detection platform built the way a real one has to be. Payments
          arrive messy, with late events, duplicates, schema changes and skew
          planted on purpose. What comes out is a tested, autoscaled fraud model
          served on Kubernetes, and an LLM copilot that tells an analyst why a
          payment was flagged. The model decides; the LLM layer only explains,
          and can&rsquo;t change a score. The whole platform comes up on Google
          Cloud with one command.
        </p>
        <dl className="mt-8 divide-y divide-border border-y border-border">
          {RESULTS.map(([label, result]) => (
            <div key={label} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[9rem_1fr]">
              <dt className="font-semibold">{label}</dt>
              <dd className="text-[1.0625rem]">{result}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="article-h2">Architecture</h2>
        <p className="article-p">
          Two platforms in one cloud session. The data and ML platform turns raw
          payments into a served model; the LLM platform answers questions about
          it. Click a diagram to zoom in.
        </p>
        <Figure
          src="/images/fraudstream/data-and-ml-platform.png"
          alt="FraudStream data and ML platform on Google Cloud: Spark and Flink write to an Iceberg lakehouse, Feast serves features from Redis, Kubeflow trains XGBoost, MLflow registers it, KServe serves it behind an NGINX gateway, with Airflow, DataHub, Vault, Jenkins and Terraform around it"
          width={3400}
          height={3580}
          caption="The data and ML platform: batch and streaming into one Iceberg lakehouse, features in Feast, training on Kubeflow, the model on KServe."
        />
        <Figure
          src="/images/fraudstream/llm-platform.png"
          alt="FraudStream LLM platform on GKE: an analyst asks the coordinator agent through NGINX; kagent agents run in gVisor sandboxes, call MCP tools through an MCP gateway, and reach Qwen3 on llama.cpp through agentgateway and llm-d; a daily RAG job embeds the handbook into pgvector"
          width={3600}
          height={2385}
          caption="The LLM platform: three agents in gVisor sandboxes, MCP tools behind a gateway, and Qwen3 served through llm-d."
        />
      </section>

      <PipelineFlow />

      <section>
        <h2 className="article-h2">Shipping models safely</h2>
        <p className="article-p">
          A new model version never replaces the old one blind. It takes a share
          of real traffic, and a Jenkins job steps it up while it behaves like
          production, rolls it back when it doesn&rsquo;t, and stops for a person
          when it&rsquo;s unsure. Every payment leaves a trace, a log line and a
          count.
        </p>
        <Figure
          src="/images/fraudstream/canary-rollout.png"
          alt="Grafana Model A/B dashboard: version 4's share of answers climbing step by step from 20% to 100% while version 2's falls to zero, with score quantiles matching between versions"
          width={2400}
          height={1144}
          caption="A canary taking over from 20% to 100% of traffic, judged at every step."
        />
        <Figure
          src="/images/fraudstream/payment-trace.png"
          alt="Jaeger trace of one POST /v1/predict request taking 28.3 ms: Redis feature lookup, model call, then the drift-detection call"
          width={2400}
          height={793}
          caption="One payment scored in 28 ms: features from Redis, the model, then the drift check."
        />
      </section>

      <section>
        <h2 className="article-h2">The analyst copilot</h2>
        <p className="article-p">
          An analyst asks the coordinator agent why a payment was flagged. It asks
          two specialists through an A2A gateway, and they answer from the same
          features and the same model through MCP tools, citing the fraud
          handbook through RAG. A graph database adds what the model can&rsquo;t
          see: ten shared devices carry 28.6% of all fraud.
        </p>
        <Figure
          src="/images/fraudstream/coordinator-answer.png"
          alt="kagent chat with the coordinator agent: the model's fraud probability of 0.603 against a 0.626 threshold, the handbook sections to check, and the decision not flagged, each point credited to the risk agent"
          width={2400}
          height={1146}
          caption="The coordinator's answer: the model's score, the handbook pages to check, and the decision."
        />
        <Figure
          src="/images/fraudstream/fraud-ring-graph.png"
          alt="Memgraph force-directed graph: one device at the centre connected to hundreds of payments, each from a different customer"
          width={2400}
          height={1165}
          caption="A fraud ring in Memgraph: one device, hundreds of payments, a different customer on each."
        />
      </section>

      <SqlConsole />

      <section>
        <h2 className="article-h2">Performance work</h2>
        <p className="article-p">
          Every speed-up is measured from the runtime UIs, before and after. The
          Flink job graph shrank from 30 vertices to 6 with operator chaining,
          and its Kafka backlog started draining instead of growing.
        </p>
        <div className="mt-8">
          <CompareSlider
            beforeSrc="/images/fraudstream/flink-baseline.png"
            beforeAlt="Flink job graph before optimization, spanning 30 execution vertices"
            beforeLabel="30 vertices"
            afterSrc="/images/fraudstream/flink-optimized.png"
            afterAlt="Flink job graph after optimization, chained down to 6 execution vertices"
            afterLabel="6 vertices"
            aspectWidth={2430}
            aspectHeight={1414}
          />
          <p className="mt-2.5 text-[0.9375rem] text-muted">
            Drag to compare: the Flink job graph, before and after chaining.
          </p>
        </div>
      </section>
    </CaseStudyLayout>
    </ViewTransition>
  );
}
