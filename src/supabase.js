import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://yoazxrgqaxjqcfmxbcmm.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvYXp4cmdxYXhqcWNmbXhiY21tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzODQ3MTEsImV4cCI6MjA5ODk2MDcxMX0.U1I7DZm4NYQRNO8-U2xWmAy6SLBmeKFW_bip4W6ON1c'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
