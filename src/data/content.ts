import type { Content } from './types';

/**
 * All site content lives here. Every record marked `sample: true` is
 * placeholder text with placeholder URLs (your-name, example.com).
 * Replace it with real entries; the UI needs no changes.
 *
 * Version 2 swaps this file for Firestore behind getContent() in selectors.ts.
 */
export const defaultContent: Content = {
  profile: {
    name: 'Aarav Nair',
    roleTitle: 'B.Tech ECE Student & Builder',
    siteLabel: 'Bench Log',
    status: 'Rev 2 of the room-climate node: cutting deep-sleep current',
    headline: 'Circuits on the bench, sites in the browser.',
    lede:
      'B.Tech student building electronics and the software around it. Breadboard tests, ESP32 IoT nodes, client websites and small tools, with the measurements and the mistakes kept in.',
    location: 'Your City, India',
    email: 'hello@example.com',
    phone: '',
    availability: 'Open to internships & freelance builds',
    focus: 'Embedded IoT, analog basics, practical web',
    handle: 'your-name',
    instagram: 'https://instagram.com/your-name',
    drive: 'https://drive.google.com/drive/folders/your-name-bench-log',
    github: 'https://github.com/your-name',
    photoUrl: '',
    photoPublicId: '',
    resumeUrl: '',
    resumePublicId: '',
    interests: ['Embedded Systems', 'PCB Layout', 'Developer Tools', 'Technical Writing'],
    bio: [
      'I am a B.Tech student who learns by building. Most of my time outside class goes into a small lab corner: a breadboard, a multimeter, a cheap oscilloscope and a laptop. I like projects where the hardware and the software have to agree with each other.',
      'On the web side I build personal sites, small sites for local clients, and single-purpose tools. Some of them start as an AI-assisted draft; I keep the ones where I understand every line well enough to change it.',
      'This site is my lab notebook. Each project has the goal, the parts, what I measured and what went wrong, with links to the code and the photos.',
    ],
    electronicsSkills: [
      'Breadboarding',
      'ESP32 / Arduino framework',
      'I2C and SPI sensors',
      'Multimeter and scope basics',
      'Schematic capture',
      'Power supply basics',
      'MQTT',
    ],
    webSkills: ['TypeScript', 'React', 'HTML and CSS', 'Next.js', 'Vercel and Netlify', 'Git and GitHub', 'AI-assisted coding'],
    skillGroups: [],
    sample: true,
  },

  settings: {
    initialized: false,
    seoTitle: 'Bench Log · Aarav Nair',
    seoDescription: "Bench Log: a B.Tech student's lab notebook of electronics builds, IoT, and web projects.",
    backdropWord: 'BENCH LOG',
    showSampleBadges: true,
    navLabels: {
      work: 'Work',
      journey: 'Journey',
      credentials: 'Credentials',
      about: 'About',
    },
    hero: {
      eyebrowPrefix: 'On the bench:',
      primaryCtaLabel: 'All work',
      secondaryCtaLabel: 'About',
      focusLabel: 'Focus',
      nowBuildingHeading: 'Now building...',
      nowBuildingCtaLabel: 'Open build',
      featuredEyebrow: 'Featured build',
      featuredCtaLabel: 'Read the full build',
      recentHeading: 'Recent index',
      recentCount: 5,
      recentMoreLabel: 'See all projects',
      experienceHeading: 'Experience & milestones',
      experienceEyebrow: 'Work, internships, hackathons & wins',
      showExperienceOnHome: true,
    },
    pages: {
      workEyebrow: 'Everything I have built',
      workTitle: 'Work',
      journeyEyebrow: 'Semester by semester, and the work in between',
      journeyTitle: 'Journey',
      credentialsEyebrow: 'Qualifications and certificates',
      credentialsTitle: 'Credentials',
      qualificationsHeading: 'Qualifications',
      certificatesHeading: 'Certificates',
      aboutEyebrow: 'The person behind the bench',
      aboutTitle: 'About',
      electronicsSkillsHeading: 'Electronics skills',
      webSkillsHeading: 'Web skills',
      findMeHeading: 'Find me',
      experienceSectionHeading: 'Experience & highlights',
    },
    footer: {
      note: 'Built on a breadboard in Your City, India. Entries marked Sample are placeholders until replaced with real builds.',
      showAdminLink: true,
    },
    stats: [],
  },

  projects: [
    {
      slug: 'room-climate-node',
      title: 'Room Climate Node',
      year: 2026,
      summary:
        'An ESP32 node that logs temperature, humidity and pressure every minute and shows the readings on a small web dashboard.',
      role: 'Hardware, firmware and dashboard',
      featured: true,
      sample: true,
      category: 'electronics',
      kind: 'iot',
      status: 'tested',
      stack: ['ESP32', 'BME280', 'Arduino framework', 'MQTT', 'Next.js', 'Vercel'],
      links: [
        { kind: 'github', label: 'Project repo', url: 'https://github.com/your-name/room-climate-node' },
        { kind: 'live', label: 'Live dashboard', url: 'https://room-climate-node.vercel.app' },
        { kind: 'drive', label: 'Photos and scope captures', url: 'https://drive.google.com/drive/folders/your-name-climate-node' },
        { kind: 'instagram', label: 'Build post', url: 'https://instagram.com/p/your-post-id' },
      ],
      codeFiles: [
        {
          name: 'main.cpp',
          path: 'firmware/src/main.cpp',
          repoUrl: 'https://github.com/your-name/room-climate-node',
          url: 'https://github.com/your-name/room-climate-node/blob/main/firmware/src/main.cpp',
        },
        {
          name: 'config.h',
          path: 'firmware/include/config.h',
          repoUrl: 'https://github.com/your-name/room-climate-node',
          url: 'https://github.com/your-name/room-climate-node/blob/main/firmware/include/config.h',
        },
        {
          name: 'route.ts',
          path: 'dashboard/app/api/readings/route.ts',
          repoUrl: 'https://github.com/your-name/room-climate-node',
          url: 'https://github.com/your-name/room-climate-node/blob/main/dashboard/app/api/readings/route.ts',
        },
        {
          name: 'Chart.tsx',
          path: 'dashboard/components/Chart.tsx',
          repoUrl: 'https://github.com/your-name/room-climate-node',
          url: 'https://github.com/your-name/room-climate-node/blob/main/dashboard/components/Chart.tsx',
        },
      ],
      intent:
        'I wanted one project that forced me through the whole chain: sensor, wiring, firmware, network, and a page a stranger could open. The room-climate node is small enough to finish and has enough failure modes to learn from.',
      build:
        'A BME280 breakout on I2C feeds an ESP32 dev board. The firmware wakes once a minute, reads the sensor, publishes JSON over MQTT and goes back to deep sleep. A small Next.js app on Vercel stores the readings and draws the last 24 hours.',
      notes: [
        'First power-up: the sensor returned 0x00 for the chip ID. The breakout was fine; my jumper to SDA was sitting one hole off on the breadboard rail. Always check continuity before blaming the library.',
        'Bus check: 4.7 kΩ pull-ups on SDA and SCL, 100 nF across the sensor supply pins. With the scope on SCL the rise time looked clean at 100 kHz and sloppy at 400 kHz, so I stayed at 100 kHz.',
        'Self-heating: readings were about 1.5 °C high when the node stayed awake. Moving to deep sleep between reads and mounting the sensor away from the regulator brought it back in line with a reference thermometer.',
        'Deep-sleep draw on the dev board measured roughly 0.19 mA, mostly the USB-UART chip and the regulator, not the ESP32. A bare module on a better regulator is the next revision.',
      ],
      outcome:
        'Ran for nine days on a 2000 mAh cell with a one-minute interval before I stopped the test. Dashboard stayed up the whole time. Rev 2 targets lower sleep current and a printed enclosure.',
      circuit: {
        text:
          'ESP32 dev board, BME280 on I2C (GPIO21 SDA, GPIO22 SCL) at 3.3 V. 4.7 kΩ pull-ups, 100 nF decoupling at the sensor, and a 10 kΩ divider to read battery voltage on an ADC pin.',
        links: [{ kind: 'circuit', label: 'Schematic PDF', url: 'https://example.com/room-climate-node-schematic.pdf' }],
        files: [],
      },
      firmware: {
        text:
          'Arduino framework on PlatformIO. Wake from timer, read the BME280 in forced mode, publish one JSON message, then sleep. Wi-Fi credentials and the broker address live in config.h, kept out of the repo.',
        links: [{ kind: 'firmware', label: 'Firmware folder', url: 'https://github.com/your-name/room-climate-node/tree/main/firmware' }],
        files: [
          {
            name: 'main.cpp',
            path: 'firmware/src/main.cpp',
            repoUrl: 'https://github.com/your-name/room-climate-node',
            url: 'https://github.com/your-name/room-climate-node/blob/main/firmware/src/main.cpp',
          },
          {
            name: 'config.h',
            path: 'firmware/include/config.h',
            repoUrl: 'https://github.com/your-name/room-climate-node',
            url: 'https://github.com/your-name/room-climate-node/blob/main/firmware/include/config.h',
          },
        ],
      },
      webpage: {
        text:
          'Next.js dashboard on Vercel. One API route receives readings from the MQTT bridge; the page draws temperature, humidity and pressure for the last 24 hours.',
        links: [{ kind: 'vercel', label: 'Dashboard on Vercel', url: 'https://room-climate-node.vercel.app' }],
        files: [
          {
            name: 'route.ts',
            path: 'dashboard/app/api/readings/route.ts',
            repoUrl: 'https://github.com/your-name/room-climate-node',
            url: 'https://github.com/your-name/room-climate-node/blob/main/dashboard/app/api/readings/route.ts',
          },
        ],
      },
    },

    {
      slug: '555-duty-cycle-test',
      title: '555 Astable Duty-Cycle Test',
      year: 2026,
      summary:
        'Measured a 555 astable against its datasheet formula, then used a steering diode to get close to a 50% duty cycle.',
      role: 'Design, build and measurement',
      featured: false,
      sample: true,
      category: 'electronics',
      kind: 'breadboard',
      status: 'on-bench',
      stack: ['NE555', '1N4148', 'Breadboard', 'Oscilloscope'],
      links: [
        { kind: 'drive', label: 'Scope captures', url: 'https://drive.google.com/drive/folders/your-name-555-test' },
        { kind: 'instagram', label: 'Bench video', url: 'https://instagram.com/p/your-555-post' },
      ],
      codeFiles: [],
      intent:
        'A standard 555 astable can never reach 50% duty because the high time is always longer than the low time. I wanted to see that on the scope, then fix it with one diode.',
      build:
        'Test A is the textbook circuit: R1 = 1 kΩ, R2 = 10 kΩ, C = 100 nF. Test B puts a 1N4148 across R2 so the capacitor charges only through R1, with R1 = R2 = 4.7 kΩ.',
      notes: [
        'Test A: the formula f = 1.44 / ((R1 + 2·R2) · C) gives about 686 Hz. Measured 662 Hz, roughly 3.5% low. The resistors are 5% parts and the capacitor is probably worse, so I stopped chasing it.',
        'Duty cycle in test A was about 52%, which matches (R1 + R2) / (R1 + 2·R2).',
        'Test B: with the diode the formula becomes f = 1.44 / ((R1 + R2) · C), about 1.53 kHz. Measured 1.49 kHz, 2.7% low. Duty cycle measured 48%. The diode drop of about 0.6 V pulls it slightly off 50%.',
        'Still to do: swap in a 100 nF film capacitor and repeat, to separate the capacitor error from the resistor error.',
      ],
      outcome:
        'The formula holds within the tolerance of the parts. The diode trick works but is not exact; a comparator-based oscillator would be the next step if I need a true square wave.',
    },

    {
      slug: 'adjustable-supply-sketch',
      title: 'Adjustable Bench Supply Sketch',
      year: 2026,
      summary:
        'A paper design for a 0 to 12 V bench supply around an LM317, including the part that does not work the way I first drew it.',
      role: 'Schematic design',
      featured: false,
      sample: true,
      category: 'electronics',
      kind: 'circuit',
      status: 'sketch',
      stack: ['LM317', 'Schematic', 'KiCad'],
      links: [{ kind: 'circuit', label: 'Schematic draft', url: 'https://example.com/supply-sketch.pdf' }],
      codeFiles: [],
      intent:
        'My bench has no adjustable supply. Before buying one I want to understand what one is made of, so I am drawing a simple linear design and checking each limit.',
      build:
        'Transformer, bridge rectifier and 2200 µF reservoir feed an LM317 set by a 240 Ω resistor and a 5 kΩ potentiometer. A pass-through ammeter shunt sits on the output.',
      notes: [
        'The LM317 cannot go below 1.25 V because that is its internal reference. My first drawing claimed 0 V at the bottom of the pot, which is wrong.',
        'Getting to 0 V needs a small negative auxiliary rail, so the adjust pin can be pulled below ground. That adds a second winding or a charge pump, and it changes the whole power section.',
        'Dropout is another limit: with a 12 V maximum output the unregulated input needs to sit around 15 V under load, and the regulator then dissipates real heat at low output voltage.',
      ],
      outcome:
        'Not built yet. The sketch showed me the design is heavier than I assumed. I may build a fixed 5 V and 3.3 V board first and return to this.',
    },

    {
      slug: 'greenleaf-tutorials-site',
      title: 'Greenleaf Tutorials Website',
      year: 2026,
      summary:
        'A five-page site for a small local tuition centre: courses, timings, fees and an enquiry form, hosted on Netlify.',
      role: 'Design, development and hosting',
      client: 'Greenleaf Tutorials (sample client)',
      featured: false,
      sample: true,
      category: 'web',
      kind: 'client',
      status: 'shipped',
      stack: ['HTML', 'CSS', 'JavaScript', 'Netlify', 'Netlify Forms'],
      links: [
        { kind: 'live', label: 'Live site', url: 'https://greenleaf-tutorials.example.com' },
        { kind: 'netlify', label: 'Netlify site', url: 'https://greenleaf-tutorials.netlify.app' },
        { kind: 'github', label: 'Repository', url: 'https://github.com/your-name/greenleaf-tutorials' },
      ],
      codeFiles: [
        {
          name: 'index.html',
          path: 'index.html',
          repoUrl: 'https://github.com/your-name/greenleaf-tutorials',
          url: 'https://github.com/your-name/greenleaf-tutorials/blob/main/index.html',
        },
        {
          name: 'styles.css',
          path: 'css/styles.css',
          repoUrl: 'https://github.com/your-name/greenleaf-tutorials',
          url: 'https://github.com/your-name/greenleaf-tutorials/blob/main/css/styles.css',
        },
      ],
      intent:
        'The centre had only a phone number and a social page. The owner wanted parents to find timings and fees without calling, and to send an enquiry at any hour.',
      build:
        'A static site with five pages and no framework, because the owner edits text and does not need an app. The enquiry form uses Netlify Forms and emails the owner. Pages are under 60 KB each so they load on mobile data.',
      notes: [
        'The first draft had a fee table that overflowed on phones. I replaced it with stacked cards under 600 px, which parents read more easily anyway.',
        'I wrote a one-page guide for the owner to change timings by editing a single data block, so small changes do not need me.',
      ],
      outcome:
        'Live since the start of term. The owner reports fewer phone calls for basic questions, and enquiries now arrive by email.',
    },

    {
      slug: 'personal-site-v1',
      title: 'Personal Site, Version 1',
      year: 2025,
      summary:
        'My first personal site: a one-page résumé with a project list, written by hand and deployed on Vercel.',
      role: 'Design and development',
      featured: false,
      sample: true,
      category: 'web',
      kind: 'personal',
      status: 'shipped',
      stack: ['React', 'TypeScript', 'CSS', 'Vercel'],
      links: [
        { kind: 'live', label: 'Live site', url: 'https://your-name.vercel.app' },
        { kind: 'vercel', label: 'Vercel project', url: 'https://vercel.com/your-name/personal-site' },
        { kind: 'github', label: 'Repository', url: 'https://github.com/your-name/personal-site' },
      ],
      codeFiles: [
        {
          name: 'App.tsx',
          path: 'src/App.tsx',
          repoUrl: 'https://github.com/your-name/personal-site',
          url: 'https://github.com/your-name/personal-site/blob/main/src/App.tsx',
        },
      ],
      intent:
        'I wanted a place to point people to, and a reason to learn React properly instead of copying a template.',
      build:
        'A single page with an about block, a project list and a contact section. Written in TypeScript with plain CSS, deployed to Vercel from GitHub on every push.',
      notes: [
        'Learned the hard way that layout is easier in plain CSS grid than in nested flex containers. I rewrote the project list twice before it stopped fighting me.',
        'The Lighthouse score was good only after I resized the hero image and added explicit width and height.',
      ],
      outcome:
        'Served its purpose. It is now replaced by this lab notebook, which keeps the same builds but with the working notes attached.',
    },

    {
      slug: 'resistor-band-reader',
      title: 'Resistor Band Reader',
      year: 2026,
      summary:
        'A small tool that turns resistor colour bands into a value and tolerance, and the reverse, with E24 nearest-value lookup.',
      role: 'Design, prompts and review',
      featured: false,
      sample: true,
      category: 'web',
      kind: 'tool',
      status: 'tested',
      aiAssisted: true,
      stack: ['TypeScript', 'React', 'Vercel'],
      links: [
        { kind: 'live', label: 'Live tool', url: 'https://resistor-reader.vercel.app' },
        { kind: 'github', label: 'Repository', url: 'https://github.com/your-name/resistor-band-reader' },
      ],
      codeFiles: [
        {
          name: 'decode.ts',
          path: 'src/lib/decode.ts',
          repoUrl: 'https://github.com/your-name/resistor-band-reader',
          url: 'https://github.com/your-name/resistor-band-reader/blob/main/src/lib/decode.ts',
        },
        {
          name: 'e24.ts',
          path: 'src/lib/e24.ts',
          repoUrl: 'https://github.com/your-name/resistor-band-reader',
          url: 'https://github.com/your-name/resistor-band-reader/blob/main/src/lib/e24.ts',
        },
      ],
      intent:
        'I kept squinting at colour bands on the bench. A tool I trust beats a chart I misread, and it was a good test of how far AI-assisted coding gets me on a small, well-defined problem.',
      build:
        'The first version was drafted with an AI coding assistant from a short written spec. I then read every function, wrote tests for the decoder against known values, and rewrote the nearest-E24 lookup myself because the generated version rounded in the wrong direction.',
      notes: [
        'Generated code was fine for the colour table and the UI. It was wrong in two places: five-band parsing treated the third band as a multiplier, and the E24 snap used linear distance instead of ratio.',
        'Tests I wrote first: 4.7 kΩ (yellow violet red), 100 Ω (brown black brown), 1 MΩ (brown black green). All of them caught at least one bug during the rewrite.',
      ],
      outcome:
        'It is open on my bench laptop most sessions. Takeaway: AI is quick for scaffolding, but the checking is my job, and tests are how I do it.',
    },
  ],

  journey: [
    {
      id: 'j1',
      date: '2026-11',
      title: 'Room Climate Node reaches nine days on one cell',
      kind: 'lab',
      summary: 'Stopped the endurance test at nine days. Started the rev 2 board to cut deep-sleep current.',
      projectSlug: 'room-climate-node',
      sample: true,
    },
    {
      id: 'j2',
      date: '2026-09',
      title: 'Greenleaf Tutorials site goes live',
      kind: 'shipped',
      summary: 'First paid client site. Static pages on Netlify with an enquiry form.',
      projectSlug: 'greenleaf-tutorials-site',
      sample: true,
    },
    {
      id: 'j3',
      date: '2026-08',
      title: 'Semester 5 begins: Microprocessors and Control',
      kind: 'semester',
      summary: 'The 8086 lab finally explains what the ESP32 is doing underneath the Arduino framework.',
      sample: true,
    },
    {
      id: 'j4',
      date: '2026-06',
      title: '555 timer measurements',
      kind: 'self-driven',
      summary: 'Measured two astable circuits against the formula and wrote up the tolerance error.',
      projectSlug: '555-duty-cycle-test',
      sample: true,
    },
    {
      id: 'j5',
      date: '2026-03',
      title: 'First tool built with AI-assisted coding',
      kind: 'self-driven',
      summary: 'Drafted a resistor reader with an assistant, then found and fixed two bugs by testing.',
      projectSlug: 'resistor-band-reader',
      sample: true,
    },
    {
      id: 'j6',
      date: '2025-10',
      title: 'Joined the college electronics lab',
      kind: 'lab',
      summary: 'Got bench access, a multimeter and a seat next to the oscilloscope.',
      sample: true,
    },
  ],

  qualifications: [
    {
      id: 'q1',
      title: 'B.Tech, Electronics and Communication Engineering',
      place: 'Your College Name',
      span: '2024 to 2028',
      status: 'In progress, semester 5',
      points: ['Core: circuits, signals, microprocessors', 'Lab work: analog and digital design', 'Electives planned: embedded systems, VLSI basics'],
      sample: true,
    },
    {
      id: 'q2',
      title: 'Higher Secondary, Science',
      place: 'Your School Name',
      span: '2022 to 2024',
      status: 'Completed',
      points: ['Physics, Chemistry, Mathematics, Computer Science'],
      sample: true,
    },
  ],

  certificates: [
    {
      id: 'c1',
      title: 'Embedded Systems Fundamentals',
      issuer: 'Example Learning Platform',
      date: '2026-02',
      credentialUrl: 'https://example.com/credentials/embedded-fundamentals',
      sample: true,
    },
    {
      id: 'c2',
      title: 'Responsive Web Design',
      issuer: 'Example Academy',
      date: '2025-07',
      credentialUrl: 'https://example.com/credentials/responsive-web',
      imageUrl: '',
      sample: true,
    },
    {
      id: 'c3',
      title: 'Workshop: PCB Design with KiCad',
      issuer: 'College Electronics Club',
      date: '2026-04',
      sample: true,
    },
  ],

  experience: [
    {
      id: 'e1',
      title: 'IoT & Embedded Systems Intern',
      organization: 'Sample Hardware Lab',
      kind: 'internship',
      date: '2026-05',
      span: 'May – Jul 2026',
      location: 'Remote / Lab',
      summary:
        'Prototyped ESP32 sensor nodes, calibrated I2C environmental sensors, and wrote lightweight telemetry endpoints.',
      points: [
        'Reduced deep-sleep power draw on battery-powered test nodes',
        'Documented wiring diagrams and bench test logs for internal handoff',
      ],
      linkUrl: '',
      linkLabel: '',
      featuredOnHome: true,
      order: 0,
      sample: true,
    },
    {
      id: 'e2',
      title: 'Hardware Track Finalist — Campus Makeathon',
      organization: 'College Innovation Cell',
      kind: 'hackathon',
      date: '2026-02',
      span: 'Feb 2026 (24 hrs)',
      location: 'Campus',
      summary: 'Built a real-time room air-quality monitor with a live status dashboard in 24 hours.',
      points: [
        'Wired BME280 + gas sensor breakout on breadboard with live MQTT feed',
        'Shipped a responsive status web page for judges on mobile',
      ],
      linkUrl: '',
      linkLabel: '',
      featuredOnHome: true,
      order: 1,
      sample: true,
    },
  ],

  socialLinks: [
    {
      id: 's1',
      platform: 'GitHub',
      label: 'GitHub',
      url: 'https://github.com/your-name',
      icon: 'repo',
      visible: true,
      order: 0,
    },
    {
      id: 's2',
      platform: 'LinkedIn',
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/your-name',
      icon: 'linkedin',
      visible: false,
      order: 1,
    },
    {
      id: 's3',
      platform: 'Instagram',
      label: 'Instagram',
      url: 'https://instagram.com/your-name',
      icon: 'camera',
      visible: true,
      order: 2,
    },
    {
      id: 's4',
      platform: 'Google Drive',
      label: 'Google Drive',
      url: 'https://drive.google.com/drive/folders/your-name-bench-log',
      icon: 'folder',
      visible: true,
      order: 3,
    },
  ],
};

export const emptyContent: Content = {
  profile: {
    ...defaultContent.profile,
    name: 'Portfolio',
    roleTitle: '',
    status: 'Setting up the bench',
    headline: 'Circuits on the bench, sites in the browser.',
    lede: 'Add your personal introduction, projects, experience, and credentials from the Admin Studio.',
    location: '',
    email: '',
    phone: '',
    availability: '',
    focus: '',
    handle: '',
    instagram: '',
    drive: '',
    github: '',
    photoUrl: '',
    photoPublicId: '',
    resumeUrl: '',
    resumePublicId: '',
    interests: [],
    bio: [],
    electronicsSkills: [],
    webSkills: [],
    skillGroups: [],
    sample: false,
  },
  settings: {
    ...defaultContent.settings,
    initialized: true,
  },
  projects: [],
  journey: [],
  qualifications: [],
  certificates: [],
  experience: [],
  socialLinks: [],
};

