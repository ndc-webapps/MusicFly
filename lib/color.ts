// Extracts a representative dominant color from an image URL using a tiny canvas.
const colorCache = new Map<string, string>();

export async function dominantColor(url: string): Promise<string> {
  if (colorCache.has(url)) return colorCache.get(url)!;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve("#333333");
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 125) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          n++;
        }
        if (!n) return resolve("#333333");
        r = Math.round(r / n);
        g = Math.round(g / n);
        b = Math.round(b / n);
        // Mute extremely bright colors so white text stays readable.
        const max = Math.max(r, g, b);
        if (max > 200) {
          const f = 200 / max;
          r = Math.round(r * f);
          g = Math.round(g * f);
          b = Math.round(b * f);
        }
        const hex = `rgb(${r}, ${g}, ${b})`;
        colorCache.set(url, hex);
        resolve(hex);
      } catch {
        resolve("#333333");
      }
    };
    img.onerror = () => resolve("#333333");
    img.src = url;
  });
}
