export const specialties = { ortho: 'Orthodontics', dental: 'General dentistry', mixed: 'Both specialties' };
export const teams = ['1–10', '11–25', '26–50', '51–100', '101+', 'Unsure'];

// Each bottleneck has a concrete first intervention. A sample workflow never uses visitor data.
export const pathways = {
  growth: {
    label: 'Turn more consults into starts',
    icon: 'trend',
    question: 'Where do patients get stuck?',
    issues: [
      [
        'After the first consult',
        'consult calls',
        'Set a follow-up date for each patient who’s still deciding. Start with overdue calls.',
      ],
      [
        'Between referral and consult',
        'referrals consult',
        'Connect each referral to its consult outcome so coordinators can find the missing handoff.',
      ],
      [
        'We can’t tell where we lose people',
        'pipeline central',
        'Line up calls, consults and starts by month. Look for the first stage where volume drops.',
      ],
    ],
    title: 'Close the gap after a consult',
    measure: 'Track consults with a next step and starts from the same group of consults.',
    surprise:
      'Compare referral sources by starts. An office referring fewer patients might produce more starts than your busiest referrer.',
    next: 'referrals',
    metric: 'Treatment starts',
    period: 'per 100 consults',
    a: 50,
    b: 42,
    source: 'Consult and start reports',
    ask: 'Why did starts fall?',
    answer:
      'Both months had 100 consults. Eight fewer patients started. Five follow-ups are overdue. Check those first before changing marketing spend.',
    task: 'Review 5 overdue follow-ups',
    person: 'Maya',
    role: 'Coordinator',
    doctor: 'Five patients need a call. Flag any clinical questions for the treating doctor.',
    done: 'Five call outcomes logged. Two clinical questions are ready for review.',
    growth: true,
  },
  treatment: {
    label: 'Get accepted treatment scheduled',
    icon: 'check-circle',
    question: 'What happens after a patient says yes?',
    issues: [
      [
        'Patients leave without booking',
        'treatment tasks',
        'Create a daily list of accepted plans without an appointment and assign a follow-up owner.',
      ],
      [
        'Cancellations go unfilled',
        'treatment capacity',
        'Pair approved unscheduled work with openings of the right length. Have staff confirm suitability.',
      ],
      [
        'We lose track across providers',
        'treatment central',
        'Bring outstanding plans into one queue. Group by provider and date so older cases surface first.',
      ],
    ],
    title: 'Follow accepted plans through to booking',
    measure: 'Check how many accepted plans receive an appointment within seven days.',
    surprise:
      'A cancellation can trigger a list of suitable outstanding bookings, filtered by chair time and provider availability.',
    next: 'capacity',
    metric: 'Plans awaiting booking',
    period: 'end of month',
    a: 9,
    b: 16,
    source: 'Accepted plans and appointments',
    ask: 'Which plans need attention?',
    answer:
      'Six of the 16 accepted plans have been waiting over a week. Two openings match their appointment lengths. Ask the team to check suitability.',
    task: 'Review 6 outstanding bookings',
    person: 'Sam',
    role: 'Front desk',
    doctor: 'Review the treatment sequence before offering an earlier appointment.',
    done: 'Six plans reviewed. Two visits booked and four follow-up dates set.',
  },
  recall: {
    label: 'Fill hygiene openings and manage recall',
    icon: 'calendar',
    question: 'Where does the schedule break down?',
    issues: [
      [
        'Last-minute cancellations',
        'recall capacity',
        'Match open hygiene slots to recall dates. Give the front desk a short list to check before calling.',
      ],
      [
        'Patients leave without rebooking',
        'recall tasks',
        'Flag completed hygiene visits without a future appointment for a daily front desk review.',
      ],
      [
        'Overdue recall lists are too long',
        'recall central',
        'Group overdue recalls by last visit and remove patients already booked before the team starts calling.',
      ],
    ],
    title: 'Put open hygiene time to work',
    measure: 'Compare open hygiene hours and completed visits after each recall cycle.',
    surprise:
      'The team can skip anyone already booked, even when the recall list came from a different report.',
    next: 'sync',
    metric: 'Open hygiene hours',
    period: 'next 7 days at each check',
    a: 6,
    b: 12,
    source: 'Hygiene schedule and recall report',
    ask: 'Where can we fill gaps?',
    answer:
      'Four one-hour openings match overdue recalls. Three people on the list already have appointments. Exclude them and check contact preferences before calling.',
    task: 'Review 4 hygiene openings',
    person: 'Alex',
    role: 'Front desk',
    doctor: 'Confirm the recommended recall intervals in the clinical system.',
    done: 'Three appointments confirmed. One opening remains on the schedule.',
  },
  insurance: {
    label: 'Resolve insurance and claim delays',
    icon: 'receipt',
    question: 'Where does billing stall?',
    issues: [
      [
        'Verification before visits',
        'insurance tasks',
        'Flag tomorrow’s unverified visits for a named team member before check-in.',
      ],
      [
        'Aging claims',
        'insurance late',
        'Group outstanding claims by payer and age. Assign the oldest exceptions for review.',
      ],
      [
        'Missing documents',
        'insurance escalation',
        'Route missing documentation requests to the right team and escalate overdue responses.',
      ],
    ],
    title: 'Give billing exceptions an owner',
    measure: 'Track outstanding exceptions by age and check which ones were resolved on time.',
    surprise:
      'A daily check can distinguish missing source reports from a real improvement in your outstanding queue.',
    next: 'sync',
    metric: 'Open billing exceptions',
    period: 'at month end',
    a: 12,
    b: 19,
    source: 'Verification and billing reports',
    ask: 'Which items are urgent?',
    answer:
      'Seven exceptions still need documents. Three involve tomorrow’s appointments. Verify those in the billing system first.',
    task: 'Check 3 urgent exceptions',
    person: 'Jo',
    role: 'Billing',
    doctor: 'Review any missing clinical documentation in the practice system.',
    done: 'Two checks resolved. One request for documentation is with the doctor.',
  },
  team: {
    label: 'Keep shifts and daily work covered',
    icon: 'users',
    question: 'What are you chasing during the day?',
    issues: [
      [
        'Last-minute coverage',
        'schedule rules leave',
        'Match open shifts to trained, available staff. Keep approval with the office lead.',
      ],
      [
        'Requests buried in texts',
        'chat tasks alerts',
        'Turn a team message into an assigned request with a due date and reply in the same thread.',
      ],
      [
        'Missing hours before payroll',
        'clock pay',
        'Compare time entries with scheduled shifts and request corrections before payroll closes.',
      ],
      [
        'Room checks and supplies',
        'day supplies tasks',
        'Start each huddle with missed checks and low stock. Give each exception an owner.',
      ],
    ],
    title: 'Start the day with a clear handoff',
    measure: 'Check unresolved requests at opening and how long it takes to confirm an owner.',
    surprise: 'A change to the roster can reassign opening checks to the person actually covering the shift.',
    next: 'day',
    metric: 'Unassigned opening checks',
    period: 'at 7:30 am',
    a: 2,
    b: 5,
    source: 'Shift roster and opening checklist',
    ask: 'Who can cover today?',
    answer:
      'An assistant called out. Ari is available and trained for Room 3. Maya is already assigned. Confirm coverage before moving the five checks.',
    task: 'Cover Room 3 and its 5 checks',
    person: 'Ari',
    role: 'Assistant',
    doctor: 'Room 3 is waiting for its opening checks. Confirm readiness before the first appointment.',
    done: 'Ari confirmed coverage and completed all five checks. Room 3 is ready.',
  },
  data: {
    label: 'Get answers without rebuilding reports',
    icon: 'spark',
    question: 'What makes your numbers hard to trust?',
    issues: [
      [
        'I combine several spreadsheets',
        'central ai',
        'Bring approved totals into one place. Let managers ask questions and see which report supports each answer.',
      ],
      [
        'Offices use different definitions',
        'central score',
        'Agree on one definition for each measure, then check every location against its source report.',
      ],
      [
        'People enter the same update twice',
        'central writeback',
        'Capture an update once. Test a staff-approved transfer back to the source if the vendor permits it.',
      ],
      [
        'Reports arrive late or incomplete',
        'central sync',
        'Check report dates before publishing results and alert the person who can correct the feed.',
      ],
    ],
    title: 'Find the reason behind a change',
    measure: 'Compare time spent preparing reports and count corrections after publication.',
    surprise: 'An AI assistant can show its source and withhold an answer when a report is incomplete.',
    next: 'ai',
    metric: 'Reported visits',
    period: 'through Friday',
    a: 125,
    b: 100,
    source: 'Visit totals and import log',
    ask: 'Are visits really down?',
    answer:
      'Friday’s report is missing. Both weeks show 100 visits through Thursday. Wait for Friday before changing staffing.',
    task: 'Check Friday’s missing report',
    person: 'Alex',
    role: 'Office lead',
    doctor: 'Use complete days for the comparison before changing clinic hours.',
    done: 'Friday added 26 visits. The week closed at 126 versus 125 the week before.',
  },
};
export function goals(type) {
  return [
    ...(type === 'dental' ? [] : ['growth']),
    ...(type === 'ortho' ? [] : ['treatment', 'recall', 'insurance']),
    'team',
    'data',
  ];
}
export function recommend(s) {
  const flow = pathways[s.goal],
    issue = flow.issues[s.issue];
  const ids = new Set(issue[1].split(' '));
  if (s.offices > 1 && s.goal === 'data') ids.add('score');
  if (['26–50', '51–100', '101+'].includes(s.team) && s.goal === 'team') ids.add('access');
  if (s.systems.some((x) => x.name === 'No practice software')) ids.delete('writeback');
  return [...ids];
}

