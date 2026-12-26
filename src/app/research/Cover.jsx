import Image from "next/image";

export default function Cover({ post, large = false }) {
  const cardImage = !large && post.cardImage;
  const src = cardImage || post.image;
  if (src) {
    return <Image
      src={src} alt="" fill preload={large}
      sizes={large ? "(max-width: 760px) 94vw, 60vw" : "(max-width: 620px) 94vw, (max-width: 980px) 44vw, 30vw"}
      style={{ "--cover-position": cardImage ? "center" : post.position }}
    />;
  }

  return (
    <svg className="journal-wave" viewBox="0 0 600 340" fill="none" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => (
        <path key={i} stroke="#fff" strokeOpacity=".58"
          d={`M-10 ${116+i*2} C130 ${-84+i*9} 142 ${490-i*12} 277 170 S460 ${300+i*3} 610 ${134+i*2}`} />
      ))}
    </svg>
  );
}
