/*
  # Add payment status to appointments table

  1. Changes
    - Add `payment_status` column to appointments table
    - Set default value to 'awaiting_payment'
    - Add check constraint for valid payment status values

  2. Security
    - No changes to RLS policies needed
*/

-- Add payment_status column to appointments table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE appointments ADD COLUMN payment_status text DEFAULT 'awaiting_payment';
    
    -- Add check constraint for valid payment status values
    ALTER TABLE appointments ADD CONSTRAINT appointments_payment_status_check 
    CHECK (payment_status IN ('awaiting_payment', 'paid', 'pending_credit'));
  END IF;
END $$;