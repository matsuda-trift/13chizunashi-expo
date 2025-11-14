import { memo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Coordinate, formatDistance } from '@/lib/geo';
import { colors, spacing, typography } from '@/theme';

export type CandidateListItem = {
  id: string;
  name: string;
  address: string;
  distanceMeters?: number;
  location?: Coordinate;
};

type Props = {
  items: CandidateListItem[];
  isLoading: boolean;
  error?: string;
  onSelect: (item: CandidateListItem) => void;
};

const CandidateRowComponent = ({ item, onPress }: { item: CandidateListItem; onPress: () => void }) => (
  <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
    <View style={styles.rowLeft}>
      <View style={styles.pin} />
      <Text style={styles.distance}>
        {item.distanceMeters ? formatDistance(item.distanceMeters) : '---'}
      </Text>
    </View>
    <View style={styles.rowCenter}>
      <Text style={styles.name} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.address} numberOfLines={1}>
        {item.address}
      </Text>
    </View>
    <View style={styles.rowRight}>
      <View style={styles.arrow} />
    </View>
  </Pressable>
);

const CandidateRow = memo(CandidateRowComponent);
CandidateRow.displayName = 'CandidateRow';

export const CandidateList = ({ items, isLoading, error, onSelect }: Props) => {
  if (error) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.stateText}>
          {'検索に失敗しました\n'}
          {error}
        </Text>
      </View>
    );
  }

  if (!items.length) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.stateText}>{isLoading ? '検索中...' : '候補がありません'}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CandidateRow item={item} onPress={() => onSelect(item)} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      contentContainerStyle={styles.listContent}
      keyboardShouldPersistTaps="handled"
      scrollEnabled={false}
      nestedScrollEnabled
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    gap: spacing(0.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(1.5),
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowLeft: {
    width: spacing(6),
    alignItems: 'center',
    gap: spacing(0.5),
  },
  pin: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  distance: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
  },
  rowCenter: {
    flex: 1,
    gap: spacing(0.25),
  },
  name: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  address: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  rowRight: {
    width: spacing(4),
    alignItems: 'flex-end',
  },
  arrow: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: colors.accent,
  },
  stateContainer: {
    paddingVertical: spacing(4),
    alignItems: 'center',
  },
  stateText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing(6),
  },
});
