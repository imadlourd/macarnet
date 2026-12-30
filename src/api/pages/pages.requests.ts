import { publicApi } from "@/api/lib/client";

export interface PageRequest {
  headers: Record<string, string>;
  timeoutMs: number;
}

const asText = (body: unknown): string => (typeof body === "string" ? body : "");

// why: a web page is not JSON and a refusal is an answer, so the body comes back as text and nothing is retried.
export const fetchPageHtml = (url: string, { headers, timeoutMs }: PageRequest) =>
  publicApi.get(url, { headers, timeoutMs, retries: 0, parse: asText });
