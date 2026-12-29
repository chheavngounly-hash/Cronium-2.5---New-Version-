import { Community, ServerMember } from '../types';
import {
  EXTRA_FEMALE_PORTRAITS,
  EXTRA_MALE_PORTRAITS,
  FEMALE_PORTRAITS,
  MALE_PORTRAITS,
  PersonGender,
  portraitJoshuaDeshmukh,
  portraitKiraHalvorsen,
  portraitLaylaMensah,
  portraitMatthewHeng,
  resolveGenderMatchedAvatar,
} from './mockData';

export interface RosterIdentity {
  name: string;
  gender: PersonGender;
  location: string;
  almaMater: string;
  honorific?: string;
}

export interface DomainArchetype {
  role: string;
  company: string;
  headline: string;
  bio: string;
  skills: string[];
  badge: string;
}

export type RosterDomain =
  | 'ml'
  | 'deeplearning'
  | 'space'
  | 'robotics'
  | 'physics'
  | 'gaming'
  | 'travel'
  | 'music'
  | 'art'
  | 'startups'
  | 'greentech'
  | 'cyber'
  | 'chess'
  | 'culinary'
  | 'cinema'
  | 'biotech'
  | 'opensource';

// Core DM users & Jennies Vance — strictly excluded from server rosters so DMs and servers stay fresh & distinct
const RESERVED_CORE_NAMES = new Set<string>([
  'jennies vance',
  'anna san',
  'alexander patrick',
  'classie willey',
  'george allan',
  'mac roseville',
  'marcus vance',
  'priya patel',
  'hiroshi tanaka',
  'elena rostova',
  'liam chen',
  // 8 new dedicated DM contacts added in mockData.ts
  'sofia mendoza',
  'devon brooks',
  'aisha al-haddad',
  'henrik solberg',
  'meera subramanian',
  'julian mercer',
  'naomi watanabe',
  'mateo castellanos',
]);

// Rich culturally diverse name pools (100% unique first+last combinations, explicit gender)
const FEMALE_FIRST_POOL: Array<{ first: string; city: string; alma: string }> = [
  { first: 'Freya', city: 'Stockholm, Sweden', alma: 'KTH Royal Institute Alum' },
  { first: 'Sora', city: 'Tokyo, Japan', alma: 'University of Tokyo Alum' },
  { first: 'Nadia', city: 'Zurich, Switzerland', alma: 'ETH Zürich Alum' },
  { first: 'Camille', city: 'Paris, France', alma: 'École Polytechnique Alum' },
  { first: 'Amara', city: 'London, UK', alma: 'Oxford Computing Alum' },
  { first: 'Linnea', city: 'Oslo, Norway', alma: 'NTNU Trondheim Alum' },
  { first: 'Valeria', city: 'Madrid, Spain', alma: 'UPM Madrid Alum' },
  { first: 'Keiko', city: 'Kyoto, Japan', alma: 'Kyoto University Alum' },
  { first: 'Leila', city: 'Dubai, UAE', alma: 'Cambridge Lab Alum' },
  { first: 'Anika', city: 'Bengaluru, India', alma: 'IISc Bengaluru Alum' },
  { first: 'Simone', city: 'Montreal, Canada', alma: 'Mila / McGill Alum' },
  { first: 'Tessa', city: 'Seattle, WA', alma: 'University of Washington Alum' },
  { first: 'Clara', city: 'Munich, Germany', alma: 'TU Munich Alum' },
  { first: 'Miriam', city: 'Tel Aviv, Israel', alma: 'Technion Alum' },
  { first: 'Yuna', city: 'Seoul, South Korea', alma: 'KAIST Alum' },
  { first: 'Ines', city: 'Lisbon, Portugal', alma: 'IST Lisbon Alum' },
  { first: 'Maren', city: 'Copenhagen, Denmark', alma: 'DTU Copenhagen Alum' },
  { first: 'Sabine', city: 'Berlin, Germany', alma: 'TU Berlin Alum' },
  { first: 'Talia', city: 'New York, NY', alma: 'Columbia Engineering Alum' },
  { first: 'Beatrice', city: 'Milan, Italy', alma: 'Politecnico di Milano Alum' },
  { first: 'Marisol', city: 'Mexico City, Mexico', alma: 'UNAM Sciences Alum' },
  { first: 'Elise', city: 'Lausanne, Switzerland', alma: 'EPFL Lausanne Alum' },
  { first: 'Farah', city: 'Singapore', alma: 'NUS Singapore Alum' },
  { first: 'Giselle', city: 'Toronto, Canada', alma: 'University of Toronto Alum' },
  { first: 'Katja', city: 'Vienna, Austria', alma: 'TU Wien Alum' },
  { first: 'Cora', city: 'Boston, MA', alma: 'MIT CSAIL Alum' },
  { first: 'Lydia', city: 'San Francisco, CA', alma: 'Stanford AI Lab Alum' },
  { first: 'Diana', city: 'Austin, TX', alma: 'UT Austin Systems Alum' },
  { first: 'Carmen', city: 'Barcelona, Spain', alma: 'UPC Barcelona Alum' },
  { first: 'Fatima', city: 'Casablanca, Morocco', alma: 'Sorbonne Sciences Alum' },
  { first: 'Alana', city: 'Melbourne, Australia', alma: 'University of Melbourne Alum' },
  { first: 'Noemi', city: 'Budapest, Hungary', alma: 'BME Budapest Alum' },
  { first: 'Vera', city: 'Amsterdam, Netherlands', alma: 'TU Delft Alum' },
  { first: 'Selena', city: 'Los Angeles, CA', alma: 'Caltech Alum' },
  { first: 'Hannah', city: 'Chicago, IL', alma: 'UChicago CS Alum' },
  { first: 'Rachel', city: 'Cambridge, MA', alma: 'Harvard SEAS Alum' },
  { first: 'Ingrid', city: 'Helsinki, Finland', alma: 'Aalto University Alum' },
  { first: 'Chloe', city: 'Vancouver, Canada', alma: 'UBC Vancouver Alum' },
  { first: 'Zara', city: 'Edinburgh, UK', alma: 'University of Edinburgh Alum' },
  { first: 'Paloma', city: 'Buenos Aires, Argentina', alma: 'UBA Buenos Aires Alum' },
  { first: 'Sienna', city: 'Denver, CO', alma: 'CU Boulder Alum' },
  { first: 'Aurelia', city: 'Geneva, Switzerland', alma: 'CERN Fellowship Alum' },
  { first: 'Kira', city: 'San Diego, CA', alma: 'UC San Diego Alum' },
  { first: 'Daphne', city: 'Athens, Greece', alma: 'NTUA Athens Alum' },
  { first: 'Emma', city: 'New York, NY', alma: 'NYU Stern Alum' },
  { first: 'Olivia', city: 'London, UK', alma: 'UCL London Alum' },
  { first: 'Sophia', city: 'San Francisco, CA', alma: 'Stanford Design Alum' },
  { first: 'Emily', city: 'Boston, MA', alma: 'Boston University Alum' },
  { first: 'Grace', city: 'Seattle, WA', alma: 'University of Washington Alum' },
  { first: 'Sarah', city: 'Chicago, IL', alma: 'Northwestern Alum' },
  { first: 'Maya', city: 'Austin, TX', alma: 'UT Austin Alum' },
  { first: 'Mia', city: 'Toronto, Canada', alma: 'University of Toronto Alum' },
  { first: 'Ava', city: 'Los Angeles, CA', alma: 'UCLA Engineering Alum' },
  { first: 'Jessica', city: 'San Diego, CA', alma: 'UC San Diego Alum' },
  { first: 'Claire', city: 'Paris, France', alma: 'Sciences Po Paris Alum' },
  { first: 'Lily', city: 'Melbourne, Australia', alma: 'University of Melbourne Alum' },
  { first: 'Charlotte', city: 'Sydney, Australia', alma: 'University of Sydney Alum' },
  { first: 'Audrey', city: 'Montreal, Canada', alma: 'McGill University Alum' },
  { first: 'Victoria', city: 'London, UK', alma: 'Imperial College Alum' },
  { first: 'Lauren', city: 'Denver, CO', alma: 'CU Boulder Alum' },
  { first: 'Zoe', city: 'Portland, OR', alma: 'Reed College Alum' },
  { first: 'Madison', city: 'Atlanta, GA', alma: 'Georgia Tech Alum' },
  { first: 'Evelyn', city: 'Vancouver, Canada', alma: 'UBC Vancouver Alum' },
  { first: 'Abigail', city: 'Philadelphia, PA', alma: 'UPenn Engineering Alum' },
  { first: 'Julia', city: 'Berlin, Germany', alma: 'Humboldt Berlin Alum' },
  { first: 'Isabella', city: 'Miami, FL', alma: 'University of Miami Alum' },
  { first: 'Amelia', city: 'Dublin, Ireland', alma: 'Trinity College Dublin Alum' },
  { first: 'Harper', city: 'Brooklyn, NY', alma: 'Pratt Institute Alum' },
  { first: 'Eleanor', city: 'Oxford, UK', alma: 'Oxford University Alum' },
  { first: 'Natalie', city: 'San Jose, CA', alma: 'UC Berkeley Alum' },
  { first: 'Megan', city: 'Minneapolis, MN', alma: 'University of Minnesota Alum' },
  { first: 'Stephanie', city: 'Washington, DC', alma: 'Georgetown Alum' },
  { first: 'Rebecca', city: 'Cambridge, MA', alma: 'Harvard University Alum' },
  { first: 'Amanda', city: 'Dallas, TX', alma: 'Rice University Alum' },
  { first: 'Sophea', city: 'Phnom Penh, Cambodia', alma: 'RUPP Phnom Penh Alum' },
  { first: 'Bopha', city: 'Phnom Penh, Cambodia', alma: 'ITC Phnom Penh Alum' },
  { first: 'Sokha', city: 'Phnom Penh, Cambodia', alma: 'Paragon IU Alum' },
  { first: 'Sreyleak', city: 'Phnom Penh, Cambodia', alma: 'CADT Phnom Penh Alum' },
  { first: 'Maly', city: 'Phnom Penh, Cambodia', alma: 'AUPP Phnom Penh Alum' },
  { first: 'Channary', city: 'Phnom Penh, Cambodia', alma: 'NUM Phnom Penh Alum' },
  { first: 'Mei', city: 'Singapore', alma: 'NUS Singapore Alum' },
  { first: 'Kavya', city: 'Bengaluru, India', alma: 'IIT Madras Alum' },
  { first: 'Layla', city: 'Dubai, UAE', alma: 'NYU Abu Dhabi Alum' },
  { first: 'Maria', city: 'Madrid, Spain', alma: 'IE University Alum' },
];

const MALE_FIRST_POOL: Array<{ first: string; city: string; alma: string }> = [
  { first: 'Soren', city: 'Copenhagen, Denmark', alma: 'DTU Copenhagen Alum' },
  { first: 'Rohan', city: 'Bengaluru, India', alma: 'IIT Bombay Alum' },
  { first: 'Rafael', city: 'São Paulo, Brazil', alma: 'USP São Paulo Alum' },
  { first: 'Kenji', city: 'Osaka, Japan', alma: 'Osaka University Alum' },
  { first: 'Lukas', city: 'Munich, Germany', alma: 'TU Munich Alum' },
  { first: 'Idris', city: 'Lagos, Nigeria', alma: 'Imperial College Alum' },
  { first: 'Darius', city: 'Chicago, IL', alma: 'Carnegie Mellon Alum' },
  { first: 'Caleb', city: 'San Francisco, CA', alma: 'UC Berkeley EECS Alum' },
  { first: 'Nikhil', city: 'Singapore', alma: 'NTU Singapore Alum' },
  { first: 'Tomas', city: 'Prague, Czechia', alma: 'CTU Prague Alum' },
  { first: 'Jonas', city: 'Zurich, Switzerland', alma: 'ETH Zürich Alum' },
  { first: 'Bram', city: 'Amsterdam, Netherlands', alma: 'TU Delft Alum' },
  { first: 'Kieran', city: 'Dublin, Ireland', alma: 'Trinity College Dublin Alum' },
  { first: 'Haruto', city: 'Tokyo, Japan', alma: 'Tokyo Tech Alum' },
  { first: 'Malik', city: 'Atlanta, GA', alma: 'Georgia Tech Alum' },
  { first: 'Stefan', city: 'Vienna, Austria', alma: 'University of Vienna Alum' },
  { first: 'Olivier', city: 'Lyon, France', alma: 'ENS Paris Alum' },
  { first: 'Gideon', city: 'Tel Aviv, Israel', alma: 'Weizmann Institute Alum' },
  { first: 'Arjun', city: 'Seattle, WA', alma: 'Stanford AI Lab Alum' },
  { first: 'Callum', city: 'Edinburgh, UK', alma: 'University of Edinburgh Alum' },
  { first: 'Viktor', city: 'Helsinki, Finland', alma: 'Aalto University Alum' },
  { first: 'Emilio', city: 'Barcelona, Spain', alma: 'UPC Barcelona Alum' },
  { first: 'Declan', city: 'Boston, MA', alma: 'MIT CSAIL Alum' },
  { first: 'Minjun', city: 'Seoul, South Korea', alma: 'Seoul National Alum' },
  { first: 'Lorenzo', city: 'Rome, Italy', alma: 'Sapienza Rome Alum' },
  { first: 'Zaid', city: 'Amman, Jordan', alma: 'Cornell Tech Alum' },
  { first: 'Owen', city: 'Vancouver, Canada', alma: 'University of Waterloo Alum' },
  { first: 'Toby', city: 'Sydney, Australia', alma: 'UNSW Sydney Alum' },
  { first: 'Elias', city: 'Stockholm, Sweden', alma: 'Uppsala University Alum' },
  { first: 'Hector', city: 'Santiago, Chile', alma: 'PUC Chile Alum' },
  { first: 'Gavin', city: 'Austin, TX', alma: 'Rice University Alum' },
  { first: 'Samir', city: 'Toronto, Canada', alma: 'University of Toronto Alum' },
  { first: 'Anders', city: 'Oslo, Norway', alma: 'University of Oslo Alum' },
  { first: 'Roman', city: 'Warsaw, Poland', alma: 'University of Warsaw Alum' },
  { first: 'Fabian', city: 'Basel, Switzerland', alma: 'EPFL Lausanne Alum' },
  { first: 'Tariq', city: 'Abu Dhabi, UAE', alma: 'Princeton CS Alum' },
  { first: 'Nolan', city: 'New York, NY', alma: 'NYU Courant Alum' },
  { first: 'Cedric', city: 'Brussels, Belgium', alma: 'KU Leuven Alum' },
  { first: 'Riku', city: 'Kyoto, Japan', alma: 'Kyoto University Alum' },
  { first: 'Xavier', city: 'Montreal, Canada', alma: 'McGill University Alum' },
  { first: 'Kofi', city: 'Accra, Ghana', alma: 'Cambridge Lab Alum' },
  { first: 'Sander', city: 'Rotterdam, Netherlands', alma: 'Eindhoven Tech Alum' },
  { first: 'Benoit', city: 'Toulouse, France', alma: 'ISAE-SUPAERO Alum' },
  { first: 'Yusuf', city: 'Istanbul, Turkey', alma: 'Boğaziçi University Alum' },
  { first: 'David', city: 'New York, NY', alma: 'Columbia University Alum' },
  { first: 'Daniel', city: 'San Francisco, CA', alma: 'Stanford CS Alum' },
  { first: 'Michael', city: 'Chicago, IL', alma: 'University of Chicago Alum' },
  { first: 'James', city: 'London, UK', alma: 'Cambridge University Alum' },
  { first: 'John', city: 'Boston, MA', alma: 'MIT Engineering Alum' },
  { first: 'Alex', city: 'Seattle, WA', alma: 'University of Washington Alum' },
  { first: 'Ryan', city: 'Austin, TX', alma: 'UT Austin Alum' },
  { first: 'Nathan', city: 'Toronto, Canada', alma: 'University of Waterloo Alum' },
  { first: 'Kevin', city: 'Los Angeles, CA', alma: 'Caltech Alum' },
  { first: 'Jason', city: 'San Jose, CA', alma: 'UC Berkeley Alum' },
  { first: 'Lucas', city: 'Amsterdam, Netherlands', alma: 'University of Amsterdam Alum' },
  { first: 'Noah', city: 'Brooklyn, NY', alma: 'Cornell Tech Alum' },
  { first: 'Ethan', city: 'Denver, CO', alma: 'CU Boulder Alum' },
  { first: 'Benjamin', city: 'Zurich, Switzerland', alma: 'ETH Zürich Alum' },
  { first: 'Samuel', city: 'Edinburgh, UK', alma: 'University of Edinburgh Alum' },
  { first: 'Thomas', city: 'Munich, Germany', alma: 'LMU Munich Alum' },
  { first: 'Chris', city: 'Atlanta, GA', alma: 'Georgia Tech Alum' },
  { first: 'Matthew', city: 'Philadelphia, PA', alma: 'UPenn Wharton Alum' },
  { first: 'Andrew', city: 'Washington, DC', alma: 'Johns Hopkins Alum' },
  { first: 'Joshua', city: 'San Diego, CA', alma: 'UC San Diego Alum' },
  { first: 'William', city: 'Oxford, UK', alma: 'Oxford University Alum' },
  { first: 'Jacob', city: 'Portland, OR', alma: 'Oregon State Alum' },
  { first: 'Henry', city: 'Melbourne, Australia', alma: 'University of Melbourne Alum' },
  { first: 'Leo', city: 'Paris, France', alma: 'École Normale Alum' },
  { first: 'Mason', city: 'Dallas, TX', alma: 'SMU Dallas Alum' },
  { first: 'Jack', city: 'Sydney, Australia', alma: 'UNSW Sydney Alum' },
  { first: 'Logan', city: 'Vancouver, Canada', alma: 'UBC Vancouver Alum' },
  { first: 'Sebastian', city: 'Berlin, Germany', alma: 'TU Berlin Alum' },
  { first: 'Adam', city: 'Warsaw, Poland', alma: 'Warsaw Tech Alum' },
  { first: 'Eric', city: 'Stockholm, Sweden', alma: 'KTH Stockholm Alum' },
  { first: 'Dara', city: 'Phnom Penh, Cambodia', alma: 'ITC Phnom Penh Alum' },
  { first: 'Vannak', city: 'Phnom Penh, Cambodia', alma: 'RUPP Phnom Penh Alum' },
  { first: 'Narith', city: 'Phnom Penh, Cambodia', alma: 'CADT Phnom Penh Alum' },
  { first: 'Rithy', city: 'Phnom Penh, Cambodia', alma: 'Paragon IU Alum' },
  { first: 'Visal', city: 'Phnom Penh, Cambodia', alma: 'AUPP Phnom Penh Alum' },
  { first: 'Sokun', city: 'Phnom Penh, Cambodia', alma: 'NUM Phnom Penh Alum' },
  { first: 'Wei', city: 'Singapore', alma: 'NTU Singapore Alum' },
  { first: 'Kai', city: 'Tokyo, Japan', alma: 'Waseda University Alum' },
  { first: 'Aarav', city: 'Bengaluru, India', alma: 'IIT Delhi Alum' },
  { first: 'Omar', city: 'Dubai, UAE', alma: 'American University Dubai Alum' },
];

