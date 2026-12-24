import { ComparisonBars } from '@/components/ui/comparison-bars';
import { useState } from 'react';
import { StatStrip, Stat } from '@/components/ui/stat-strip';
import { Field, Panel, Controls, Rows, Issue } from '@/components/ui/workbench';
const units = { MB: 1e6, GB: 1e9, TB: 1e12, MiB: 2 ** 20, GiB: 2 ** 30, TiB: 2 ** 40 };
const rates = { Kbps: 1e3, Mbps: 1e6, Gbps: 1e9, 'MB/s': 8e6, 'MiB/s': 8 * 2 ** 20 };
const format = (n) => Number(n.toPrecision(5)).toLocaleString('en-GB', { maximumSignificantDigits: 6 });
export default function Bandwidth() {
  const [size, setSize] = useState('10'),
    [unit, setUnit] = useState('GB'),
    [speed, setSpeed] = useState('100'),
    [rate, setRate] = useState('Mbps'),
    [eff, setEff] = useState('90'),
    [target, setTarget] = useState('15'),
    [daily, setDaily] = useState('1');
  const bytes = size * units[unit],
    bps = (speed * rates[rate] * eff) / 100,
    secs = (bytes * 8) / bps,
    deadline = target * 60,
    difference = Math.abs(deadline - secs);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Transfer details">
        <Controls>
          <Field label="File size" type="number" value={size} onChange={setSize} />
          <Field label="Size unit" options={Object.keys(units)} value={unit} onChange={setUnit} />
          <Field label="Link speed" type="number" value={speed} onChange={setSpeed} />
          <Field label="Rate unit" options={Object.keys(rates)} value={rate} onChange={setRate} />
        </Controls>
        <Controls>
          <Field label="Efficiency (%)" type="number" value={eff} onChange={setEff} />
          <Field label="Target duration (minutes)" type="number" value={target} onChange={setTarget} />
          <Field label="Transfers per day" type="number" value={daily} onChange={setDaily} />
        </Controls>
      </Panel>
      {[bytes, bps, deadline, +daily, +eff, secs].every((v) => Number.isFinite(v) && v > 0) && eff <= 100 ? (
        <Panel title="Transfer estimate" emphasis>
          <StatStrip compact>
            <Stat
              accent
              label="Transfer time"
              value={
                secs < 60
                  ? format(secs) + ' s'
                  : Math.floor(secs / 3600) +
                    'h ' +
                    Math.floor((secs / 60) % 60) +
                    'm ' +
                    Math.floor(secs % 60) +
                    's'
              }
            />
            <Stat label="Effective throughput" value={format(bps / 8e6) + ' MB/s'} />
            <Stat
              label="Required link speed"
              value={format((bytes * 8) / ((target * 60 * eff) / 100) / 1e6) + ' Mbps'}
            />
            <Stat label="30 days of transfers" value={format((bytes * daily * 30) / 1e9) + ' GB'} />
          </StatStrip>
          <ComparisonBars
            label="Estimated transfer time against target"
            bars={[
              { name: 'Estimate · ' + format(secs) + ' s', value: secs, accent: true },
              { name: 'Target · ' + format(deadline) + ' s', value: deadline },
            ]}
            caption={difference < 0.001
              ? 'The estimate matches the target within a millisecond.'
              : format(difference) + (secs > deadline ? ' seconds over target.' : ' seconds to spare.')}
          />
          <Rows
            items={[
              ['Decimal', format(bytes / 1e9) + ' GB'],
              ['Binary', format(bytes / 2 ** 30) + ' GiB'],
              ['Seconds', format(secs)],
            ]}
          />
        </Panel>
      ) : (
        <Issue>Enter positive values and an efficiency up to 100%.</Issue>
      )}
    </div>
  );
}
