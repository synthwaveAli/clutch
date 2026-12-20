// Remote ESPN logos are tiny and already CDN-optimized, so next/image adds nothing here.
export default function TeamLogo({ src, className = "h-5 w-5", style }: { src?: string; className?: string; style?: React.CSSProperties }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={className} style={style} />;
}
