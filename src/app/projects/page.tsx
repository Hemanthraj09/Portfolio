import type { Metadata } from "next";
import ProjectsClient from "./ProjectsClient";

export const metadata: Metadata = {
  title: "Projects | Hemanth Raj",
  description:
    "Explore Hemanth Raj's software engineering, machine learning, RAG, Android, and embedded IoT projects.",
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}
