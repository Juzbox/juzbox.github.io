import { readFileSync } from 'fs';
import { marked } from 'marked';


// ---- image proportions (width / height), read from the file header, so :::pair can give both pictures the same height ----
import { existsSync, openSync, readSync, closeSync } from 'fs';
function imageRatio(src) {
  const name = decodeURIComponent(String(src).split('?')[0].split('/').pop());
  for (const dir of ['./assets/img', './Site_Vault/Images']) {
    const p = `${dir}/${name}`;
    if (!existsSync(p)) continue;
    try {
      const fd = openSync(p, 'r'); const b = Buffer.alloc(262144); const n = readSync(fd, b, 0, b.length, 0); closeSync(fd);
      let w = 0, h = 0;
      if (b[0] === 0x89 && b[1] === 0x50) { w = b.readUInt32BE(16); h = b.readUInt32BE(20); }                       // png
      else if (b.toString('latin1', 0, 3) === 'GIF') { w = b.readUInt16LE(6); h = b.readUInt16LE(8); }              // gif
      else if (b[0] === 0xFF && b[1] === 0xD8) {                                                                    // jpeg
        let i = 2;
        while (i + 9 < n && b[i] === 0xFF) {
          const m = b[i + 1];
          if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; }
          i += 2 + b.readUInt16BE(i + 2);
        }
      } else if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' && b.toString('latin1', 12, 16) === 'VP8X') {
        w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3);                                                    // webp
      }
      if (w > 0 && h > 0) return w / h;
    } catch (err) { /* fall back to equal widths */ }
  }
  return null;
}

