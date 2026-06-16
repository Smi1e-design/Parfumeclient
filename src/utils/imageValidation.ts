const validationCache = new Map<string, Promise<boolean>>();

export function validateImageUrl(url: string): Promise<boolean> {
  const normalizedUrl = url.trim();
  if (!normalizedUrl) {
    return Promise.resolve(false);
  }

  const cached = validationCache.get(normalizedUrl);
  if (cached) {
    return cached;
  }

  const validation = validate(normalizedUrl);
  validationCache.set(normalizedUrl, validation);
  return validation;
}

async function validate(url: string): Promise<boolean> {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const absoluteUrl = new URL(url, window.location.origin);
    if (absoluteUrl.origin === window.location.origin) {
      const response = await fetch(absoluteUrl.toString(), { method: "HEAD" });
      return response.ok;
    }
  } catch {
  }

  return await preloadImage(url);
}

function preloadImage(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(false);
    }, 5000);

    function cleanup() {
      window.clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
    }

    image.onload = () => {
      cleanup();
      resolve(true);
    };

    image.onerror = () => {
      cleanup();
      resolve(false);
    };

    image.src = url;
  });
}
