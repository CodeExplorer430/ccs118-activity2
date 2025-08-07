// Color copying functionality
document.querySelectorAll(".color-item, .gradient-item").forEach((item) => {
  item.addEventListener("click", function () {
    const color = this.dataset.color || this.dataset.gradient;
    navigator.clipboard.writeText(color).then(() => {
      showNotification("Copied to clipboard: " + color);
    });
  });
});

// Notification system
function showNotification(message) {
  const notification = document.getElementById("notification");
  notification.textContent = message;
  notification.classList.add("show");
  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

// Contrast checker
function checkContrast() {
  const bgColor = document.getElementById("bg-color").value;
  const textColor = document.getElementById("text-color").value;
  const ratio = getContrastRatio(hexToRgb(bgColor), hexToRgb(textColor));

  const resultDiv = document.getElementById("contrast-result");
  const isAccessible = ratio >= 4.5;

  resultDiv.className = `contrast-result ${
    isAccessible ? "contrast-pass" : "contrast-fail"
  }`;
  resultDiv.innerHTML = `
                        <strong>Contrast Ratio: ${ratio.toFixed(
                          2
                        )}:1</strong><br>
                        ${
                          isAccessible
                            ? "✓ WCAG AA Compliant"
                            : "✗ Does not meet WCAG AA standards"
                        }
                    `;
}

// Color generation
function generateColors() {
  const baseColor = document.getElementById("base-color").value;
  const harmony = document.getElementById("color-harmony").value;
  const colors = generateColorHarmony(baseColor, harmony);

  const resultDiv = document.getElementById("generated-colors");
  resultDiv.innerHTML = colors
    .map(
      (color) =>
        `<div style="display: inline-block; width: 40px; height: 40px; background: ${color}; border-radius: 8px; margin: 4px; cursor: pointer;" data-color="${color}" onclick="navigator.clipboard.writeText('${color}').then(() => showNotification('Copied: ${color}'))"></div>`
    )
    .join("");
}

// Export functionality
function exportPalette() {
  const format = document.getElementById("export-format").value;
  const colors = {
    primary: ["#667eea", "#764ba2", "#5a67d8", "#4c51bf"],
    secondary: ["#ed8936", "#f6ad55", "#fbd38d", "#faf089"],
    accent: ["#48bb78", "#38b2ac", "#4299e1", "#9f7aea"],
    neutral: [
      "#1a202c",
      "#2d3748",
      "#4a5568",
      "#718096",
      "#a0aec0",
      "#e2e8f0",
      "#f7fafc",
    ],
  };

  let exportContent = "";

  switch (format) {
    case "css":
      exportContent = ":root {\n";
      Object.keys(colors).forEach((category) => {
        colors[category].forEach((color, index) => {
          exportContent += `  --${category}-${index + 1}: ${color};\n`;
        });
      });
      exportContent += "}";
      break;
    case "scss":
      Object.keys(colors).forEach((category) => {
        colors[category].forEach((color, index) => {
          exportContent += `$${category}-${index + 1}: ${color};\n`;
        });
      });
      break;
    case "json":
      exportContent = JSON.stringify(colors, null, 2);
      break;
    case "ase":
      exportContent =
        "Adobe Swatch Exchange format not supported in browser. Use Adobe Color CC for ASE export.";
      break;
  }

  downloadFile(exportContent, `palette.${format}`, "text/plain");
  showNotification("Palette exported successfully!");
}

// Helper functions
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function getLuminance(rgb) {
  const { r, g, b } = rgb;
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(rgb1, rgb2) {
  const lum1 = getLuminance(rgb1);
  const lum2 = getLuminance(rgb2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

function generateColorHarmony(baseColor, harmony) {
  const hsl = hexToHsl(baseColor);
  const colors = [baseColor];

  switch (harmony) {
    case "complementary":
      colors.push(hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l));
      break;
    case "triadic":
      colors.push(hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l));
      break;
    case "analogous":
      colors.push(hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l));
      break;
    case "monochromatic":
      colors.push(hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 20)));
      colors.push(hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + 20)));
      break;
  }

  return colors;
}

function hexToHsl(hex) {
  const rgb = hexToRgb(hex);
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h,
    s,
    l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  h = h / 360;
  s = s / 100;
  l = l / 100;

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const r = hue2rgb(p, q, h + 1 / 3);
  const g = hue2rgb(p, q, h);
  const b = hue2rgb(p, q, h - 1 / 3);

  const toHex = (c) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function downloadFile(content, fileName, contentType) {
  const a = document.createElement("a");
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
}