const LAST_NAME_POOL: string[] = [
  'Lindqvist', 'Takahashi', 'Kowalski', 'Fontaine', 'Mensah', 'Bergstrom', 'Delgado', 'Sato',
  'Khoury', 'Deshmukh', 'Bouchard', 'Halvorsen', 'Bauer', 'Avraham', 'Park', 'Ferreira',
  'Norgaard', 'Richter', 'Vargas', 'Conti', 'Ortega', 'Marchand', 'Tan', 'Tremblay',
  'Gruber', 'Whitaker', 'Caldwell', 'Alvarez', 'Haddad', 'Kessler', 'Mori', 'Osei',
  'Sorensen', 'Kulkarni', 'Carvalho', 'Fujimoto', 'Weber', 'Adeyemi', 'Holloway', 'Mercer',
  'Rao', 'Novotny', 'Keller', 'Vermeer', 'Gallagher', 'Watanabe', 'Braxton', 'Hofer',
  'Moreau', 'Shapiro', 'Mehta', 'MacLeod', 'Kuznetsov', 'Navarro', 'OConnor', 'Cho',
  'Bellini', 'Nasser', 'Sinclair', 'Hargreaves', 'Nystrom', 'Fuentes', 'Pritchard', 'Farooq',
  'Dahl', 'Zielinski', 'Ziegler', 'Mansour', 'Thornton', 'DeVries', 'Nakamura', 'Lavoie',
  'Boateng', 'Bakker', 'Chevalier', 'Demir', 'Svensson', 'Chatterjee', 'Morales', 'Ito',
  'Schaefer', 'Al-Rashid', 'Kerr', 'Pellegrini', 'Valdez', 'Dubois', 'Lim', 'Boudreau',
  'Brenner', 'Aldridge', 'Cardenas', 'Aoki', 'Okafor', 'Holm', 'Jansen', 'Reyes',
  'Gauthier', 'Srivastava', 'Mendoza', 'Kobayashi', 'Hartmann', 'Bello', 'Langley', 'Hsu',
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Taylor',
  'Anderson', 'Thomas', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis',
  'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams',
  'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Parker',
  'Collins', 'Edwards', 'Stewart', 'Morris', 'Murphy', 'Cook', 'Rogers', 'Morgan', 'Cooper', 'Bailey',
  'Reed', 'Kelly', 'Howard', 'Ward', 'Brooks', 'Bennett', 'Foster', 'Ross', 'Powell', 'Jenkins',
  'Lee', 'Kim', 'Chen', 'Wang', 'Lin', 'Liu', 'Wu', 'Huang', 'Zhou', 'Nguyen',
  'Tran', 'Pham', 'Sok', 'Chan', 'Heng', 'Meas', 'Pich', 'Chhem', 'Kheng', 'Patel',
  'Sharma', 'Gupta', 'Singh', 'Kumar', 'Khan', 'Rivera', 'Torres',
];

