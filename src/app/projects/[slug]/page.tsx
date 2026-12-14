import { notFound } from "next/navigation";
import { Desktop } from "@/components/os/Desktop";
import { getProject, projects } from "@/content/projects";
import { projectMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return projectMetadata(slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getProject(slug)) notFound();
  return <Desktop seed={{ app: "projects", props: { location: { kind: "project", slug } } }} />;
}
