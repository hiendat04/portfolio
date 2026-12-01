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
          I built this to practice something specific: how a monolith
          actually earns the coordination overhead of splitting into
          services. Accounts, cards, and loans are the textbook example in
          banking because they genuinely change at different rates and
          carry different risk profiles in a real bank, even though at
          three services this project would have been perfectly fine as a
          monolith. The interesting part isn&rsquo;t the split itself, it&rsquo;s
          whether you can still see what&rsquo;s happening across services once
          you&rsquo;ve made it, which is where most of the actual engineering
          here went.
        </p>
      </section>
      <section>
        <h2 className="article-h2">Architecture</h2>
        <p className="article-p">
          Three Spring Boot services (Accounts, Cards, and Loans) sit
          behind a Spring Cloud Gateway, register with a Eureka discovery
          server, and pull shared configuration from a dedicated Config
          Server. I stayed inside the Spring Cloud ecosystem on purpose:
          the services were already Spring Boot, so Gateway, Eureka, and
          Config Server let me focus on the problems that actually show up
          once you split a system apart (dynamic service discovery instead
          of hardcoded URLs, centralized configuration instead of
          copy-pasted properties files) rather than fighting a second
          framework&rsquo;s conventions on top of learning the pattern. The
          three services together expose 15+ REST endpoints documented
          through OpenAPI/Swagger, so the contract between services (and
          any future consumer) is explicit instead of something you have to
          read the code to find out.
        </p>
      </section>
      <section>
        <h2 className="article-h2">Observability</h2>
        <p className="article-p">
          Once you have three services calling each other, &ldquo;where did
          this request actually go&rdquo; stops being a rhetorical question.
          I instrumented 100% of core service requests with OpenTelemetry
          distributed tracing, feeding Prometheus and Grafana dashboards,
          specifically to answer that for myself instead of guessing from
          logs scattered across services. Metrics and traces answer
          different questions (is something slow right now, versus what
          happened to this one request), so I wanted both, not just one.
          For authentication I used Keycloak instead of writing my own JWT
          flow again. I had already built custom auth from scratch at FinX
          Connect, and the useful lesson here was the opposite one: how a
          real identity provider handles OAuth2/OIDC, token issuance, and
          role management, so I&rsquo;m not reinventing that logic in every
          project I touch. Kafka handles asynchronous messaging between
          services, and the whole stack is packaged for Dockerized local
          deployment and Kubernetes-ready service packaging.
        </p>
      </section>
      <section>
        <h2 className="article-h2">Result</h2>
        <p className="article-p">
          What this project actually proved to me is narrower than
          &ldquo;I can build microservices&rdquo;: it&rsquo;s that I know the
          difference between splitting a system for a real reason and
          splitting it to practice the coordination problems that come
          with it. Every request traceable, every endpoint documented,
          every service independently deployable, and a Keycloak-based
          auth flow that meant I understood identity management from the
          other side after building it myself once already.
        </p>
      </section>
    </CaseStudyLayout>
    </ViewTransition>
  );
}
