# Ludic Pulse · A Tesla companion for iPhone

**Built by Cody Ostler with AI coding assistance** · [App overview](https://ludicpulse.com/pulse/) · [Shared ETA case study](SHARED_ETA_CASE_STUDY.md)

Ludic Pulse helps Tesla drivers check the car, track charging costs and compare trips. It also answers a question for the person waiting for a ride: **“How far away are you?”**

*These are iPhone screenshots with demo data. Select any screen to see it full size.*

## Before you leave: check the car and share the trip

<p align="center">
  <img src="../assets/screens/current/car-overview.png" width="31%" alt="Model Y overview with battery, estimated range, controls and recent activity">
  <img src="../assets/screens/current/charging-live-activity.png" width="31%" alt="Charging Live Activity on the Lock Screen showing battery level and estimated finish time">
  <img src="../assets/screens/current/car-shared-eta.png" width="31%" alt="Share ETA on the driver’s phone with a map, arrival time and sharing options">
</p>

Drivers connect through Tesla without giving Pulse their Tesla password. The **Car** tab shows battery level, range and controls. **Live Activities** put charging progress and active drives on the Lock Screen.

With **Shared ETA**, anyone with the temporary link can see the car’s location, remaining distance and arrival time in a browser. No app or sign-in required. The driver decides whether to share a name and destination, and can stop sharing at any time.

## After a charge: what did it actually cost?

<p align="center">
  <img src="../assets/screens/current/charging-history.png" width="31%" alt="Six charging sessions with a tracked cost for five and one without a price">
  <img src="../assets/screens/current/charging-session.png" width="31%" alt="Home session showing 24 kWh added in two hours and a $3.20 estimate">
  <img src="../assets/screens/current/charging-battery.png" width="31%" alt="Battery health screen showing early coverage and a warning that more history is needed">
</p>

The history above shows **six sessions but only five prices**. Pulse leaves the sixth unpriced. Counting it as free would make charging look cheaper than it was.

Open a session to see energy added, duration and the source of the cost. The **$3.20** here comes from a saved electricity rate, so it’s labeled as an estimate rather than a bill. The battery screen also shows when there’s too little history to compare capacity.

## After a drive: does the return trip use more battery?

<p align="center">
  <img src="../assets/screens/current/drives-routes.png" width="31%" alt="Route comparison with nine outbound trips and nine returns, using 5.5% and 7.5% battery respectively">
  <img src="../assets/screens/current/drives-correction.png" width="31%" alt="Trip correction screen with reverse, exclude and save options">
  <img src="../assets/screens/current/drives-weekly.png" width="31%" alt="Weekly Pulse showing mileage, driving time and energy without private locations">
</p>

For the commute above, nine trips each way tell two different stories: **5.5% battery outbound, 7.5% on the return**. Pulse separates the directions so a single average doesn’t hide the difference. Drivers can check the trips behind each number.

If a trip is grouped incorrectly, the driver can reverse it or exclude it from the comparison without changing the original drive record. **Weekly Pulse** turns the week into a shareable summary without exact locations.

## Where AI fits

**Ask Pulse** is optional and read-only. With permission, Apple Private Cloud Compute interprets a question about the driver’s history. Pulse checks that interpretation, then does the math on the phone using recorded trips and charges. The AI can’t send commands to the car. [Data and privacy details](https://ludicpulse.com/privacy/)

## What happens when the data is wrong or late?

Shared ETA uses Tesla’s route when it’s available. If Apple Maps supplies a route instead, the page labels it as an estimate. If directions fail, it still shows the locations it knows. One test checks that a late map update doesn’t reveal a destination after the driver hides it.

**62 Shared ETA tests passed** on December 31, 2026. These tests use simulated trips and browser responses. They check the public web client, not the private iPhone app, cloud service or a live Tesla.

[Browser tests](../eta/app.test.js) · [Route tests](../eta/map-model.test.js) · [Update handling](../eta/state-worker.test.js)

<details>
<summary>More app screens and how to run the tests</summary>

- **Car:** [Controls](../assets/screens/current/car-controls.png) · [Charging progress](../assets/screens/current/car-charging.png)
- **Charging:** [Overview](../assets/screens/current/charging-overview.png) · [Home costs](../assets/screens/current/charging-home.png)
- **Drives:** [Overview](../assets/screens/current/drives-overview.png) · [History](../assets/screens/current/drives-history.png) · [Saved insights](../assets/screens/current/drives-insights.png)

From the root of this repository, with Node.js installed:

```sh
node --test eta/*.test.js
```

</details>
