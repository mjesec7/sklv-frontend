# Manufacturing-view calculation scope

Reviewed 2026-09-13. All views are **nominal construction studies**, not converter-approved cutting files. Existing catalogue dimensions are inputs, not independently verified SKLV tooling dimensions. No FEFCO/ECMA code, ISO/EN dimensional certification or manufacturing readiness is asserted.

## Calculated surfaces

| Family | Geometry and correspondence |
| --- | --- |
| Paper cups, bowls, cup sleeves | Annular sector derived from the actual conical outer wall below the rolled rim (sleeves use their outer diameter). Both arc lengths conserve the corresponding circumference; radial difference equals slant height. No invented seam, rim-curl or bottom allowance. |
| Direct-print plastic cups | Circumferential UV map using the 3D body's top circumference and height. U-shaped walls are non-developable; this is explicitly an artwork-coordinate view, not a physical flat blank. |
| Bottles | Print zone width π × body diameter; height 46% of the body height, matching the existing cylindrical 3D print zone. This fraction is a preview assumption, not a supplier-approved label size. |
| Rectangular cartons / pizza boxes | Side strip with separate nominal top/base faces connected at fold edges. W, D and H are independent; depth is no longer assumed equal to width. Closure tabs and dust flaps omitted until tooling is provided. |
| Tapered food boxes | Four trapezoids developed around the stated base. Front/back slant height is hypot(H, (topD − bottomD)/2); side slant height is hypot(H, (topW − bottomW)/2). All corner edges conserve their 3D length. Nominal closure shown separately. |
| Clamshells | Two tray developments, each H/2 deep. Base footprint 83% and upper top footprint 84% of the mid-plane dimensions, matching the current 3D silhouette assumptions. These taper ratios, hinge and latch are not measured tooling data. |
| Paper bags | Width/depth panels and full-width side gussets; body perimeter 2(W+D). Base shown separately. 3D now uses a uniform scale for W/D/H, so it no longer stretches the height and compresses the depth. Handles remain illustrative. |
| Stand-up pouches | Front/back W×H panels and W×2G opened bottom gusset. The catalogue notation G is explicitly interpreted as folded gusset depth. Factory must confirm this convention and seal/zip details. 3D width, height and nominal opened depth use one scale. |
| Food / cutlery sleeves | Real W/D/H control the panel dimensions. Food-sleeve mouth follows the model's quadratic curve; components are separated where seam construction is unknown. |
| Moulded-fibre carriers | W×D top view with 2/4 nominal cup-rim envelopes. These are **not cavity diameters**. The 3D spacing now uses the same W/D/rim data. Cavity shape and tray depth remain illustrative. |
| Corrugated holders | Basket-wall strip, base, cup-retention deck and central carrying handle. The same dimensions and hole layout drive the 3D model. The four-cup prototype depth is 200 mm to avoid overlapping nominal 98 mm cup-rim envelopes; this is a design assumption, not an approved supplier SKU. Retention and structural strength require supplier engineering. |

## Artwork and interaction

- Front, multi-side and full-coverage modes use the corresponding model's printable panel proportions. These are preview guide zones, not approved press clearances.
- Dragging uses each panel's local SVG coordinates, including rotated faces and zoom/pan transforms.
- Cups and sleeves retain the same texture-to-sector mapping as their 3D surface. Bottle artwork uses the same complete cylindrical print zone.
- Dimension controls update geometry, print maps, nominal diameter-filtered lids and the saved quote brief. Equal rim diameter alone does not establish actual lid fit.
- No bleed legend or fabricated pixel-based bleed is displayed because no printer allowance has been supplied.

## Required for production accuracy

Obtain supplier CAD/dielines and mould drawings for every SKU, dimension datum (inside/outside/score-to-score), substrate caliper and flute, crease compensation, seam/glue overlap, lid bead/neck finish and tolerances, seals/zipper, trim/bleed and minimum ink clearances. Use supplier physical tests for cup weight/strength, carrier retention/handle strength and food-contact qualification. Replace the approximations with those approved inputs before producing tooling or artwork for manufacture.

## Validation

Automated regressions exercise every catalogue size/material and permitted cup rim. They cover finite closed cup profiles, wall/capacity response, lid mismatch rejection, cone arc conservation, tapered corner lengths, sheet bounds, artwork bounds, independent rectangular depth, pouch gusset convention and carrier spacing. Static SVG renders of each construction family were inspected. Client and SSR builds pass. GPU/WebGL rendering still needs visual checking on actual devices; the available browser has WebGL disabled.

## Surface-model revision

Rigid bag/pouch blocks and ring-built pulp carriers were replaced with continuous surface models in `package-models.js`. Paper bags have a true open mouth, inward side gussets and lightly bowed faces. Laminate pouches taper from an inflated body into thin seals and a folded standing base. Pulp carriers have continuous recessed wells and rounded footprint corners. Cartons use thin sheets, small edge radii, lid reveals and laps. Coffee, food and cutlery sleeves remain open sheet constructions.

Ink is generated on the same surface as the model, with a small normal offset to prevent flickering. Paper and film reflectance was restrained; ink sheen follows the substrate. Elevated presentation angles expose carrier cavities and box lids, with projected bounds used for camera fitting.

Construction references (visual form only; not imported as SKU tooling):
- Huhtamaki cup carrier families: https://www.huhtamaki.com/en/foodservice/categories/molded-fiber-packaging/cup-carriers/
- Huhtamaki drink carrier constructions: https://www.huhtamaki.com/en-us/north-america/foodservice/drink-carriers-and-trays/

Twenty regression checks cover all catalogue sizes, open bag mouths, separated pouch seals, substrate/ink UV agreement, carrier recesses, holder opening counts and elevated camera fit. Software geometry renders were inspected for shape and occlusion; these do not reproduce WebGL lighting or physical-material appearance. GPU visual QA remains outstanding in the available browser environment.
