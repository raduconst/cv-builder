import { Document, Font, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type { Style } from '@react-pdf/types'
import type { ReactNode } from 'react'
import type { CvDocument } from './document.ts'
import { PDF_SANS_FAMILY, PDF_SERIF_FAMILY } from './pdfFonts.ts'
import {
  cvSections,
  type ContactItem,
  type EducationView,
  type ExperienceView,
  type HeaderView,
  type ProjectView,
} from './sections.ts'

const ink = '#1C1917'
const bodyInk = '#3F3B37'
const titleGray = '#77716A'
const metaGray = '#8C8780'
const labelGray = '#A8A39C'
const ruleGray = '#E6E3E0'

const bodySize = 13.45
const bodyLine = 1.64
const labelSize = 9.5
const labelLine = 1.2

// Words may wrap only where a space already exists. Link text is laid out in
// its own text node, so the callback is also the document default.
function keepWholeWord(word: string) {
  return [{ string: word, hyphen: null }]
}

Font.registerHyphenationCallback(keepWholeWord)

const styles = StyleSheet.create({
  page: {
    paddingTop: 53,
    paddingBottom: 54,
    paddingLeft: 54,
    paddingRight: 54,
    fontFamily: PDF_SANS_FAMILY,
    fontWeight: 400,
    fontSize: bodySize,
    lineHeight: bodyLine,
    color: bodyInk,
  },
  name: {
    fontFamily: PDF_SERIF_FAMILY,
    fontWeight: 600,
    fontSize: 27.5,
    lineHeight: 1.1,
    color: ink,
  },
  contactLine: {
    marginTop: 8,
    fontSize: 11.5,
    lineHeight: 1.3,
    color: titleGray,
  },
  contactLink: {
    color: titleGray,
    textDecoration: 'none',
  },
  rule: {
    height: 0.7,
    backgroundColor: ruleGray,
    marginTop: 23.6,
    marginBottom: 3,
  },
  section: {
    marginTop: 21,
  },
  heading: {
    fontWeight: 500,
    fontSize: labelSize,
    lineHeight: labelLine,
    letterSpacing: labelSize * 0.2,
    textTransform: 'uppercase',
    color: labelGray,
    marginBottom: 11,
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
  dates: {
    fontSize: 11.6,
    lineHeight: 1.55,
    color: metaGray,
    textAlign: 'right',
    flexShrink: 0,
  },
  url: {
    fontSize: 11.6,
    lineHeight: 1.55,
    color: metaGray,
    textAlign: 'right',
    flexShrink: 1,
    maxWidth: '48%',
  },
  urlLink: {
    color: metaGray,
    textDecoration: 'none',
  },
  strong: {
    fontWeight: 600,
    color: ink,
  },
  role: {
    marginTop: 0,
  },
  roleGap: {
    marginTop: 14,
  },
  bullets: {
    marginTop: 1.4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: -0.9,
  },
  bulletDot: {
    position: 'absolute',
    left: 3.4,
    top: (bodySize * bodyLine - 4.8) / 2 - 1.9,
    width: 4.8,
    height: 4.8,
    borderRadius: 2.4,
    backgroundColor: '#44403C',
  },
  bulletText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    paddingLeft: 19,
  },
})

function PdfText({ children, style }: { children: ReactNode; style?: Style | Style[] }) {
  return (
    <Text hyphenationCallback={keepWholeWord} style={style}>
      {children}
    </Text>
  )
}

function Heading({ children }: { children: string }) {
  // Keep a label with the first line under it when a page break falls nearby.
  return (
    <Text minPresenceAhead={48} style={styles.heading}>
      {children}
    </Text>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Heading>{title}</Heading>
      {children}
    </View>
  )
}

function ContactLine({ items }: { items: readonly ContactItem[] }) {
  return (
    <PdfText style={styles.contactLine}>
      {items.map((item, index) => (
        <Text key={index} hyphenationCallback={keepWholeWord}>
          {index > 0 ? ' | ' : ''}
          <Link src={item.href} style={styles.contactLink}>
            {item.text}
          </Link>
        </Text>
      ))}
    </PdfText>
  )
}

function HeaderBlock({ header }: { header: HeaderView }) {
  return (
    <View>
      {header.name !== null ? <PdfText style={styles.name}>{header.name}</PdfText> : null}
      {header.contact.length > 0 ? <ContactLine items={header.contact} /> : null}
      <View style={styles.rule} />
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

// One inline flow per group. Wrapped lines run back under the label.
function Proficiencies({ lines }: { lines: readonly string[] }) {
  return (
    <View>
      {lines.map((line, index) => {
        const part = proficiencyParts(line)
        return (
          <PdfText key={index}>
            {part.label !== null ? <Text style={styles.strong}>{part.label} </Text> : null}
            {part.skills}
          </PdfText>
        )
      })}
    </View>
  )
}

function BulletRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bulletRow} wrap={false}>
      <View style={styles.bulletDot} />
      <PdfText style={styles.bulletText}>{children}</PdfText>
    </View>
  )
}

