interface JacohLogoProps {
  className?: string;
  size?: number;
  textColor?: string;
  showSubtitle?: boolean;
}

export function JacohTulipIcon({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <img
      src="/strand-icon.png"
      alt="Strand & Co."
      style={{ width: size, height: size }}
      className={`object-contain flex-shrink-0 ${className}`}
    />
  );
}

export function JacohLogo({
  className = '',
  size = 40,
  textColor = 'text-[#221C1A]',
  showSubtitle = true,
}: JacohLogoProps) {
  if (textColor.includes('text-white')) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src="/strand-icon.png"
          alt="Strand & Co."
          style={{ height: size, width: 'auto' }}
          className="object-contain flex-shrink-0"
        />
        <div className="flex flex-col">
          <span className="font-serif font-bold text-xl tracking-tight leading-tight text-white">
            Strand &amp; Co.
          </span>
          {showSubtitle && (
            <span className="text-[9px] font-bold tracking-[0.2em] text-[#9AA6B8] uppercase mt-0.5">
              A JACOH CORP COMPANY
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      <img
        src="/strand-logo.png"
        alt="Strand & Co. A JACOH CORP COMPANY"
        style={{ height: size, width: 'auto' }}
        className="object-contain"
      />
    </div>
  );
}

export default JacohLogo;
