<p align="center">
  <a href="https://audio-box-psi.vercel.app/"><img src="public/og.png" alt="AudioBox: your PC's sound, on every speaker" width="840"></a>
</p>

<h1 align="center">AudioBox</h1>

<p align="center">
  Play your PC's sound on several speakers at once, or give each app its own speaker.<br>
  For Windows 10 and 11. Android and iOS are coming soon.
</p>

<p align="center">
  <a href="https://audio-box-psi.vercel.app/"><b>Website and trailer</b></a> ·
  <a href="https://audio-box-psi.vercel.app/#download"><b>Download for Windows</b></a>
</p>

![AudioBox with a Bluetooth main speaker and a second speaker switched on](docs/images/same-sound.png)

## What it does

AudioBox has two modes, and you can switch between them at any time.

### Same sound everywhere

- **Several speakers at once.** Whatever your PC is playing also plays on the other speakers, headphones and displays you turn on: wired, Bluetooth or HDMI.
- **Automatic timing.** When a Bluetooth speaker is the main one, AudioBox holds the wired speakers back so they match it.
- **Fine tuning by ear.** Every speaker has a timing slider from 500 ms earlier to 500 ms later, plus and minus buttons that move it by 1 ms, and test clicks to listen for.
- **One-click swap.** If a Bluetooth speaker can't be matched because another speaker is the main one, AudioBox offers to swap them.

### Choose per app

- **A speaker for each app.** Send music to the Bluetooth speaker and your browser to the desk speakers.
- **A volume for each speaker.** Each one has its own slider and mute button. This is the speaker's Windows volume, so it affects every app playing there.
- **Choices are remembered** after you close AudioBox.

![Choose per app: VLC on a Bluetooth speaker, Chrome on the desk speakers, and a volume slider for each speaker](docs/images/per-app.png)

### Private

Your audio stays on your PC. AudioBox doesn't use the microphone, and it doesn't record or upload anything.

## Getting started

1. Download the installer from the [website](https://audio-box-psi.vercel.app/#download) and run it.
2. The installer isn't signed yet, so Windows may show a "Windows protected your PC" message. If it does, select **More info**, then **Run anyway**.
3. Connect your speakers to Windows. If one of them is Bluetooth, make it the main speaker.
4. For **Same sound everywhere**, turn on the other speakers and select **Start**. For **Choose per app**, play something in an app and pick a speaker beside its name.
5. If one speaker still sounds early or late, play the test clicks and move its slider until they line up.

## Good to know

- **Windows for now.** AudioBox runs on Windows 10 and 11. Android and iOS are coming soon. There is no Mac version.
- **Bluetooth lag stays.** AudioBox makes the other speakers wait for the Bluetooth one, so in a video the sound can arrive slightly after the picture. For games, a wired speaker on its own is best.
- **Browser tabs move together.** Windows treats a browser as one app. To split two tabs, open one of them in a different browser.
- **One mode at a time.** Copying the main speaker would mix your apps together again, so the two modes can't run at once.
- **Protected audio** in some apps may not allow copying to other speakers.

## In this repository

This is the source of the [AudioBox website](https://audio-box-psi.vercel.app/). [Working on the website](docs/website.md) explains how to run and change it. The app's own source code isn't here.
