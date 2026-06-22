import { cn } from '@/lib/utils';

interface WatermarkProps {
  className?: string;
}

export function Watermark({ className }: WatermarkProps) {
  return (
    <div className={cn("absolute inset-0 pointer-events-none opacity-[0.02] md:opacity-[0.04] select-none flex items-center justify-center overflow-hidden z-0", className)}>
      <svg viewBox="0 0 500 400" className="w-[600px] h-[480px] sm:w-[800px] sm:h-[640px] md:w-[1000px] md:h-[800px] lg:w-[1200px] lg:h-[960px] transform select-none" xmlns="http://www.w3.org/2000/svg">
        {/* Back Roof (lime green) */}
        <path d="M 235 115 L 320 65 L 450 140 L 450 155 L 320 81 L 235 130 Z" fill="#99E30A" />
        
        {/* Front Roof (dark forest green) */}
        <path d="M 70 190 L 240 90 L 360 160 L 360 175 L 240 105 L 90 192 Z" fill="#0B5D3A" />
        <path d="M 160 190 L 240 144 L 240 162 L 180 196 Z" fill="#0B5D3A" />
        
        {/* "NPML" Text */}
        <text x="250" y="270" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="95" fill="#0B5D3A" textAnchor="middle" letterSpacing="2">NPML</text>
        
        {/* Motto Text */}
        <text x="250" y="325" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="15" textAnchor="middle">
          <tspan fill="#E52320">Motto:</tspan> <tspan fill="#333333">Efficient Management of Properties</tspan>
        </text>
      </svg>
    </div>
  );
}
