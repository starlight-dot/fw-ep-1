import { z } from "zod";

export const mainSchema = z.object({
  scenes: z
    .array(
      z.object({
        id: z.number(),
        type: z.string(),
        title: z.string(),
        subtitle: z.string().optional(),
        narration: z.string(),
        keywords: z.array(z.string()),
        visual: z.string(),
        visualData: z.any().optional(),
        transition: z.string(),
        backgroundColor: z.string().describe("장면 배경색"),
        accentColor: z.string().describe("장면 강조색"),
        audioDuration: z.number().optional().describe("음성 길이(초)"),
      })
    )
    .describe("장면 목록"),
});

export type MainSchema = z.infer<typeof mainSchema>;
