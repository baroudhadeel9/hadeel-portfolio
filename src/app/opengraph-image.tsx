import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'Eng. Hadeel Emad Baroud — Computer Systems Engineer & Full-Stack Developer';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public', 'og-logo.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#F4ECDC',
          backgroundImage:
            'radial-gradient(circle at 85% 15%, rgba(180, 95, 60, 0.20) 0%, transparent 50%), radial-gradient(circle at 15% 85%, rgba(217, 159, 128, 0.25) 0%, transparent 45%)',
          padding: '70px 80px',
          fontFamily: 'sans-serif',
          color: '#241C13',
        }}
      >
        {/* Top Header Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <img src={logoSrc} width={56} height={56} alt="" style={{ borderRadius: '14px' }} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 252, 244, 0.8)',
              border: '1px solid #E0D3B8',
              fontSize: '14px',
              fontWeight: 600,
              color: '#574B3A',
            }}
          >
            <span>Computer Systems Engineering · Al-Azhar University</span>
          </div>
        </div>

        {/* Center Main Title */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              fontSize: '56px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              background: 'linear-gradient(180deg, #241C13 0%, #4A3524 100%)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Eng. Hadeel Emad Baroud
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#B45F3C',
              letterSpacing: '0.01em',
            }}
          >
            Computer Systems Engineer & Full-Stack Architect
          </div>
          <div
            style={{
              fontSize: '20px',
              fontWeight: 500,
              color: '#6F614D',
              maxWidth: '850px',
              lineHeight: 1.4,
            }}
          >
            Engineering scalable web architectures (Next.js 16, React 19, Laravel 11) & AI agent integrations.
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          {['Next.js 16 App Router', 'React 19', 'Laravel 11', 'AI Agents', 'Full-Stack EdTech'].map(
            (tech, i) => (
              <div
                key={i}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 252, 244, 0.8)',
                  border: '1px solid #E0D3B8',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#574B3A',
                }}
              >
                {tech}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