const DOMAIN_ARCHETYPES: Record<RosterDomain, DomainArchetype[]> = {
  ml: [
    {
      role: 'AI Reasoning Lead',
      company: 'Veritas Foundation AI',
      headline: 'Helping AI think through tricky math and logic problems step by step.',
      bio: 'Building reliable reasoning tools that check their own work before answering tough questions.',
      skills: ['AI Reasoning', 'Problem Solving', 'Math', 'Open AI', 'Research'],
      badge: 'Reasoning Fellow',
    },
    {
      role: 'Visual & Video AI Lead',
      company: 'Luminary Vision Labs',
      headline: 'Teaching AI to understand everyday video, sound, and scenes in real time.',
      bio: 'Creating fast visual tools that help cameras and apps recognize what is happening around them.',
      skills: ['Visual AI', 'Video Tech', 'Sound AI', 'Creative Tools', 'Research'],
      badge: 'Vision Pioneer',
    },
    {
      role: 'AI Safety & Trust Lead',
      company: 'Civic Alignment Lab',
      headline: 'Making helpful AI assistants safer, clearer, and easier to trust.',
      bio: 'Studying how AI reaches its answers so everyday people and teams can rely on it with confidence.',
      skills: ['AI Safety', 'Trust & Ethics', 'Testing', 'Research', 'Helpful AI'],
      badge: 'Alignment Lead',
    },
    {
      role: 'On-Device AI Designer',
      company: 'TinyTensor Systems',
      headline: 'Shrinking smart AI tools so they run smoothly right on your phone.',
      bio: 'Making private AI features run offline on everyday phones and laptops without draining battery.',
      skills: ['Mobile AI', 'Offline Apps', 'Privacy', 'Performance', 'Hardware'],
      badge: 'Edge AI Architect',
    },
    {
      role: 'AI Learning Data Lead',
      company: 'Northstar Research Collective',
      headline: 'Curating cleaner, higher-quality study materials to train smarter AI.',
      bio: 'Organizing trustworthy science datasets so AI models learn faster with far less wasted energy.',
      skills: ['Data Quality', 'AI Training', 'Education', 'Science', 'Systems'],
      badge: 'Data Systems Fellow',
    },
    {
      role: 'AI Helpers & Assistants Lead',
      company: 'MeshMind Technologies',
      headline: 'Building friendly AI helpers that team up to organize work and research.',
      bio: 'Designing reliable digital assistants with long-term memory that handle routine tasks smoothly.',
      skills: ['AI Assistants', 'Productivity', 'Team Tools', 'Design', 'Coding'],
      badge: 'Agent Architect',
    },
    {
      role: 'Science & Materials AI Lead',
      company: 'Polytope AI Institute',
      headline: 'Using AI simulations to discover better everyday materials faster.',
      bio: 'Helping chemists and physicists test new material ideas digitally before running slow lab experiments.',
      skills: ['Science AI', 'Materials', '3D Modeling', 'Chemistry', 'Research'],
      badge: 'SciML Fellow',
    },
    {
      role: 'Smart Search & Memory Lead',
      company: 'HyperIndex AI',
      headline: 'Helping AI read huge libraries and find exact answers in seconds.',
      bio: 'Building fast search tools that remember long documents and chats without losing key details.',
      skills: ['Smart Search', 'Knowledge Tools', 'Fast Systems', 'AI Memory', 'Coding'],
      badge: 'Context Systems Lead',
    },
    {
      role: 'Voice & Speech AI Lead',
      company: 'VoxNeural Labs',
      headline: 'Creating natural, expressive voice assistants that speak many languages.',
      bio: 'Working on instant voice conversations that feel warm, human, and respectful of regional accents.',
      skills: ['Voice AI', 'Languages', 'Audio Tech', 'Live Chat', 'Accessibility'],
      badge: 'Voice AI Fellow',
    },
    {
      role: 'AI Quality & Testing Director',
      company: 'OpenBench Consortium',
      headline: 'Designing fair, real-world tests to measure how helpful AI really is.',
      bio: 'Creating practical everyday challenges that reveal where AI shines and where it still needs work.',
      skills: ['AI Testing', 'Quality', 'Research', 'Statistics', 'Open Standards'],
      badge: 'Eval Laureate',
    },
    {
      role: 'Interactive Learning Lead',
      company: 'Horizon Control AI',
      headline: 'Teaching software to learn new skills through trial, error, and feedback.',
      bio: 'Running thousands of virtual practice worlds so smart systems master tricky real-world tasks.',
      skills: ['AI Learning', 'Simulations', 'Robotics', 'Strategy', 'Research'],
      badge: 'RL Principal',
    },
    {
      role: '3D Worlds & Creative AI Lead',
      company: 'Aether Geometry Labs',
      headline: 'Turning simple sketches and ideas into lifelike 3D scenes in seconds.',
      bio: 'Blending creative lighting and AI tools so artists and builders can preview 3D spaces effortlessly.',
      skills: ['3D Art', 'Creative AI', 'Lighting', 'Web 3D', 'Design'],
      badge: '3D GenAI Lead',
    },
    {
      role: 'Private Health AI Engineer',
      company: 'CipherLearn Health',
      headline: 'Helping hospitals improve care together while keeping patient data private.',
      bio: 'Building privacy-first health tools so clinics share medical insights without personal records.',
      skills: ['Health Tech', 'Privacy', 'Security', 'Medical AI', 'Collaboration'],
      badge: 'Privacy ML Fellow',
    },
    {
      role: 'AI Speed & Systems Engineer',
      company: 'GraphForge Compute',
      headline: 'Making AI apps run faster and use less energy across everyday devices.',
      bio: 'Streamlining how software talks to computer chips so creative and research tools feel instant.',
      skills: ['Speed Tuning', 'Systems', 'Efficiency', 'Software Tools', 'Hardware'],
      badge: 'Compiler Architect',
    },
    {
      role: 'Weather & Forecast Scientist',
      company: 'Chronos Analytics Lab',
      headline: 'Forecasting weather patterns, clean energy needs, and supply trends.',
      bio: 'Building clear forecasting tools that help cities plan for heat waves and clean power loads.',
      skills: ['Forecasting', 'Climate Data', 'Analytics', 'Energy', 'Research'],
      badge: 'Forecasting Lead',
    },
    {
      role: 'Open AI Community Steward',
      company: 'Commons AI Collective',
      headline: 'Sharing open, transparent AI tools and guides anyone can learn from.',
      bio: 'Coordinating community-built AI projects with clear documentation and open learning recipes.',
      skills: ['Open Source', 'Community', 'Teaching', 'Documentation', 'Helpful AI'],
      badge: 'Open AI Steward',
    },
  ],
  deeplearning: [
    {
      role: 'Graphics & AI Chip Architect',
      company: 'HyperCore Silicon',
      headline: 'Tuning modern computer chips so AI apps run smoothly and efficiently.',
      bio: 'Helping graphics chips process huge amounts of data quickly without wasting electricity.',
      skills: ['AI Chips', 'Speed Tuning', 'Hardware', 'Computing', 'Engineering'],
      badge: 'Kernel Grandmaster',
    },
    {
      role: 'Supercomputer Network Lead',
      company: 'OmniFabric HPC',
      headline: 'Connecting thousands of computers so they work together like one fast brain.',
      bio: 'Designing ultra-fast data highways that keep big research teams running smoothly without lag.',
      skills: ['Networking', 'Fast Systems', 'Cloud Tech', 'Hardware', 'Scale'],
      badge: 'HPC Fabric Lead',
    },
    {
      role: 'Next-Gen Chip Designer',
      company: 'Monolith Compute Labs',
      headline: 'Building compact chips that move information faster using tiny beams of light.',
      bio: 'Exploring next-generation chip layouts that dramatically cut heat and wait times.',
      skills: ['Chip Design', 'Light Tech', 'Hardware', 'Innovation', 'Engineering'],
      badge: 'Silicon Fellow',
    },
    {
      role: 'Fast AI Response Lead',
      company: 'Vortex Serving Labs',
      headline: 'Cutting wait times so AI chats and tools reply almost instantaneously.',
      bio: 'Optimizing servers so millions of people can use AI features at once with zero slowdown.',
      skills: ['Fast Responses', 'Cloud Systems', 'Performance', 'Reliability', 'Coding'],
      badge: 'Inference Lead',
    },
    {
      role: 'Eco Cooling Systems Lead',
      company: 'CryoRack Systems',
      headline: 'Keeping busy data centers cool using quiet, water-saving liquid loops.',
      bio: 'Designing smarter cooling hardware that keeps powerful computers safe with less energy waste.',
      skills: ['Green Cooling', 'Hardware', 'Energy Saving', 'Thermal Design', 'Sustainability'],
      badge: 'Thermal Systems Lead',
    },
    {
      role: 'Cloud Reliability Architect',
      company: 'FluxStorage Compute',
      headline: 'Making sure huge research projects save progress safely with zero downtime.',
      bio: 'Building automatic backup systems that catch hardware glitches early and keep teams moving.',
      skills: ['Reliability', 'Backups', 'Cloud Storage', 'Systems', 'Safety'],
      badge: 'Reliability Fellow',
    },
    {
      role: 'Light-Powered Chip Scientist',
      company: 'LumenMatrix Chips',
      headline: 'Using tiny pulses of light instead of electricity to power faster computing.',
      bio: 'Researching ultra-efficient optical chips that handle heavy math at the speed of light.',
      skills: ['Light Computing', 'Optics', 'Hardware', 'Physics', 'Clean Tech'],
      badge: 'Photonics Pioneer',
    },
    {
      role: 'Large-Scale AI Systems Lead',
      company: 'ScaleGrid AI',
      headline: 'Coordinating massive teams of computers to train helpful AI smoothly.',
      bio: 'Balancing workloads across global data centers so training runs stay fast, stable, and efficient.',
      skills: ['Cloud Scale', 'AI Systems', 'Teamwork Tech', 'Efficiency', 'Engineering'],
      badge: 'Scale Systems Lead',
    },
    {
      role: 'Brain-Inspired Chip Designer',
      company: 'SynapseWafer Research',
      headline: 'Designing tiny, low-power chips inspired by how the human brain works.',
      bio: 'Creating smart sensors that learn on the spot using a tiny fraction of normal battery power.',
      skills: ['Smart Sensors', 'Low Power', 'Brain-Inspired', 'Hardware', 'Design'],
      badge: 'Neuromorphic Lead',
    },
    {
      role: 'Open Hardware Chip Architect',
      company: 'OpenISA Silicon',
      headline: 'Designing open-source computer chips anyone can study and build upon.',
      bio: 'Helping schools and independent teams build custom, transparent hardware from scratch.',
      skills: ['Open Hardware', 'Chip Design', 'Community', 'Education', 'Engineering'],
      badge: 'Open Silicon Fellow',
    },
    {
      role: 'Smart Memory Systems Lead',
      company: 'TierZero Memory Labs',
      headline: 'Giving computers much bigger, faster shared memory for complex tasks.',
      bio: 'Finding clever ways for chips to share memory smoothly so big projects never run out of room.',
      skills: ['Memory Tech', 'Hardware', 'Fast Data', 'Systems', 'Innovation'],
      badge: 'Memory Architect',
    },
    {
      role: 'Cloud Resource Scheduler Lead',
      company: 'Orchestra HPC',
      headline: 'Helping research teams share computing power fairly without long queues.',
      bio: 'Building smart scheduling tools that keep clusters healthy and reduce idle energy use.',
      skills: ['Cloud Tools', 'Scheduling', 'Monitoring', 'Team Ops', 'Systems'],
      badge: 'Cluster Lead',
    },
    {
      role: 'Cross-Device Software Lead',
      company: 'TensorIR Labs',
      headline: 'Helping one piece of AI code run fast on any brand of computer chip.',
      bio: 'Building smart translation tools so developers do not have to rewrite apps for every new device.',
      skills: ['Developer Tools', 'Portability', 'Speed Tuning', 'Open Source', 'Coding'],
      badge: 'Compiler Fellow',
    },
    {
      role: 'Smart Chip Layout Lead',
      company: 'RouteOpt Silicon',
      headline: 'Using smart visual maps to lay out tiny computer chips in weeks instead of months.',
      bio: 'Helping hardware teams arrange billions of microscopic parts cleanly with less heat and clutter.',
      skills: ['Chip Layout', 'Visual Tools', 'Design', 'Automation', 'Hardware'],
      badge: 'Tapeout Strategist',
    },
    {
      role: 'Hardware Health & Diagnostics Lead',
      company: 'FleetGuard Compute',
      headline: 'Spotting tiny hardware glitches early before they disrupt big projects.',
      bio: 'Creating clear health monitors that predict worn-out parts and keep research computers dependable.',
      skills: ['Diagnostics', 'Reliability', 'Monitoring', 'Hardware', 'Safety'],
      badge: 'Diagnostics Lead',
    },
    {
      role: 'Efficient AI Math Researcher',
      company: 'MicroFloat Research',
      headline: 'Finding simpler ways for computers to do math so AI uses way less power.',
      bio: 'Co-designing lightweight number formats that keep answers accurate while cutting energy costs.',
      skills: ['Efficient AI', 'Math', 'Green Tech', 'Hardware', 'Research'],
      badge: 'Numerics Fellow',
    },
  ],
  space: [
    {
      role: 'Space Mission Route Planner',
      company: 'Cislunar Trajectory Labs',
      headline: 'Planning fuel-saving flight paths between Earth, the Moon, and beyond.',
      bio: 'Using gravity and careful timing to guide spacecraft safely to lunar outposts with minimal fuel.',
      skills: ['Space Routes', 'Moon Missions', 'Navigation', 'Physics', 'Simulation'],
      badge: 'Orbital Fellow',
    },
    {
      role: 'Distant Worlds Astronomer',
      company: 'DeepField Observatory Group',
      headline: 'Studying starlight to look for water and life-friendly skies on distant planets.',
      bio: 'Using space telescope images to read the atmospheres of rocky planets orbiting faraway stars.',
      skills: ['Astronomy', 'Space Telescopes', 'Exoplanets', 'Science', 'Data Analysis'],
      badge: 'Astrophysics Fellow',
    },
    {
      role: 'Reusable Rocket Engine Lead',
      company: 'Aether Launch Systems',
      headline: 'Building cleaner, reusable rocket engines designed for deep-space travel.',
      bio: 'Working on super-cold fuel tanks and tough engines that can fly safely again and again.',
      skills: ['Rocketry', 'Clean Fuel', 'Engineering', 'Thermal Design', 'Spaceflight'],
      badge: 'Propulsion Lead',
    },
    {
      role: 'Space Laser Comms Designer',
      company: 'Helios Space Optics',
      headline: 'Sending high-speed video and data from the Moon using precision light beams.',
      bio: 'Building steady optical links so astronauts and rovers can stream crisp video back to Earth.',
      skills: ['Space Comms', 'Optics', 'Satellites', 'Hardware', 'Networking'],
      badge: 'Space Optics Lead',
    },
    {
      role: 'Planetary Rover Explorer',
      company: 'Meridian Surface Robotics',
      headline: 'Helping Moon and Mars rovers steer safely around craters and rocks on their own.',
      bio: 'Giving space rovers sharp stereo cameras so they can explore shadowed caves and rough terrain.',
      skills: ['Space Rovers', 'Navigation', 'Smart Cameras', 'Robotics', 'Exploration'],
      badge: 'Planetary Autonomy Lead',
    },
    {
      role: 'Deep-Sky Astrophotographer',
      company: 'Atacama Dark Sky Collective',
      headline: 'Capturing glowing nebulae and distant galaxies from clear desert skies.',
      bio: 'Running remote telescopes in Chile to reveal faint star clouds invisible to the naked eye.',
      skills: ['Astrophotography', 'Stargazing', 'Telescopes', 'Photography', 'Optics'],
      badge: 'Observatory Laureate',
    },
    {
      role: 'Solar Weather Forecaster',
      company: 'CoronaWatch Institute',
      headline: 'Watching solar storms to keep satellites, power grids, and astronauts safe.',
      bio: 'Forecasting sun flares two days ahead so satellite teams can protect their equipment in orbit.',
      skills: ['Space Weather', 'Solar Science', 'Forecasting', 'Satellites', 'Safety'],
      badge: 'Solar Physics Fellow',
    },
    {
      role: 'Spacecraft Electronics Lead',
      company: 'RadShield Flight Systems',
      headline: 'Building tough flight computers that survive harsh deep-space radiation.',
      bio: 'Designing backup-protected spacecraft electronics built to last decades far from Earth.',
      skills: ['Space Hardware', 'Electronics', 'Reliability', 'Testing', 'Engineering'],
      badge: 'Avionics Architect',
    },
    {
      role: 'Space Greenhouse Designer',
      company: 'Orbital Biosphere Lab',
      headline: 'Growing fresh food and recycling clean air and water for space habitats.',
      bio: 'Creating self-sustaining plant gardens that recycle nearly all water and oxygen for long missions.',
      skills: ['Space Gardens', 'Sustainability', 'Biology', 'Water Recycling', 'Design'],
      badge: 'Habitat Systems Lead',
    },
    {
      role: 'Electric Space Thruster Lead',
      company: 'IonDrive Aerospace',
      headline: 'Building gentle, super-efficient electric engines for long cargo trips in space.',
      bio: 'Designing long-lasting ion thrusters that run for years to carry supplies to distant worlds.',
      skills: ['Space Engines', 'Clean Power', 'Physics', 'Testing', 'Exploration'],
      badge: 'Plasma Propulsion Fellow',
    },
    {
      role: 'Space Cleanup & Safety Engineer',
      company: 'ClearOrbit Dynamics',
      headline: 'Tracking space debris and designing helper craft to keep Earth orbit clean.',
      bio: 'Helping satellites dodge old fragments and safely retire outdated spacecraft.',
      skills: ['Space Safety', 'Orbital Cleanup', 'Tracking', 'Robotics', 'Sustainability'],
      badge: 'Orbital Safety Lead',
    },
    {
      role: 'Lunar Building Materials Lead',
      company: 'Selene Resource Labs',
      headline: 'Turning Moon dust into breathable oxygen and sturdy landing pads.',
      bio: 'Finding practical ways for future explorers to build shelters using local lunar soil.',
      skills: ['Moon Habitats', 'Materials', 'Chemistry', '3D Building', 'Exploration'],
      badge: 'ISRU Pioneer',
    },
    {
      role: 'Radio Telescope Scientist',
      company: 'SKA Signal Consortium',
      headline: 'Listening to faint radio signals from deep space to map distant galaxies.',
      bio: 'Combining giant dish networks around the world to study spinning stars and cosmic ripples.',
      skills: ['Radio Astronomy', 'Deep Space', 'Signals', 'Science', 'Data'],
      badge: 'Radio Astronomy Fellow',
    },
    {
      role: 'Spacecraft Landing Guide',
      company: 'Touchdown Aero Labs',
      headline: 'Guiding rockets and landers to touch down softly right on target.',
      bio: 'Using terrain maps and smart sensors so spacecraft can pick safe, flat landing spots on their own.',
      skills: ['Precision Landing', 'Guidance', 'Sensors', 'Aerospace', 'Safety'],
      badge: 'EDL Architect',
    },
    {
      role: 'Small Satellite Mission Lead',
      company: 'MicroOrbital Collective',
      headline: 'Coordinating fleets of shoebox-sized satellites that monitor Earth’s forests.',
      bio: 'Helping university teams launch affordable open satellites for climate and ocean tracking.',
      skills: ['Small Satellites', 'Earth Science', 'Open Source', 'Mission Ops', 'Radio'],
      badge: 'Mission Director',
    },
    {
      role: 'Spacecraft Climate Designer',
      company: 'CryoOrbit Structures',
      headline: 'Protecting space telescopes from freezing shadows and scorching sunlight.',
      bio: 'Designing clever thermal blankets and heat shields so sensitive lenses stay steady in orbit.',
      skills: ['Thermal Design', 'Space Telescopes', 'Materials', 'Engineering', 'Testing'],
      badge: 'Thermal Fellow',
    },
  ],
  robotics: [
    {
      role: 'Walking Robots Lead',
      company: 'Stride Dynamics Lab',
      headline: 'Teaching walking robots to stay balanced on icy hills and rocky ground.',
      bio: 'Helping two-legged robots walk smoothly, handle bumps, and navigate everyday spaces safely.',
      skills: ['Walking Robots', 'Balance & Motion', 'AI Learning', '3D Simulation', 'Robotics'],
      badge: 'Locomotion Fellow',
    },
    {
      role: 'Robot Hands & Touch Lead',
      company: 'GripSense Robotics',
      headline: 'Helping robot hands gently feel and pick up fragile everyday objects.',
      bio: 'Giving robot hands a gentle sense of touch so they can fold laundry and help around the home.',
      skills: ['Robot Hands', 'Touch Sensors', 'AI Learning', 'Prototyping', 'Robotics'],
      badge: 'Manipulation Pioneer',
    },
    {
      role: 'Robot Motor Designer',
      company: 'TorqueCraft Mechatronics',
      headline: 'Designing smooth, quiet motors that help robots move more naturally.',
      bio: 'Building lightweight, responsive robot joints that feel safe and gentle when working beside people.',
      skills: ['Robot Motors', '3D Design', 'Hardware', 'Electronics', 'Motion'],
      badge: 'Actuator Architect',
    },
    {
      role: 'Robot Mapping & Vision Lead',
      company: 'NavMesh Autonomy',
      headline: 'Helping robots find their way indoors, underground, and in forests without GPS.',
      bio: 'Building fast camera-based maps so helper robots never get lost in tunnels, warehouses, or woods.',
      skills: ['Robot Mapping', 'Smart Cameras', 'Navigation', '3D Maps', 'Robotics'],
      badge: 'SLAM Principal',
    },
    {
      role: 'Rescue Drone Team Lead',
      company: 'AeroFlock Labs',
      headline: 'Coordinating nimble drones that map wildfires and weave safely through trees.',
      bio: 'Helping groups of lightweight drones work together to assist firefighters and search teams quickly.',
      skills: ['Drones', 'Wildfire Mapping', 'Obstacle Sensors', 'Flight Safety', 'Robotics'],
      badge: 'Aerial Robotics Lead',
    },
    {
      role: 'Medical Robotics Engineer',
      company: 'Aegis MedRobotics',
      headline: 'Building ultra-steady tools that help surgeons perform gentler procedures.',
      bio: 'Designing precision medical instruments with gentle touch feedback to make delicate surgeries safer.',
      skills: ['Medical Tech', 'Touch Feedback', 'Precision Tools', 'Safety', 'Healthcare'],
      badge: 'MedRobotics Fellow',
    },
    {
      role: 'Everyday Helper Robots Lead',
      company: 'Generalist Mind Labs',
      headline: 'Training versatile robots to pick up new household and workshop tasks quickly.',
      bio: 'Teaching robots by simple demonstration so one system can learn to tidy, sort, and assist anywhere.',
      skills: ['Helper Robots', 'AI Learning', 'Everyday Tasks', 'Voice & Vision', 'Robotics'],
      badge: 'Embodied AI Lead',
    },
    {
      role: 'Soft Robotics Designer',
      company: 'FlexMorph BioLabs',
      headline: 'Crafting soft, flexible grippers that pick ripe fruit without bruising it.',
      bio: 'Taking inspiration from nature to build gentle air-powered robot hands for farms and oceans.',
      skills: ['Soft Robotics', 'Nature-Inspired', 'Materials', 'Prototyping', 'Design'],
      badge: 'Soft Robotics Pioneer',
    },
    {
      role: 'Ocean Explorer Robots Lead',
      company: 'Abyssal Autonomy',
      headline: 'Building underwater robots that map coral reefs and check undersea cables.',
      bio: 'Creating quiet, cable-free diving robots that help marine scientists explore deep ocean habitats.',
      skills: ['Ocean Robots', 'Marine Science', 'Underwater Maps', 'Sensors', 'Exploration'],
      badge: 'Marine Autonomy Lead',
    },
    {
      role: 'Fast Robot Reflexes Lead',
      company: 'Deterministic Control Co',
      headline: 'Making robot reflexes instant and dependable so every movement feels smooth.',
      bio: 'Writing super-reliable onboard software so robot arms and legs react smoothly in split seconds.',
      skills: ['Fast Reflexes', 'Embedded Tech', 'Reliability', 'Hardware', 'Coding'],
      badge: 'Real-Time Systems Lead',
    },
    {
      role: 'Eco Farm Robotics Lead',
      company: 'Verdant Harvest Robotics',
      headline: 'Building solar farm rovers that weed crops cleanly without harsh chemicals.',
      bio: 'Pairing smart cameras with friendly field rovers to help organic farms grow healthier food.',
      skills: ['Smart Farming', 'Solar Tech', 'Plant Vision', 'Sustainability', 'Robotics'],
      badge: 'AgTech Robotics Lead',
    },
    {
      role: 'Virtual Robot Training Lead',
      company: 'SimVerse Robotics',
      headline: 'Creating lifelike 3D practice worlds where robots learn safely before going live.',
      bio: 'Building realistic virtual playgrounds so engineers can test new robot ideas safely and quickly.',
      skills: ['3D Worlds', 'Virtual Testing', 'Physics', 'AI Training', 'Design'],
      badge: 'Sim2Real Architect',
    },
    {
      role: 'Four-Legged Inspection Lead',
      company: 'TrailBot Industrial',
      headline: 'Designing sturdy four-legged robots that climb stairs to inspect bridges safely.',
      bio: 'Sending nimble walking robots into stormy offshore stations so human crews stay out of harm’s way.',
      skills: ['Walking Robots', 'Bridge Safety', 'Thermal Cameras', 'Field Tech', 'Robotics'],
      badge: 'Field Autonomy Lead',
    },
    {
      role: 'All-Weather Robot Vision Lead',
      company: 'Percepta Drive Systems',
      headline: 'Helping self-driving vehicles see clearly through heavy snow, dust, and fog.',
      bio: 'Blending radar and light sensors so autonomous vehicles stay aware even in tough weather.',
      skills: ['Smart Sensors', 'All-Weather Tech', 'Safety', '3D Vision', 'Mobility'],
      badge: 'Perception Fellow',
    },
    {
      role: 'Human-Robot Safety Lead',
      company: 'SafeCollab Automation',
      headline: 'Making sure factory and studio robots pause gently whenever people step close.',
      bio: 'Designing soft safety skins and spacing rules so people and robots work smoothly side by side.',
      skills: ['Robot Safety', 'Human-Centered', 'Sensors', 'Teamwork', 'Standards'],
      badge: 'Safety Fellow',
    },
    {
      role: 'Open Robotics Community Lead',
      company: 'OpenRobotic Core',
      headline: 'Building free, shared robotics software used by students and makers worldwide.',
      bio: 'Maintaining open-source building blocks that make it easier for anyone to bring a robot to life.',
      skills: ['Open Source', 'Community', 'Robotics Tools', 'Teaching', 'Coding'],
      badge: 'ROS 2 Core Steward',
    },
  ],
  physics: [
    {
      role: 'Quantum Materials Scientist',
      company: 'Alpine CryoQuantum Institute',
      headline: 'Studying super-cold crystals to build steadier, longer-lasting quantum memory.',
      bio: 'Exploring how tiny particles behave near absolute zero to unlock reliable future computers.',
      skills: ['Quantum Science', 'Super-Cold Lab', 'Materials', 'Physics', 'Research'],
      badge: 'Quantum Matter Fellow',
    },
    {
      role: 'Quantum Reliability Researcher',
      company: 'LatticeCode Research',
      headline: 'Finding clever ways to protect fragile quantum computers from everyday noise.',
      bio: 'Designing smart error-checking recipes so quantum calculations stay accurate from start to finish.',
      skills: ['Quantum Tech', 'Error Fixing', 'Math', 'Hardware', 'Research'],
      badge: 'QEC Laureate',
    },
    {
      role: 'Laser-Trapped Atom Lead',
      company: 'OpticalTweezer Labs',
      headline: 'Using gentle laser beams to hold and arrange single atoms like tiny building blocks.',
      bio: 'Operating precision optical setups that move hundreds of atoms cleanly for quantum research.',
      skills: ['Laser Optics', 'Atomic Physics', 'Quantum Tech', 'Lab Craft', 'Research'],
      badge: 'Atomic Physics Lead',
    },
    {
      role: 'Clean Fusion Energy Scientist',
      company: 'StellarCore Fusion',
      headline: 'Shaping powerful magnets to bring clean, star-like fusion energy to Earth.',
      bio: 'Designing twisted 3D magnets that hold glowing plasma steadily for carbon-free electricity.',
      skills: ['Fusion Energy', 'Clean Power', 'Magnets', 'Physics', 'Climate'],
      badge: 'Fusion Fellow',
    },
    {
      role: 'Computational Physics Lead',
      company: 'EntangleSim Collective',
      headline: 'Simulating how electrons dance inside new superconductors and batteries.',
      bio: 'Using fast computer models to discover materials that carry electricity with zero energy loss.',
      skills: ['Simulations', 'Superconductors', 'Math Models', 'Computing', 'Science'],
      badge: 'Many-Body Theorist',
    },
    {
      role: 'Ultra-Cold Lab Engineer',
      company: 'SubKelvin Engineering',
      headline: 'Building whisper-quiet super-cold fridges that shield delicate quantum chips.',
      bio: 'Blocking stray heat and vibrations so quantum hardware stays stable far longer.',
      skills: ['Ultra-Cold Tech', 'Hardware', 'Shielding', 'Engineering', 'Precision'],
      badge: 'Cryogenics Architect',
    },
    {
      role: 'Space & Gravity Theorist',
      company: 'Perimeter Horizon Fellow',
      headline: 'Exploring how black holes, gravity, and the fabric of space fit together.',
      bio: 'Investigating big questions about how information and spacetime work at the edge of black holes.',
      skills: ['Black Holes', 'Gravity', 'Big Questions', 'Math', 'Teaching'],
      badge: 'Theoretical Fellow',
    },
    {
      role: 'Light-Based Quantum Designer',
      company: 'SqueezedLight Systems',
      headline: 'Building room-temperature quantum chips powered by single particles of light.',
      bio: 'Using tiny glass circuits so quantum processors do not need giant freezing chambers.',
      skills: ['Light Tech', 'Quantum Chips', 'Optics', 'Hardware', 'Innovation'],
      badge: 'Quantum Optics Lead',
    },
    {
      role: 'Particle Detector Physicist',
      company: 'Geneva Precision Detectors',
      headline: 'Designing ultra-fast cameras that snapshot tiny particle collisions in real time.',
      bio: 'Building precision silicon sensors that capture rare cosmic events millions of times a second.',
      skills: ['Particle Physics', 'Fast Sensors', 'Data Science', 'Hardware', 'Research'],
      badge: 'Collider Fellow',
    },
    {
      role: 'Green Chemistry Scientist',
      company: 'MolecuSpin Labs',
      headline: 'Modeling molecules to help make cleaner fertilizers and greener medicines.',
      bio: 'Using quantum simulations to discover natural catalysts that cut industrial energy use.',
      skills: ['Green Chemistry', 'Molecules', 'Clean Tech', 'Quantum Science', 'Sustainability'],
      badge: 'Quantum Chem Lead',
    },
    {
      role: 'Living Systems Physicist',
      company: 'ActiveMatter Dynamics Lab',
      headline: 'Studying how tiny biological motors and flocking groups move with such grace.',
      bio: 'Uncovering simple physics rules behind swimming cells, smart fabrics, and self-organizing swarms.',
      skills: ['Living Systems', 'Nature Physics', 'Materials', 'Math', 'Research'],
      badge: 'StatMech Fellow',
    },
    {
      role: 'Atomic Clock & Gravity Lead',
      company: 'ChronoLattice Standards',
      headline: 'Building ultra-accurate light clocks that can sense hidden underground water.',
      bio: 'Measuring tiny shifts in time and gravity to map Earth’s water tables and test relativity.',
      skills: ['Atomic Clocks', 'Precision Tech', 'Earth Science', 'Lasers', 'Optics'],
      badge: 'Metrology Laureate',
    },
    {
      role: 'Supercomputer Physics Lead',
      company: 'HadronCompute Lab',
      headline: 'Running massive simulations to understand the forces holding atoms together.',
      bio: 'Partnering with global supercomputing centers to check nature’s deepest rules with fresh precision.',
      skills: ['Supercomputing', 'Atomic Forces', 'Simulations', 'Physics', 'Science'],
      badge: 'Computational Fellow',
    },
    {
      role: 'Smart Wave Materials Lead',
      company: 'WaveBend Research',
      headline: 'Crafting patterned surfaces that guide light and sound around sharp corners.',
      bio: 'Building next-generation lenses and acoustic panels that bend waves in surprising ways.',
      skills: ['Smart Materials', 'Sound & Light', 'Optics', 'Nanotech', 'Design'],
      badge: 'Metamaterials Pioneer',
    },
    {
      role: 'Quantum Internet Engineer',
      company: 'IonLink Quantum',
      headline: 'Connecting distant labs over fiber cables for ultra-private communication.',
      bio: 'Using light signals to link separate quantum processors into a secure, unhackable network.',
      skills: ['Quantum Web', 'Fiber Optics', 'Privacy', 'Networking', 'Physics'],
      badge: 'Quantum Net Lead',
    },
    {
      role: 'Cosmic Ripple Observer',
      company: 'CosmicStrain Observatory',
      headline: 'Sharpening giant mirror detectors that listen to ripples from colliding stars.',
      bio: 'Reducing tiny vibrations and light noise so observatories can hear fainter cosmic events.',
      skills: ['Space Ripples', 'Precision Optics', 'Astrophysics', 'Sensors', 'Science'],
      badge: 'Interferometry Fellow',
    },
  ],
  gaming: [
    {
      role: 'Game Graphics & Lighting Lead',
      company: 'Obsidian Frame Studios',
      headline: 'Making open game worlds shine with lifelike sunlight and silky frame rates.',
      bio: 'Crafting realistic lighting and rich landscapes that run smoothly with zero stutter.',
      skills: ['Game Graphics', '3D Worlds', 'Lighting', 'Performance', 'Coding'],
      badge: 'Graphics Architect',
    },
    {
      role: 'Multiplayer Experience Lead',
      company: 'ZeroPing Interactive',
      headline: 'Keeping online matches fast, fair, and lag-free for players across continents.',
      bio: 'Building responsive multiplayer connections so every move feels instant and fair.',
      skills: ['Multiplayer', 'Online Play', 'Fast Sync', 'Fair Play', 'Game Tech'],
      badge: 'Netcode Grandmaster',
    },
    {
      role: 'World & Landscape Artist',
      company: 'TerraSynth Games',
      headline: 'Growing sprawling mountains, forests, and rivers for open-world adventures.',
      bio: 'Creating smart landscape tools that help game teams shape memorable, handcrafted places.',
      skills: ['World Design', '3D Art', 'Nature Scenes', 'Game Engines', 'Creative Tools'],
      badge: 'Worldgen Artisan',
    },
    {
      role: 'Game Character AI Designer',
      company: 'LivingLore Interactive',
      headline: 'Bringing in-game companions and creatures to life so worlds feel truly alive.',
      bio: 'Designing smart game characters that react naturally to every creative choice a player makes.',
      skills: ['Game AI', 'Character Design', 'Worldbuilding', 'Strategy', 'Coding'],
      badge: 'Game AI Lead',
    },
    {
      role: 'Esports Strategy Analyst',
      company: 'Vanguard Pro Analytics',
      headline: 'Breaking down pro match replays to uncover winning team habits and tactics.',
      bio: 'Helping competitive teams see clear patterns in timing, teamwork, and tournament strategy.',
      skills: ['Esports', 'Match Analysis', 'Team Strategy', 'Charts & Data', 'Coaching'],
      badge: 'Meta Strategist',
    },
    {
      role: 'VR & Interactive Worlds Lead',
      company: 'TactileRealm XR',
      headline: 'Making virtual reality feel natural, comfortable, and fun to touch and explore.',
      bio: 'Building smooth hand interactions and gentle touch feedback for standalone VR headsets.',
      skills: ['Virtual Reality', 'Touch Feedback', '3D Motion', 'Design', 'Gaming'],
      badge: 'XR Systems Lead',
    },
    {
      role: 'Indie Game Maker & Builder',
      company: 'Featherweight Games',
      headline: 'Crafting charming, fast-loading indie games you can play right in your browser.',
      bio: 'Sharing lightweight 2D and 3D creative games with instant playtests and zero installs.',
      skills: ['Indie Games', 'Browser Games', 'Game Design', 'Pixel & 3D', 'Open Source'],
      badge: 'ECS Maintainer',
    },
    {
      role: 'Character Movement Animator',
      company: 'KineticRig Interactive',
      headline: 'Making game heroes run, climb, and jump with natural weight and personality.',
      bio: 'Blending motion capture and smart animation tools so every character feels responsive.',
      skills: ['Animation', 'Character Motion', 'Game Feel', '3D Art', 'Storytelling'],
      badge: 'Animation Tech Lead',
    },
    {
      role: 'Interactive Game Audio Lead',
      company: 'PulseStage Audio',
      headline: 'Designing adaptive game soundtracks and echoing arenas that react to your play.',
      bio: 'Making footsteps, music, and room acoustics shift seamlessly as the story unfolds.',
      skills: ['Game Audio', 'Music', 'Sound Design', '3D Sound', 'Storytelling'],
      badge: 'Game Audio Lead',
    },
    {
      role: 'Gameplay & Combat Designer',
      company: 'IronParry Studios',
      headline: 'Polishing every jump, dodge, and parry so action games feel crisp and rewarding.',
      bio: 'Fine-tuning controls, camera shake, and timing until every moment feels effortless.',
      skills: ['Game Design', 'Controls', 'Prototyping', 'Playtesting', 'Balance'],
      badge: 'Gameplay Craft Lead',
    },
    {
      role: 'Fair Play & Safety Lead',
      company: 'FairPlay Mesh',
      headline: 'Keeping competitive online games welcoming, honest, and fun for everyone.',
      bio: 'Spotting unfair bots and exploits quietly behind the scenes without slowing down your game.',
      skills: ['Fair Play', 'Community Safety', 'Online Games', 'Analytics', 'Security'],
      badge: 'Integrity Architect',
    },
    {
      role: 'Interactive Physics Designer',
      company: 'VortexPhys Interactive',
      headline: 'Making water splashes, drifting smoke, and crumbling walls react smoothly in games.',
      bio: 'Bringing lively everyday physics to mid-range PCs and consoles at steady frame rates.',
      skills: ['Game Physics', 'Visual Effects', '3D Art', 'Performance', 'Coding'],
      badge: 'Physics Tech Lead',
    },
    {
      role: 'Interactive Story Designer',
      company: 'StoryGraph Games',
      headline: 'Writing branching game stories that remember your choices hours later.',
      bio: 'Building flexible dialogue systems so characters remember friendships, promises, and twists.',
      skills: ['Storytelling', 'Writing', 'Game Design', 'Worldbuilding', 'Dialogue'],
      badge: 'Narrative Architect',
    },
    {
      role: 'Painterly Game Art Lead',
      company: 'ChromaBrush Interactive',
      headline: 'Giving 3D games the warm, handmade charm of watercolor and oil paintings.',
      bio: 'Mixing handcrafted brushwork styles with shifting sunrise and sunset lighting.',
      skills: ['Game Art', 'Illustration', 'Color & Light', '3D Design', 'Style'],
      badge: 'Shader Artisan',
    },
    {
      role: 'Handheld Gaming Optimizer',
      company: 'PortableFrame Labs',
      headline: 'Helping big games run smoothly with long battery life on portable handhelds.',
      bio: 'Tuning graphics and clear on-screen text so gaming on the go feels effortless.',
      skills: ['Handheld Gaming', 'Battery Life', 'Smooth Play', 'UI Design', 'Testing'],
      badge: 'Perf Specialist',
    },
    {
      role: 'Community Modding Lead',
      company: 'SandboxCore Interactive',
      headline: 'Giving players easy, safe tools to create and share their own game levels.',
      bio: 'Helping creative player communities build new modes and adventures together.',
      skills: ['Modding', 'Creator Tools', 'Community', 'Game Design', 'Sharing'],
      badge: 'Modding Architect',
    },
  ],
  travel: [
    {
      role: 'Mountain Trail Mapmaker',
      company: 'AlpineTopo Expedition Guild',
      headline: 'Drawing clear, reliable backcountry trail maps for alpine hikers around the world.',
      bio: 'Sharing open mountain route guides across the Dolomites, Rockies, and Peruvian Andes.',
      skills: ['Trail Maps', 'Mountain Hiking', 'Navigation', 'Outdoors', 'Alps'],
      badge: 'Alpine Cartographer',
    },
    {
      role: 'Lightweight Hiking Gear Designer',
      company: 'Dyneema Trail Lab',
      headline: 'Designing featherlight tents and warm sleep gear for long-distance hikers.',
      bio: 'Testing durable, weather-ready ultralight packs across thousands of miles of mountain trails.',
      skills: ['Hiking Gear', 'Ultralight', 'Product Design', 'Long Trails', 'Testing'],
      badge: 'Ultralight Pioneer',
    },
    {
      role: 'Winter Mountain Safety Forecaster',
      company: 'Nordic Snow Safety Institute',
      headline: 'Helping backcountry skiers read snow conditions and choose safer winter lines.',
      bio: 'Turning snowpack checks and weather reports into clear, easy-to-use mountain safety guides.',
      skills: ['Snow Safety', 'Backcountry Skiing', 'Weather', 'First Aid', 'Mountains'],
      badge: 'Snowpack Fellow',
    },
    {
      role: 'Wilderness Photographer',
      company: 'Horizon Field Collective',
      headline: 'Photographing quiet mountain sunrises and remote wildlife across the globe.',
      bio: 'Sharing conservation stories from Patagonia, Norway, and high-altitude trails.',
      skills: ['Nature Photo', 'Travel Stories', 'Expeditions', 'Cameras', 'Conservation'],
      badge: 'Field Photographer',
    },
    {
      role: 'Mountain Trail Runner',
      company: 'RidgeLine Endurance',
      headline: 'Planning scenic multi-day mountain runs with simple gear and smart pacing.',
      bio: 'Linking iconic ridge trails in Europe and the Pacific Northwest with friendly community groups.',
      skills: ['Trail Running', 'Mountain Trips', 'Nutrition', 'Navigation', 'Fitness'],
      badge: 'Ridge Endurance Lead',
    },
    {
      role: 'Long-Distance Bike Explorer',
      company: 'GravelAtlas Collective',
      headline: 'Scouting scenic backroad cycling routes with reliable water and cozy town stops.',
      bio: 'Mapping self-guided multi-week bike adventures through South America and Central Asia.',
      skills: ['Bikepacking', 'Route Scouting', 'Bike Repair', 'Camping', 'Adventure'],
      badge: 'Overland Scout',
    },
    {
      role: 'Outdoor First-Aid & Rescue Lead',
      company: 'SummitMed Search & Rescue',
      headline: 'Teaching hikers and trip leaders practical outdoor first aid and mountain safety.',
      bio: 'Training outdoor groups to stay calm, prepared, and safe in remote places.',
      skills: ['Outdoor Safety', 'First Aid', 'Mountain Rescue', 'Trip Planning', 'Teaching'],
      badge: 'Mountain Med Lead',
    },
    {
      role: 'Wilderness Trail Steward',
      company: 'Alpine Watershed Trust',
      headline: 'Protecting fragile mountain meadows and building durable, nature-friendly trails.',
      bio: 'Partnering with local hikers to care for wildflowers, streams, and wildlife habitats.',
      skills: ['Nature Care', 'Leave No Trace', 'Trail Care', 'Ecology', 'Volunteering'],
      badge: 'Stewardship Fellow',
    },
    {
      role: 'Coastal Kayak Expedition Guide',
      company: 'TideLine Nordic Expeditions',
      headline: 'Guiding peaceful multi-day sea kayak trips through island fjords and quiet coves.',
      bio: 'Leading coastal paddles in Norway, Canada, and Chile with an eye on tides and wildlife.',
      skills: ['Sea Kayaking', 'Coastal Trips', 'Tides & Weather', 'Camping', 'Exploration'],
      badge: 'Coastal Explorer',
    },
    {
      role: 'Canyon & River Adventure Guide',
      company: 'RedRock Wilderness Lab',
      headline: 'Combining desert canyon hikes with lightweight river floats through red-rock valleys.',
      bio: 'Exploring hidden desert springs and winding canyon rivers safely with small groups.',
      skills: ['River Trips', 'Canyon Hiking', 'Water Safety', 'Desert Travel', 'Adventure'],
      badge: 'Canyon Navigator',
    },
    {
      role: 'Mountain Weather Watcher',
      company: 'RidgeCast Weather',
      headline: 'Turning complex mountain forecasts into clear, plain-language summit weather windows.',
      bio: 'Helping hikers and climbers pick sunny, calm days and avoid sudden ridge storms.',
      skills: ['Weather', 'Cloud Reading', 'Mountains', 'Safety', 'Forecasting'],
      badge: 'Weather Strategist',
    },
    {
      role: 'Off-Grid Travel Tech Builder',
      company: 'NomadGrid Field Tech',
      headline: 'Building pocket solar chargers and simple location beacons for remote adventures.',
      bio: 'Keeping hikers and field teams connected safely when cell towers are miles away.',
      skills: ['Solar Gear', 'Off-Grid Tech', 'Safety Tools', 'Camping', 'Hardware'],
      badge: 'Field Comms Lead',
    },
    {
      role: 'Historic Trails & Culture Guide',
      company: 'Caravan Routes Archive',
      headline: 'Connecting curious travelers with historic mountain paths and family-run homestays.',
      bio: 'Documenting centuries-old village trails and supporting community guesthouses along the way.',
      skills: ['Cultural Travel', 'History', 'Local Stays', 'Languages', 'Writing'],
      badge: 'Heritage Explorer',
    },
    {
      role: 'Campfire & Trail Meal Creator',
      company: 'TrailTable Provisions',
      headline: 'Creating delicious, lightweight homemade trail meals that fuel big days outside.',
      bio: 'Sharing easy dehydrated recipes so campers eat well in the backcountry with zero waste.',
      skills: ['Camp Cooking', 'Trail Food', 'Nutrition', 'Recipes', 'Zero Waste'],
      badge: 'Expedition Chef',
    },
    {
      role: 'Volcano & Highlands Trek Guide',
      company: 'Caldera Expeditions',
      headline: 'Leading curious travelers across volcanic highlands, hot springs, and mossy valleys.',
      bio: 'Sharing approachable geology stories while exploring Iceland and dramatic rift landscapes.',
      skills: ['Volcano Treks', 'Geology', 'Hiking', 'Safety', 'Nature'],
      badge: 'Geotrek Lead',
    },
    {
      role: 'Stargazing & Northern Lights Scout',
      company: 'Borealis Trail Network',
      headline: 'Finding crystal-clear dark-sky campsites timed for meteor showers and auroras.',
      bio: 'Curating unforgettable night-sky trips under the Northern Lights and Milky Way.',
      skills: ['Stargazing', 'Northern Lights', 'Night Hiking', 'Photography', 'Camping'],
      badge: 'Dark-Sky Scout',
    },
  ],
  music: [
    {
      role: 'Music Plugin & Sound Builder',
      company: 'ResonanceDSP Labs',
      headline: 'Recreating the warm glow of classic studio gear as easy-to-use music plugins.',
      bio: 'Building vintage-inspired filters, tape echoes, and studio effects that run smoothly on any laptop.',
      skills: ['Audio Plugins', 'Sound Design', 'Vintage Sound', 'Music Tech', 'Coding'],
      badge: 'DSP Architect',
    },
    {
      role: 'Hardware Synth Designer',
      company: 'PatchMatrix Instruments',
      headline: 'Crafting hands-on analog synthesizers and playful rhythm boxes for musicians.',
      bio: 'Designing tactile tabletop instruments that spark happy accidents during live jams.',
      skills: ['Synthesizers', 'Music Gear', 'Hardware', 'Live Jams', 'Design'],
      badge: 'Modular Craftsman',
    },
    {
      role: 'Immersive Sound & Mastering Lead',
      company: 'Aether Mastering Studio',
      headline: 'Polishing songs so they sound rich, clear, and three-dimensional on any headphones.',
      bio: 'Helping independent musicians give their recordings studio depth and warm clarity.',
      skills: ['Mastering', '3D Audio', 'Mixing', 'Headphones', 'Acoustics'],
      badge: 'Mastering Laureate',
    },
    {
      role: 'Film & Orchestra Composer',
      company: 'Cadenza Scoring House',
      headline: 'Writing heartfelt film scores that blend live strings, piano, and warm synths.',
      bio: 'Composing emotional soundtracks for indie movies, documentaries, and live concerts.',
      skills: ['Film Music', 'Piano & Strings', 'Composing', 'Storytelling', 'Arranging'],
      badge: 'Composer Fellow',
    },
    {
      role: 'Live Creative Music Coder',
      company: 'TidalWave LiveCode',
      headline: 'Performing live electronic sets by sculpting beats and melodies with creative code.',
      bio: 'Mixing playful visuals and evolving rhythms for community concerts and workshops.',
      skills: ['Live Music', 'Creative Coding', 'Beats', 'Visuals', 'Sound Art'],
      badge: 'LiveCode Artist',
    },
    {
      role: 'Nature & Everyday Sound Collector',
      company: 'SonicAtlas Archive',
      headline: 'Recording rainstorms, forest winds, and rare instruments for musicians and filmmakers.',
      bio: 'Building clean, inspiring sound libraries captured from real places around the world.',
      skills: ['Field Recording', 'Nature Sounds', 'Sound Design', 'Film Audio', 'Travel'],
      badge: 'Sonic Archivist',
    },
    {
      role: 'Home Studio Acoustics Guide',
      company: 'NullMode Acoustics',
      headline: 'Helping musicians tune bedrooms and studios so mixes sound honest and balanced.',
      bio: 'Designing simple acoustic panels and speaker setups that make every room sound great.',
      skills: ['Room Sound', 'Home Studios', 'Speakers', 'DIY Design', 'Mixing'],
      badge: 'Acoustics Fellow',
    },
    {
      role: 'Live Electronic Producer',
      company: 'KlangWerk Berlin',
      headline: 'Performing warm, groove-driven live electronic sets with tabletop synths and drums.',
      bio: 'Crafting deep dance-floor melodies and sharing live hardware setup tips with other artists.',
      skills: ['Electronic Music', 'Live Sets', 'Grooves', 'Mixing', 'Synths'],
      badge: 'Live Producer',
    },
    {
      role: 'Smart Instrument Sound Researcher',
      company: 'HarmonicTensor Labs',
      headline: 'Building expressive digital guitar amps and instruments that feel genuinely alive.',
      bio: 'Using gentle AI audio tools so musicians get warm, realistic tone with zero delay.',
      skills: ['Music AI', 'Guitar Tone', 'Sound Design', 'Audio Tech', 'Instruments'],
      badge: 'Neural Audio Lead',
    },
    {
      role: 'Vintage Studio Gear Craftsman',
      company: 'ValveCraft Audio',
      headline: 'Restoring classic studio microphones and hand-building warm tube preamps.',
      bio: 'Keeping beloved analog recording gear alive for vocalists and acoustic bands.',
      skills: ['Microphones', 'Vintage Gear', 'Electronics', 'Craftsmanship', 'Recording'],
      badge: 'Hardware Artisan',
    },
    {
      role: 'Jazz & Groove Drummer',
      company: 'Syncopate Collective',
      headline: 'Recording lively acoustic drum grooves and playful rhythms for modern producers.',
      bio: 'Blending live jazz drumming with electronic textures for collaborative albums.',
      skills: ['Drums', 'Jazz & Groove', 'Recording', 'Rhythm', 'Collaboration'],
      badge: 'Rhythm Architect',
    },
    {
      role: 'Ambient Tape & Soundscape Artist',
      company: 'ReelDrift Editions',
      headline: 'Weaving calm, meditative soundscapes from real reel-to-reel tape loops.',
      bio: 'Creating soothing ambient albums and gallery listening spaces from warm analog tape.',
      skills: ['Ambient Music', 'Tape Loops', 'Soundscapes', 'Art Spaces', 'Relaxation'],
      badge: 'Soundscape Artist',
    },
    {
      role: 'Vocal Producer & Arranger',
      company: 'VelvetTrack Studios',
      headline: 'Helping singers feel relaxed in the booth and layering lush vocal harmonies.',
      bio: 'Guiding indie and pop artists to capture intimate, heartfelt vocal takes.',
      skills: ['Vocals', 'Harmonies', 'Songwriting', 'Mixing', 'Coaching'],
      badge: 'Vocal Producer',
    },
    {
      role: 'Rhythm & Bass Sound Designer',
      company: 'TransientLab UK',
      headline: 'Chopping energetic drum breaks and sculpting punchy basslines for club tracks.',
      bio: 'Exploring fresh UK electronic grooves and sharing beat-making tricks with the community.',
      skills: ['Beat Making', 'Bass Design', 'Electronic', 'Sound Design', 'Production'],
      badge: 'Bass Architect',
    },
    {
      role: 'Museum & Gallery Sound Designer',
      company: 'Resonant Spaces Studio',
      headline: 'Designing surrounding multi-speaker soundscapes for art museums and pavilions.',
      bio: 'Turning quiet architectural spaces into immersive listening journeys.',
      skills: ['Spatial Sound', 'Exhibitions', 'Architecture', 'Sound Art', 'Music'],
      badge: 'Spatial Composer',
    },
    {
      role: 'Vinyl Record Mastering Engineer',
      company: 'GroovePrecision Mastering',
      headline: 'Preparing albums for warm, crisp vinyl pressings that collectors treasure.',
      bio: 'Balancing deep bass and natural dynamics so records sound wonderful on any turntable.',
      skills: ['Vinyl Records', 'Mastering', 'Analog Audio', 'Music', 'Craft'],
      badge: 'Vinyl Master',
    },
  ],
  art: [
    {
      role: '3D Sculptor & Visual Artist',
      company: 'PrismForm Studio',
      headline: 'Creating dreamlike glass sculptures and serene architectural spaces in 3D.',
      bio: 'Blending clean geometry, soft light, and rich textures to imagine calm surreal worlds.',
      skills: ['3D Art', 'Lighting', 'Architecture', 'Visual Design', 'Blender'],
      badge: '3D Visual Laureate',
    },
    {
      role: 'Interactive Web Art Maker',
      company: 'ShaderCanvas Collective',
      headline: 'Building playful, flowing interactive artwork that comes alive in your browser.',
      bio: 'Turning swirling colors, fluid motion, and math into accessible digital art pieces.',
      skills: ['Interactive Art', 'Creative Coding', 'Color & Motion', 'Web Art', 'Design'],
      badge: 'Creative Tech Lead',
    },
    {
      role: 'World & Concept Illustrator',
      company: 'Mythos Visual Lab',
      headline: 'Painting lush, sunlit future cities and cozy worlds for books and animated films.',
      bio: 'Helping storytellers picture their worlds through expressive color and atmospheric scenes.',
      skills: ['Illustration', 'Concept Art', 'Story Worlds', 'Color', 'Drawing'],
      badge: 'Visual Director',
    },
    {
      role: 'Typeface & Poster Designer',
      company: 'GlyphMotion Foundry',
      headline: 'Drawing expressive modern fonts and playful moving posters for art festivals.',
      bio: 'Crafting clean letterforms and lively editorial layouts that feel timeless and readable.',
      skills: ['Typography', 'Font Design', 'Posters', 'Editorial', 'Motion'],
      badge: 'Type Fellow',
    },
    {
      role: 'Digital Fabric & Nature Artist',
      company: 'KineticMesh VFX',
      headline: 'Animating flowing silk, blooming petals, and drifting light for visual stories.',
      bio: 'Creating tactile, nature-inspired animations that feel gentle and lifelike.',
      skills: ['3D Animation', 'Digital Fashion', 'Nature Art', 'Motion', 'Visual FX'],
      badge: 'FX Simulation Artist',
    },
    {
      role: 'Product & Interface Designer',
      company: 'Aura Interaction Studio',
      headline: 'Designing calm, joyful apps where every tap and animation feels effortless.',
      bio: 'Blending crisp typography with gentle motion to make creative tools welcoming to everyone.',
      skills: ['App Design', 'UI & UX', 'Prototyping', 'Design Systems', 'Motion'],
      badge: 'Interaction Fellow',
    },
    {
      role: 'Digital Character Sculptor',
      company: 'FormaSculpt Collective',
      headline: 'Sculpting expressive storybook characters and collectible miniatures in 3D.',
      bio: 'Bringing whimsical creatures and lifelike portraits from rough sketch to finished render.',
      skills: ['Character Art', '3D Sculpting', 'Storytelling', 'Textures', 'Design'],
      badge: 'Lead Sculptor',
    },
    {
      role: 'Ink & Drawing-Machine Artist',
      company: 'VectorInk Atelier',
      headline: 'Turning flowing geometric patterns into real fountain-pen drawings on fine paper.',
      bio: 'Bridging digital design and tactile printmaking with archival inks and cotton paper.',
      skills: ['Printmaking', 'Ink Drawing', 'Generative Art', 'Paper Craft', 'Patterns'],
      badge: 'Plotter Artisan',
    },
    {
      role: 'Brand & Motion Designer',
      company: 'FrameCraft Motion',
      headline: 'Bringing icons, logos, and app illustrations to life with smooth, playful motion.',
      bio: 'Designing lightweight animations that make everyday products feel friendly and clear.',
      skills: ['Motion Design', 'Illustration', 'Branding', 'Icons', 'Animation'],
      badge: 'Motion Director',
    },
    {
      role: 'Architectural Light Artist',
      company: 'NordicLumens Viz',
      headline: 'Visualizing sunlit wood-and-stone homes before the first brick is laid.',
      bio: 'Capturing how morning and evening light transforms peaceful minimalist interiors.',
      skills: ['Interior Design', 'Architecture', 'Lighting', '3D Visuals', 'Photography'],
      badge: 'ArchViz Fellow',
    },
    {
      role: 'Pixel Art & Cozy Scene Illustrator',
      company: 'SpriteForge Atelier',
      headline: 'Hand-crafting cozy pixel-art towns and lively frame-by-frame character loops.',
      bio: 'Building nostalgic miniature worlds with warm color palettes and charming little details.',
      skills: ['Pixel Art', 'Animation', 'Color Palettes', 'Illustration', 'Games'],
      badge: 'Pixel Artisan',
    },
    {
      role: 'Print & Zine Illustrator',
      company: 'RisoPulse Press',
      headline: 'Mixing tactile paper collage, bold soy-ink prints, and independent art books.',
      bio: 'Celebrating handmade texture and vibrant color layers in small-batch editorial zines.',
      skills: ['Print Design', 'Illustration', 'Zines', 'Collage', 'Books'],
      badge: 'Print Illustrator',
    },
    {
      role: 'Live Stage & Light Designer',
      company: 'LuminaStage Studio',
      headline: 'Turning concert stages and historic buildings into glowing light sculptures.',
      bio: 'Creating joyful, music-reactive projections for festivals and public art nights.',
      skills: ['Light Art', 'Live Visuals', 'Stage Design', 'Festivals', 'Creative Tech'],
      badge: 'Light Sculptor',
    },
    {
      role: 'Surface & Texture Artist',
      company: 'TexelCraft Materials',
      headline: 'Scanning real stone, linen, and weathered wood to create lifelike digital textures.',
      bio: 'Building warm, tactile material libraries for 3D artists and game creators.',
      skills: ['Textures', '3D Materials', 'Photography', 'Craft', 'Design'],
      badge: 'Material Artist',
    },
    {
      role: 'Virtual Film Set Designer',
      company: 'HorizonStage Virtual',
      headline: 'Designing glowing real-time skies and scenic backdrops for independent filmmakers.',
      bio: 'Building interactive 3D worlds that film crews can shoot right in front of on set.',
      skills: ['Virtual Sets', 'Lighting', 'Filmmaking', '3D Worlds', 'Directing'],
      badge: 'Virtual Prod Lead',
    },
    {
      role: 'Visual Storytelling & Data Artist',
      company: 'FormData Studio',
      headline: 'Turning ocean currents, bird migrations, and city life into clear visual stories.',
      bio: 'Making complex climate and community information easy and inspiring to explore.',
      skills: ['Visual Stories', 'Maps & Charts', 'Info Design', 'Art', 'Climate'],
      badge: 'Data Artist',
    },
  ],
  startups: [
    {
      role: 'Tech Startup Co-Founder',
      company: 'LatticeFlow AI',
      headline: 'Helping small teams turn weekend prototypes into tools loved by thousands.',
      bio: 'Grew a simple productivity app from a hackathon demo into a thriving daily community.',
      skills: ['Startups', 'Product Ideas', 'Team Building', 'Prototyping', 'Strategy'],
      badge: 'Founder Fellow',
    },
    {
      role: 'Early-Stage Startup Mentor',
      company: 'Catalyst Frontier Capital',
      headline: 'Backing thoughtful builders solving everyday real-world challenges from day one.',
      bio: 'Former founder helping early teams refine their product story and find their first fans.',
      skills: ['Mentoring', 'Startup Advice', 'Strategy', 'Fundraising', 'Community'],
      badge: 'Venture Partner',
    },
    {
      role: 'Product & Design Co-Founder',
      company: 'CraftLine Software',
      headline: 'Obsessing over fast, clutter-free apps that feel simple from the very first tap.',
      bio: 'Listening closely to everyday users to build calm, thoughtful software people enjoy using.',
      skills: ['Product Design', 'User Research', 'Simplicity', 'Onboarding', 'Growth'],
      badge: 'Product Architect',
    },
    {
      role: 'Founding Engineering Lead',
      company: 'RelayStack Cloud',
      headline: 'Keeping fast-growing apps speedy and reliable with a small, focused team.',
      bio: 'Helping lean startups launch dependable products without overcomplicating their setup.',
      skills: ['Building Apps', 'Reliability', 'Hiring', 'Teamwork', 'Cloud Tools'],
      badge: 'Founding CTO',
    },
    {
      role: 'Community & Growth Lead',
      company: 'LaunchMesh Labs',
      headline: 'Growing products naturally through helpful guides and passionate user communities.',
      bio: 'Turning clear tutorials and genuine customer care into steady word-of-mouth growth.',
      skills: ['Community', 'Writing Guides', 'Open Source', 'Pricing', 'Growth'],
      badge: 'Growth Strategist',
    },
    {
      role: 'Smart Gadget Founder',
      company: 'PocketSense Devices',
      headline: 'Taking everyday smart gadgets from hand-built sketches to store shelves.',
      bio: 'Guiding small hardware teams through design, factory testing, and joyful unboxing.',
      skills: ['Hardware', 'Product Design', 'Manufacturing', 'Gadgets', 'Operations'],
      badge: 'Hardware Founder',
    },
    {
      role: 'Rapid Prototyper & Builder',
      company: 'SprintZero Foundry',
      headline: 'Turning rough ideas into clickable weekend demos so teams can test them fast.',
      bio: 'Love helping creators test bold ideas with real people in days instead of months.',
      skills: ['Quick Demos', 'Hackathons', 'App Ideas', 'Storytelling', 'UX'],
      badge: 'Hackathon Champion',
    },
    {
      role: 'Trust & Privacy Startup Founder',
      company: 'TrustGate Compliance',
      headline: 'Making security checkups simple and stress-free for small software teams.',
      bio: 'Helping young companies build trustworthy habits and win big customers faster.',
      skills: ['Trust & Safety', 'Small Business', 'Security', 'Customer Care', 'Privacy'],
      badge: 'Enterprise Founder',
    },
    {
      role: 'Global Payments Founder',
      company: 'ClearLedger Systems',
      headline: 'Making international invoices and team payouts instant, clear, and fair.',
      bio: 'Removing currency headaches for remote teams and independent creators worldwide.',
      skills: ['Payments', 'Remote Work', 'Finance', 'Simple Tools', 'Operations'],
      badge: 'Fintech Founder',
    },
    {
      role: 'Health & Science Co-Founder',
      company: 'HelixCraft Therapeutics',
      headline: 'Helping bright lab discoveries grow into practical everyday health solutions.',
      bio: 'Bridging university researchers, lab teams, and partners to bring new ideas to life.',
      skills: ['Health Innovation', 'Science', 'Partnerships', 'Leadership', 'Strategy'],
      badge: 'Bio-Founder',
    },
    {
      role: 'Independent App Creator',
      company: 'QuietProfit Studio',
      headline: 'Building calm, useful small-team apps that stay independent and sustainable.',
      bio: 'Running a cozy two-person studio crafting simple tools used by creators every day.',
      skills: ['Indie Business', 'Customer Care', 'Writing', 'App Building', 'Balance'],
      badge: 'Indie Founder',
    },
    {
      role: 'Voice Tools Co-Founder',
      company: 'DispatchVox AI',
      headline: 'Creating helpful hands-free voice tools for busy delivery and field teams.',
      bio: 'Saving drivers and dispatchers hours of phone tag with clear, natural voice updates.',
      skills: ['Voice Tools', 'Logistics', 'Operations', 'Customer Care', 'Startups'],
      badge: 'Vertical AI Lead',
    },
    {
      role: 'Startup Advisor & Mentor',
      company: 'FoundersCounsel Guild',
      headline: 'Helping first-time founders set up fair, transparent teams without legal jargon.',
      bio: 'Making company setup, open-source sharing, and early partnerships clear and friendly.',
      skills: ['Founder Advice', 'Fair Teams', 'Open Source', 'Mentoring', 'Strategy'],
      badge: 'Founder Advisor',
    },
    {
      role: 'Startup Accelerator Director',
      company: 'Orbit Foundry Accelerator',
      headline: 'Coaching new founders on clear storytelling, pitching, and finding great teammates.',
      bio: 'Guided over 140 early teams from first idea to confident product launches.',
      skills: ['Pitching', 'Storytelling', 'Coaching', 'Networking', 'Startups'],
      badge: 'Accelerator Lead',
    },
    {
      role: 'Community Marketplace Builder',
      company: 'GuildMarket Labs',
      headline: 'Connecting talented freelancers and teams through warm, high-trust communities.',
      bio: 'Designing fair matching experiences where people find collaborators they genuinely love.',
      skills: ['Communities', 'Matching', 'Product Design', 'Trust', 'Growth'],
      badge: 'Marketplace Architect',
    },
    {
      role: 'Early Customer Strategist',
      company: 'SignalClose Advisory',
      headline: 'Helping builders talk with their first ten users and shape products people keep.',
      bio: 'Teaching practical, human-friendly ways to test pricing and turn pilots into happy fans.',
      skills: ['Customer Chats', 'Product Fit', 'Pricing', 'Listening', 'Strategy'],
      badge: 'GTM Fellow',
    },
  ],
  greentech: [
    {
      role: 'Next-Gen Battery Scientist',
      company: 'NordCell Energy Labs',
      headline: 'Creating safer, longer-lasting batteries for electric travel and clean home power.',
      bio: 'Developing lighter solid batteries that charge faster and store more renewable energy.',
      skills: ['Clean Batteries', 'Energy Storage', 'Electric Travel', 'Materials', 'Climate'],
      badge: 'Battery Pioneer',
    },
    {
      role: 'Neighborhood Solar Grid Lead',
      company: 'GridPulse Renewables',
      headline: 'Linking home solar panels and batteries so neighborhoods share clean backup power.',
      bio: 'Helping thousands of households lower bills and keep the lights on during heat waves.',
      skills: ['Solar Power', 'Home Batteries', 'Clean Energy', 'Communities', 'Smart Grid'],
      badge: 'Grid Architect',
    },
    {
      role: 'Clean Air & Carbon Removal Lead',
      company: 'AtmosCycle Carbon',
      headline: 'Building modular air-capture units that lock carbon safely into stone using spare heat.',
      bio: 'Finding simpler, lower-energy ways to pull excess carbon back out of the sky.',
      skills: ['Clean Air', 'Carbon Removal', 'Green Tech', 'Engineering', 'Climate'],
      badge: 'Carbon Tech Lead',
    },
    {
      role: 'Earth-Heat Clean Energy Lead',
      company: 'TerraHeat Basalt',
      headline: 'Tapping steady natural warmth deep underground for round-the-clock clean electricity.',
      bio: 'Unlocking reliable carbon-free geothermal energy that works even when the sun is down.',
      skills: ['Geothermal', 'Clean Energy', 'Earth Science', 'Sustainability', 'Engineering'],
      badge: 'Geothermal Fellow',
    },
    {
      role: 'Forest & Wildlife Earth Watcher',
      company: 'CanopyWatch Earth',
      headline: 'Using satellite maps and forest microphones to verify thriving reforestation projects.',
      bio: 'Giving communities clear, honest proof that planted trees and coastlines are flourishing.',
      skills: ['Forests', 'Wildlife', 'Earth Maps', 'Conservation', 'Nature'],
      badge: 'Earth Science Lead',
    },
    {
      role: 'Clean Steel & Hydrogen Lead',
      company: 'HydroSplit Industrial',
      headline: 'Making clean hydrogen affordable so factories can produce greener steel and goods.',
      bio: 'Using common everyday metals instead of rare ones to lower clean-fuel costs.',
      skills: ['Clean Fuel', 'Green Industry', 'Chemistry', 'Sustainability', 'Innovation'],
      badge: 'Hydrogen Fellow',
    },
    {
      role: 'Solar Farming Designer',
      company: 'SunHarvest Farms',
      headline: 'Shading crops with raised solar panels to save farm water and power rural towns.',
      bio: 'Helping farmers grow healthier harvests while earning steady income from sunshine.',
      skills: ['Solar Farms', 'Water Saving', 'Agriculture', 'Clean Energy', 'Design'],
      badge: 'Agrivoltaics Lead',
    },
    {
      role: 'Green Building Materials Lead',
      company: 'LithoGreen Structures',
      headline: 'Crafting low-carbon concrete and warm timber structures for greener cities.',
      bio: 'Cutting building emissions dramatically across neighborhood homes, schools, and bridges.',
      skills: ['Green Buildings', 'Timber', 'Eco Materials', 'Architecture', 'Sustainability'],
      badge: 'Materials Fellow',
    },
    {
      role: 'Ocean Kelp & Reef Scientist',
      company: 'BlueCurrent Climate',
      headline: 'Growing coastal kelp farms that clean seawater and make compostable packaging.',
      bio: 'Working with coastal towns to restore marine life while replacing single-use plastics.',
      skills: ['Oceans', 'Kelp Farming', 'Eco Packaging', 'Marine Life', 'Climate'],
      badge: 'Ocean Climate Lead',
    },
    {
      role: 'Disaster Relief Solar Lead',
      company: 'BeaconSolar Relief',
      headline: 'Delivering portable solar power and clean drinking water kits after severe storms.',
      bio: 'Setting up dependable micro-stations for coastal clinics within two days of emergencies.',
      skills: ['Clean Water', 'Solar Kits', 'Disaster Relief', 'Community Aid', 'Hardware'],
      badge: 'Resilience Fellow',
    },
    {
      role: 'Clean Heat Battery Designer',
      company: 'EmberBrick Storage',
      headline: 'Storing sunny midday wind and solar power as clean warmth inside insulated bricks.',
      bio: 'Giving local bakeries and factories steady renewable heat without burning fossil fuels.',
      skills: ['Clean Heat', 'Energy Storage', 'Green Tech', 'Innovation', 'Climate'],
      badge: 'Thermal Storage Lead',
    },
    {
      role: 'Cooler Cities Urban Planner',
      company: 'CoolCity Lab',
      headline: 'Planting shade trees and cool roofs so city neighborhoods stay comfortable in summer.',
      bio: 'Partnering with local residents and mayors to lower peak heat in vulnerable districts.',
      skills: ['City Design', 'Urban Trees', 'Cool Roofs', 'Community', 'Climate'],
      badge: 'Urban Climate Lead',
    },
    {
      role: 'Green Projects Funding Partner',
      company: 'Verdant Catalyst Fund',
      headline: 'Helping proven clean-energy and water projects secure funding to build their first plants.',
      bio: 'Connecting community clean-tech builders with long-term climate infrastructure support.',
      skills: ['Climate Funding', 'Clean Energy', 'Community', 'Strategy', 'Impact'],
      badge: 'Climate Finance Lead',
    },
    {
      role: 'Electric Ferry Designer',
      company: 'AeroWake Marine',
      headline: 'Designing quiet, zero-emission electric ferries that glide smoothly above harbor waves.',
      bio: 'Making daily water commutes faster, gentler on marine wildlife, and completely fume-free.',
      skills: ['Electric Boats', 'Clean Transit', 'Design', 'Oceans', 'Engineering'],
      badge: 'Clean Maritime Lead',
    },
    {
      role: 'Clean Power Stability Lead',
      company: 'SyncWave Power',
      headline: 'Keeping island and town power grids steady on 100% wind and solar energy.',
      bio: 'Building smart power controls so communities can stay bright without fossil backup plants.',
      skills: ['Renewable Grid', 'Clean Power', 'Electronics', 'Reliability', 'Sustainability'],
      badge: 'Power Firmware Lead',
    },
    {
      role: 'Community Climate Educator',
      company: 'EarthCommons Initiative',
      headline: 'Sharing open air-quality kits and hands-on climate projects with local schools.',
      bio: 'Helping students in 600+ schools measure local air and lead neighborhood green projects.',
      skills: ['Education', 'Clean Air', 'Youth Programs', 'Open Hardware', 'Community'],
      badge: 'Impact Educator',
    },
  ],
  cyber: [
    {
      role: 'Future-Proof Privacy Architect',
      company: 'LatticeVault Security',
      headline: 'Upgrading everyday messaging and web security to stay private for decades.',
      bio: 'Building next-generation locks that protect private chats and logins against future supercomputers.',
      skills: ['Online Privacy', 'Encryption', 'Safe Messaging', 'Security', 'Trust'],
      badge: 'Crypto Fellow',
    },
    {
      role: 'Private Identity Researcher',
      company: 'ProofMesh Labs',
      headline: 'Letting you prove who you are online without sharing extra personal details.',
      bio: 'Building clever privacy proofs that work in seconds right on your phone.',
      skills: ['Digital Privacy', 'Identity Safety', 'Mobile Tech', 'Trust', 'Research'],
      badge: 'ZK Architect',
    },
    {
      role: 'Device Hardware Security Lead',
      company: 'RootOfTrust Silicon',
      headline: 'Protecting phone and laptop security chips from physical tampering.',
      bio: 'Making sure the tiny vaults inside everyday devices keep keys and photos genuinely safe.',
      skills: ['Device Safety', 'Hardware', 'Security Chips', 'Privacy', 'Testing'],
      badge: 'Hardware Sec Lead',
    },
    {
      role: 'System Safety Bug Hunter',
      company: 'SyscallAudit Collective',
      headline: 'Finding hidden software cracks early so everyday devices stay protected.',
      bio: 'Running friendly automated stress tests to catch and fix security flaws before anyone exploits them.',
      skills: ['Bug Hunting', 'Software Safety', 'Testing', 'Linux', 'Security'],
      badge: 'Kernel Sec Fellow',
    },
    {
      role: 'Protocol Safety Checker',
      company: 'AxiomVerify Systems',
      headline: 'Double-checking important payment and key systems with careful math proofs.',
      bio: 'Making sure critical online tools cannot accidentally lose data or lock people out.',
      skills: ['Reliability', 'Safety Checks', 'Math Proofs', 'Trust', 'Systems'],
      badge: 'Verification Laureate',
    },
    {
      role: 'AI Safety Stress-Tester',
      company: 'ShieldPrompt Labs',
      headline: 'Testing AI assistants against tricky prompts so they never leak private info.',
      bio: 'Helping teams spot hidden weaknesses in AI tools and build calmer, safer guardrails.',
      skills: ['AI Safety', 'Security Testing', 'Privacy', 'Guardrails', 'Research'],
      badge: 'AI Sec Lead',
    },
    {
      role: 'Verified Software Builder',
      company: 'SigStore Provenance Guild',
      headline: 'Adding tamper-proof labels to apps so users know downloads are genuine.',
      bio: 'Helping open-source teams prove every software update comes straight from trusted code.',
      skills: ['Safe Downloads', 'Open Source', 'Verification', 'Trust', 'Dev Tools'],
      badge: 'Supply Chain Lead',
    },
    {
      role: 'Private Group Chat Architect',
      company: 'CipherRelay Core',
      headline: 'Keeping large community group chats fast, private, and end-to-end encrypted.',
      bio: 'Designing smooth group messaging protection that scales cleanly to thousands of people.',
      skills: ['Private Chat', 'Group Safety', 'Encryption', 'Messaging', 'Networking'],
      badge: 'E2EE Architect',
    },
    {
      role: 'Modern Cloud Safety Lead',
      company: 'MeshGuard Infra',
      headline: 'Replacing clunky office VPNs with simple, automatic device trust checks.',
      bio: 'Making remote work connections smoother and safer without slowing teams down.',
      skills: ['Cloud Safety', 'Remote Work', 'Networking', 'Zero Trust', 'Security'],
      badge: 'Zero-Trust Lead',
    },
    {
      role: 'Security First Responder',
      company: 'SignalWatch CERT',
      headline: 'Helping teams stay calm, investigate incidents quickly, and share open defenses.',
      bio: 'Tracking new online threats and publishing clear checklists to protect everyday organizations.',
      skills: ['Incident Help', 'Threat Safety', 'Investigation', 'Community', 'Defense'],
      badge: 'DFIR Principal',
    },
    {
      role: 'Web Browser Safety Auditor',
      company: 'IsolateCore Security',
      headline: 'Keeping web browsers safe so opening any website stays isolated and secure.',
      bio: 'Auditing browser engines to protect billions of everyday readers and creators online.',
      skills: ['Browser Safety', 'Web Security', 'Testing', 'Privacy', 'Auditing'],
      badge: 'Sandbox Auditor',
    },
    {
      role: 'Password-Free Login Lead',
      company: 'AuthKey Alliance',
      headline: 'Replacing frustrating passwords with simple, scam-proof passkey sign-ins.',
      bio: 'Helping apps adopt one-tap biometric and device passkeys that stop phishing cold.',
      skills: ['Passkeys', 'Easy Logins', 'Account Safety', 'Identity', 'UX'],
      badge: 'Identity Fellow',
    },
    {
      role: 'City Utility & Grid Defender',
      company: 'GridShield Industrial',
      headline: 'Protecting clean-water plants and neighborhood power grids from cyber threats.',
      bio: 'Building quiet, dependable safeguards for the everyday utilities communities rely on.',
      skills: ['Public Safety', 'Power Grids', 'Water Systems', 'Protection', 'Security'],
      badge: 'Critical Infra Lead',
    },
    {
      role: 'Private Data Sharing Engineer',
      company: 'ObliviousData Labs',
      headline: 'Letting organizations spot shared scams without ever exposing personal records.',
      bio: 'Building privacy-friendly tools that analyze trends while keeping individual details hidden.',
      skills: ['Data Privacy', 'Fraud Safety', 'Analytics', 'Trust', 'Encryption'],
      badge: 'Privacy Architect',
    },
    {
      role: 'Safer Code Maintainer',
      company: 'MemorySafe Foundation',
      headline: 'Rewriting older internet building blocks into modern, bug-resistant software.',
      bio: 'Upgrading core open-source libraries quietly so everyday websites become much safer.',
      skills: ['Open Source', 'Safer Code', 'Auditing', 'Community', 'Reliability'],
      badge: 'Memory-Safe Fellow',
    },
    {
      role: 'GPS & Satellite Safety Lead',
      company: 'OrbitSec Labs',
      headline: 'Protecting navigation signals and weather satellites from interference and spoofing.',
      bio: 'Helping pilots, ships, and everyday map apps trust the signals coming from orbit.',
      skills: ['GPS Safety', 'Satellites', 'Signals', 'Navigation', 'Security'],
      badge: 'RF Security Lead',
    },
  ],
  chess: [
    {
      role: 'Chess Grandmaster & Coach',
      company: 'Nordic Chess Academy',
      headline: 'Sharing practical opening ideas and clear plans that club players can use right away.',
      bio: 'Author of approachable chess guides blending classic strategy with modern study habits.',
      skills: ['Openings', 'Endgames', 'Chess Coaching', 'Strategy', 'Study Plans'],
      badge: 'Grandmaster',
    },
    {
      role: 'Chess Engine Builder',
      company: 'Bitboard Labs',
      headline: 'Building fast, open-source chess engines that help players analyze games at home.',
      bio: 'Improving move search and game evaluation tools for the global chess community.',
      skills: ['Chess Engines', 'Game Analysis', 'Open Source', 'Fast Code', 'Strategy'],
      badge: 'Engine Architect',
    },
    {
      role: 'Chess Puzzle & Study Creator',
      company: 'SevenPiece Collective',
      headline: 'Crafting surprising endgame puzzles where one quiet move turns the whole board.',
      bio: 'Composing artistic chess studies that delight both casual solvers and tournament masters.',
      skills: ['Endgame Puzzles', 'Chess Art', 'Strategy', 'Creative Moves', 'Teaching'],
      badge: 'Study Laureate',
    },
    {
      role: 'Human-Friendly Chess AI Lead',
      company: 'MaiaPlay Research',
      headline: 'Building chess partners that play like real humans and explain moves in plain words.',
      bio: 'Creating warm AI study buddies that match your skill level and give clear, encouraging tips.',
      skills: ['Chess Coaching', 'Helpful AI', 'Learning', 'Strategy', 'Plain Tips'],
      badge: 'Chess AI Fellow',
    },
    {
      role: 'Chess Tournament Director',
      company: 'Continental Chess Union',
      headline: 'Organizing welcoming international chess tournaments with live boards for fans.',
      bio: 'Running fair, smoothly paced classical events where players of all ages feel at home.',
      skills: ['Tournaments', 'Fair Play', 'Live Boards', 'Community', 'Events'],
      badge: 'Senior Arbiter',
    },
    {
      role: 'Speed Chess & Blitz Coach',
      company: 'Increment Zero Club',
      headline: 'Teaching calm clock habits, quick tactics, and sharp instincts under time pressure.',
      bio: 'Helping busy players stay focused and confident during fast blitz and bullet games.',
      skills: ['Blitz Chess', 'Quick Tactics', 'Calm Focus', 'Coaching', 'Streams'],
      badge: 'Speed Strategist',
    },
    {
      role: 'Chess Strategy & Tactics Mentor',
      company: 'Carlsbad Strategy Lab',
      headline: 'Helping everyday players spot opponent plans early and play cleaner positional games.',
      bio: 'Breaking down timeless classic games into simple ideas anyone can bring to their next match.',
      skills: ['Strategy', 'Pawn Plans', 'Coaching', 'Classic Games', 'Learning'],
      badge: 'Strategy Coach',
    },
    {
      role: 'Freestyle Chess Enthusiast',
      company: 'Position960 Guild',
      headline: 'Exploring shuffled starting positions where pure creativity beats memorizing lines.',
      bio: 'Hosting friendly freestyle chess nights that reward imagination from move one.',
      skills: ['Freestyle Chess', 'Creativity', 'Middlegames', 'Tournaments', 'Fun Play'],
      badge: 'Freestyle Master',
    },
    {
      role: 'Fair-Play Chess Analyst',
      company: 'Centipawn Metrics',
      headline: 'Building open tools that keep online chess leagues fair and trustworthy.',
      bio: 'Using clear game statistics to protect honest competition for players at every rating.',
      skills: ['Fair Play', 'Game Stats', 'Analytics', 'Community', 'Trust'],
      badge: 'Analytics Fellow',
    },
    {
      role: 'Chess Historian & Storyteller',
      company: 'Caissa Heritage Press',
      headline: 'Sharing colorful stories and forgotten games from two centuries of chess history.',
      bio: 'Digitizing classic tournament notebooks and writing lively essays on legendary matches.',
      skills: ['Chess History', 'Writing', 'Storytelling', 'Classic Games', 'Books'],
      badge: 'Chess Historian',
    },
    {
      role: 'Youth Chess Teacher',
      company: 'Checkmate Futures',
      headline: 'Bringing playful puzzle clubs and patient chess coaching to 250+ local schools.',
      bio: 'Helping kids build patience, curiosity, and sportsmanship one fun game at a time.',
      skills: ['Teaching', 'Youth Clubs', 'Tactics', 'Mentoring', 'Community'],
      badge: 'Scholastic Lead',
    },
    {
      role: 'Wooden Smart-Board Craftsman',
      company: 'LuminaBoard Craft',
      headline: 'Hand-crafting walnut chessboards with hidden sensors for real-wood online play.',
      bio: 'Pairing traditional woodworking with seamless wireless play so you can rest your eyes.',
      skills: ['Woodworking', 'Chess Sets', 'Product Design', 'Craft', 'Hardware'],
      badge: 'Board Artisan',
    },
    {
      role: 'Daily & Correspondence Master',
      company: 'DeepTree Correspondence',
      headline: 'Enjoying thoughtful multi-day chess games where deep planning shines.',
      bio: 'Exploring patient long-term plans and sharing friendly study notes with correspondence players.',
      skills: ['Deep Planning', 'Study Notes', 'Strategy', 'Analysis', 'Patience'],
      badge: 'Centaur Master',
    },
    {
      role: 'Chess Visualization Coach',
      company: 'MindBoard Institute',
      headline: 'Teaching simple mental-board exercises that make seeing ahead feel effortless.',
      bio: 'Helping players calculate cleanly without getting tired during long weekend games.',
      skills: ['Visualization', 'Memory', 'Calculation', 'Focus', 'Coaching'],
      badge: 'Visualization Lead',
    },
    {
      role: 'Online Chess App Builder',
      company: 'OpenBoard Dev',
      headline: 'Designing clean, distraction-free web chessboards and free study notebooks.',
      bio: 'Building open-source chess tools that load fast and work wonderfully on phones.',
      skills: ['Web Apps', 'Chess Tools', 'Clean UI', 'Open Source', 'Design'],
      badge: 'Chess Tech Lead',
    },
    {
      role: 'Endgame Technique Coach',
      company: 'Lucena Study Circle',
      headline: 'Turning tiny late-game edges into confident wins with calm, clear checklists.',
      bio: 'Running weekly practical endgame workshops for club players aiming for their next milestone.',
      skills: ['Endgames', 'Rook Endings', 'Coaching', 'Practice Drills', 'Strategy'],
      badge: 'Endgame Specialist',
    },
  ],
  culinary: [
    {
      role: 'Sourdough & Grain Baker',
      company: 'Levain & Grain Atelier',
      headline: 'Baking crusty, tangy country loaves using stone-milled heritage grains.',
      bio: 'Sharing simple home starter guides and fresh flour blends for flavorful everyday bread.',
      skills: ['Sourdough', 'Bread Baking', 'Heritage Grains', 'Fermentation', 'Recipes'],
      badge: 'Fermentation Master',
    },
    {
      role: 'Flavor & Cooking Scientist',
      company: 'UmamiLab Culinary',
      headline: 'Exploring gentle ways to bring out rich, savory flavors in everyday home cooking.',
      bio: 'Testing natural aging, slow cooking, and plant-based broths anyone can try in their kitchen.',
      skills: ['Flavor Craft', 'Home Cooking', 'Plant-Based', 'Food Science', 'Recipes'],
      badge: 'Gastronomy Fellow',
    },
    {
      role: 'Seasonal Japanese Chef',
      company: 'KyoShun Kitchen',
      headline: 'Celebrating peak-season vegetables, clear broths, and calm Japanese knife craft.',
      bio: 'Cooking thoughtful seasonal dinners focused on fresh local harvests and warm hospitality.',
      skills: ['Japanese Food', 'Broths', 'Knife Skills', 'Seasonal Menus', 'Cooking'],
      badge: 'Kaiseki Chef',
    },
    {
      role: 'Chocolate & Pastry Maker',
      company: 'Theobroma Craft Studio',
      headline: 'Roasting small-batch cacao and baking flaky morning croissants from scratch.',
      bio: 'Partnering directly with family cacao farms to craft smooth dark chocolate and crisp pastries.',
      skills: ['Chocolate', 'Pastry', 'Croissants', 'Baking', 'Fair Sourcing'],
      badge: 'Patisserie Laureate',
    },
    {
      role: 'Specialty Coffee Roaster',
      company: 'TerroirRoast Lab',
      headline: 'Roasting bright, sweet coffees and sharing simple pour-over recipes for home.',
      bio: 'Helping coffee lovers dial in clean, balanced morning cups without pricey gear.',
      skills: ['Coffee Roasting', 'Pour-Over', 'Espresso', 'Tasting', 'Brew Guides'],
      badge: 'Coffee Scientist',
    },
    {
      role: 'Artisan Cheesemaker',
      company: 'AlpineRind Creamery',
      headline: 'Aging pasture-milk mountain cheeses slowly for rich, nutty depth.',
      bio: 'Caring for small-batch cheeses in cool cellars and pairing them with fresh orchard fruit.',
      skills: ['Cheesemaking', 'Aging Craft', 'Farm Food', 'Tasting', 'Pairings'],
      badge: 'Master Affineur',
    },
    {
      role: 'Wood-Fire & Hearth Chef',
      company: 'Hearth & Birch Kitchen',
      headline: 'Roasting seasonal vegetables and crusty flatbreads over glowing oak embers.',
      bio: 'Cooking over open wood fire for gentle caramelization and warm, gathering-style dinners.',
      skills: ['Wood-Fire Cooking', 'Roasting', 'Outdoor Meals', 'Flavor', 'Hospitality'],
      badge: 'Ember Chef',
    },
    {
      role: 'Craft Zero-Proof Drink Maker',
      company: 'FloraDistill Cellars',
      headline: 'Brewing crisp, dinner-worthy non-alcoholic pairings from oolong teas and wild herbs.',
      bio: 'Creating refreshing botanical drinks with depth and balance for every kind of table.',
      skills: ['Zero-Proof Drinks', 'Tea Pairing', 'Botanicals', 'Ferments', 'Tasting'],
      badge: 'Beverage Alchemist',
    },
    {
      role: 'Handmade Pasta Maker',
      company: 'Farina Viva Workshop',
      headline: 'Rolling traditional Italian pasta shapes by hand using heirloom golden wheat.',
      bio: 'Teaching relaxed weekend pasta classes and preserving rare regional recipes.',
      skills: ['Fresh Pasta', 'Italian Food', 'Sauces', 'Teaching', 'Heirloom Flour'],
      badge: 'Pasta Artisan',
    },
    {
      role: 'Plant-Forward Foraging Chef',
      company: 'Boreal Table Lab',
      headline: 'Preserving summer berries and coastal herbs into bright, cozy winter dishes.',
      bio: 'Celebrating local plants with simple pantry jars, pickles, and vibrant vegetable plates.',
      skills: ['Foraging', 'Plant-Forward', 'Pickling', 'Seasonal Food', 'Cooking'],
      badge: 'Foraging Chef',
    },
    {
      role: 'Spice Blender & Food Writer',
      company: 'Saffron & Mortar Studio',
      headline: 'Toasting whole spices and telling the stories behind fragrant regional curries.',
      bio: 'Tracing heirloom pepper, cardamom, and chili traditions from family kitchens around the world.',
      skills: ['Spices', 'Regional Food', 'Storytelling', 'Home Cooking', 'Writing'],
      badge: 'Spice Historian',
    },
    {
      role: 'Handmade Ceramic Tableware Maker',
      company: 'Kiln & Plate Atelier',
      headline: 'Throwing warm stoneware bowls and plates made to feel wonderful in your hands.',
      bio: 'Working with local chefs and home cooks to craft durable, wood-fired dinnerware.',
      skills: ['Pottery', 'Tableware', 'Ceramics', 'Design', 'Craft'],
      badge: 'Tableware Artisan',
    },
    {
      role: 'Artisan Gelato & Sorbet Maker',
      company: 'PacoCream Lab',
      headline: 'Churning silky roasted-pistachio gelatos and fresh fruit sorbets with less sugar.',
      bio: 'Balancing natural ingredients for light, scoopable frozen treats bursting with real flavor.',
      skills: ['Gelato', 'Desserts', 'Fresh Fruit', 'Pastry', 'Flavor'],
      badge: 'Frozen Craft Lead',
    },
    {
      role: 'Miso & Soy Sauce Brewer',
      company: 'CedarBarrel Ferments',
      headline: 'Aging savory misos and soy sauces slowly in cedar barrels using chickpeas and grains.',
      bio: 'Sharing small-batch pantry ferments that add deep cozy richness to simple soups and veggies.',
      skills: ['Miso & Ferments', 'Pantry Craft', 'Slow Aging', 'Umami', 'Cooking'],
      badge: 'Ferment Brewer',
    },
    {
      role: 'Zero-Waste Kitchen Guide',
      company: 'ClosedLoop Gastronomy',
      headline: 'Turning veggie stems, herb stalks, and day-old bread into delicious house sauces.',
      bio: 'Helping home cooks and neighborhood cafés slash food waste while boosting flavor.',
      skills: ['Zero Waste', 'Smart Cooking', 'Sauces', 'Sustainability', 'Recipes'],
      badge: 'Zero-Waste Lead',
    },
    {
      role: 'Food Photographer & Recipe Tester',
      company: 'Atelier Crumb Media',
      headline: 'Photographing real, inviting home-cooked meals in warm natural window light.',
      bio: 'Testing approachable recipes and capturing honest kitchen moments without studio tricks.',
      skills: ['Food Photo', 'Recipe Testing', 'Natural Light', 'Cookbooks', 'Storytelling'],
      badge: 'Culinary Storyteller',
    },
  ],
  cinema: [
    {
      role: 'Indie Filmmaker & Cinematographer',
      company: 'SilverFrame Cinema',
      headline: 'Filming heartfelt indie movies with vintage lenses and soft natural lighting.',
      bio: 'Bringing expressive camera movement and warm atmosphere to character-driven cinema.',
      skills: ['Filmmaking', 'Lighting', 'Cameras', 'Storytelling', 'Vintage Lenses'],
      badge: 'Cinematographer',
    },
    {
      role: 'Film Colorist & Look Designer',
      company: 'ChromaReel Finishing',
      headline: 'Giving digital films the warm glow, rich shadows, and gentle grain of 35mm film.',
      bio: 'Partnering with indie directors to craft cohesive, emotional color moods for festivals.',
      skills: ['Color Grading', 'Film Look', 'Cinema', 'Visual Mood', 'Editing'],
      badge: 'Color Scientist',
    },
    {
      role: 'Documentary Storyteller',
      company: 'Verite Lens Collective',
      headline: 'Sharing quiet, intimate portraits of everyday craftspeople and scientists worldwide.',
      bio: 'Spending time with real communities to tell honest, patient documentary stories.',
      skills: ['Documentaries', 'Directing', 'Interviews', 'Storytelling', 'Travel'],
      badge: 'Festival Director',
    },
    {
      role: 'Vintage Camera Lens Restorer',
      company: 'GlassBench Optics',
      headline: 'Bringing 1960s photo lenses back to life so modern filmmakers can shoot with them.',
      bio: 'Cleaning, tuning, and restoring beloved vintage glass with patient hand-craftsmanship.',
      skills: ['Vintage Lenses', 'Camera Gear', 'Restoration', 'Craft', 'Optics'],
      badge: 'Optical Artisan',
    },
    {
      role: 'Film & Darkroom Photographer',
      company: 'Darkroom Silver Studio',
      headline: 'Slowing down with large film cameras to make hand-printed black-and-white art.',
      bio: 'Working in a quiet darkroom to create timeless landscape and portrait prints.',
      skills: ['Film Photo', 'Darkroom', 'Landscapes', 'Portraits', 'Prints'],
      badge: 'Analog Master',
    },
    {
      role: 'Feature Film Editor',
      company: 'CutLine Editorial',
      headline: 'Shaping raw footage into rhythmic, emotional stories that hold every audience.',
      bio: 'Finding the exact heartbeat and pacing of indie dramas and festival shorts.',
      skills: ['Film Editing', 'Story Pacing', 'Sound', 'Cinema', 'Storytelling'],
      badge: 'Lead Editor',
    },
    {
      role: 'Street & City Photographer',
      company: 'Monochrome City Archive',
      headline: 'Capturing quiet moments of sunlight, architecture, and everyday life across 30 cities.',
      bio: 'Walking neighborhoods with a pocket film camera and publishing small-run photo books.',
      skills: ['Street Photo', 'City Walks', 'Black & White', 'Photo Books', 'Travel'],
      badge: 'Street Essayist',
    },
    {
      role: 'Stop-Motion & Miniature Artist',
      company: 'FrameByFrame Workshop',
      headline: 'Building handmade miniature sets and bringing tiny characters to life frame by frame.',
      bio: 'Keeping tactile movie magic alive with real wood, clay, and patient stop-motion animation.',
      skills: ['Stop-Motion', 'Miniatures', 'Animation', 'Model Making', 'Lighting'],
      badge: 'Practical FX Lead',
    },
    {
      role: 'Smooth-Motion Camera Operator',
      company: 'FluidAxis Motion',
      headline: 'Gliding through real locations to film unbroken, immersive one-take movie scenes.',
      bio: 'Collaborating with directors and actors to choreograph graceful moving shots.',
      skills: ['Camera Motion', 'One-Take Shots', 'Filmmaking', 'Blocking', 'Teamwork'],
      badge: 'Camera Operator',
    },
    {
      role: 'Film Set & World Designer',
      company: 'MiseEnScene Atelier',
      headline: 'Designing lived-in rooms and props that tell a character’s story before they speak.',
      bio: 'Crafting thoughtful film interiors filled with authentic textures, colors, and history.',
      skills: ['Set Design', 'Interiors', 'Color Mood', 'Props', 'Art Direction'],
      badge: 'Production Designer',
    },
    {
      role: 'Digital Photo Color Builder',
      company: 'PhotonRaw Labs',
      headline: 'Building open photo-editing tools that keep skin tones and highlights looking natural.',
      bio: 'Helping photographers get crisp, true-to-life colors straight from their camera files.',
      skills: ['Photo Editing', 'Color Science', 'Cameras', 'Open Source', 'Apps'],
      badge: 'Imaging Engineer',
    },
    {
      role: 'Wildlife & Nature Filmmaker',
      company: 'WildFrame Optics',
      headline: 'Filming tiny backyard insects and shy mountain wildlife in crystal-clear slow motion.',
      bio: 'Using quiet remote cameras to reveal hidden moments in forests and alpine meadows.',
      skills: ['Wildlife Film', 'Slow Motion', 'Nature', 'Macro Photo', 'Patience'],
      badge: 'Nature Filmmaker',
    },
    {
      role: 'Cinema Sound & Dialogue Mixer',
      company: 'StageNine Sound',
      headline: 'Balancing soft whispers, footsteps, and music so every movie feels immersive.',
      bio: 'Bringing clarity and warmth to indie films on theater mixing stages.',
      skills: ['Movie Sound', 'Mixing', 'Voice Clarity', 'Sound Effects', 'Cinema'],
      badge: 'Cinema Sound Lead',
    },
    {
      role: 'Scenic Aerial Drone Filmmaker',
      company: 'SkyTrack Cine',
      headline: 'Filming sweeping mountain ridgelines and smooth aerial shots for travel films.',
      bio: 'Flying gentle, steady camera drones safely to capture breathtaking natural landscapes.',
      skills: ['Aerial Video', 'Drones', 'Landscapes', 'Filmmaking', 'Safety'],
      badge: 'Aerial DP',
    },
    {
      role: 'Indie Photo Book Publisher',
      company: 'FolioPress Editions',
      headline: 'Sequencing photo essays and printing tactile art books with emerging photographers.',
      bio: 'Helping visual storytellers turn their favorite series into thoughtfully bound books.',
      skills: ['Photo Books', 'Curation', 'Print Design', 'Exhibitions', 'Photography'],
      badge: 'Photo Curator',
    },
    {
      role: 'Screenwriter & Story Mentor',
      company: 'DraftRoom Collective',
      headline: 'Writing character-driven scripts and hosting friendly table reads for indie writers.',
      bio: 'Helping filmmakers sharpen dialogue, emotional arcs, and memorable endings.',
      skills: ['Screenwriting', 'Story Craft', 'Dialogue', 'Mentoring', 'Movies'],
      badge: 'Screenwriter',
    },
  ],
  biotech: [
    {
      role: 'Protein & Medicine Designer',
      company: 'FoldCraft Bio',
      headline: 'Designing helpful new proteins on computers to speed up safer everyday medicines.',
      bio: 'Using modern modeling tools to discover gentle treatments much faster than older lab methods.',
      skills: ['Health Science', 'New Medicines', 'Biology', 'AI Tools', 'Research'],
      badge: 'Protein Architect',
    },
    {
      role: 'Genetic Health Researcher',
      company: 'LocusPrecision Genomics',
      headline: 'Working on gentle, targeted therapies to help families with rare genetic conditions.',
      bio: 'Improving how precision treatments reach the right cells safely with fewer side effects.',
      skills: ['Genetics', 'Rare Disease', 'Healthcare', 'Lab Science', 'Research'],
      badge: 'Gene Editing Fellow',
    },
    {
      role: 'Cell Mapping Scientist',
      company: 'AtlasCell Diagnostics',
      headline: 'Creating colorful cell maps that help doctors understand immune health clearly.',
      bio: 'Pairing sharp microscope photos with smart analysis to guide better personalized care.',
      skills: ['Microscopy', 'Cell Maps', 'Health Data', 'Biology', 'Diagnostics'],
      badge: 'Omics Principal',
    },
    {
      role: 'Smart Lab Robotics Builder',
      company: 'CloudPipette Bio',
      headline: 'Building helpful lab robots that take over repetitive bench work for scientists.',
      bio: 'Giving medical researchers more time to think creatively by automating routine tests.',
      skills: ['Lab Robots', 'Automation', 'Science Tools', 'Health Tech', 'Design'],
      badge: 'Bio-Automation Lead',
    },
    {
      role: '3D Molecular Imaging Lead',
      company: 'CryoMap Institute',
      headline: 'Taking ultra-sharp 3D snapshots of tiny life molecules so scientists see how they work.',
      bio: 'Using powerful microscopes and clean visual models to reveal nature’s tiniest machinery.',
      skills: ['3D Imaging', 'Microscopes', 'Biology', 'Science', 'Visuals'],
      badge: 'Structural Fellow',
    },
    {
      role: 'Sustainable Bio-Brewing Lead',
      company: 'BioFoundry Fermentation',
      headline: 'Using friendly yeast to brew helpful ingredients without relying on fossil fuels.',
      bio: 'Turning renewable plant sugars into cleaner everyday medicines and flavors.',
      skills: ['Green Biology', 'Fermentation', 'Sustainability', 'Chemistry', 'Innovation'],
      badge: 'SynBio Pioneer',
    },
    {
      role: 'Assistive Neuro-Tech Designer',
      company: 'CorticalFlex Labs',
      headline: 'Creating ultra-soft sensors that help people with paralysis speak and type again.',
      bio: 'Designing gentle, body-friendly interfaces focused on independence and dignity.',
      skills: ['Assistive Tech', 'Healthcare', 'Sensors', 'Accessibility', 'Design'],
      badge: 'NeuroTech Fellow',
    },
    {
      role: 'Healthy Aging Scientist',
      company: 'EpigenClock Research',
      headline: 'Studying how healthy cells stay youthful and resilient as we grow older.',
      bio: 'Researching clear wellness markers that support longer, healthier lives.',
      skills: ['Healthy Aging', 'Wellness', 'Cell Science', 'Biology', 'Research'],
      badge: 'Longevity Fellow',
    },
    {
      role: 'Gut Health & Microbiome Lead',
      company: 'SymbiontRx Labs',
      headline: 'Developing smart natural treatments that clear tough infections while protecting good gut flora.',
      bio: 'Exploring targeted alternatives to broad antibiotics for gentler recovery.',
      skills: ['Gut Health', 'Microbiology', 'Medicine', 'Wellness', 'Research'],
      badge: 'Microbiome Lead',
    },
    {
      role: 'Pocket Clinic Test Designer',
      company: 'DropCheck Health',
      headline: 'Building simple 10-minute health test kits that work smoothly in rural clinics.',
      bio: 'Bringing quick, affordable lab-quality screening to communities far from big hospitals.',
      skills: ['Global Health', 'Quick Tests', 'Medical Gear', 'Accessibility', 'Design'],
      badge: 'Diagnostics Pioneer',
    },
    {
      role: 'Nature-Inspired Data Archivist',
      company: 'HelixArchive Bio',
      headline: 'Storing books, music, and cultural archives inside tiny, century-lasting DNA droplets.',
      bio: 'Exploring ultra-compact, energy-free ways to preserve human history for generations.',
      skills: ['Cultural Archives', 'DNA Tech', 'Long-Term Info', 'Science', 'History'],
      badge: 'DNA Storage Lead',
    },
    {
      role: '3D Tissue & Lab-Model Builder',
      company: 'VascuPrint Bio',
      headline: 'Growing tiny living tissue models so new medicines can be tested safely without animals.',
      bio: 'Creating realistic miniature organ chips that give doctors clearer, kinder safety answers.',
      skills: ['3D Bioprinting', 'Kind Testing', 'Medicine', 'Health Tech', 'Biology'],
      badge: 'Tissue Eng Lead',
    },
    {
      role: 'Clinical Study Designer',
      company: 'AdaptiveTrial Analytics',
      headline: 'Designing smarter, fairer medical studies that bring safe treatments to patients sooner.',
      bio: 'Using clear statistics to make rare-disease trials kinder and faster for families.',
      skills: ['Health Studies', 'Statistics', 'Patient Care', 'Data', 'Ethics'],
      badge: 'Biostats Fellow',
    },
    {
      role: 'Vaccine & Immune Health Lead',
      company: 'BroadShield Bio',
      headline: 'Researching broader, longer-lasting vaccines to keep communities healthy year-round.',
      bio: 'Studying how the immune system remembers viruses to build steadier protection.',
      skills: ['Public Health', 'Vaccines', 'Immunology', 'Science', 'Prevention'],
      badge: 'Immunology Fellow',
    },
    {
      role: 'Mushroom & Eco-Material Maker',
      company: 'MycoStruct Bio',
      headline: 'Growing soft, earth-friendly leather and packaging from mushrooms and farm trimmings.',
      bio: 'Creating compostable acoustic tiles and sustainable materials inspired by forest fungi.',
      skills: ['Eco Materials', 'Mushrooms', 'Sustainability', 'Design', 'Nature'],
      badge: 'Biomaterials Lead',
    },
    {
      role: 'Open Health-Data Maintainer',
      company: 'NextSeq Commons',
      headline: 'Sharing free, easy-to-run biology analysis tools used by labs around the world.',
      bio: 'Helping university scientists reproduce discoveries cleanly without reinventing software.',
      skills: ['Open Science', 'Health Tools', 'Community', 'Cloud Tools', 'Genetics'],
      badge: 'Bioinformatics Lead',
    },
  ],
  opensource: [
    {
      role: 'Reliable Data Systems Builder',
      company: 'RaftCore Open Systems',
      headline: 'Building rock-solid open databases that never lose your notes even when networks drop.',
      bio: 'Stress-testing free storage tools so apps stay dependable under every real-world hiccup.',
      skills: ['Open Source', 'Databases', 'Reliability', 'Testing', 'Systems'],
      badge: 'Consensus Fellow',
    },
    {
      role: 'Offline-First Sync Maintainer',
      company: 'SyncGraph Open Core',
      headline: 'Making shared docs and apps work smoothly offline and merge edits cleanly when back online.',
      bio: 'Creating lightweight sync tools that keep phones and laptops feeling instant anywhere.',
      skills: ['Offline Apps', 'Live Sync', 'Collaboration', 'Open Source', 'Web Apps'],
      badge: 'CRDT Maintainer',
    },
    {
      role: 'Fast Network Tools Maintainer',
      company: 'PacketMesh Collective',
      headline: 'Keeping open internet servers fast and easy to monitor without slowing them down.',
      bio: 'Helping small teams spot website bottlenecks clearly and fix them in minutes.',
      skills: ['Networking', 'Fast Servers', 'Monitoring', 'Linux', 'Open Source'],
      badge: 'Kernel Maintainer',
    },
    {
      role: 'Direct Peer-to-Peer Builder',
      company: 'SovereignMesh Foundation',
      headline: 'Helping apps connect friends directly without needing giant middleman servers.',
      bio: 'Maintaining open community networking tools that keep chats running even on spotty Wi-Fi.',
      skills: ['Peer-to-Peer', 'Community Web', 'Messaging', 'Networking', 'Open Source'],
      badge: 'P2P Architect',
    },
    {
      role: 'Fast Laptop Data Tools Lead',
      company: 'VectorQuery OSS',
      headline: 'Letting anyone explore giant spreadsheets and datasets in seconds right on a regular laptop.',
      bio: 'Building free, speedy analytics tools that remove the need for expensive cloud clusters.',
      skills: ['Data Tools', 'Fast Search', 'Spreadsheets', 'Open Source', 'Analytics'],
      badge: 'Query Engine Lead',
    },
    {
      role: 'Universal App Plugin Architect',
      company: 'PolyglotWASM Core',
      headline: 'Making lightweight, safe app plugins that load in a blink on any computer or browser.',
      bio: 'Helping creators extend their favorite tools securely without heavy downloads.',
      skills: ['Web Plugins', 'Safety', 'Fast Apps', 'Open Standards', 'Coding'],
      badge: 'WASM Fellow',
    },
    {
      role: 'High-Speed Web Systems Lead',
      company: 'RingAsync Labs',
      headline: 'Crafting lean, energy-saving web servers that handle busy traffic effortlessly.',
      bio: 'Sharing clean open-source patterns that help apps stay snappy while using half the memory.',
      skills: ['Fast Web', 'Clean Code', 'Efficiency', 'Open Source', 'Systems'],
      badge: 'Rust Systems Lead',
    },
    {
      role: 'Smooth Dev Setup Maintainer',
      company: 'ReproBuild Collective',
      headline: 'Making team software setups work the exact same way on every laptop on day one.',
      bio: 'Eliminating frustrating setup errors so new contributors can jump in and build right away.',
      skills: ['Easy Setup', 'Team Tools', 'Open Source', 'Automation', 'Linux'],
      badge: 'Build Architect',
    },
    {
      role: 'App Health & Clarity Maintainer',
      company: 'FlameTrace OSS',
      headline: 'Building visual speed maps that show teams why an app slowed down in plain sight.',
      bio: 'Creating clear, free monitoring charts so engineers fix tricky bugs calmly.',
      skills: ['Visual Charts', 'App Speed', 'Debugging', 'Open Source', 'Tools'],
      badge: 'Telemetry Steward',
    },
    {
      role: 'Smart Search & Storage Builder',
      company: 'BTreeForge Labs',
      headline: 'Designing fast, organized storage engines that keep big apps responsive as they grow.',
      bio: 'Making open database software simpler to tune and friendlier for small teams.',
      skills: ['Databases', 'Fast Search', 'Storage', 'Performance', 'Open Source'],
      badge: 'DB Core Architect',
    },
    {
      role: 'Workspace & Keyboard Tools Maker',
      company: 'GlyphShell Open Source',
      headline: 'Designing crisp, joyful keyboard-friendly workspaces loved by 180,000+ daily makers.',
      bio: 'Caring deeply about smooth typography, clear shortcuts, and calm daily developer tools.',
      skills: ['Maker Tools', 'Clean UI', 'Shortcuts', 'Typography', 'Open Source'],
      badge: 'DevTools Creator',
    },
    {
      role: 'Lightweight Software Craftsman',
      company: 'BareMetal OSS',
      headline: 'Writing tiny, zero-bloat utility apps that start instantly and run on older hardware too.',
      bio: 'Championing simple, dependable software that respects your battery and disk space.',
      skills: ['Lightweight Apps', 'Simplicity', 'Old Hardware', 'Open Source', 'Craft'],
      badge: 'Systems Craftsman',
    },
    {
      role: 'Live Updates & Streams Builder',
      company: 'LogStream Open Core',
      headline: 'Helping apps deliver live notifications and activity feeds reliably at a fraction of the cost.',
      bio: 'Building affordable open-source streaming tools that stay simple for small teams to run.',
      skills: ['Live Feeds', 'Cloud Savings', 'Reliability', 'Open Source', 'Systems'],
      badge: 'Streaming Architect',
    },
    {
      role: 'Open-Source Community Steward',
      company: 'CommonsFund Tech',
      headline: 'Helping beloved volunteer software projects grow healthy teams and lasting funding.',
      bio: 'Supporting maintainers with clear community guides, sponsorships, and burnout prevention.',
      skills: ['Community Care', 'Open Source', 'Funding', 'Mentoring', 'Leadership'],
      badge: 'OSS Steward',
    },
    {
      role: 'Instant Cloud Playground Lead',
      company: 'SparkVM Open Systems',
      headline: 'Powering safe, instant coding playgrounds that spin up in milliseconds right online.',
      bio: 'Making it easy for students and builders to try new code safely without installing anything.',
      skills: ['Playgrounds', 'Learning Tools', 'Safety', 'Fast Cloud', 'Open Source'],
      badge: 'Virtualization Lead',
    },
    {
      role: 'Clean App-Messaging Designer',
      company: 'ProtoClean Labs',
      headline: 'Designing simple, tidy message formats so apps talk to each other smoothly across updates.',
      bio: 'Keeping app connections fast and backward-compatible so older devices never break.',
      skills: ['App Messaging', 'Reliability', 'Clean Design', 'Open Source', 'Tools'],
      badge: 'Protocol Designer',
    },
  ],
};

