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
