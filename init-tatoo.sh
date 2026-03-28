#!/bin/bash

# 1. Input Variables
echo "--- Tattoo Shop PERN Initializer ---"
read -p "Project Name: " PROJECT_NAME
read -p "DB Name: " DB_NAME
read -p "Postgres Pass: " DB_PASS
read -p "Nginx Port: " NGINX_PORT

# 2. Folder Structure
mkdir -p "$PROJECT_NAME"/{backend/src/{routes,controllers,middleware,models},frontend,nginx,db/init,migrations,uploads/{gallery,bookings}}

# 3. Create .env
cat <<EOF > "$PROJECT_NAME/.env"
PROJECT_NAME=$PROJECT_NAME
DB_NAME=$DB_NAME
DB_USER=postgres
DB_PASSWORD=$DB_PASS
DATABASE_URL=postgres://postgres:$DB_PASS@db:5432/$DB_NAME
PORT=5000
SESSION_SECRET=$(openssl rand -hex 32)
EOF

# 4. Master Schema (Migration 01)
# This includes the logic for gallery sizes, bookings, messages, and group chats
cat <<EOF > "$PROJECT_NAME/db/init/01_schema.sql"
-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Gallery Table (Images > 200kb, Videos < 10mb logic handled via metadata columns)
CREATE TABLE gallery (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES users(id),
    file_url TEXT NOT NULL,
    file_type VARCHAR(10), -- 'image' or 'video'
    file_size_kb INT NOT NULL,
    caption TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Gallery Likes (People can only like)
CREATE TABLE gallery_likes (
    user_id INT REFERENCES users(id),
    gallery_id INT REFERENCES gallery(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, gallery_id)
);

-- 4. Bookings Table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    client_id INT REFERENCES users(id),
    gallery_reference_id INT REFERENCES gallery(id), -- Option to pick from gallery
    custom_idea_description TEXT,
    custom_image_url TEXT, -- Option to upload thoughts
    booking_date TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, confirmed, completed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Messaging (Tied to Bookings)
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
    sender_id INT REFERENCES users(id),
    message_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Group Chat (Community)
CREATE TABLE group_chats (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    message_text TEXT,
    image_url TEXT, -- Share thoughts and images
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. News/Blog
CREATE TABLE news (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Session Store Table (pg-store)
CREATE TABLE "session" (
  "sid" varchar NOT NULL COLLATE "default",
  "sess" json NOT NULL,
  "expire" timestamp(6) NOT NULL
) WITH (OIDS=FALSE);
ALTER TABLE "session" ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE;

-- 9. Performance Indexes
CREATE INDEX idx_gallery_type ON gallery(file_type);
CREATE INDEX idx_bookings_client ON bookings(client_id);
CREATE INDEX idx_messages_booking ON messages(booking_id);
CREATE INDEX idx_group_chat_time ON group_chats(created_at);
EOF

# 5. Backend package.json (with nodemon and pg-store)
cat <<EOF > "$PROJECT_NAME/backend/package.json"
{
  "name": "tattoo-backend",
  "version": "1.0.0",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.0",
    "connect-pg-simple": "^9.0.0",
    "express-session": "^1.17.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
EOF

# 6. Backend Entry Point (Logic for file size constraints)
cat <<EOF > "$PROJECT_NAME/backend/src/index.js"
const express = require('express');
const { Pool } = require('pg');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const cors = require('cors');
require('dotenv').config();

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json());

// PG Store for Sessions
app.use(session({
  store: new pgSession({ pool, tableName: 'session' }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 } // 30 days
}));

// Middleware for File Size Validation (Gallery Logic)
const validateGalleryUpload = (req, res, next) => {
    const { type, sizeKb } = req.body; 
    if (type === 'image' && sizeKb < 200) return res.status(400).json({ error: "Images must be > 200kb" });
    if (type === 'video' && sizeKb > 10240) return res.status(400).json({ error: "Videos must be < 10mb" });
    next();
};

app.get('/api/health', (req, res) => res.json({ status: "Tattoo API online" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server hacking on port ' + PORT));
EOF

# 7. Docker Compose
cat <<EOF > "$PROJECT_NAME/docker-compose.yml"
version: '3.8'
services:
  db:
    image: postgres:15-alpine
    container_name: \${PROJECT_NAME}_db
    environment:
      POSTGRES_DB: \${DB_NAME}
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - ./db/init:/docker-entrypoint-initdb.d
      - pgdata:/var/lib/postgresql/data
    networks:
      - tattoo-net

  backend:
    build: ./backend
    container_name: \${PROJECT_NAME}_api
    volumes:
      - ./backend:/app
      - /app/node_modules
      - ./uploads:/app/uploads
    environment:
      DATABASE_URL: \${DATABASE_URL}
      SESSION_SECRET: \${SESSION_SECRET}
    command: npm run dev
    networks:
      - tattoo-net

  nginx:
    image: nginx:alpine
    container_name: \${PROJECT_NAME}_proxy
    ports:
      - "\${NGINX_PORT}:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    networks:
      - tattoo-net

networks:
  tattoo-net:
    driver: bridge
volumes:
  pgdata:
EOF

# 8. Nginx Config
cat <<EOF > "$PROJECT_NAME/nginx/nginx.conf"
events {}
http {
    server {
        listen 80;
        location /api {
            proxy_pass http://backend:5000;
        }
        location / {
            root /usr/share/nginx/html;
            try_files \$uri \$uri/ /index.html;
        }
    }
}
EOF

# 9. Completion Message
clear
echo "=========================================================="
echo "    TATTOO PERN STACK READY TO HACK"
echo "=========================================================="
echo " Project: $PROJECT_NAME"
echo " DB Tables Created: users, gallery, bookings, messages, group_chats"
echo " Backend: Express + Nodemon + pg-store"
echo " Constraints: Images > 200kb | Videos < 10mb"
echo "=========================================================="
echo " Next steps:"
echo " 1. cd $PROJECT_NAME"
echo " 2. docker-compose up --build"
echo "=========================================================="
echo " thank you for choosing pern enjoy hacking"