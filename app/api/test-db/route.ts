import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Test 1: Fetch categories (should have 11 seeded)
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*');

    if (categoriesError) {
      return NextResponse.json(
        { 
          success: false, 
          error: categoriesError.message,
          hint: 'Make sure migration was applied with: npx supabase db reset'
        },
        { status: 500 }
      );
    }

    // Test 2: Fetch accounts (should be empty)
    const { data: accounts, error: accountsError } = await supabase
      .from('accounts')
      .select('*');

    if (accountsError) {
      return NextResponse.json(
        { success: false, error: accountsError.message },
        { status: 500 }
      );
    }

    // Test 3: Fetch transactions (should be empty)
    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('*');

    if (transactionsError) {
      return NextResponse.json(
        { success: false, error: transactionsError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '✅ Database connection successful!',
      tables: {
        categories: {
          count: categories?.length || 0,
          sample: categories?.slice(0, 3).map(c => ({ name: c.name, icon: c.icon, type: c.type }))
        },
        accounts: {
          count: accounts?.length || 0
        },
        transactions: {
          count: transactions?.length || 0
        }
      }
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: String(error),
        hint: 'Check your .env.local file has correct Supabase credentials'
      },
      { status: 500 }
    );
  }
}
