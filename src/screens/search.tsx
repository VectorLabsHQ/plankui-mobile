// name: Search
// group: Utility
// summary: A search field with recent searches, filter chips, results in a list and an empty state when nothing matches.
import { useState } from 'react';
import { View } from 'react-native';
import SearchX from '@plankui/icons-native/icons/search-x';
import { Avatar, Button, Chip, ChipRow, EmptyState, ListItem, ListSection, NavBar, Screen, SearchField, useTheme, useToast } from '..';

const KINDS = ['All', 'People', 'Files', 'Messages'];
const ITEMS = [
  { kind: 'People', title: 'Ana Kovač', subtitle: 'Design lead' },
  { kind: 'People', title: 'Priya Shah', subtitle: 'Engineering' },
  { kind: 'Files', title: 'Spring launch plan.pdf', subtitle: 'Edited yesterday' },
  { kind: 'Files', title: 'Brand colours.fig', subtitle: 'Edited Monday' },
  { kind: 'Messages', title: 'Launch checklist', subtitle: 'Noor Haddad: Copy is final' },
  { kind: 'Messages', title: 'Design review', subtitle: 'Leo Duarte: Moved to Thursday' },
];

export default function Search() {
  const t = useTheme();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All');
  const [recent, setRecent] = useState(['launch', 'Priya', 'colours']);
  const q = query.trim().toLowerCase();
  const results = ITEMS.filter((it) => (kind === 'All' || it.kind === kind) && (!q || `${it.title} ${it.subtitle}`.toLowerCase().includes(q)));
  const open = (title: string) => {
    if (q && !recent.includes(query.trim())) setRecent([query.trim(), ...recent].slice(0, 5));
    toast({ message: `Open ${title}` });
  };

  return (
    <Screen header={<NavBar title="Search" onBack={() => toast({ message: 'Back' })} />}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search people, files and messages" />
      <ChipRow>
        {KINDS.map((k) => <Chip key={k} label={k} selected={kind === k} onPress={() => setKind(k)} />)}
      </ChipRow>
      {!q && recent.length ? (
        <ListSection title="Recent">
          {recent.map((r) => <ListItem key={r} title={r} chevron onPress={() => setQuery(r)} />)}
        </ListSection>
      ) : null}
      {!q && recent.length ? <Button variant="plain" size="sm" onPress={() => setRecent([])}>Clear recent searches</Button> : null}
      {results.length ? (
        <View accessibilityLiveRegion="polite">
          <ListSection title={q ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Suggested'}>
            {results.map((it) => (
              <ListItem key={it.title} left={it.kind === 'People' ? <Avatar name={it.title} size={36} /> : undefined} title={it.title} subtitle={it.subtitle} value={kind === 'All' ? it.kind : undefined} onPress={() => open(it.title)} />
            ))}
          </ListSection>
        </View>
      ) : (
        <View style={{ paddingVertical: 24 }} accessibilityLiveRegion="polite">
          <EmptyState icon={<SearchX size={40} color={t.c.muted} />} title={`No results for "${query.trim()}"`} message={kind === 'All' ? 'Check the spelling or try a shorter word.' : `Nothing in ${kind}. Try all kinds.`} action={kind === 'All' ? { label: 'Clear search', onPress: () => setQuery('') } : { label: 'Search everything', onPress: () => setKind('All') }} />
        </View>
      )}
    </Screen>
  );
}
