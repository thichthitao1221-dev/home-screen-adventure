/* oxlint-disable unicorn/no-abusive-eslint-disable */
/* oxlint-disable */
/* eslint-disable */
export type { GeneratedModelsBySurface } from "@lovable.dev/ai-gateway";

/* Adapted from Google Cloud documentation, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Gateway uses a prefixed model ID and inline media only. */
declare namespace ModelContract_bfbb8972fd934fcd {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Answer: {
            confidence: number;
            noul: number;
            type: "noul";
        } | {
            choice: string;
            confidence: number;
            probabilities: {
                [key: string]: number;
            };
            type: "choice";
        } | {
            confidence: number;
            legend: {
                [key: string]: string;
            };
            probabilities: {
                [key: string]: number;
            };
            score: number;
            type: "score";
        };
        InputBlock: {
            text: string;
            type: "text";
        } | {
            data: string;
            mime_type: string;
            type: "image" | "audio" | "video" | "document";
        };
        Question: {
            criteria?: {
                false_description?: string;
                true_description?: string;
            };
            instructions: string;
            type: "noul";
        } | {
            criteria: {
                [key: string]: string;
            };
            instructions: string;
            type: "choice";
        } | {
            criteria: string[];
            instructions: string;
            type: "score";
        };
        SystemOneRequest: {
            input: string | components["schemas"]["InputBlock"][];
            model: "google/gemini-decision-2";
            questions: {
                [key: string]: components["schemas"]["Question"];
            };
        };
        SystemOneResponse: {
            answers: {
                [key: string]: components["schemas"]["Answer"];
            };
            usage: {
                input_tokens_by_modality?: {
                    modality: string;
                    tokens: number;
                }[];
                total_input_tokens: number;
                total_output_tokens: number;
                total_tokens?: number;
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare module "@lovable.dev/ai-gateway" {
  interface GeneratedModelsBySurface {
    "chat-completions": "google/gemini-2.5-flash-image" | "google/gemini-3-flash-preview" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-lite" | "google/gemini-3.1-pro-preview" | "google/gemini-3.5-flash" | "google/gemini-3.7-flash" | "google/gemini-3.8-flash" | "openai/chat-latest" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.5" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "responses": "openai/chat-latest" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.4-pro" | "openai/gpt-5.5" | "openai/gpt-5.5-pro" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "messages": never;
    "interactions": never;
    "image-generation": "google/gemini-2.5-flash-image" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-lite-image" | "google/gemini-nano-banana-3" | "openai/gpt-image-2";
    "image-edit": "openai/gpt-image-2";
    "embeddings": "google/gemini-embedding-001" | "google/gemini-embedding-2" | "openai/text-embedding-3-large" | "openai/text-embedding-3-small";
    "speech": "google/gemini-2.5-flash-lite-preview-tts" | "google/gemini-2.5-flash-tts" | "google/gemini-2.5-pro-tts" | "google/gemini-3.1-flash-tts-preview" | "openai/gpt-4o-mini-tts";
    "transcription": "google/gemini-3.5-transcribe" | "openai/gpt-4o-mini-transcribe" | "openai/gpt-4o-transcribe";
    "music": never;
    "videos": "google/gemini-omni-1.1-flash" | "google/veo-3.1" | "google/veo-3.1-fast" | "google/veo-3.1-lite";
    "systemone": "google/gemini-decision-2";
    "live": never;
  }
  interface ModelDeprecations {
    "google/gemini-2.5-flash-image": { replacedBy: "google/gemini-3-pro-image" };
    "google/gemini-2.5-flash-lite-preview-tts": { replacedBy: "google/gemini-2.5-flash-tts" };
    "google/gemini-3.1-flash-image": Record<string, never>;
    "google/gemini-3.5-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-3.7-flash": { replacedBy: "google/gemini-3.8-flash" };
    "openai/gpt-4o-mini-transcribe": Record<string, never>;
    "openai/gpt-4o-mini-tts": Record<string, never>;
    "openai/gpt-4o-transcribe": Record<string, never>;
    "openai/gpt-5.2": { replacedBy: "openai/gpt-5.6-sol" };
    "openai/gpt-5.4-nano": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-5.4-pro": { replacedBy: "openai/gpt-5.5-pro" };
  }
  interface ModelRetirements {
    "anthropic/claude-haiku-4-5": { replacedBy: "anthropic/claude-haiku-5-5" };
    "anthropic/claude-haiku-4-5-20251001": { replacedBy: "anthropic/claude-haiku-5-5" };
    "google/gemini-2.5-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-2.5-flash-image-preview": { replacedBy: "google/gemini-2.5-flash-image" };
    "google/gemini-2.5-flash-lite": { replacedBy: "google/gemini-3.1-flash-lite" };
    "google/gemini-2.5-pro": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-3-pro-image-preview": { replacedBy: "google/gemini-3-pro-image" };
    "google/gemini-3-pro-preview": { replacedBy: "google/gemini-3.1-pro-preview" };
    "google/gemini-3.1-flash-image-preview": { replacedBy: "google/gemini-3.1-flash-image" };
    "google/gemini-3.1-flash-lite-preview": { replacedBy: "google/gemini-3.1-flash-lite" };
    "google/gemini-3.6-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-embedding-2-preview": { replacedBy: "google/gemini-embedding-2" };
    "openai/gpt-5": { replacedBy: "openai/gpt-6-sol" };
    "openai/gpt-5-mini": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-5-nano": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-image-1-mini": { replacedBy: "openai/gpt-image-2.5-flare" };
  }
  interface SystemOneFieldsByModel {
    "google/gemini-decision-2": ModelContract_bfbb8972fd934fcd.components["schemas"]["SystemOneRequest"];
  }
  interface SystemOneResponseByModel {
    "google/gemini-decision-2": ModelContract_bfbb8972fd934fcd.components["schemas"]["SystemOneResponse"];
  }
}
