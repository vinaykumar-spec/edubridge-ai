import { z } from 'zod';

const list = (max, entryMax, min = 0) => z.array(z.string().trim().min(1).max(entryMax)).min(min).max(max);
export const profileSchema = z.object({
  education: z.string().trim().min(2).max(100),
  study_area: z.string().trim().min(2).max(120),
  academic_background: z.string().trim().max(1200).optional().default(''),
  interests: list(8, 60, 1),
  skills: list(12, 60),
  goals: list(5, 120, 1),
  language: z.string().trim().min(2).max(60),
  budget_range: z.string().trim().min(1).max(60),
});
export const roadmapRequestSchema = z.object({ reportId: z.string().uuid(), career: z.object({ title: z.string().trim().min(2).max(120) }) });
export const progressSchema = z.object({ status: z.enum(['not_started', 'in_progress', 'completed']) });
export const recommendationSchema = z.object({
  advisoryNote: z.string().min(5).max(500),
  careers: z.array(z.object({ title: z.string().min(2).max(120), explanation: z.string().min(10).max(1200), skillsToBuild: list(12, 80, 1), firstSteps: list(6, 300, 1) })).min(1).max(3),
});
export const roadmapOutputSchema = z.object({ stages: z.array(z.object({ name: z.string().min(2).max(100), topics: list(10, 160, 1), activities: list(8, 300, 1), project: z.string().max(500).nullable(), advice: z.string().max(500) })).min(3).max(4) });
