// Reads the Experience section of Site_Vault/CV.md so the About page accordion
// always comes from the CV (single source of truth). Edit the CV, not this file.
import { readFileSync, existsSync } from 'fs';
import { marked } from 'marked';

export default function () {
  const path = './Site_Vault/CV.md';
  const pdf = existsSync('./assets/Hugo_Pilate_CV.pdf');   // download button shows only when this file exists
  if (!existsSync(path)) return { roles: [], pdf };

  const text = readFileSync(path, 'utf8')
    .replace(/^﻿/, '')
    .replace(/^---[\s\S]*?\n---\s*/, '');

  // find the "## EXPERIENCE" section
  const section = text.split(/^## /m).find(c => /^experience\s*$/i.test(c.split('\n')[0].trim()));
  if (!section) return { roles: [], pdf };

  const roles = section.split(/^### /m).slice(1).map(block => {
    const lines = block.split('\n');
    const title = lines.shift().trim();
    let meta = '';
    const rest = [];
    for (const l of lines) {
      const m = !meta && l.trim().match(/^\*([^*]+)\*$/);   // *Europe · 2020 – 2026*
      if (m) meta = m[1].trim(); else rest.push(l);
    }
    return { title, meta, html: marked.parse(rest.join('\n').trim()) };
  });

  return { roles, pdf };
}
