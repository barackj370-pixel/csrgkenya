import { createClient } from '@supabase/supabase-js';

// Verify whether a given string is a valid HTTP/HTTPS URL and not a dummy placeholder
function isValidHttpUrl(str?: string | null): boolean {
  if (!str || typeof str !== 'string') return false;
  const trimmed = str.trim();
  if (
    !trimmed ||
    trimmed === 'your-supabase-url' ||
    trimmed.startsWith('your-') ||
    trimmed.includes('example.com')
  ) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidKey(key?: string | null): boolean {
  if (!key || typeof key !== 'string') return false;
  const trimmed = key.trim();
  return (
    trimmed.length > 20 &&
    !trimmed.includes('your-supabase-anon-key') &&
    !trimmed.startsWith('your-')
  );
}

const rawEnvUrl =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_SUPABASE_URL
    : typeof process !== 'undefined' && process.env
      ? process.env.VITE_SUPABASE_URL
      : undefined;

const rawEnvKey =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_SUPABASE_ANON_KEY
    : typeof process !== 'undefined' && process.env
      ? process.env.VITE_SUPABASE_ANON_KEY
      : undefined;

// Only use real Supabase if both URL and Key are genuinely valid
const isRealConfigProvided = isValidHttpUrl(rawEnvUrl) && isValidKey(rawEnvKey);

// ==========================================
// In-Memory & LocalStorage Mock Database
// ==========================================
const DB_STORAGE_KEY = 'csrg_mock_db_v1';

interface MockDB {
  Ward: any[];
  User: any[];
  Issue: any[];
  Discussion: any[];
  Group: any[];
  Resolution: any[];
  AssemblyDocument: any[];
}

function getInitialMockDB(): MockDB {
  const wards = [
    { id: 'ward-1', name: 'Kangemi', slug: 'kangemi', county: 'Nairobi', description: 'Nairobi County - Kangemi Ward' },
    { id: 'ward-2', name: 'Kitusuru', slug: 'kitusuru', county: 'Nairobi', description: 'Nairobi County - Kitusuru Ward' },
    { id: 'ward-3', name: 'Karura', slug: 'karura', county: 'Nairobi', description: 'Nairobi County - Karura Ward' },
    { id: 'ward-4', name: 'Mountain View', slug: 'mountain-view', county: 'Nairobi', description: 'Nairobi County - Mountain View Ward' },
    { id: 'ward-5', name: 'Parklands', slug: 'parklands', county: 'Nairobi', description: 'Nairobi County - Parklands Ward' },
    { id: 'ward-6', name: 'South Sakwa', slug: 'south-sakwa', county: 'Migori', description: 'Migori County - South Sakwa Ward' },
    { id: 'ward-7', name: 'Sikhendu', slug: 'sikhendu', county: 'Trans Nzoia', description: 'Trans Nzoia County - Sikhendu Ward' },
    { id: 'ward-8', name: 'Masaba', slug: 'masaba', county: 'Migori', description: 'Migori County - Masaba Ward' },
    { id: 'ward-9', name: 'Lumakanda', slug: 'lumakanda', county: 'Kakamega', description: 'Kakamega County - Lumakanda Ward' },
    { id: 'ward-10', name: 'Kabarnet', slug: 'kabarnet', county: 'Baringo', description: 'Baringo County - Kabarnet Ward' },
    { id: 'ward-11', name: 'Milimani', slug: 'milimani', county: 'Kisumu', description: 'Kisumu County - Milimani Ward' },
    { id: 'ward-12', name: 'Nakuru East', slug: 'nakuru-east', county: 'Nakuru', description: 'Nakuru County - Nakuru East Ward' },
    { id: 'ward-13', name: 'Thika Town', slug: 'thika-town', county: 'Kiambu', description: 'Kiambu County - Thika Town Ward' },
    { id: 'ward-14', name: 'Mavoko', slug: 'mavoko', county: 'Machakos', description: 'Machakos County - Mavoko Ward' },
    { id: 'ward-15', name: 'Imenti North', slug: 'imenti-north', county: 'Meru', description: 'Meru County - Imenti North Ward' },
    { id: 'ward-16', name: 'Nyali', slug: 'nyali', county: 'Mombasa', description: 'Mombasa County - Nyali Ward' },
    { id: 'ward-17', name: 'Eldoret Central', slug: 'eldoret-central', county: 'Uasin Gishu', description: 'Uasin Gishu County - Eldoret Central Ward' },
    { id: 'ward-18', name: 'Nyeri Town', slug: 'nyeri-town', county: 'Nyeri', description: 'Nyeri County - Nyeri Town Ward' },
    { id: 'ward-19', name: 'Garissa Central', slug: 'garissa-central', county: 'Garissa', description: 'Garissa County - Garissa Central Ward' },
    { id: 'ward-20', name: 'Lodwar Township', slug: 'lodwar-township', county: 'Turkana', description: 'Turkana County - Lodwar Township Ward' },
    { id: 'ward-21', name: 'Malindi Town', slug: 'malindi-town', county: 'Kilifi', description: 'Kilifi County - Malindi Town Ward' },
    { id: 'ward-22', name: 'Kisii Central', slug: 'kisii-central', county: 'Kisii', description: 'Kisii County - Kisii Central Ward' },
    { id: 'ward-23', name: 'Kakamega Central', slug: 'kakamega-central', county: 'Kakamega', description: 'Kakamega County - Kakamega Central Ward' },
    { id: 'ward-24', name: 'Vihiga Central', slug: 'vihiga-central', county: 'Vihiga', description: 'Vihiga County - Vihiga Central Ward' },
    { id: 'ward-25', name: 'Busia Central', slug: 'busia-central', county: 'Busia', description: 'Busia County - Busia Central Ward' },
    { id: 'ward-26', name: 'Alego Usonga', slug: 'alego-usonga', county: 'Siaya', description: 'Siaya County - Alego Usonga Ward' },
    { id: 'ward-27', name: 'Homa Bay Central', slug: 'homa-bay-central', county: 'Homa Bay', description: 'Homa Bay County - Homa Bay Central Ward' },
    { id: 'ward-28', name: 'Migori Central', slug: 'migori-central', county: 'Migori', description: 'Migori County - Migori Central Ward' },
  ];

  const users = [
    {
      id: 'user-admin-1',
      name: 'Platform Administrator',
      phone: '0700000000',
      email: 'admin@csrg.ke',
      // sha-256 for 'admin123'
      password: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
      role: 'ADMIN',
      wardId: null
    },
    {
      id: 'user-clerk-1',
      name: 'Ward Assembly Clerk',
      phone: '0711111111',
      email: 'clerk.kangemi@csrg.ke',
      // sha-256 for 'clerk123'
      password: 'a3630b8b8f6c82d33b0695f77f915e69ed7b0c5214062f8b870219845e069d30',
      role: 'CLERK',
      wardId: 'ward-1'
    }
  ];

  const discussions = wards.map((w, idx) => ({
    id: `disc-${idx + 1}`,
    title: `Citizen Assembly - ${w.name}`,
    description: `Discussing pressing community issues and wananchi proposals in ${w.name} Ward for the upcoming National Citizen Assembly on December 10, 2026.`,
    wardId: w.id,
    date: new Date(2026, 11, 10).toISOString(),
    status: 'OPEN',
    createdById: 'user-admin-1',
  })).concat([
    {
      id: 'disc-closed-1',
      title: 'Kangemi Ward Community Development Review 2025',
      description: 'Review of local development fund allocation and completed water piping infrastructure.',
      wardId: 'ward-1',
      date: new Date(2025, 10, 29).toISOString(),
      status: 'CLOSED',
      createdById: 'user-admin-1',
    }
  ]);

  // Registered food cooperative groups across wards
  const groups: any[] = [
    // 1. Kangemi Ward (Nairobi) - 2 Groups
    {
      id: 'grp-kangemi-food-coop',
      name: 'Kangemi Food Coop',
      wardId: 'ward-1',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Grassroots urban agroecology and smallholder food cooperative in Kangemi Ward. Holding joint mini-caucus today with New Kangemi Food Coop ahead of the December 10 National Assembly.',
      leaderName: 'Samuel Karanja',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0722 111 222',
      meetingDay: 'Saturday, 24th October 2026 (Joint Mini-Caucus)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Samuel Karanja (Convener), Jane Wanjiru, Michael Omondi, Beatrice Achieng',
      subTeams: []
    },
    {
      id: 'grp-new-kangemi-food-coop',
      name: 'New Kangemi Food Coop',
      wardId: 'ward-1',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Peasant and community food cooperative in New Kangemi area. Holding joint mini-caucus today with Kangemi Food Coop.',
      leaderName: 'Grace Nyambura',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0733 222 333',
      meetingDay: 'Saturday, 24th October 2026 (Joint Mini-Caucus)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Grace Nyambura (Convener), John Maina, Esther Nyokabi, Peter Kamau',
      subTeams: []
    },

    // 2. South Sakwa Ward (Migori) - 3 Groups
    {
      id: 'grp-south-sakwa-mariwa',
      name: 'Mariwa Food Coop',
      wardId: 'ward-6',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Grassroots peasant food cooperative in Mariwa, South Sakwa Ward (Migori County). Participating in the joint mini-caucus assembly with Utoma Widows and Mulo Food Coops.',
      leaderName: 'Pamela Auma',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0744 333 444',
      meetingDay: 'Tuesday, 10th November 2026 (Joint Mini-Caucus Assembly)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Pamela Auma (Convener), Tobias Otieno, Millicent Awuor, Kevin Ouma',
      subTeams: []
    },
    {
      id: 'grp-south-sakwa-utoma-widows',
      name: 'Utoma Widows Food Coop',
      wardId: 'ward-6',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Women peasant farmers and widows agroecology collective in Utoma, South Sakwa Ward (Migori County). Participating in the joint mini-caucus assembly with Mariwa and Mulo Food Coops.',
      leaderName: 'Eunice Atieno',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0755 444 555',
      meetingDay: 'Tuesday, 10th November 2026 (Joint Mini-Caucus Assembly)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Eunice Atieno (Convener & Widows Leader), Benta Akinyi, Margaret Adhiambo, Rose Awuor',
      subTeams: []
    },
    {
      id: 'grp-south-sakwa-mulo',
      name: 'Mulo Food Coop',
      wardId: 'ward-6',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Peasant agroecology cooperative in Mulo, South Sakwa Ward (Migori County). Participating in the joint mini-caucus assembly with Mariwa and Utoma Widows Food Coops.',
      leaderName: 'Kennedy Odhiambo',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0766 555 666',
      meetingDay: 'Tuesday, 10th November 2026 (Joint Mini-Caucus Assembly)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Kennedy Odhiambo (Convener), Maurice Ooko, Purity Anyango, George Onyango',
      subTeams: []
    },

    // 3. Masaba Ward (Migori) - 2 Groups
    {
      id: 'grp-masaba-angaza',
      name: 'Angaza Food Coop',
      wardId: 'ward-8',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Grassroots agroecology and peasant food sovereignty cooperative in Masaba Ward (Migori County). Holding joint mini-caucus assembly with Nyamagagana Food Coop.',
      leaderName: 'Peter Mogaka',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0777 666 777',
      meetingDay: 'Thursday, 5th November 2026 (Joint Mini-Caucus Assembly)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Peter Mogaka (Convener), Sarah Nyaboke, Jared Omwamba, Elizabeth Moraa',
      subTeams: []
    },
    {
      id: 'grp-masaba-nyamagagana',
      name: 'Nyamagagana Food Coop',
      wardId: 'ward-8',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Community peasant agroecology cooperative in Nyamagagana, Masaba Ward (Migori County). Holding joint mini-caucus assembly with Angaza Food Coop.',
      leaderName: 'Hellen Kemunto',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0788 777 888',
      meetingDay: 'Thursday, 5th November 2026 (Joint Mini-Caucus Assembly)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '4',
      members: 'Hellen Kemunto (Convener), Amos Nyachio, Teresia Kemuma, Bonface Mogaka',
      subTeams: []
    },

    // 4. Sikhendu Ward (Trans Nzoia) - Sibembe Food Coop
    {
      id: 'grp-sikhendu-sibembe',
      name: 'Sibembe Food Coop',
      wardId: 'ward-7',
      category: 'Agroecology & Food Sovereignty Cooperative',
      description: 'Grassroots food cooperative and peasant community caucus in Sibembe, Sikhendu Ward (Trans Nzoia County). Held 2-hour citizen mini-caucus on Tuesday, October 20, 2026 (10:00 AM – 12:00 PM) consolidating wananchi issues and resolutions for the December 10 National Assembly.',
      leaderName: 'Irene Nyongesa',
      leaderRole: 'Coop Leader & Convener',
      leaderPhone: '0712 345 678',
      meetingDay: 'Tuesday Oct 20, 2026 at 10:00 AM – 12:00 PM (2-Hour Citizen Deliberation)',
      meetingFrequency: 'Weekly Food Coop Caucus',
      memberCount: '6',
      members: 'Irene Nyongesa (Group Leader & Convener), Mary Namisi, Peter Wafula, Consolata Akinyi, David Simiyu, Rose Nasike',
      subTeams: []
    }
  ];

  const issues: any[] = [];
  const resolutions: any[] = [];
  const assemblyDocuments: any[] = [];

  return {
    Ward: wards,
    User: users,
    Issue: issues,
    Discussion: discussions,
    Group: groups,
    Resolution: resolutions,
    AssemblyDocument: assemblyDocuments,
  };
}

function loadDB(): MockDB {
  const initial = getInitialMockDB();
  if (typeof window === 'undefined') {
    return initial;
  }
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      
      // Merge Wards: combine initial default wards with any custom wards in parsed.Ward
      const existingWardsMap = new Map<string, any>();
      for (const w of initial.Ward) {
        const key = (w.slug || w.name || '').trim().toLowerCase();
        existingWardsMap.set(key, w);
      }
      if (Array.isArray(parsed.Ward)) {
        for (const w of parsed.Ward) {
          const key = (w.slug || w.name || '').trim().toLowerCase();
          if (key) {
            existingWardsMap.set(key, { ...(existingWardsMap.get(key) || {}), ...w });
          }
        }
      }
      parsed.Ward = Array.from(existingWardsMap.values());

      // Merge Groups: combine initial default groups with any custom groups in parsed.Group
      const existingGroupsMap = new Map<string, any>();
      for (const g of initial.Group) {
        existingGroupsMap.set(g.id, g);
      }
      if (Array.isArray(parsed.Group)) {
        for (const g of parsed.Group) {
          if (g && g.id) {
            existingGroupsMap.set(g.id, { ...(existingGroupsMap.get(g.id) || {}), ...g });
          }
        }
      }
      parsed.Group = Array.from(existingGroupsMap.values());

      if (!parsed.User) parsed.User = initial.User;
      if (!parsed.Discussion) parsed.Discussion = initial.Discussion;
      if (!parsed.Issue) parsed.Issue = [];
      if (!parsed.Resolution) parsed.Resolution = [];
      if (!parsed.AssemblyDocument) parsed.AssemblyDocument = [];

      return parsed as MockDB;
    }
  } catch (e) {
    console.warn('Failed to load mock DB from localStorage:', e);
  }
  return initial;
}


