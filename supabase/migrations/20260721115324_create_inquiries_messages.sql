/*
# Create inquiries table for chat / contact messages

1. New Tables
- `inquiries`
  - `id` (uuid, primary key)
  - `listing_id` (uuid, references listings, nullable so general contact messages work too)
  - `sender_id` (uuid, references auth.users, nullable for anon visitors)
  - `sender_email` (text, required — used for anon contact form + chat)
  - `sender_name` (text, nullable)
  - `sender_phone` (text, nullable)
  - `subject` (text, nullable)
  - `body` (text, required — the message content)
  - `status` (text, default 'new' — new / read / replied / closed)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `inquiries`.
- Allow anon + authenticated to INSERT (contact form / chat from visitors).
- Allow authenticated users to SELECT their own sent inquiries.
- No UPDATE / DELETE from the client (managed server-side or via dashboard).

3. Notes
- `sender_id` is nullable so unauthenticated visitors can send inquiries via the
  contact form and listing chat. `sender_email` is the required identifier.
- `listing_id` is nullable so the same table serves both general contact messages
  and listing-specific chat messages.
*/

CREATE TABLE IF NOT EXISTS inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE SET NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_email text NOT NULL,
  sender_name text,
  sender_phone text,
  subject text,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_listing_id ON inquiries(listing_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_sender_id ON inquiries(sender_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_inquiries" ON inquiries;
CREATE POLICY "anon_insert_inquiries"
ON inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "select_own_inquiries" ON inquiries;
CREATE POLICY "select_own_inquiries"
ON inquiries FOR SELECT
TO authenticated
USING (sender_id = auth.uid());
