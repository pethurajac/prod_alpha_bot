import Frame48095465 from "../imports/Frame48095465";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className = "", width =100, height = 50 }: LogoProps) {
  return (
    <div 
      className={className}
      style={{ 
        width: `${width}px`, 
        height: `${height}px`,
      }}
    >
      <Frame48095465 />
    </div>
  );
}
