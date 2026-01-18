-- schema.sql (dein Inhalt)
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS chat_messages;
DROP TABLE IF EXISTS participations;
DROP TABLE IF EXISTS report_events;
DROP TABLE IF EXISTS blacklisted_emails;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'REGISTERED_USER' CHECK (role IN ('REGISTERED_USER', 'ADMIN')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    organizer_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Sport', 'Musik', 'Lernen', 'Kunst & Kultur', 'Gaming')),
    event_date TIMESTAMP NOT NULL,
    location VARCHAR(255) NOT NULL,
    max_participants INT NOT NULL,
    price INT NOT NULL DEFAULT 0,
    duration INT NOT NULL DEFAULT 60,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    tags TEXT[] DEFAULT '{}',
    tickets_sent BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_organizer FOREIGN KEY (organizer_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE participations (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT unique_participation UNIQUE (user_id, event_id)
);

CREATE TABLE chat_messages (
    id SERIAL PRIMARY KEY,
    event_id INT NOT NULL,
    sender_id INT NOT NULL,
    message_text TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_chat_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE report_events (
    id SERIAL PRIMARY KEY,
    event_id INT NOT NULL,
    reporter_id INT NOT NULL,
    report_text TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_report_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_report_sender FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE blacklisted_emails (
    email VARCHAR(255) PRIMARY KEY,
    reason TEXT,
    blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE favorites (
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, event_id),
    CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_fav_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);

INSERT INTO users (username, first_name, last_name, email, password_hash, role) VALUES 
('admin_alice','Alice','Administrator','alice@example.com','$2b$10$L3rjthOCv3UPFN.X0hX/NeNNeETCP4dJk95b1wLH7P7MIwON9h4Zq','ADMIN'),
('bob_builder','Bob','Builder','bob@example.com','$2b$10$L3rjthOCv3UPFN.X0hX/NeNNeETCP4dJk95b1wLH7P7MIwON9h4Zq','REGISTERED_USER'),
('charlie_runner','Charlie','Runner','kaschefirad@gmail.com','$2b$10$L3rjthOCv3UPFN.X0hX/NeNNeETCP4dJk95b1wLH7P7MIwON9h4Zq','REGISTERED_USER'),
('diana_dev','Diana','Developer','diana@example.com','$2b$10$L3rjthOCv3UPFN.X0hX/NeNNeETCP4dJk95b1wLH7P7MIwON9h4Zq','REGISTERED_USER');

INSERT INTO events (organizer_id,title,description,category,event_date,location,latitude,longitude,max_participants,price,duration,tags) VALUES 
(1,'Sunday Soccer League','Friendly match in the Prater.','Sport','2026-12-01 10:00:00','Hauptallee 123',48.2045,16.4025,22,5,90,ARRAY['Outdoor','Teamwork','Competition']),
(2,'Javascript Workshop','Node.js basics for beginners.','Lernen','2026-12-05 18:00:00','Lindengasse 56',48.1995,16.3530,15,0,120,ARRAY['Coding','NodeJS','WebDev']),
(3,'Jazz Night','Live music at a classic venue.','Kunst & Kultur','2026-12-10 20:00:00','Riemergasse 11',48.2075,16.3755,50,20,180,ARRAY['LiveMusic','Evening','Atmospheric']),
(1,'Morning Yoga','Zen start in the park.','Sport','2026-12-02 07:00:00','Parkring 1',48.2055,16.3785,10,10,60,ARRAY['Wellness','Morning','Outdoor']);
-- DUMMY DATA FOR VIENNA EVENTS (10 PER CATEGORY)

-- SPORT
INSERT INTO events (organizer_id, title, description, category, event_date, location, latitude, longitude, max_participants, price, duration, tags) VALUES 
(1, 'Donauinsel Running Session', 'Morning run along the Danube.', 'Sport', '2026-03-10 08:00:00', 'Donauinsel, 1210 Wien', 48.2415, 16.3980, 30, 0, 60, ARRAY['Outdoor', 'Fitness']),
(2, 'Prater Bouldering', 'Indoor climbing at Blockfabrik.', 'Sport', '2026-03-12 18:30:00', 'Schloßhofer Str. 3, 1210 Wien', 48.2592, 16.3934, 10, 15, 120, ARRAY['Climbing', 'Indoor']),
(3, 'Volleyball in the Park', 'Casual volleyball at Türkenschanzpark.', 'Sport', '2026-03-15 15:00:00', 'Türkenschanzpark, 1180 Wien', 48.2351, 16.3338, 12, 0, 90, ARRAY['Social', 'Ball Games']),
(1, 'Yoga at Augarten', 'Hatha Yoga for all levels.', 'Sport', '2026-03-16 10:00:00', 'Obere Augartenstraße, 1020 Wien', 48.2255, 16.3768, 20, 10, 60, ARRAY['Zen', 'Outdoor']),
(4, 'Tennis Mixed Doubles', 'Meet at the WAC courts.', 'Sport', '2026-03-20 17:00:00', 'Rustenschacherallee 7, 1020 Wien', 48.2091, 16.4034, 4, 20, 60, ARRAY['Tennis', 'Sporty']),
(2, 'Schwimmtraining Stadthalle', 'Structured swimming drills.', 'Sport', '2026-03-22 07:00:00', 'Vogelweidplatz 14, 1150 Wien', 48.2025, 16.3331, 8, 8, 45, ARRAY['Swimming', 'EarlyBird']),
(3, 'Cycling Tour Lobau', 'Nature bike ride through the wetlands.', 'Sport', '2026-03-25 09:00:00', 'Dechantweg 10, 1220 Wien', 48.1834, 16.4955, 15, 0, 180, ARRAY['Nature', 'Biking']),
(1, 'Basketball Pick-up Game', '3v3 or 5v5 at the cage.', 'Sport', '2026-03-28 16:00:00', 'Mazzucco-Park, 1220 Wien', 48.2285, 16.4350, 15, 0, 120, ARRAY['Basketball', 'Street']),
(4, 'HIIT in the City', 'High intensity interval training.', 'Sport', '2026-04-01 18:00:00', 'Maria-Theresien-Platz, 1010 Wien', 48.2046, 16.3608, 25, 5, 45, ARRAY['Fitness', 'HIIT']),
(2, 'Table Tennis Tournament', 'Round robin at a local club.', 'Sport', '2026-04-05 19:00:00', 'Langegasse 30, 1080 Wien', 48.2111, 16.3515, 16, 5, 120, ARRAY['Indoor', 'Competition']);

-- MUSIK
INSERT INTO events (organizer_id, title, description, category, event_date, location, latitude, longitude, max_participants, price, duration, tags) VALUES 
(3, 'Open Mic Night', 'Share your songs at tunnel.', 'Musik', '2026-03-11 20:00:00', 'Florianigasse 39, 1080 Wien', 48.2128, 16.3503, 40, 0, 240, ARRAY['Live', 'Singing']),
(1, 'Techno Warehouse Rave', 'Underground techno beats.', 'Musik', '2026-03-14 23:00:00', 'Grellgasse 7, 1210 Wien', 48.2561, 16.4150, 200, 15, 420, ARRAY['Rave', 'Techno']),
(2, 'Classical Evening', 'String quartet playing Mozart.', 'Musik', '2026-03-18 19:00:00', 'Musikverein, 1010 Wien', 48.2013, 16.3725, 100, 45, 90, ARRAY['Classic', 'Elegant']),
(4, 'Jazz Jam Session', 'Bring your instrument and play.', 'Musik', '2026-03-21 21:00:00', 'Zieglergasse 24, 1070 Wien', 48.2001, 16.3468, 30, 5, 180, ARRAY['Jazz', 'Jam']),
(3, 'Indie Rock Concert', 'Local bands showcase.', 'Musik', '2026-03-27 20:00:00', 'Flex, 1010 Wien', 48.2181, 16.3701, 150, 12, 180, ARRAY['Rock', 'Indie']),
(1, 'Piano Solo Recital', 'Modern neo-classical piano.', 'Musik', '2026-04-02 19:30:00', 'Ehrbar Saal, 1040 Wien', 48.1945, 16.3712, 60, 25, 75, ARRAY['Piano', 'Calm']),
(2, 'Hip Hop Beats Workshop', 'Learn to produce music.', 'Musik', '2026-04-06 17:00:00', 'Siebensterngasse 31, 1070 Wien', 48.2018, 16.3533, 10, 30, 120, ARRAY['Production', 'HipHop']),
(4, 'Vinyl Listening Session', 'Deep house and vinyl culture.', 'Musik', '2026-04-10 18:00:00', 'Burggasse 24, 1070 Wien', 48.2038, 16.3545, 25, 0, 120, ARRAY['Vinyl', 'Electronic']),
(3, 'Folk Music Gathering', 'Traditional acoustic session.', 'Musik', '2026-04-12 16:00:00', 'Türkenschanzpark, 1180 Wien', 48.2351, 16.3338, 20, 0, 120, ARRAY['Acoustic', 'Folk']),
(1, 'Karaoke Madness', 'Sing your heart out.', 'Musik', '2026-04-15 21:00:00', 'Babenbergerstraße 7, 1010 Wien', 48.2033, 16.3630, 50, 0, 240, ARRAY['Fun', 'Singing']);

-- LERNEN
INSERT INTO events (organizer_id, title, description, category, event_date, location, latitude, longitude, max_participants, price, duration, tags) VALUES 
(4, 'Python for Data Science', 'Introduction to Pandas and Numpy.', 'Lernen', '2026-03-13 18:00:00', 'Favoritenstraße 11, 1040 Wien', 48.1951, 16.3698, 20, 0, 150, ARRAY['Coding', 'DataScience']),
(2, 'German Conversation Club', 'Improve your B1/B2 German.', 'Lernen', '2026-03-17 17:30:00', 'MuseumsQuartier, 1070 Wien', 48.2031, 16.3585, 15, 0, 90, ARRAY['Language', 'Social']),
(1, 'Digital Marketing Basics', 'SEO and Social Media intro.', 'Lernen', '2026-03-19 18:00:00', 'Wiedner Hauptstraße 10, 1040 Wien', 48.1965, 16.3685, 30, 10, 120, ARRAY['Marketing', 'Business']),
(3, 'Cooking Class: Vegan Thai', 'Learn to make Green Curry.', 'Lernen', '2026-03-24 18:30:00', 'Schottenfeldgasse 12, 1070 Wien', 48.2005, 16.3450, 8, 45, 180, ARRAY['Cooking', 'Vegan']),
(4, 'Public Speaking Workshop', 'Conquer your fear of stages.', 'Lernen', '2026-03-29 14:00:00', 'Universitätsring 1, 1010 Wien', 48.2131, 16.3598, 12, 20, 240, ARRAY['SoftSkills', 'Career']),
(2, 'Stock Market 101', 'Investing for beginners.', 'Lernen', '2026-04-03 18:00:00', 'Herrengasse 1, 1010 Wien', 48.2095, 16.3655, 40, 0, 90, ARRAY['Finance', 'Investing']),
(1, 'Photography Workshop', 'Master your DSLR/Mirrorless.', 'Lernen', '2026-04-07 10:00:00', 'Stephansplatz, 1010 Wien', 48.2085, 16.3731, 10, 50, 300, ARRAY['Photography', 'Art']),
(3, 'UI/UX Design Fundamentals', 'Learn Figma basics.', 'Lernen', '2026-04-11 17:00:00', 'Mariahilfer Straße 100, 1070 Wien', 48.1985, 16.3450, 15, 15, 120, ARRAY['Design', 'Figma']),
(4, 'History of Vienna Walk', 'Educational tour through the center.', 'Lernen', '2026-04-14 15:00:00', 'Michaelerplatz, 1010 Wien', 48.2081, 16.3652, 25, 10, 120, ARRAY['History', 'Tour']),
(2, 'Gardening on the Balcony', 'Urban gardening tips.', 'Lernen', '2026-04-18 11:00:00', 'Karmelitermarkt, 1020 Wien', 48.2175, 16.3775, 12, 5, 90, ARRAY['Urban', 'Nature']);

-- KUNST & KULTUR
INSERT INTO events (organizer_id, title, description, category, event_date, location, latitude, longitude, max_participants, price, duration, tags) VALUES 
(1, 'Museum Night', 'Guided tour through the Belvedere.', 'Kunst & Kultur', '2026-03-20 19:00:00', 'Prinz-Eugen-Straße 27, 1030 Wien', 48.1915, 16.3808, 40, 15, 120, ARRAY['Art', 'Museum']),
(2, 'Pottery Workshop', 'Hand-building with clay.', 'Kunst & Kultur', '2026-03-22 14:00:00', 'Westbahnstraße 18, 1070 Wien', 48.2015, 16.3445, 8, 60, 180, ARRAY['Craft', 'Creativity']),
(3, 'Poetry Slam', 'Spoken word competition.', 'Kunst & Kultur', '2026-03-26 20:00:00', 'Gumpendorfer Str. 67, 1060 Wien', 48.1968, 16.3501, 50, 8, 150, ARRAY['Literature', 'SpokenWord']),
(4, 'Street Art Walk', 'Discover graffiti in the 7th.', 'Kunst & Kultur', '2026-03-29 16:00:00', 'Neubaugasse, 1070 Wien', 48.2011, 16.3488, 20, 0, 90, ARRAY['StreetArt', 'Outdoor']),
(1, 'Abstract Painting Class', 'Express yourself on canvas.', 'Kunst & Kultur', '2026-04-02 18:30:00', 'Stieglitzgasse 2, 1120 Wien', 48.1815, 16.3325, 10, 40, 120, ARRAY['Painting', 'Art']),
(2, 'Vienna Film Festival Intro', 'Documentary screening.', 'Kunst & Kultur', '2026-04-05 19:00:00', 'Gartenbaukino, 1010 Wien', 48.2055, 16.3775, 100, 10, 150, ARRAY['Film', 'Culture']),
(3, 'Architecture of Otto Wagner', 'Walking tour of Art Nouveau.', 'Kunst & Kultur', '2026-04-08 14:00:00', 'Karlsplatz, 1040 Wien', 48.1995, 16.3705, 15, 12, 120, ARRAY['Architecture', 'History']),
(4, 'Wine & Paint', 'Sip wine and follow an artist.', 'Kunst & Kultur', '2026-04-12 18:00:00', 'Riemergasse 1, 1010 Wien', 48.2078, 16.3765, 15, 45, 150, ARRAY['Social', 'Painting']),
(1, 'Opera Behind the Scenes', 'Backstage tour of State Opera.', 'Kunst & Kultur', '2026-04-16 13:00:00', 'Opernring 2, 1010 Wien', 48.2025, 16.3691, 20, 15, 60, ARRAY['Opera', 'Backstage']),
(2, 'Modern Sculpture Expo', 'Local artist gallery opening.', 'Kunst & Kultur', '2026-04-20 18:00:00', 'Seilerstätte 16, 1010 Wien', 48.2051, 16.3745, 40, 0, 120, ARRAY['Gallery', 'Modern']);

-- GAMING
INSERT INTO events (organizer_id, title, description, category, event_date, location, latitude, longitude, max_participants, price, duration, tags) VALUES 
(4, 'D&D One Shot Session', 'Beginner friendly adventure.', 'Gaming', '2026-03-12 18:00:00', 'Otto-Bauer-Gasse 10, 1060 Wien', 48.1955, 16.3455, 6, 5, 240, ARRAY['Tabletop', 'RPG']),
(2, 'FIFA 26 Tournament', 'PS5 tournament at a bar.', 'Gaming', '2026-03-15 17:00:00', 'Praterstraße 10, 1020 Wien', 48.2135, 16.3815, 32, 10, 300, ARRAY['Esports', 'FIFA']),
(1, 'Board Game Night', 'Catan, Terraforming Mars & more.', 'Gaming', '2026-03-18 19:00:00', 'Laudongasse 10, 1080 Wien', 48.2125, 16.3525, 20, 0, 180, ARRAY['BoardGames', 'Social']),
(3, 'Retro Gaming Marathon', 'SNES and N64 classics.', 'Gaming', '2026-03-21 15:00:00', 'Kettenbrückengasse 10, 1050 Wien', 48.1975, 16.3585, 15, 5, 240, ARRAY['Retro', 'Nintendo']),
(4, 'League of Legends Watch Party', 'LEC finals live on big screen.', 'Gaming', '2026-03-24 16:00:00', 'Mariahilfer Str. 120, 1070 Wien', 48.1971, 16.3415, 50, 0, 240, ARRAY['Esports', 'LoL']),
(2, 'Magic: The Gathering Draft', 'Current set drafting.', 'Gaming', '2026-03-28 12:00:00', 'Alser Straße 22, 1090 Wien', 48.2155, 16.3515, 16, 15, 240, ARRAY['TCG', 'Magic']),
(1, 'VR Experience Showcase', 'Try the latest VR gear.', 'Gaming', '2026-04-02 17:00:00', 'Favoritenstraße 50, 1040 Wien', 48.1885, 16.3725, 10, 20, 120, ARRAY['VR', 'Tech']),
(3, 'Chess in the Cafe', 'Blitz chess matches.', 'Gaming', '2026-04-06 18:00:00', 'Museumsplatz 1, 1070 Wien', 48.2031, 16.3585, 20, 0, 120, ARRAY['Chess', 'Logic']),
(4, 'Escape Room Group', 'Solve the room in 60 mins.', 'Gaming', '2026-04-10 19:00:00', 'Landstraßer Hauptstraße 10, 1030 Wien', 48.2045, 16.3855, 6, 25, 60, ARRAY['Puzzle', 'Teamwork']),
(2, 'Counter-Strike 2v2 Cup', 'Local LAN style tournament.', 'Gaming', '2026-04-15 18:00:00', 'Donau-City-Straße 1, 1220 Wien', 48.2325, 16.4155, 12, 10, 180, ARRAY['PC', 'CS2']);

INSERT INTO participations (user_id, event_id) VALUES 
(3, 1),
(4, 1),
(1, 2),
(4, 2);

INSERT INTO chat_messages (event_id, sender_id, message_text) VALUES 
(1, 3, 'I will bring the ball'),
(1, 1, 'I will bring the equipment!'),
(2, 4, 'Is this suitable for absolute beginners?'),
(3, 2, 'Looking forward to the Jazz Night!'),
(3, 2, 'see you guys');

INSERT INTO favorites (user_id, event_id) VALUES 
(2, 3),
(4, 1),
(2, 1);

SELECT 
  u.username AS participant_name, 
  e.title AS event_title, 
  e.category, 
  e.location 
FROM participations p
JOIN users u ON p.user_id = u.id
JOIN events e ON p.event_id = e.id;

SELECT event_id FROM favorites WHERE user_id = 2;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT FALSE;
