import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { CvDocument } from '../cv/document.ts'
import {
  appendBullet,
  appendEducation,
  appendLink,
  appendProficiency,
  appendProject,
  appendProjectBullet,
  appendRole,
  composeGraduation,
  moveBullet,
  moveEducation,
  moveLink,
  moveProficiency,
  moveProject,
  moveProjectBullet,
  moveRole,
  parseGraduation,
  removeBullet,
  removeEducation,
  removeLink,
  removeProficiency,
  removeProject,
  removeProjectBullet,
  removeRole,
  setEducationField,
  setHeaderField,
  setLinkUrl,
  setProficiencyField,
  setProjectField,
  setRoleEnd,
  setRoleField,
  setRoleStart,
} from './editDocument.ts'
import { MONTHS, PRESENT, parseJobDate } from './jobDate.ts'

type Edit = (update: (current: CvDocument) => CvDocument) => void

interface DateDraft {
  month: string
  year: string
}

// A half-chosen month or year stays here so the control can show it.
// The document string stays "" until both parts exist. Present has no parts,
// and an unrecognized end is left stored until one of these controls changes.
function shownJobDate(stored: string, draft: DateDraft | undefined): DateDraft {
  if (draft !== undefined) return draft
  const parsed = parseJobDate(stored)
  if (parsed === PRESENT || parsed === 'unrecognized') {
    return { month: '', year: '' }
  }
  return parsed
}

// A half-typed year stays here so the control can show it.
// A bare four-digit year leaves the month empty. A month plus that year
// stores "June 2019". A year with no month stores the year. There is no Present.
function shownGraduation(
  stored: string,
  draft: DateDraft | undefined,
): DateDraft {
  if (draft !== undefined) return draft
  return parseGraduation(stored)
}

function replaceAt(
  items: readonly string[],
  index: number,
  value: string,
): string[] {
  return items.map((item, itemIndex) => (itemIndex === index ? value : item))
}

function replaceBullet(
  document: CvDocument,
  roleId: string,
  index: number,
  value: string,
): CvDocument {
  return {
    ...document,
    experience: document.experience.map((role) => {
      if (role.id !== roleId) return role
      return { ...role, bullets: replaceAt(role.bullets, index, value) }
    }),
  }
}

function replaceProjectBullet(
  document: CvDocument,
  projectId: string,
  index: number,
  value: string,
): CvDocument {
  return {
    ...document,
    projects: document.projects.map((project) => {
      if (project.id !== projectId) return project
      return {
        ...project,
        bullets: replaceAt(project.bullets, index, value),
      }
    }),
  }
}

function createId(): string {
  return crypto.randomUUID()
}

function focusAfterId(
  items: readonly { id: string }[],
  id: string,
  controlId: (id: string) => string,
  addId: string,
): string {
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) return addId
  const next = items[index + 1]
  if (next !== undefined) return controlId(next.id)
  const previous = items[index - 1]
  if (previous !== undefined) return controlId(previous.id)
  return addId
}

function focusAfterIndex(
  length: number,
  index: number,
  controlId: (index: number) => string,
  addId: string,
): string {
  if (length <= 1) return addId
  if (index < length - 1) return controlId(index)
  return controlId(index - 1)
}

function omitDraft(
  drafts: Record<string, DateDraft>,
  id: string,
): Record<string, DateDraft> {
  if (!(id in drafts)) return drafts
  const next = { ...drafts }
  delete next[id]
  return next
}

function bulletFieldId(roleId: string, index: number): string {
  return `bullet-${roleId}-${index}`
}

