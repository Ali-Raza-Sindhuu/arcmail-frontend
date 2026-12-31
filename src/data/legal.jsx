import { Link } from 'react-router-dom'

/* The Privacy Policy and the Terms of Service. Every part has a short answer from ARCMAIL and the full text.
   They describe what the code really does. When the agent, the database or a service changes, change them too, with the date. */
export const updated = '27 December 2026'
// The address people can write to. Until it is set, the pages say that it is still missing.
export const contact = ''

const Out = ({ to, children }) => <a href={to} target="_blank" rel="noreferrer">{children}</a>

function Rows({ rows }) {
  return (
    <dl className="border-b border-edge">
      {rows.map(([name, text]) => (
        <div key={name} className="gap-x-6 border-t border-edge py-3.5 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="font-medium text-ink">{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}

const Contact = () => contact
  ? <p>Write to us at <a href={`mailto:${contact}`}>{contact}</a>.</p>
  : <p className="w-fit rounded-[0.9rem] bg-amber-tint px-4 py-2.5 text-amber">The contact address will be added here before ARCMAIL opens to everyone.</p>

const privacy = {
  title: 'Privacy Policy',
  lead: 'What ARCMAIL reads, what it keeps, and how you delete it. Every part starts with a short answer.',
  parts: [
    {
      id: 'collect',
      name: 'What ARCMAIL collects',
      short: 'Your name and email when you sign up. Your emails only after you connect Gmail.',
      text: (
        <>
          <p>ARCMAIL reads your emails, shows what needs you and tracks your job applications. "We" are the people who run it. This is what we collect to do that:</p>
          <Rows rows={[
            ['Your account', 'Your name, your email address and, if you choose one, your password. We only save a scrambled form of the password, so nobody can read it.'],
            ['Google sign-in', 'Google tells us your name, your email address and the number of your Google account. This does not open your Gmail. Google may also send your picture, which we do not save.'],
            ['Your Gmail', 'Only after you connect it: the emails described in the next part, your Gmail address, and the key from Google that lets ARCMAIL read and, if you allow it, send.'],
            ['Your CV in Google Drive', 'Only if you pick it: what stands in this one file, its name, the link to it, and the key from Google that opens it. ARCMAIL sees no other file of yours.'],
            ['Your applications', 'The CV, the email, the letters, the messages and the interview notes ARCMAIL makes for a job, the address an application goes to, and when it was sent.'],
            ['Your job profile', 'Only if you fill it in, or pick a CV: your skills, experience, education and the jobs you look for. If you add a CV, ARCMAIL takes these facts from it and does not save the file.'],
            ['Your choices', 'What you mark as done, the dates you set, your categories, rules and settings, what you write about yourself for replies, your notes on jobs, and your chat with ARCMAIL.'],
            ['Technical data', 'For every sign-in, ARCMAIL saves the time and the name of your browser and system, so that you can see your devices in the settings. The company that hosts ARCMAIL logs requests, for example the IP address, the time and the browser. After a wrong password, our server notes the IP address and the email in its memory, to stop people from guessing.'],
          ]} />
          <p>We use this data to run ARCMAIL for you as agreed in the <Link to="/terms">Terms of Service</Link>, to read your Gmail and your CV with your permission, and to keep the service safe. We use no analytics, no ads and no trackers.</p>
        </>
      ),
    },
    {
      id: 'emails',
      name: 'What happens to your emails',
      short: 'I read them. I send an email only if you allow it and approve that one. I never change or delete an email.',
      text: (
        <>
          <p>Connecting Gmail is your choice, and a separate step after signing in. Google then gives ARCMAIL <strong>read-only</strong> access. Without it, you can still try ARCMAIL with sample emails.</p>
          <ul>
            <li><strong>Inbox.</strong> When you start the agent, ARCMAIL reads the newest email in each of your last 30 inbox conversations: the sender, the date, the subject and a short preview.</li>
            <li><strong>Job tracker.</strong> Only if you start it, ARCMAIL looks for emails about your applications from the last six months, and for emails with open jobs from the last 45 days. It reads their text.</li>
            <li><strong>Replies.</strong> If an email needs an answer, ARCMAIL reads its whole text and writes a reply. You can turn this off in the settings.</li>
            <li><strong>Damaged emails.</strong> ARCMAIL repairs text that is only garbled. A job email that is really broken is set aside, and you see why.</li>
            <li><strong>Open jobs.</strong> ARCMAIL reads the public job boards of companies at Greenhouse, Lever and Ashby. It tells them nothing about you.</li>
            <li><strong>Applications.</strong> If a job names an email address and fits you, ARCMAIL prepares an application: a CV and an email. You can turn this off next to your CV.</li>
            <li><strong>Chat.</strong> If you ask something, ARCMAIL can search your whole Gmail for the answer, and open the emails it finds.</li>
            <li><strong>Check by itself.</strong> If you turn this on, ARCMAIL looks for new emails every 5 minutes while it is open in your browser. When it is closed, it reads nothing.</li>
          </ul>
          <p>Sending is a second permission that you can give or leave out. With it, ARCMAIL sends a reply or an application only after you have pressed the button to send that one. Without it, you copy the text and send it yourself.</p>
          <p>ARCMAIL never opens attachments, and never opens the links in an email. It does not apply on websites.</p>
          <p>The people who run ARCMAIL do not read your emails, unless you ask for help and agree to it, or the law or a security problem makes it necessary.</p>
        </>
      ),
    },
    {
      id: 'drive',
      name: 'Your Google Drive',
      short: 'I open the one CV you pick, and save the new CVs in a folder of my own. I never touch your other files.',
      text: (
        <>
          <p>Picking a CV is your choice, and a permission of its own. You pick the file on Google's own page. Google then opens only this file to ARCMAIL, and the files that ARCMAIL makes itself.</p>
          <ul>
            <li><strong>Reading.</strong> ARCMAIL reads your CV when you pick it, and again when you have changed it.</li>
            <li><strong>New CVs.</strong> For each kind of job, ARCMAIL makes a new CV from yours, only with facts that stand in it. It saves the PDF in the folder "ARCMAIL CVs" in your Drive, so that you can use it again.</li>
            <li><strong>Your files.</strong> ARCMAIL never changes, shares or deletes a file of yours, and cannot see the others.</li>
          </ul>
          <p>If you disconnect your CV or Gmail, ARCMAIL forgets what stands in it, and the key. The PDFs in your Drive belong to you and stay there.</p>
        </>
      ),
    },
    {
      id: 'ai',
      name: 'What the AI gets',
      short: 'A few lines of each email, so it can tell what is important. For job emails, replies and the chat it also gets the text.',
      text: (
        <>
          <p>The AI runs at OpenAI, a company in the United States. If OpenAI does not answer, Groq steps in, another company in the United States. The AI looks for tricks first. Then two AI models sort your emails, and one decides when the two disagree. ARCMAIL sends them only this:</p>
          <Rows rows={[
            ['Every email', 'The sender, the date, the subject and up to 600 characters of the preview. Also your categories, and the last emails you moved to another one, so that it learns from you.'],
            ['Your categories', 'To make them, the AI gets the senders and subjects of your emails.'],
            ['Job emails', 'The sender, the date, the subject, up to 3,000 characters of the text and the start of the links in it. Also the companies and roles already in your list, so that no job is added twice.'],
            ['Job ads and your CV', 'The text you paste or upload, once. To compare you with a job, it gets the skills and facts in your job profile, but not your name.'],
            ['Your CV from Drive', 'Its whole text, when ARCMAIL reads it. The AI only sorts it into a form.'],
            ['Applications, letters and interviews', 'What stands in your CV or your job profile, without your phone number and address, the facts of the job, your name, and what you wrote about yourself in the settings.'],
            ['Replies', 'Up to 3,000 characters of the email, your name, and what you wrote about yourself in the settings. If you press "Learn", also the replies you have changed, to see how you write.'],
            ['Rules', 'The sentence you write to make a rule. If a rule asks what an email is about, also the lines of your new emails.'],
            ['Chat', 'Your questions, the earlier answers, and the emails, tasks and jobs needed for the answer.'],
          ]} />
          <p>The AI answers with a category, a summary, a to-do, a date, a reply or an application. It only sorts and suggests. It makes no decision about you.</p>
          <p>OpenAI can keep these lines for up to 30 days to look for misuse, or longer if the law demands it. It does not train AI models with them unless we agree, and we do not agree. <Out to="https://developers.openai.com/api/docs/guides/your-data">How OpenAI handles data</Out></p>
          <p>Groq does not keep these lines by default. To look into a fault or misuse, it can keep them for up to 30 days. Its terms do not allow it to train AI models with them unless we agree, and we do not agree. <Out to="https://console.groq.com/docs/your-data">How Groq handles data</Out></p>
        </>
      ),
    },
    {
      id: 'google',
      name: 'The promise to Google',
      short: 'Your Gmail and Drive data works only for you. No ads, no selling, no training of AI models.',
      text: (
        <>
          <p>ARCMAIL's use and transfer to any other app of information received from Google APIs will adhere to the <Out to="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including the Limited Use requirements.</p>
          <p>In simple words, for everything that comes from your Gmail and your Drive:</p>
          <ul>
            <li>We use it only for the features you see in ARCMAIL.</li>
            <li>We pass it on only to run these features, for security, or if the law demands it.</li>
            <li>We never sell it, and never use it for ads or to judge if somebody gets a loan.</li>
            <li>We do not use data from Google Workspace APIs to develop, improve or train general AI or machine learning models.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'services',
      name: 'Who else handles your data',
      short: 'Five companies help me run. Nobody else gets your data.',
      text: (
        <>
          <p>We do not sell or rent your data. These companies handle it only to run ARCMAIL:</p>
          <Rows rows={[
            ['Google', 'Signs you in, lets ARCMAIL read your Gmail and the CV you pick, sends what you approve, and keeps the new CVs in your Drive. Your emails and files are already there.'],
            ['OpenAI', 'Runs the AI and gets what is described above. United States.'],
            ['Groq', 'Runs the AI when OpenAI does not answer, and then gets the same. United States.'],
            ['Vercel', 'Hosts the website and the server, so every request passes through it. The server is in the United States.'],
            ['Neon', 'Stores the database with your account, the saved lines of your emails, your CV, your jobs and your applications. United States.'],
          ]} />
          <p>Your data is therefore handled in the United States, where privacy law may differ from the law in your country.</p>
          <p>We give data to authorities only if the law makes us. If other people ever take over ARCMAIL, we tell you first, and your Gmail data moves only if you agree.</p>
        </>
      ),
    },
    {
      id: 'time',
      name: 'How long it is kept',
      short: 'I clear out old emails whenever I read new ones. If you disconnect Gmail, all of them go at once.',
      text: (
        <>
          <Rows rows={[
            ['Inbox emails', 'The last 30, and older ones for up to 30 days. Each time the agent reads your inbox, it removes what is older. If you stop using ARCMAIL, the last ones stay until you disconnect Gmail or your account is deleted.'],
            ['Text of emails', 'Not kept. It is used only while the AI reads it. The chat is the exception: what ARCMAIL opened to answer you stays with the chat.'],
            ['Replies', 'With their history, for 30 days after the last change. Each time the agent reads your inbox, it removes older ones.'],
            ['Your chat', 'Until you press "New chat". A chat older than 7 days is removed the next time you use the chat.'],
            ['Record of my work', 'What the agent did, how long it took and what went wrong, for 30 days. Older records are removed the next time it works.'],
            ['Your jobs', 'Until you disconnect Gmail. Jobs you saved from a company\'s job board stay until you remove them or delete your account. Open jobs that you did not save leave after 45 days, when ARCMAIL looks for new ones. If you remove a single job, a note about its emails stays, so that the job is not added again.'],
            ['Your applications', 'As long as the job is in your list. The email you have sent stays in your Gmail, and the PDF in your Drive.'],
            ['Your CV and its key', 'What ARCMAIL has read, and the key to the file: until you disconnect your CV or Gmail.'],
            ['Key to your Gmail', 'Until you disconnect Gmail or end the access at Google.'],
            ['Your sign-in', '12 hours, or 30 days with "Remember me".'],
            ['Your account', 'With your categories, rules, settings and job profile: until you change them or delete the account.'],
          ]} />
        </>
      ),
    },
    {
      id: 'safety',
      name: 'How it is protected',
      short: 'The keys to your Gmail and your CV are encrypted, and your password is never saved as you typed it.',
      text: (
        <>
          <ul>
            <li>Everything between you, ARCMAIL and the services travels over encrypted connections.</li>
            <li>The keys to your Gmail and your CV are encrypted before they are saved. What opens them is not in the database.</li>
            <li>Passwords and sign-ins are saved only in a scrambled form that cannot be turned back.</li>
            <li>After several wrong passwords, more attempts are blocked for a while.</li>
            <li>ARCMAIL checks emails for text that tries to give the AI orders. The AI itself cannot send anything.</li>
            <li>You see where you are signed in, and can sign out every other device.</li>
          </ul>
          <p>No service is perfectly safe. If something happens to your data, we tell you what happened and what you can do, as the law requires.</p>
        </>
      ),
    },
    {
      id: 'choices',
      name: 'Your choices',
      short: 'You can stop me at any time, here or in your Google account.',
      text: (
        <>
          <Rows rows={[
            ['Disconnect Gmail', 'Press "Disconnect Gmail" in the settings. The access ends, and your emails, replies, applications, chat, records and the jobs from your emails are deleted from ARCMAIL. It forgets your CV, too. Jobs you saved from a job board stay.'],
            ['Disconnect your CV', 'Press "CV" on the Jobs page, then "Disconnect my CV". Your files in Drive stay.'],
            ['Stop sending', 'Take back only the permission to send, in the settings. ARCMAIL then goes on reading.'],
            ['Take a copy', 'Download what ARCMAIL has saved about you as a file, in the settings.'],
            ['End it at Google', <>Remove ARCMAIL in your <Out to="https://myaccount.google.com/connections">Google account</Out>. It cannot read anything after that. What is already saved goes when you disconnect Gmail in ARCMAIL.</>],
            ['Delete everything', 'Delete your account in the settings. Everything in it goes at once, and the access to Gmail and your CV ends.'],
          ]} />
          <p>You can also ask us to correct or limit your data, or object to how we use it. We answer within one month. If you are not happy with the answer, you can complain to the data protection authority in your country.</p>
        </>
      ),
    },
    {
      id: 'cookies',
      name: 'Cookies',
      short: 'Only the ones I need to sign you in. That is why you see no cookie banner.',
      text: (
        <Rows rows={[
          ['arcmail_session', 'Keeps you signed in, for 12 hours or 30 days.'],
          ['arcmail_gmail', 'Protects you while you are on the Google page. It is gone after 10 minutes at the latest.'],
          ['arcmail-auto', 'Not a cookie, but a note in your browser that says if "Check by itself" is on.'],
        ]} />
      ),
    },
    {
      id: 'contact',
      name: 'Changes and contact',
      short: 'If something important changes, I tell you here before it starts.',
      text: (
        <>
          <p>We change this page when ARCMAIL changes. The date at the top shows the last time. We announce important changes in ARCMAIL before they start.</p>
          <p>ARCMAIL is not made for people under 16. If a child has made an account, please tell us, and we delete it.</p>
          <Contact />
        </>
      ),
    },
  ],
}

const terms = {
  title: 'Terms of Service',
  lead: 'What you can expect from ARCMAIL, and what it expects from you. Every part starts with a short answer.',
  parts: [
    {
      id: 'agreement',
      name: 'The agreement',
      short: 'If you use me, you agree to these terms. If you do not agree, please do not use ARCMAIL.',
      text: (
        <>
          <p>These terms are an agreement between you and the people who run ARCMAIL ("we"). It starts when you create an account or sign in with Google.</p>
          <p>You must be at least 16 years old, and old enough to make this agreement in your country. If you use ARCMAIL for a company, you must be allowed to agree for it.</p>
          <p>The <Link to="/privacy">Privacy Policy</Link> explains what happens to your data.</p>
        </>
      ),
    },
    {
      id: 'service',
      name: 'What ARCMAIL does',
      short: 'I read your emails, show what needs you, prepare replies and applications, and track your jobs.',
      text: (
        <>
          <p>ARCMAIL makes categories that fit your emails, sorts your emails into them, puts the urgent ones first, writes short summaries and prepares replies. It answers questions about your emails, and follows the rules you set. The job tracker makes a list of your applications and of open jobs from your emails. For a job with an email address, it can make a CV from yours and write the application.</p>
          <p>ARCMAIL never changes or deletes an email in your Gmail. It sends a reply or an application only if you have allowed it to send, and have approved that one. Moving an email to a category or marking it as done happens only in ARCMAIL.</p>
          <p>ARCMAIL is still in testing. Features can change, have faults or be missing for a while, so please do not make it the only way you read your email.</p>
        </>
      ),
    },
    {
      id: 'account',
      name: 'Your account',
      short: 'Use your own email address, and keep your login to yourself.',
      text: (
        <>
          <ul>
            <li>Sign up with an email address that belongs to you.</li>
            <li>Keep your password secret, and do not use it anywhere else.</li>
            <li>Tell us if you think that somebody else is using your account.</li>
          </ul>
          <p>If you continue with Google and there is already an account with your address, ARCMAIL connects the two. The old password can end when this happens. It keeps out strangers who signed up with your address.</p>
        </>
      ),
    },
    {
      id: 'gmail',
      name: 'Your Gmail',
      short: 'You give me permission to read, and to send only if you like. You can take it back whenever you want.',
      text: (
        <>
          <p>If you connect Gmail, you allow ARCMAIL to read your emails and to pass the parts described in the <Link to="/privacy#ai">Privacy Policy</Link> on to the AI service. To send replies, ARCMAIL asks for a second permission.</p>
          <p>Connect only a mailbox that is yours. For a mailbox from work or school, please check first if you are allowed to. Google's own terms apply to your Gmail as before.</p>
          <p>If you pick a CV in Google Drive, you allow ARCMAIL to read this file and to save the CVs it makes in a folder in your Drive.</p>
          <p>To take the permission back, press "Disconnect Gmail" in the settings.</p>
        </>
      ),
    },
    {
      id: 'mistakes',
      name: 'AI can be wrong',
      short: 'I make mistakes. Read the email itself before you pay, sign, answer or let a date pass.',
      text: (
        <>
          <p>An AI writes the categories, summaries, dates, replies and answers. They can be wrong or incomplete, and an important email can end up far down the list.</p>
          <ul>
            <li>Check names, dates and amounts in the email itself.</li>
            <li>Read every reply before you approve it. What you send is your message.</li>
            <li>Read every CV and application before you approve it. ARCMAIL uses only facts from your CV, but you answer for what stands there.</li>
            <li>Be as careful with links and strange senders as always. ARCMAIL warns you about some tricks, but it does not find every fraud.</li>
          </ul>
          <p>ARCMAIL gives no legal, financial, medical or career advice.</p>
        </>
      ),
    },
    {
      id: 'fair',
      name: 'Fair use',
      short: 'Use me for your own inbox. Do not break things, and do not use me against others.',
      text: (
        <>
          <p>Please do not:</p>
          <ul>
            <li>open the mailbox or the account of somebody else,</li>
            <li>get around limits or security, or overload the service,</li>
            <li>use ARCMAIL for spam, fraud or anything else that is against the law,</li>
            <li>sell ARCMAIL or offer it as your own.</li>
          </ul>
          <p>If you find a security problem, please tell us before you tell others.</p>
        </>
      ),
    },
    {
      id: 'owner',
      name: 'What belongs to whom',
      short: 'Your emails stay yours. So do the replies, CVs and applications I write for you.',
      text: (
        <>
          <p>You keep all rights to your emails. We use them only to run ARCMAIL for you, as the Privacy Policy says. You can use the summaries, replies, CVs and applications however you like.</p>
          <p>The name, the design and the software of ARCMAIL belong to us. If you send us an idea, we may use it without paying for it.</p>
        </>
      ),
    },
    {
      id: 'price',
      name: 'Price and changes',
      short: 'I am free while I am in testing. You never pay without saying yes first.',
      text: (
        <>
          <p>There is no paid plan, and we do not ask for payment details. If a paid plan comes later, you decide if you want it.</p>
          <p>We may change, pause or end features, or ARCMAIL as a whole. If we end it, we tell you in ARCMAIL first whenever we can. Your emails stay in your Gmail, so you lose nothing there.</p>
          <p>These terms can change too. We announce important changes in ARCMAIL before they start. If you keep using ARCMAIL after that, you agree to them.</p>
        </>
      ),
    },
    {
      id: 'leaving',
      name: 'Leaving',
      short: 'You can leave whenever you want. We close an account only for a good reason.',
      text: (
        <>
          <p>To leave, delete your account in the settings. You do not have to give a reason.</p>
          <p>We can block or delete an account that breaks these terms, harms others, or has to go because of the law. Whenever we can, we tell you why and give you time to fix it.</p>
        </>
      ),
    },
    {
      id: 'responsible',
      name: 'Who is responsible',
      short: 'You get me as I am, with my faults. The rights the law gives you always stay.',
      text: (
        <>
          <p>ARCMAIL is free and in testing. We provide it "as is" and "as available". We do not promise that it always works, that it finds every important email, or that its results are right.</p>
          <p>As far as the law allows, we are not responsible for damage that comes from a missed date, a wrong summary, a reply you sent, lost data, or a fault at Google, OpenAI, Groq, Vercel or Neon.</p>
          <p>This does not limit anything that the law does not let us limit, for example harm to people, or harm done on purpose or through gross carelessness. Your rights as a consumer stay as they are.</p>
        </>
      ),
    },
    {
      id: 'contact',
      name: 'Law and contact',
      short: 'If there is a problem, please write first. Most things are solved with one email.',
      text: (
        <>
          <p>The law of the country where we live applies. If you are a consumer, you also keep the protection of the law in your own country, and you can go to the courts there.</p>
          <p>If one part of these terms is not valid, the rest still counts.</p>
          <Contact />
        </>
      ),
    },
  ],
}

export const legal = { privacy, terms }
