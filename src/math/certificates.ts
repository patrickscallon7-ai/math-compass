import { getUnitLessons, MATH_UNITS } from './curriculum';
import {
  calculateStreakDays,
  countOrganizedSkills,
  ORGANIZER_CERT_TARGET,
  type MathCompassExtras,
} from './extras';
import type { MathCompassState } from './types';
import { isLessonCompleted } from './utils';

export type CertificateCategory = 'feature' | 'unit' | 'milestone';

export interface CertificateItem {
  id: string;
  category: CertificateCategory;
  title: string;
  shortLabel: string;
  subtitle: string;
  requirement: string;
  unlocked: boolean;
  progressText: string;
  issuedAt: string | null;
  detailLine: string;
  ctaHref: string;
  ctaLabel: string;
}

export function buildCertificateCode(id: string, issuedAt: string | null): string {
  const datePart = (issuedAt ? issuedAt.slice(0, 10) : new Date().toISOString().slice(0, 10)).replace(
    /-/g,
    ''
  );
  const slug = id.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return `MC-${slug}-${datePart}`;
}

export function formatCertificateDate(iso: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getCertificates(
  state: MathCompassState,
  extras: MathCompassExtras
): CertificateItem[] {
  const warmupCount = extras.warmup.totalCompleted;
  const streak = calculateStreakDays(extras.warmup.completedDates);
  const latestSprint = extras.sprints[0] || null;
  const bestSprint = extras.sprints.reduce<(typeof extras.sprints)[number] | null>(
    (best, curr) => {
      if (!best) return curr;
      const bestPct = best.total > 0 ? best.correct / best.total : 0;
      const currPct = curr.total > 0 ? curr.correct / curr.total : 0;
      return currPct >= bestPct ? curr : best;
    },
    null
  );
  const organizedCount = countOrganizedSkills(extras);
  const checkupResults = state.diagnostic?.results || [];
  const checkupDone = checkupResults.length > 0;
  const checkupRight = checkupResults.filter((r) => r.ok).length;

  const featureCerts: CertificateItem[] = [
    {
      id: 'warmup',
      category: 'feature',
      title: 'Daily Warm-Up Consistency',
      shortLabel: 'Daily Warm-Up',
      subtitle: 'Completed a 5-question calm daily math warm-up session.',
      requirement: 'Finish at least 1 Daily Warm-Up (5 questions).',
      unlocked: warmupCount > 0,
      progressText:
        warmupCount > 0
          ? `${warmupCount} completed · ${streak}-day streak`
          : '0 / 1 warm-up completed',
      issuedAt: extras.warmup.lastCompletedAt,
      detailLine:
        warmupCount > 0
          ? `Best warm-up: ${extras.warmup.bestScore}/5 · ${warmupCount} total session${warmupCount === 1 ? '' : 's'}`
          : '',
      ctaHref: '#warmup',
      ctaLabel: 'Start warm-up',
    },
    {
      id: 'sprint',
      category: 'feature',
      title: 'Practice Sprint Finisher',
      shortLabel: 'Practice Sprint',
      subtitle: 'Completed a focused 10-question mixed accuracy sprint.',
      requirement: 'Finish 1 Practice Sprint (10 questions).',
      unlocked: extras.sprints.length > 0,
      progressText:
        extras.sprints.length > 0
          ? `${extras.sprints.length} sprint${extras.sprints.length === 1 ? '' : 's'} finished`
          : '0 / 1 sprint completed',
      issuedAt: latestSprint?.completedAt || null,
      detailLine: bestSprint
        ? `Best sprint score: ${bestSprint.correct}/${bestSprint.total}`
        : '',
      ctaHref: '#sprint',
      ctaLabel: 'Start sprint',
    },
    {
      id: 'organizer',
      category: 'feature',
      title: 'Study Organizer Award',
      shortLabel: 'Bookmarks & Notes',
      subtitle: 'Built a personal math study list using bookmarks and lesson notes.',
      requirement: `Bookmark or write notes for ${ORGANIZER_CERT_TARGET} skills.`,
      unlocked: organizedCount >= ORGANIZER_CERT_TARGET,
      progressText: `${Math.min(organizedCount, ORGANIZER_CERT_TARGET)} / ${ORGANIZER_CERT_TARGET} skills organized`,
      issuedAt: organizedCount >= ORGANIZER_CERT_TARGET ? new Date().toISOString() : null,
      detailLine: `${extras.bookmarks.length} bookmarked · ${Object.keys(extras.notes).length} noted skills`,
      ctaHref: '#learn',
      ctaLabel: 'Organize lessons',
    },
    {
      id: 'checkup',
      category: 'feature',
      title: 'Math Checkup Completed',
      shortLabel: 'Math Checkup',
      subtitle: 'Completed the 15-question placement checkup to map starting strengths.',
      requirement: 'Finish the 15-question Math Checkup.',
      unlocked: checkupDone,
      progressText: checkupDone ? `Completed (${checkupRight}/${checkupResults.length})` : 'Not completed yet',
      issuedAt: state.diagnostic?.time || null,
      detailLine: checkupDone ? `Checkup score: ${checkupRight}/${checkupResults.length}` : '',
      ctaHref: '#check',
      ctaLabel: 'Take checkup',
    },
  ];

  const unitCerts: CertificateItem[] = MATH_UNITS.map((unitName, idx) => {
    const unitLessons = getUnitLessons(idx);
    const doneLessons = unitLessons.filter((l) => isLessonCompleted(state, l.id)).length;
    const rec = state.course[`unit-${idx}`];
    const testMastered = Boolean(rec && rec.best >= 16);
    const lessonsMastered = doneLessons === unitLessons.length;
    const unlocked = testMastered || lessonsMastered;

    return {
      id: `unit-${idx + 1}`,
      category: 'unit',
      title: `Unit ${idx + 1}: ${unitName}`,
      shortLabel: `Unit ${idx + 1}`,
      subtitle: `Completed all 5 skills or achieved mastery on the Unit ${idx + 1} test.`,
      requirement: `Finish all 5 lessons or score 16/20+ on Unit ${idx + 1}.`,
      unlocked,
      progressText: testMastered
        ? `Test mastered (${rec.best}/20)`
        : `${doneLessons} / ${unitLessons.length} lessons done`,
      issuedAt: unlocked ? new Date().toISOString() : null,
      detailLine: rec
        ? `Best unit test: ${rec.best}/20 · ${doneLessons}/${unitLessons.length} lessons`
        : `${doneLessons}/${unitLessons.length} lessons finished`,
      ctaHref: `#unit-${idx}`,
      ctaLabel: `Open Unit ${idx + 1}`,
    };
  });

  const unlockedUnits = unitCerts.filter((c) => c.unlocked).length;
  const fullCurriculumCert: CertificateItem = {
    id: 'graduate',
    category: 'milestone',
    title: 'Math Compass Full Curriculum',
    shortLabel: 'Full Curriculum',
    subtitle: 'Earned mastery across all 10 math areas from arithmetic to calculus.',
    requirement: `Unlock all ${MATH_UNITS.length} Unit Mastery certificates.`,
    unlocked: unlockedUnits === MATH_UNITS.length,
    progressText: `${unlockedUnits} / ${MATH_UNITS.length} units certified`,
    issuedAt: unlockedUnits === MATH_UNITS.length ? new Date().toISOString() : null,
    detailLine: `${unlockedUnits} of ${MATH_UNITS.length} units certified`,
    ctaHref: '#units',
    ctaLabel: 'View all units',
  };

  return [...featureCerts, ...unitCerts, fullCurriculumCert];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function downloadCertificatePng(cert: CertificateItem, recipientName: string): boolean {
  if (typeof document === 'undefined') return false;
  const width = 1600;
  const height = 1100;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const displayName = recipientName.trim() || 'Dedicated Learner';
  const issueDate = formatCertificateDate(cert.issuedAt);
  const verifyCode = buildCertificateCode(cert.id, cert.issuedAt);

  // Drafting paper background
  ctx.fillStyle = '#f4f6fa';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer certificate sheet
  drawRoundedRect(ctx, 72, 68, width - 144, height - 136, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1d4ed8';
  ctx.stroke();

  // Inner hairline frame
  drawRoundedRect(ctx, 98, 94, width - 196, height - 188, 18);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  // Corner brass/teal ticks
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 4;
  const corners: Array<[number, number, number, number]> = [
    [122, 118, 1, 1],
    [width - 122, 118, -1, 1],
    [122, height - 118, 1, -1],
    [width - 122, height - 118, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 34, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 34);
    ctx.stroke();
  }

  // Brand emblem
  drawRoundedRect(ctx, width / 2 - 148, 152, 48, 48, 10);
  ctx.fillStyle = '#1d4ed8';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('∠', width / 2 - 124, 177);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Math Compass', width / 2 - 84, 177);

  // Eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 22px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('CERTIFICATE OF COMPLETION', width / 2, 266);

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '26px system-ui, -apple-system, sans-serif';
  ctx.fillText('This certifies that', width / 2, 342);

  // Recipient Name
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText(displayName, width / 2, 438, width - 320);

  // Underline under name
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 360, 486);
  ctx.lineTo(width / 2 + 360, 486);
  ctx.stroke();

  // Award statement
  ctx.fillStyle = '#475569';
  ctx.font = '26px system-ui, -apple-system, sans-serif';
  ctx.fillText('has successfully completed', width / 2, 548);

  // Certificate Title
  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 50px Georgia, serif';
  ctx.fillText(cert.title, width / 2, 622, width - 300);

  // Description & detail line
  ctx.fillStyle = '#475569';
  ctx.font = '24px system-ui, -apple-system, sans-serif';
  ctx.fillText(cert.subtitle, width / 2, 686, width - 340);
  if (cert.detailLine) {
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 21px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(cert.detailLine, width / 2, 738);
  }

  // Seal badge
  ctx.beginPath();
  ctx.arc(width / 2, 868, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#e6eef9';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1d4ed8';
  ctx.stroke();
  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('✓', width / 2, 860);
  ctx.font = 'bold 12px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('VERIFIED', width / 2, 892);

  // Left signature (Date)
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(210, 888);
  ctx.lineTo(570, 888);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(issueDate, 390, 860);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('DATE AWARDED', 390, 918);

  // Right signature (Creator)
  ctx.beginPath();
  ctx.moveTo(width - 570, 888);
  ctx.lineTo(width - 210, 888);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'italic bold 32px Georgia, serif';
  ctx.fillText('Patrick Scallon', width - 390, 858);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('CREATOR, MATH COMPASS', width - 390, 918);

  // Footer verification code
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(`Certificate ID: ${verifyCode}`, width / 2, 976);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `math-compass-${cert.id}-certificate.png`;
  link.click();
  return true;
}
