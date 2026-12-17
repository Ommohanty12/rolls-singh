import { useState } from "react";

export function MediaSlot({ src, alt, placeholder, className = "" }) {
  const [missing, setMissing] = useState(false);

  return (
    <div
      className={`${className} ${missing ? "is-missing" : ""}`.trim()}
      data-placeholder={placeholder}
    >
      {!missing && (
        <img
          src={src}
          alt={alt}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
