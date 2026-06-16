import { useEffect, useMemo, useState } from "react";
import { validateImageUrl } from "../utils/imageValidation";

type Props = {
  imageUrl?: string;
  thumbnailUrl?: string;
  verifiedImageUrl?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
};

export function PerfumeImage({
  imageUrl,
  thumbnailUrl,
  verifiedImageUrl,
  alt,
  className,
  fallbackLabel = "Perfume"
}: Props) {
  const sources = useMemo(
    () =>
      [verifiedImageUrl?.trim() || "", thumbnailUrl?.trim() || "", imageUrl?.trim() || ""]
        .filter((value, index, list) => value && !isRejectedImageUrl(value) && list.indexOf(value) === index),
    [imageUrl, thumbnailUrl, verifiedImageUrl]
  );
  const [resolvedIndex, setResolvedIndex] = useState(-2);

  useEffect(() => {
    let active = true;

    const resolveSource = async (startIndex: number) => {
      for (let index = startIndex; index < sources.length; index += 1) {
        if (await validateImageUrl(sources[index])) {
          if (active) {
            setResolvedIndex(index);
          }
          return;
        }
      }

      if (active) {
        setResolvedIndex(-1);
      }
    };

    setResolvedIndex(-2);
    void resolveSource(0);

    return () => {
      active = false;
    };
  }, [sources]);

  if (resolvedIndex < 0) {
    return (
      <div className={className ? `${className} product-image-placeholder` : "product-image-placeholder"} role="img" aria-label={alt}>
        <span className="product-image-placeholder-mark" aria-hidden="true">
          {getFallbackMonogram(fallbackLabel)}
        </span>
        <span className="product-image-placeholder-brand">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={sources[resolvedIndex] || ""}
      alt={alt}
      className={className}
      onError={(event) => {
        event.currentTarget.style.display = "none";
        const nextIndex = resolvedIndex + 1;
        if (nextIndex < sources.length) {
          setResolvedIndex(-2);
          void (async () => {
            for (let index = nextIndex; index < sources.length; index += 1) {
              if (await validateImageUrl(sources[index])) {
                setResolvedIndex(index);
                return;
              }
            }

            setResolvedIndex(-1);
          })();
          return;
        }

        setResolvedIndex(-1);
      }}
    />
  );
}

function isRejectedImageUrl(url: string) {
  return url.includes("/images/brands/")
    || url.includes("logo.clearbit.com")
    || url.includes("images.unsplash.com")
    || url.includes("source.unsplash.com")
    || url.startsWith("data:image");
}

function getFallbackMonogram(value: string) {
  const letters = value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return letters || "P";
}
