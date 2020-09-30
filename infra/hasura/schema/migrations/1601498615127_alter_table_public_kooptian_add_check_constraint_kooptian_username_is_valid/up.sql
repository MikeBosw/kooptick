alter table "public"."kooptian" add constraint "kooptian_username_is_valid" check (username ~* '^(([A-Z][A-Z._-]+[A-Z])|([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]+))$');