// The heading row stays with the first bullet. Later bullets can move to the next page.
function EntryBlock({
  first,
  leading,
  trailing,
  bullets,
}: {
  first: boolean
  leading: string | null
  trailing: ReactNode
  bullets: readonly string[]
}) {
  const hasLead = leading !== null || trailing !== null
  const [firstBullet, ...rest] = bullets
  const following = hasLead ? rest : bullets

  return (
    <View style={first ? styles.role : styles.roleGap}>
      {hasLead ? (
        <View wrap={false}>
          <View style={styles.split}>
            <View style={styles.grow}>
              {leading !== null ? <PdfText style={styles.strong}>{leading}</PdfText> : null}
            </View>
            {trailing}
          </View>
          {firstBullet !== undefined ? (
            <View style={styles.bullets}>
              <BulletRow>{firstBullet}</BulletRow>
            </View>
          ) : null}
        </View>
      ) : null}
      {following.length > 0 ? (
        <View style={hasLead ? undefined : styles.bullets}>
          {following.map((bullet, index) => (
            <BulletRow key={index}>{bullet}</BulletRow>
          ))}
        </View>
      ) : null}
    </View>
  )
}

function ExperienceBlock({ role, first }: { role: ExperienceView; first: boolean }) {
  return (
    <EntryBlock
      first={first}
      leading={role.headline}
      trailing={
        role.dates !== null ? <PdfText style={styles.dates}>{role.dates}</PdfText> : null
      }
      bullets={role.bullets}
    />
  )
}

function ProjectBlock({ project, first }: { project: ProjectView; first: boolean }) {
  return (
    <EntryBlock
      first={first}
      leading={project.title}
      trailing={
        project.url !== null ? (
          <PdfText style={styles.url}>
            <Link src={project.url.href} style={styles.urlLink}>
              {project.url.text}
            </Link>
          </PdfText>
        ) : null
      }
      bullets={project.bullets}
    />
  )
}

function EducationBlock({ entry, first }: { entry: EducationView; first: boolean }) {
  return (
    <EntryBlock
      first={first}
      leading={entry.line}
      trailing={
        entry.graduated !== null ? (
          <PdfText style={styles.dates}>{entry.graduated}</PdfText>
        ) : null
      }
      bullets={[]}
    />
  )
}

export function CvPdf({ document }: { document: CvDocument }) {
  const sections = cvSections(document)

  return (
    <Document title={sections.header?.name ?? undefined}>
      <Page size="A4" style={styles.page}>
        {sections.header !== null ? <HeaderBlock header={sections.header} /> : null}
        {sections.skills !== null ? (
          <Section title="Skills">
            <Proficiencies lines={sections.skills} />
          </Section>
        ) : null}
        {sections.experience !== null ? (
          <Section title="Experience">
            {sections.experience.map((role, index) => (
              <ExperienceBlock key={index} role={role} first={index === 0} />
            ))}
          </Section>
        ) : null}
        {sections.projects !== null ? (
          <Section title="Projects">
            {sections.projects.map((project, index) => (
              <ProjectBlock key={index} project={project} first={index === 0} />
            ))}
          </Section>
        ) : null}
        {sections.education !== null ? (
          <Section title="Education">
            {sections.education.map((entry, index) => (
              <EducationBlock key={index} entry={entry} first={index === 0} />
            ))}
          </Section>
        ) : null}
      </Page>
    </Document>
  )
}
