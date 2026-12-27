import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Eng. Hadeel Emad Baroud — Computer Systems Engineer & Front-End Developer';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  const logoBuffer = fs.readFileSync(
    path.join(process.cwd(), 'public', 'brand', 'hb-logo-cream.png')
  );
  const logoSrc = `data:image/png;base64,${logoBuffer.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          backgroundColor: '#F7EEE6',
          padding: '48px 56px',
          fontFamily: 'Georgia, serif',
          color: '#231829',
        }}
      >
        {/* Left Editorial Column */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            flex: 1,
            paddingRight: '48px',
          }}
        >
          {/* Eyebrow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#B7CE76">
              <path d="M12 1.5C12.9 7.6 16.4 11.1 22.5 12C16.4 12.9 12.9 16.4 12 22.5C11.1 16.4 7.6 12.9 1.5 12C7.6 11.1 11.1 7.6 12 1.5Z" />
            </svg>
            <div
              style={{
                fontFamily: 'sans-serif',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: '#5F3C5E',
              }}
            >
              HADEEL BAROUD
            </div>
          </div>

          {/* Headline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '76px',
                fontWeight: 700,
                lineHeight: 0.98,
                letterSpacing: '-0.025em',
                color: '#231829',
              }}
            >
              Front-end
            </div>
            <div
              style={{
                fontSize: '76px',
                fontStyle: 'italic',
                fontWeight: 500,
                lineHeight: 1.04,
                letterSpacing: '-0.02em',
                color: '#7A5179',
              }}
            >
              developer.
            </div>
            <div
              style={{
                fontFamily: 'sans-serif',
                fontSize: '21px',
                fontWeight: 400,
                color: '#5A4B5D',
                marginTop: '14px',
                lineHeight: 1.45,
                maxWidth: '520px',
              }}
            >
              Computer Systems Engineer crafting resilient, bilingual web systems with Next.js 16, React 19 & AI.
            </div>
          </div>

          {/* Lime Accent Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'sans-serif' }}>
            <div
              style={{
                backgroundColor: '#B7CE76',
                color: '#231829',
                fontSize: '15px',
                fontWeight: 700,
                padding: '10px 22px',
                borderRadius: '12px',
              }}
            >
              Al-Azhar University
            </div>
            <div
              style={{
                backgroundColor: '#FFFCF9',
                border: '1px solid #E1D3C7',
                color: '#46394A',
                fontSize: '15px',
                fontWeight: 600,
                padding: '10px 18px',
                borderRadius: '12px',
              }}
            >
              Next.js 16 · React 19 · AI
            </div>
          </div>
        </div>

        {/* Right Asymmetric Dusty Plum Signature Panel */}
        <div
          style={{
            width: '410px',
            backgroundColor: '#7A5179',
            borderTopLeftRadius: '120px',
            borderTopRightRadius: '28px',
            borderBottomRightRadius: '28px',
            borderBottomLeftRadius: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '38px 34px',
            color: '#F7EEE6',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'sans-serif',
              fontSize: '12px',
              letterSpacing: '0.16em',
              paddingLeft: '44px',
              opacity: 0.9,
            }}
          >
            <span>PORTFOLIO</span>
            <span>2026</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '269px',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              width={300}
              height={269}
              alt="HB — Hadeel Baroud"
              style={{ width: 300, height: 269, objectFit: 'contain' }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'sans-serif',
              fontSize: '13px',
              opacity: 0.85,
            }}
          >
            <span>11+ Credentials</span>
            <span>Bilingual AR / EN</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
