/* What to say when Google sends the user back to ARCMAIL. */
const failed = 'Gmail is not connected'
export const answers = {
  new: { variant: 'success', title: 'Your account is ready', message: 'You see sample emails until you connect Gmail.' },
  back: { variant: 'success', title: 'Welcome back' },
  linked: { variant: 'success', title: 'You now log in with Google', message: 'The old password of this account no longer works.', stay: true },
  connected: { variant: 'success', title: 'Gmail is connected', message: 'I read your emails. I never change or delete them.' },
  denied: { variant: 'warning', title: failed, message: 'The access was not allowed.' },
  noscope: { variant: 'warning', title: failed, message: 'Please try again and tick the box that lets ARCMAIL read your emails.' },
  expired: { variant: 'warning', title: failed, message: 'The Google login took too long or was opened twice. Please try again.' },
  failed: { variant: 'error', title: failed, message: 'Google did not finish the login. Please try again.' },
  setup: { variant: 'error', title: failed, message: 'The Google keys are missing in backend/.env.' },
  cansend: { variant: 'success', title: 'I can send now', message: 'Only what you approve. You can stop this at any time.' },
  notallowed: { variant: 'warning', title: 'Nothing has changed', message: 'Google did not allow sending. You can still send by hand, as before.' },
  other: { variant: 'warning', title: 'That was another mailbox', message: 'Please pick the one that is connected to ARCMAIL.' },
}

/* The same after the user was in Google Drive to pick a CV. */
const noCv = 'No CV was picked'
export const cvAnswers = {
  picked: { variant: 'success', title: 'I have your CV', message: 'I am reading it now. This takes a few seconds.' },
  nothing: { variant: 'warning', title: noCv, message: 'Please try again, pick your CV and allow ARCMAIL to open it.' },
  failed: { variant: 'error', title: noCv, message: 'Google Drive did not answer as expected. Please try again.' },
  setup: { variant: 'error', title: noCv, message: 'The Google keys are missing in backend/.env.' },
}
