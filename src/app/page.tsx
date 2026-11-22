import SiteHero from "@/components/site-hero";
import Projects from "@/components/projects";
import Experiences from "@/components/experiences";
import Skills from "@/components/skills";
import Writing from "@/components/writing";
import About from "@/components/about";
import Contact from "@/components/contact";

export default function Home() {
  return (
    <>
      <SiteHero />
      <Projects />
      <Experiences />
      <Skills />
      <Writing limit={2} />
      <About />
      <Contact />
    </>
  );
}
