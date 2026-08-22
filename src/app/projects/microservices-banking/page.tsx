import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/content/projects";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";

const project = getProjectBySlug("microservices-banking");

export const metadata: Metadata = {
  title: "Microservices Banking System | Dat Mai",
  description: project?.tagline,
};

export default function MicroservicesBankingPage() {
  if (!project) notFound();

  return (
    <ViewTransition>
    <CaseStudyLayout project={project}>
      <section>
        <h2 className="text-lg font-semibold text-fg">The problem</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Banking backends need clear service boundaries: accounts, cards,
          and loans each change at a different pace and carry different risk
          profiles. But splitting a monolith into services only pays off if
          you can still see what&apos;s happening across all of them in
          production.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Architecture</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Three Spring Boot services (Accounts, Cards, and Loans) sit
          behind a Spring Cloud Gateway, register with a Eureka discovery
          server, and pull shared configuration from a dedicated Config
          Server. The three services together expose 15+ REST endpoints
          documented through OpenAPI/Swagger, which keeps the contract between services (and
          future consumers) explicit and testable rather than implied by the
          code.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Observability</h2>
        <p className="mt-3 leading-relaxed text-muted">
          100% of core service requests are instrumented with OpenTelemetry
          distributed tracing, feeding Prometheus/Grafana dashboards so a
          request can be followed across service boundaries instead of
          disappearing into a black box. Keycloak handles
          authentication/authorization, and Kafka handles asynchronous
          messaging between services. The whole stack is packaged for
          Dockerized local deployment and Kubernetes-ready service
          packaging.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Result</h2>
        <p className="mt-3 leading-relaxed text-muted">
          A backend split along real service boundaries that stayed
          debuggable in production: every request traceable, every endpoint
          documented, and every service independently deployable.
        </p>
      </section>
    </CaseStudyLayout>
    </ViewTransition>
  );
}
