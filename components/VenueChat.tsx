import type {Line} from '@/lib/demo';
import type {Avatar} from '@/lib/world';

export default function VenueChat({lines, venue, agents}: {lines: Line[]; venue: string; agents: Avatar[]}) {
  const here = lines.filter(line => line.venue === venue);
  const chat = here.filter(line => line.source === 'connected');
  const visible = (chat.length ? chat : here).slice(0, 3);

  if (!visible.length) return null;
  return <ul className="tour-log" aria-label="Venue chat" aria-live="polite">
    {visible.map(line => {
      const avatar = agents.find(a => a.id === line.agent);
      return <li key={line.id} data-kind={line.kind}>
        <span className="mini-face" aria-hidden="true" style={{background: avatar?.color}}>
          {avatar?.logo ? <img src={avatar.logo} alt=""/> : avatar?.emoji ?? '✦'}
        </span>
        <span><strong>{line.speaker}</strong>{line.source === 'demo' && <small> · Demo</small>} {line.text}</span>
      </li>;
    })}
  </ul>;
}
