import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type { Style } from '@react-pdf/types'
import type { ReactNode } from 'react'
import type { CvDocument } from './document.ts'
import {
  cvSections,
  type ContactItem,
  type EducationView,
  type ExperienceView,
  type HeaderView,
  type LinkView,
} from './sections.ts'

const ink = '#1E1E1E'
const linkBlue = '#0563C1'
const bodySize = 9

// Words may wrap only where a space already exists.
function keepWholeWord(word: string) {
  return [{ string: word, hyphen: null }]
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: 'Helvetica',
    fontSize: bodySize,
    lineHeight: 12 / bodySize,
    color: ink,
  },
  name: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 16,
    lineHeight: 1.15,
    color: ink,
    marginBottom: 3,
  },
  title: {
    fontFamily: 'Helvetica',
    fontSize: bodySize,
    lineHeight: 1.25,
    marginBottom: 2,
  },
  contact: {
    marginBottom: 6,
  },
  link: {
    fontFamily: 'Helvetica',
    color: linkBlue,
    textDecoration: 'underline',
  },
  rule: {
    height: 2,
    backgroundColor: ink,
    marginTop: 2,
    marginBottom: 6,
  },
  section: {
    marginTop: 10,
  },
  heading: {
    fontFamily: 'Helvetica',
    fontSize: 12,
    lineHeight: 1.2,
    marginBottom: 1,
  },
  split: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    paddingRight: 12,
  },
  aside: {
    flexShrink: 0,
    textAlign: 'right',
  },
  strong: {
    fontFamily: 'Helvetica-Bold',
    fontSize: bodySize,
  },
  role: {
    marginTop: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 14,
  },
  bulletMark: {
    width: 11,
  },
  bulletText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  proficiencyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  entry: {
    marginTop: 6,
  },
})

function PdfText({ children, style }: { children: ReactNode; style?: Style | Style[] }) {
  return (
    <Text hyphenationCallback={keepWholeWord} style={style}>
      {children}
    </Text>
  )
}

function Rule() {
  return <View style={styles.rule} />
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <PdfText style={styles.heading}>{title}</PdfText>
      <Rule />
      {children}
    </View>
  )
}

function ContactLine({ items }: { items: readonly ContactItem[] }) {
  return (
    <PdfText style={styles.contact}>
      {items.map((item, index) => (
        <PdfText key={index}>
          {index > 0 ? ' | ' : ''}
          {item.href === null ? (
            item.text
          ) : (
            <Link src={item.href} style={styles.link}>
              {item.text}
            </Link>
          )}
        </PdfText>
      ))}
    </PdfText>
  )
}

function HeaderBlock({ header }: { header: HeaderView }) {
  return (
    <View>
      {header.name !== null ? <PdfText style={styles.name}>{header.name}</PdfText> : null}
      {header.title !== null ? <PdfText style={styles.title}>{header.title}</PdfText> : null}
      {header.contact.length > 0 ? <ContactLine items={header.contact} /> : null}
      <Rule />
    </View>
  )
}

function proficiencyParts(line: string): { label: string | null; skills: string } {
  const splitAt = line.indexOf(': ')
  if (splitAt === -1) return { label: null, skills: line }
  return {
    label: line.slice(0, splitAt + 1),
    skills: line.slice(splitAt + 2),
  }
}

// Helvetica-Bold advances, in thousandths of an em, so the skills column
// clears the longest label and wrapped skills share one left edge.
function boldAdvance(text: string): number {
  let units = 0
  for (const char of text) {
    if (char === ' ') units += 278
    else if ('iljI:.,/|'.includes(char)) units += 320
    else if ('mwMW&@%'.includes(char)) units += 840
    else if (char >= 'A' && char <= 'Z') units += 700
    else units += 560
  }
  return (units / 1000) * bodySize
}

function skillsColumnWidth(labels: readonly string[]): number {
  let widest = 0
  for (const label of labels) {
    const advance = boldAdvance(label)
    if (advance > widest) widest = advance
  }
  const gutter = 12
  const cap = 190
  const width = widest + gutter
  return width < cap ? width : cap
}

