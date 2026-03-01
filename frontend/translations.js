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
        "nav_map": "Karte",
        "nav_hello": "Hallo, {username}!",

        "hero_title": "Finde Events.<br />Triff Menschen.<br />Erlebe mehr.",
        "hero_subtitle": "Entdecke Events in deiner Nähe oder erstelle dein eigenes und vernetze dich mit neuen Leuten.",
        "btn_discover_events": "Events entdecken",
        "btn_hero_create": "Event erstellen",
        "search_placeholder": "Nach Events suchen...",

        "section_categories": "KATEGORIEN",
        "cat_music": "Musik",
        "cat_sport": "Sport",
        "cat_gaming": "Gaming",
        "cat_learn": "Lernen",
        "cat_culture": "Kunst & Kultur",

        "section_events": "EVENTS",
        "link_all_events": "Alle Events anzeigen →",
        "loading_events": "Events werden geladen...",
        "no_events_found": "Keine Events gefunden.",

        "btn_join": "Join",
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
        "search_results_for": "Ergebnisse für \"{term}\"",
        "search_loading": "Suche läuft...",
        "error_search": "Fehler bei der Suche.",
        "loading_events": "Lade Events...",
        "no_events_cat": "Keine Events in dieser Kategorie gefunden.",
        "error_fetch": "Fehler beim Abrufen der Events.",
        "no_results": "Keine Events gefunden.",
        "show-event": "event öffnen",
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
        "calendar_invite_text": "<strong>Termin speichern?</strong> Füge das Event zu deinem Kalender hinzu.",
        "btn_google_cal": "Google Kalender",
        "heading_location": "Standort",
        "report_invite_text": "<strong>Helfe mit, JoinApp sicher zu halten</strong>. Ist dir etwas aufgefallen? Wenn dieses Event gegen unsere Community-Richtlinien verstößt oder unangemessene Inhalte enthält, lass es uns bitte wissen.",
        "report_placeholder": "Grund für Meldung angeben...",
        "btn_report": "melden",
        //          --- Auth ---
        "auth_title": "JoinApp - Login & Registrierung",
        "tooltip_export_cal": "Klicken zum Kalender-Export",
        "tab_login": "Login",
        "tab_signup": "Registrieren",
        "login_welcome": "Willkommen zurück!",
        "signup_welcome": "Account erstellen",
        "label_email": "Email",
        "label_password": "Passwort",
        "label_username": "Username",
        "label_confirm_password": "Passwort bestätigen",
        "placeholder_email": "deine@email.de",
        "placeholder_password": "••••••••",
        "placeholder_username": "wähle einen Namen",
        "btn_login_submit": "Einloggen",
        "btn_signup_submit": "Registrieren",
        "switch_to_signup": "Noch keinen Account? <a href='#' id='auth-toggle'>Jetzt registrieren</a>",
        "switch_to_login": "Schon dabei? <a href='#' id='auth-toggle'>Jetzt einloggen</a>",
        "login_subtitle": "Logge dich ein, um Events zu erstellen.",
        "signup_subtitle": "Erstelle ein Konto, um Teil der Community zu werden.",
        "label_firstname": "Vorname",
        "label_lastname": "Nachname",
        "label_username": "Benutzername",
        "label_password": "Passwort",
        "btn_back": "Zurück",
        "success_login": "Login erfolgreich!",
        "success_signup": "Konto erfolgreich erstellt!",
        // Auth Alerts & Errors
        "error_fill_all": "Bitte fülle alle Felder aus.",
        "error_pw_match": "Passwörter stimmen nicht überein.",
        "error_login_failed": "Login fehlgeschlagen. Bitte prüfe deine Daten.",
        "error_signup_failed": "Registrierung fehlgeschlagen.",
        "error_generic_auth": "Ein Fehler ist aufgetreten. Bitte versuche es später erneut.",
        //                  --- create-event page ---
        "create_event_h1": "Neues Event erstellen",
        "create_event_p": "Fülle die Details aus, um dein Event zu veröffentlichen.",
        "label_title": "Titel des Events",
        "placeholder_title": "z.B. Beachvolleyball im Park",
        "label_category": "Kategorie",
        "category_select": "Kategorie wählen",
        "label_description": "Beschreibung",
        "placeholder_description": "Beschreibe, was dein Event besonders macht...",
        "label_tags": "Tags",
        "placeholder_tags": "z.B. Volleyball, Outdoor, ...",
        "tags_help": "Nur ein Wort pro Tag erlaubt!",
        "label_zip_city": "PLZ & Stadt",
        "placeholder_city": "1234 Stadt",
        "label_address": "Straße & Hausnummer",
        "label_date": "Datum",
        "label_time": "Uhrzeit",
        "label_max_participants": "Max. Teilnehmer",
        "placeholder_max_participants": "z.B. 10",
        "label_price": "Preis (in €)",
        "label_duration": "Dauer (Minuten)",
        "btn_create_submit": "Event erstellen",
        "status_saving": "Wird gespeichert...",
        "success_created": "Event erfolgreich erstellt!",
        "banner_title": "Bitte einloggen",
        "banner_text": "Du musst eingeloggt sein, um ein Event zu erstellen.",
        "banner_btn_login": "Zum Login",
        "banner_btn_back": "Zurück",
        //      --- edit event ---
        "edit_event_title": "JoinApp – Event bearbeiten",
        "edit_event_h1": "Event bearbeiten",
        "edit_event_p": "Aktualisiere die Details deines Events.",
        "btn_edit_submit": "Änderungen speichern",
        "success_updated": "Änderungen erfolgreich gespeichert!",
        //      --- profile ---
        "profile_title": "JoinApp – Profil",
        "profile_h1": "Mein Profil",
        "label_id": "ID",
        "label_role": "Rolle",
        "h2_change_username": "Username ändern",
        "placeholder_new_username": "Neuer Username",
        "placeholder_confirm_pw": "Passwort bestätigen",
        "h2_change_password": "Passwort ändern",
        "placeholder_old_password": "Altes Passwort",
        "placeholder_new_password": "Neues Passwort (min. 6)",
        "btn_save": "Speichern",
        "btn_delete_account": "Account löschen",
        "h2_joined_events": "Joined Events",
        "h2_favorites": "Favorites",
        "btn_reload": "Neu laden",
        "h2_admin_panel": "Admin Panel",
        "h3_statistics": "Statistiken",
        "h3_users": "Benutzer",
        "placeholder_search_users": "User suchen...",
        "msg_loading": "Lade...",
        "nofav_msg": "Keine Favorites gespeichert.",
        "msg_no_joined": "Du hast noch keine Events gejoined.",
        "msg_no_favs": "Keine Favorites gespeichert.",
        "confirm_delete_account": "Willst du deinen Account wirklich löschen?",
        "success_username_saved": "Username gespeichert ✅",
        "success_password_saved": "Passwort gespeichert ✅",
        "btn_view_details": "Details ansehen →"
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
        "nav_map": "Map View",
        "nav_hello": "Hello, {username}!",

        "hero_title": "Find Events.<br />Meet People.<br />Experience More.",
        "hero_subtitle": "Discover events near you or create your own and connect with new people.",
        "btn_discover_events": "Discover Events",
        "btn_hero_create": "Create Event",
        "search_placeholder": "Search for events...",

        "section_categories": "CATEGORIES",
        "cat_music": "Music",
        "cat_sport": "Sports",
        "cat_gaming": "Gaming",
        "cat_learn": "Learning",
        "cat_culture": "Arts & Culture",

        "section_events": "EVENTS",
        "link_all_events": "Show all events →",
        "loading_events": "Loading events...",
        "no_events_found": "No events found.",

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
        "search_results_for": "Results for \"{term}\"",
        "search_loading": "Search in progress...",
        "error_search": "Error during search.",
        "loading_events": "Loading events...",
        "no_events_cat": "No events found in this category.",
        "error_fetch": "Error fetching events.",
        "no_results": "No events found.",
        "show-event": "show event",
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
        "calendar_invite_text": "<strong>Save the date?</strong> Add this event to your calendar.",
        "btn_google_cal": "Google Calendar",
        "heading_location": "Location",
        "report_invite_text": "<strong>Help us keep JoinApp safe</strong>. did you notice something? If this event violates our community guidelines or contains inappropriate content, please let us know.",
        "report_placeholder": "Enter reason for reporting...",
        "btn_report": "report",
        //          --- Auth ---
        "auth_title": "JoinApp - Login & Sign Up",
        "tab_login": "Login",
        "tab_signup": "Sign Up",
        "login_welcome": "Welcome back!",
        "signup_welcome": "Create Account",
        "label_email": "Email",
        "label_password": "Password",
        "label_username": "Username",
        "label_confirm_password": "Confirm Password",
        "placeholder_email": "your@email.com",
        "placeholder_password": "••••••••",
        "placeholder_username": "choose a name",
        "btn_login_submit": "Log In",
        "btn_signup_submit": "Sign Up",
        "switch_to_signup": "Don't have an account? <a href='#' id='auth-toggle'>Register now</a>",
        "switch_to_login": "Already joined? <a href='#' id='auth-toggle'>Log in now</a>",
        "login_subtitle": "Log in to create and manage events.",
        "signup_subtitle": "Create an account to join the community.",
        "label_firstname": "First Name",
        "label_lastname": "Last Name",
        "label_username": "Username",
        "label_password": "Password",
        "btn_back": "Back",
        "success_login": "Login successful!",
        "success_signup": "Account created successfully!",


        // Auth Alerts & Errors
        "error_fill_all": "Please fill in all fields.",
        "error_pw_match": "Passwords do not match.",
        "error_login_failed": "Login failed. Please check your credentials.",
        "error_signup_failed": "Registration failed.",
        "error_generic_auth": "An error occurred. Please try again later.",
        //                  --- create-event page ---
        "create_event_h1": "Create New Event",
        "create_event_p": "Fill in the details to publish your event.",
        "label_title": "Event Title",
        "placeholder_title": "e.g. Beach Volleyball in the park",
        "label_category": "Category",
        "category_select": "Choose Category",
        "label_description": "Description",
        "placeholder_description": "Describe what makes your event special...",
        "label_tags": "Tags",
        "placeholder_tags": "e.g. Volleyball, Outdoor, ...",
        "tags_help": "Only one word per tag allowed!",
        "label_zip_city": "ZIP & City",
        "tooltip_export_cal": "Click to export to calendar",
        "placeholder_city": "1234 City",
        "label_address": "Street & House Number",
        "label_date": "Date",
        "label_time": "Time",
        "label_max_participants": "Max. Participants",
        "placeholder_max_participants": "e.g. 10",
        "label_price": "Price (in €)",
        "label_duration": "Duration (Minutes)",
        "btn_create_submit": "Create Event",
        "status_saving": "Saving...",
        "success_created": "Event created successfully!",
        "banner_title": "Please Log In",
        "banner_text": "You must be logged in to create an event.",
        "banner_btn_login": "To Login",
        "banner_btn_back": "Back",
        //      --- edit event ---
        "edit_event_title": "JoinApp – Edit Event",
        "edit_event_h1": "Edit Event",
        "edit_event_p": "Update your event details.",
        "btn_edit_submit": "Save Changes",
        "success_updated": "Changes saved successfully!",
        //      --- profile page ---
        "profile_title": "JoinApp – Profile",
        "profile_h1": "My Profile",
        "label_id": "ID",
        "label_role": "Role",
        "h2_change_username": "Change Username",
        "placeholder_new_username": "New Username",
        "placeholder_confirm_pw": "Confirm Password",
        "h2_change_password": "Change Password",
        "placeholder_old_password": "Old Password",
        "placeholder_new_password": "New Password (min. 6)",
        "btn_save": "Save",
        "btn_delete_account": "Delete Account",
        "h2_joined_events": "Joined Events",
        "h2_favorites": "Favorites",
        "btn_reload": "Reload",
        "h2_admin_panel": "Admin Panel",
        "h3_statistics": "Statistics",
        "h3_users": "Users",
        "placeholder_search_users": "Search users...",
        "msg_loading": "Loading...",
        "msg_no_joined": "You haven't joined any events yet.",
        "msg_no_favs": "No favorites saved.",
        "confirm_delete_account": "Do you really want to delete your account?",
        "success_username_saved": "Username saved ✅",
        "success_password_saved": "Password saved ✅",
        "nofav_msg": "No favorites saved.",
        "btn_view_details": "View details →"
    }
};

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

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) el.placeholder = translations[lang][key];
    });

    document.querySelectorAll('[data-i18n-tooltip]').forEach(el => {
        const key = el.getAttribute('data-i18n-tooltip');
        if (translations[lang][key]) {
            el.setAttribute('data-tooltip', translations[lang][key]);
        }
    });
};

document.addEventListener('DOMContentLoaded', window.applyTranslations);
