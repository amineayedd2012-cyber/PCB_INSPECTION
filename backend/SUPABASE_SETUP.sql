-- Supabase SQL Setup for Video Analysis & Notifications
-- Run these SQL scripts in your Supabase SQL Editor

-- 1. Create inspections table
CREATE TABLE IF NOT EXISTS inspections (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  card_id TEXT NOT NULL,
  status TEXT NOT NULL,
  input_type TEXT DEFAULT 'image',
  image_component_url TEXT,
  image_solder_url TEXT,
  defects JSONB DEFAULT '[]'::jsonb,
  total_defects INT DEFAULT 0,
  composant_defects_count INT DEFAULT 0,
  soudure_defects_count INT DEFAULT 0,
  confidence_threshold FLOAT DEFAULT 0.5,
  inspection_duration_ms INT DEFAULT 0,
  video_frames_analyzed INT DEFAULT 0,
  model_composant_version TEXT DEFAULT '1.0',
  model_soudure_version TEXT DEFAULT '1.0',
  video_source BOOLEAN DEFAULT FALSE,
  processed_frames INTEGER[] DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  inspection_id BIGINT NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'Notification',
  message TEXT NOT NULL,
  defect_count INT,
  defect_types TEXT,
  type TEXT DEFAULT 'defect_alert', -- 'defect_alert', 'info', 'warning'
  status TEXT DEFAULT 'delivered', -- 'pending', 'delivered', 'failed'
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_notifications_inspection_id ON notifications(inspection_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inspections_created_at ON inspections(created_at DESC);

-- 4. Create RLS policies (optional but recommended)
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon read inspections" ON inspections FOR SELECT USING (true);
CREATE POLICY "Allow anon insert inspections" ON inspections FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon delete inspections" ON inspections FOR DELETE USING (true);
CREATE POLICY "Allow anon update inspections" ON inspections FOR UPDATE USING (true);

CREATE POLICY "Allow anon read notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Allow anon insert notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon delete notifications" ON notifications FOR DELETE USING (true);
CREATE POLICY "Allow anon update notifications" ON notifications FOR UPDATE USING (true);

-- 5. Verify the setup
SELECT * FROM information_schema.tables WHERE table_name IN ('notifications', 'inspections');
