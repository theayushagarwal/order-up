import { EMPTY_DRAFT, type OrderDraft } from './checkOrder'
import { addDays, toDateText } from './dates'
import type { Priority } from './types'

// Turns a pasted group chat into order drafts. No AI and no server: it looks for
// work words, names and days. It only suggests, and a person approves each one.

// WhatsApp puts "[12/01/27, 9:15 PM] Isha: " or "12/01/27, 9:15 pm - Isha: " in front.
const STAMP = /^\[?\d{1,2}\/\d{1,2}\/\d{2,4},? [^\]\-–]*(?:\]|[-–])\s*/
const SENDER = /^([\p{L}][\p{L} .']{0,30}):\s+/u

const WORK =
  /\b(book|make|design|send|write|order|confirm|print|post|buy|arrange|collect|prepare|test|ask|call|email|mail|create|share|set ?up|bring|submit|finish|edit|update|get|fix|draft|record|shoot)\b/i
const ASKING = /\b(need(s)? to|have to|has to|someone|can you|could you|please|pls|plz|i'?ll|i will|i can|let'?s)\b|@/i

const RUSH = /\b(urgent(ly)?|asap|immediately|right now)\b/i
const NO_HURRY = /\b(no hurry|no rush|whenever|when free)\b/i

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH = `(${MONTHS.join('|')})[a-z]*`
const LEAD = String.raw`(?:\b(?:by|before|on|due)\s+)?`

/** The day a message names, and the words that named it. */
function findDay(text: string, today: string): { day: string; words: string } {
  const [year, month, date] = today.split('-').map(Number)
  const find = (pattern: string) => text.match(new RegExp(LEAD + pattern, 'i'))
  // A day and month with no year means the next time it comes round.
  const coming = (m: number, d: number) => {
    const thisYear = new Date(year, m, d)
    if (thisYear.getMonth() !== m) return '' // there is no 31 February
    return toDateText(thisYear) >= today ? toDateText(thisYear) : toDateText(new Date(year + 1, m, d))
  }

  let hit = find(String.raw`\b(today|tonight)\b`)
  if (hit) return { day: today, words: hit[0] }

  hit = find(String.raw`\btomorrow\b`)
  if (hit) return { day: addDays(today, 1), words: hit[0] }

  hit = find(String.raw`\b(${WEEKDAYS.join('|')})\b`)
  if (hit) {
    const wanted = WEEKDAYS.indexOf(hit[1].toLowerCase())
    const now = new Date(year, month - 1, date).getDay()
    return { day: addDays(today, (wanted - now + 7) % 7), words: hit[0] }
  }

  hit = find(String.raw`\b(\d{1,2})(?:st|nd|rd|th)?\s+${MONTH}\b`)
  if (hit) return { day: coming(MONTHS.indexOf(hit[2].toLowerCase()), Number(hit[1])), words: hit[0] }

  hit = find(String.raw`\b${MONTH}\s+(\d{1,2})(?:st|nd|rd|th)?\b`)
  if (hit) return { day: coming(MONTHS.indexOf(hit[1].toLowerCase()), Number(hit[2])), words: hit[0] }

  return { day: '', words: '' }
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One draft for each line that sounds like work. Empty fields are for the person to fill. */
export function readChat(chat: string, chefNames: string[], today: string): OrderDraft[] {
  const lines = chat.split('\n').map((line) => {
    const rest = line.trim().replace(STAMP, '')
    const sender = rest.match(SENDER)?.[1] ?? ''
    return { sender, text: rest.replace(SENDER, '') }
  })
  // Anyone who wrote in the chat can be given work, as well as the chefs already here.
  const names = [...new Set([...chefNames, ...lines.map((line) => line.sender).filter(Boolean)])]
  const nameIn = (text: string) =>
    names.find((name) => new RegExp(`(^|[^\\p{L}])@?${escape(name)}($|[^\\p{L}])`, 'iu').test(text))

  return lines.flatMap(({ sender, text }) => {
    if (!WORK.test(text)) return []
    const named = nameIn(text)
    const { day, words } = findDay(text, today)
    // "The food was great" has no work word. "I got it" has one but nobody is asked
    // and no day is set, so it is left out too.
    if (!ASKING.test(text) && !named && !day && !RUSH.test(text)) return []

    const mine = /\b(i'?ll|i will|i can)\b/i.test(text)
    const priority: Priority = RUSH.test(text) ? 'rush' : NO_HURRY.test(text) ? 'low' : 'normal'

    let title = text
    if (words) title = title.replace(words, ' ')
    if (named) title = title.replace(new RegExp(`@?${escape(named)}[,:]?`, 'i'), ' ')
    title = title
      .replace(new RegExp(RUSH, 'gi'), ' ')
      .replace(new RegExp(NO_HURRY, 'gi'), ' ')
      .replace(/\b(can you|could you|please|pls|plz|i'?ll|i will|i can|let'?s|we need to|need(s)? to|have to|has to|someone)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s,.!?:-]+|[\s,.!?:-]+$/g, '')
    if (!title) return []

    return [
      {
        ...EMPTY_DRAFT,
        title: (title[0].toUpperCase() + title.slice(1)).slice(0, 80),
        chefName: mine ? sender : (named ?? ''),
        deadline: day,
        priority,
      },
    ]
  })
}
