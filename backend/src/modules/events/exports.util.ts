
export function regsToCsv(items: { user: { name:string, email:string }, status:string, waitlist_position?: number|null }[]) {
  const header = 'name,email,status,waitlist_position\n'
  const lines = items.map(r => [
    csvEscape(r.user.name || ''),
    csvEscape(r.user.email || ''),
    csvEscape(r.status || ''),
    (r.waitlist_position ?? '').toString()
  ].join(','))
  return header + lines.join('\n')
}

function csvEscape(v: string) {
  if (v.includes(',') || v.includes('"') || v.includes('\n')) {
    return '"' + v.replace(/"/g, '""') + '"'
  }
  return v
}
