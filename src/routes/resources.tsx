import { createFileRoute } from "@tanstack/react-router";
import { portfolioSectionOptions } from "@/lib/portfolio-routes";

export const Route = createFileRoute("/resources")(portfolioSectionOptions("resources"));