function projectBulletFieldId(projectId: string, index: number): string {
  return `project-bullet-${projectId}-${index}`
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" width="20" height="20">
      <path
        d={open ? 'M5 8l5 5 5-5' : 'M5 12l5-5 5 5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16">
      <path
        d="M10 4v12M6 12l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16">
      <path
        d="M4.5 6.5h11M8 6.5V4.5h4v2M7 6.5l.7 9h4.6l.7-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16">
      <path
        d="M6 6l8 8M14 6l-8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TextField({
  id,
  field,
  label,
  value,
  disabled = false,
  onChange,
}: {
  id?: string
  field: string
  label: string
  value: string
  disabled?: boolean
  onChange: (value: string) => void
}) {
  return (
    <label data-field={field}>
      {label}
      <input
        id={id}
        type="text"
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      />
    </label>
  )
}

function MonthField({
  field,
  label,
  value,
  disabled = false,
  onChange,
}: {
  field: string
  label: string
  value: string
  disabled?: boolean
  onChange: (month: string) => void
}) {
  return (
    <label data-field={field}>
      {label}
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      >
        <option value="">—</option>
        {MONTHS.map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
    </label>
  )
}

// Up, Down, and Remove in one row. "entry" sits at the bottom of an entry
// card. "compact" sits beside a single input.
function RowActions({
  group,
  index,
  count,
  variant = 'entry',
  onMove,
  onRemove,
}: {
  group: string
  index: number
  count: number
  variant?: 'entry' | 'compact'
  onMove: (direction: 'up' | 'down') => void
  onRemove: () => void
}) {
  return (
    <div className={`row-actions row-actions--${variant}`}>
      <button
        type="button"
        className="editor-move editor-move-up"
        aria-label={`Move ${group} up`}
        disabled={index === 0}
        onClick={() => {
          onMove('up')
        }}
      >
        Up
      </button>
      <button
        type="button"
        className="editor-move editor-move-down"
        aria-label={`Move ${group} down`}
        disabled={index === count - 1}
        onClick={() => {
          onMove('down')
        }}
      >
        <ArrowDownIcon />
        Down
      </button>
      <button
        type="button"
        className="editor-remove"
        aria-label={`Remove ${group}`}
        onClick={onRemove}
      >
        <TrashIcon />
        Remove
      </button>
    </div>
  )
}

// "block" is the full-width Add action. "inline" is the compact, left-aligned
// one used for bullets.
function AddButton({
  id,
  label,
  variant = 'block',
  onClick,
}: {
  id: string
  label: string
  variant?: 'block' | 'inline'
  onClick: () => void
}) {
  const className = variant === 'inline' ? 'editor-add-inline' : 'editor-add'
  return (
    <button type="button" id={id} className={className} onClick={onClick}>
      <span aria-hidden="true">+</span> {label}
    </button>
  )
}

// Open or closed is editor chrome. It never writes the document.
// The body is left out while closed. A display rule on the card must not
// keep the fields on the page.
function EditorCard({
  title,
  titleId,
  children,
}: {
  title: string
  titleId?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(true)
  const generatedTitleId = useId()
  const headingId = titleId ?? generatedTitleId
  const bodyId = useId()

  return (
    <section className="editor-card editor-section" aria-labelledby={headingId}>
      <div className="editor-card-header">
        <h2 id={headingId} className="editor-card-title">
          {title}
        </h2>
        <button
          type="button"
          className="editor-collapse"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? 'Collapse' : 'Expand'} ${title}`}
          onClick={() => {
            setOpen((current) => !current)
          }}
        >
          <ChevronIcon open={open} />
        </button>
      </div>
      {open ? (
        <div id={bodyId} className="editor-card-body editor-section">
          {children}
        </div>
      ) : null}
    </section>
  )
}

function BulletBlock({
  bullets,
  controlId,
  addId,
  onChange,
  onMove,
  onRemove,
  onAdd,
  queueFocus,
}: {
  bullets: readonly string[]
  controlId: (index: number) => string
  addId: string
  onChange: (index: number, value: string) => void
  onMove: (index: number, direction: 'up' | 'down') => void
  onRemove: (index: number) => void
  onAdd: () => void
  queueFocus: (id: string) => void
}) {
  return (
    <div className="editor-bullets">
      <div className="editor-field-caption">Bullets</div>
      {bullets.map((bullet, bulletIndex) => (
        <div className="editor-bullet" key={bulletIndex}>
          <input
            id={controlId(bulletIndex)}
            type="text"
            aria-label="Bullet"
            value={bullet}
            onChange={(event) => {
              onChange(bulletIndex, event.target.value)
            }}
          />
          <button
            type="button"
            className="editor-move editor-move-up"
            aria-label="Move bullet up"
            disabled={bulletIndex === 0}
            onClick={() => {
              onMove(bulletIndex, 'up')
            }}
          >
            Up
          </button>
          <button
            type="button"
            className="editor-move editor-move-down"
            aria-label="Move bullet down"
            disabled={bulletIndex === bullets.length - 1}
            onClick={() => {
              onMove(bulletIndex, 'down')
            }}
          >
            <ArrowDownIcon />
            Down
          </button>
          <button
            type="button"
            className="editor-remove editor-bullet-remove"
            aria-label="Remove bullet"
            onClick={() => {
              queueFocus(
                focusAfterIndex(bullets.length, bulletIndex, controlId, addId),
              )
              onRemove(bulletIndex)
            }}
          >
            <CloseIcon />
          </button>
        </div>
      ))}
      <AddButton id={addId} label="Add bullet" variant="inline" onClick={onAdd} />
    </div>
  )
}

function HeaderSection({
  header,
  onDocument,
  queueFocus,
}: {
  header: CvDocument['header']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  const links = header.links

  function change(field: 'name' | 'email', value: string) {
    onDocument((current) => setHeaderField(current, field, value))
  }

  return (
    <EditorCard title="Header">
      <TextField
        field="name"
        label="Name"
        value={header.name}
        onChange={(value) => {
          change('name', value)
        }}
      />
      <TextField
        field="email"
        label="Email"
        value={header.email}
        onChange={(value) => {
          change('email', value)
        }}
      />
      {links.map((link, index) => (
        <div className="editor-entry" data-field="url" key={link.id}>
          <label htmlFor={`link-${link.id}-url`}>
            URL
            <input
              id={`link-${link.id}-url`}
              type="text"
              value={link.url}
              onChange={(event) => {
                const value = event.target.value
                onDocument((current) => setLinkUrl(current, link.id, value))
              }}
            />
          </label>
          <RowActions
            group="link"
            index={index}
            count={links.length}
            onMove={(direction) => {
              onDocument((current) => moveLink(current, link.id, direction))
            }}
            onRemove={() => {
              queueFocus(
                focusAfterId(
                  links,
                  link.id,
                  (id) => `link-${id}-url`,
                  'add-link',
                ),
              )
              onDocument((current) => removeLink(current, link.id))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-link"
        label="Add link"
        onClick={() => {
          onDocument((current) => appendLink(current, createId))
        }}
      />
    </EditorCard>
  )
}

function SkillsSection({
  items,
  onDocument,
  queueFocus,
}: {
  items: CvDocument['technicalProficiencies']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <EditorCard title="Skills">
      {items.map((item, index) => (
        <div className="editor-entry" key={item.id}>
          <div className="editor-field-group editor-field-group--halves">
            <TextField
              id={`proficiency-${item.id}-label`}
              field="label"
              label="Label"
              value={item.label}
              onChange={(value) => {
                onDocument((current) =>
                  setProficiencyField(current, item.id, 'label', value),
                )
              }}
            />
            <TextField
              field="skills"
              label="Skills"
              value={item.skills}
              onChange={(value) => {
                onDocument((current) =>
                  setProficiencyField(current, item.id, 'skills', value),
                )
              }}
            />
          </div>
          <RowActions
            group="skill group"
            index={index}
            count={items.length}
            onMove={(direction) => {
              onDocument((current) =>
                moveProficiency(current, item.id, direction),
              )
            }}
            onRemove={() => {
              queueFocus(
                focusAfterId(
                  items,
                  item.id,
                  (id) => `proficiency-${id}-label`,
                  'add-proficiency',
                ),
              )
              onDocument((current) => removeProficiency(current, item.id))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-proficiency"
        label="Add skill group"
        onClick={() => {
          onDocument((current) => appendProficiency(current, createId))
        }}
      />
    </EditorCard>
  )
}

function ExperienceSection({
  roles,
  startDrafts,
  endDrafts,
  onDocument,
  onStart,
  onEnd,
  onPresent,
  onRemoveRole,
  queueFocus,
}: {
  roles: CvDocument['experience']
  startDrafts: Record<string, DateDraft>
  endDrafts: Record<string, DateDraft>
  onDocument: Edit
  onStart: (roleId: string, month: string, year: string) => void
  onEnd: (roleId: string, month: string, year: string) => void
  onPresent: (
    roleId: string,
    present: boolean,
    month: string,
    year: string,
  ) => void
  onRemoveRole: (roleId: string) => void
  queueFocus: (id: string) => void
}) {
  return (
    <EditorCard title="Experience">
      {roles.map((role, index) => {
        const start = shownJobDate(role.start, startDrafts[role.id])
        const end = shownJobDate(role.end, endDrafts[role.id])
        const present = role.end === PRESENT
        return (
          <div className="editor-entry editor-entry--experience" key={role.id}>
            <div className="editor-field-group editor-field-group--role-company">
              <TextField
                id={`role-${role.id}-role`}
                field="role"
                label="Role"
                value={role.role}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'role', value),
                  )
                }}
              />
              <TextField
                field="company"
                label="Company"
                value={role.company}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'company', value),
                  )
                }}
              />
            </div>
            <div className="editor-field-group editor-field-group--location-start">
              <TextField
                field="location"
                label="Location"
                value={role.location}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'location', value),
                  )
                }}
              />
              <MonthField
                field="start-month"
                label="Start month"
                value={start.month}
                onChange={(month) => {
                  onStart(role.id, month, start.year)
                }}
              />
              <TextField
                field="start-year"
                label="Start year"
                value={start.year}
                onChange={(year) => {
                  onStart(role.id, start.month, year)
                }}
              />
            </div>
            <div className="editor-field-group editor-field-group--end-present">
              <MonthField
                field="end-month"
                label="End month"
                value={end.month}
                disabled={present}
                onChange={(month) => {
                  onEnd(role.id, month, end.year)
                }}
              />
              <TextField
                field="end-year"
                label="End year"
                value={end.year}
                disabled={present}
                onChange={(year) => {
                  onEnd(role.id, end.month, year)
                }}
              />
              <label className="editor-present" data-field="present">
                <input
                  type="checkbox"
                  checked={present}
                  onChange={(event) => {
                    onPresent(
                      role.id,
                      event.target.checked,
                      end.month,
                      end.year,
                    )
                  }}
                />
                Present
              </label>
            </div>
            <BulletBlock
              bullets={role.bullets}
              controlId={(bulletIndex) => bulletFieldId(role.id, bulletIndex)}
              addId={`add-bullet-${role.id}`}
              onChange={(bulletIndex, value) => {
                onDocument((current) =>
                  replaceBullet(current, role.id, bulletIndex, value),
                )
              }}
              onMove={(bulletIndex, direction) => {
                onDocument((current) =>
                  moveBullet(current, role.id, bulletIndex, direction),
                )
              }}
              onRemove={(bulletIndex) => {
                onDocument((current) =>
                  removeBullet(current, role.id, bulletIndex),
                )
              }}
              onAdd={() => {
                onDocument((current) => appendBullet(current, role.id))
              }}
              queueFocus={queueFocus}
            />
            <RowActions
              group="role"
              index={index}
              count={roles.length}
              onMove={(direction) => {
                onDocument((current) => moveRole(current, role.id, direction))
              }}
              onRemove={() => {
                onRemoveRole(role.id)
              }}
            />
          </div>
        )
      })}
      <AddButton
        id="add-role"
        label="Add role"
        onClick={() => {
          onDocument((current) => appendRole(current, createId))
        }}
      />
    </EditorCard>
  )
}

function ProjectsSection({
  projects,
  onDocument,
  queueFocus,
}: {
  projects: CvDocument['projects']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <EditorCard title="Projects">
      {projects.map((project, index) => (
        <div className="editor-entry" key={project.id}>
          <div className="editor-field-group editor-field-group--role-company">
            <TextField
              id={`project-${project.id}-title`}
              field="title"
              label="Title"
              value={project.title}
              onChange={(value) => {
                onDocument((current) =>
                  setProjectField(current, project.id, 'title', value),
                )
              }}
            />
            <TextField
              field="url"
              label="URL"
              value={project.url}
              onChange={(value) => {
                onDocument((current) =>
                  setProjectField(current, project.id, 'url', value),
                )
              }}
            />
          </div>
          <BulletBlock
            bullets={project.bullets}
            controlId={(bulletIndex) =>
              projectBulletFieldId(project.id, bulletIndex)
            }
            addId={`add-project-bullet-${project.id}`}
            onChange={(bulletIndex, value) => {
              onDocument((current) =>
                replaceProjectBullet(current, project.id, bulletIndex, value),
              )
            }}
            onMove={(bulletIndex, direction) => {
              onDocument((current) =>
                moveProjectBullet(current, project.id, bulletIndex, direction),
              )
            }}
            onRemove={(bulletIndex) => {
              onDocument((current) =>
                removeProjectBullet(current, project.id, bulletIndex),
              )
            }}
            onAdd={() => {
              onDocument((current) => appendProjectBullet(current, project.id))
            }}
            queueFocus={queueFocus}
          />
          <RowActions
            group="project"
            index={index}
            count={projects.length}
            onMove={(direction) => {
              onDocument((current) =>
                moveProject(current, project.id, direction),
              )
            }}
            onRemove={() => {
              queueFocus(
                focusAfterId(
                  projects,
                  project.id,
                  (id) => `project-${id}-title`,
                  'add-project',
                ),
              )
              onDocument((current) => removeProject(current, project.id))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-project"
        label="Add project"
        onClick={() => {
          onDocument((current) => appendProject(current, createId))
        }}
      />
    </EditorCard>
  )
}

function EducationSection({
  entries,
  graduationDrafts,
  onDocument,
  onGraduation,
  onRemove,
}: {
  entries: CvDocument['education']
  graduationDrafts: Record<string, DateDraft>
  onDocument: Edit
  onGraduation: (entryId: string, month: string, year: string) => void
  onRemove: (entryId: string) => void
}) {
  return (
    <EditorCard title="Education">
      {entries.map((entry, index) => {
        const graduated = shownGraduation(
          entry.graduated,
          graduationDrafts[entry.id],
        )
        return (
          <div className="editor-entry" key={entry.id}>
            <div className="editor-field-group editor-field-group--halves">
              <TextField
                field="institution"
                label="Institution"
                value={entry.institution}
                onChange={(value) => {
                  onDocument((current) =>
                    setEducationField(current, entry.id, 'institution', value),
                  )
                }}
              />
              <TextField
                id={`education-${entry.id}-credential`}
                field="credential"
                label="Credential"
                value={entry.credential}
                onChange={(value) => {
                  onDocument((current) =>
                    setEducationField(current, entry.id, 'credential', value),
                  )
                }}
              />
            </div>
            <div className="editor-field-group editor-field-group--graduated">
              <MonthField
                field="graduated-month"
                label="Graduation month"
                value={graduated.month}
                onChange={(month) => {
                  onGraduation(entry.id, month, graduated.year)
                }}
              />
              <TextField
                field="graduated-year"
                label="Graduation year"
                value={graduated.year}
                onChange={(year) => {
                  onGraduation(entry.id, graduated.month, year)
                }}
              />
            </div>
            <RowActions
              group="education"
              index={index}
              count={entries.length}
              onMove={(direction) => {
                onDocument((current) =>
                  moveEducation(current, entry.id, direction),
                )
              }}
              onRemove={() => {
                onRemove(entry.id)
              }}
            />
          </div>
        )
      })}
      <AddButton
        id="add-education"
        label="Add education"
        onClick={() => {
          onDocument((current) => appendEducation(current, createId))
        }}
      />
    </EditorCard>
  )
}

export function CvEditor({
  document,
  onDocument,
}: {
  document: CvDocument
  onDocument: Edit
}) {
  const [startDrafts, setStartDrafts] = useState<Record<string, DateDraft>>({})
  const [endDrafts, setEndDrafts] = useState<Record<string, DateDraft>>({})
  const [graduationDrafts, setGraduationDrafts] = useState<
    Record<string, DateDraft>
  >({})
  const pendingFocus = useRef<string | null>(null)

  useEffect(() => {
    const id = pendingFocus.current
    if (id === null) return
    pendingFocus.current = null
    window.document.getElementById(id)?.focus()
  }, [document])

  function queueFocus(id: string) {
    pendingFocus.current = id
  }

  function remember(
    setDrafts: (
      update: (drafts: Record<string, DateDraft>) => Record<string, DateDraft>,
    ) => void,
    id: string,
    month: string,
    year: string,
  ) {
    setDrafts((drafts) => ({ ...drafts, [id]: { month, year } }))
  }

  return (
    <form
      className="editor-form"
      onSubmit={(event) => {
        event.preventDefault()
      }}
    >
      <HeaderSection
        header={document.header}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <SkillsSection
        items={document.technicalProficiencies}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <ExperienceSection
        roles={document.experience}
        startDrafts={startDrafts}
        endDrafts={endDrafts}
        onDocument={onDocument}
        onStart={(roleId, month, year) => {
          remember(setStartDrafts, roleId, month, year)
          onDocument((current) => setRoleStart(current, roleId, month, year))
        }}
        onEnd={(roleId, month, year) => {
          remember(setEndDrafts, roleId, month, year)
          onDocument((current) =>
            setRoleEnd(current, roleId, false, month, year),
          )
        }}
        onPresent={(roleId, present, month, year) => {
          remember(setEndDrafts, roleId, month, year)
          onDocument((current) =>
            setRoleEnd(current, roleId, present, month, year),
          )
        }}
        onRemoveRole={(roleId) => {
          setStartDrafts((drafts) => omitDraft(drafts, roleId))
          setEndDrafts((drafts) => omitDraft(drafts, roleId))
          queueFocus(
            focusAfterId(
              document.experience,
              roleId,
              (id) => `role-${id}-role`,
              'add-role',
            ),
          )
          onDocument((current) => removeRole(current, roleId))
        }}
        queueFocus={queueFocus}
      />
      <ProjectsSection
        projects={document.projects}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <EducationSection
        entries={document.education}
        graduationDrafts={graduationDrafts}
        onDocument={onDocument}
        onGraduation={(entryId, month, year) => {
          remember(setGraduationDrafts, entryId, month, year)
          onDocument((current) =>
            setEducationField(
              current,
              entryId,
              'graduated',
              composeGraduation(month, year),
            ),
          )
        }}
        onRemove={(entryId) => {
          setGraduationDrafts((drafts) => omitDraft(drafts, entryId))
          queueFocus(
            focusAfterId(
              document.education,
              entryId,
              (id) => `education-${id}-credential`,
              'add-education',
            ),
          )
          onDocument((current) => removeEducation(current, entryId))
        }}
      />
    </form>
  )
}
