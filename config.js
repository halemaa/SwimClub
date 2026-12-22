// Fill in SUPABASE_URL and SUPABASE_KEY with the club's own Supabase project (see SETUP-GUIDE.md).
// Supabase: Project Settings -> API Keys. Use the Project URL and the "publishable" key
// (older projects call it the "anon public" key). NEVER put the "secret" or "service_role" key here.
window.SWIM_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
  SUPABASE_KEY: 'YOUR-PUBLISHABLE-KEY',
  COUNTRY_CODE: '254', // turns local numbers like 0712 345 678 into WhatsApp numbers (254 = Kenya)

  // Subscription licence: set by Halima Said. Changing or removing it breaks the licence terms.
  LICENSE: {
    ID:  '',
    URL: 'https://YOUR-LICENCE-PROJECT.supabase.co',
    KEY: 'YOUR-LICENCE-PUBLISHABLE-KEY'
  }
};
