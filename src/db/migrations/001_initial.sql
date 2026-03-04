-- ============================================================
-- Splash Autocare Bot — Initial Database Schema
-- ============================================================

-- Conversations: tracks each unique user conversation
CREATE TABLE IF NOT EXISTS conversations (
    id              SERIAL PRIMARY KEY,
    channel         VARCHAR(20) NOT NULL,  -- 'facebook', 'instagram', 'whatsapp'
    channel_user_id VARCHAR(100) NOT NULL, -- Platform-specific user ID
    language        VARCHAR(5) DEFAULT 'es', -- 'es' or 'en'
    status          VARCHAR(20) DEFAULT 'active', -- 'active', 'closed', 'handoff', 'discarded'
    service_interest VARCHAR(50),           -- Service ID the customer is interested in
    vehicle_info    JSONB,                  -- {year, make, model, size}
    customer_name   VARCHAR(200),
    customer_phone  VARCHAR(50),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(channel, channel_user_id)
);

-- Messages: full conversation history
CREATE TABLE IF NOT EXISTS messages (
    id              SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id),
    role            VARCHAR(20) NOT NULL, -- 'user', 'assistant', 'system', 'tool'
    content         TEXT NOT NULL,
    metadata        JSONB,                -- Tool calls, media info, etc.
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);

-- Leads: qualified leads for Ceramic/Wraps/Domicile
CREATE TABLE IF NOT EXISTS leads (
    id              SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(id),
    lead_type       VARCHAR(20) NOT NULL, -- 'ceramic', 'wrap', 'domicile', 'general'
    full_name       VARCHAR(200),
    phone           VARCHAR(50),
    vehicle_year    VARCHAR(10),
    vehicle_make    VARCHAR(100),
    vehicle_model   VARCHAR(100),
    vehicle_size    VARCHAR(20),
    service_interested VARCHAR(100),
    preferred_datetime VARCHAR(200),
    paint_issues    TEXT,
    budget_range    VARCHAR(100),
    car_sleeps      VARCHAR(20),     -- 'indoor', 'outdoor'
    wash_frequency  VARCHAR(100),
    domicile        BOOLEAN DEFAULT FALSE,
    domicile_address TEXT,
    channel_source  VARCHAR(20),
    status          VARCHAR(20) DEFAULT 'new', -- 'new', 'contacted', 'converted', 'discarded'
    synced_to_sheets BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Follow-ups: scheduled follow-up messages
CREATE TABLE IF NOT EXISTS follow_ups (
    id              SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id),
    channel         VARCHAR(20) NOT NULL,
    channel_user_id VARCHAR(100) NOT NULL,
    day             INTEGER NOT NULL,      -- 1, 3, 7, 12 (final)
    scheduled_at    TIMESTAMPTZ NOT NULL,
    sent_at         TIMESTAMPTZ,
    status          VARCHAR(20) DEFAULT 'pending', -- 'pending', 'sent', 'responded', 'cancelled'
    service_context VARCHAR(200),          -- Which service they were asking about
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_followups_scheduled ON follow_ups(status, scheduled_at)
    WHERE status = 'pending';

-- Discount codes: 5% follow-up discount tracking
CREATE TABLE IF NOT EXISTS discount_codes (
    id              SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(id),
    code            VARCHAR(50) UNIQUE NOT NULL,
    customer_name   VARCHAR(200),
    customer_phone  VARCHAR(50),
    service         VARCHAR(100),
    status          VARCHAR(20) DEFAULT 'issued', -- 'issued', 'used', 'expired'
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    used_at         TIMESTAMPTZ
);

-- Media files: wrap photos and other media
CREATE TABLE IF NOT EXISTS media_files (
    id              SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(id),
    file_url        TEXT,
    file_data       BYTEA,                 -- Optional: store small files directly
    file_type       VARCHAR(50),           -- 'image/jpeg', 'image/png', etc.
    description     TEXT,                  -- Caption or context
    forwarded_to_ignacio BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
