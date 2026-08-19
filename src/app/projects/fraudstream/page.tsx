import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/content/projects";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";

const project = getProjectBySlug("fraudstream");

export const metadata: Metadata = {
  title: "FraudStream — Dat Mai",
  description: project?.tagline,
};

export default function FraudStreamPage() {
  if (!project) notFound();

  return (
    <CaseStudyLayout project={project}>
      <section>
        <h2 className="text-lg font-semibold text-fg">The problem</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Fraud detection needs both a deep historical record and a live view
          of transactions as they happen. Most teams end up maintaining two
          disconnected systems — a batch warehouse for analysis and a
          separate streaming layer for real-time signals — which drifts out
          of sync and makes lineage hard to trust.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Architecture</h2>
        <p className="mt-3 leading-relaxed text-muted">
          FraudStream unifies both paths into a single Apache Iceberg
          lakehouse. A Spark pipeline processes 500K+ offline transactions in
          batch, while a Flink pipeline consumes the same transaction stream
          from Kafka in real time — both writing into the same Iceberg
          catalog on PostgreSQL, so downstream consumers query one governed
          source of truth instead of two. Airflow orchestrates the
          Bronze-to-Gold promotion of data through asset-aware DAGs — the
          third pipeline in the system. DataHub tracks lineage across all
          three — the Spark batch pipeline, the Flink streaming pipeline, and
          the Airflow orchestration pipeline — end to end.
        </p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-border">
          <Image
            src="/images/architecture.png"
            alt="FraudStream architecture diagram: Spark batch and Flink streaming pipelines writing into a shared Apache Iceberg catalog on PostgreSQL, orchestrated by Airflow and tracked in DataHub"
            width={2000}
            height={843}
            className="w-full"
          />
        </div>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Performance work</h2>
        <p className="mt-3 leading-relaxed text-muted">
          The initial Spark ETL stage ran in 246 seconds. Enabling Adaptive
          Query Execution and right-sizing shuffle partitions from 200 down
          to 8 cut that to 21 seconds — an 11.7x improvement. On the
          streaming side, enabling operator chaining and increasing
          parallelism 4x shrank the Flink execution graph from 30 vertices to
          6, draining a backlog that had been building up in Kafka.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Result</h2>
        <p className="mt-3 leading-relaxed text-muted">
          A single governed lakehouse serving both historical analysis and
          real-time fraud signals, with validated, leakage-free lineage
          across all three pipelines — so downstream models can trust the
          data they&apos;re trained and served on.
        </p>
      </section>
    </CaseStudyLayout>
  );
}
