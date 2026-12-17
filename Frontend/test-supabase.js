/* global process */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.VITE_SUPABASE_URL || 'https://awpzxekqnfevkqbptqmi.supabase.co';
const supabaseAnonKey =
  process.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_mRt-tKUyRmlEh8LwJ9XEPw_KPpwcKah';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const regNumber = '421123107047';
  console.log('Checking for regNumber:', regNumber);

  const { data: student, error: studentError } = await supabase
    .from('student')
    .select('student_name')
    .eq('reg_no', regNumber)
    .maybeSingle();

  console.log('Student Data:', student);
  console.log('Student Error:', studentError);
}

test();
