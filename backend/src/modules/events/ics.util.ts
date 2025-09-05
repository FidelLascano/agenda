
function pad(n:number){ return (n<10?'0':'')+n }
function toICSDate(dt: Date){
  return dt.getUTCFullYear().toString()+pad(dt.getUTCMonth()+1)+pad(dt.getUTCDate())+'T'+pad(dt.getUTCHours())+pad(dt.getUTCMinutes())+pad(dt.getUTCSeconds())+'Z'
}
export function buildEventICS(ev: any){
  const uid = ev.id || Math.random().toString(36).slice(2)
  const dtStart = toICSDate(new Date(ev.start_at))
  const dtEnd = toICSDate(new Date(ev.end_at))
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WebDeEventos//Agenda Académica//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toICSDate(new Date())}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${(ev.title||'Evento').replace(/\n/g,' ')}`,
    ev.location ? `LOCATION:${String(ev.location).replace(/\n/g,' ')}` : null,
    ev.description ? `DESCRIPTION:${String(ev.description).replace(/\n/g,' ')}` : null,
    ev.rrule ? `RRULE:${ev.rrule}` : null,
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean)
  return lines.join('\r\n')
}
export function buildCalendarICS(events: any[]){
  const head = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WebDeEventos//Agenda Académica//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH']
  const tail = ['END:VCALENDAR']
  const body = events.map(ev => {
    const uid = ev.id || Math.random().toString(36).slice(2)
    const dtStart = (new Date(ev.start_at))
    const dtEnd = (new Date(ev.end_at))
    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${toICSDate(new Date())}`,
      `DTSTART:${toICSDate(dtStart)}`,
      `DTEND:${toICSDate(dtEnd)}`,
      `SUMMARY:${(ev.title||'Evento').replace(/\n/g,' ')}`,
      ev.location ? `LOCATION:${String(ev.location).replace(/\n/g,' ')}` : null,
      ev.description ? `DESCRIPTION:${String(ev.description).replace(/\n/g,' ')}` : null,
      ev.rrule ? `RRULE:${ev.rrule}` : null,
      'END:VEVENT'
    ].filter(Boolean).join('\r\n')
  })
  return [...head, ...body, ...tail].join('\r\n')
}
