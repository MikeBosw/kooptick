UPDATE booking SET platform = blob->>'source'::text FROM hostfully_booking_lead WHERE booking.hostfully_lead_id = hostfully_booking_lead.hostfully_id;
