import React, { useMemo } from 'react';
import { generateQRMatrix } from '../../utils/qrEncoder';

interface RealQRCodeProps {
  value: string;
  size?: number;
  label?: string;
  darkColor?: string;
  lightColor?: string;
  className?: string;
}

export const RealQRCode: React.FC<RealQRCodeProps> = ({
  value,
  size = 112,
  label,
  darkColor = '#0f172a',
  lightColor = '#ffffff',
  className = '',
}) => {
  const matrix = useMemo(() => generateQRMatrix(value || 'https://busa-gonofa-oromia-4cr4.vercel.app'), [value]);
  const cells = matrix.length;
  const quiet = 2;
  const viewSize = cells + quiet * 2;

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div
        className="rounded-xl p-1.5 bg-white border border-slate-200 shadow-sm"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          width="100%"
          height="100%"
          shapeRendering="crispEdges"
          role="img"
          aria-label={label || `QR Code for ${value}`}
        >
          <rect width={viewSize} height={viewSize} fill={lightColor} />
          {matrix.map((row, r) =>
            row.map((dark, c) =>
              dark ? (
                <rect
                  key={`${r}-${c}`}
                  x={c + quiet}
                  y={r + quiet}
                  width={1}
                  height={1}
                  fill={darkColor}
                />
              ) : null
            )
          )}
        </svg>
      </div>
      {label && <span className="text-[10px] font-bold text-slate-500 mt-1 text-center">{label}</span>}
    </div>
  );
};

export default RealQRCode;