function saveDB(db: MockDB) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.warn('Failed to save mock DB to localStorage:', e);
  }
}

// Helper to populate relations
function expandRelations(tableName: string, row: any, db: MockDB) {
  const item = { ...row };
  if (tableName === 'Ward') {
    item.issues = db.Issue.filter((i) => i.wardId === item.id);
    item.discussions = db.Discussion.filter((d) => d.wardId === item.id);
    const isSikhendu = item.slug === 'sikhendu' || item.name?.toLowerCase() === 'sikhendu' || item.id === 'ward-7' || item.slug === 'shikendu';
    item.groups = db.Group.filter((g) => {
      if (g.wardId === item.id) return true;
      if (isSikhendu && (g.id === 'grp-sikhendu-sibembe' || g.id === 'grp-shikendu-sibembe' || g.name?.toLowerCase().includes('sibembe'))) {
        return true;
      }
      return false;
    });
    item._count = {
      issues: item.issues.length,
      discussions: item.discussions.length,
      groups: item.groups.length,
      users: db.User.filter((u) => u.wardId === item.id).length
    };
  } else if (tableName === 'Issue') {
    item.ward = db.Ward.find((w) => w.id === item.wardId) || null;
  } else if (tableName === 'Discussion') {
    item.ward = db.Ward.find((w) => w.id === item.wardId) || null;
    item.resolutions = db.Resolution.filter((r) => r.discussionId === item.id);
  } else if (tableName === 'Group') {
    item.ward = db.Ward.find((w) => w.id === item.wardId) || null;
  } else if (tableName === 'AssemblyDocument') {
    item.ward = db.Ward.find((w) => w.id === item.wardId) || null;
  }
  return item;
}

