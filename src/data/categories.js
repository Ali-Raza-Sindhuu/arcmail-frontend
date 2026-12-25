/* The groups every account starts with. The home page shows these; the app shows the user's own.
   `icon` is a 24x24 outline path. */
export const categories = [
  { id: 'work', name: 'Work', tone: 'orange', icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16' },
  { id: 'university', name: 'University', tone: 'violet', icon: 'M2 9.5 12 5l10 4.5L12 14zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5' },
  { id: 'jobs', name: 'Jobs', tone: 'pink', icon: 'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.5-4 3.5-5.5 7-5.5s6.5 1.5 7 5.5' },
  { id: 'bank', name: 'Bank', tone: 'blue', icon: 'M3 10l9-5 9 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 19.5h16' },
  { id: 'security', name: 'Security', tone: 'red', icon: 'M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2.2 2.2L15.2 10' },
  { id: 'newsletters', name: 'Newsletters', tone: 'grey', icon: 'M5 5h14v14H5zM8 9h8M8 12h8M8 15h5' },
  { id: 'promotions', name: 'Promotions', tone: 'amber', icon: 'M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01' },
  { id: 'social', name: 'Social', tone: 'green', icon: 'M4 5h16v11h-9l-4 3.5V16H4z' },
]

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]))

/* How a group looks: `chip` for a label, `bar` for a line or a bar in a chart. All look the same, the icon tells them apart. */
export const look = { chip: 'bg-ink/[0.08] text-soft', bar: '#8a8a8a' }
