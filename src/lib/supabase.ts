import { createClient } from '@supabase/supabase-js';
import { mockData } from './mockData';

// Set this to true to use mock data instead of real Supabase
const USE_MOCK = true;

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

const realSupabase = createClient(supabaseUrl, supabaseKey);

class MockQueryBuilder {
  private data: any[];
  
  constructor(private table: string, initialData: any[]) {
    this.data = [...initialData];
  }

  select(columns?: string, options?: any) { return this; }
  
  eq(column: string, value: any) { 
    this.data = this.data.filter(item => item[column] === value);
    return this; 
  }
  
  in(column: string, values: any[]) {
    this.data = this.data.filter(item => values.includes(item[column]));
    return this;
  }
  
  ilike(column: string, value: string) {
    const search = value.replace(/%/g, '').toLowerCase();
    this.data = this.data.filter(item => String(item[column]).toLowerCase().includes(search));
    return this;
  }
  
  order(column: string, options?: any) { 
    const ascending = options?.ascending ?? true;
    this.data.sort((a, b) => {
      if (a[column] < b[column]) return ascending ? -1 : 1;
      if (a[column] > b[column]) return ascending ? 1 : -1;
      return 0;
    });
    return this; 
  }
  
  range(from: number, to: number) { 
    this.data = this.data.slice(from, to + 1);
    return this; 
  }
  
  single() { 
    return Promise.resolve({ data: this.data[0] || null, error: null }); 
  }
  
  then(resolve: any, reject: any) {
    return Promise.resolve({ data: this.data, count: this.data.length, error: null }).then(resolve, reject);
  }
  
  insert(data: any) { 
    return this; 
  }
  
  update(data: any) { 
    return this; 
  }
  
  delete() { 
    return this; 
  }
}

const mockSupabase = {
  auth: {
    getSession: async () => ({
      data: { session: { user: { id: 'mock-user-id', email: 'admin@mock.com' } } },
      error: null
    }),
    onAuthStateChange: (cb: any) => {
      cb('SIGNED_IN', { user: { id: 'mock-user-id', email: 'admin@mock.com' } });
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    signInWithPassword: async () => ({ data: { user: { id: 'mock-user-id' } }, error: null }),
    signOut: async () => ({ error: null }),
  },
  from: (table: string) => {
    const tableData = mockData[table as keyof typeof mockData] || [];
    return new MockQueryBuilder(table, tableData);
  },
  rpc: async (fn: string, params: any) => ({ data: null, error: null }),
  storage: {
    from: (bucket: string) => ({
      upload: async () => ({ error: null }),
      getPublicUrl: () => ({ data: { publicUrl: 'https://mock-url.com/file.png' } })
    })
  }
};

export const supabase = USE_MOCK ? (mockSupabase as any) : realSupabase;