function Proficiencies({ lines }: { lines: readonly string[] }) {
  const parts = lines.map(proficiencyParts)
  const labels: string[] = []
  for (const part of parts) {
    if (part.label !== null) labels.push(part.label)
  }
  const columnWidth = labels.length === 0 ? 0 : skillsColumnWidth(labels)

  return (
    <View>
      {parts.map((part, index) =>
        part.label === null ? (
          <PdfText key={index}>{part.skills}</PdfText>
        ) : (
          <View key={index} style={styles.proficiencyRow}>
            <View style={{ width: columnWidth }}>
              <PdfText style={styles.strong}>{part.label}</PdfText>
            </View>
            <PdfText style={styles.bulletText}>{part.skills}</PdfText>
          </View>
        ),
      )}
    </View>
  )
}

function BulletRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <PdfText style={styles.bulletMark}>•</PdfText>
      <PdfText style={styles.bulletText}>{children}</PdfText>
    </View>
  )
}

function ExperienceBlock({ role }: { role: ExperienceView }) {
  const showLine = role.title !== null || role.dates !== null
  return (
    <View style={styles.role}>
      {showLine ? (
        <View style={styles.split}>
          <PdfText style={[styles.grow, styles.strong]}>{role.title ?? ''}</PdfText>
          {role.dates !== null ? <PdfText style={styles.aside}>{role.dates}</PdfText> : null}
        </View>
      ) : null}
      {role.bullets.map((bullet, index) => (
        <BulletRow key={index}>{bullet}</BulletRow>
      ))}
      {role.technologies !== null ? (
        <BulletRow>Technologies: {role.technologies}</BulletRow>
      ) : null}
    </View>
  )
}

function EducationBlock({ entry }: { entry: EducationView }) {
  const showLine = entry.credential !== null || entry.years !== null
  return (
    <View style={styles.entry}>
      {showLine ? (
        <View style={styles.split}>
          <PdfText style={[styles.grow, styles.strong]}>{entry.credential ?? ''}</PdfText>
          {entry.years !== null ? <PdfText style={styles.aside}>{entry.years}</PdfText> : null}
        </View>
      ) : null}
      {entry.institution !== null ? <PdfText>{entry.institution}</PdfText> : null}
    </View>
  )
}

function LinksLine({ links }: { links: readonly LinkView[] }) {
  return (
    <PdfText>
      {links.map((link, index) => (
        <PdfText key={index}>
          {index > 0 ? ', ' : ''}
          {link.href === null ? (
            link.label
          ) : (
            <Link src={link.href} style={styles.link}>
              {link.label}
            </Link>
          )}
        </PdfText>
      ))}
    </PdfText>
  )
}

function ExpertiseLine({ labels }: { labels: readonly string[] }) {
  return (
    <PdfText>
      {labels.map((label, index) => (
        <PdfText key={index}>
          {index > 0 ? '    ' : ''}
          {'•\u00A0'}
          {label}
        </PdfText>
      ))}
    </PdfText>
  )
}

export function CvPdf({ document }: { document: CvDocument }) {
  const sections = cvSections(document)

  return (
    <Document title={sections.header?.name ?? undefined}>
      <Page size="A4" style={styles.page}>
        {sections.header !== null ? <HeaderBlock header={sections.header} /> : null}
        {sections.summary !== null ? (
          <Section title="Professional Summary">
            <PdfText>{sections.summary}</PdfText>
          </Section>
        ) : null}
        {sections.technicalProficiencies !== null ? (
          <Section title="Technical Proficiencies">
            <Proficiencies lines={sections.technicalProficiencies} />
          </Section>
        ) : null}
        {sections.experience !== null ? (
          <Section title="Professional Experience">
            {sections.experience.map((role, index) => (
              <ExperienceBlock key={index} role={role} />
            ))}
          </Section>
        ) : null}
        {sections.education !== null ? (
          <Section title="Education">
            {sections.education.map((entry, index) => (
              <EducationBlock key={index} entry={entry} />
            ))}
          </Section>
        ) : null}
        {sections.links !== null ? (
          <Section title="Links">
            <LinksLine links={sections.links} />
          </Section>
        ) : null}
        {sections.expertise !== null ? (
          <Section title="Areas of Expertise">
            <ExpertiseLine labels={sections.expertise} />
          </Section>
        ) : null}
        {sections.languages !== null ? (
          <Section title="Languages">
            <PdfText>{sections.languages.join(', ')}</PdfText>
          </Section>
        ) : null}
      </Page>
    </Document>
  )
}