class MockQueryBuilder implements PromiseLike<{ data: any; error: any }> {
  private tableName: string;
  private selectColumns: string = '*';
  private filters: Array<{ col: string; op: string; val: any }> = [];
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private mutateData: any = null;
  private isSingle: boolean = false;
  private isMaybeSingle: boolean = false;
  private limitCount?: number;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(columns: string = '*') {
    this.selectColumns = columns;
    return this;
  }

  insert(data: any) {
    this.action = 'insert';
    this.mutateData = Array.isArray(data) ? data : [data];
    return this;
  }

  update(data: any) {
    this.action = 'update';
    this.mutateData = data;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  eq(col: string, val: any) {
    this.filters.push({ col, op: 'eq', val });
    return this;
  }

  neq(col: string, val: any) {
    this.filters.push({ col, op: 'neq', val });
    return this;
  }

  private orderRules: Array<{ col: string; ascending: boolean }> = [];

  order(col: string, options?: { ascending?: boolean }) {
    this.orderRules.push({ col, ascending: options?.ascending !== false });
    return this;
  }

  limit(n: number) {
    this.limitCount = n;
    return this;
  }

  single(): Promise<{ data: any; error: any }> {
    this.isSingle = true;
    return this.execute();
  }

  maybeSingle(): Promise<{ data: any; error: any }> {
    this.isMaybeSingle = true;
    return this.execute();
  }

  async execute(): Promise<{ data: any; error: any }> {
    const db = loadDB();
    if (!(db as any)[this.tableName]) {
      (db as any)[this.tableName] = [];
    }
    const table: any[] = (db as any)[this.tableName];

    if (this.action === 'insert') {
      const inserted: any[] = [];
      const newItems = Array.isArray(this.mutateData) ? this.mutateData : [this.mutateData];
      for (const item of newItems) {
        if (this.tableName === 'Ward') {
          const itemSlug = (item.slug || item.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const itemName = (item.name || '').trim().toLowerCase();
          const existingWard = table.find((w: any) => 
            ((w.slug || '').trim().toLowerCase() === itemSlug) ||
            ((w.name || '').trim().toLowerCase() === itemName)
          );
          if (existingWard) {
            inserted.push(existingWard);
            continue;
          }
        }

        if (this.tableName === 'User') {
          const isIrene = item.name && item.name.toLowerCase().includes('irene');
          if (isIrene) {
            const existingIrene = table.find((u: any) => 
              (u.name && u.name.toLowerCase().includes('irene')) || 
              (item.phone && u.phone === item.phone)
            );
            if (existingIrene) {
              existingIrene.password = item.password;
              if (item.phone) existingIrene.phone = item.phone;
              if (item.village) existingIrene.village = item.village;
              existingIrene.role = 'CITIZEN';
              existingIrene.name = 'Irene Nyongesa';
              existingIrene.organizationName = 'Sibembe Food Coop';
              
              // Ensure Sikhendu ward is assigned
              const sikhenduWard = (db.Ward || []).find((w: any) => 
                (w.slug && (w.slug.toLowerCase() === 'sikhendu' || w.slug.toLowerCase() === 'shikendu')) ||
                (w.name && (w.name.toLowerCase().includes('sikhendu') || w.name.toLowerCase().includes('shikendu')))
              );
              if (sikhenduWard) existingIrene.wardId = sikhenduWard.id;

              // Ensure Sibembe group links to Irene
              if (Array.isArray(db.Group)) {
                const sibembe = db.Group.find((g: any) => 
                  g.id === 'grp-sikhendu-sibembe' || 
                  g.id === 'grp-shikendu-sibembe' || 
                  g.name?.toLowerCase().includes('sibembe')
                );
                if (sibembe) {
                  sibembe.name = 'Sibembe Food Coop';
                  sibembe.leaderName = 'Irene Nyongesa';
                  sibembe.leaderRole = 'Coop Leader & Convener';
                }
              }

              inserted.push(existingIrene);
              continue;
            }
          }
        }

        const id = item.id || `${this.tableName.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const newItem = { ...item, id };
        table.push(newItem);
        inserted.push(newItem);
      }
      saveDB(db);
      if (this.isSingle) {
        return { data: expandRelations(this.tableName, inserted[0], db), error: null };
      }
      return { data: inserted.map((i) => expandRelations(this.tableName, i, db)), error: null };
    }

    if (this.action === 'update') {
      const updated: any[] = [];
      for (let i = 0; i < table.length; i++) {
        let match = true;
        for (const f of this.filters) {
          if (f.op === 'eq' && table[i][f.col] !== f.val) match = false;
          if (f.op === 'neq' && table[i][f.col] === f.val) match = false;
        }
        if (match) {
          table[i] = { ...table[i], ...this.mutateData };
          updated.push(table[i]);
        }
      }
      saveDB(db);
      if (this.isSingle) {
        return { data: updated[0] ? expandRelations(this.tableName, updated[0], db) : null, error: null };
      }
      return { data: updated.map((i) => expandRelations(this.tableName, i, db)), error: null };
    }

    if (this.action === 'delete') {
      const remaining = table.filter((row) => {
        for (const f of this.filters) {
          if (f.op === 'eq' && row[f.col] === f.val) return false;
          if (f.op === 'neq' && row[f.col] !== f.val) return false;
        }
        return true;
      });
      (db as any)[this.tableName] = remaining;
      saveDB(db);
      return { data: null, error: null };
    }

    // Default: 'select'
    let results = table.filter((row) => {
      for (const f of this.filters) {
        if (f.op === 'eq') {
          // Special handling for ward groups
          if (this.tableName === 'Group' && f.col === 'wardId') {
            const isSikhenduQuery = f.val === 'ward-7' || f.val === 'sikhendu' || f.val === 'shikendu';
            const isSibembeRow = row.id === 'grp-sikhendu-sibembe' || row.id === 'grp-shikendu-sibembe' || (row.name && row.name.toLowerCase().includes('sibembe'));
            if (isSikhenduQuery && isSibembeRow) {
              continue;
            }

            const isKangemiQuery = f.val === 'ward-1' || f.val === 'kangemi';
            const isKangemiRow = row.id === 'grp-kangemi-food-coop' || row.id === 'grp-new-kangemi-food-coop' || (row.name && row.name.toLowerCase().includes('kangemi'));
            if (isKangemiQuery && isKangemiRow) {
              continue;
            }

            const isSouthSakwaQuery = f.val === 'ward-6' || f.val === 'south-sakwa' || f.val?.toLowerCase().includes('sakwa');
            const isSakwaRow = row.id === 'grp-south-sakwa-mariwa' || row.id === 'grp-south-sakwa-utoma-widows' || row.id === 'grp-south-sakwa-mulo' || (row.name && (row.name.toLowerCase().includes('mariwa') || row.name.toLowerCase().includes('utoma') || row.name.toLowerCase().includes('mulo')));
            if (isSouthSakwaQuery && isSakwaRow) {
              continue;
            }

            const isMasabaQuery = f.val === 'ward-8' || f.val === 'masaba' || f.val === 'ward-masaba';
            const isMasabaRow = row.id === 'grp-masaba-angaza' || row.id === 'grp-masaba-nyamagagana' || (row.name && (row.name.toLowerCase().includes('angaza') || row.name.toLowerCase().includes('nyamagagana')));
            if (isMasabaQuery && isMasabaRow) {
              continue;
            }
          }
          if (row[f.col] !== f.val) return false;
        }
        if (f.op === 'neq' && row[f.col] === f.val) return false;
      }
      return true;
    });

    // Ward specific group filters to ensure exact group lists
    if (this.tableName === 'Group') {
      const kangemiFilter = this.filters.some(f => f.op === 'eq' && f.col === 'wardId' && (f.val === 'ward-1' || f.val === 'kangemi'));
      if (kangemiFilter) {
        results = results.filter(g => g.id === 'grp-kangemi-food-coop' || g.id === 'grp-new-kangemi-food-coop' || (g.name && g.name.toLowerCase().includes('kangemi')));
      }

      const sakwaFilter = this.filters.some(f => f.op === 'eq' && f.col === 'wardId' && (f.val === 'ward-6' || f.val === 'south-sakwa' || f.val?.toLowerCase().includes('sakwa')));
      if (sakwaFilter) {
        results = results.filter(g => g.id === 'grp-south-sakwa-mariwa' || g.id === 'grp-south-sakwa-utoma-widows' || g.id === 'grp-south-sakwa-mulo' || (g.name && (g.name.toLowerCase().includes('mariwa') || g.name.toLowerCase().includes('utoma') || g.name.toLowerCase().includes('mulo'))));
      }

      const masabaFilter = this.filters.some(f => f.op === 'eq' && f.col === 'wardId' && (f.val === 'ward-8' || f.val === 'masaba' || f.val === 'ward-masaba'));
      if (masabaFilter) {
        results = results.filter(g => g.id === 'grp-masaba-angaza' || g.id === 'grp-masaba-nyamagagana' || (g.name && (g.name.toLowerCase().includes('angaza') || g.name.toLowerCase().includes('nyamagagana'))));
      }
    }

    // Apply orderRules
    if (this.orderRules.length > 0) {
      results.sort((a, b) => {
        for (const rule of this.orderRules) {
          const valA = a[rule.col];
          const valB = b[rule.col];
          if (valA === valB) continue;
          if (valA === undefined || valA === null) return 1;
          if (valB === undefined || valB === null) return -1;
          if (typeof valA === 'boolean' && typeof valB === 'boolean') {
            const comp = valA === valB ? 0 : valA ? -1 : 1;
            return rule.ascending ? -comp : comp;
          }
          const comp = valA > valB ? 1 : -1;
          return rule.ascending ? comp : -comp;
        }
        return 0;
      });
    }

    if (this.limitCount !== undefined) {
      results = results.slice(0, this.limitCount);
    }

    const mapped = results.map((row) => expandRelations(this.tableName, row, db));

    if (this.isSingle) {
      if (mapped.length === 0) {
        return { data: null, error: new Error(`No record found in ${this.tableName}`) };
      }
      return { data: mapped[0], error: null };
    }

    if (this.isMaybeSingle) {
      return { data: mapped[0] || null, error: null };
    }

    return { data: mapped, error: null };
  }

  then<TResult1 = { data: any; error: any }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

// Create the fallback mock client
function createMockClient(): any {
  return {
    from: (tableName: string) => new MockQueryBuilder(tableName),
    auth: {
      signUp: async () => ({ data: { user: null, session: null }, error: null }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: null }),
      signOut: async () => ({ error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
    },
    storage: {
      from: () => ({
        upload: async () => ({ data: { path: '' }, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } })
      })
    }
  };
}

let clientInstance: any = null;

if (isRealConfigProvided) {
  try {
    clientInstance = createClient(rawEnvUrl!, rawEnvKey!);
    console.log('[CSRG Kenya] Successfully connected to live Supabase project:', rawEnvUrl);
  } catch (err) {
    console.warn('[AI Studio] Supabase client init failed, switching to local store:', err);
    clientInstance = createMockClient();
  }
} else {
  // If no genuine Supabase URL or credentials are provided, use reliable local store
  clientInstance = createMockClient();
}

export const isLiveSupabaseConnected = isRealConfigProvided;
export const supabase = clientInstance;
