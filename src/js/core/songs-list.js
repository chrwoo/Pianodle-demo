import { getSupabaseClient } from "./supabase.js";

export let songsList = null;

const supabaseClient = getSupabaseClient();

// return JSON structured object
export async function initSongList() {
    const { data, error } = await supabaseClient
        .from("songs")
        .select("id, title, composer, keywords");
        
    if (error || !data || data.length == 0) {
        console.log("Error fetching songs list: ", error);
        return;
    }

    songsList = data;
}