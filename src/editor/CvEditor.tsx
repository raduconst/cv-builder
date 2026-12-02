import { useEffect, useRef, useState } from 'react'
import type { CvDocument } from '../cv/document.ts'
import {
  appendBullet,
  appendEducation,
  appendExpertise,
  appendLanguage,
  appendLink,
  appendProficiency,
  appendRole,
  moveBullet,
  moveEducation,
  moveExpertise,
  moveLanguage,
  moveLink,
  moveProficiency,
  moveRole,
  removeBullet,
  removeEducation,
  removeExpertise,
  removeLanguage,
  removeLink,
  removeProficiency,
  removeRole,
  setEducationField,
  setExpertise,
  setHeaderField,
  setLanguage,
  setLinkField,
  setProficiencyField,
  setRoleEnd,
  setRoleField,
  setRoleStart,
  setSummary,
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
      return {
        ...role,
        bullets: role.bullets.map((bullet, bulletIndex) =>
          bulletIndex === index ? value : bullet,
        ),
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

function TextField({
  id,
  label,
  value,
  disabled = false,
  onChange,
}: {
  id?: string
  label: string
  value: string
  disabled?: boolean
  onChange: (value: string) => void
}) {
  return (
    <label>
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
  label,
  value,
  disabled = false,
  onChange,
}: {
  label: string
  value: string
  disabled?: boolean
  onChange: (month: string) => void
}) {
  return (
    <label>
      {label}
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      >
        <option value=""></option>
        {MONTHS.map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
    </label>
  )
}

function RowActions({
  group,
  index,
  count,
  onMove,
  onRemove,
}: {
  group: string
  index: number
  count: number
  onMove: (direction: 'up' | 'down') => void
  onRemove: () => void
}) {
  return (
    <div className="row-actions">
      <button
        type="button"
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
        aria-label={`Move ${group} down`}
        disabled={index === count - 1}
        onClick={() => {
          onMove('down')
        }}
      >
        Down
      </button>
      <button type="button" aria-label={`Remove ${group}`} onClick={onRemove}>
        Remove
      </button>
    </div>
  )
}

function AddButton({
  id,
  label,
  onClick,
}: {
  id: string
  label: string
  onClick: () => void
}) {
  return (
    <button type="button" id={id} onClick={onClick}>
      {label}
    </button>
  )
}

function HeaderSection({
  header,
  onDocument,
}: {
  header: CvDocument['header']
  onDocument: Edit
}) {
  const fields = [
    ['name', 'Name'],
    ['title', 'Title'],
    ['location', 'Location'],
    ['email', 'Email'],
    ['phone', 'Phone'],
  ] as const

  return (
    <fieldset className="editor-section">
      <legend>Header</legend>
      {fields.map(([field, label]) => (
        <TextField
          key={field}
          label={label}
          value={header[field]}
          onChange={(value) => {
            onDocument((current) => setHeaderField(current, field, value))
          }}
        />
      ))}
    </fieldset>
  )
}

function SummarySection({
  summary,
  onDocument,
}: {
  summary: string
  onDocument: Edit
}) {
  return (
    <fieldset className="editor-section">
      <legend>Professional Summary</legend>
      <label>
        Summary
        <textarea
          value={summary}
          onChange={(event) => {
            const value = event.target.value
            onDocument((current) => setSummary(current, value))
          }}
        />
      </label>
    </fieldset>
  )
}

function ProficiencySection({
  items,
  onDocument,
  queueFocus,
}: {
  items: CvDocument['technicalProficiencies']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <fieldset className="editor-section">
      <legend>Technical Proficiencies</legend>
      {items.map((item, index) => (
        <div className="repeat-row" key={item.id}>
          <TextField
            id={`proficiency-${item.id}-label`}
            label="Label"
            value={item.label}
            onChange={(value) => {
              onDocument((current) =>
                setProficiencyField(current, item.id, 'label', value),
              )
            }}
          />
          <TextField
            label="Skills"
            value={item.skills}
            onChange={(value) => {
              onDocument((current) =>
                setProficiencyField(current, item.id, 'skills', value),
              )
            }}
          />
          <RowActions
            group="proficiency"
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
        label="Add proficiency"
        onClick={() => {
          onDocument((current) => appendProficiency(current, createId))
        }}
      />
    </fieldset>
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
    <fieldset className="editor-section">
      <legend>Professional Experience</legend>
      {roles.map((role, index) => {
        const start = shownJobDate(role.start, startDrafts[role.id])
        const end = shownJobDate(role.end, endDrafts[role.id])
        const present = role.end === PRESENT
        return (
          <div key={role.id}>
            <div className="repeat-row">
              <TextField
                id={`role-${role.id}-role`}
                label="Role"
                value={role.role}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'role', value),
                  )
                }}
              />
              <TextField
                label="Company"
                value={role.company}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'company', value),
                  )
                }}
              />
              <TextField
                label="Location"
                value={role.location}
                onChange={(value) => {
                  onDocument((current) =>
                    setRoleField(current, role.id, 'location', value),
                  )
                }}
              />
              <div className="date-fields">
                <MonthField
                  label="Start month"
                  value={start.month}
                  onChange={(month) => {
                    onStart(role.id, month, start.year)
                  }}
                />
                <TextField
                  label="Start year"
                  value={start.year}
                  onChange={(year) => {
                    onStart(role.id, start.month, year)
                  }}
                />
              </div>
              <div className="date-fields">
                <MonthField
                  label="End month"
                  value={end.month}
                  disabled={present}
                  onChange={(month) => {
                    onEnd(role.id, month, end.year)
                  }}
                />
                <TextField
                  label="End year"
                  value={end.year}
                  disabled={present}
                  onChange={(year) => {
                    onEnd(role.id, end.month, year)
                  }}
                />
                <label>
                  Present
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
                </label>
              </div>
              <RowActions
                group="role"
                index={index}
                count={roles.length}
                onMove={(direction) => {
                  onDocument((current) =>
                    moveRole(current, role.id, direction),
                  )
                }}
                onRemove={() => {
                  onRemoveRole(role.id)
                }}
              />
            </div>
            {role.bullets.map((bullet, bulletIndex) => (
              <div className="repeat-row" key={bulletIndex}>
                <TextField
                  id={bulletFieldId(role.id, bulletIndex)}
                  label="Bullet"
                  value={bullet}
                  onChange={(value) => {
                    onDocument((current) =>
                      replaceBullet(current, role.id, bulletIndex, value),
                    )
                  }}
                />
                <RowActions
                  group="bullet"
                  index={bulletIndex}
                  count={role.bullets.length}
                  onMove={(direction) => {
                    onDocument((current) =>
                      moveBullet(current, role.id, bulletIndex, direction),
                    )
                  }}
                  onRemove={() => {
                    queueFocus(
                      focusAfterIndex(
                        role.bullets.length,
                        bulletIndex,
                        (itemIndex) => bulletFieldId(role.id, itemIndex),
                        `add-bullet-${role.id}`,
                      ),
                    )
                    onDocument((current) =>
                      removeBullet(current, role.id, bulletIndex),
                    )
                  }}
                />
              </div>
            ))}
            <AddButton
              id={`add-bullet-${role.id}`}
              label="Add bullet"
              onClick={() => {
                onDocument((current) => appendBullet(current, role.id))
              }}
            />
            <TextField
              label="Technologies"
              value={role.technologies}
              onChange={(value) => {
                onDocument((current) =>
                  setRoleField(current, role.id, 'technologies', value),
                )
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
    </fieldset>
  )
}

function EducationSection({
  entries,
  onDocument,
  queueFocus,
}: {
  entries: CvDocument['education']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <fieldset className="editor-section">
      <legend>Education</legend>
      {entries.map((entry, index) => (
        <div className="repeat-row" key={entry.id}>
          <TextField
            id={`education-${entry.id}-credential`}
            label="Credential"
            value={entry.credential}
            onChange={(value) => {
              onDocument((current) =>
                setEducationField(current, entry.id, 'credential', value),
              )
            }}
          />
          <TextField
            label="Institution"
            value={entry.institution}
            onChange={(value) => {
              onDocument((current) =>
                setEducationField(current, entry.id, 'institution', value),
              )
            }}
          />
          <TextField
            label="Start year"
            value={entry.start}
            onChange={(value) => {
              onDocument((current) =>
                setEducationField(current, entry.id, 'start', value.trim()),
              )
            }}
          />
          <TextField
            label="End year"
            value={entry.end}
            onChange={(value) => {
              onDocument((current) =>
                setEducationField(current, entry.id, 'end', value.trim()),
              )
            }}
          />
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
              queueFocus(
                focusAfterId(
                  entries,
                  entry.id,
                  (id) => `education-${id}-credential`,
                  'add-education',
                ),
              )
              onDocument((current) => removeEducation(current, entry.id))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-education"
        label="Add education"
        onClick={() => {
          onDocument((current) => appendEducation(current, createId))
        }}
      />
    </fieldset>
  )
}

function LinkSection({
  links,
  onDocument,
  queueFocus,
}: {
  links: CvDocument['links']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <fieldset className="editor-section">
      <legend>Links</legend>
      {links.map((link, index) => (
        <div className="repeat-row" key={link.id}>
          <TextField
            id={`link-${link.id}-label`}
            label="Label"
            value={link.label}
            onChange={(value) => {
              onDocument((current) =>
                setLinkField(current, link.id, 'label', value),
              )
            }}
          />
          <TextField
            label="URL"
            value={link.url}
            onChange={(value) => {
              onDocument((current) =>
                setLinkField(current, link.id, 'url', value),
              )
            }}
          />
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
                  (id) => `link-${id}-label`,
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
    </fieldset>
  )
}

function ExpertiseSection({
  labels,
  onDocument,
  queueFocus,
}: {
  labels: CvDocument['expertise']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <fieldset className="editor-section">
      <legend>Areas of Expertise</legend>
      {labels.map((label, index) => (
        <div className="repeat-row" key={index}>
          <TextField
            id={`expertise-${index}`}
            label="Expertise"
            value={label}
            onChange={(value) => {
              onDocument((current) => setExpertise(current, index, value))
            }}
          />
          <RowActions
            group="expertise"
            index={index}
            count={labels.length}
            onMove={(direction) => {
              onDocument((current) => moveExpertise(current, index, direction))
            }}
            onRemove={() => {
              queueFocus(
                focusAfterIndex(
                  labels.length,
                  index,
                  (itemIndex) => `expertise-${itemIndex}`,
                  'add-expertise',
                ),
              )
              onDocument((current) => removeExpertise(current, index))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-expertise"
        label="Add expertise"
        onClick={() => {
          onDocument((current) => appendExpertise(current))
        }}
      />
    </fieldset>
  )
}

function LanguageSection({
  languages,
  onDocument,
  queueFocus,
}: {
  languages: CvDocument['languages']
  onDocument: Edit
  queueFocus: (id: string) => void
}) {
  return (
    <fieldset className="editor-section">
      <legend>Languages</legend>
      {languages.map((language, index) => (
        <div className="repeat-row" key={index}>
          <TextField
            id={`language-${index}`}
            label="Language"
            value={language}
            onChange={(value) => {
              onDocument((current) => setLanguage(current, index, value))
            }}
          />
          <RowActions
            group="language"
            index={index}
            count={languages.length}
            onMove={(direction) => {
              onDocument((current) => moveLanguage(current, index, direction))
            }}
            onRemove={() => {
              queueFocus(
                focusAfterIndex(
                  languages.length,
                  index,
                  (itemIndex) => `language-${itemIndex}`,
                  'add-language',
                ),
              )
              onDocument((current) => removeLanguage(current, index))
            }}
          />
        </div>
      ))}
      <AddButton
        id="add-language"
        label="Add language"
        onClick={() => {
          onDocument((current) => appendLanguage(current))
        }}
      />
    </fieldset>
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
    setDrafts: (update: (drafts: Record<string, DateDraft>) => Record<string, DateDraft>) => void,
    roleId: string,
    month: string,
    year: string,
  ) {
    setDrafts((drafts) => ({ ...drafts, [roleId]: { month, year } }))
  }

  return (
    <form
      className="editor-form"
      onSubmit={(event) => {
        event.preventDefault()
      }}
    >
      <HeaderSection header={document.header} onDocument={onDocument} />
      <SummarySection summary={document.summary} onDocument={onDocument} />
      <ProficiencySection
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
      <EducationSection
        entries={document.education}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <LinkSection
        links={document.links}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <ExpertiseSection
        labels={document.expertise}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
      <LanguageSection
        languages={document.languages}
        onDocument={onDocument}
        queueFocus={queueFocus}
      />
    </form>
  )
}
