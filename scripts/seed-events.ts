/**
 * Seeds the sample events into MongoDB through the Event model, so the model's
 * validation and pre-save hooks (slug, date and time normalization) run as usual.
 * Images point at the files in public/images instead of being uploaded to Cloudinary.
 *
 * Safe to re-run: events whose title already exists are skipped.
 *
 * Usage: npm run seed
 */
import mongoose from 'mongoose';
import { Event, type IEvent } from '@/database';

type SampleEvent = Omit<IEvent, 'slug' | 'createdAt' | 'updatedAt'>;

// Sample content for demo purposes; venues, agendas and copy are illustrative, not official.
const sampleEvents: SampleEvent[] = [
  {
    title: 'React Summit US 2025',
    image: '/images/event1.png',
    location: 'San Francisco, CA, USA',
    venue: 'Moscone Center West',
    date: '2025-11-07',
    time: '09:00 AM',
    mode: 'offline',
    audience: 'React and front-end developers',
    organizer: 'GitNation',
    description:
      'A full day of talks and workshops on the React ecosystem, from Server Components and concurrent rendering to testing, performance and design systems.',
    overview:
      'Hear from library authors and teams shipping React at scale, then join hands-on sessions and networking with the community.',
    agenda: [
      '09:00 AM - Registration and breakfast',
      '10:00 AM - Keynote: The state of React',
      '11:30 AM - Server Components in production',
      '01:00 PM - Lunch and networking',
      '02:00 PM - Workshops: performance and testing',
      '05:00 PM - Closing panel and after-party',
    ],
    tags: ['react', 'javascript', 'frontend'],
  },
  {
    title: 'KubeCon + CloudNativeCon Europe 2026',
    image: '/images/event2.png',
    location: 'Vienna, Austria',
    venue: 'Messe Wien Exhibition & Congress Center',
    date: '2026-03-18',
    time: '10:00 AM',
    mode: 'offline',
    audience: 'Platform engineers, SREs and cloud-native developers',
    organizer: 'Cloud Native Computing Foundation',
    description:
      'The flagship cloud-native conference in Europe, covering Kubernetes, service meshes, observability, platform engineering and security across the CNCF ecosystem.',
    overview:
      'Meet maintainers and adopters of CNCF projects, attend deep-dive sessions and explore the sponsor showcase.',
    agenda: [
      '10:00 AM - Opening keynotes',
      '11:30 AM - Kubernetes roadmap and SIG updates',
      '01:00 PM - Lunch and project pavilion',
      '02:00 PM - Breakouts: platform engineering and observability',
      '04:30 PM - Security and supply chain track',
      '06:00 PM - Booth crawl',
    ],
    tags: ['kubernetes', 'cloud-native', 'devops'],
  },
  {
    title: 'AWS re:Invent 2025',
    image: '/images/event3.png',
    location: 'Las Vegas, NV, USA',
    venue: 'The Venetian Expo',
    date: '2025-12-01',
    time: '08:30 AM',
    mode: 'hybrid',
    audience: 'Cloud architects, developers and IT leaders',
    organizer: 'Amazon Web Services',
    description:
      'A week of keynotes, launches and technical sessions across AWS, from compute and databases to generative AI, serverless and security.',
    overview:
      'Catch the major announcements live or online, join builder sessions and chalk talks, and connect with AWS teams and partners.',
    agenda: [
      '08:30 AM - Keynote and product announcements',
      '10:30 AM - Breakouts: serverless and containers',
      '12:30 PM - Lunch',
      '01:30 PM - Builder sessions: generative AI on AWS',
      '03:30 PM - Chalk talks: architecture and security',
      '06:00 PM - Expo hall reception',
    ],
    tags: ['aws', 'cloud', 'ai'],
  },
  {
    title: 'Next.js Conf 2025',
    image: '/images/event4.png',
    location: 'Los Angeles, CA, USA (Hybrid)',
    venue: 'The Hollywood Palladium',
    date: '2025-11-12',
    time: '09:30 AM',
    mode: 'hybrid',
    audience: 'Next.js and React developers',
    organizer: 'Vercel',
    description:
      'The annual Next.js conference, with talks on the App Router, caching, Turbopack, Server Actions and building fast full-stack apps on the web.',
    overview:
      'Join in person or stream online for the keynote, community talks and live demos from the Next.js team and ecosystem.',
    agenda: [
      '09:30 AM - Keynote: What is new in Next.js',
      '10:30 AM - Caching and Partial Prerendering in depth',
      '12:00 PM - Lunch',
      '01:00 PM - Turbopack and build performance',
      '02:30 PM - Community talks and live demos',
      '04:00 PM - Q&A with the Next.js team',
    ],
    tags: ['nextjs', 'react', 'fullstack'],
  },
  {
    title: 'Google Cloud Next 2026',
    image: '/images/event5.png',
    location: 'San Jose, CA, USA',
    venue: 'San Jose McEnery Convention Center',
    date: '2026-04-07',
    time: '09:00 AM',
    mode: 'offline',
    audience: 'Developers, data teams and IT decision-makers',
    organizer: 'Google Cloud',
    description:
      'Google Cloud product announcements and technical sessions on AI, data analytics, infrastructure, security and modern application development.',
    overview:
      'See the latest from Google Cloud in keynotes, then go deeper in hands-on labs and sessions led by engineers and customers.',
    agenda: [
      '09:00 AM - Opening keynote',
      '10:30 AM - Spotlights: AI and data',
      '12:00 PM - Lunch',
      '01:00 PM - Hands-on labs',
      '03:00 PM - Breakouts: infrastructure and security',
      '05:30 PM - Community meetups',
    ],
    tags: ['google-cloud', 'ai', 'data'],
  },
  {
    title: 'ETHGlobal Hackathon: Paris 2026',
    image: '/images/event6.png',
    location: 'Paris, France',
    venue: 'Station F',
    date: '2026-07-10',
    time: '10:00 AM',
    mode: 'offline',
    audience: 'Web3 developers, designers and hackers',
    organizer: 'ETHGlobal',
    description:
      'A weekend hackathon where teams build Ethereum and web3 projects from scratch, with mentors, workshops and sponsor prizes.',
    overview:
      'Form a team, pick a track and ship a working project by Sunday, then demo it to judges and the community.',
    agenda: [
      '10:00 AM - Check-in and opening ceremony',
      '11:00 AM - Team formation',
      '12:00 PM - Hacking begins',
      '02:00 PM - Sponsor workshops',
      '08:00 PM - Mentor office hours',
      'Sunday 12:00 PM - Project submissions and demos',
    ],
    tags: ['ethereum', 'web3', 'hackathon'],
  },
  {
    title: 'Open Source Summit North America 2026',
    image: '/images/event-full.png',
    location: 'Vancouver, Canada',
    venue: 'Vancouver Convention Centre',
    date: '2026-06-22',
    time: '09:00 AM',
    mode: 'offline',
    audience: 'Open source contributors, maintainers and engineering leaders',
    organizer: 'The Linux Foundation',
    description:
      'A gathering for the open source community covering Linux, cloud infrastructure, AI, security, embedded systems and open source program offices.',
    overview:
      'Learn from maintainers and companies building on open source, and join collaboration sessions across many projects.',
    agenda: [
      '09:00 AM - Keynotes',
      '10:30 AM - Breakouts: Linux and infrastructure',
      '12:00 PM - Lunch',
      '01:00 PM - Open source in AI',
      '03:00 PM - Security and supply chain',
      '05:00 PM - Attendee reception',
    ],
    tags: ['open-source', 'linux', 'community'],
  },
];

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Run with: npm run seed');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });

  try {
    let created = 0;
    for (const data of sampleEvents) {
      if (await Event.exists({ title: data.title })) {
        console.log(`skip    ${data.title} (already exists)`);
        continue;
      }
      // Event.create() runs schema validation and the pre-save hooks.
      const event = await Event.create(data);
      created++;
      console.log(`created ${event.title} -> /events/${event.slug} (${event.date} ${event.time})`);
    }

    console.log(`\nDone: ${created} created, ${sampleEvents.length - created} skipped.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Seeding failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
