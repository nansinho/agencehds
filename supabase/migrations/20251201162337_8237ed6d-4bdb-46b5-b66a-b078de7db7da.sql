-- Add image columns to city_pages table
ALTER TABLE public.city_pages 
ADD COLUMN IF NOT EXISTS hero_image TEXT,
ADD COLUMN IF NOT EXISTS service_images JSONB DEFAULT '[]'::jsonb;