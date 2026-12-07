import { describe, expect, it } from '@jest/globals'
import { blankCvDocument } from '../cv/document.ts'
import { sampleCvDocument } from '../cv/sampleDocument.ts'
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
  }
}

function projectRow(id: string, bullets: string[] = []) {
  return { id, title: id, url: id, bullets }
}

describe('editDocument', () => {
  it('sets the header name and email', () => {
    let document = setHeaderField(blankCvDocument, 'name', 'name')
    document = setHeaderField(document, 'email', 'email')

    expect(document.header).toEqual({
      name: 'name',
      email: 'email',
      links: [],
    })
    expect(blankCvDocument.header.name).toBe('')
    expect(blankCvDocument.header.email).toBe('')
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
    })
    expect(twice.experience[0].bullets).not.toBe(twice.experience[1].bullets)

    let document = setRoleField(twice, 'a', 'role', 'Engineer')
    document = setRoleField(document, 'a', 'company', 'Northwind')
    document = setRoleField(document, 'a', 'location', 'Remote')
    expect(document.experience[0]).toEqual({
      id: 'a',
      role: 'Engineer',
      company: 'Northwind',
      location: 'Remote',
      start: '',
      end: '',
      bullets: [],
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
    const dated = setRoleStart(document, 'job', 'June', '2024')
    expect(dated.experience[0].start).toBe('June 2024')
    expect(dated.experience[0].end).toBe('Present')
    expect(setRoleStart(document, 'job', 'Mar', '').experience[0].start).toBe('')
    expect(setRoleStart(document, 'job', '', '2024').experience[0].start).toBe(
      '',
    )
    expect(setRoleStart(document, 'job', 'Jun', '2024').experience[0].start).toBe(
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

    const unchecked = setRoleEnd(document, 'job', false, 'Sept', '2021')
    expect(unchecked.experience[0].end).toBe('Sept 2021')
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

  it('appends an empty project and edits its fields and bullets', () => {
    const once = appendProject(blankCvDocument, () => 'a')
    const twice = appendProject(once, () => 'b')
    expect(twice.projects[0]).toEqual({
      id: 'a',
      title: '',
      url: '',
      bullets: [],
    })
    expect(twice.projects[0].bullets).not.toBe(twice.projects[1].bullets)

    let document = setProjectField(twice, 'a', 'title', 'Layout trials')
    document = setProjectField(document, 'a', 'url', 'https://example.com')
    expect(document.projects[0]).toEqual({
      id: 'a',
      title: 'Layout trials',
      url: 'https://example.com',
      bullets: [],
    })

    const bullets = ['a1', 'a2', 'a3']
    const other = ['b1', 'b2']
    const withBullets = {
      ...blankCvDocument,
      projects: [projectRow('a', bullets), projectRow('b', other)],
    }
    const appended = appendProjectBullet(withBullets, 'a')
    expect(appended.projects[0].bullets).toEqual(['a1', 'a2', 'a3', ''])
    expect(appended.projects[1]).toBe(withBullets.projects[1])

    const removed = removeProjectBullet(withBullets, 'a', 1)
    expect(removed.projects[0].bullets).toEqual(['a1', 'a3'])
    expect(removed.projects[1]).toBe(withBullets.projects[1])
    expect(withBullets.projects[0].bullets).toEqual(['a1', 'a2', 'a3'])

    expectMove(bullets, (index, direction) => {
      const moved = moveProjectBullet(withBullets, 'a', index, direction)
      expect(moved.projects.map((project) => project.id)).toEqual(['a', 'b'])
      expect(moved.projects[1]).toBe(withBullets.projects[1])
      return moved.projects[0].bullets
    })

    expect(removeProject(document, 'a').projects.map((project) => project.id)).toEqual([
      'b',
    ])
    expect(blankCvDocument.projects).toEqual([])
  })

  it('appends education with an empty graduation and stores its fields', () => {
    let document = appendEducation(blankCvDocument, () => 'school')
    expect(document.education).toEqual([
      { id: 'school', credential: '', institution: '', graduated: '' },
    ])
    document = setEducationField(document, 'school', 'credential', 'BSc')
    document = setEducationField(document, 'school', 'institution', 'Atelier')
    document = setEducationField(
      document,
      'school',
      'graduated',
      composeGraduation('June', '2019'),
    )
    expect(document.education[0]).toEqual({
      id: 'school',
      credential: 'BSc',
      institution: 'Atelier',
      graduated: 'June 2019',
    })
    expect(removeEducation(document, 'school')).toEqual(blankCvDocument)
  })

  it('composes a graduation from a canonical month or a bare year', () => {
    expect(composeGraduation('June', '2019')).toBe('June 2019')
    expect(composeGraduation('July', '2019')).toBe('July 2019')
    expect(composeGraduation('Sept', '2019')).toBe('Sept 2019')
    expect(composeGraduation('', '2019')).toBe('2019')
    expect(composeGraduation('', '0000')).toBe('0000')
    expect(composeGraduation('June', '')).toBe('')
    expect(composeGraduation('', '')).toBe('')
    expect(composeGraduation('Jun', '2019')).toBe('')
    expect(composeGraduation('Jul', '2019')).toBe('')
    expect(composeGraduation('Sep', '2019')).toBe('')
    expect(composeGraduation('Present', '2019')).toBe('')
    expect(composeGraduation('June', '201')).toBe('')
    expect(composeGraduation('June', '20190')).toBe('')
    expect(composeGraduation('March', '2019')).toBe('')
    expect(composeGraduation('', '201a')).toBe('')

    expect(parseGraduation('June 2019')).toEqual({ month: 'June', year: '2019' })
    expect(parseGraduation('July 2019')).toEqual({ month: 'July', year: '2019' })
    expect(parseGraduation('Sept 2019')).toEqual({ month: 'Sept', year: '2019' })
    expect(parseGraduation('Jun 2019')).toEqual({ month: 'June', year: '2019' })
    expect(parseGraduation('2019')).toEqual({ month: '', year: '2019' })
    expect(parseGraduation('')).toEqual({ month: '', year: '' })
    expect(parseGraduation('Present')).toEqual({ month: '', year: '' })
    expect(parseGraduation('Sometime')).toEqual({ month: '', year: '' })
    expect(parseGraduation('June')).toEqual({ month: '', year: '' })

    const mapped = parseGraduation('2019')
    expect(composeGraduation(mapped.month, mapped.year)).toBe('2019')
    const dated = parseGraduation('June 2019')
    expect(composeGraduation(dated.month, dated.year)).toBe('June 2019')
  })

  it('appends an empty header link and sets its URL', () => {
    let document = appendLink(blankCvDocument, () => 'site')
    expect(document.header.links).toEqual([{ id: 'site', url: '' }])
    document = setLinkUrl(document, 'site', 'https://example.com')
    expect(document.header.links).toEqual([
      { id: 'site', url: 'https://example.com' },
    ])
    expect(removeLink(document, 'site').header.links).toEqual([])
    expect(blankCvDocument.header.links).toEqual([])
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

    it('keeps projects when the first moves up or the last moves down', () => {
      const items = [
        projectRow('a', ['a']),
        projectRow('b', ['b']),
        projectRow('c', ['c']),
      ]
      const document = { ...blankCvDocument, projects: items }
      expectMove(
        items,
        (index, direction) =>
          moveProject(document, items[index].id, direction).projects,
      )
    })

    it('keeps education when the first moves up or the last moves down', () => {
      const items = [
        { id: 'a', credential: 'A', institution: 'A', graduated: '2019' },
        { id: 'b', credential: 'B', institution: 'B', graduated: 'July 2014' },
        { id: 'c', credential: 'C', institution: 'C', graduated: '' },
      ]
      const document = { ...blankCvDocument, education: items }
      expectMove(
        items,
        (index, direction) =>
          moveEducation(document, items[index].id, direction).education,
      )
    })

    it('keeps header links when the first moves up or the last moves down', () => {
      const items = [
        { id: 'a', url: 'https://a.example' },
        { id: 'b', url: 'https://b.example' },
        { id: 'c', url: 'https://c.example' },
      ]
      const document = {
        ...blankCvDocument,
        header: { ...blankCvDocument.header, links: items },
      }
      expectMove(
        items,
        (index, direction) =>
          moveLink(document, items[index].id, direction).header.links,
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
    expect(removeProject(blankCvDocument, 'missing').projects).toEqual([])
    expect(moveProject(blankCvDocument, 'missing', 'up').projects).toEqual([])
    expect(removeEducation(blankCvDocument, 'missing').education).toEqual([])
    expect(moveEducation(blankCvDocument, 'missing', 'up').education).toEqual([])
    expect(removeLink(blankCvDocument, 'missing').header.links).toEqual([])
    expect(moveLink(blankCvDocument, 'missing', 'down').header.links).toEqual([])

    const withRole = appendRole(blankCvDocument, () => 'job')
    expect(removeBullet(withRole, 'job', 0).experience[0].bullets).toEqual([])
    expect(moveBullet(withRole, 'job', 0, 'up').experience[0].bullets).toEqual(
      [],
    )
    expect(appendBullet(withRole, 'job').experience[0].bullets).toEqual([''])

    const withProject = appendProject(blankCvDocument, () => 'kit')
    expect(
      removeProjectBullet(withProject, 'kit', 0).projects[0].bullets,
    ).toEqual([])
    expect(
      moveProjectBullet(withProject, 'kit', 0, 'up').projects[0].bullets,
    ).toEqual([])
    expect(appendProjectBullet(withProject, 'kit').projects[0].bullets).toEqual([
      '',
    ])
  })

  it('does not mutate the document it was given', () => {
    const input = structuredClone(sampleCvDocument)
    const snapshot = structuredClone(input)
    const header = input.header
    const links = input.header.links
    const link = input.header.links[0]
    const experience = input.experience
    const bullets = input.experience[0].bullets
    const proficiency = input.technicalProficiencies[0]
    const education = input.education[0]
    const projects = input.projects
    const projectBullets = input.projects[0].bullets

    const edited = appendBullet(input, 'northwind-studio')
    expect(edited).not.toBe(input)
    expect(edited.experience[0].bullets).not.toBe(bullets)
    expect(edited.experience[0].bullets).toEqual([...bullets, ''])
    expect(moveRole(input, 'northwind-studio', 'up')).not.toBe(input)

    setHeaderField(input, 'name', 'Changed')
    setHeaderField(input, 'email', 'Changed')
    appendProficiency(input, () => 'extra')
    removeProficiency(input, 'frontend')
    moveProficiency(input, 'frontend', 'down')
    setProficiencyField(input, 'frontend', 'label', 'Changed')
    setProficiencyField(input, 'frontend', 'skills', 'Changed')
    appendRole(input, () => 'extra')
    removeRole(input, 'harbor-tools')
    moveRole(input, 'harbor-tools', 'up')
    setRoleField(input, 'northwind-studio', 'role', 'Changed')
    setRoleField(input, 'northwind-studio', 'company', 'Changed')
    setRoleField(input, 'northwind-studio', 'location', 'Changed')
    setRoleStart(input, 'northwind-studio', 'Jan', '2000')
    setRoleEnd(input, 'northwind-studio', true, 'Jan', '2000')
    setRoleEnd(input, 'harbor-tools', false, 'Sept', '2021')
    appendBullet(input, 'northwind-studio')
    removeBullet(input, 'northwind-studio', 0)
    moveBullet(input, 'northwind-studio', 1, 'up')
    appendProject(input, () => 'extra')
    removeProject(input, 'layout-trials')
    moveProject(input, 'layout-trials', 'down')
    setProjectField(input, 'layout-trials', 'title', 'Changed')
    setProjectField(input, 'layout-trials', 'url', 'https://changed.example')
    appendProjectBullet(input, 'layout-trials')
    removeProjectBullet(input, 'layout-trials', 0)
    moveProjectBullet(input, 'layout-trials', 1, 'up')
    appendEducation(input, () => 'extra')
    removeEducation(input, 'atelier-lumiere')
    moveEducation(input, 'atelier-lumiere', 'down')
    setEducationField(input, 'atelier-lumiere', 'credential', 'Changed')
    setEducationField(input, 'atelier-lumiere', 'institution', 'Changed')
    setEducationField(input, 'atelier-lumiere', 'graduated', '2004')
    appendLink(input, () => 'extra')
    removeLink(input, 'portfolio')
    moveLink(input, 'portfolio', 'up')
    setLinkUrl(input, 'portfolio', 'https://changed.example')

    expect(input).toEqual(snapshot)
    expect(input.header).toBe(header)
    expect(input.header.links).toBe(links)
    expect(input.header.links[0]).toBe(link)
    expect(input.experience).toBe(experience)
    expect(input.experience[0].bullets).toBe(bullets)
    expect(input.technicalProficiencies[0]).toBe(proficiency)
    expect(input.education[0]).toBe(education)
    expect(input.projects).toBe(projects)
    expect(input.projects[0].bullets).toBe(projectBullets)
  })
})
