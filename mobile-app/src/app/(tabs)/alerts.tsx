import { useState } from 'react';
import { AlertCard } from '../../components/AlertCard';
import { Button, Screen, SectionHead, Segmented, T } from '../../components/ui';
import { useStore } from '../../services/store';
import { useTheme } from '../../theme';

const PAGE = 10;

export default function Alerts() {
  const t = useTheme();
  const { alerts } = useStore();
  const [tab, setTab] = useState<'open' | 'all'>('open');
  const [limit, setLimit] = useState(PAGE);
  const open = alerts.filter((a) => !a.acknowledgedAt);
  const acked = alerts.filter((a) => a.acknowledgedAt);
  const shownAcked = acked.slice(0, limit);
  return (
    <Screen title="Alerts" kicker={`${open.length} open · ${acked.length} acknowledged`} banners={['validation']}>
      <Segmented value={tab} onChange={setTab}
        options={[{ key: 'open', label: `Open (${open.length})` }, { key: 'all', label: `All (${alerts.length})` }]} />
      {open.length === 0 && <T color={t.textSecondary}>No open alerts.</T>}
      {open.map((a) => <AlertCard key={a.id} a={a} />)}
      {tab === 'all' && acked.length > 0 && (
        <>
          <SectionHead title="Earlier · acknowledged" />
          {shownAcked.map((a) => <AlertCard key={a.id} a={a} />)}
          {acked.length > shownAcked.length && (
            <>
              <T v="caption" color={t.textSecondary}>Showing {shownAcked.length} of {acked.length} acknowledged alerts</T>
              <Button label="Show more" variant="secondary" full onPress={() => setLimit(limit + PAGE)} />
            </>
          )}
        </>
      )}
    </Screen>
  );
}
