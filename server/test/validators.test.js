import test from 'node:test';
import assert from 'node:assert/strict';
import { profileSchema, progressSchema, recommendationSchema, roadmapOutputSchema } from '../src/validators.js';

const profile = { education: 'High school', study_area: 'Science', academic_background: '', interests: ['biology'], skills: ['writing'], goals: ['Explore healthcare'], language: 'English', budget_range: 'Free resources preferred' };

test('accepts a complete student profile', () => {
  assert.equal(profileSchema.safeParse(profile).success, true);
});

test('rejects missing profile fields and out-of-range lists', () => {
  assert.equal(profileSchema.safeParse({ ...profile, education: 'x' }).success, false);
  assert.equal(profileSchema.safeParse({ ...profile, interests: [] }).success, false);
  assert.equal(profileSchema.safeParse({ ...profile, skills: Array.from({ length: 13 }, (_, i) => `skill ${i}`) }).success, false);
});

test('only accepts supported student-reported progress states', () => {
  for (const status of ['not_started', 'in_progress', 'completed']) assert.equal(progressSchema.safeParse({ status }).success, true);
  assert.equal(progressSchema.safeParse({ status: 'mastered' }).success, false);
});

test('rejects malformed or excessive recommendation structures', () => {
  const career = { title: 'Health educator', explanation: 'This connects to your science study and interest in biology.', skillsToBuild: ['communication'], firstSteps: ['Look into introductory public health topics.'] };
  assert.equal(recommendationSchema.safeParse({ advisoryNote: 'Use this as a starting point.', careers: [career] }).success, true);
  assert.equal(recommendationSchema.safeParse({ advisoryNote: 'ok', careers: [] }).success, false);
});

test('roadmaps have three or four structured stages', () => {
  const stage = { name: 'Explore', topics: ['Foundations'], activities: ['Read an introduction'], project: null, advice: 'Go at your own pace.' };
  assert.equal(roadmapOutputSchema.safeParse({ stages: [stage, stage, stage] }).success, true);
  assert.equal(roadmapOutputSchema.safeParse({ stages: [stage, stage] }).success, false);
});