export default function(eleventyConfig) {

  // ============================================
  // PASSTHROUGH COPY
  // ============================================
  // ============================================
  // APPROVED-ONLY BUILD
  // Both `npm run build` and `npm run preview` only build project notes with `approved: true`.
  // To see drafts locally, run with the environment variable SHOW_DRAFTS=1.
  // ============================================
  eleventyConfig.addPreprocessor("approved-only", "md", function(data, content) {
    if (process.env.SHOW_DRAFTS === "1") return;   // opt-in: SHOW_DRAFTS=1 npm run preview  shows unapproved notes too
    const input = String((data.page && data.page.inputPath) || "").replace(/\\/g, "/");
    if (input.includes("Site_Vault/projects/") && data.approved !== true) return false;   // false = skip this note
  });

  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({ "HP_vault/Images": "assets/img" });



  // rebuild when the CV changes (feeds the About-page accordion via _data/cv.js)
  eleventyConfig.addWatchTarget("./Site_Vault/CV.md");

  // Obsidian comments  %% ... %%  are removed before the page is built (notes, layout cheat-sheets, to-dos)
  eleventyConfig.addPreprocessor("obsidian-comments", "md", (data, content) => content.replace(/%%[\s\S]*?%%/g, ""));


  // ============================================
  // MARKDOWN FILTER
  // ============================================
  eleventyConfig.addFilter("markdown", (content) => marked.parse(content));


  // ============================================
  // TAG FORMAT FILTER
  // ============================================
  eleventyConfig.addFilter('formatTag', (tag) => {
    const map = {
      'gamingculture': 'GAMING CULTURE',
      'uxdesign': 'UX DESIGN',
      'designresearch': 'DESIGN RESEARCH',
      'urbanfutures': 'URBAN FUTURES',
      'worldbuilding': 'WORLDBUILDING',
      'participatorydesign': 'PARTICIPATORY DESIGN',
    };
    return map[tag] || tag.toUpperCase();
  });


  // ============================================
  // 1. OBSIDIAN IMAGE & PDF TRANSFORM
  // ============================================
  eleventyConfig.addTransform("obsidian-images", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      content = content.replace(
        /!\[\[([^\]]+\.(jpe?g|png|gif|webp|svg))\]\]/gi,
        (match, filename) => `<img src="/assets/img/${filename}" alt="${filename}" />`
      );
      content = content.replace(
        /!\[\[([^\]]+\.pdf)\]\]/gi,
        (match, filename) => `<iframe src="/assets/img/${filename}" class="pdf-embed" style="border:none;"></iframe>`
      );
      return content;
    }
    return content;
  });

  // ============================================
  // 2. IMAGE CAROUSEL TRANSFORM
  // ============================================
  eleventyConfig.addTransform("image-carousel", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /:::carousel(?!s)([\s\S]*?):::/g,
        (match) => {
          const imgs = [...match.matchAll(/<img[^>]+\/?>/g)];
          const slides = imgs.map((m, i) =>
            `<div class="content-slide ${i === 0 ? 'active' : ''}">
    ${m[0]}
  </div>`
          ).join('\n');
          const dots = imgs.map((_, i) =>
            `<div class="content-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></div>`
          ).join('');
          return `<div class="content-slideshow">
  ${slides}
  <a class="content-prev">&#10094;</a>
  <a class="content-next">&#10095;</a>
  <div class="content-dots">${dots}</div>
</div>`;
        }
      );
    }
    return content;
  });

  // ============================================
  // 2a. TWO CAROUSELS SIDE BY SIDE  (:::carousels ... :::  , a blank line between the two groups of pictures)
  // ============================================
  eleventyConfig.addTransform("image-carousels", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /(?:<p>\s*)?:::carousels([\s\S]*?):::(?:\s*<\/p>)?/g,
        (match) => {
          const body = match.replace(/^(?:<p>\s*)?:::carousels/, '').replace(/:::(?:\s*<\/p>)?$/, '');
          const groups = body.split(/<\/p>\s*<p>/).map(g => [...g.matchAll(/<img[^>]+\/?>/g)].map(m => m[0])).filter(g => g.length);
          const shows = groups.map(imgs => {
            const src = (imgs[0].match(/src="([^"]+)"/) || [])[1];
            const r = src ? imageRatio(src) : null;
            const slides = imgs.map((img, i) => `<div class="content-slide ${i === 0 ? 'active' : ''}">${img}</div>`).join('');
            const dots = imgs.map((_, i) => `<div class="content-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></div>`).join('');
            const arrows = imgs.length > 1 ? '<a class="content-prev">&#10094;</a><a class="content-next">&#10095;</a>' : '<a class="content-prev" hidden></a><a class="content-next" hidden></a>';
            return `<div class="content-slideshow"${r ? ` style="flex:${r.toFixed(4)} 1 0"` : ''}>${slides}${arrows}<div class="content-dots">${dots}</div></div>`;
          });
          return `<div class="img-pair carousel-pair">${shows.join('')}</div>`;
        }
      );
    }
    return content;
  });

  // ============================================
  // 2b. SIDE-BY-SIDE IMAGE PAIR TRANSFORM  (:::pair ... :::)
  // ============================================
  eleventyConfig.addTransform("image-pair", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /(?:<p>\s*)?:::pair([\s\S]*?):::(?:\s*<\/p>)?/g,
        (match) => {
          const imgs = [...match.matchAll(/<img[^>]+\/?>/g)].map(m => {
            const src = (m[0].match(/src="([^"]+)"/) || [])[1];
            const r = src ? imageRatio(src) : null;
            return r ? m[0].replace('<img', `<img style="flex:${r.toFixed(4)} 1 0"`) : m[0];   // widths in proportion to the pictures = same height
          });
          return `<div class="img-pair">${imgs.join('')}</div>`;
        }
      );
    }
    return content;
  });

  // ============================================
  // 2c. IMAGE ROW  (:::row ... :::  with 3-6 images)  and  TEXT NEXT TO A PICTURE (:::side / :::side-right)
  // ============================================
  eleventyConfig.addTransform("image-row", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /(?:<p>\s*)?:::row([\s\S]*?):::(?:\s*<\/p>)?/g,
        (match) => {
          const imgs = [...match.matchAll(/<img[^>]+\/?>/g)].map(m => {
            const src = (m[0].match(/src="([^"]+)"/) || [])[1];
            const r = src ? imageRatio(src) : null;
            return r ? m[0].replace('<img', `<img style="flex:${r.toFixed(4)} 1 0"`) : m[0];   // original proportions, no cropping
          });
          // lines of up to 3 pictures; a lone leftover picture is avoided (4 = 2+2, 7 = 3+2+2, ...)
          const lines = [];
          let rest = imgs.length, i = 0;
          while (rest > 0) {
            let k = rest > 4 ? 3 : (rest === 4 ? 2 : rest);
            lines.push(imgs.slice(i, i + k)); i += k; rest -= k;
          }
          return `<div class="img-row">${lines.map(l => `<div class="img-row-line">${l.join('')}</div>`).join('')}</div>`;
        }
      );
    }
    return content;
  });

  eleventyConfig.addTransform("side-by-side", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /(?:<p>\s*)?:::(side-right|side)(?![\w-])\s*(?:<\/p>)?([\s\S]*?)(?:<p>\s*)?:::(?:\s*<\/p>)?/g,
        (match, kind, inner) => {
          // pictures = the image-only paragraphs at the top of the block; 2 or more pictures become a slideshow
          const lead = inner.match(/^\s*(?:(?:<p>\s*)?(?:<img[^>]*\/?>\s*(?:<br\s*\/?>\s*)?)+(?:<\/p>)?\s*)+/);
          let imgs, text;
          if (lead) {
            imgs = [...lead[0].matchAll(/<img[^>]*\/?>/g)].map(m => m[0]);
            text = inner.slice(lead[0].length).trim();
          } else {
            const found = inner.match(/(?:<p>\s*)?(<img[^>]*\/?>)(?:\s*<\/p>)?/);
            if (!found) return inner;
            imgs = [found[1]];
            text = inner.replace(found[0], '').trim();
          }
          if (text && !/<(p|ul|ol|h\d|blockquote)[\s>]/.test(text)) text = `<p>${text}</p>`;
          let media = imgs[0];
          if (imgs.length > 1) {
            const slides = imgs.map((img, i) => `<div class="content-slide ${i === 0 ? 'active' : ''}">${img}</div>`).join('');
            const dots = imgs.map((_, i) => `<div class="content-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></div>`).join('');
            media = `<div class="content-slideshow">${slides}<a class="content-prev">&#10094;</a><a class="content-next">&#10095;</a><div class="content-dots">${dots}</div></div>`;
          }
          return `<div class="side${kind === 'side-right' ? ' side-right' : ''}"><div class="side-img">${media}</div><div class="side-text">${text}</div></div>`;
        }
      );
    }
    return content;
  });

  // ============================================
  // 2d. SMALL PICTURE IN THE BOTTOM-RIGHT CORNER  (:::corner ... :::  with one picture)
  // ============================================
  eleventyConfig.addTransform("image-corner", function(content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(
        /(?:<p>\s*)?:::corner([\s\S]*?):::(?:\s*<\/p>)?/g,
        (match, inner) => {
          const img = (inner.match(/<img[^>]*\/?>/) || [])[0];
          return img ? `<div class="img-corner">${img}</div>` : '';
        }
      );
    }
    return content;
  });

  // ============================================
  // 3. COLLABORATOR LINK TRANSFORM
  // ============================================
  const collaborators = JSON.parse(readFileSync('./assets/data/collaborators.json', 'utf8'))
  .sort((a, b) => b.name.length - a.name.length);

