-- Rename sort_order to order_index in milestones

ALTER TABLE public.milestones 
RENAME COLUMN sort_order TO order_index;
