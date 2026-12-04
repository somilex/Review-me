-- Demo store is read-only for visitors; new public reviews on it wait for approval instead of going live.
UPDATE businesses SET auto_publish = false WHERE slug = 'nordlys-coffee';
