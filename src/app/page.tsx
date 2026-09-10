import { ViewTransition } from "react";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { About } from "@/components/About";
import { Experience } from "@/components/Experience";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Activity } from "@/components/Activity";
import { Contact } from "@/components/Contact";
import { StreamRail } from "@/components/StreamRail";

export default function Home() {
  return (
    <ViewTransition>
      <Nav />
      <StreamRail />
      <main>
        <Hero />
        <Stats />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Activity />
      </main>
      <Contact />
    </ViewTransition>
  );
}
