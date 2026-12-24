do $$ declare r record; begin
  for r in select conname from pg_constraint
    where conrelid = 'public.student_state'::regclass and contype = 'c'
      and (pg_get_constraintdef(oid) ilike '%current_screen%' or pg_get_constraintdef(oid) ilike '%visited_screens%')
  loop execute format('alter table public.student_state drop constraint %I', r.conname); end loop;
end $$;
update public.student_state set
  current_screen = case when current_screen >= 10 then current_screen + 1 else current_screen end,
  visited_screens = coalesce((select array_agg(case when v >= 10 then v + 1 else v end order by v) from unnest(visited_screens) v), '{}'),
  completion_percent = least(100, round(cardinality(visited_screens) * 100.0 / 18));
alter table public.student_state add constraint student_state_current_screen_check check (current_screen between 1 and 18);
alter table public.student_state add constraint student_state_visited_screens_check check (visited_screens <@ array[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]);
