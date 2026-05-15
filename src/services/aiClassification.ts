import type { AiClassificationResult } from "@/types/domain";

export async function classifyObjectImage(_file: File): Promise<AiClassificationResult> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    suggestedName: "Taladro inalambrico",
    suggestedCategory: "Herramientas electricas",
    suggestedLocation: "Estante A",
    tags: ["taladro", "herramienta", "bateria", "perforacion"],
    confidence: 0.87,
    explanation: "Parece una herramienta electrica y conviene guardarla junto a objetos similares."
  };
}
