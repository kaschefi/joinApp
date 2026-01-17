// frontend/translations.js
const translations = {
    de: {
        //        --- HomePage---
        // Navbar
        "nav_events": "Events",
        "nav_categories": "Kategorien",
        "nav_create_event": "Event erstellen",
        "nav_profile": "Profil",
        "nav_login": "Login",
        "nav_signup": "Registrieren",
        "nav_logout": "Logout",
        "nav_hello": "Hallo, {username}!",

        // Hero Section
        "hero_title": "Finde Events.<br />Triff Menschen.<br />Erlebe mehr.",
        "hero_subtitle": "Entdecke Events in deiner Nähe oder erstelle dein eigenes und vernetze dich mit neuen Leuten.",
        "btn_discover_events": "Events entdecken",
        "btn_hero_create": "Event erstellen",
        "search_placeholder": "Nach Events suchen...",

        // Categories
        "section_categories": "KATEGORIEN",
        "cat_music": "Musik",
        "cat_sport": "Sport",
        "cat_gaming": "Gaming",
        "cat_learn": "Lernen",
        "cat_culture": "Kunst & Kultur",

        // Events Section
        "section_events": "EVENTS",
        "link_all_events": "Alle Events anzeigen →",
        "loading_events": "Events werden geladen...",
        "no_events_found": "Keine Events gefunden.",

        // Event Card (Dynamic)
        "btn_join": "Joinen",
        "btn_cancel": "Canceln",
        "btn_chat": "Chat",
        "btn_delete": "Löschen",
        "label_date": "Datum",
        "label_location": "Ort",
        "label_participants": "Teilnehmer",
        "label_price": "Preis",
        "label_duration": "Dauer",
        "free": "Gratis",

        // CTA Section
        "cta_title": "Du hast eine Idee für ein Event?",
        "cta_subtitle": "Erstelle dein eigenes Event und bring Leute zusammen.",
        "btn_cta_create": "Jetzt Event erstellen",
        //               --- events ---
        "events_title": "Alle <span class='accent'>Events</span>",
        "events_subtitle": "Entdecke spannende Erlebnisse in deiner Nähe.",
        "cat_all": "Alle Events",
        "btn_show_map": "Auf Karte anzeigen",
        "no_events_cat": "Keine Events in dieser Kategorie gefunden.",
        "error_fetch": "Fehler beim Abrufen der Events.",
        //              --- eventPage ---
        "event_details_title": "JoinApp - Event Details",
        "loading_details": "Lade Event-Details...",
        "label_time": "Uhrzeit",
        "label_organizer": "Organisator",
        "btn_edit": "Event bearbeiten",
        "btn_chat_room": "Zum Chatraum",
        "event_full": "Event ist voll",
        "cat_sport": "Sport",
        "cat_musik": "Musik",
        "cat_lernen": "Lernen",
        "cat_gaming": "Gaming",
        "cat_kunst_kultur": "Kunst & Kultur",

        // Alerts & Messages
        "alert_login_required": "Bitte logge dich ein, um einem Event beizutreten.",
        "alert_joined": "Du bist dem Event beigetreten!",
        "alert_join_error": "Fehler beim Beitreten.",
        "alert_left": "Du hast das Event verlassen.",
        "alert_leave_error": "Fehler beim Verlassen.",
        "alert_delete_confirm": "Willst du dieses Event wirklich löschen?",
        "alert_delete_success": "Event erfolgreich gelöscht.",
        "alert_delete_error": "Fehler beim Löschen des Events.",
        "alert_load_error": "Fehler beim Laden der Event-Details.",
        "heading_description": "Beschreibung",
        "heading_participants": "Wer ist dabei?",
        "calendar_invite_text": "<strong>Termin speichern!</strong> Füge das Event zu deinem Kalender hinzu.",
        "btn_google_cal": "Google Kalender",
        "heading_location": "Standort",
        "report_invite_text": "<strong>Helfe mit, JoinApp sicher zu halten</strong>, ist dir etwas aufgefallen? Wenn dieses Event gegen unsere Community-Richtlinien verstößt oder unangemessene Inhalte enthält, lass es uns bitte wissen.",
        "report_placeholder": "Grund für Meldung angeben...",
        "btn_report": "melden",
    },
    en: {
        //--- HomePage---
        // Navbar
        "nav_events": "Events",
        "nav_categories": "Categories",
        "nav_create_event": "Create Event",
        "nav_profile": "Profile",
        "nav_login": "Login",
        "nav_signup": "Sign Up",
        "nav_logout": "Logout",
        "nav_hello": "Hello, {username}!",

        // Hero Section
        "hero_title": "Find Events.<br />Meet People.<br />Experience More.",
        "hero_subtitle": "Discover events near you or create your own and connect with new people.",
        "btn_discover_events": "Discover Events",
        "btn_hero_create": "Create Event",
        "search_placeholder": "Search for events...",

        // Categories
        "section_categories": "CATEGORIES",
        "cat_music": "Music",
        "cat_sport": "Sports",
        "cat_gaming": "Gaming",
        "cat_learn": "Learning",
        "cat_culture": "Arts & Culture",

        // Events Section
        "section_events": "EVENTS",
        "link_all_events": "Show all events →",
        "loading_events": "Loading events...",
        "no_events_found": "No events found.",

        // Event Card (Dynamic)
        "btn_join": "Join",
        "btn_cancel": "Cancel",
        "btn_chat": "Chat",
        "btn_delete": "Delete",
        "label_date": "Date",
        "label_location": "Location",
        "label_participants": "Participants",
        "label_price": "Price",
        "label_duration": "Duration",
        "free": "Free",

        // CTA Section
        "cta_title": "Have an idea for an event?",
        "cta_subtitle": "Create your own event and bring people together.",
        "btn_cta_create": "Create Event Now",
        //--- events ---
        "events_title": "All <span class='accent'>Events</span>",
        "events_subtitle": "Discover exciting experiences near you.",
        "cat_all": "All Events",
        "btn_show_map": "Show on map",
        "no_events_cat": "No events found in this category.",
        "error_fetch": "Error fetching events.",
        //              --- eventPage ---
        "event_details_title": "JoinApp - Event Details",
        "loading_details": "Loading event details...",
        "label_time": "Time",
        "label_organizer": "Organizer",
        "btn_edit": "Edit Event",
        "btn_chat_room": "To Chat Room",
        "event_full": "Event is full",
        "cat_sport": "Sports",
        "cat_musik": "Music",
        "cat_lernen": "Learning",
        "cat_gaming": "Gaming",
        "cat_kunst_kultur": "Arts & Culture",

        // Alerts & Messages
        "alert_login_required": "Please log in to join an event.",
        "alert_joined": "You have joined the event!",
        "alert_join_error": "Error joining event.",
        "alert_left": "You have left the event.",
        "alert_leave_error": "Error leaving event.",
        "alert_delete_confirm": "Are you sure you want to delete this event?",
        "alert_delete_success": "Event successfully deleted.",
        "alert_delete_error": "Error deleting event.",
        "alert_load_error": "Error loading event details.",
        "heading_description": "Description",
        "heading_participants": "Who's coming?",
        "calendar_invite_text": "<strong>Save the date!</strong> Add this event to your calendar.",
        "btn_google_cal": "Google Calendar",
        "heading_location": "Location",
        "report_invite_text": "<strong>Help us keep JoinApp safe</strong>, did you notice something? If this event violates our community guidelines or contains inappropriate content, please let us know.",
        "report_placeholder": "Enter reason for reporting...",
        "btn_report": "report",
    }
};


// Global Translation Helper for JavaScript strings

window.i18n = (key, variables = {}) => {
    const lang = localStorage.getItem('joinapp_lang') || 'de';
    let text = translations[lang][key] || key;

    // Replace variables like {username}
    Object.keys(variables).forEach(varKey => {
        text = text.replace(`{${varKey}}`, variables[varKey]);
    });
    return text;
};


//Applies translations to all HTML elements with data-i18n attributes

window.applyTranslations = () => {
    const lang = localStorage.getItem('joinapp_lang') || 'de';

    // Update Text Content
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    // Update Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });
};

// Auto-run on load
document.addEventListener('DOMContentLoaded', window.applyTranslations);