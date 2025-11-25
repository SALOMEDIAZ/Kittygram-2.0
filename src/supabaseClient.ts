import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://beoaxngzvfcacyrsjaxl.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlb2F4bmd6dmZjYWN5cnNqYXhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4NzEwMDAsImV4cCI6MjA3ODQ0NzAwMH0.4OFQ0WUYFl45DqbiQE6ixBG5tgr2DHwN4kNVqYncsWg";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