// Map known server IDs directly to their cleanest domain so every server gets deeply relevant specialists
const SERVER_ID_DOMAIN_MAP: Record<string, RosterDomain> = {
  comm_ml: 'ml',
  comm_space: 'space',
  comm_changemakers: 'greentech',
  comm_gamers: 'gaming',
  comm_robotics: 'robotics',
  comm_startups: 'startups',
  comm_creatives: 'art',
  comm_music: 'music',
  comm_travel: 'travel',
  comm_physics: 'physics',
  open_server_ai_nexus: 'ml',
  open_server_deep_silicon: 'deeplearning',
  open_server_astronomy_space: 'space',
  open_server_humanoid_robotics: 'robotics',
  open_server_quantum_physics: 'physics',
  open_server_virtual_gamers: 'gaming',
  open_server_alpine_hikers: 'travel',
  open_server_audio_synths: 'music',
  open_server_creative_tech: 'art',
  open_server_open_infra: 'opensource',
  open_server_startup_builders: 'startups',
  comm_deeplearning: 'deeplearning',
  comm_chess: 'chess',
  comm_culinary: 'culinary',
  comm_cinema: 'cinema',
  comm_cyber: 'cyber',
  comm_biotech: 'biotech',
};

export function inferRosterDomain(community: Pick<Community, 'id' | 'name' | 'category' | 'tags' | 'description'>): RosterDomain {
  if (SERVER_ID_DOMAIN_MAP[community.id]) {
    return SERVER_ID_DOMAIN_MAP[community.id];
  }
  const text = `${community.name} ${community.category || ''} ${(community.tags || []).join(' ')} ${community.description || ''}`.toLowerCase();
  if (text.includes('deep learning') || text.includes('silicon') || text.includes('wafer') || text.includes('gpu') || text.includes('cuda') || text.includes('hpc')) return 'deeplearning';
  if (text.includes('chess') || text.includes('grandmaster') || text.includes('fide')) return 'chess';
  if (text.includes('cook') || text.includes('culinary') || text.includes('bake') || text.includes('gastronom') || text.includes('food')) return 'culinary';
  if (text.includes('cinema') || text.includes('film') || text.includes('photo') || text.includes('camera') || text.includes('lens')) return 'cinema';
  if (text.includes('cyber') || text.includes('security') || text.includes('crypto') || text.includes('zero-knowledge') || text.includes('privacy')) return 'cyber';
  if (text.includes('biotech') || text.includes('genomic') || text.includes('bio') || text.includes('crispr') || text.includes('medicine')) return 'biotech';
  if (text.includes('open-source') || text.includes('open infra') || text.includes('distributed systems') || text.includes('rust') || text.includes('p2p')) return 'opensource';
  if (text.includes('robot') || text.includes('bipedal') || text.includes('autonomous') || text.includes('ros2') || text.includes('drone')) return 'robotics';
  if (text.includes('space') || text.includes('astro') || text.includes('orbital') || text.includes('rocket') || text.includes('cosmic') || text.includes('beyond earth')) return 'space';
  if (text.includes('physics') || text.includes('quantum') || text.includes('cryogenic') || text.includes('particle')) return 'physics';
  if (text.includes('game') || text.includes('gaming') || text.includes('esports') || text.includes('shader') || text.includes('unreal')) return 'gaming';
  if (text.includes('music') || text.includes('audio') || text.includes('synth') || text.includes('sound') || text.includes('daw')) return 'music';
  if (text.includes('art') || text.includes('creative') || text.includes('design') || text.includes('canvas') || text.includes('3d')) return 'art';
  if (text.includes('travel') || text.includes('hik') || text.includes('trail') || text.includes('alpine') || text.includes('wilderness')) return 'travel';
  if (text.includes('climate') || text.includes('green') || text.includes('energy') || text.includes('sustain') || text.includes('world changers') || text.includes('impact')) return 'greentech';
  if (text.includes('startup') || text.includes('founder') || text.includes('venture') || text.includes('hackathon') || text.includes('builder')) return 'startups';
  return 'ml';
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return Math.abs(h);
}

