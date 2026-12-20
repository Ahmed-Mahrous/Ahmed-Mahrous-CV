import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  courses,
  education,
  experience,
  languages,
  profile,
  projects,
  skillGroups,
} from "../src/data/cv.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "public", "Ahmed-Mahrous-Flutter-Developer.docx");
const tmp = join(root, ".tmp-docx");

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function p(text: string, { bold = false, size = 21, after = 80 } = {}) {
  const weight = bold ? "<w:b/>" : "";
  return `<w:p>
    <w:pPr><w:spacing w:after="${after}"/></w:pPr>
    <w:r>
      <w:rPr>${weight}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function heading(text: string) {
  return `<w:p>
    <w:pPr>
      <w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="1F4E79"/></w:pBdr>
      <w:spacing w:before="240" w:after="80"/>
    </w:pPr>
    <w:r>
      <w:rPr><w:b/><w:sz w:val="22"/><w:szCs w:val="22"/><w:color w:val="1F4E79"/></w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function bullet(text: string) {
  return `<w:p>
    <w:pPr>
      <w:ind w:left="360"/>
      <w:spacing w:after="40"/>
    </w:pPr>
    <w:r>
      <w:rPr><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr>
      <w:t xml:space="preserve">• ${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function documentXml() {
  const parts = [
    p(profile.name, { bold: true, size: 36, after: 40 }),
    p(profile.title, { bold: true, size: 24, after: 40 }),
    p(`Objective: ${profile.objective}`, { size: 21, after: 80 }),
    p(`${profile.location} | ${profile.phoneDisplay} | ${profile.email}`, {
      size: 20,
      after: 40,
    }),
    p(
      `Portfolio: ${profile.portfolio} | LinkedIn: ${profile.linkedin} | GitHub: ${profile.github}`,
      { size: 20, after: 120 }
    ),
    heading("Professional Summary"),
    p(profile.summary, { after: 80 }),
    heading("Experience"),
  ];

  for (const job of experience) {
    parts.push(
      p(`${job.role} · ${job.company} · ${job.type}`, { bold: true, after: 20 }),
      p(`${job.start} – ${job.end} · ${job.location}`, { size: 20, after: 40 })
    );
    for (const item of job.bullets) parts.push(bullet(item));
  }

  parts.push(heading("Projects"));
  for (const project of projects) {
    const links = project.links
      ?.map((link) => `${link.label}: ${link.href}`)
      .join(" | ");
    parts.push(
      p(
        `${project.name}${project.arabicName ? ` (${project.arabicName})` : ""} · ${project.company} · ${project.year}`,
        { bold: true, after: 20 }
      ),
      p(project.summary, { after: links ? 20 : 80 })
    );
    if (links) parts.push(p(links, { size: 20, after: 80 }));
  }

  parts.push(heading("Skills"));
  for (const group of skillGroups) {
    parts.push(p(`${group.title}: ${group.items.join(", ")}`, { after: 40 }));
  }

  parts.push(heading("Education"));
  for (const item of education) {
    parts.push(
      p(item.degree, { bold: true, after: 20 }),
      p(`${item.school} · ${item.years}`, { after: 20 }),
      p(item.detail, { after: 80 })
    );
  }

  parts.push(heading("Courses"));
  for (const item of courses) {
    parts.push(bullet(`${item.name} · ${item.issuer}`));
  }

  parts.push(heading("Languages"));
  for (const item of languages) {
    parts.push(p(`${item.name} · ${item.level}`, { after: 40 }));
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${parts.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

function writeDocx(xml: string) {
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(join(tmp, "_rels"), { recursive: true });
  mkdirSync(join(tmp, "word", "_rels"), { recursive: true });

  writeFileSync(
    join(tmp, "[Content_Types].xml"),
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  writeFileSync(
    join(tmp, "_rels", ".rels"),
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  writeFileSync(
    join(tmp, "word", "_rels", "document.xml.rels"),
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`
  );
  writeFileSync(join(tmp, "word", "document.xml"), xml);

  rmSync(outFile, { force: true });
  const zip = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-Command",
      `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$tmp = '${tmp.replaceAll("'", "''")}'
$out = '${outFile.replaceAll("'", "''")}'
if (Test-Path $out) { Remove-Item $out -Force }
$zip = [System.IO.Compression.ZipFile]::Open($out, 'Create')
Get-ChildItem $tmp -Recurse -File | ForEach-Object {
  $rel = $_.FullName.Substring($tmp.Length + 1).Replace('\\', '/')
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel) | Out-Null
}
$zip.Dispose()
      `.trim(),
    ],
    { encoding: "utf8" }
  );
  if (zip.status !== 0) {
    throw new Error(zip.stderr || zip.stdout || "Failed to zip DOCX");
  }
}

writeDocx(documentXml());
rmSync(tmp, { recursive: true, force: true });
console.log(`Wrote ${outFile}`);
