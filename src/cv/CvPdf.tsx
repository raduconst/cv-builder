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

// Density matches the example resume: 9pt body, 1.15 line spacing, 36pt page
// padding. Those three are the floor as well as the target. Other gaps follow
// the example's rhythm (about 2pt between lines, 6pt between entries, 7pt from
// a role title to its first bullet) and are not pulled tighter than that.
const bodySize = 9
const bodyLine = 1.15
const labelSize = 9
const labelLine = 1.15
const pagePad = 36
const lineGap = 2
const entryGap = 6
const titleToBullet = 7
const sectionGap = 10
const headingGap = 6

// Words may wrap only where a space already exists. A soft hyphen is an
// explicit break with no visible mark, used so a long URL can wrap at a slash.
// Link text is laid out in its own text node, so the callback is also the
// document default.
function keepWholeWord(word: string) {
  const parts = word.split('\u00ad').filter((part) => part !== '')
  return parts.map((part) => ({ string: part, hyphen: null }))
}

Font.registerHyphenationCallback(keepWholeWord)

// Inter's x-height, so a round bullet sits on the same center as a text bullet.
const bulletSize = 3.3
const bulletTop = bodySize * (0.969 - 0.546 / 2) - bulletSize / 2

const styles = StyleSheet.create({
  page: {
    paddingTop: pagePad,
    paddingBottom: pagePad,
    paddingLeft: pagePad,
    paddingRight: pagePad,
    fontFamily: PDF_SANS_FAMILY,
    fontWeight: 400,
    fontSize: bodySize,
    lineHeight: bodyLine,
    color: bodyInk,
  },
  name: {
    fontFamily: PDF_SERIF_FAMILY,
    fontWeight: 600,
    fontSize: 16,
    lineHeight: 1.15,
    color: ink,
  },
  contactLine: {
    marginTop: 3,
    fontSize: bodySize,
    lineHeight: bodyLine,
    color: titleGray,
  },
  contactLink: {
    color: titleGray,
    textDecoration: 'none',
  },
  rule: {
    height: 0.7,
    backgroundColor: ruleGray,
    marginTop: 6,
    marginBottom: 0,
  },
  section: {
    marginTop: sectionGap,
  },
  // The hairline already opens the gap under the header, so the first label
  // does not add a full section gap on top of it.
  sectionAfterRule: {
    marginTop: 4,
  },
  heading: {
    fontWeight: 500,
    fontSize: labelSize,
    lineHeight: labelLine,
    letterSpacing: labelSize * 0.2,
    textTransform: 'uppercase',
    color: labelGray,
    marginBottom: headingGap,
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
    minWidth: 0,
    paddingRight: 10,
  },
  // Same size and line box as the body, so a single-line date or URL does not
  // stretch the title row. The column has a real width, so a long value wraps
  // inside it instead of running over the title or off the page.
  trailing: {
    fontSize: bodySize,
    lineHeight: bodyLine,
    color: metaGray,
    textAlign: 'right',
    flexGrow: 0,
    flexShrink: 0,
    width: '42%',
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
    marginTop: entryGap,
  },
  lineGap: {
    marginTop: lineGap,
  },
  bullets: {
    marginTop: titleToBullet,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletFollow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: lineGap,
  },
  bulletDot: {
    position: 'absolute',
    left: 0.5,
    top: bulletTop,
    width: bulletSize,
    height: bulletSize,
    borderRadius: bulletSize / 2,
    backgroundColor: '#44403C',
  },
  bulletText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    paddingLeft: 11,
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
  // Keep a label with the first line under it. One body line is enough;
  // a taller window would move a heading that still fits.
  return (
    <Text minPresenceAhead={bodySize * bodyLine} style={styles.heading}>
      {children}
    </Text>
  )
}

function Section({
  title,
  afterRule = false,
  children,
}: {
  title: string
  afterRule?: boolean
  children: ReactNode
}) {
  return (
    <View style={afterRule ? styles.sectionAfterRule : styles.section}>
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
          <PdfText key={index} style={index === 0 ? undefined : styles.lineGap}>
            {part.label !== null ? <Text style={styles.strong}>{part.label} </Text> : null}
            {part.skills}
          </PdfText>
        )
      })}
    </View>
  )
}

function BulletRow({ children, follow = false }: { children: ReactNode; follow?: boolean }) {
  return (
    <View style={follow ? styles.bulletFollow : styles.bulletRow} wrap={false}>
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
            <BulletRow key={index} follow={hasLead || index > 0}>
              {bullet}
            </BulletRow>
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
        role.dates !== null ? <PdfText style={styles.trailing}>{role.dates}</PdfText> : null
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
          <PdfText style={styles.trailing}>
            <Link src={project.url.href} style={styles.urlLink}>
              {project.url.text.replaceAll('/', '/\u00ad')}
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
          <PdfText style={styles.trailing}>{entry.graduated}</PdfText>
        ) : null
      }
      bullets={[]}
    />
  )
}

export function CvPdf({ document }: { document: CvDocument }) {
  const sections = cvSections(document)
  const lead =
    sections.header === null
      ? null
      : sections.skills !== null
        ? 'skills'
        : sections.experience !== null
          ? 'experience'
          : sections.projects !== null
            ? 'projects'
            : sections.education !== null
              ? 'education'
              : null

  return (
    <Document title={sections.header?.name ?? undefined}>
      <Page size="A4" style={styles.page} wrap>
        {sections.header !== null ? <HeaderBlock header={sections.header} /> : null}
        {sections.skills !== null ? (
          <Section title="Skills" afterRule={lead === 'skills'}>
            <Proficiencies lines={sections.skills} />
          </Section>
        ) : null}
        {sections.experience !== null ? (
          <Section title="Experience" afterRule={lead === 'experience'}>
            {sections.experience.map((role, index) => (
              <ExperienceBlock key={index} role={role} first={index === 0} />
            ))}
          </Section>
        ) : null}
        {sections.projects !== null ? (
          <Section title="Projects" afterRule={lead === 'projects'}>
            {sections.projects.map((project, index) => (
              <ProjectBlock key={index} project={project} first={index === 0} />
            ))}
          </Section>
        ) : null}
        {sections.education !== null ? (
          <Section title="Education" afterRule={lead === 'education'}>
            {sections.education.map((entry, index) => (
              <EducationBlock key={index} entry={entry} first={index === 0} />
            ))}
          </Section>
        ) : null}
      </Page>
    </Document>
  )
}
