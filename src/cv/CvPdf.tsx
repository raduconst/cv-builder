import { Document, Font, Link, Page, Path, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import type { Style } from '@react-pdf/types'
import type { ReactNode } from 'react'
import type { CvDocument } from './document.ts'
import { PDF_SANS_FAMILY, PDF_SERIF_FAMILY } from './pdfFonts.ts'
import {
  cvSections,
  type ContactItem,
  type ContactKind,
  type EducationView,
  type ExperienceView,
  type HeaderView,
  type LinkView,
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
    fontSize: 18,
    lineHeight: 1.15,
    color: ink,
  },
  title: {
    marginTop: 3,
    fontSize: 10.5,
    lineHeight: 1.3,
    color: titleGray,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 13,
    maxWidth: '100%',
  },
  mark: {
    marginRight: 4,
  },
  contactText: {
    fontSize: 8,
    lineHeight: 1.3,
    color: titleGray,
    flexShrink: 1,
  },
  contactLink: {
    color: titleGray,
    textDecoration: 'none',
  },
  rule: {
    height: 0.7,
    backgroundColor: ruleGray,
    marginTop: 10,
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
  meta: {
    color: metaGray,
  },
  techLine: {
    marginTop: lineGap,
    color: metaGray,
  },
  band: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bandColumn: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  bandGap: {
    marginLeft: 12,
  },
  textLink: {
    color: bodyInk,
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

// Filled glyphs drawn in the document. Each viewBox is cropped to its glyph
// so the icon boxes below carry the real proportions.
const contactMark: Record<
  ContactKind,
  { d: string; viewBox: string; width: number; height: number }
> = {
  location: {
    d: 'M172.3 501.7C27 291 0 269.4 0 192 0 86 86 0 192 0s192 86 192 192c0 77.4-27 99-172.3 309.7-9.5 13.8-29.9 13.8-39.4 0zM192 272c44.2 0 80-35.8 80-80s-35.8-80-80-80-80 35.8-80 80 35.8 80 80 80z',
    viewBox: '0 0 384 512',
    width: 6,
    height: 8,
  },
  email: {
    d: 'M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z',
    viewBox: '0 64 512 384',
    width: 8,
    height: 6,
  },
  phone: {
    d: 'M493.4 24.6l-104-24c-11.3-2.6-22.9 3.3-27.5 13.9l-48 112c-4.2 9.8-1.4 21.3 6.9 28l60.6 49.6c-36 76.7-98.9 140.5-177.2 177.2l-49.6-60.6c-6.8-8.3-18.2-11.1-28-6.9l-112 48C3.9 366.5-2 378.1.6 389.4l24 104C27.1 504.2 36.7 512 48 512c256.1 0 464-207.5 464-464 0-11.2-7.7-20.9-18.6-23.4z',
    viewBox: '0 0 512 512',
    width: 7.5,
    height: 7.5,
  },
}

function ContactMark({ name }: { name: ContactKind }) {
  const mark = contactMark[name]
  return (
    <Svg width={mark.width} height={mark.height} viewBox={mark.viewBox} style={styles.mark}>
      <Path
        d={mark.d}
        fill={titleGray}
        fillRule={name === 'phone' ? 'nonzero' : 'evenodd'}
        transform={name === 'phone' ? 'translate(512 0) scale(-1 1)' : undefined}
      />
    </Svg>
  )
}

function ContactRow({ items }: { items: readonly ContactItem[] }) {
  return (
    <View style={styles.contactRow}>
      {items.map((item, index) => (
        <View key={index} style={styles.contactItem}>
          <ContactMark name={item.kind} />
          <PdfText style={styles.contactText}>
            {item.href === null ? (
              item.text
            ) : (
              <Link src={item.href} style={styles.contactLink}>
                {item.text}
              </Link>
            )}
          </PdfText>
        </View>
      ))}
    </View>
  )
}

function HeaderBlock({ header }: { header: HeaderView }) {
  return (
    <View>
      {header.name !== null ? <PdfText style={styles.name}>{header.name}</PdfText> : null}
      {header.title !== null ? <PdfText style={styles.title}>{header.title}</PdfText> : null}
      {header.contact.length > 0 ? <ContactRow items={header.contact} /> : null}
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
  sub = null,
  after = null,
}: {
  first: boolean
  leading: string | null
  trailing: ReactNode
  bullets: readonly string[]
  sub?: string | null
  after?: string | null
}) {
  const hasLead = leading !== null || trailing !== null || sub !== null
  const [firstBullet, ...rest] = bullets
  const following = hasLead ? rest : bullets

  return (
    <View style={first ? styles.role : styles.roleGap}>
      {hasLead ? (
        <View wrap={false}>
          <View style={styles.split}>
            <View style={styles.grow}>
              {leading !== null ? <PdfText style={styles.strong}>{leading}</PdfText> : null}
              {sub !== null ? <PdfText style={styles.meta}>{sub}</PdfText> : null}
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
      {after !== null ? (
        <PdfText style={styles.techLine}>Technologies: {after}</PdfText>
      ) : null}
    </View>
  )
}

function ExperienceBlock({ role, first }: { role: ExperienceView; first: boolean }) {
  return (
    <EntryBlock
      first={first}
      leading={role.headline}
      sub={role.location}
      trailing={
        role.dates !== null ? <PdfText style={styles.trailing}>{role.dates}</PdfText> : null
      }
      bullets={role.bullets}
      after={role.technologies}
    />
  )
}

// Credential in bold, then institution and years, as in the design.
function EducationBlock({ entry, first }: { entry: EducationView; first: boolean }) {
  return (
    <View style={first ? undefined : styles.roleGap} wrap={false}>
      <PdfText>
        {entry.credential !== null ? <Text style={styles.strong}>{entry.credential}</Text> : null}
        {entry.rest !== null ? `${entry.credential !== null ? ' \u00b7 ' : ''}${entry.rest}` : null}
      </PdfText>
    </View>
  )
}

function LinkLines({ links }: { links: readonly LinkView[] }) {
  return (
    <View>
      {links.map((link, index) => (
        <PdfText key={index} style={index === 0 ? undefined : styles.lineGap}>
          {link.href === null ? (
            link.text
          ) : (
            <Link src={link.href} style={styles.textLink}>
              {link.text.replaceAll('/', '/\u00ad')}
            </Link>
          )}
        </PdfText>
      ))}
    </View>
  )
}

function StackedLines({ lines }: { lines: readonly string[] }) {
  return (
    <View>
      {lines.map((line, index) => (
        <PdfText key={index} style={index === 0 ? undefined : styles.lineGap}>
          {line}
        </PdfText>
      ))}
    </View>
  )
}

// Links, expertise and languages sit side by side at the foot, as in the design.
function ClosingBand({
  links,
  expertise,
  languages,
  afterRule,
}: {
  links: readonly LinkView[] | null
  expertise: readonly string[] | null
  languages: readonly string[] | null
  afterRule: boolean
}) {
  const columns = [
    links === null ? null : { title: 'Links', body: <LinkLines links={links} /> },
    expertise === null ? null : { title: 'Expertise', body: <StackedLines lines={expertise} /> },
    languages === null ? null : { title: 'Languages', body: <StackedLines lines={languages} /> },
  ].flatMap((column) => (column === null ? [] : [column]))

  if (columns.length === 0) return null

  return (
    <View style={[afterRule ? styles.sectionAfterRule : styles.section, styles.band]} wrap={false}>
      {columns.map((column, index) => (
        <View
          key={column.title}
          style={index === 0 ? styles.bandColumn : [styles.bandColumn, styles.bandGap]}
        >
          <Heading>{column.title}</Heading>
          {column.body}
        </View>
      ))}
    </View>
  )
}

type SectionKey = 'summary' | 'proficiencies' | 'experience' | 'education' | 'band'

export function CvPdf({ document }: { document: CvDocument }) {
  const sections = cvSections(document)
  const present: Record<SectionKey, boolean> = {
    summary: sections.summary !== null,
    proficiencies: sections.technicalProficiencies !== null,
    experience: sections.experience !== null,
    education: sections.education !== null,
    band:
      sections.links !== null || sections.expertise !== null || sections.languages !== null,
  }
  const order: SectionKey[] = ['summary', 'proficiencies', 'experience', 'education', 'band']
  // Only the first section under the header rule uses the shorter gap.
  const lead = sections.header === null ? null : (order.find((key) => present[key]) ?? null)

  return (
    <Document title={sections.header?.name ?? undefined}>
      <Page size="A4" style={styles.page} wrap>
        {sections.header !== null ? <HeaderBlock header={sections.header} /> : null}
        {sections.summary !== null ? (
          <Section title="Summary" afterRule={lead === 'summary'}>
            <PdfText>{sections.summary}</PdfText>
          </Section>
        ) : null}
        {sections.technicalProficiencies !== null ? (
          <Section title="Technical proficiencies" afterRule={lead === 'proficiencies'}>
            <Proficiencies lines={sections.technicalProficiencies} />
          </Section>
        ) : null}
        {sections.experience !== null ? (
          <Section title="Experience" afterRule={lead === 'experience'}>
            {sections.experience.map((role, index) => (
              <ExperienceBlock key={index} role={role} first={index === 0} />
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
        <ClosingBand
          links={sections.links}
          expertise={sections.expertise}
          languages={sections.languages}
          afterRule={lead === 'band'}
        />
      </Page>
    </Document>
  )
}
