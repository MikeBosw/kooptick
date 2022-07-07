/**
  It is easier to test against Stripe (and potentially with others) if we have a consistent id.
  Can users someday change their email address?
  */
INSERT INTO kooptian (id, username) VALUES ('c0d1c2a0-eea1-40b3-8736-33a7456ddd9e', 'mb@kooptick.com');
INSERT INTO kooptian (id, username) VALUES ('6da6c081-7e31-46ff-a75d-f0cd3f1a658c', 'ms@kooptick.com');
