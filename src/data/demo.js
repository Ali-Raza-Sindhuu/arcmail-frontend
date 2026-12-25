/* The invented emails on the home page, and what their senders answer. Nobody is at the other end.
   A rule is [when it fits, its answers]. The first rule that fits is used, and its answers come one after the other. */
const no = /\b(no|nope|not|cannot|cant|dont|busy|sorry)\b(?! (a )?(problem|worries))|n['’]t\b/i
const asks = /\?|^\W*(what|when|where|which|who|why|how|(can|could|should|do) (i|we|you)|is|are|does)\b/i

const talk = [
  [/^\W*(hi+|hell?o+|hey+|(as)?salam\w*|good (morning|afternoon|evening))\b[^?]{0,14}$/i, 'Hi Alex! Did you see my email?', 'Hello again!'],
  [/\bhow (are|r) (you|u)\b|\bhow is it going\b|\bwhat['’]?s up\b/i, 'I am fine, thank you! It is a busy week.'],
  [/\b(who|what) are you\b|\byour name\b|\bare you (a |an )?(real|bot|robot|human|person|ai)\b/i, 'I am only part of this demo, and my answers are ready-made. In ARCMAIL you write to real people.'],
  [/\barcmail\b/i, 'ARCMAIL reads your emails, puts the urgent ones first, and prepares the replies. I am only part of its demo.'],
  [/^\W*(thanks|thank (you|u)|thx)\b[^?]{0,14}$/i, 'You are welcome!'],
  [/^\W*(bye|goodbye|good night|see you)\b[^?]{0,14}$/i, 'Bye, Alex! Have a nice day.'],
]

export const emails = [
  {
    id: 1, from: 'Nadia Rahman', when: 'Today at 9:12', subject: 'Client demo moved to tomorrow', tag: 'Critical', tone: 'red', todo: 'Send Nadia your slides', due: 'today',
    text: 'Hi Alex,\nthe client asked to move the demo to tomorrow at 10 am. Can you send me your slides tonight, so I can put everything together?',
    draft: 'Hi Nadia, no problem. I will send you my slides tonight, so you have time to put everything together. Best, Alex',
    answers: [
      [/^\W*(when|where)\b|\b(what time|link)\b|\b(when|where)\b.*\?/i, 'The demo starts at 10 am. Let us meet online at 9:45 and test everything first.'],
      [/\b(tomorrow|morning|late|later)\b/i, 'The demo is at 10 am, so I need your slides before 9. Is that okay?'],
      [no, 'Okay, no stress. Send me what you have, and I will finish the rest.'],
      [asks, 'Let me ask the client. I will tell you tonight.', 'Good question. Let us talk about it before the demo.'],
      [/./, 'Perfect, thank you Alex! I will put everything together as soon as I have your slides.', 'Great. See you tomorrow at the demo!', 'Okay, good to know. Thank you!'],
    ],
  },
  {
    id: 2, from: 'Lena Fischer', when: 'Yesterday at 16:40', subject: 'Interview invitation', tag: 'Critical', tone: 'red', todo: 'Choose an interview time', due: 'Thursday',
    text: 'Hi Alex,\nthank you for applying. We would like to invite you to a 45-minute video interview. Please choose a time by Thursday.',
    draft: 'Hi Lena, thank you for the invitation. I am free on [day and time]. I look forward to our talk. Best regards, Alex',
    answers: [
      // The draft leaves this gap for the user.
      [/\[day and time\]/i, 'Thank you, Alex. I think you forgot to fill in the day and time. When are you free?'],
      // A day or an hour, but not "I cannot on Monday".
      [/^(?!.*(\b(no|not|cannot|cant|busy)\b|n['’]t\b)).*(\b(today|tomorrow|morning|afternoon|(mon|tues|wednes|thurs|fri)day)\b|\d)/is, 'Great, that works for us. I will send you the video link today.', 'That is fine too. I changed it in our calendar.'],
      [no, 'No problem. Which day is better for you?'],
      [asks, 'Good question. We will talk about that in the interview.', 'I will ask the team and write to you tomorrow.'],
      [/./, 'Thank you, Alex. I look forward to our talk!', 'Good. Write to me any time if something changes.'],
    ],
  },
  {
    id: 3, from: 'Omar Siddiq', when: 'Yesterday at 11:05', subject: 'Can you review the invoice?', tag: 'High', tone: 'amber', todo: 'Check the hours on the invoice',
    text: 'Hey, I put the invoice draft in the shared folder. Could you check the hours before I send it out?',
    draft: 'Hi Omar, thanks. I will check the hours and write to you as soon as I am done. Best, Alex',
    answers: [
      [/^\W*(where|which)\b|\b(find|link|folder|file)\b|\b(where|which)\b.*\?/i, 'It is in the shared folder. The file is called "Invoice December".'],
      [/\b(wrong|mistakes?|missing|change|more|less|not (right|correct|okay|ok|good))\b|\d/i, 'Thanks for finding that. I will change it before I send it out.'],
      [no, 'No hurry. I will wait for you before I send it out.'],
      [asks, 'Let me look at it. I will write to you in a minute.', 'Good question. I will ask the client.'],
      [/\b(correct|perfect|checked|(is|are|looks?|all|everything) (good|fine|right|okay|ok))\b/i, 'Great, then I will send it to the client today.'],
      [/./, 'Thank you, Alex. I will wait for you before I send it out.', 'Okay, good to know. Thank you!'],
    ],
  },
]

export const contract = {
  from: 'Henrik Dahl', when: 'Wednesday at 18:26', subject: 'Finalizing the contract', tag: 'Critical', tone: 'red',
  text: 'Thanks for sending this over. I read the document and everything looks good.\n\nCan you send me the signed copy by Friday?',
  draft: 'Hi Henrik, thank you for checking it. I will send you the signed copy by Friday. Best, Alex',
  quick: ['I will send it today', 'Is Monday okay too?', 'I have a question first'],
  answers: [
    [/\b(monday|tomorrow|next week|later)\b/i, 'Yes, that is fine. Thank you for telling me early.'],
    [/\b(today|tonight|now)\b/i, 'Perfect, thank you Alex. Then we can start on Monday.'],
    [/\bfriday\b/i, 'Friday is perfect. Thank you, Alex!'],
    [/\ba question\b/i, 'Of course. What would you like to know?'],
    [/\bstart\b/i, 'We can start on Monday, as soon as I have the signed copy.'],
    [/\bhow long\b/i, 'It is for one year. We can make it longer after that.'],
    [/\b(price|pay|money|cost|how much)\b/i, 'The price is the one we agreed on. You can see it on page 3.'],
    [no, 'No problem. When can you send it?'],
    [asks, 'Good question. I will ask our lawyer and write to you tomorrow.', 'Let us talk about that on the phone. When can I call you?'],
    [/./, 'Great, thank you Alex. I look forward to working with you.', 'Okay, good to know. Thank you!'],
  ],
}

export function answerTo(text, answers, said) {
  const [, ...says] = [...talk, ...answers].find(([fits]) => fits.test(text))
  return says[said.filter((m) => !m.mine && says.includes(m.text)).length % says.length]
}
