import { describe, expect, it } from 'vitest'
import { readChat } from './readChat'

const today = '2027-01-01' // a Friday
const read = (chat: string) => readChat(chat, ['Meera', 'Dev'], today)

describe('readChat', () => {
  it('finds the work, the chef and the day', () => {
    expect(read('Isha: Dev can you book the hall by Monday?')).toMatchObject([
      { title: 'Book the hall', chefName: 'Dev', deadline: '2027-01-04', priority: 'normal' },
    ])
  })
  it('gives "I will" to the person who wrote it, from a WhatsApp export', () => {
    expect(read('[01/01/27, 9:15 PM] Isha: I will print the posters tomorrow, urgent')).toMatchObject([
      { title: 'Print the posters', chefName: 'Isha', deadline: '2027-01-02', priority: 'rush' },
    ])
    expect(read('01/01/27, 9:15 pm - Farhan: please send the mail on 12 Jan')).toMatchObject([
      { title: 'Send the mail', chefName: '', deadline: '2027-01-12' },
    ])
  })
  it('takes a day that already passed to mean next year', () => {
    expect(read('Meera, order the banners by 30 Dec')[0].deadline).toBe('2027-12-30')
    expect(read('Meera, order the banners by Jan 5')[0].deadline).toBe('2027-01-05')
  })
  it('leaves out ordinary talk', () => {
    expect(read('Isha: that was fun\nDev: haha yes\n\nMeera: I got home')).toEqual([])
  })
})
