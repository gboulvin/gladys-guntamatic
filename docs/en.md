# Guntamatic

Biomass boilers: read your Guntamatic boiler temperatures locally.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Guntamatic** and click **Install**.
3. Wait for the container to start.

## Configuration

In the **Configuration** tab, enter the **IP address** of your boiler (its embedded web interface must be reachable from Gladys) and the refresh interval (one minute minimum). Use **Test the connection** to check. Everything is local: no account, no cloud.

## Usage

Temperature (°C) and level (%) sensors reported by the boiler appear in the Discovery tab: add them to your dashboards. They are read-only. Sensors differ by model and firmware; unfitted sensors (-20 or -9) are ignored, and other units are not exposed yet.

## Scenes and dashboards

**Triggers**: _Boiler unreachable_ and _Boiler reachable again_.  
**Action**: _Refresh the boiler_ (outputs `reachable` and `sensors`).  
**Widget**: _Boiler_ shows live temperatures, the connection state and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-guntamatic/issues).
