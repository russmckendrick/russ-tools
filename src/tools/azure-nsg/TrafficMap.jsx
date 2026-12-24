import { PathDiagram } from '@/components/ui/path-diagram';

function endpoint(address, port) {
  const names = address.split(', ').map((part) => part.replace(/^.*\/applicationSecurityGroups\//i, 'ASG '));
  return {
    title: address === '*' ? 'Any address' : names.join(', '),
    detail: port === '*' ? 'Any port' : 'Port ' + port,
  };
}

function route({ values, name, priority, issues, access }) {
  const [from, srcPort, to, dstPort, protocol] = values;
  const allow = access.toLowerCase() === 'allow';
  const action = (allow ? 'Allow ' : 'Deny ') + (protocol === '*' ? 'any protocol' : protocol);
  const finding = issues.find((issue) => /^(Shadowed by|Duplicate of|Priority conflict)/.test(issue)) ?? issues[0];
  const tone = finding ? 'warn' : allow ? 'ok' : 'bad';
  const title = `${priority} · ${name}`;
  return {
    name: title,
    nodes: [endpoint(from, srcPort), { title, detail: action, note: finding, tone }, endpoint(to, dstPort)],
  };
}

export default function TrafficMap({ rules, direction }) {
  const flagged = rules.filter((rule) => rule.issues.length).length;
  return (
    <PathDiagram
      label={direction + ' traffic by priority'}
      picker={direction + ' rules to display'}
      group="Rules"
      paths={rules.map(route)}
      caption={`Source → rule → destination. ${flagged} of ${rules.length} with findings. Actions describe configured rules. Actual connectivity may differ.`}
    />
  );
}