// Pre-build a deterministic, 100%-collision-free bank of 1,400+ distinct full names (half female, half male)
// so every server AND every user's Connections sheet can draw strictly disjoint people forever.
interface GeneratedIdentity extends RosterIdentity {
  canonicalName: string;
}

const IDENTITY_BANK: GeneratedIdentity[] = (() => {
  const bank: GeneratedIdentity[] = [];
  const seen = new Set<string>(RESERVED_CORE_NAMES);
  const totalPairs = Math.min(FEMALE_FIRST_POOL.length, MALE_FIRST_POOL.length); // 44 each

  // Multiple interleaved passes pairing each first name with distinct last names using coprime strides
  const lastLen = LAST_NAME_POOL.length;
  for (let round = 0; round < 18; round++) {
    for (let i = 0; i < totalPairs; i++) {
      // Female entry
      const f = FEMALE_FIRST_POOL[i];
      const fLast = LAST_NAME_POOL[(i * 7 + round * 13 + 3) % lastLen];
      const fFull = `${f.first} ${fLast}`;
      const fCanon = fFull.toLowerCase();
      if (!seen.has(fCanon)) {
        seen.add(fCanon);
        bank.push({
          name: fFull,
          canonicalName: fCanon,
          gender: 'female',
          location: f.city,
          almaMater: f.alma,
        });
      }

      // Male entry
      const m = MALE_FIRST_POOL[i];
      const mLast = LAST_NAME_POOL[(i * 11 + round * 17 + 29) % lastLen];
      const mFull = `${m.first} ${mLast}`;
      const mCanon = mFull.toLowerCase();
      if (!seen.has(mCanon)) {
        seen.add(mCanon);
        bank.push({
          name: mFull,
          canonicalName: mCanon,
          gender: 'male',
          location: m.city,
          almaMater: m.alma,
        });
      }
    }
  }
  return bank;
})();

