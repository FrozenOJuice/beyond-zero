import { expect, it } from 'vitest'
import { studies, type StudyId } from '../discovery/studies'
import { readPassage, stopForStudy } from './passageStops'

it('replays every journal study at a stop that offers the same instrument', () => {
  for (const id of Object.keys(studies) as StudyId[]) {
    expect(readPassage(stopForStudy(id).q).study).toBe(id)
  }
})
