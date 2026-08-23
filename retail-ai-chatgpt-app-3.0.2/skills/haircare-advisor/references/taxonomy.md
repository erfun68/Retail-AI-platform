# Recommendation taxonomy

## Profile fields

- Languages: `en`, `it`, `fa`
- Gender: `male`, `female`, `unspecified` — profile only
- Hair types: `normal`, `dry`, `damaged`, `fragile`, `frizzy`, `curly`, `wavy`, `colored`, `blonde_gray`, `porous`, `long`, `short`, `sun_exposed`
- Scalp types: `normal`, `oily`, `dandruff_prone`, `sensitive`
- Oiliness degree: `same_day`, `next_day`, `two_days`, `three_plus_days`, `unknown`
- Goals: `repair`, `nourish`, `hydrate`, `anti_frizz`, `strengthen`, `shine`, `detangle`, `volume`, `anti_dandruff`, `color_protection`, `anti_yellow`, `curl_definition`, `sebum_balance`, `after_sun`
- Preferences: `silicone_free`, `sulfate_free`, `mineral_oil_free`, `artificial_colorant_free`, `vegan`, `petrolatum_free`, `high_natural_origin`
- Application: `during_shower`, `after_shower`
- Hairstyles: `ponytail`, `bun`, `braids`, `sleek`, `defined_curls`, `volume_style`
- Curl patterns: `1A` through `4C`, or `unknown` — profile only
- Routine modes: `complete`, `focused`
- Maximum price: €1–€500 per product

## Ranking semantics

- Availability, verified-complete status, maximum price, application stage, and all selected preferences are hard filters.
- Verified matches for selected goals receive the highest weight.
- Hair and scalp matches receive strong weight.
- Hairstyle support and oiliness degree are additional verified ranking signals.
- Curl pattern and gender never affect the ranking.
- A complete routine attempts one cleanser, one conditioner, and one treatment/styling product.
- A focused routine returns the best one to five products regardless of routine slot.
- Products that fail strict preferences may appear only in the separate `near_matches` section with missing verification stated explicitly.