const MEMBERS_PER_SERVER = 16;

// Global deterministic allocation registries guaranteeing ZERO overlap across servers
const serverMembersCache = new Map<string, ServerMember[]>();
const globallyClaimedNames = new Set<string>(RESERVED_CORE_NAMES);
const rosterMemberByCanonName = new Map<string, ServerMember & { almaMater?: string; badge?: string; domain?: RosterDomain }>();
let serverAllocationCursor = 0;

// Separate cursor starting deep in IDENTITY_BANK (index 600+) for Connections lists so Connections
// people never collide with server rosters AND never overlap between different profiles!
const connectionsByProfileKey = new Map<string, Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }>>();
let connectionAllocationCursor = 620;

const JOINED_MONTHS = [
  'Member since Jul 2024',
  'Member since Aug 2024',
  'Member since Sep 2024',
  'Member since Oct 2024',
  'Member since Nov 2024',
  'Member since Dec 2024',
  'Member since Jan 2025',
  'Member since Feb 2025',
  'Member since Mar 2025',
  'Member since Apr 2025',
];

function claimNextIdentity(fromConnectionsPool: boolean): GeneratedIdentity {
  if (fromConnectionsPool) {
    while (connectionAllocationCursor < IDENTITY_BANK.length) {
      const candidate = IDENTITY_BANK[connectionAllocationCursor++];
      if (!globallyClaimedNames.has(candidate.canonicalName)) {
        globallyClaimedNames.add(candidate.canonicalName);
        return candidate;
      }
    }
    // Wrap gracefully if exhausted after hundreds of profiles
    const fallback = IDENTITY_BANK[620 + (connectionAllocationCursor++ % Math.max(1, IDENTITY_BANK.length - 620))];
    return fallback;
  }

  while (serverAllocationCursor < 620 && serverAllocationCursor < IDENTITY_BANK.length) {
    const candidate = IDENTITY_BANK[serverAllocationCursor++];
    if (!globallyClaimedNames.has(candidate.canonicalName)) {
      globallyClaimedNames.add(candidate.canonicalName);
      return candidate;
    }
  }
  // Overflow beyond 620 if user opens >38 servers
  while (serverAllocationCursor < IDENTITY_BANK.length) {
    const candidate = IDENTITY_BANK[serverAllocationCursor++];
    if (!globallyClaimedNames.has(candidate.canonicalName)) {
      globallyClaimedNames.add(candidate.canonicalName);
      return candidate;
    }
  }
  return IDENTITY_BANK[serverAllocationCursor++ % IDENTITY_BANK.length];
}

