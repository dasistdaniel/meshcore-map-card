# MeshCore Map Card

A Home Assistant dashboard card that shows your discovered [MeshCore](https://meshcore.io) network on a map, with live radio routes. It needs **no entity per node**.

*[Deutsche Kurzfassung](#deutsch)*

![Map with all discovered nodes and the live list](images/map.png)

## Features

- **All discovered nodes** that advertise a position: repeaters, clients, room servers and sensors
- **Live routes**: when your companion hears a packet, the card draws the repeaters it travelled through and lights up the new route for a moment
- **Activity list** with time, packet type, hops and, where readable, sender and text. Click an entry to highlight its route, fade all other nodes and list every hop with its distance. Click it again to go back.
- **Heatmap** of the most used links between nodes
- **Filters** by node type and by when a node was last heard, plus a search by name or ID
- **Details** for each node: type, distance from home, last heard, ID and the recent packets that passed it. While the details are open, the map highlights the routes of these packets.
- **Screenshot mode** that hides your home before you share a picture
- Light and dark mode, phone layout, English and German, visual editor

![One selected route in dark mode](images/route.png)

![Heatmap of the most used links](images/heatmap.png)

## Requirements

- Home Assistant 2025.6 or later
- The [MeshCore integration](https://github.com/meshcore-dev/meshcore-ha) with a connected companion. Developed and tested with version 3.0.7.

The **Contact Discovery Mode** of the integration can stay on **Data only**. It must not be **Disabled**, because the integration then keeps no discovered nodes.

## Installation

### Marketplace or HACS

1. Add `https://github.com/dasistdaniel/meshcore-map-card` as a custom repository of the type **Dashboard**.
2. Download **MeshCore Map Card**.
3. Reload the browser page.

### Manual

1. Copy `dist/meshcore-map-card.js` to `/config/www/`.
2. Add `/local/meshcore-map-card.js?v=1.6.0` as a resource of the type **JavaScript module**. Change the number after each update, so that browsers load the new file.

## Usage

Add the card **MeshCore Map Card** in the dashboard editor. It looks best in a view of the type **Panel**:

```yaml
title: Mesh map
path: mesh-map
type: panel
cards:
  - type: custom:meshcore-map-card
    height: calc(100dvh - var(--header-height, 56px) - 16px)
```

### Options

All options are optional.

| Option | Default | Description |
|---|---|---|
| `max_age_days` | `7` | Show nodes heard in the last days. `0` shows all. |
| `radius_km` | `25` | Radius around home that is visible at the start. `0` fits all nodes. |
| `activity` | `true` | Show live radio traffic when the card opens. |
| `heatmap` | `false` | Show the heatmap when the card opens. |
| `refresh` | `300` | Seconds between two reads of the node list, at least 30. |
| `height` | | Fixed height, for example `600px`. |
| `entry_id` | all | Show only what this companion knows and hears. The editor offers a list. |
| `tile_url` | OpenStreetMap | Other map tiles, for example `https://example.com/{z}/{x}/{y}.png`. YAML only. |
| `tile_attribution` | | Attribution for `tile_url`. YAML only. |

## Reading the map

- **Solid dot**: heard in the last 24 hours. **Pale dot**: heard earlier.
- **Red ring**: the node is stored on your companion.
- **Red dot with a white ring**: your home location from Home Assistant. Routes end there.
- **Bold pink line**: a route from the last 12 seconds. **Thin pink line**: from the last 5 minutes.
- **Dashed line**: at least one repeater in between is unknown or has no known position.

### Heatmap

Click **Heatmap** to color the links between nodes by how many packets used them in the last 7 days: thin and blue for rarely, thick and red for often. The scale is logarithmic. Click a link to see both nodes, the number of packets and the distance.

- **It counts only while the card is open** in a visible browser tab. Home Assistant closes the connection of a hidden tab after 5 minutes, unless you turn that off in your user profile. A wall tablet that always shows the card gives the best result.
- **Each browser has its own heatmap.** The counts stay in the browser storage. To start again, clear the site data of Home Assistant in the browser. This also signs you out.
- **It shows the ways to you**, not the traffic of the whole network. Links next to your home are therefore always the most used.
- Links with an unknown or ambiguous node in between are left out.

### Screenshot mode

Click **Screenshot mode** before you take a picture for others. Until you click it again or reload the page, the card hides:

- your home, the last part of all routes, and all nodes in a circle of 5 km radius around your home. The circle is shifted by a random distance, so your home is not in the middle of the gap.
- your companions and all nodes without a position, whose names could tell where they are
- distances from home, the last repeater before you, red rings, message texts and channel names

The map also moves away from your home. **The area stays recognizable:** the visible nodes and routes still show roughly which city you are in. Check the picture before you share it, for example for your own nodes outside the circle, and crop the rest of Home Assistant with your user name.

## Good to know

- **You see what your companion hears**, not the whole network.
- **Several companions** are combined: each node and each packet appears once. All routes end at your home location, even if a companion is somewhere else. To see only one companion, choose it in the list above the map. The choice applies to you only, until you reload the page. The option `entry_id` sets it permanently for everyone and hides the list.
- **Live traffic is for administrators only.** Home Assistant does not let other users read these events. They see the map with all nodes, without the live list.
- **Packets identify repeaters by a short hash.** With 1-byte hashes, several repeaters can share one. The card then leaves the hop open and shows `?` with the hash instead of guessing.
- **The activity list starts empty** when you load the page and keeps the last 100 packets.
- **Keep your database small.** The integration fires many `meshcore_raw_event` events, and Home Assistant stores them by default. The card does not need them in the database:

  ```yaml
  recorder:
    exclude:
      event_types:
        - meshcore_raw_event
  ```

## Privacy

- The card only reads from Home Assistant. It sends nothing over the mesh and uploads no node data.
- Your browser loads the map tiles from OpenStreetMap and the [Leaflet](https://leafletjs.com) library from jsDelivr. Both see your IP address. OpenStreetMap also sees the map section you look at and the address of your Home Assistant, because it rejects requests without a referrer.
- A screenshot of the card shows your home location. Use the [screenshot mode](#screenshot-mode) to hide it. The positions of other people's nodes stay visible.

## Development

There is no build step. `demo/` runs the card with invented nodes:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/demo/`. Add `?dark`, `?lang=de`, `?user`, `?two` (two companions), `?heat`, `?private` or `?select` to try variants. To add a language, copy the block `en` in `STRINGS`.

## Deutsch

Diese Dashboard-Karte zeigt alle Knoten, die dein MeshCore-Gerät entdeckt hat, und zeichnet live die Funkwege der empfangenen Pakete ein. Dafür ist **keine Entität pro Knoten** nötig.

1. Im Marketplace oder in HACS `https://github.com/dasistdaniel/meshcore-map-card` als benutzerdefiniertes Repository vom Typ **Dashboard** hinzufügen.
2. **MeshCore Map Card** herunterladen und die Seite neu laden.
3. Im Dashboard die Karte **MeshCore Map Card** hinzufügen, am besten in einer Ansicht vom Typ **Panel**.

Die Karte erscheint auf Deutsch, wenn Home Assistant auf Deutsch eingestellt ist. Den Live-Funkverkehr sehen nur Administratoren. Alle Optionen stehen [oben in der Tabelle](#options).

## License

[MIT](LICENSE). Not affiliated with the MeshCore project. Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
