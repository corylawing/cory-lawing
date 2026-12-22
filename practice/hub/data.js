// Fictional data shared by the dashboard, queues and reports. Nothing persists.
const all = ['home', 'consults', 'tasks', 'schedule', 'production', 'payroll', 'chat', 'more'];
export const roles = {
  owner: { name: 'Jordan', title: 'Owner', areas: all },
  doctor: { name: 'Dr. Chen', title: 'Doctor', areas: all.filter((k) => k !== 'payroll'), field: 'doctor' },
  manager: { name: 'Jo', title: 'Office manager', areas: all, field: 'lead' },
  coordinator: {
    name: 'Maya',
    title: 'Coordinator',
    areas: all.filter((k) => !['production', 'payroll'].includes(k)),
    field: 'coordinator',
  },
};
export function seed() {
  const offices = [
    {
      id: 'west',
      name: 'West',
      lead: 'Jo',
      doctor: 'Dr. Chen',
      assistant: '',
      backup: 'Ari',
      coordinator: 'Maya',
      consults: 100,
      starts: 42,
      previous: 50,
      production: 142000,
      target: 180000,
      corrections: ['Ari · Monday · 4 pm', 'Maya · Monday · 4:30 pm'],
      approved: false,
    },
    {
      id: 'lake',
      name: 'Lakeview',
      lead: 'Sam',
      doctor: 'Dr. Chen',
      assistant: 'Noah',
      coordinator: 'Jamie',
      consults: 80,
      starts: 45,
      previous: 41,
      production: 138000,
      target: 150000,
      corrections: [],
      approved: false,
    },
    {
      id: 'grove',
      name: 'Cedar Grove',
      lead: 'Alex',
      doctor: 'Dr. Patel',
      assistant: 'Lee',
      coordinator: 'Evan',
      consults: 90,
      starts: 55,
      previous: 51,
      production: 165000,
      target: 160000,
      corrections: [],
      approved: true,
    },
  ];
  for (const o of offices) {
    o.calls = [];
    o.tasks = [];
    o.chat = [];
  }
  const [west, lake] = offices;
  const due = (label) => ({ label, status: 'Due today' });
  west.calls = [
    'Requested a morning call',
    'Ready to schedule',
    'Asked about payment options',
    'Waiting on a referral',
    'Requested an afternoon call',
  ].map(due);
  lake.calls = ['Requested a lunch break call', 'Asked about appointment times'].map(due);
  west.tasks.push({ title: 'Confirm the scanner repair', owner: 'Jo', done: false });
  lake.tasks.push({ title: 'Check the supply delivery', owner: 'Sam', done: false });
  west.chat.push({ author: 'Ari', text: 'I can cover Room 3 from 8 am to 4 pm.' });
  lake.chat.push({
    author: 'Jamie',
    text: 'Restock the impression trays before the afternoon clinic.',
    request: true,
  });
  return offices;
}
export function visible(offices, role) {
  const { field, name } = roles[role];
  return field ? offices.filter((o) => o[field] === name) : offices;
}
export const messages = (o, role) => o.chat.filter((m) => !m.area || roles[role].areas.includes(m.area));
export const pending = (o) => o.calls.filter((x) => x.status === 'Due today').length;
export const open = (o) => o.tasks.filter((x) => !x.done).length;
export const issues = (o, role) =>
  pending(o) + open(o) + Number(!o.assistant) + Number(roles[role].areas.includes('payroll') && !o.approved);
export const totals = (list) =>
  list.reduce(
    (v, o) => ({
      calls: v.calls + pending(o),
      tasks: v.tasks + open(o),
      starts: v.starts + o.starts,
      consults: v.consults + o.consults,
      production: v.production + o.production,
      target: v.target + o.target,
      shifts: v.shifts + Number(!o.assistant),
    }),
    { calls: 0, tasks: 0, starts: 0, consults: 0, production: 0, target: 0, shifts: 0 },
  );
export function act(o, action, index = 0) {
  switch (action) {
    case 'cover':
      if (o.assistant) return;
      o.assistant = o.backup;
      o.chat.push({ author: 'Schedule', text: o.assistant + ' is confirmed for Room 3.' });
      return 'Coverage confirmed';
    case 'assign':
      if (!pending(o) || o.assigned) return;
      o.assigned = true;
      o.chat.push({ author: 'Consult tracker', text: o.coordinator + ' owns today’s callbacks.' });
      return 'Assigned to ' + o.coordinator;
    case 'book':
    case 'later':
      if (o.calls[index]?.status !== 'Due today') return;
      o.calls[index].status = action === 'book' ? 'Visit booked' : 'Call tomorrow';
      if (!pending(o))
        o.chat.push({ author: 'Consult tracker', text: 'Today’s callbacks all have an outcome.' });
      return o.calls[index].status;
    case 'check':
      if (!o.tasks[index]) return;
      o.tasks[index].done = !o.tasks[index].done;
      return o.tasks[index].done ? 'Task completed' : 'Task reopened';
    case 'task': {
      const message = o.chat[index];
      if (!message?.request || message.task) return;
      message.task = { title: message.text, owner: o.lead, done: false };
      o.tasks.push(message.task);
      return 'Assigned to ' + o.lead;
    }
    case 'correct':
      if (!o.corrections[index]) return;
      o.corrections.splice(index, 1);
      return 'Confirmed clock-out recorded';
    case 'approve':
      if (o.corrections.length || o.approved) return;
      o.approved = true;
      o.chat.push({ author: 'Payroll', area: 'payroll', text: 'Time sheet approved for export.' });
      return 'Time sheet approved';
  }
}
