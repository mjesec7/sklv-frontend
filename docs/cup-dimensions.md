# Cup dimension controls

Checked 2026-09-13. Values used by the preview are design constraints, not a claim of international certification or a promise that an SKLV supplier has that mould in stock.

## Sources and scope

- GMZ U-shaped PET catalogue: https://gmz.ltd/product/u-shaped-pet-cups/ — 90 mm and 98 mm rims; 98 mm examples are 79 / 110 / 132 mm high. The 500 ml example lists a 65 mm bottom. Its 600 ml bottom value (95 mm) is inconsistent with the illustrated round-bottom profile, so the preview retains a separately identified estimated bottom dimension for that size.
- Kaida 98 mm / 16 oz U cup: https://www.kaidaplastics.com/plastic-cups/u-shaped-plastic-cup/u-shape/98mm-diameter-16oz-u-shape-bottom-cups.html — confirms 98 / 65 / 110 mm and 13.8 g. Its `5000ml` text is an apparent typo; the GMZ source identifies this format as 500 ml.
- GMZ also explicitly notes that equal diameters do not guarantee equal lid fit. Lid filtering in this app matches a catalogue diameter only; the rim/bead profile and tolerance still require a supplier match.
- European Commission food-contact legislation: https://food.ec.europa.eu/food-safety/chemical-safety/food-contact-materials/legislation_en — food-contact composition, migration testing, manufacturing controls and compliance documentation. It is not a global cup-diameter or wall-thickness table. No universal international dimensional limit was verified for all the cup families in this app.

## Implemented preview limits

- Rim diameter snaps to the selected cup family's catalogue sizes. Height/diameter must remain 0.65–2.15 (0.35 minimum for shallow dessert cups). These aspect limits are SKLV modelling guardrails, not values attributed to an ISO/EN standard.
- Nominal uniform wall thickness: PET/rPET 0.20–0.60 mm; PP 0.35–1.00 mm; paperboard 0.25–0.55 mm, in 0.05 mm steps. These are explicitly provisional preview ranges, requiring supplier qualification before production. They are not measured wall thicknesses of the reference products and do not establish strength, food safety, material grade or total cup weight.
- Width modifies the outer/inner wall, rim, print surface and diameter-filtered lid list. Height is retained; calculated brimful capacity is shown separately and recalculated rather than promising the old nominal volume.
- Thickness modifies the normal-offset inner wall and optical path. Real thermoformed cups have a non-uniform thickness distribution and a different rim/base thickness.
- U-cup base rounding and contact footprint are geometric approximations based on the silhouette, not manufacturing tooling. Reference nominal capacities can differ from estimated brimful volumes.
- Production must use the actual supplier tooling, tolerances, suitable materials and applicable destination-market food-contact evidence. The configurator never marks its result “internationally certified”.
