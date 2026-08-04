// Comprehensive Mock Data for JanSamvad AI Platform (Govt of India / Disaster & Mass Comm)

export const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', speakers: '128M+' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी', flag: '🇮🇳', speakers: '528M+' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🏛️', speakers: '44M+' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🏛️', speakers: '69M+' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🏛️', speakers: '81M+' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🏛️', speakers: '35M+' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🏛️', speakers: '83M+' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🏛️', speakers: '55M+' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🏛️', speakers: '33M+' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🏛️', speakers: '97M+' },
  { code: 'ur', name: 'Urdu', native: 'اردو', flag: '🏛️', speakers: '51M+' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🏛️', speakers: '37M+' }
];

export const USER_ROLES = [
  { id: 'admin', label: 'Super Admin', icon: 'ShieldAlert', color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20', desc: 'Full System Control & Emergency Override' },
  { id: 'officer', label: 'Government Officer', icon: 'Building2', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20', desc: 'State & National Level Campaign Management' },
  { id: 'district', label: 'District Collector / Magistrate', icon: 'MapPin', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20', desc: 'District Emergency Broadcast & Field Coordination' },
  { id: 'ngo', label: 'NGO / Relief Partner', icon: 'HeartHandshake', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', desc: 'Community Outreach & Volunteer Mobilization' },
  { id: 'public', label: 'Public User / Citizen', icon: 'UserCheck', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20', desc: 'Public Awareness Feeds & SOS Alerts' }
];

export const MOCK_CAMPAIGNS = [
  {
    id: 'CMP-2026-001',
    title: 'Severe Heatwave Alert & Health Advisory',
    category: 'Emergency',
    status: 'Active',
    audience: 'General Citizens (North & Central India)',
    targetCount: '45,000,000',
    reachedCount: '42,850,000',
    deliveryRate: 95.2,
    languages: ['Hindi', 'English', 'Marathi', 'Gujarati'],
    channels: ['SMS', 'WhatsApp', 'Telegram', 'IVR'],
    createdDate: '2026-08-01',
    scheduledDate: 'Immediate',
    district: 'Multi-State (Delhi, RJ, MP, UP)',
    author: 'National Disaster Management Authority (NDMA)',
    description: 'Urgent heatwave warnings and hydration protocols for vulnerable populations during peak afternoon hours.'
  },
  {
    id: 'CMP-2026-002',
    title: 'National Polio Immunization Drive 2026',
    category: 'Health',
    status: 'Scheduled',
    audience: 'Parents with children under 5 years',
    targetCount: '120,000,000',
    reachedCount: '0',
    deliveryRate: 0,
    languages: ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Bengali'],
    channels: ['SMS', 'WhatsApp', 'Social Media'],
    createdDate: '2026-08-03',
    scheduledDate: '2026-08-10',
    district: 'All 766 Districts',
    author: 'Ministry of Health & Family Welfare',
    description: 'Nationwide reminder campaign for pulse polio booster drops at local primary health centers.'
  },
  {
    id: 'CMP-2026-003',
    title: 'Coastal Storm Warning & Fishermen Evacuation',
    category: 'Disaster',
    status: 'Active',
    audience: 'Coastal Communities & Maritime Vessels',
    targetCount: '8,500,000',
    reachedCount: '8,410,000',
    deliveryRate: 98.9,
    languages: ['Tamil', 'Malayalam', 'Telugu', 'Bengali', 'Odia'],
    channels: ['SMS', 'IVR Voice', 'WhatsApp', 'Telegram'],
    createdDate: '2026-08-04',
    scheduledDate: 'Immediate',
    district: 'Bay of Bengal & Arabian Sea Coasts',
    author: 'Indian Meteorological Dept (IMD)',
    description: 'High-velocity wind and storm surge warning advising fishermen to return to coast immediately.'
  },
  {
    id: 'CMP-2026-004',
    title: 'PM-Kisan Direct Subsidy Transfer Alert',
    category: 'Agriculture',
    status: 'Completed',
    audience: 'Registered Farmers & Krishi Vigyan Kendra',
    targetCount: '85,000,000',
    reachedCount: '84,150,000',
    deliveryRate: 99.0,
    languages: ['Hindi', 'Punjabi', 'Marathi', 'Kannada', 'Telugu', 'Gujarati'],
    channels: ['SMS', 'WhatsApp'],
    createdDate: '2026-07-28',
    scheduledDate: '2026-07-30',
    district: 'Pan India Rural',
    author: 'Ministry of Agriculture',
    description: 'Confirmation alert for the 19th installment transfer under PM-Kisan Samman Nidhi.'
  },
  {
    id: 'CMP-2026-005',
    title: 'Dengue & Vector-Borne Disease Awareness',
    category: 'Health',
    status: 'Draft',
    audience: 'Urban & Peri-urban households',
    targetCount: '30,000,000',
    reachedCount: '0',
    deliveryRate: 0,
    languages: ['Hindi', 'English', 'Urdu', 'Bengali'],
    channels: ['WhatsApp', 'Social Media', 'Email'],
    createdDate: '2026-08-04',
    scheduledDate: '2026-08-08',
    district: 'Delhi-NCR & Mumbai Metropolitan',
    author: 'Municipal Corporation Emergency Cell',
    description: 'Clean water stagnant removal guidelines and symptom awareness to combat monsoon dengue outbreak.'
  }
];

export const MOCK_EMERGENCY_INCIDENTS = [
  {
    id: 'INC-991',
    title: 'Flash Flood Warning - Teesta River Basin',
    state: 'Sikkim & West Bengal',
    severity: 'CRITICAL',
    time: '12 mins ago',
    affectedPop: '245,000',
    sosCount: 142,
    status: 'EVACUATION_IN_PROGRESS',
    coords: { lat: 27.33, lng: 88.61 }
  },
  {
    id: 'INC-992',
    title: 'Cyclone "Vayu" Landfall Watch',
    state: 'Gujarat Coast (Kutch & Dwarka)',
    severity: 'HIGH',
    time: '34 mins ago',
    affectedPop: '1,800,000',
    sosCount: 89,
    status: 'ALERT_LEVEL_3',
    coords: { lat: 22.24, lng: 68.96 }
  },
  {
    id: 'INC-993',
    title: 'Landslide Blockade - NH-44',
    state: 'Himachal Pradesh (Mandi)',
    severity: 'MEDIUM',
    time: '1 hour ago',
    affectedPop: '42,000',
    sosCount: 18,
    status: 'NDRF_DEPLOYED',
    coords: { lat: 31.7, lng: 76.93 }
  },
  {
    id: 'INC-994',
    title: 'Severe Heatwave Advisory (46°C+)',
    state: 'Rajasthan & Haryana',
    severity: 'HIGH',
    time: '2 hours ago',
    affectedPop: '12,500,000',
    sosCount: 31,
    status: 'ADVISORY_ACTIVE',
    coords: { lat: 26.91, lng: 75.78 }
  }
];

export const MOCK_USERS = [
  {
    id: 'USR-101',
    name: 'Rajesh Kumar, IAS',
    role: 'Admin',
    department: 'Ministry of Home Affairs / NDMA',
    email: 'rajesh.kumar@gov.in',
    phone: '+91 98765 43210',
    district: 'New Delhi (HQ)',
    status: 'Active',
    lastActive: 'Just now',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'USR-102',
    name: 'Dr. Priya Sharma',
    role: 'Government Officer',
    department: 'National Health Authority',
    email: 'priya.sharma@nha.gov.in',
    phone: '+91 98123 45678',
    district: 'Bengaluru Urban',
    status: 'Active',
    lastActive: '12m ago',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'USR-103',
    name: 'Anil Deshmukh, IAS',
    role: 'District Officer',
    department: 'District Magistrate Office',
    email: 'dm.pune@maharashtra.gov.in',
    phone: '+91 99887 76655',
    district: 'Pune District',
    status: 'Active',
    lastActive: '1h ago',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'USR-104',
    name: 'Sunita Menon',
    role: 'NGO Partner',
    department: 'Red Cross Society India',
    email: 'sunita@redcross.org.in',
    phone: '+91 97112 23344',
    district: 'Thiruvananthapuram',
    status: 'Active',
    lastActive: '3h ago',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'USR-105',
    name: 'Venkatesh Rao',
    role: 'Public User',
    department: 'Citizen Alert Sentinel',
    email: 'venkat.rao@gmail.com',
    phone: '+91 94455 66778',
    district: 'Hyderabad',
    status: 'Inactive',
    lastActive: '2 days ago',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
  }
];

export const MOCK_WEATHER_WARNINGS = [
  { id: 'W-01', region: 'Assam & Meghalaya', alert: 'Red Alert: Heavy Rainfall & River Overflow', temp: '26°C', humidity: '92%' },
  { id: 'W-02', region: 'Vidarbha & Marathwada', alert: 'Orange Alert: Severe Heatwave (45.8°C)', temp: '45°C', humidity: '28%' },
  { id: 'W-03', region: 'Uttarakhand (Chamoli)', alert: 'Yellow Alert: Cloudburst & Landslide Warning', temp: '18°C', humidity: '85%' },
  { id: 'W-04', region: 'Odisha Coast', alert: 'Orange Alert: High Tidal Surge & Squally Winds', temp: '31°C', humidity: '88%' }
];

export const MOCK_ANALYTICS_DATA = {
  dailyReach: [
    { day: 'Mon', SMS: 12.4, WhatsApp: 18.2, Telegram: 4.1, IVR: 2.8 },
    { day: 'Tue', SMS: 14.1, WhatsApp: 22.5, Telegram: 5.6, IVR: 3.2 },
    { day: 'Wed', SMS: 18.9, WhatsApp: 28.1, Telegram: 7.2, IVR: 4.5 },
    { day: 'Thu', SMS: 24.5, WhatsApp: 35.8, Telegram: 9.8, IVR: 6.1 },
    { day: 'Fri', SMS: 31.2, WhatsApp: 42.0, Telegram: 12.4, IVR: 8.9 },
    { day: 'Sat', SMS: 28.4, WhatsApp: 39.5, Telegram: 11.0, IVR: 7.4 },
    { day: 'Sun', SMS: 35.8, WhatsApp: 48.2, Telegram: 15.3, IVR: 10.2 }
  ],
  languageShare: [
    { name: 'Hindi', value: 42, color: '#2563EB' },
    { name: 'English', value: 18, color: '#06B6D4' },
    { name: 'Bengali', value: 9, color: '#16A34A' },
    { name: 'Marathi', value: 8, color: '#F59E0B' },
    { name: 'Telugu', value: 7, color: '#8B5CF6' },
    { name: 'Tamil', value: 6, color: '#EC4899' },
    { name: 'Others', value: 10, color: '#64748B' }
  ],
  deliveryRateByChannel: [
    { channel: 'WhatsApp', success: 98.4, failed: 1.6 },
    { channel: 'SMS', success: 94.8, failed: 5.2 },
    { channel: 'Telegram', success: 99.1, failed: 0.9 },
    { channel: 'IVR Voice Call', success: 89.5, failed: 10.5 },
    { channel: 'Email', success: 96.2, failed: 3.8 }
  ]
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Emergency Override Activated',
    desc: 'NDMA triggered high-priority flash flood broadcast in Sikkim.',
    time: '5 mins ago',
    type: 'emergency',
    read: false
  },
  {
    id: 2,
    title: 'Campaign Delivery Completed',
    desc: 'PM-Kisan Alert reached 84.1M farmers across 18 states.',
    time: '2 hours ago',
    type: 'success',
    read: false
  },
  {
    id: 3,
    title: 'New AI Model Deployed',
    desc: 'JanSamvad Translation Engine v4.2 updated with local Odia & Maithili dialects.',
    time: '5 hours ago',
    type: 'info',
    read: true
  },
  {
    id: 4,
    title: 'SMS Gateway Quota Warning',
    desc: 'BSNL National SMS Gateway at 82% daily limit capacity.',
    time: '1 day ago',
    type: 'warning',
    read: true
  }
];

export const MOCK_FAQ = [
  {
    q: 'How does JanSamvad AI achieve 99.8% translation accuracy for Indian dialects?',
    a: 'JanSamvad AI leverages a specialized transformer architecture fine-tuned on official Indian Government gazettes, meteorological terminology, and rural colloquial speech datasets validated by AI4Bharat and CDAC.'
  },
  {
    q: 'Can Emergency Alerts bypass cellular network congestion?',
    a: 'Yes. JanSamvad AI integrates directly with C-DOT Common Alerting Protocol (CAP), utilizing Cell Broadcast Service (CBS) to push instant loud alert tones directly to mobile handsets without relying on traditional SMS queues.'
  },
  {
    q: 'What channels are supported for mass broadcast?',
    a: 'The platform supports SMS, WhatsApp Business API, Telegram Bots, Automated IVR Voice Calls in local accents, Email, Govt Social Media accounts, and Cell Broadcast emergency towers.'
  },
  {
    q: 'How is data privacy and citizen security maintained?',
    a: 'All data is hosted securely in MeitY-empanelled Cloud Data Centers in India (NIC/STPI) adhering to DPDP Act 2023, ISO 27001, and end-to-end encryption.'
  }
];
