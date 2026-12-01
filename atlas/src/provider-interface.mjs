/** Disabled provider contract. This module contains no SDK, credential access or network client. */
import { z } from "zod";
import { DomainError } from "./domain.mjs";
import { validateAnalystProposal } from "./analysts.mjs";

const providerSchema = z.enum(["openai", "anthropic"]);
export const providerRequestSchema = z.strictObject({
  role: z.enum(["credit", "document", "risk"]),
  operation: z.enum([
    "structured-extraction",
    "evidence-reasoning",
    "tool-proposal",
  ]),
  model: z.string().min(1).max(120),
  modelVersion: z.string().min(1).max(120),
  timeoutMs: z.number().int().min(100).max(60000),
  maxRetries: z.number().int().min(0).max(2),
  maxOutputTokens: z.number().int().min(1).max(16000),
  allowedTools: z
    .array(z.enum(["read-authorized-evidence", "propose-financial-fact"]))
    .max(2),
});
export const PROVIDER_STATUS = Object.freeze({
  format: "atlas.provider-status/1",
  connected: false,
  externalRequests: 0,
  providers: Object.freeze(
    ["openai", "anthropic"].map((id) =>
      Object.freeze({
        id,
        implemented: false,
        configured: false,
        enabled: false,
      }),
    ),
  ),
});

export function createDisabledProviderAdapter(provider) {
  providerSchema.parse(provider);
  return Object.freeze({
    provider,
    format: "atlas.provider-adapter/1",
    enabled: false,
    async execute(request) {
      providerRequestSchema.parse(request);
      throw new DomainError(
        "provider_unavailable",
        "This model provider is not implemented, configured or authorized; no external request was made.",
        [{ provider, retryable: false, externalRequests: 0 }],
      );
    },
  });
}

/** Proposal validation is a local boundary and never means a model executed or a claim was accepted. */
export function validateProviderProposal(snapshot, proposal) {
  return validateAnalystProposal(snapshot, proposal);
}
