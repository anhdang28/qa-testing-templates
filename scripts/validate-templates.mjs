import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = process.cwd();

const requiredTemplates = [
  '01-planning-and-strategy/test-strategy.md',
  '01-planning-and-strategy/test-plan.md',
  '01-planning-and-strategy/stakeholder-qa-log.md',
  '02-test-design/test-scenario.md',
  '02-test-design/test-case.md',
  '02-test-design/test-checklist.md',
  '03-defect-and-execution/bug-report.md',
  '04-reporting/manual-test-report.md',
  '04-reporting/automation-test-report.md',
  '04-reporting/performance-test-report.md',
  '04-reporting/test-completion-report.md',
  '05-senior-governance/automation-roi-decision-matrix.md',
  '05-senior-governance/release-go-no-go-brief.md',
  '05-senior-governance/quality-metrics-framework.md',
  '05-senior-governance/design-and-rfc-review-checklist.md',
  '05-senior-governance/incident-post-mortem-template.md',
  '05-senior-governance/pr-and-automation-review-rubric.md',
];

const requiredPatterns = [
  { label: 'ISTQB / ISO reference', regex: /ISTQB|ISO\/IEC/i },
  { label: 'Real-world opening hook', regex: /When does this template save you\?/i },
  { label: 'Copy-paste template section', regex: /##\s+1\.\s+Production-Ready Template/i },
  { label: 'Concrete example section', regex: /##\s+2\.\s+Filled Real-World Example/i },
  { label: 'Best practices / anti-patterns section', regex: /Best Practices/i },
  { label: 'SDLC & team size fit section', regex: /SDLC/i },
  { label: 'Self-review checklist section', regex: /Self-Review Checklist/i },
];

const forbiddenStyleRegex = /\b(Pure JS|Pure JavaScript|Pure Node\.js|thuần Node\.js)\b/i;

let errors = 0;

for (const relPath of requiredTemplates) {
  const fullPath = resolve(root, relPath);
  if (!existsSync(fullPath)) {
    console.error(`MISSING TEMPLATE: ${relPath}`);
    errors += 1;
    continue;
  }
  const content = readFileSync(fullPath, 'utf8');
  for (const { label, regex } of requiredPatterns) {
    if (!regex.test(content)) {
      console.error(`MISSING SECTION (${label}) in ${relPath}`);
      errors += 1;
    }
  }
}

function walkMarkdown(dir) {
  let files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walkMarkdown(full));
    else if (entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

const mdFiles = walkMarkdown(root);
let linksChecked = 0;

for (const file of mdFiles) {
  const rel = relative(root, file);
  const text = readFileSync(file, 'utf8');

  // Verify balanced markdown code fences (```)
  const fences = text.match(/^```/gm) || [];
  if (fences.length % 2 !== 0) {
    console.error(`UNBALANCED CODE FENCE in ${rel} (${fences.length} fences)`);
    errors += 1;
  }

  // Verify no unfinished placeholders outside intentional template fields
  if (/\b(TODO|FIXME|TBD)\b/.test(text)) {
    console.error(`UNFINISHED PLACEHOLDER (TODO/FIXME/TBD) in ${rel}`);
    errors += 1;
  }

  // Verify no forbidden style phrases
  if (forbiddenStyleRegex.test(text)) {
    console.error(`FORBIDDEN STYLE PHRASE in ${rel}`);
    errors += 1;
  }

  // Verify Mermaid blocks contain no raw HTML tags
  for (const match of text.matchAll(/```mermaid\n([\s\S]*?)```/g)) {
    if (/<\/?[a-z][^>]*>/i.test(match[1])) {
      console.error(`RAW HTML TAG IN MERMAID BLOCK in ${rel}`);
      errors += 1;
    }
  }

  // Verify all relative links resolve to existing files
  for (const [, , href] of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#')) continue;
    linksChecked += 1;
    const clean = href.split('#')[0];
    const target = resolve(dirname(file), clean);
    if (!existsSync(target)) {
      console.error(`BROKEN LINK: ${rel} -> ${href}`);
      errors += 1;
    }
  }
}

if (errors > 0) {
  console.error(`Validation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`PASS: ${requiredTemplates.length} templates verified (all 7 quality checks), ${mdFiles.length} markdown files, ${linksChecked} internal links OK.`);