// For bottlenecks where the decision changes, use a different dataset and handoff.
const examples = {
  'growth-0': {
    title: 'Give every patient a next step',
    metric: 'Follow-ups overdue',
    period: 'at the weekly huddle',
    a: 3,
    b: 7,
    source: 'Consult log and coordinator worklist',
    ask: 'Who still needs a call?',
    answer:
      'Two of the seven patients booked after the list was printed. Five still need a call. Check the latest appointments before assigning follow-up.',
    surprise:
      'Compare referral sources by how many patients actually start treatment. A smaller referrer can bring in more starts.',
  },
  'growth-1': {
    title: 'Follow referrals through to starts',
    metric: 'Treatment starts',
    period: 'from recent referrals',
    labels: ['Oak Dental', 'Lake Dental'],
    a: 6,
    b: 9,
    source: 'Referral and treatment reports',
    ask: 'Which referral source stands out?',
    answer:
      'Lake had 9 starts from 12 referrals. Oak had 6 from 20. Five Oak referrals never booked a consult. Check that handoff before changing outreach.',
    task: 'Check 5 unbooked referrals',
    done: 'Three consults booked. Two callbacks scheduled.',
    doctor: 'Review the referral handoff with the coordinator.',
    next: 'pipeline',
    surprise:
      'Compare referrals, booked exams and attended visits side by side to see where patients drop out.',
  },
  'team-1': {
    title: 'Turn messages into owned tasks',
    metric: 'Unassigned requests',
    period: 'at opening',
    a: 2,
    b: 6,
    source: 'Team channel and request log',
    ask: 'What needs a reply?',
    answer:
      'Three messages concern the same scanner. Sam offered to call support, but nobody owns the repair. Link those messages to a single task.',
    person: 'Sam',
    role: 'Office lead',
    task: 'Contact scanner support',
    doctor: 'Use Room 2 until the scanner repair is confirmed.',
    done: 'Support ticket logged. The room lead and doctor received the update.',
    measure: 'Track requests that go unassigned or miss a due date.',
    next: 'escalation',
    surprise:
      'If the scanner is still down before the next shift, the incoming lead can inherit the open ticket automatically.',
  },
  'team-2': {
    title: 'Catch missing hours before payroll',
    metric: 'Time entries to review',
    period: 'per pay period',
    a: 2,
    b: 5,
    source: 'Time clock and approved schedule',
    ask: 'What needs correcting?',
    answer:
      'Three absences already have approved leave. Two shifts have no clock-out. Ask the team to confirm those times before sign-off.',
    person: 'Jo',
    role: 'Office lead',
    task: 'Request 2 time corrections',
    doctor:
      'Managers handle time corrections. You see the coverage schedule without individual payroll details.',
    done: 'Two corrections returned to payroll for approval.',
    measure: 'Compare time spent resolving exceptions and corrections after payday.',
    next: 'leave',
    surprise:
      'Approved leave can appear beside a missing entry so the office lead can clear an absence without chasing the employee.',
  },
  'team-3': {
    title: 'Open every room on time',
    metric: 'Checks still open',
    period: 'at 7:45 am',
    a: 1,
    b: 4,
    source: 'Opening checklist and stock log',
    ask: 'What is blocking the first visit?',
    answer:
      'Room 3 is short of gloves. An order is already on the way. Check the supply closet before placing a second order.',
    task: 'Restock Room 3',
    doctor: 'Confirm the room is ready before the first visit.',
    done: 'Room 3 restocked from existing supplies. The lead confirmed readiness.',
    next: 'budget',
    surprise:
      'The person ordering can see the remaining supply budget and pending orders before approving a purchase.',
  },
  'insurance-1': {
    title: 'Follow up on aging claims',
    metric: 'Claims over 30 days',
    period: 'month end',
    a: 12,
    b: 19,
    source: 'Claims aging and payer status',
    ask: 'Where are claims stuck?',
    answer:
      'Seven claims are waiting on the same payer. Three of those need a document check. Review them before contacting the payer.',
    task: 'Review 3 pending claims',
    done: 'Three document checks complete. The payer follow-up is scheduled.',
  },
  'data-2': {
    title: 'Enter approved updates once',
    metric: 'Duplicate updates',
    period: 'weekly review',
    a: 19,
    b: 28,
    source: 'Office tracker and practice software',
    ask: 'Which updates are safe to send?',
    answer:
      'Five updates are pending. Four match the current records. One has changed since the last export. Hold it for manual review.',
    task: 'Review 4 proposed updates',
    doctor: 'A manager must approve changes. The reporting assistant can only read summaries.',
    done: 'Four updates approved and confirmed. One conflict remains for review.',
    measure: 'Check duplicate entries, failed transfers and time spent resolving mismatches.',
    next: 'history',
    surprise:
      'A record changed by another team member can stop a pending update and trigger a review before anything is overwritten.',
  },
};
export function exampleFor(s) {
  const base = pathways[s.goal];
  if (!base || !Number.isInteger(s.issue)) return null;
  const example = { ...base, ...examples[s.goal + '-' + s.issue] };
  if (s.systems.some((x) => x.name === 'No practice software') && s.goal === 'data' && s.issue === 2) {
    example.title = 'Collect team updates in one place';
    example.issues = base.issues.map((row, i) =>
      i === 2
        ? [
            row[0],
            row[1],
            'Start with one shared record of approved updates. A connection back to practice software requires a supported system.',
          ]
        : row,
    );
  }
  return example;
}
