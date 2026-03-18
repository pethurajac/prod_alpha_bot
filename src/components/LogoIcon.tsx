import svgPaths from "../imports/svg-sphhzwpq96";

interface LogoIconProps {
  className?: string;
  width?: number;
  height?: number;
}

export function LogoIcon({ className = "", width = 40, height = 40 }: LogoIconProps) {
  return (
    <div 
      className={className}
      style={{ 
        width: `${width}px`, 
        height: `${height}px`,
      }}
    >
      <svg className="block size-full" fill="none" preserveAspectRatio="xMidYMid meet" viewBox="0 0 49 45">
        <g>
          <path d={svgPaths.p243b1c80} fill="url(#paint0_linear_icon)" />
          <g>
            <path d={svgPaths.p35ab0600} fill="url(#paint1_linear_icon)" />
            <path d={svgPaths.pc9a06f0} fill="url(#paint2_linear_icon)" />
          </g>
        </g>
        <defs>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_icon" x1="39.6762" x2="39.5585" y1="22.3693" y2="44.9742">
            <stop stopColor="#3FEDDA" />
            <stop offset="0.139423" stopColor="#11DBF3" />
            <stop offset="0.487737" stopColor="#3E6BEA" />
            <stop offset="1" stopColor="#3E6BEA" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint1_linear_icon" x1="18.3664" x2="5.41574" y1="4.39488e-07" y2="30.6107">
            <stop stopColor="#38F7D5" />
            <stop offset="1" stopColor="#0BCBFA" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint2_linear_icon" x1="46.1515" x2="-0.94187" y1="20.4856" y2="45.9161">
            <stop stopColor="#04FFEA" />
            <stop offset="0.652859" stopColor="#134ABD" />
            <stop offset="1" stopColor="#336EEC" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