function buildSafetyNumber(seed: number): string {
  const seg = (mult: number) => String(10000 + ((seed * mult) % 89999));
  return `${seg(3)} - ${seg(7)} - ${seg(11)} - ${seg(13)} - ${seg(17)} - ${seg(19)}`;
}

// Alternate company suffixes so two servers in the same domain (e.g. comm_ml vs open_server_ai_nexus)
// never share identical company names or bios either!
const ALT_LAB_PREFIXES = [
  'Aether', 'Meridian', 'Helios', 'Kestrel', 'Solstice', 'Vanguard', 'Cinder', 'Boreal',
  'Tectonic', 'Calypso', 'Stratos', 'Halcyon', 'Veridian', 'Cobalt', 'Arcadia', 'Polaris',
];

const ALT_LAB_SUFFIXES: Record<RosterDomain, string[]> = {
  ml: ['Intelligence', 'AI Research', 'Neural Systems', 'Foundation Lab'],
  deeplearning: ['Silicon', 'Compute Foundry', 'Tensor Micro', 'HPC Core'],
  space: ['Orbital', 'Aerospace Lab', 'Propulsion Works', 'Astrophysics'],
  robotics: ['Robotics', 'Mechatronics', 'Autonomy Labs', 'Motion Systems'],
  physics: ['Quantum Lab', 'Physics Institute', 'CryoSystems', 'Matter Research'],
  gaming: ['Interactive', 'Engine Works', 'Game Studios', 'Worlds Lab'],
  travel: ['Expeditions', 'Alpine Collective', 'Backcountry Lab', 'Trail Guild'],
  music: ['Acoustics', 'Audio Labs', 'Sound Foundry', 'Synth Atelier'],
  art: ['Visual Studio', 'Atelier', 'Design Foundry', 'Creative Lab'],
  startups: ['Ventures', 'Foundry', 'Labs', 'Systems'],
  greentech: ['Energy', 'Climate Systems', 'Grid Labs', 'CleanTech'],
  cyber: ['Security', 'Trust Labs', 'Cipher Systems', 'Enclave Core'],
  chess: ['Chess Institute', 'Strategy Guild', 'Endgame Lab', 'Tactics Club'],
  culinary: ['Kitchen', 'Gastronomy Lab', 'Atelier', 'Ferments'],
  cinema: ['Pictures', 'Optics Lab', 'Cinema Studio', 'Editorial'],
  biotech: ['BioLabs', 'Genomics', 'Therapeutics', 'BioFoundry'],
  opensource: ['Open Systems', 'Core Collective', 'Protocol Labs', 'Infra Guild'],
};

