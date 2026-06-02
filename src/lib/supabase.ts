import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://auqhjroxwpctfzgpgjzo.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjJmYjJmZGU0LWJlM2EtNGE1Yy1hY2Q1LTRlM2I0NjUxN2NhYiJ9.eyJwcm9qZWN0SWQiOiJhdXFoanJveHdwY3RmemdwZ2p6byIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzgwNDI2NjA2LCJleHAiOjIwOTU3ODY2MDYsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.FtEPz1_nNYJmFkYgnBMlHm_G4TNgwkhx3Z_-A9iJlvc';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };