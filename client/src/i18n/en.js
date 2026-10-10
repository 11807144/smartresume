export default {
  common: { error: 'Something went wrong', logout: 'Log out', language: 'Language', back: 'Back' },
  auth: {
    createAccount: 'Create account', logIn: 'Log in', name: 'Name', email: 'Email',
    password: 'Password', passwordHint: 'Password (8+ characters)', register: 'Register',
    haveAccount: 'Have an account?', noAccount: 'No account?',
    emailUsed: 'This email is already used', wrongLogin: 'Wrong email or password',
    invalid: 'Enter a valid email and a password of 8+ characters'
  },
  dashboard: {
    welcome: 'Welcome', newResume: '+ New resume', yourResumes: 'Your resumes',
    pdfTemplate: 'PDF template', classic: 'Classic', modern: 'Modern', noResumes: 'No resumes yet.',
    untitled: 'Untitled', edit: 'Edit', ai: 'AI suggestions', match: 'Match job',
    download: 'Download PDF', delete: 'Delete', confirmDelete: 'Delete this resume?',
    pdfError: 'Could not create the PDF, is the server running?',
    settings: 'Settings', privacy: 'Privacy'
  },
  settings: {
    title: 'Settings', deleteTitle: 'Delete my account',
    deleteText: 'This permanently deletes your account, all your resumes, AI suggestions and match history. It cannot be undone.',
    deleteButton: 'Delete my account',
    confirm: 'Delete your account and all your data? This cannot be undone.',
    deleteError: 'Could not delete the account', privacyLink: 'Read the privacy policy'
  },
  privacy: {
    title: 'Privacy policy',
    items: [
      'We store your data only to build your resume: your account details, your resumes, AI suggestions and job-match results.',
      'We do not sell your data, share it with advertisers, or use it for ads.',
      'When you ask for AI suggestions, your name, email and phone number are NOT sent to the AI service. Only the summary, education, experience, skills, languages and certifications are sent.',
      'Your password is stored as a hash. We never save it as plain text.',
      'You can delete your account at any time from Settings. This removes all your data.',
      'AI suggestions are only suggestions. You decide what to accept.'
    ]
  }
};
