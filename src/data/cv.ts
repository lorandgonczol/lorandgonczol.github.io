export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/lorandgonczol/',
  linkedin: 'https://www.linkedin.com/in/lorandgonczol',
  behance: 'https://www.behance.net/lorandkgonczol',
} as const;

export const CV_DATA = {
  currentRole: {
    kicker: 'Current Role · 2025 – Present',
    title: 'Allford Hall Monaghan Morris',
    subtitle: 'Part 2 Architectural Assistant · London',
    body: 'Worked on a variety of packages in a new built City of London office tower, and an office and retail project on Oxford Street.',
  },
  experience: [
    {
      kicker: 'Year Out · 2021 – 2022',
      title: 'Ridge & Partners',
      subtitle: 'Part 1 Architectural Assistant · Bristol',
      body: 'Worked on a variety of residential, institutional and industrial projects as well as competitions.',
    },
    {
      kicker: 'Internship · June 2023',
      title: 'DKFS Architects',
      subtitle: 'Architectural Assistant Summer Internship · London',
      body: 'EV charging car park competition project in Coburg, Germany.',
    },
  ],
  software: [
    'Revit',
    'Rhino 3D',
    'Grasshopper',
    'AutoCAD',
    'Enscape',
    'V-Ray',
    'Sketchbook',
    'Adobe Illustrator',
    'InDesign',
    'Photoshop',
    'SketchUp',
    'MS Office',
  ],
  educationHero: {
    kicker: 'Distinction · 2022 – 2024',
    title: 'Bartlett School of Architecture, UCL',
    subtitle: 'MArch Architecture Unit 14',
    years: [
      { label: 'Year 5 (72%)', detail: 'United States of Europe, State of the Union Hall in Paris' },
      { label: 'Year 4 (78%)', detail: 'High-speed railway station in Transylvania · Advanced Architectural Studies 71%' },
    ],
  },
  undergrad: {
    kicker: 'First Class Honours · 2017 – 2021',
    title: 'BA (Hons) Architecture & Planning',
    subtitle: 'RIBA RTPI ARB · University of the West of England, Bristol',
    body: 'Year 3 Studio 86% (Urban vertical farm) · Urban Planning 80%',
  },
  award: {
    kicker: 'June 2021',
    title: 'RIBA President’s Bronze Medal Nominee Prize',
    subtitle: 'UWE Bristol — Year 3',
  },
  erasmus: {
    kicker: '2019 – 2020',
    title: 'Erasmus Year Abroad',
    subtitle: 'ENSAP Bordeaux · 2 masters studios & dissertation commended',
  },
  languages: {
    title: 'Languages & Earlier',
    languages: [
      { name: 'Hungarian', level: 'Native' },
      { name: 'Romanian', level: 'Native' },
      { name: 'English', level: 'C1' },
    ],
    school: 'Baccalaureate (8.20/10) · Áprily Lajos National College',
  },
} as const;
