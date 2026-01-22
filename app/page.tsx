'use client';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

const { data } = await supabase
  .from('test')  // Pick a table
  .select('*')           // Get all columns
  .limit(10);


console.log(data)// Get 10 rows

export default function Home() {

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h1>Hello</h1>
    </div>
  );
}
