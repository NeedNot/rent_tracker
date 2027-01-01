import { yearOf } from '../types/lease-grid'

// how much of the year before or after shows
const PEEK = 36

// starts at the year before the earlier month if both months fit then, else at the selected lease
export const showMonths = (
  grid: HTMLElement,
  thisMonth: string,
  start?: string,
) => {
  const years = [yearOf(thisMonth), yearOf(start ?? thisMonth)]
  const first = Math.min(...years)
  const find = (year: number) =>
    grid.querySelector<HTMLElement>(`[data-year="${year}"]`)
  const last = find(Math.max(...years))
  for (const year of [first - 1, first, years[1]]) {
    const top = (find(year)?.offsetTop ?? 0) - PEEK
    grid.scrollTo({ top, behavior: 'instant' })
    if (last && last.offsetTop + last.offsetHeight <= top + grid.clientHeight)
      return
  }
}

// not scrollIntoView, which would scroll the page too
export const showNearest = (grid: HTMLElement, pieces: Element[]) => {
  const view = grid.getBoundingClientRect()
  const distances = pieces.map((piece) => {
    const { top, bottom } = piece.getBoundingClientRect()
    return Math.max(view.top - top, bottom - view.bottom, 0)
  })
  const nearest = Math.min(...distances)
  if (!pieces.length || nearest < 1) return
  const year = pieces[distances.indexOf(nearest)].closest('[data-year]')
  if (!year) return
  const { top, bottom } = year.getBoundingClientRect()
  grid.scrollBy({
    top: top < view.top ? top - view.top - PEEK : bottom - view.bottom + PEEK,
  })
}
