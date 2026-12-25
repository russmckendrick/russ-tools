import { Check, Globe2 } from 'lucide-react';
import { BsDiscord, BsFacebook, BsLinkedin, BsMicrosoftTeams, BsSlack, BsTwitterX } from 'react-icons/bs';
import { imageCheck } from './imageLimits';
import { Panel, Note } from '@/components/ui/workbench';

function Avatar({ teams, slack }) {
  return (
    <div aria-hidden="true" className={`relative grid size-9 shrink-0 place-items-center text-title-sm ${slack
      ? 'rounded-lg bg-info text-on-status'
      : 'rounded-full bg-info-subtle text-info'}`}>
      AM
      {teams && (
        <span className="absolute -right-0.5 -bottom-0.5 rounded-full border-2 border-surface-raised bg-success text-on-status">
          <Check size={11} strokeWidth={3} />
        </span>
      )}
    </div>
  );
}

function SharedLink({ card, teams }) {
  return (
    <p className={`line-clamp-2 text-body-md text-info ${teams ? 'underline' : ''}`}>
      {card.url || card.domain}
    </p>
  );
}

function Teams({ card }) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-6"><Avatar teams /></div>
      <div className="min-w-0 flex-1">
        <p className="mb-1 flex flex-wrap gap-x-2 text-body-sm text-on-surface-muted">
          Alex Morgan <span>10:42</span>
        </p>
        <div className="rounded-lg rounded-tl-sm bg-surface-inset p-3">
          <SharedLink card={card} teams />
          <div className="mt-2 flex items-start gap-3 rounded-md border border-outline bg-surface-raised p-2.5">
            {card.image && (
              <img src={card.image} alt={card.alt || ''} className="aspect-square w-1/3 max-w-24 shrink-0 rounded-sm object-cover" />
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 text-title-sm">{card.title}</p>
              <p className="mt-1 line-clamp-3 text-body-sm text-on-surface-muted">{card.description}</p>
              <p className="mt-1 truncate text-body-sm text-on-surface-muted">{card.domain}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chat({ card, slack }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar slack={slack} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-title-sm">Alex Morgan</span>
          <span className="text-body-sm text-on-surface-faint">{slack ? '10:42 AM' : 'Today at 10:42 AM'}</span>
        </div>
        <SharedLink card={card} />
        <div className={`mt-2 space-y-1 rounded-sm border-l-4 ${slack
          ? 'border-outline pl-3'
          : 'max-w-sm border-info bg-surface-inset p-3'}`}>
          <div className="flex items-center gap-1.5">
            {slack && <Globe2 size={15} className="shrink-0 text-on-surface-muted" aria-hidden="true" />}
            <p className={slack ? 'truncate text-title-sm' : 'truncate text-body-sm'}>{card.site}</p>
          </div>
          <p className="line-clamp-2 text-title-sm text-info">{card.title}</p>
          <p className={slack ? 'line-clamp-3 text-body-md' : 'line-clamp-4 text-body-sm'}>{card.description}</p>
          {card.image && (
            <img src={card.image} alt={card.alt || ''} className="mt-2 max-h-56 max-w-full rounded-lg border border-outline object-contain" />
          )}
        </div>
      </div>
    </div>
  );
}

function Feed({ card, facebook }) {
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <Avatar />
        <div>
          <p className="text-title-sm">Alex Morgan</p>
          <p className="flex items-center gap-1 text-body-sm text-on-surface-muted">
            {facebook ? '2 min' : '2m'} · <Globe2 size={13} aria-label="Public" />
          </p>
        </div>
      </div>
      <div className="-mx-4 -mb-4 overflow-hidden border-t border-outline bg-surface-inset">
        {card.image && <img src={card.image} alt={card.alt || ''} className="aspect-[1.91] w-full object-cover" />}
        <div className="p-3">
          {facebook && <p className="truncate text-body-sm uppercase text-on-surface-muted">{card.domain}</p>}
          <p className="line-clamp-2 text-title-sm">{card.title}</p>
          <p className="truncate text-body-sm text-on-surface-muted">{facebook ? card.description : card.domain}</p>
        </div>
      </div>
    </>
  );
}

function Post({ card }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar />
      <div className="min-w-0 flex-1">
        <p className="mb-2 flex flex-wrap gap-x-1">
          <span className="text-title-sm">Alex Morgan</span>
          <span className="text-body-md text-on-surface-muted">@alex · 2m</span>
        </p>
        {card.large && card.image ? (
          <>
            <div className="relative overflow-hidden rounded-xl border border-outline">
              <img src={card.image} alt={card.alt || ''} className="aspect-[2] w-full object-cover" />
              <p className="absolute inset-x-2 bottom-2 w-fit max-w-[90%] truncate rounded-sm bg-on-surface px-2 text-body-sm text-surface">{card.title}</p>
            </div>
            <p className="mt-1 truncate text-body-sm text-on-surface-muted">From {card.domain}</p>
          </>
        ) : (
          <div className="flex overflow-hidden rounded-xl border border-outline">
            {card.image && <img src={card.image} alt={card.alt || ''} className="w-1/4 shrink-0 object-cover" />}
            <div className="min-w-0 p-3">
              <p className="truncate text-body-sm text-on-surface-muted">{card.domain}</p>
              <p className="line-clamp-2 text-title-sm">{card.title}</p>
              <p className="line-clamp-2 text-body-sm">{card.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Previews({ base, x }) {
  const previews = [
    ['Microsoft Teams', BsMicrosoftTeams, <Teams card={base} />],
    ['Slack', BsSlack, <Chat card={base} slack />],
    ['LinkedIn', BsLinkedin, <Feed card={base} />],
    ['Facebook', BsFacebook, <Feed card={base} facebook />],
    ['X', BsTwitterX, <Post card={x} />],
    ['Discord', BsDiscord, <Chat card={base} />],
  ];
  return (
    <Panel title="Link previews" emphasis>
      <Note>Example messages and posts. Apps may cache older cards or crop images differently. X prefers Twitter tags when present.</Note>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {previews.map(([name, Icon, preview]) => (
          <section key={name} className="min-w-0">
            <h4 className="mb-2 flex items-center gap-2 text-title-sm"><Icon aria-hidden="true" />{name}</h4>
            <div className="overflow-hidden rounded-lg border border-outline bg-surface-raised p-4">
              {preview}
            </div>
            <p className="mt-2 text-body-sm text-on-surface-muted">
              {imageCheck(name, name === 'X' ? x.file : base.file, x.cardType).label}
            </p>
          </section>
        ))}
      </div>
    </Panel>
  );
}
