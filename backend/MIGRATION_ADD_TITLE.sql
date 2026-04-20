-- Migration: Ajouter la colonne 'title' à la table notifications
-- Exécutez ce script dans l'éditeur SQL de Supabase (https://supabase.com/dashboard)

-- 1. Ajouter la colonne title
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS title TEXT DEFAULT 'Notification';

-- 2. Mettre à jour les notifications existantes sans titre
UPDATE notifications 
SET title = CASE 
    WHEN type = 'defect_alert' THEN '🚨 Carte ' || COALESCE(card_id, '') || ' rejetée'
    ELSE '✅ Carte ' || COALESCE(card_id, '') || ' validée'
END
WHERE title IS NULL OR title = 'Notification';

-- 3. Vérifier
SELECT id, title, message, card_id, type FROM notifications ORDER BY created_at DESC LIMIT 5;
