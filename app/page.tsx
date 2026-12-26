import { Backdrop } from '@/components/site/backdrop';
import { Dock } from '@/components/site/dock';
import { GetIt } from '@/components/site/get-it';
import { DownloadIcon, PhoneIcon, PlayIcon } from '@/components/site/icons';
import { Motion } from '@/components/site/motion';
import { PatchBay } from '@/components/site/patch-bay';
import { Timing } from '@/components/site/timing';
import { Together } from '@/components/site/together';
import { Trailer } from '@/components/site/trailer';
import { site } from '@/lib/site';

const questions = [
  ['Which speaker should be the main one?', 'The Bluetooth one. AudioBox can delay your other speakers but never the main one, so the slowest speaker has to lead. If another speaker is leading, AudioBox offers to swap them.'],
  ['Does it remove Bluetooth lag?', 'No. It makes the other speakers wait so they match. In a video the sound can still arrive slightly after the picture, and for games a wired speaker on its own is best.'],
  ['Can two browser tabs use different speakers?', 'No. Windows treats a browser as one app, so all its tabs play on the same speaker. Open one of them in a different browser or app and you can split them.'],
  ['Can I use both modes at once?', 'Not together. “Same sound everywhere” copies your main speaker to the others, which would mix your apps again. You can switch between the two at any time, and your choices are kept.'],
  ['Can each speaker have its own volume?', 'Yes, in “Choose per app”: every speaker gets a slider and a mute button for its Windows volume, so it affects every app playing there. In “Same sound everywhere”, one slider sets all the speakers except the main one, which Windows controls.'],
  ['Is there a phone version?', 'Not yet. Android and iOS are coming soon. For now, AudioBox runs on Windows 10 and 11.'],
  ['Where does my audio go?', 'Nowhere. It stays on your PC. AudioBox does not use your microphone, and nothing is recorded or uploaded.'],
  ['Why might Windows show a warning when I install it?', 'The installer is not signed yet, so Windows does not recognise it and may stop it with a blue “Windows protected your PC” message. Select More info, then Run anyway. Only do this for the installer you downloaded from this page.'],
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Backdrop />
      <header className="top">
        <a href="#top" aria-label="AudioBox, back to the top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/audiobox-logo.svg" alt="AudioBox" width={838} height={148} />
        </a>
        <a className="button small" href="#download"><DownloadIcon />Get AudioBox</a>
      </header>
      <Dock />

      <main id="main">
        <section id="top" className="hero" data-scene="hero">
          <div className="hero-copy">
            <h1>
              <span className="line"><span>Your PC’s sound,</span></span>{' '}
              <span className="line"><span>on every speaker.</span></span>
            </h1>
            <p>
              AudioBox plays one sound on all your speakers at once and lines them up. Or it gives
              each app a speaker of its own.
            </p>
            <div className="actions">
              <a className="button primary big" href="#download" data-magnet><DownloadIcon />Get it for Windows</a>
              <a className="button quiet big" href="#trailer" data-magnet><PlayIcon />Watch the trailer</a>
            </div>
          </div>
        </section>

        <section id="together" className="together" data-scene="together">
          <div className="hold">
            <div className="together-copy">
              <h2 data-rise>One sound.<br />The whole room.</h2>
              <p>
                Switch on the speakers you want and press Start. Whatever your PC is playing comes out
                of all of them.
              </p>
            </div>
            <Together />
          </div>
        </section>

        <section id="timing" className="timing-section" data-scene="timing">
          <div className="hold"><Timing /></div>
        </section>

        <section id="per-app" className="per-app" data-scene="per-app">
          <div className="per-app-copy">
            <h2 data-rise>Songs here.<br />Videos there.</h2>
            <p>
              Switch to “Choose per app” and every app gets its own speaker. Changes happen straight
              away, and Windows keeps them after you close AudioBox.
            </p>
          </div>
          <PatchBay />
        </section>

        <section id="trailer" className="trailer" data-scene="trailer" aria-label="Trailer">
          <div className="hold"><Trailer /></div>
        </section>

        <section className="questions" data-scene="questions">
          <h2 data-rise>Before you plug in.</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question} name="questions">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="download" className="download" data-scene="download">
          <h2 data-rise>You already own the speakers.</h2>
          <p>AudioBox gets them playing together.</p>
          <div className="platforms">
            <GetIt />
            {site.comingSoon.map((platform) => (
              <p className="soon" key={platform}><PhoneIcon /><span>{platform} <small>Coming soon</small></span></p>
            ))}
          </div>
          <p className="facts">Version {site.version} <i /> {site.installerSize} <i /> Windows 10 or 11</p>
          {site.downloadUrl && (
            <p className="unsigned">This installer is not signed yet, so Windows may show a warning. If it does, select More info, then Run anyway.</p>
          )}
        </section>
      </main>

      <footer className="end">
        <p>© 2026 AudioBox</p>
        <p>Your audio stays on your PC.</p>
      </footer>
      <Motion />
    </>
  );
}
