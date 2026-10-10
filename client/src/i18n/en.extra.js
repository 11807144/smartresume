export default {
  builder: {
    steps: {
      personal: 'Personal info', education: 'Education', experience: 'Experience',
      skills: 'Skills', languages: 'Languages', certifications: 'Certifications', summary: 'Summary'
    },
    titlePh: 'Resume title (e.g. Software Engineer)',
    fullName: 'Full name', email: 'Email', phone: 'Phone', city: 'City',
    school: 'School', degree: 'Degree', startYear: 'Start year', endYear: 'End year',
    company: 'Company', role: 'Role', start: 'Start', end: 'End',
    achievements: 'Achievements (one per line)',
    remove: 'Remove', addEducation: '+ Add education', addExperience: '+ Add experience', addLanguage: '+ Add language',
    skillsPh: 'One skill per line (e.g. JavaScript)', language: 'Language', level: 'Level',
    levels: { Native: 'Native', Fluent: 'Fluent', Advanced: 'Advanced', Intermediate: 'Intermediate', Basic: 'Basic' },
    certPh: 'One certification per line', summaryPh: 'A short summary about you (2-3 sentences)',
    back: 'Back', saveNext: 'Save and next', saveFinish: 'Save and finish', cancel: 'Cancel',
    saved: 'Saved', saveError: 'Could not save, is the server running?'
  },
  analyze: {
    title: 'AI suggestions', backDash: 'Back to dashboard', editResume: 'Edit resume',
    hint: 'These are suggestions, not commands. You decide what to accept.',
    loading: 'Analyzing your resume...', none: 'No suggestions. Add more details to your resume.',
    accept: 'Accept', edit: 'Edit', done: 'Done', dismiss: 'Dismiss',
    accepted: 'Accepted', dismissed: 'Dismissed', applied: 'Applied to your resume',
    notFound: 'Could not find the original text in your resume. Copy the suggestion by hand.',
    saveError: 'Could not save, is the server running?',
    aiError: 'AI service failed, please try again',
    sections: { summary: 'Summary', education: 'Education', experience: 'Experience', skills: 'Skills' }
  },
  match: {
    title: 'Job match', backDash: 'Back to dashboard', editResume: 'Edit resume',
    paste: 'Paste a job description (from LinkedIn, Indeed or a careers page):',
    placeholder: 'Paste the job description here...',
    check: 'Check match', checking: 'Checking...',
    noKnown: 'No known skills were found in this job text, so the score is based on keywords only.',
    breakdown: 'Breakdown', required: 'Required skills', preferred: 'Preferred skills',
    keywords: 'Job keywords', years: 'Years of experience',
    matched: 'Skills you have (matched)', missing: 'Skills missing',
    none: 'None found.', nothingMissing: 'Nothing missing.',
    tip: 'Add a missing skill to your resume only if you really have it. Otherwise treat it as something to learn.',
    previous: 'Previous checks',
    tooShort: 'Paste a longer job description (at least 50 characters)'
  }
};