const domainUsageCount: Partial<Record<RosterDomain, number>> = {};

const ALL_COHORT_FEMALE_PORTRAITS: string[] = Array.from(
  new Set([...EXTRA_FEMALE_PORTRAITS, ...FEMALE_PORTRAITS])
);
const ALL_COHORT_MALE_PORTRAITS: string[] = Array.from(
  new Set([...EXTRA_MALE_PORTRAITS, ...MALE_PORTRAITS])
);

function pickDistinctAvatarForCohort(
  name: string,
  gender: PersonGender,
  usedInCohort: Set<string>,
  cohortSeed: number,
  idx: number
): string {
  const lowerName = name.trim().toLowerCase();
  if (lowerName.includes('kira halvorsen')) {
    usedInCohort.add(portraitKiraHalvorsen);
    return portraitKiraHalvorsen;
  }
  if (lowerName.includes('joshua deshmukh')) {
    usedInCohort.add(portraitJoshuaDeshmukh);
    return portraitJoshuaDeshmukh;
  }
  if (lowerName.includes('layla mensah')) {
    usedInCohort.add(portraitLaylaMensah);
    return portraitLaylaMensah;
  }
  if (lowerName.includes('matthew heng')) {
    usedInCohort.add(portraitMatthewHeng);
    return portraitMatthewHeng;
  }
  const resolved = resolveGenderMatchedAvatar(name, undefined, gender);
  if (resolved && !usedInCohort.has(resolved)) {
    usedInCohort.add(resolved);
    return resolved;
  }
  const pool = gender === 'female' ? ALL_COHORT_FEMALE_PORTRAITS : ALL_COHORT_MALE_PORTRAITS;
  const start = (cohortSeed + idx * 3) % pool.length;
  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(start + offset) % pool.length];
    if (!usedInCohort.has(candidate)) {
      usedInCohort.add(candidate);
      return candidate;
    }
  }
  const fallbackPortrait = pool[(start + idx) % pool.length];
  usedInCohort.add(fallbackPortrait);
  return fallbackPortrait;
}

/**
 * Returns 16 strictly unique, domain-authentic ServerMembers for a given community.
 * Guarantees ZERO user overlap between ANY two distinct servers across the entire platform.
 */
export function getUniqueServerMembers(community: Community): ServerMember[] {
  const cacheKey = community.id || community.name.toLowerCase().trim();
  const cached = serverMembersCache.get(cacheKey);
  if (cached) return cached;

  const domain = inferRosterDomain(community);
  const archetypes = DOMAIN_ARCHETYPES[domain];
  const domainOccurrence = domainUsageCount[domain] || 0;
  domainUsageCount[domain] = domainOccurrence + 1;

  const cohortSeed = stableHash(`${cacheKey}::${domain}::${domainOccurrence}`);
  const usedAvatarsInServer = new Set<string>();
  const members: ServerMember[] = [];

  for (let i = 0; i < MEMBERS_PER_SERVER; i++) {
    const identity = claimNextIdentity(false);
    const archetype = archetypes[(i + domainOccurrence * 5) % archetypes.length];
    const seed = stableHash(`${cacheKey}::${identity.canonicalName}::${i}`);

    // Add academic/domain title subtly to ~25% of senior profiles for realistic variety
    let displayName = identity.name;
    if (
      (domain === 'physics' || domain === 'biotech' || domain === 'space' || domain === 'ml') &&
      i % 4 === 1
    ) {
      displayName = `Dr. ${identity.name}`;
    } else if (domain === 'chess' && i === 0) {
      displayName = `GM ${identity.name}`;
    } else if (domain === 'culinary' && i % 5 === 0) {
      displayName = `Chef ${identity.name}`;
    }

    // Ensure company name is unique when multiple servers share the same domain
    const company =
      domainOccurrence === 0
        ? archetype.company
        : `${ALT_LAB_PREFIXES[(seed + i) % ALT_LAB_PREFIXES.length]} ${
            ALT_LAB_SUFFIXES[domain][(seed + i * 3) % ALT_LAB_SUFFIXES[domain].length]
          }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatarsInServer,
      cohortSeed,
      i
    );

    const status: ServerMember['status'] =
      i < 11 ? 'online' : i < 14 ? 'away' : 'offline';

    const city = identity.location.split(',')[0];
    const fullSuffix = ` Active in ${community.name} from ${city}.`;
    const shortSuffix = ` Active in ${community.name}.`;
    const citySuffix = ` Based in ${city}.`;
    const fitsBalancedLength = (len: number) => len <= 94 || (len >= 124 && len <= 138);
    const bioSuffix =
      domainOccurrence > 0
        ? fitsBalancedLength(archetype.bio.length + fullSuffix.length)
          ? fullSuffix
          : fitsBalancedLength(archetype.bio.length + shortSuffix.length)
          ? shortSuffix
          : fitsBalancedLength(archetype.bio.length + citySuffix.length)
          ? citySuffix
          : ''
        : '';

    const member: ServerMember = {
      id: `srv_${cacheKey.replace(/[^a-z0-9]/gi, '_')}_m${i + 1}_${slug.slice(0, 12)}`,
      name: displayName,
      avatar,
      status,
      role: archetype.role,
      company,
      headline: archetype.headline,
      bio: `${archetype.bio}${bioSuffix}`,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 84 + ((seed * 13) % 340),
      joinedDate: JOINED_MONTHS[(seed + i) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      verified: i < 11 || i % 2 === 0,
      openToConnect: i % 4 !== 3,
      sharedInterestsCount: 2 + ((seed + i) % 4),
    };

    members.push(member);
    rosterMemberByCanonName.set(identity.canonicalName, {
      ...member,
      almaMater: identity.almaMater,
      badge: archetype.badge,
      domain,
    });
  }

  serverMembersCache.set(cacheKey, members);
  return members;
}

const ALL_DOMAINS: RosterDomain[] = [
  'ml', 'deeplearning', 'space', 'robotics', 'physics', 'gaming', 'travel',
  'music', 'art', 'startups', 'greentech', 'cyber', 'chess', 'culinary',
  'cinema', 'biotech', 'opensource',
];

/**
 * Generates a strictly unique, non-overlapping list of Connection peers for each profile.
 * Opening Jennies, George, Anna, or any server member displays its own distinct set of connections.
 */
export function getUniqueConnectionsForProfile(
  profileId: string,
  profileName: string,
  count = 12
): Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }> {
  const ownerCanon = (profileName || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
  const key = ownerCanon || (profileId || '').trim().toLowerCase() || 'member';

  const existing = connectionsByProfileKey.get(key) ?? [];
  if (existing.length >= count) {
    return existing.slice(0, count);
  }

  const cohortSeed = stableHash(`connections::${key}`);
  const usedAvatars = new Set<string>(existing.map((p) => p.avatar));
  const peers: Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }> = [
    ...existing,
  ];

  for (let i = existing.length; i < count; i++) {
    let identity = claimNextIdentity(true);
    if (identity.canonicalName === ownerCanon) {
      identity = claimNextIdentity(true);
    }

    const domain = ALL_DOMAINS[(cohortSeed + i * 3) % ALL_DOMAINS.length];
    const archetypes = DOMAIN_ARCHETYPES[domain];
    const archetype = archetypes[(cohortSeed + i * 5) % archetypes.length];
    const seed = stableHash(`conn::${key}::${identity.canonicalName}`);

    const displayName =
      (domain === 'physics' || domain === 'biotech' || domain === 'space') && i % 4 === 0
        ? `Dr. ${identity.name}`
        : identity.name;

    const company = `${ALT_LAB_PREFIXES[(seed + i * 2) % ALT_LAB_PREFIXES.length]} ${
      ALT_LAB_SUFFIXES[domain][(seed + i) % ALT_LAB_SUFFIXES[domain].length]
    }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatars,
      cohortSeed + 19,
      i
    );

    const status: ServerMember['status'] =
      i % 4 === 3 ? 'away' : i % 7 === 6 ? 'offline' : 'online';

    const peer: ServerMember & { almaMater: string; badge: string; domain: RosterDomain } = {
      id: `conn_${stableHash(key).toString(36)}_${i + 1}_${slug.slice(0, 10)}`,
      name: displayName,
      avatar,
      status,
      role: archetype.role,
      company,
      headline: `${archetype.role} @ ${company} · ${archetype.headline}`,
      bio: archetype.bio,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 92 + ((seed * 17) % 310),
      joinedDate: JOINED_MONTHS[(seed + i) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      almaMater: identity.almaMater,
      badge: archetype.badge,
      domain,
    };

    peers.push(peer);
    rosterMemberByCanonName.set(identity.canonicalName, peer);
  }

  connectionsByProfileKey.set(key, peers);
  return peers;
}

export function findRosterMemberByName(
  name: string
): (ServerMember & { almaMater?: string; badge?: string; domain?: RosterDomain }) | undefined {
  const canon = (name || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
  if (!canon) return undefined;
  return rosterMemberByCanonName.get(canon);
}

const ROLE_VARIATION_PREFIXES = [
  'Senior',
  'Lead',
  'Principal',
  'Staff',
  'Independent',
  'Applied',
  'Associate',
  'Founding',
];

/**
 * Generates a strictly unique, 100% domain-relevant cohort of `count` ServerMembers
 * (supporting 10 to 100+ peers) interleaved across the matched `domains`.
 */
export function generateRelevantDomainMembers(params: {
  domains: RosterDomain[];
  count: number;
  seedKey: string;
}): ServerMember[] {
  const { domains, seedKey } = params;
  const safeDomains: RosterDomain[] = domains.length > 0 ? domains : ['startups'];
  const safeCount = Math.max(1, Math.min(500, Math.round(params.count)));

  const cohortSeed = stableHash(`ai_cohort::${seedKey}`);
  const bankLen = IDENTITY_BANK.length;
  const startIdx = cohortSeed % bankLen;
  const stride = 17; // coprime to bank length for broad geographic & name diversity

  const seenCanon = new Set<string>();
  const usedAvatars = new Set<string>();
  const members: ServerMember[] = [];
  const domainCounts = new Map<RosterDomain, number>();

  for (let step = 0; members.length < safeCount && step < bankLen; step++) {
    const identity = IDENTITY_BANK[(startIdx + step * stride) % bankLen];
    if (seenCanon.has(identity.canonicalName) || RESERVED_CORE_NAMES.has(identity.canonicalName)) {
      continue;
    }
    seenCanon.add(identity.canonicalName);

    const idx = members.length;
    const domain = safeDomains[idx % safeDomains.length];
    const domainIdx = domainCounts.get(domain) || 0;
    domainCounts.set(domain, domainIdx + 1);

    const archetypes = DOMAIN_ARCHETYPES[domain];
    const archetype = archetypes[(domainIdx + (cohortSeed % archetypes.length)) % archetypes.length];
    const pass = Math.floor(domainIdx / archetypes.length);
    const seed = stableHash(`${seedKey}::${identity.canonicalName}::${idx}`);

    let displayName = identity.name;
    if (
      (domain === 'physics' || domain === 'biotech' || domain === 'space' || domain === 'ml') &&
      domainIdx % 5 === 1
    ) {
      displayName = `Dr. ${identity.name}`;
    } else if (domain === 'chess' && domainIdx === 0) {
      displayName = `GM ${identity.name}`;
    } else if (domain === 'culinary' && domainIdx % 5 === 0) {
      displayName = `Chef ${identity.name}`;
    }

    let role = archetype.role;
    if (pass > 0 && !/^(senior|lead|principal|staff|chief|head|vp|director|independent|applied|associate|founding)\b/i.test(role)) {
      const prefix = ROLE_VARIATION_PREFIXES[(seed + pass) % ROLE_VARIATION_PREFIXES.length];
      role = `${prefix} ${role}`;
    }

    const company =
      pass === 0
        ? archetype.company
        : `${ALT_LAB_PREFIXES[(seed + pass * 3) % ALT_LAB_PREFIXES.length]} ${
            ALT_LAB_SUFFIXES[domain][(seed + domainIdx) % ALT_LAB_SUFFIXES[domain].length]
          }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatars,
      cohortSeed + 31,
      idx
    );

    const status: ServerMember['status'] =
      idx % 5 === 4 ? 'away' : idx % 9 === 8 ? 'offline' : 'online';

    const member: ServerMember = {
      id: `ai_m_${cohortSeed.toString(36)}_${idx + 1}_${slug.slice(0, 10)}`,
      name: displayName,
      avatar,
      status,
      role,
      company,
      headline: `${role} · ${company}`,
      bio: archetype.bio,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 72 + ((seed * 13) % 360),
      joinedDate: JOINED_MONTHS[(seed + idx) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      verified: idx % 3 !== 2,
      openToConnect: idx % 4 !== 3,
      sharedInterestsCount: 2 + ((seed + idx) % 4),
    };

    members.push(member);
    if (!rosterMemberByCanonName.has(identity.canonicalName)) {
      rosterMemberByCanonName.set(identity.canonicalName, {
        ...member,
        almaMater: identity.almaMater,
        badge: archetype.badge,
        domain,
      });
    }
  }

  return members;
}

