// Configuración de conexión a Supabase - Amauta Digital
const SUPABASE_URL = "https://wgrqjiehtdzjiekhcjwm.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_hPdYH9__FLzBr69k3SszZA_cxBZft9S";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
