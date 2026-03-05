-- Update majeures for acompte_verse students based on user input
-- ESH: Léo Beaufaron, Maxime Chabeuf, Hippolyte Durand Parodi, Margaux Genet, Audrey Hajeri, Gaspard Hausmann, Capucine Le Touzé, Antoine Prieur, Léonie Truong
UPDATE candidatures SET majeures = ARRAY['esh'] WHERE id IN (
  'd86f0446-0f2a-4143-b9aa-ac74d44b54cd',
  '605371c3-9a6a-49cd-ad84-b83cd0b0842e',
  'af1b443a-582c-42c8-961a-b8d0ec50eee0',
  'ed38c9fb-9736-4c7d-b1fe-79b579de0b43',
  '1af01693-00cb-4ae6-9d71-610d3f8054c9',
  'a28e3481-2b59-4a2c-a518-601681b77de3',
  '12062c35-0984-4604-b3d0-6baafa45f077',
  '170e8108-de32-425a-9140-b7e07bc4affa',
  '18b0af9a-c623-4d3e-9285-9cd1fc1aa91f'
);

-- HGG: Henri Clergeot, Noah Faurie, Apolline Louzier, Sasha Poilpot
UPDATE candidatures SET majeures = ARRAY['hgg'] WHERE id IN (
  '83725f6b-42b3-4ca5-96f5-fc43075ad9a5',
  '1a2471c9-2d97-48f3-a8d8-a6c0fea3ddc2',
  '323ce8bf-30e7-4e23-a324-6c1a5dbf35d9',
  '820a6c0a-8bfa-484c-a87f-b5670a83c8c9'
);