import { describe, it, expect } from 'vitest';
import { generateAIResponse, normalizeQuery } from '@/components/bot/botKnowledge';
import { ALLOWED_ACTION_IDS } from '@/lib/botActions';
import profileJson from '../../data/profile.json';
import { ProfileSchema } from '@/lib/schemas';

const profile = ProfileSchema.parse(profileJson);

describe('botKnowledge intent engine', () => {
  it('normalizes Arabic diacritics, alef, taa marbuta, and yaa variants', () => {
    expect(normalizeQuery('إِديوهِبْ — شَهَادَةُ الْأَزْهَر؟')).toBe('اديوهب — شهاده الازهر');
  });

  it('routes Arabic certificate queries to certifications, never Coach Space', () => {
    const res = generateAIResponse('ما هي شهادة هديل في جامعة الأزهر؟', true, profile);
    expect(res.actionIds).toContain('navigate_certificates');
    expect(res.actionIds).not.toContain('open_coachspace');
  });

  it('routes TO-Do Task Manager queries accurately', () => {
    const res = generateAIResponse('Tell me about the TO-Do app', false, profile);
    expect(res.actionIds).toContain('open_todo');
  });

  it('routes services, process, and why-me queries to their sections', () => {
    expect(generateAIResponse('ماذا تقدم هديل من خدمات؟', true, profile).actionIds).toContain(
      'navigate_services'
    );
    expect(generateAIResponse('كيف يبدأ العمل وخطوات التنفيذ؟', true, profile).actionIds).toContain(
      'navigate_process'
    );
    expect(generateAIResponse('Why work with Hadeel?', false, profile).actionIds).toContain(
      'navigate_why_me'
    );
  });

  it('supports language-switch tool actions', () => {
    expect(generateAIResponse('switch to english', true, profile).actionIds).toContain(
      'switch_lang_en'
    );
    expect(generateAIResponse('حول للعربي', false, profile).actionIds).toContain('switch_lang_ar');
  });

  it('handles greetings and thanks warmly without fallback dead-ends', () => {
    const hi = generateAIResponse('مرحباً', true, profile);
    expect(hi.text).toContain('أهلاً');
    expect(hi.followUps.length).toBeGreaterThan(0);

    const thanks = generateAIResponse('Thank you!', false, profile);
    expect(thanks.actionIds).toContain('navigate_contact');
  });

  it('routes planning queries to the Interactive Project Scoper with trace steps', () => {
    const plan = generateAIResponse('أريد تخطيط مشروع جديد', true, profile);
    expect(plan.actionIds).toContain('open_scoper');
    expect(plan.traceSteps.length).toBeGreaterThanOrEqual(2);
  });

  it('understands Levantine dialect, elongated greetings, and pricing queries', () => {
    const greet = generateAIResponse('مررررحبا كيفك؟', true, profile);
    expect(greet.text).toContain('أهلاً');

    const proj = generateAIResponse('شو مشاريعك؟', true, profile);
    expect(proj.actionIds).toContain('navigate_projects');

    const price = generateAIResponse('قديش سعر الموقع وكم ياخذ وقت؟', true, profile);
    expect(price.actionIds).toContain('open_scoper');
    expect(price.text).toContain('2 إلى 4 أسابيع');
  });

  it('answers pasted job requirements with verified matches AND honest gaps', () => {
    const fit = generateAIResponse(
      'We need React, Next.js, TypeScript, Laravel, PostgreSQL, Docker, and GraphQL',
      false,
      profile
    );
    expect(fit.text).toContain('Next.js');
    expect(fit.text).toContain('Docker');
    expect(fit.text).toContain('GraphQL');
    expect(fit.text).toContain('Honest Gaps');
  });

  it('returns only strictly allow-listed action IDs even on fallback', () => {
    const fallback = generateAIResponse('xyz123 unrelated question', false, profile);
    expect(fallback.actionIds.length).toBeGreaterThan(0);
    for (const id of fallback.actionIds) {
      expect(ALLOWED_ACTION_IDS).toContain(id);
    }
  });
});
