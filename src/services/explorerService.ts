import { endpoints } from "@/config/api";
import { demoExplorerTopics } from "@/data/platform";
import { demoResolve } from "@/lib/async";
import type { ExplorerTopic } from "@/types";

/** STAGE 2 → GET endpoints.explorer.topics */
export async function listTopics(): Promise<ExplorerTopic[]> {
  void endpoints.explorer.topics;
  return demoResolve(demoExplorerTopics, 160);
}

export function topicById(id: string): ExplorerTopic | undefined {
  return demoExplorerTopics.find((topic) => topic.id === id);
}
