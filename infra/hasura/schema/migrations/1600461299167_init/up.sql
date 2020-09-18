CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  /* for uuid_generate_v4() */
CREATE TABLE public.kooptian (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    username character varying(128) NOT NULL,
    created_ts timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE ONLY public.kooptian
    ADD CONSTRAINT kooptian_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.kooptian
    ADD CONSTRAINT kooptian_username_key UNIQUE (username);
