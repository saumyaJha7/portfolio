import { notFound } from "next/navigation";
import Desktop from "@/desktop/desktop";
import { featuredProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => featuredProjects.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

async function getProject({ params }: Props) {
  const { slug } = await params;
  return featuredProjects.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await getProject(props);
  return pageMetadata(p.title, p.description, "/projects/" + p.slug);
}

export default async function ProjectPage(props: Props) {
  const project = await getProject(props);
  return <Desktop initial={project.slug} />;
}
