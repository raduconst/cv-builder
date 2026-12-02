import { Document, Link, Page, Path, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import type { Style } from '@react-pdf/types'
import type { ReactNode } from 'react'
import type { CvDocument, CvHeader } from './document.ts'
import { PDF_SANS_FAMILY, PDF_SERIF_FAMILY } from './pdfFonts.ts'
import {
  cvSections,
  type ContactItem,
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

const bodySize = 13.45
const bodyLine = 1.64
const labelSize = 9.5
const labelLine = 1.2

// Words may wrap only where a space already exists.
function keepWholeWord(word: string) {
  return [{ string: word, hyphen: null }]
}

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
  title: {
    fontWeight: 400,
    fontSize: 15.4,
    lineHeight: 1.3,
    color: titleGray,
    marginTop: 11.5,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 15.7,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20.1,
    maxWidth: '100%',
  },
  mark: {
    marginRight: 5.8,
  },
  contactText: {
    fontSize: 11.5,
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
  summary: {
    // Keeps the measure a little under the full width, as in the reference.
    maxWidth: 475,
  },
  strong: {
    fontWeight: 600,
    color: ink,
  },
  meta: {
    fontSize: 11.2,
    lineHeight: 1.5,
    color: metaGray,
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
  techLine: {
    marginTop: 3,
  },
  entryGap: {
    marginTop: 4,
  },
  band: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 21,
  },
  bandHeading: {
    marginBottom: 13.7,
  },
  bandColumn: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  bandGap: {
    marginLeft: 16,
  },
  textLink: {
    color: bodyInk,
    textDecoration: 'none',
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

type ContactMarkName = 'location' | 'email' | 'phone'

// Filled glyphs drawn in the document. Each viewBox is cropped to its glyph
// so the icon boxes below carry the real proportions.
const contactMark: Record<
  ContactMarkName,
  { d: string; viewBox: string; width: number; height: number }
> = {
  location: {
    d: 'M172.3 501.7C27 291 0 269.4 0 192 0 86 86 0 192 0s192 86 192 192c0 77.4-27 99-172.3 309.7-9.5 13.8-29.9 13.8-39.4 0zM192 272c44.2 0 80-35.8 80-80s-35.8-80-80-80-80 35.8-80 80 35.8 80 80 80z',
    viewBox: '0 0 384 512',
    width: 8.6,
    height: 11.5,
  },
  email: {
    d: 'M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V400c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.6c0-5 5.7-7.8 9.7-4.7 22.4 17.4 52.1 39.5 154.1 113.6 21.1 15.4 56.7 47.8 92.2 47.6 35.7.3 72-32.8 92.3-47.6 102-74.1 131.6-96.3 154-113.7zM256 320c23.2.4 56.6-29.2 73.4-41.4 132.7-96.3 142.8-104.7 173.4-128.7 5.8-4.5 9.2-11.5 9.2-18.9v-19c0-26.5-21.5-48-48-48H48C21.5 64 0 85.5 0 112v19c0 7.4 3.4 14.3 9.2 18.9 30.6 23.9 40.7 32.4 173.4 128.7 16.8 12.2 50.2 41.8 73.4 41.4z',
    viewBox: '0 64 512 384',
    width: 11.5,
    height: 8.6,
  },
  phone: {
    d: 'M493.4 24.6l-104-24c-11.3-2.6-22.9 3.3-27.5 13.9l-48 112c-4.2 9.8-1.4 21.3 6.9 28l60.6 49.6c-36 76.7-98.9 140.5-177.2 177.2l-49.6-60.6c-6.8-8.3-18.2-11.1-28-6.9l-112 48C3.9 366.5-2 378.1.6 389.4l24 104C27.1 504.2 36.7 512 48 512c256.1 0 464-207.5 464-464 0-11.2-7.7-20.9-18.6-23.4z',
    viewBox: '0 0 512 512',
    width: 11.5,
    height: 11.5,
  },
}

function ContactMark({ name }: { name: ContactMarkName }) {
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

// Sections already emit location, then email, then phone, dropping empties.
function markedContact(items: readonly ContactItem[], source: CvHeader) {
  const expected = (
    [
      ['location', source.location],
      ['email', source.email],
      ['phone', source.phone],
    ] as const
  ).flatMap(([name, value]) => {
    const text = value.trim()
    return text === '' ? [] : [{ name, text }]
  })

  return items.map((item, index) => ({
    item,
    name: expected[index]?.text === item.text ? expected[index].name : 'location',
  }))
}

function ContactRow({ items, source }: { items: readonly ContactItem[]; source: CvHeader }) {
  return (
    <View style={styles.contactRow}>
      {markedContact(items, source).map(({ item, name }, index) => (
        <View key={index} style={styles.contactItem}>
          <ContactMark name={name} />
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

function HeaderBlock({ header, source }: { header: HeaderView; source: CvHeader }) {
  return (
    <View>
      {header.name !== null ? <PdfText style={styles.name}>{header.name}</PdfText> : null}
      {header.title !== null ? <PdfText style={styles.title}>{header.title}</PdfText> : null}
      {header.contact.length > 0 ? <ContactRow items={header.contact} source={source} /> : null}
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

function ExperienceBlock({ role, first }: { role: ExperienceView; first: boolean }) {
  const lead = [role.role, role.company].filter((part): part is string => part !== null)
  const hasLead = lead.length > 0 || role.location !== null || role.dates !== null
  const bullets = role.bullets.map((bullet, index) => <BulletRow key={index}>{bullet}</BulletRow>)
  const technologies =
    role.technologies !== null ? (
      <PdfText style={styles.techLine}>
        <Text style={styles.meta}>Technologies: </Text>
        <Text style={styles.meta}>{role.technologies}</Text>
      </PdfText>
    ) : null

  // A role's heading never sits alone at the foot of a page: it travels with
  // its first bullet, and the technologies line travels with the last bullet.
  const withTech = technologies !== null
  const headBullets = bullets.slice(0, 1)
  const tailBullets = withTech ? bullets.slice(1).slice(-1) : []
  const middleBullets = bullets.slice(1, withTech ? -1 : undefined)

  return (
    <View style={first ? styles.role : styles.roleGap}>
      <View wrap={false}>
        {hasLead ? (
          <View style={styles.split}>
            <View style={styles.grow}>
              {lead.length > 0 ? (
                <PdfText style={styles.strong}>{lead.join(' · ')}</PdfText>
              ) : null}
              {role.location !== null ? (
                <PdfText style={styles.meta}>{role.location}</PdfText>
              ) : null}
            </View>
            {role.dates !== null ? <PdfText style={styles.dates}>{role.dates}</PdfText> : null}
          </View>
        ) : null}
        {headBullets.length > 0 ? <View style={styles.bullets}>{headBullets}</View> : null}
        {bullets.length <= 1 ? technologies : null}
      </View>
      {middleBullets.length > 0 ? <View>{middleBullets}</View> : null}
      {tailBullets.length > 0 ? (
        <View wrap={false}>
          {tailBullets}
          {technologies}
        </View>
      ) : null}
    </View>
  )
}

// Credential, institution and years run inline, joined only where both sides exist.
function EducationBlock({ entry, first }: { entry: EducationView; first: boolean }) {
  const rest = [entry.institution, entry.years].filter((part): part is string => part !== null)
  const tail = rest.map((part, index) => `${entry.credential !== null || index > 0 ? ' · ' : ''}${part}`)
  return (
    <View style={first ? undefined : styles.entryGap} wrap={false}>
      <PdfText>
        {entry.credential !== null ? <Text style={styles.strong}>{entry.credential}</Text> : null}
        {tail.join('')}
      </PdfText>
    </View>
  )
}

function LinkLines({ links }: { links: readonly LinkView[] }) {
  return (
    <View>
      {links.map((link, index) => (
        <PdfText key={index}>
          {link.href === null ? (
            link.label
          ) : (
            <Link src={link.href} style={styles.textLink}>
              {link.label}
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
        <PdfText key={index}>{line}</PdfText>
      ))}
    </View>
  )
}

function ClosingBand({
  links,
  expertise,
  languages,
}: {
  links: readonly LinkView[] | null
  expertise: readonly string[] | null
  languages: readonly string[] | null
}) {
  const columns = [
    links === null ? null : { title: 'Links', body: <LinkLines links={links} /> },
    expertise === null ? null : { title: 'Expertise', body: <StackedLines lines={expertise} /> },
    languages === null ? null : { title: 'Languages', body: <StackedLines lines={languages} /> },
  ].flatMap((column) => (column === null ? [] : [column]))

  if (columns.length === 0) return null

  return (
    <View style={styles.band} wrap={false}>
      {columns.map((column, index) => (
        <View
          key={column.title}
          style={index === 0 ? styles.bandColumn : [styles.bandColumn, styles.bandGap]}
        >
          <Text style={[styles.heading, styles.bandHeading]}>{column.title}</Text>
          {column.body}
        </View>
      ))}
    </View>
  )
}

export function CvPdf({ document }: { document: CvDocument }) {
  const sections = cvSections(document)

  return (
    <Document title={sections.header?.name ?? undefined}>
      <Page size="A4" style={styles.page}>
        {sections.header !== null ? (
          <HeaderBlock header={sections.header} source={document.header} />
        ) : null}
        {sections.summary !== null ? (
          <Section title="Summary">
            <PdfText style={styles.summary}>{sections.summary}</PdfText>
          </Section>
        ) : null}
        {sections.technicalProficiencies !== null ? (
          <Section title="Technical proficiencies">
            <Proficiencies lines={sections.technicalProficiencies} />
          </Section>
        ) : null}
        {sections.experience !== null ? (
          <Section title="Experience">
            {sections.experience.map((role, index) => (
              <ExperienceBlock key={index} role={role} first={index === 0} />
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
        <ClosingBand
          links={sections.links}
          expertise={sections.expertise}
          languages={sections.languages}
        />
      </Page>
    </Document>
  )
}
