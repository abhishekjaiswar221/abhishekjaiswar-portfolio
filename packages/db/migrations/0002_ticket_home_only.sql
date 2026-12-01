-- The links page used to leave out the hero ticket line labelled "this week".
-- That line now carries a homeOnly flag; add it to the stored value.
UPDATE "settings"
SET "value" = jsonb_set(
	"value",
	'{ticket}',
	(
		SELECT jsonb_agg(
			CASE
				WHEN item ->> 'label' = 'this week' THEN item || '{"homeOnly": true}'::jsonb
				ELSE item
			END
			ORDER BY position
		)
		FROM jsonb_array_elements("value" -> 'ticket') WITH ORDINALITY AS lines (item, position)
	)
)
WHERE "key" = 'hero';
