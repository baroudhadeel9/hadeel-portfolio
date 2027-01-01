import { matchJobRequirementsAgainstPortfolio } from '@/core/ai/job-matcher';

/**
 * Formats a structured bilingual job-fit evaluation report with verified matches
 * and honest skill gaps derived strictly from portfolio records.
 */
export function formatJobFitReply(rawQuery: string, isAr: boolean): string {
  const report = matchJobRequirementsAgainstPortfolio(rawQuery);
  if (report.matched.length === 0 && report.gaps.length === 0) {
    return isAr
      ? `يسعدني تقييم ملاءمة **م. هديل** لأي وظيفة! الصق المهارات المطلوبة (مثل: React، Next.js، TypeScript، Laravel، PostgreSQL، Docker...) وسأعطيك مقارنة دقيقة مع **الفجوات بصراحة**.`
      : `Happy to evaluate **Eng. Hadeel’s** fit for any role! Paste the required skills (e.g., React, Next.js, TypeScript, Laravel, PostgreSQL, Docker...) and I’ll return verified matches plus **honest gaps**.`;
  }

  const matchedLines = report.matched
    .slice(0, 6)
    .map(m => `• **${m.requirement}** — ${m.evidence}`)
    .join('\n');
  const gapLines = report.gaps
    .slice(0, 5)
    .map(g => `• ${g}`)
    .join('\n');

  if (isAr) {
    return `**تحليل ملاءمة الوظيفة (نسبة التوافق: ${report.coveragePercent ?? 0}%):**

${matchedLines ? `**توافق موثّق:**\n${matchedLines}` : '**توافق موثّق:** لا توجد تقنيات مطابقة في النص المرسل.'}

${gapLines ? `**فجوات بصراحة (غير مدرجة حالياً):**\n${gapLines}` : '**الفجوات:** لا توجد فجوات ظاهرة ضمن المتطلبات المكتشفة!'}

${report.supportingProjects.length > 0 ? `**مشاريع داعمة:** ${report.supportingProjects.map(p => p.title).join('، ')}` : ''}`.trim();
  }

  return `**Role Fit Breakdown (Coverage: ${report.coveragePercent ?? 0}%):**

${matchedLines ? `**Verified Matches:**\n${matchedLines}` : '**Verified Matches:** None detected from the pasted text.'}

${gapLines ? `**Honest Gaps (not currently verified):**\n${gapLines}` : '**Honest Gaps:** None detected among matched requirements.'}

${report.supportingProjects.length > 0 ? `**Supporting Projects:** ${report.supportingProjects.map(p => p.title).join(', ')}` : ''}`.trim();
}
