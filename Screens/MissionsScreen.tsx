
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { missions } from '../Data/missions';
import { useMissions } from '../Context/MissionsContext';
import { items } from '../Data/items';

export default function MissionsScreen() {
  const { progress, claimedMissions, activeMissions, claimReward } = useMissions(); 

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Missions</Text>
      <Text style={styles.subtitle}>
        Complete missions to earn XP and unlock new challenges.
      </Text>

      {missions.map((mission, index) => {
        const currentProgress = progress[mission.id] || 0;
        const isClaimed = claimedMissions.includes(mission.id);

        const isUnlocked = activeMissions.includes(mission.id);

        const isCompleted = currentProgress >= mission.objective;

        return (
          <View key={mission.id} style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.missionTitle}>
                {mission.title}
              </Text>

              <Text style={styles.reward}>
                +{mission.reward} XP
              </Text>
            </View>

            <Text style={styles.description}>
              {mission.description}
            </Text>
            {mission.itemRewards && (
              <Text style={styles.itemReward}>
                Items: {mission.itemRewards.map(reward => {
                  const item = items.find(item => item.id === reward.itemId);
                  return `${reward.quantity}x ${item?.name}`;
                }).join(', ')}
              </Text>
            )}
            {isClaimed ? (
              <Text style={styles.status}>Reward claimed!</Text>
            ) : !isUnlocked ? (
              <Text style={styles.locked}>Locked</Text>
            ) : (
              <>
                <Text style={styles.progress}>
                  Progress: {Math.min(currentProgress, mission.objective)}
                  /{mission.objective}
                </Text>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${
                          Math.min(
                            100,
                            (currentProgress / mission.objective) * 100
                          )
                        }%`,
                      },
                    ]}
                  />
                </View>

                {isCompleted ? (
                  <Pressable
                    style={styles.claimButton}
                    onPress={() => claimReward(mission.id)}
                  >
                    <Text style={styles.claimText}>
                      Claim reward
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={styles.inProgress}>
                    In progress
                  </Text>
                )}
              </>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    padding: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#343044',
    marginTop: 15,
  },
  subtitle: {
    fontSize: 14,
    color: '#777080',
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#343044',
    flex: 1,
  },
  reward: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8B6BB1',
    marginLeft: 8,
  },
  description: {
    fontSize: 14,
    color: '#777080',
    marginTop: 8,
    marginBottom: 15,
  },
  progress: {
    fontSize: 13,
    color: '#514866',
    marginBottom: 7,
  },
  progressBackground: {
    height: 9,
    backgroundColor: '#E8E2ED',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#9675B8',
    borderRadius: 10,
  },
  claimButton: {
    backgroundColor: '#8060A5',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  claimText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  status: {
    color: '#56866A',
    fontWeight: 'bold',
    marginTop: 5,
  },
  locked: {
    color: '#999999',
    fontWeight: 'bold',
    marginTop: 5,
  },
  inProgress: {
    color: '#9675B8',
    fontWeight: '600',
    marginTop: 12,
  },
  itemReward: {
    fontSize: 13,
    color: '#8060A5',
    marginBottom: 12,
    fontWeight: '600',
  },
});
