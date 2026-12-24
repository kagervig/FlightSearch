-- The source data files Malpensa under "Milano" and Linate under "Milan", which hides that Milan has both.
UPDATE airports SET city = 'Milan' WHERE iata_code = 'MXP' AND city = 'Milano';
UPDATE airports SET name = 'Milan Linate Airport' WHERE iata_code = 'LIN' AND name = 'Milano Linate Airport';
