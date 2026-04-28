UPDATE professors
SET bio = REPLACE(REPLACE(bio, 'une professeure', 'un professeur'), 'une professeure remarquable', 'un professeur remarquable')
WHERE id = '8e33d16b-732a-49e4-916b-1dd24e21373d';