eleventyConfig.addTransform("collaborator-links", function(content, outputPath) {
  if (outputPath && outputPath.endsWith(".html")) {
    collaborators.forEach(({ name, website }) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?<![">])\\b${escaped}\\b(?![^<]*<\\/a>)`, 'g');
      content = content.replace(
        regex,
        `<a href="${website}" target="_blank" rel="noopener noreferrer">${name}</a>`
      );
    });
  }
  return content;
});

  // ============================================
  // COLLECTIONS
  // ============================================
  eleventyConfig.addCollection("projects", function(collectionApi) {
    return collectionApi.getFilteredByTag("projects")
      .filter(item => item.data.permalink !== false && item.data.published !== false)
      .sort((a, b) => parseInt(b.data.date) - parseInt(a.data.date));
  });

  eleventyConfig.addCollection("spotlight", function(collectionApi) {
    return collectionApi.getFilteredByTag("spotlight")
      .filter(item => item.data.permalink !== false && item.data.published !== false);
  });

  eleventyConfig.addCollection("design strategy", function(collectionApi) {
    return collectionApi.getFilteredByTag("design strategy");
  });

  eleventyConfig.addCollection("futures thinking", function(collectionApi) {
    return collectionApi.getFilteredByTag("futures thinking");
  });

  eleventyConfig.addCollection("creative technology", function(collectionApi) {
    return collectionApi.getFilteredByTag("creative technology");
  });

  eleventyConfig.addCollection("writing", function(collectionApi) {
    return collectionApi.getFilteredByTag("writing")
      .sort((a, b) => (parseInt(b.data.year) - parseInt(a.data.year)) || (parseInt(b.data.order) - parseInt(a.data.order)));
  });

  // ============================================
  // ERROR REPORTING
  // ============================================
  eleventyConfig.configureErrorReporting({ allowMissingExtensions: true });

  return {
    pathPrefix: "/"
  };


eleventyConfig.addTransform("debug-content", function(content, outputPath) {
  if (outputPath && outputPath.endsWith("algoethiques/index.html")) {
    console.log("=== DEBUG ===");
    console.log(content.substring(0, 3000));
  }
  return content;
});
  
}