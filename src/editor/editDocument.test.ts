import { describe, expect, it } from '@jest/globals'
import { blankCvDocument } from '../cv/document.ts'
import { sampleCvDocument } from '../cv/sampleDocument.ts'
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

function expectMove<T>(
  items: readonly T[],
  move: (index: number, direction: 'up' | 'down') => readonly T[],
): void {
  expect(items).toHaveLength(3)
  const original = items.slice()
  const [first, second, third] = original
  expect(move(0, 'up')).toEqual(original)
  expect(items).toEqual(original)
  expect(move(2, 'down')).toEqual(original)
  expect(items).toEqual(original)
  expect(move(0, 'down')).toEqual([second, first, third])
  expect(items).toEqual(original)
  expect(move(2, 'up')).toEqual([first, third, second])
  expect(items).toEqual(original)
}

function roleRow(id: string, bullets: string[] = []) {
  return {
    id,
    role: id,
    company: id,
    location: id,
    start: 'Jan 2020',
    end: 'Feb 2024',
    bullets,
    technologies: id,
  }
}

describe('editDocument', () => {
  it('sets any header field and the summary', () => {
    const fields = ['name', 'title', 'location', 'email', 'phone'] as const
    let document = setSummary(blankCvDocument, 'Summary')
    for (const field of fields) {
      document = setHeaderField(document, field, field)
    }

    expect(document.header).toEqual({
      name: 'name',
      title: 'title',
      location: 'location',
      email: 'email',
      phone: 'phone',
    })
    expect(document.summary).toBe('Summary')
    expect(blankCvDocument.header.name).toBe('')
    expect(blankCvDocument.summary).toBe('')
  })

  it('appends empty proficiencies, edits one, and removes it', () => {
    let document = appendProficiency(blankCvDocument, () => 'one')
    document = appendProficiency(document, () => 'two')
    expect(document.technicalProficiencies).toEqual([
      { id: 'one', label: '', skills: '' },
      { id: 'two', label: '', skills: '' },
    ])

    document = setProficiencyField(document, 'one', 'label', 'Frontend')
    document = setProficiencyField(document, 'one', 'skills', 'TypeScript')
    expect(document.technicalProficiencies[0]).toEqual({
      id: 'one',
      label: 'Frontend',
      skills: 'TypeScript',
    })
    expect(removeProficiency(document, 'one').technicalProficiencies).toEqual([
      { id: 'two', label: '', skills: '' },
    ])
    expect(blankCvDocument.technicalProficiencies).toEqual([])
  })

  it('appends an empty role and sets its text fields', () => {
    const once = appendRole(blankCvDocument, () => 'a')
    const twice = appendRole(once, () => 'b')
    expect(twice.experience[0]).toEqual({
      id: 'a',
      role: '',
      company: '',
      location: '',
      start: '',
      end: '',
      bullets: [],
      technologies: '',
    })
    expect(twice.experience[0].bullets).not.toBe(twice.experience[1].bullets)

    let document = setRoleField(twice, 'a', 'role', 'Engineer')
    document = setRoleField(document, 'a', 'company', 'Northwind')
    document = setRoleField(document, 'a', 'location', 'Remote')
    document = setRoleField(document, 'a', 'technologies', 'TypeScript')
    expect(document.experience[0]).toEqual({
      id: 'a',
      role: 'Engineer',
      company: 'Northwind',
      location: 'Remote',
      start: '',
      end: '',
      bullets: [],
      technologies: 'TypeScript',
    })
    expect(removeRole(document, 'a').experience.map((role) => role.id)).toEqual([
      'b',
    ])
  })

  it('writes a role start from a month and year', () => {
    const document = {
      ...blankCvDocument,
      experience: [{ ...roleRow('job'), start: 'Sometime', end: 'Present' }],
    }
    const dated = setRoleStart(document, 'job', 'Mar', '2024')
    expect(dated.experience[0].start).toBe('Mar 2024')
    expect(dated.experience[0].end).toBe('Present')
    expect(setRoleStart(document, 'job', 'Mar', '').experience[0].start).toBe('')
    expect(setRoleStart(document, 'job', '', '2024').experience[0].start).toBe(
      '',
    )
    expect(document.experience[0].start).toBe('Sometime')
  })

  it('stores Present when the checkbox is checked, and a month-year or nothing when it is not', () => {
    const document = {
      ...blankCvDocument,
      experience: [{ ...roleRow('job'), start: 'Jan 2020', end: 'Feb 2024' }],
    }

    const checked = setRoleEnd(document, 'job', true, 'Feb', '2024')
    expect(checked.experience[0].end).toBe('Present')
    expect(checked.experience[0].start).toBe('Jan 2020')
    expect(setRoleEnd(document, 'job', true, '', '').experience[0].end).toBe(
      'Present',
    )

    const unchecked = setRoleEnd(document, 'job', false, 'Apr', '2021')
    expect(unchecked.experience[0].end).toBe('Apr 2021')
    expect(unchecked.experience[0].start).toBe('Jan 2020')
    expect(setRoleEnd(document, 'job', false, 'Apr', '').experience[0].end).toBe(
      '',
    )
    expect(setRoleEnd(document, 'job', false, '', '2021').experience[0].end).toBe(
      '',
    )
    expect(document.experience[0].end).toBe('Feb 2024')
  })

  it('leaves an unrecognized role date until that date is edited', () => {
    const document = {
      ...blankCvDocument,
      experience: [
        { ...roleRow('a', ['shipped']), start: 'Sometime', end: 'Later' },
        roleRow('b', ['other']),
      ],
    }
    const renamed = setRoleField(document, 'a', 'company', 'Northwind')
    expect(renamed.experience[0].start).toBe('Sometime')
    expect(renamed.experience[0].end).toBe('Later')
    expect(renamed.experience[0].bullets).toEqual(['shipped'])

    const moved = moveRole(document, 'a', 'down')
    expect(moved.experience.map((role) => role.id)).toEqual(['b', 'a'])
    expect(moved.experience[1].start).toBe('Sometime')
    expect(moved.experience[1].end).toBe('Later')
    expect(moved.experience[0].bullets).toEqual(['other'])
  })

  it('appends, removes, and moves a bullet inside one role', () => {
    const bullets = ['a1', 'a2', 'a3']
    const other = ['b1', 'b2']
    const document = {
      ...blankCvDocument,
      experience: [roleRow('a', bullets), roleRow('b', other)],
    }

    const appended = appendBullet(document, 'a')
    expect(appended.experience[0].bullets).toEqual(['a1', 'a2', 'a3', ''])
    expect(appended.experience[1]).toBe(document.experience[1])

    const removed = removeBullet(document, 'a', 1)
    expect(removed.experience[0].bullets).toEqual(['a1', 'a3'])
    expect(removed.experience[1]).toBe(document.experience[1])
    expect(document.experience[0].bullets).toEqual(['a1', 'a2', 'a3'])

    expectMove(bullets, (index, direction) => {
      const moved = moveBullet(document, 'a', index, direction)
      expect(moved.experience.map((role) => role.id)).toEqual(['a', 'b'])
      expect(moved.experience[1]).toBe(document.experience[1])
      expect({ ...moved.experience[0], bullets }).toEqual(document.experience[0])
      return moved.experience[0].bullets
    })
  })

  it('appends education and stores years as plain text', () => {
    let document = appendEducation(blankCvDocument, () => 'school')
    expect(document.education).toEqual([
      { id: 'school', credential: '', institution: '', start: '', end: '' },
    ])
    document = setEducationField(document, 'school', 'credential', 'BSc')
    document = setEducationField(document, 'school', 'institution', 'Atelier')
    document = setEducationField(document, 'school', 'start', '2016')
    document = setEducationField(document, 'school', 'end', '2019')
    expect(document.education[0]).toEqual({
      id: 'school',
      credential: 'BSc',
      institution: 'Atelier',
      start: '2016',
      end: '2019',
    })
    expect(
      setEducationField(document, 'school', 'start', 'Mar 2024').education[0]
        .start,
    ).toBe('Mar 2024')
    expect(removeEducation(document, 'school')).toEqual(blankCvDocument)
  })

  it('appends an empty link and sets its label and URL', () => {
    let document = appendLink(blankCvDocument, () => 'site')
    expect(document.links).toEqual([{ id: 'site', label: '', url: '' }])
    document = setLinkField(document, 'site', 'label', 'Portfolio')
    document = setLinkField(document, 'site', 'url', 'https://example.com')
    expect(document.links).toEqual([
      { id: 'site', label: 'Portfolio', url: 'https://example.com' },
    ])
    expect(removeLink(document, 'site').links).toEqual([])
  })

  it('appends, sets, and removes an expertise string', () => {
    let document = appendExpertise(blankCvDocument)
    expect(document.expertise).toEqual([''])
    document = appendExpertise(document)
    document = setExpertise(document, 0, 'Writing')
    expect(document.expertise).toEqual(['Writing', ''])
    expect(removeExpertise(document, 1).expertise).toEqual(['Writing'])
    expect(blankCvDocument.expertise).toEqual([])
  })

  it('appends, sets, and removes a language string', () => {
    let document = appendLanguage(blankCvDocument)
    expect(document.languages).toEqual([''])
    document = setLanguage(document, 0, 'French')
    expect(document.languages).toEqual(['French'])
    expect(removeLanguage(document, 0).languages).toEqual([])
  })

  describe('move limits', () => {
    it('keeps proficiencies when the first moves up or the last moves down', () => {
      const items = [
        { id: 'a', label: 'A', skills: '1' },
        { id: 'b', label: 'B', skills: '2' },
        { id: 'c', label: 'C', skills: '3' },
      ]
      const document = { ...blankCvDocument, technicalProficiencies: items }
      expectMove(
        items,
        (index, direction) =>
          moveProficiency(document, items[index].id, direction)
            .technicalProficiencies,
      )
    })

    it('keeps roles when the first moves up or the last moves down', () => {
      const items = [
        roleRow('a', ['a']),
        roleRow('b', ['b']),
        roleRow('c', ['c']),
      ]
      const document = { ...blankCvDocument, experience: items }
      expectMove(
        items,
        (index, direction) =>
          moveRole(document, items[index].id, direction).experience,
      )
    })

    it('keeps education when the first moves up or the last moves down', () => {
      const items = [
        { id: 'a', credential: 'A', institution: 'A', start: '2016', end: '2019' },
        { id: 'b', credential: 'B', institution: 'B', start: '2010', end: '2014' },
        { id: 'c', credential: 'C', institution: 'C', start: '2001', end: '2005' },
      ]
      const document = { ...blankCvDocument, education: items }
      expectMove(
        items,
        (index, direction) =>
          moveEducation(document, items[index].id, direction).education,
      )
    })

    it('keeps links when the first moves up or the last moves down', () => {
      const items = [
        { id: 'a', label: 'A', url: 'https://a.example' },
        { id: 'b', label: 'B', url: 'https://b.example' },
        { id: 'c', label: 'C', url: 'https://c.example' },
      ]
      const document = { ...blankCvDocument, links: items }
      expectMove(
        items,
        (index, direction) =>
          moveLink(document, items[index].id, direction).links,
      )
    })

    it('keeps expertise when the first moves up or the last moves down', () => {
      const items = ['Design', 'Writing', 'Research']
      const document = { ...blankCvDocument, expertise: items }
      expectMove(
        items,
        (index, direction) =>
          moveExpertise(document, index, direction).expertise,
      )
    })

    it('keeps languages when the first moves up or the last moves down', () => {
      const items = ['French', 'English', 'German']
      const document = { ...blankCvDocument, languages: items }
      expectMove(
        items,
        (index, direction) => moveLanguage(document, index, direction).languages,
      )
    })
  })

  it('keeps an empty group as an empty array', () => {
    expect(
      removeProficiency(blankCvDocument, 'missing').technicalProficiencies,
    ).toEqual([])
    expect(
      moveProficiency(blankCvDocument, 'missing', 'up').technicalProficiencies,
    ).toEqual([])
    expect(removeRole(blankCvDocument, 'missing').experience).toEqual([])
    expect(moveRole(blankCvDocument, 'missing', 'down').experience).toEqual([])
    expect(removeEducation(blankCvDocument, 'missing').education).toEqual([])
    expect(moveEducation(blankCvDocument, 'missing', 'up').education).toEqual([])
    expect(removeLink(blankCvDocument, 'missing').links).toEqual([])
    expect(moveLink(blankCvDocument, 'missing', 'down').links).toEqual([])
    expect(removeExpertise(blankCvDocument, 0).expertise).toEqual([])
    expect(moveExpertise(blankCvDocument, 0, 'up').expertise).toEqual([])
    expect(removeLanguage(blankCvDocument, 0).languages).toEqual([])
    expect(moveLanguage(blankCvDocument, 0, 'down').languages).toEqual([])

    const withRole = appendRole(blankCvDocument, () => 'job')
    expect(removeBullet(withRole, 'job', 0).experience[0].bullets).toEqual([])
    expect(moveBullet(withRole, 'job', 0, 'up').experience[0].bullets).toEqual(
      [],
    )
    expect(appendBullet(withRole, 'job').experience[0].bullets).toEqual([''])
  })

  it('does not mutate the document it was given', () => {
    const input = structuredClone(sampleCvDocument)
    // Ids come from the sample so the test follows it when the sample changes.
    const firstRole = input.experience[0].id
    const secondRole = input.experience[1].id
    const firstGroup = input.technicalProficiencies[0].id
    const firstEducation = input.education[0].id
    const firstLink = input.links[0].id
    const snapshot = structuredClone(input)
    const header = input.header
    const experience = input.experience
    const bullets = input.experience[0].bullets
    const proficiency = input.technicalProficiencies[0]
    const education = input.education[0]
    const link = input.links[0]

    const edited = appendBullet(input, firstRole)
    expect(edited).not.toBe(input)
    expect(edited.experience[0].bullets).not.toBe(bullets)
    expect(edited.experience[0].bullets).toEqual([...bullets, ''])
    expect(moveRole(input, firstRole, 'up')).not.toBe(input)

    setHeaderField(input, 'name', 'Changed')
    setSummary(input, 'Changed')
    appendProficiency(input, () => 'extra')
    removeProficiency(input, firstGroup)
    moveProficiency(input, firstGroup, 'down')
    setProficiencyField(input, firstGroup, 'label', 'Changed')
    setProficiencyField(input, firstGroup, 'skills', 'Changed')
    appendRole(input, () => 'extra')
    removeRole(input, secondRole)
    moveRole(input, secondRole, 'up')
    setRoleField(input, firstRole, 'role', 'Changed')
    setRoleField(input, firstRole, 'company', 'Changed')
    setRoleField(input, firstRole, 'location', 'Changed')
    setRoleField(input, firstRole, 'technologies', 'Changed')
    setRoleStart(input, firstRole, 'Jan', '2000')
    setRoleEnd(input, firstRole, true, 'Jan', '2000')
    setRoleEnd(input, secondRole, false, 'Apr', '2021')
    appendBullet(input, firstRole)
    removeBullet(input, firstRole, 0)
    moveBullet(input, firstRole, 1, 'up')
    appendEducation(input, () => 'extra')
    removeEducation(input, firstEducation)
    moveEducation(input, firstEducation, 'down')
    setEducationField(input, firstEducation, 'credential', 'Changed')
    setEducationField(input, firstEducation, 'institution', 'Changed')
    setEducationField(input, firstEducation, 'start', '2000')
    setEducationField(input, firstEducation, 'end', '2004')
    appendLink(input, () => 'extra')
    removeLink(input, firstLink)
    moveLink(input, firstLink, 'up')
    setLinkField(input, firstLink, 'label', 'Changed')
    setLinkField(input, firstLink, 'url', 'https://changed.example')
    appendExpertise(input)
    removeExpertise(input, 0)
    moveExpertise(input, 0, 'down')
    setExpertise(input, 0, 'Changed')
    appendLanguage(input)
    removeLanguage(input, 0)
    moveLanguage(input, 0, 'down')
    setLanguage(input, 0, 'Changed')

    expect(input).toEqual(snapshot)
    expect(input.header).toBe(header)
    expect(input.experience).toBe(experience)
    expect(input.experience[0].bullets).toBe(bullets)
    expect(input.technicalProficiencies[0]).toBe(proficiency)
    expect(input.education[0]).toBe(education)
    expect(input.links[0]).toBe(link)
  })
})
