# Platinum Cricket Ground 360°

The complete viewer is `Platinum Cricket Ground 360.html` in the project folder. Share this file alone. Its 3D engine, reference media, logo, model data and styles are embedded. The JPEG beside it is a preview. The `src`, `assets` and `tmp` folders are working files.

Open the HTML in Chrome or Edge with WebGL enabled. Use **Play tour** for the 14-stop walkthrough. Press **F** for full screen, **R** to reset the camera and **L** to toggle labels. Select the P1–P4 markers to open the corresponding mast. In **Beam aiming**, the markers isolate each mast instead.

## Rebuilding

From the project folder, run `node src/build.cjs` to rebuild the HTML from the local scripts and assets. The build uses Node's built-in modules. A rebuild replaces the HTML file. Keep changes in the source files.

| File | Contents |
| --- | --- |
| `assets/plan.json` | Pole positions, main panel and four sets of 25 targets |
| `assets/camera.json` | Estimated camera registration for DJI 0650 |
| `src/core.js` | Dimensions, drawing conventions and rendering setup |
| `src/equipment.js` | Mast heads, panels, brackets, optics and fixture assignments |
| `src/foundation.js` | Footings, cages, anchors and surrounding soil |
| `src/grounds.js` | Turf, site context, aiming paths and illustrative spread |
| `src/viewer.js` | Camera navigation, framing and labels |
| `src/ui.js` | Controls, galleries, notes and guided tour |
| `src/viewer.html` and `src/theme.css` | Layout and responsive styling |

## Source decisions

The layout drawing governs the bearings, with the scheduled distances from the centre applied to each bearing. The model places P1 and P3 about 165.6 m apart. The written schedule gives 167 m. The prepared playing surface is a proposal. Drone match retains the photographed surface.

Each mast carries 18 Shark units and 7 Lens units. The extra rail on each 35 m frame is shown at the bottom. The 35 m shaft follows its tapered elevation, with 660 mm at the base and 250 mm at the top. The mast sheets govern anchor patterns. The civil drawings govern the concrete and reinforcement schedules. Bends, connections and site registration are indicative.

The aiming sheet provides target positions for the visualisation. Its 1,200 W reference differs from the selected mix. The model assigns longer throws to the upper rows for display. It does not calculate lux, uniformity or glare. Photometric validation and civil review remain separate from the presentation.

