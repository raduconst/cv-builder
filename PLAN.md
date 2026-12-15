# First version

## Purpose

This file is the build plan for the first version of the CV builder. The decisions below are closed.

## Current state

Step 1 is done. The app is Vite, React, and TypeScript. `src/cv/document.ts` exports the CV types and `blankCvDocument` (empty strings and empty arrays). The page heading is "CV Builder". `README.md` and `LICENSE` are unchanged. The scaffold is committed on main as commit f973d7c ("initial commit"), and that commit is on origin/main. PLAN.md and examples/ are not committed yet. The editor is on the page, the preview is `CvPdf` of the visitor's document, that same PDF can be downloaded, `sampleCvDocument` stays fixture data, a first visit with nothing stored still opens `blankCvDocument`, a later visit restores the stored CV, each change is saved in the browser, reload restores it, reset happens only after confirmation, and JSON export and import move a CV between browsers. The editor and the PDF follow the sections of `design/design-example.pdf`. The stored record is version 3. Version 1 (same sections) and version 2 (header links, projects, one graduation date) are mapped on load; a version 2 project becomes a role plus a link.

`ExperienceRole.end` is a string. An empty end means no end date. Checking Present stores the word Present in that string.

## Done when

A new visitor can fill in a CV, see it, download the PDF, reload the site, and find the same CV still there.

## Agreed decisions

- The first version keeps the layout of the example PDF. That PDF is an example of the layout, not content to seed.
- This is a public app. There are no accounts. Each CV stays in the visitor's browser. The one exception is the Job match toggle: it sends the CV text and a pasted job listing to a small serverless function (`api/job-match.ts`) that holds the OpenAI key and calls OpenAI. Nothing is stored, and the UI says what is sent.
- The published app opens blank.
- There is one Experience section. There is no separate Additional Experience list and no secondary-role flag.
- Sections in this version: header (name, title, location, email, phone), summary (one paragraph), technical proficiencies (repeatable groups: label + one skills string), experience (role, company, location, start, end or Present, bullets, technologies line), education (credential, institution, start year, end year), links (repeatable label + URL, their own section, shown by their clickable address as in `design/design-example.pdf`, or by the label when there is no URL), expertise (short labels), languages (a simple list).
- Volunteering and certifications are out.
- Empty sections are omitted from the page.
- localStorage saves on each change and restores on load. The stored shape is versioned. Reset asks for confirmation. JSON export and import is the way to move a CV to another browser. A shareable link needs a server and is out of this version.
- Preview and download are the same document, built in the browser with `@react-pdf/renderer`. There is no print dialog. There is no second HTML layout of the CV page. Preview refreshes shortly after typing, not on every keystroke. Page size is A4. The first pass uses a standard PDF font. Content flows in one column and breaks wherever the page fills.
- Dates: month and year for jobs, year for education, Present option on roles. Bullets are individual rows. Roles can be reordered.

## Build order

### 1. Scaffold

Status: Done

Vite, React, TypeScript, the typed CV document, and a blank default. The types and `blankCvDocument` are in `src/cv/document.ts`. This step is not redone.

### 2. PDF template

Status: Done

Header through languages, styled to the example layout, with a sample document so the page can be checked before the form exists. The sample is fixture data for development, not the app's default.

### 3. Editor

Status: Done

Form on the left, PDF preview on the right. Repeatable groups for proficiencies, roles, education, links, and expertise. Bullets are individual rows. Dates as agreed above. The preview is the same PDF document.

### 4. Download

Status: Done

A button that saves that same PDF.

### 5. Persistence

Status: Done

localStorage on each change, restore on load, versioned stored shape, reset with confirm, JSON export and import.

### 6. Publish

Status: Not started

Static hosting. One line on the page that the CV stays in the browser.

Step 2 needs the types from step 1. Step 3 needs the PDF from step 2. Step 4 needs that same PDF. Step 5 needs the editor's document. Step 6 is last.

## Out of this version

Accounts, any backend beyond the job-match function, shareable links, volunteering, certifications, a second experience list, a secondary-role flag, seeding the published app from the example PDF, a print dialog, and a second HTML layout of the CV page.

## How to keep this file current

When a later session finishes a step, change that step's status here. Do not edit the agreed decisions in this file unless the user changes them.
