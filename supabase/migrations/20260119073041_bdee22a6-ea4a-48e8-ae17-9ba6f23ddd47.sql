-- Mettre Philippe Gallic en premier et surligner la phrase sur Henri IV
UPDATE professors 
SET sort_order = 1,
    bio = 'Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d''abord en filière HEC puis en filière scientifique, en classe de mathématiques supérieures puis en mathématiques spéciales. <strong class="text-primary">Il a passé plus d''une vingtaine d''années au lycée Henri IV.</strong> Il a participé à de nombreux concours d''écoles d''ingénieurs, de recrutement de professeurs et a pendant une dizaine d''années, au tournant des années 2000, joué un rôle très actif au concours HEC. Il continue à garder le contact avec d''une part, les étudiants en effectuant des interrogations orales en MPSI et MP* dans les lycées du quartier latin, et, d''autre part, avec les lycéens, en participant au concours Tescia.'
WHERE id = '3cbc1778-5c56-4110-a7b7-7a262b6b65fc';

-- Mettre Dan Sarfati en deuxième position
UPDATE professors 
SET sort_order = 2
WHERE id = 'c25a9099-0598-4778-a70b-ef9db8caca9f';