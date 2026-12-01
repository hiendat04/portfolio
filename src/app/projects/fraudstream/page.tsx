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
        <h2 className="article-h2">The problem</h2>
        <p className="article-p">
          Fraud detection needs two different views of the same data: a deep
          historical record for offline analysis, and a live view of
          transactions as they happen. The common failure mode is
          maintaining two disconnected systems, a batch warehouse and a
          separate streaming layer, that drift out of sync until nobody
          trusts the lineage anymore. I wanted FraudStream to do both
          honestly under one governed catalog, without forcing a single
          engine to pretend it&rsquo;s equally good at both jobs.
        </p>
      </section>
      <section>
        <h2 className="article-h2">Architecture</h2>
        <p className="article-p">
          I split this into two engines on purpose instead of forcing one
          tool to do both jobs. Spark handles the batch side: Airflow
          already orchestrates the raw-to-Bronze-to-Silver-to-Gold
          promotion and lands clean Parquet files at each stage, and Spark
          is simply the better fit for querying and transforming data
          that&rsquo;s already sitting in Parquet. For the live side, I
          reached for Flink instead of Spark Structured Streaming. Spark&rsquo;s
          streaming mode is still fundamentally micro-batching under the
          hood, and I wanted true windowed aggregations over the live Kafka
          stream (5-minute customer and merchant feature windows), plus a
          consumer model built for streaming from the ground up rather than
          bolted on. Flink treats Kafka as a native source and processes
          events as they arrive instead of polling in small batches, which
          matters when the whole point of the streaming side is catching
          fraud signals close to real time.
        </p>
        <p className="article-p">
          Kafka itself was a call I made mostly on familiarity, but it earns
          its place here beyond that. Its retention window means a
          downstream consumer that falls behind, or a brand new pipeline I
          want to add later, can replay the same events instead of losing
          them, which isn&rsquo;t true of a broker like RabbitMQ that drops a
          message once it&rsquo;s acknowledged. Kafka consumers also pull at
          their own pace instead of having the broker push messages at
          them, which gives the streaming side control over its own
          backpressure.
        </p>
        <p className="article-p">
          Both paths write into a shared Apache Iceberg catalog on
          PostgreSQL. I added Iceberg specifically so I could inspect the
          output with plain SQL instead of hunting through raw Parquet
          files by hand. It sits as a queryable layer on top of the same
          files Spark and Flink already produce, so batch and streaming
          results land in one place I can actually interrogate rather than
          two silos I have to reconcile manually. Postgres backing the
          catalog was the pragmatic default: I know it well, and there was
          no reason to bring in another piece of infrastructure just to
          store catalog metadata. Airflow ties the whole thing together,
          promoting data through Bronze to Gold via asset-aware DAGs, and
          DataHub tracks lineage across all three pipelines end to end.
        </p>
        <div className="mt-8 overflow-hidden rounded-lg border border-border bg-white">
          <ImageLightbox
            src="/images/architecture.png"
            alt="FraudStream architecture diagram: Spark batch and Flink streaming pipelines writing into a shared Apache Iceberg catalog on PostgreSQL, orchestrated by Airflow and tracked in DataHub"
            width={2000}
            height={843}
            className="w-full"
          />
        </div>
      </section>
      <PipelineFlow />
      <SqlConsole />
      <section>
        <h2 className="article-h2">Performance work</h2>
        <p className="article-p">
          The first version of the Spark ETL stage took 246 seconds.
          Profiling it showed 200 shuffle partitions for a job moving a
          fairly modest amount of data, way more overhead than the workload
          actually needed. Enabling Adaptive Query Execution and
          right-sizing that down to 8 partitions cut it to 21 seconds, an
          11.7x improvement, since AQE could coalesce partitions at runtime
          instead of me guessing a fixed number upfront. On the streaming
          side, the initial Flink graph had 30 separate vertices and a
          Kafka backlog that kept growing because too many operators were
          running at parallelism 1. Chaining the operators together and
          bumping parallelism 4x collapsed that down to 6 vertices and let
          the pipeline actually drain the backlog instead of falling
          further behind.
        </p>
        <div className="mt-8 grid gap-10">
          <div>
            <CompareSlider
              beforeSrc="/images/fraudstream/spark-baseline.png"
              beforeAlt="Spark SQL query summary before optimization: main query duration of 4.1 minutes"
              beforeLabel="4.1 min"
              afterSrc="/images/fraudstream/spark-optimized.png"
              afterAlt="Spark SQL query summary after optimization: main query duration of 21 seconds"
              afterLabel="21 s"
              aspectWidth={1999}
              aspectHeight={839}
            />
            <p className="mt-2.5 text-[0.9375rem] italic text-muted">
              Drag to compare: Spark query duration, baseline vs. optimized
            </p>
          </div>
          <div>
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
            <p className="mt-2.5 text-[0.9375rem] italic text-muted">
              Drag to compare: Flink execution graph, baseline vs. optimized
            </p>
          </div>
        </div>
      </section>
      <section>
        <h2 className="article-h2">Result</h2>
        <p className="article-p">
          What I ended up with is a single governed lakehouse serving both
          historical analysis and real-time fraud signals, with validated,
          leakage-free lineage across all three pipelines. That matters
          more than it sounds: a fraud model is only as trustworthy as the
          data feeding it, and I would rather catch a leakage or
          duplication bug in DataHub&rsquo;s lineage graph than find out
          about it after a model has already trained on bad data.
        </p>
      </section>
    </CaseStudyLayout>
    </ViewTransition>
  );
}
